// Shared browser client. Load before application scripts.
(() => {
  const endpoint = 'https://teacher-auth.hydrocho-games.workers.dev';
  const key = 'teacher-auth:session';
  const token = () => sessionStorage.getItem(key);
  let loader, pending;

  async function request(path, method = 'GET', data) {
    const headers = {};
    if (data) headers['Content-Type'] = 'application/json';
    if (token() && !['/challenge','/login'].includes(path)) headers.Authorization = 'Bearer ' + token();
    const res = await fetch(endpoint + path, {
      headers, method, body: data && JSON.stringify(data), credentials: 'omit',
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(12000)
    });
    const result = await res.json();
    if (!res.ok) {
      if (res.status === 401 && path !== '/login') sessionStorage.removeItem(key);
      throw Error(result.error || '인증 서비스에 연결하지 못했습니다.');
    }
    return result;
  }

  async function session() {
    try { return token() ? await request('/session') : null; }
    catch (error) { console.warn('교사 인증 확인 실패', error.message); return null; }
  }

  function loadGoogle() {
    if (window.google?.accounts?.id) return Promise.resolve();
    return loader ??= new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = resolve;
      script.onerror = () => { loader = null; reject(Error('Google 로그인 화면을 열 수 없습니다.')); };
      document.head.append(script);
    });
  }

  async function loginDialog() {
    const existing = await session();
    if (existing) return existing;
    const {clientId,nonce} = await request('/challenge','POST');
    await loadGoogle();
    const dialog = document.createElement('dialog');
    dialog.style.cssText = 'position:fixed;inset:0;margin:auto;max-width:94vw;padding:26px;border:1px solid #d9e4f2;border-radius:18px;background:white;color:#172033;text-align:center;box-shadow:0 16px 80px #001e5260';
    dialog.innerHTML = '<h2 style="color:#172033;font:bold 21px sans-serif;margin:0 0 16px">교사 로그인</h2><div style="display:flex;justify-content:center"></div><p role="status" style="font:14px sans-serif;color:#495b75">승인된 Google 계정을 선택하세요.</p><button type="button" style="color:#334155;background:#e2e8f0;padding:8px 24px;border:none;border-radius:8px;cursor:pointer">취소</button>';
    document.body.append(dialog);
    try {
      dialog.showModal();
      return await new Promise((resolve,reject) => {
        const button = dialog.querySelector('button');
        dialog.onclose = () => resolve(null);
        button.onclick = () => dialog.close();
        let busy = false;
        google.accounts.id.initialize({client_id: clientId, nonce, auto_select:false,
          callback: async ({credential}) => {
            if (busy || !dialog.open) return;
            busy = true;
            dialog.querySelector('p').textContent = '교사 권한을 확인하고 있습니다.';
            try {
              const result = await request('/login','POST',{credential});
              if (!dialog.open) return;
              sessionStorage.setItem(key,result.token);
              resolve(await request('/session'));
            } catch (error) { reject(error); }
          }
        });
        google.accounts.id.renderButton(dialog.querySelector('div'), {theme:'outline',size:'large',locale:'ko'});
      });
    } finally { dialog.remove(); }
  }

  function login() {
    return pending ??= loginDialog().catch(error => {
      alert(error.message || '로그인할 수 없습니다.');
      return null;
    }).finally(() => { pending = null; });
  }
  async function logout() {
    try { if (token()) await request('/logout','POST'); }
    catch { alert('이 탭에서 로그아웃했습니다. 서버에 연결할 수 없어 세션이 만료될 때까지 다른 탭은 유지될 수 있습니다.'); }
    finally { sessionStorage.removeItem(key); }
  }
  async function list() { return (await request('/teachers')).data; }
  async function change(method,email) {
    try { return await request('/teachers',method,{email}); }
    catch (error) { return {error}; }
  }
  window.TeacherAuth = Object.freeze({
    session, login, logout, list, add:email=>change('POST',email), remove:email=>change('DELETE',email),
    teacherHeaders: () => ({'x-teacher-session': token() || ''})
  });
})();
