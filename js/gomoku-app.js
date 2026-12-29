import { applyMove, createGameState, getOpponent, BOARD_SIZE } from './gomoku-core.mjs?v=board19';
import { applySoloResult, calculateLevel, chooseAiMove, DIFFICULTY_LABELS } from './gomoku-ai.mjs?v=board19';
import { createRoom } from '../multiplayer/peer-room.mjs?v=turn1';

const $ = id => document.getElementById(id);
const name = { black: '흑', white: '백' };
const room = createRoom({
  game: 'gomoku-v1', onState, onMessage,
  iceEndpoint: 'https://classplay-ice.hydrocho-games.workers.dev/ice',
  onRoute(route) {
    $('connection-label').textContent = route === 'relay' ? 'TURN 중계 연결' : '직접 연결';
  }
});
let mode, seat, game, round, count, timer, requested, offered;
let joinCode, myName = '', friendName = null;

function cleanName(value) {
  if (typeof value !== 'string') return '';
  return value.slice(0, 32).normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, '').trim()
    .slice(0, 8).replace(/[\uD800-\uDBFF]$/, '');
}
let difficulty = 'normal';
let progress = applySoloResult({}, { result: 'draw', difficulty });

function screen(id) {
  for (const key of ['home', 'wait', 'game', 'practice', 'identity']) $(key).hidden = key !== id;
  const playing = id === 'game';
  $('lobby').hidden = $('portal').hidden = playing;
  (playing ? $('hud') : document.querySelector('main')).append($('tools'));
  $('options').close();
  window.scrollTo(0, 0);
}

function leave(message = '') {
  clearTimeout(timer);
  room.close();
  $('connection-label').textContent = '19 × 19 · 쌍삼 금지';
  mode = null;
  friendName = null;
  $('room-status').textContent = '';
  $('notice').hidden = !message;
  $('notice').textContent = message;
  $('code').value = '';
  screen('home');
}

function onState(state, info) {
  if (state === 'closed') {
    const errors = {
      busy: '이미 두 명이 대국 중입니다. 다른 초대 코드를 사용하세요.',
      'peer-unavailable': '방을 찾을 수 없습니다. 친구의 초대 코드를 확인하세요.',
      invalid: '숫자 6자리를 입력하세요.',
      expired: '초대가 만료되었습니다. 새 코드를 만들어 주세요.',
      closed: '상대가 나갔거나 연결이 종료되었습니다.',
      timeout: '연결 시간이 초과되었습니다. 방이 가득 찼거나 네트워크에서 연결을 차단했을 수 있습니다.'
    };
    leave(errors[info] || '친구와 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도하세요.');
    return;
  }
  if (state === 'ready') {
    start('online', info === 'host' ? 'black' : 'white');
    transmit({ type: 'nickname', name: myName });
    return;
  }
  const waiting = state === 'waiting';
  screen('wait');
  $('phase').textContent = waiting ? '친구를 기다리고 있어요' : '연결 중…';
  $('invite').textContent = waiting ? info : '';
  $('help').textContent = waiting ? '친구에게 이 코드를 알려 주세요. 5분 동안 유효합니다.' : '최대 20초가 걸릴 수 있습니다.';
  $('copy').hidden = !waiting;
  $('copy').textContent = '초대 코드 복사';
}

function start(type, color) {
  mode = type;
  seat = color;
  round = 0;
  $('connection-label').textContent = type === 'solo' ? 'AI · ' + DIFFICULTY_LABELS[difficulty] :
    type === 'online' ? '친구와 대국' : '한 기기 대국';
  screen('game');
  reset();
}

function reset() {
  clearTimeout(timer);
  if (round && mode === 'online') seat = getOpponent(seat);
  round++;
  count = 0;
  requested = offered = false;
  game = createGameState();
  render();
}

function transmit(data) {
  if (room.send({ ...data, round, count })) return true;
  leave('연결이 끊어졌습니다. 새 초대 코드로 다시 시작하세요.');
  return false;
}

function onMessage(data) {
  if (mode === 'online' && data?.type === 'nickname' && friendName === null) {
    friendName = cleanName(data.name);
    renderPlayers();
    return;
  }
  if (mode !== 'online' || data?.round !== round || data.count !== count) return;
  if (data.type === 'again' && game.status === 'finished') {
    offered = true;
    if (requested) reset();
    else render();
  } else if (data.type === 'move' && game.turn !== seat &&
             Number.isInteger(data.row) && Number.isInteger(data.col)) {
    play(data.row, data.col, true);
  }
}

