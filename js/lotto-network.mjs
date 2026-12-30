const errors = {
  4001: '교사 로그인을 다시 확인하세요.',
  4002: '방 코드가 겹쳤습니다. 방 만들기를 다시 눌러 주세요.',
  4003: '교사가 방을 종료했습니다.',
  4004: '열려 있는 방이 없습니다. 방 코드를 확인하세요.',
  4010: '교사 인증 서버에 연결할 수 없습니다.',
};

export class LottoNetwork {
  handlers = new Map();
  on(type, callback) { this.handlers.set(type, callback); }
  send(type, data) {
    if (this.ws.readyState !== WebSocket.OPEN) return false;
    this.ws.send(JSON.stringify({type,data}));
    return true;
  }
  joinSession(pin, nickname, role) {
    return new Promise(resolve => {
      const fail = message => {
        this.error = message;
        resolve(false);
      };
      let ws;
      try {
        ws = this.ws = new WebSocket('wss://classplay-lotto.hydrocho-games.workers.dev/room/' + pin);
      } catch { return fail('실시간 연결이 차단되었습니다.'); }
      const timeout = setTimeout(() => {
        fail('연결 시간이 초과되었습니다. 네트워크를 확인하세요.');
        ws.close();
      }, 12000);
      ws.onopen = () => this.send('join', {nickname,role,
        token: role === 'teacher' ? window.TeacherAuth.teacherHeaders()['x-teacher-session'] : undefined});
      ws.onmessage = event => {
        if (this.error) return;
        const {type,data} = JSON.parse(event.data);
        if (type === 'joined') {
          clearTimeout(timeout);
          this.id = data;
          resolve(true);
        } else this.handlers.get(type)?.(data);
      };
      ws.onclose = event => {
        clearTimeout(timeout);
        const message = errors[event.code] || '실시간 연결이 끊겼습니다. 네트워크를 확인하세요.';
        if (this.id) this.handlers.get('disconnect')?.(message);
        else if (!this.error) fail(message);
      };
    });
  }
}
