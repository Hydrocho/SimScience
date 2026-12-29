// One room per instance. Only load PeerJS on an explicit online action.
let loading;
function loadPeer() {
  return loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('./vendor/peerjs.min.js', import.meta.url);
    script.onload = () => resolve(window.Peer);
    script.onerror = () => { loading = null; reject(new Error('library')); };
    document.head.append(script);
  });
}

export function createRoom({ game, onState, onMessage, options = {} }) {
  if (!/^[a-z0-9-]{1,48}$/.test(game)) throw new Error('Invalid game ID');
  let session;
  function close() {
    const old = session;
    session = null;
    clearTimeout(old?.timer);
    old?.peer?.destroy();
  }

  async function start(code, attempts = 0) {
    close();
    const host = code === undefined;
    const s = session = { host };
    const active = () => session === s;
    const fail = reason => {
      if (!active()) return;
      close();
      onState('closed', reason);
    };
    function timeout(ms, reason) {
      clearTimeout(s.timer);
      s.timer = setTimeout(() => fail(reason), ms);
    }
    if (host) code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
    if (!/^[0-9]{6}$/.test(code)) return fail('invalid');
    const id = 'classplay-' + game + '-' + code;
    onState('connecting');
    timeout(20000, 'timeout');
    try {
      const Peer = await loadPeer();
      if (!active()) return;
      const peer = s.peer = new Peer(host ? id : undefined, options);
      peer.on('error', error => {
        if (!active() || s.ready) return;
        if (host && error.type === 'unavailable-id' && attempts < 4) return start(undefined, attempts + 1);
        fail(error.type);
      });
      peer.on('disconnected', () => {
        if (active() && !s.ready) fail('network');
      });
      peer.on('close', () => fail('closed'));
      peer.on('connection', conn => {
        if (!active() || !host || s.conn) {
          conn.on('open', () => {
            conn.send({ busy: true });
            setTimeout(() => conn.close(), 1500);
          });
          return;
        }
        attach(conn);
      });
      peer.on('open', () => {
        if (!active()) return;
        if (host) {
          timeout(300000, 'expired');
          onState('waiting', code);
        } else {
          attach(peer.connect(id, { reliable: true, serialization: 'json' }));
        }
      });
      function attach(conn) {
        s.conn = conn;
        timeout(20000, 'timeout');
        conn.on('error', () => fail('connection'));
        conn.on('close', () => fail('closed'));
        conn.on('iceStateChanged', state => {
          if (state === 'failed' || state === 'closed') fail('connection');
        });
        conn.on('open', () => {
          if (!active()) return;
          if (host) conn.send({ hello: game });
        });
        conn.on('data', packet => {
          if (!active()) return;
          if (!s.ready) {
            if (!host && packet?.busy) return fail('busy');
            if (packet?.hello !== game) return fail('protocol');
            if (!host) conn.send({ hello: game });
            clearTimeout(s.timer);
            s.ready = true;
            onState('ready', host ? 'host' : 'guest');
          } else if (packet && Object.hasOwn(packet, 'data')) {
            onMessage(packet.data);
          }
        });
      }
    } catch { fail('network'); }
  }
  function send(data) {
    if (!session?.ready || !session.conn.open) return false;
    try { session.conn.send({ data }); return true; }
    catch { return false; }
  }
  return { host: () => start(), join: code => start(String(code).trim()), send, close };
}