function play(row, col, remote = false) {
  if (!mode || game.status !== 'playing') return;
  const color = game.turn;
  if (mode !== 'local' && (color === seat) === remote) return;
  const next = applyMove(game, { row, col, color });
  if (!next.ok) {
    if (!remote) setStatus(next.reason === 'double-three' ? '쌍삼은 둘 수 없습니다.' : '다른 자리에 두세요.');
    return;
  }
  if (!remote && mode === 'online' && !transmit({ type: 'move', row, col })) return;
  game = next;
  stoneSound(color);
  count++;
  if (count === BOARD_SIZE ** 2) game.status = 'finished';
  if (mode === 'solo' && game.status === 'playing' && game.turn === 'white') {
    timer = setTimeout(() => {
      const move = chooseAiMove(game, difficulty);
      if (move) play(move.row, move.col, true);
      else { game.status = 'finished'; finish(); }
    }, 300);
  }
  finish();
}

function finish() {
  if (mode === 'solo' && game.status === 'finished') {
    const result = !game.winner ? 'draw' : game.winner === seat ? 'win' : 'loss';
    progress = applySoloResult(progress, { result, difficulty });
    showProgress();
  }
  render();
}

function showProgress() {
  const level = calculateLevel(progress.xp);
  $('solo-level').textContent = level.level;
  $('solo-xp').textContent = progress.xp + ' / ' + level.nextLevelXp;
  $('solo-wins').textContent = progress.wins;
  $('solo-losses').textContent = progress.losses;
  $('solo-streak').textContent = progress.currentStreak;
  $('solo-best-streak').textContent = progress.bestStreak;
}

function winningCells() {
  if (!game.winner) return [];
  const { row, col } = game.lastMove;
  for (const [dr, dc] of [[1,0],[0,1],[1,1],[1,-1]]) {
    const ids = [row * BOARD_SIZE + col];
    for (const sign of [-1, 1]) {
      let r = row, c = col;
      while (game.board[r += dr * sign]?.[c += dc * sign] === game.winner) ids.push(r * BOARD_SIZE + c);
    }
    if (ids.length >= 5) return ids;
  }
  return [];
}

const board = $('gomoku-board');
const cells = Array.from({ length: BOARD_SIZE ** 2 }, (_, i) => {
  const r = Math.floor(i / BOARD_SIZE), c = i % BOARD_SIZE;
  const el = document.createElement('button');
  el.className = 'cell';
  if (!r) el.classList.add('top');
  if (!c) el.classList.add('left');
  if (r === BOARD_SIZE - 1) el.classList.add('bottom');
  if (c === BOARD_SIZE - 1) el.classList.add('right');
  if ([3,9,15].includes(r) && [3,9,15].includes(c)) el.classList.add('star-point');
  el.onclick = () => play(r, c);
  board.append(el);
  return el;
});

function setStatus(text) {
  $('room-status').classList.toggle('long', text.length > 8);
  $('room-status').textContent = text;
}

function renderPlayers() {
  for (const color of ['black', 'white']) {
    const self = color === seat;
    const player = $(color + '-player');
    const nickname = mode === 'online' && (self ? myName : friendName);
    player.textContent = nickname || (mode === 'local' ? (color === 'black' ? '1P' : '2P') :
      self ? '나' : mode === 'solo' ? 'AI' : '친구');
    player.classList.toggle('long-name', player.textContent.length > 4);
    $(color + '-seat').classList.toggle('mine', mode === 'online' && self && !!myName);
  }
}

