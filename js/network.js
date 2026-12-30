const endpoint = 'wss://classplay-classroom.hydrocho-games.workers.dev';
const errors = {
  4001:'교사 로그인을 다시 확인하세요.',
  4002:'이미 열린 수업입니다. 기존 교사 창을 닫은 뒤 다시 시도하세요.',
  4003:'교사가 수업을 종료했습니다.',
  4004:'열린 수업이 없습니다. 교사가 먼저 방을 열었는지 확인하세요.',
  4005:'이름은 특수문자 없이 40자 이내로 입력하세요.',
  4006:'이미 사용 중인 이름입니다. 다른 이름을 입력하세요.',
  4007:'교사가 퇴장 처리했습니다.',
  4010:'교사 인증 서버에 연결할 수 없습니다.'
};

export class ClassroomNetwork {
  constructor(game) {
    this.game = game;
    this.handlers = new Map();
  }
  on(type,fn) {
    this.handlers.set(type,fn);
    if (type === 'onTeacherStateSync' && this.teacher) fn(this.teacher);
    return this;
  }
  send(type,data={}) {
    if (this.socket?.readyState !== WebSocket.OPEN) return false;
    this.socket.send(JSON.stringify({type,data}));
    return true;
  }
  joinSession(pin,nickname,role) {
    this.disconnect();
    this.id = this.error = this.teacher = null;
    this.role = role;
    this.nickname = nickname;
    return new Promise(resolve=>{
      const fail = message => {
        this.error = message;
        this.role = null;
        resolve(false);
      };
      let ws;
      try { ws = this.socket = new WebSocket(endpoint + '/' + this.game + '/' + pin); }
      catch { return fail('실시간 연결을 열 수 없습니다.'); }
      const timeout = setTimeout(()=>{
        if (ws === this.socket) fail('연결 시간이 초과되었습니다. 다시 시도하세요.');
        ws.close();
      },12000);
      ws.onopen = ()=>this.send('join',{role,nickname,
        token:role === 'teacher' ? window.TeacherAuth.teacherHeaders()['x-teacher-session'] : undefined});
      ws.onmessage = e=>{
        if (ws !== this.socket || this.error) return;
        const {type,data} = JSON.parse(e.data);
        if (type === 'joined') {
          clearTimeout(timeout);
          this.id = data.id;
          this.teacher = data.teacher;
          this.lock = data.lock;
          resolve(true);
          if (this.teacher) this.handlers.get('onTeacherStateSync')?.(this.teacher);
        } else if (type === 'reply') {
          if (data.request === this.pending?.request) this.pending.finish(data);
        } else {
          if (type === 'onTeacherStateSync') this.teacher = data;
          this.handlers.get(type)?.(data);
        }
      };
      ws.onclose = e=>{
        clearTimeout(timeout);
        if (ws !== this.socket) return resolve(false);
        const message = errors[e.code] || '실시간 연결이 끊겼습니다. 다시 입장해 주세요.';
        if (!this.id) return fail(this.error || message);
        this.pending?.finish({error:message});
        this.role = null;
        if (e.code === 4007 && this.handlers.has('onKick')) this.handlers.get('onKick')('kicked_by_teacher');
        else {
          alert(message);
          location.assign(location.pathname);
        }
      };
    });
  }
  disconnect() {
    const ws = this.socket;
    this.socket = null;
    this.role = null;
    ws?.close();
    this.pending?.finish({error:'연결이 종료되었습니다.'});
  }
  ask(message,history) {
    return new Promise((resolve,reject)=>{
      const request = crypto.randomUUID();
      const finish = data=>{
        clearTimeout(timer);
        this.pending = null;
        if (data.error) reject(new Error(data.error));
        else resolve(data);
      };
      const timer = setTimeout(()=>finish({error:'AI 응답 시간이 초과되었습니다.'}),45000);
      this.pending = {request,finish};
      if (!this.send('ask',{request,message,history})) finish({error:'수업 연결을 확인하세요.'});
    });
  }
  broadcastSettings(d) { this.send('onReceiveSettings',d); }
  broadcastStart(d) { this.send('onGameStart',d); }
  broadcastForceSubmit(d) { this.send('onForceSubmit',d); }
  broadcastRoundReset(d) { this.send('onRoundReset',d); }
  broadcastRankings(d) { this.send('onRankingUpdate',d); }
  sendResult(score,details) { this.send('onResultReported',{score,...details}); }
  sendResultAcknowledgement(studentId,roundId) { this.send('onResultAcknowledged',{studentId,roundId}); }
  sendKickStudent(studentId) { this.send('kick',{studentId}); }
  updatePresenceState(state) { return this.send('presence',state); }
}