function render() {
  const local = mode === 'local';
  const done = game.status === 'finished';
  const mine = local || seat === game.turn;
  const wins = winningCells();
  board.className = 'board' + (!done && mine ? ' my-turn-' + game.turn : '');
  cells.forEach((el, i) => {
    const r = Math.floor(i / BOARD_SIZE), c = i % BOARD_SIZE;
    const stone = game.board[r][c];
    el.disabled = done || !mine || !!stone;
    el.setAttribute('aria-label', (r+1) + '행 ' + (c+1) + '열 ' + (name[stone] || '빈칸'));
    el.replaceChildren();
    if (!stone) return;
    const piece = document.createElement('span');
    piece.className = 'stone ' + stone;
    if (r === game.lastMove.row && c === game.lastMove.col) piece.classList.add('last');
    if (wins.includes(i)) piece.classList.add('win');
    el.append(piece);
  });
  $('my-seat').textContent = local ? '교대' : name[seat];
  $('count').textContent = count + '수';
  renderPlayers();
  for (const color of ['black', 'white']) {
    $(color + '-seat').classList.toggle('turn-' + color + '-active', !done && game.turn === color);
  }
  const result = game.winner ? name[game.winner] + ' 승리!' : '무승부';
  const turn = local ? name[game.turn] + ' 차례' : mine ? '내 차례' :
    mode === 'solo' ? 'AI가 생각 중입니다' : '친구 차례';
  setStatus(done ? result : turn);
  const again = $('reset-game-btn');
  again.disabled = mode === 'online' && (!done || requested);
  again.textContent = requested ? '응답 대기 중' : offered ? '재대국 수락' : '다시 하기';
}

$('reset-game-btn').onclick = () => {
  if (mode !== 'online') return reset();
  if (game.status !== 'finished' || requested || !transmit({ type: 'again' })) return;
  requested = true;
  if (offered) reset();
  else render();
};
function askName(code = '') {
  joinCode = code;
  $('identity-title').textContent = code ? '친구 방 입장' : '친구 초대하기';
  $('confirm-name').textContent = code ? '입장하기' : '초대 코드 만들기';
  screen('identity');
  $('nickname').focus();
}
$('host').onclick = () => askName();
$('join').onsubmit = event => { event.preventDefault(); askName($('code').value); };
$('identity-back').onclick = () => screen('home');
$('nickname-form').onsubmit = event => {
  event.preventDefault();
  myName = cleanName($('nickname').value);
  $('nickname').value = myName;
  if (joinCode) room.join(joinCode);
  else room.host();
};
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('invite').textContent);
    $('copy').textContent = '복사 완료';
  } catch { $('help').textContent = '위의 숫자 6자리를 직접 알려 주세요.'; }
};
$('cancel').onclick = $('leave-room-btn').onclick = () => leave();
window.addEventListener('pagehide', () => leave());
$('local').onclick = () => start('local');
$('solo').onclick = () => screen('practice');
$('back').onclick = () => screen('home');
$('solo-start-btn').onclick = () => start('solo', 'black');
for (const button of document.querySelectorAll('[data-difficulty]')) {
  button.setAttribute('aria-pressed', String(button.dataset.difficulty === difficulty));
  button.onclick = () => {
    document.querySelector('[data-difficulty].active').classList.remove('active');
    button.classList.add('active');
    for (const item of document.querySelectorAll('[data-difficulty]'))
      item.setAttribute('aria-pressed', String(item === button));
    difficulty = button.dataset.difficulty;
  };
}
let audio;
function unlockAudio() {
  if (!$('sfx').checked || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch { /* Sound is optional. */ }
}
document.addEventListener('click', unlockAudio, true);
function stoneSound(color) {
  if (!$('sfx').checked || audio?.state !== 'running') return;
  const length = Math.ceil(audio.sampleRate * .065);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const t = i / audio.sampleRate;
    const impact = Math.sin(t * (color === 'black' ? 4700 : 6400));
    samples[i] = (.28 * impact + .24 * (Math.random() - .5)) * Math.exp(-t * 105);
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start();
}
function applySettings() {
  $('sound').setAttribute('aria-pressed', String($('sfx').checked));
  for (const key of ['marker', 'preview']) document.body.classList.toggle('no-' + key, !$(key).checked);
}
for (const key of ['sfx', 'marker', 'preview']) {
  try { $(key).checked = localStorage.getItem('omok-' + key) !== 'off'; } catch {}
  $(key).onchange = () => {
    try { localStorage.setItem('omok-' + key, $(key).checked ? 'on' : 'off'); } catch {}
    applySettings();
  };
}
$('settings').onclick = () => $('options').showModal();
$('sound').onclick = () => {
  $('sfx').checked = !$('sfx').checked;
  $('sfx').onchange();
  unlockAudio();
};
applySettings();
showProgress();
