// ========================================================
// 낭떠러지 가위바위보 - Full Edition Engine
// 파워 횟수 제한 + 멀티 방장 시작/폭파 + Host 동기화 완벽 보장
// ========================================================

document.addEventListener('DOMContentLoaded', () => {
  // --- 상수 설정 ---
  const DECIDE_MS = 15000;      // 15초 선택 시간
  const RESULT_MS = 5000;       // 5초 가위바위보 결과("이겼다/졌다/비겼다") 확인 시간
  const SET_RESULT_MS = 3000;   // 3초 한판 스코어("1승!/1패!/1승 1패! 등") 확인 시간

  const HAND_KEYS = ['scissors', 'rock', 'paper'];
  const HANDS = {
    scissors: { name: '가위', emoji: '✌️', beats: 'paper' },
    rock: { name: '바위', emoji: '✊', beats: 'scissors' },
    paper: { name: '보', emoji: '🖐️', beats: 'rock' }
  };

  const t = (key, vars) => window.I18N.t(key, vars);
  const getPowerName = (bet) => window.I18N.getPowerName(bet);

  // 싱글 10단계 AI 캐릭터 정보 (한글 / 영문 / 스페인어)
  const SINGLE_STAGES = [
    { stage: 1, name: '초보 다람쥐', nameEn: 'Squirrel', nameEs: 'Ardilla', emoji: '🐿️' },
    { stage: 2, name: '골목길 대장', nameEn: 'Alley Cat', nameEs: 'Gato Bravo', emoji: '😼' },
    { stage: 3, name: '바위산 수련생', nameEn: 'Rock Monk', nameEs: 'Monje Roca', emoji: '🪨' },
    { stage: 4, name: '질풍의 권사', nameEn: 'Wind Fist', nameEs: 'Puño Viento', emoji: '🌪️' },
    { stage: 5, name: '강철 골렘', nameEn: 'Iron Golem', nameEs: 'Gólem Acero', emoji: '🛡️' },
    { stage: 6, name: '그림자 닌자', nameEn: 'Shadow Ninja', nameEs: 'Ninja Sombra', emoji: '🥷' },
    { stage: 7, name: '심리전의 마왕', nameEn: 'Mind Demon', nameEs: 'Demonio', emoji: '😈' },
    { stage: 8, name: '절벽의 수호신', nameEn: 'Cliff Guard', nameEs: 'Guardián', emoji: '⚡' },
    { stage: 9, name: '패왕 드래곤', nameEn: 'Dragon Lord', nameEs: 'Rey Dragón', emoji: '🐲' },
    { stage: 10, name: '가위바위보 황제', nameEn: 'RPS Emperor', nameEs: 'Emperador', emoji: '👑' }
  ];

  function getStageDisplayName(stg) {
    if (!stg) return '';
    if (window.I18N.lang === 'es') return stg.nameEs;
    return window.I18N.lang === 'en' ? stg.nameEn : stg.name;
  }

  // --- 사용자 영구 데이터 (localStorage) ---
  const USER_KEY = 'jump2you_user_profile_v2';
  let userProfile = loadUserProfile();

  function loadUserProfile() {
    try {
      const data = JSON.parse(localStorage.getItem(USER_KEY));
      if (data && typeof data === 'object') {
        return {
          nickname: data.nickname || '',
          highestStage: data.highestStage || 1,
          masterTitle: !!data.masterTitle,
          wins: typeof data.wins === 'number' ? data.wins : 0,
          losses: typeof data.losses === 'number' ? data.losses : 0
        };
      }
    } catch (e) { /* ignore */ }
    return { nickname: '', highestStage: 1, masterTitle: false, wins: 0, losses: 0 };
  }

  function persistUserProfileOnly() {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(userProfile));
    } catch (e) {}
  }

  function saveUserProfile() {
    persistUserProfileOnly();
    updateMainBadgeUI();
  }

  function getRankTier(highest, isMaster) {
    if (isMaster || highest >= 10) return 'master';
    if (highest >= 8) return 't8';
    if (highest >= 5) return 't5';
    if (highest >= 3) return 't3';
    return 't1';
  }

  function normalizeRankTier(raw) {
    if (!raw) return 't1';
    if (raw === 'master' || raw === 't8' || raw === 't5' || raw === 't3' || raw === 't1') return raw;
    const s = String(raw);
    if (s.includes('💎')) return 'master';
    const stars = (s.match(/⭐/g) || []).length;
    if (stars >= 3) return 't8';
    if (stars === 2) return 't5';
    if (stars === 1) return 't3';
    return 't1';
  }

  function getBadgeMark(highest, isMaster) {
    return getRankTier(highest, isMaster);
  }

  function getRankBadgeSVG(tier) {
    const tKey = normalizeRankTier(tier);
    if (window.CharSprites && typeof window.CharSprites.getRankBadgeSVG === 'function') {
      return window.CharSprites.getRankBadgeSVG(tKey);
    }
    return '';
  }

  function renderNameWithBadge(el, tier, name) {
    if (!el) return;
    el.innerHTML = `<span class="name-with-badge">${getRankBadgeSVG(tier)}<span class="name-text">${escapeHtml(name)}</span></span>`;
  }

  function getTierText(highest, isMaster) {
    if (isMaster || highest >= 10) return t('tierMaster');
    if (highest >= 8) return t('tier8');
    if (highest >= 5) return t('tier5');
    if (highest >= 3) return t('tier3');
    return t('tier1');
  }

  // --- 게임 상태 관리 ---
  const state = {
    mode: 'SINGLE',       // 'SINGLE' | 'MULTI'
    currentStage: 1,      // 싱글 1~10단계
    pos: 0,               // -5 ~ +5 (내 땅 = 5 + pos)
    round: 1,             // 현재 세트 내 라운드

    // 3판 2승제 (Best of 3)
    setWinsPlayer: 0,
    setWinsOpponent: 0,
    setHistory: [],       // ['P', 'O', 'P']

    playerBet: 1,
    phase: 'IDLE',        // IDLE | ACTIVE | RESULT | SET_OVER | MATCH_OVER

    // ★ [요구사항 1] 파워 사용 횟수 제한 (1판당 기준)
    // 약파워 무제한 / 중파워 7회 / 강파워 5회 / 필살기 조건충족 시 3회
    powerCounts: {
      p1: Infinity,
      p2: 7,
      p3: 5,
      p4: 0
    },
    aiPowerCounts: {
      p1: Infinity,
      p2: 7,
      p3: 5,
      p4: 0
    },

    // 필살기 추적용: 약파워(1) 연속 사용 횟수
    weakStreakPlayer: 0,
    weakStreakOpponent: 0,

    // 멀티플레이 상태
    isHost: false,
    roomId: null,
    matchId: null,
    opponentNickname: '',
    opponentBadge: 't1',
    multiChoices: { host: null, guest: null },
    multiSubmitted: false,
    pendingRoomTitle: '',
    pendingRoomTier: 't1',
    pendingGuestJoin: false,

    // 활성 인게임 진행 상태 플래그 & 중복 승/패 방지 가드
    isGameActive: false,
    hasPenalizedUnload: false,
    matchFinalized: false
  };

  // 비정상 종료(창 닫기/강제 종료 등) 방지용 세션 키
  const ACTIVE_GAME_KEY = 'jump2you_active_game_session';

  // --- 인게임 세션 및 하트비트/LWT/이탈 감지 관리 ---
  let multiHeartbeatSendTimer = null;
  let multiHeartbeatCheckTimer = null;
  let selfDisconnectTimer = null;
  let matchWillClient = null;
  let lastOpponentHeartbeat = Date.now();
  let isSelfDisconnected = false;

  function generateMatchId() {
    return 'm_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7);
  }

  // MQTT Last Will & Testament 전용 보조 클라이언트 (강제 종료/프로세스 킬 시 브로커가 즉시 상대에게 이탈 통보)
  function connectMatchWillClient(roomId, matchId) {
    disconnectMatchWillClient();
    if (!roomId || !matchId || typeof Paho === 'undefined') return;
    try {
      const willId = 'j2uw_' + Math.random().toString(36).substring(2, 10);
      const wc = new Paho.MQTT.Client(MQTT_BROKER, MQTT_PORT, MQTT_PATH, willId);
      const willMsg = new Paho.MQTT.Message(JSON.stringify({
        type: 'PEER_FORFEIT_LWT',
        sender: state.isHost ? 'HOST' : 'GUEST',
        nick: userProfile.nickname,
        matchId: matchId
      }));
      willMsg.destinationName = `jump2you/room/${roomId}`;
      willMsg.qos = 1;
      willMsg.retained = false;

      matchWillClient = wc;
      wc.onConnectionLost = () => {
        if (matchWillClient === wc) matchWillClient = null;
      };
      wc.connect({
        useSSL: true,
        timeout: 5,
        keepAliveInterval: 10,
        willMessage: willMsg,
        onSuccess: () => {
          if (matchWillClient !== wc || !state.isGameActive || state.roomId !== roomId) {
            try { wc.disconnect(); } catch (e) {}
          }
        },
        onFailure: () => {
          if (matchWillClient === wc) matchWillClient = null;
        }
      });
    } catch (e) {
      matchWillClient = null;
    }
  }

  function disconnectMatchWillClient() {
    if (!matchWillClient) return;
    const wc = matchWillClient;
    matchWillClient = null;
    try {
      if (wc.isConnected()) wc.disconnect();
    } catch (e) {}
  }

  function setReconnectToastVisible(visible) {
    const toast = $('net-reconnect-toast');
    if (toast) toast.classList.toggle('hidden', !visible);
  }

  function clearSelfDisconnectTimer() {
    if (selfDisconnectTimer) {
      clearTimeout(selfDisconnectTimer);
      selfDisconnectTimer = null;
    }
    isSelfDisconnected = false;
    setReconnectToastVisible(false);
  }

  function handleSelfNetworkDrop() {
    if (!state.isGameActive || state.mode !== 'MULTI' || state.matchFinalized) return;
    if (isSelfDisconnected) return;
    isSelfDisconnected = true;
    setReconnectToastVisible(true);

    selfDisconnectTimer = setTimeout(() => {
      if (state.isGameActive && state.mode === 'MULTI' && !state.matchFinalized && isSelfDisconnected) {
        handleSelfDisconnectLoss();
      }
    }, 6500);
  }

  function handleSelfDisconnectLoss() {
    if (!state.isGameActive || state.matchFinalized) return;
    state.matchFinalized = true;
    closeAppDialog();
    clearSelfDisconnectTimer();
    markGameFinished();

    clearInterval(shuffleId);
    clearInterval(countdownId);
    clearTimeout(resultTimeoutId);
    clearTimeout(speakTimeoutId);
    resetPunchFX();
    overlay.classList.add('hidden');

    userProfile.losses = (userProfile.losses || 0) + 1;
    saveUserProfile();
    leaveRoomClean(true);

    window.soundEngine.playDefeat();
    showScreen(screenLobby);
    showNoticeModal(t('alertSelfDisconnectLoss'), {
      title: t('dialogTitleDisconnect'),
      icon: '📡',
      tone: 'danger'
    });
  }

  function markGameActive(mode, matchId = null) {
    state.isGameActive = true;
    state.hasPenalizedUnload = false;
    state.matchFinalized = false;
    state.multiSubmitted = false;
    state.matchId = matchId || (mode === 'MULTI' ? generateMatchId() : null);
    clearSelfDisconnectTimer();

    try {
      localStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify({
        mode: mode,
        matchId: state.matchId,
        startedAt: Date.now()
      }));
    } catch (e) {}

    if (mode === 'MULTI') {
      startMultiHeartbeat();
      connectMatchWillClient(state.roomId, state.matchId);
    }

    try {
      history.pushState({ inGame: true }, '');
    } catch (e) {}
  }

  function markGameFinished() {
    state.isGameActive = false;
    state.multiSubmitted = false;
    try {
      localStorage.removeItem(ACTIVE_GAME_KEY);
    } catch (e) {}
    stopMultiHeartbeat();
    clearSelfDisconnectTimer();
    disconnectMatchWillClient();
  }

  function startMultiHeartbeat() {
    stopMultiHeartbeat();
    lastOpponentHeartbeat = Date.now();

    // 2초마다 하트비트 전송
    multiHeartbeatSendTimer = setInterval(() => {
      if (state.isGameActive && state.mode === 'MULTI' && state.roomId) {
        sendMqttMessage({
          type: 'PEER_HEARTBEAT',
          sender: state.isHost ? 'HOST' : 'GUEST',
          matchId: state.matchId
        });
      }
    }, 2000);

    // 1초마다 상대방 하트비트 확인 (내가 정상 연결된 상태에서만 9초 미응답 시 몰수승 처리)
    multiHeartbeatCheckTimer = setInterval(() => {
      if (!state.isGameActive || state.mode !== 'MULTI' || state.matchFinalized) return;
      const amConnected = mqttClient && mqttClient.isConnected() && !isSelfDisconnected;
      if (!amConnected) return;

      if (Date.now() - lastOpponentHeartbeat > 9000) {
        stopMultiHeartbeat();
        handleOpponentForfeited(t('reasonPeerDisconnect'));
      }
    }, 1000);
  }

  function stopMultiHeartbeat() {
    if (multiHeartbeatSendTimer) {
      clearInterval(multiHeartbeatSendTimer);
      multiHeartbeatSendTimer = null;
    }
    if (multiHeartbeatCheckTimer) {
      clearInterval(multiHeartbeatCheckTimer);
      multiHeartbeatCheckTimer = null;
    }
  }

  // 상대방 이탈/기권/비정상 종료 시 나의 몰수승 처리 및 대기실 자동 이동
  function handleOpponentForfeited(reasonText) {
    if (!state.isGameActive || state.matchFinalized) return;
    state.matchFinalized = true;
    closeAppDialog();
    markGameFinished();

    clearInterval(shuffleId);
    clearInterval(countdownId);
    clearTimeout(resultTimeoutId);
    clearTimeout(speakTimeoutId);
    resetPunchFX();
    overlay.classList.add('hidden');
    playerUnit.classList.remove('falling');
    aiUnit.classList.remove('falling');

    // 남은 사람에게 1승 추가
    userProfile.wins = (userProfile.wins || 0) + 1;
    saveUserProfile();

    // 유령 방 광고를 막기 위해 즉시 방 정리 (중복 ROOM_CLOSED 송신 방지)
    leaveRoomClean(true);

    window.soundEngine.playVictory();
    speak(t('speakForfeitWin'));

    showScreen(screenLobby);
    showNoticeModal(t('alertForfeitWin', { reason: reasonText || t('reasonGuestLeftGame') }), {
      title: t('dialogTitleWin'),
      icon: '🏆',
      tone: 'win'
    });
  }

  // 내가 게임 도중 나가기/기권할 때 (무조건 1패)
  function handleSurrenderOrExit() {
    if (!state.isGameActive || state.matchFinalized) return;
    state.matchFinalized = true;

    clearInterval(shuffleId);
    clearInterval(countdownId);
    clearTimeout(resultTimeoutId);
    clearTimeout(speakTimeoutId);
    resetPunchFX();
    overlay.classList.add('hidden');

    // 나간 사람 무조건 1패 추가
    userProfile.losses = (userProfile.losses || 0) + 1;
    saveUserProfile();

    if (state.mode === 'MULTI') {
      sendMqttMessage({
        type: 'PLAYER_FORFEIT',
        sender: state.isHost ? 'HOST' : 'GUEST',
        nick: userProfile.nickname,
        matchId: state.matchId
      });
      markGameFinished();
      leaveRoomClean(true);
      showScreen(screenLobby);
    } else {
      markGameFinished();
      showScreen(screenMain);
    }
  }

  // 타이머 참조
  let shuffleId = null;
  let countdownId = null;
  let resultTimeoutId = null;
  let speakTimeoutId = null;
  let hostAutoStartTimer = null;
  let hostAutoStartSec = 30;
  let pIdx = 0, aIdx = 1;

  // --- DOM 캐싱 ---
  const $ = (id) => document.getElementById(id);

  const screenMain = $('screen-main');
  const screenLobby = $('screen-lobby');
  const screenGame = $('screen-game');
  const screenWaiting = $('screen-waiting');

  const inputNickname = $('input-nickname');
  const mainUserBadge = $('main-user-badge');
  const tierBadgeText = $('tier-badge-text');
  const tierRecordText = $('tier-record-text');
  const btnModeSingle = $('btn-mode-single');
  const btnModeMulti = $('btn-mode-multi');
  const btnMainRules = $('btn-main-rules');

  const btnLobbyBack = $('btn-lobby-back');
  const lobbyMyProfile = $('lobby-my-profile');
  const lobbyNetStatus = $('lobby-net-status');
  const btnOpenCreateRoom = $('btn-open-create-room');
  const btnRefreshRooms = $('btn-refresh-rooms');
  const roomListContainer = $('room-list-container');
  const emptyRoomMsg = $('empty-room-msg');

  const waitRoomTitle = $('wait-room-title');
  const waitHostAvatar = $('wait-host-avatar');
  const waitHostName = $('wait-host-name');
  const waitGuestName = $('wait-guest-name');
  const waitGuestAvatar = $('wait-guest-avatar');
  const waitStatusMsg = $('wait-status-msg');
  const btnHostStartGame = $('btn-host-start-game');
  const btnLeaveRoom = $('btn-leave-room');

  const matchStageTitle = $('match-stage-title');
  const territoryEl = $('territory-score');
  const roundEl = $('round-num');
  const btnSoundToggle = $('btn-sound-toggle');
  const btnInGameExit = $('btn-in-game-exit');
  const tilesEl = $('tiles-container');
  const cliffBackdrop = $('cliff-backdrop');
  const playerUnit = $('player-unit');
  const aiUnit = $('ai-unit');
  const bustPlayer = $('bust-player');
  const bustPlayerSvg = $('bust-player-svg');
  const impactPlayer = $('impact-player');
  const bustAi = $('bust-ai');
  const bustAiSvg = $('bust-ai-svg');
  const impactAi = $('impact-ai');
  const flyingFist = $('flying-fist');
  const timerWrap = $('timer-wrap');
  const timerFill = $('timer-bar-fill');
  const timerSec = $('timer-seconds');

  // BO3 상황판 (깔끔한 한 줄 말줄임)
  const bo3PName = $('bo3-p-name');
  const bo3PScore = $('bo3-p-score');
  const bo3AName = $('bo3-a-name');
  const bo3AScore = $('bo3-a-score');
  const bo3PDots = $('bo3-p-dots');
  const bo3ADots = $('bo3-a-dots');

  const pZone = $('player-fighter-zone');
  const aZone = $('ai-fighter-zone');
  const pHand = $('player-hand-symbol');
  const aHand = $('ai-hand-symbol');
  const pNameEl = $('player-fighter-name');
  const aNameEl = $('ai-fighter-name');
  const pPower = $('player-power-tag');
  const aPower = $('ai-power-tag');
  const overlay = $('result-overlay');
  const resultText = $('result-text');
  const resultSub = $('result-sub');

  const decisionPanel = $('decision-panel');
  const powerBtns = document.querySelectorAll('.power-btn');
  const btnSpecial = $('btn-special');
  const rpsBtns = document.querySelectorAll('.rps-btn');
  const gameContainer = $('game-container');

  const pCnt2 = $('p-cnt-2');
  const pCnt3 = $('p-cnt-3');
  const pCnt4 = $('p-cnt-4');

  const modalCreateRoom = $('modal-create-room');
  const inputRoomTitle = $('input-room-title');
  const btnConfirmCreateRoom = $('btn-confirm-create-room');
  const btnCancelCreateRoom = $('btn-cancel-create-room');

  const gameoverModal = $('gameover-modal');
  const modalTrophy = $('modal-trophy');
  const modalTitle = $('modal-title');
  const modalDesc = $('modal-desc');
  const modalActionBtns = $('modal-action-btns');

  const rulesModal = $('rules-modal');
  const btnCloseRules = $('btn-close-rules');

  // 커스텀 안내/확인 모달 (네이티브 alert/confirm 완전 대체)
  const appDialogModal = $('app-dialog-modal');
  const appDialogCard = $('app-dialog-card');
  const appDialogIcon = $('app-dialog-icon');
  const appDialogTitle = $('app-dialog-title');
  const appDialogMessage = $('app-dialog-message');
  const appDialogOk = $('app-dialog-ok');
  const appDialogCancel = $('app-dialog-cancel');
  let activeDialogCleanup = null;

  function closeAppDialog() {
    if (appDialogModal) appDialogModal.classList.add('hidden');
    if (activeDialogCleanup) {
      const fn = activeDialogCleanup;
      activeDialogCleanup = null;
      fn();
    }
  }

  function showNoticeModal(message, opts = {}) {
    if (!appDialogModal) return;
    closeAppDialog();
    const tone = opts.tone || 'default';
    appDialogCard.className = 'modal-card app-dialog-card' + (tone !== 'default' ? ` tone-${tone}` : '');
    appDialogIcon.textContent = opts.icon || (tone === 'win' ? '🏆' : (tone === 'danger' ? '⚠️' : 'ℹ️'));
    appDialogTitle.textContent = opts.title || t('dialogTitleNotice');
    appDialogMessage.textContent = message;
    appDialogCancel.classList.add('hidden');
    appDialogOk.textContent = opts.okText || t('dialogBtnOk');
    appDialogModal.classList.remove('hidden');

    const onOk = () => {
      appDialogModal.classList.add('hidden');
      activeDialogCleanup = null;
      appDialogOk.removeEventListener('click', onOk);
      if (typeof opts.onOk === 'function') opts.onOk();
    };
    activeDialogCleanup = () => {
      appDialogOk.removeEventListener('click', onOk);
    };
    appDialogOk.addEventListener('click', onOk);
  }

  function showConfirmModal(message, opts = {}) {
    if (!appDialogModal) return;
    closeAppDialog();
    const tone = opts.tone || 'danger';
    appDialogCard.className = 'modal-card app-dialog-card' + (tone !== 'default' ? ` tone-${tone}` : '');
    appDialogIcon.textContent = opts.icon || '⚠️';
    appDialogTitle.textContent = opts.title || t('dialogTitleConfirm');
    appDialogMessage.textContent = message;
    appDialogCancel.classList.remove('hidden');
    appDialogCancel.textContent = opts.cancelText || t('dialogBtnCancel');
    appDialogOk.textContent = opts.okText || t('dialogBtnConfirmExit');
    appDialogModal.classList.remove('hidden');

    const cleanup = () => {
      appDialogOk.removeEventListener('click', onOk);
      appDialogCancel.removeEventListener('click', onCancel);
    };
    const onOk = () => {
      appDialogModal.classList.add('hidden');
      activeDialogCleanup = null;
      cleanup();
      if (typeof opts.onConfirm === 'function') opts.onConfirm();
    };
    const onCancel = () => {
      appDialogModal.classList.add('hidden');
      activeDialogCleanup = null;
      cleanup();
      if (typeof opts.onCancel === 'function') opts.onCancel();
    };
    activeDialogCleanup = cleanup;
    appDialogOk.addEventListener('click', onOk);
    appDialogCancel.addEventListener('click', onCancel);
  }

  // ---------- 음성 합성 (TTS - 현재 언어 연동) ----------
  function speak(text) {
    if (!window.soundEngine.enabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const lang = window.I18N.lang;
      const bcp47 = lang === 'es' ? 'es-ES' : (lang === 'en' ? 'en-US' : 'ko-KR');
      u.lang = bcp47;
      u.rate = 1.05;
      u.pitch = 1.1;
      const voice = window.speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(lang));
      if (voice) u.voice = voice;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();

  function showScreen(screen) {
    [screenMain, screenLobby, screenGame].forEach(s => s.classList.add('hidden'));
    screen.classList.remove('hidden');
    if (screen === screenLobby) {
      startLobbyPruneLoop();
    } else {
      stopLobbyPruneLoop();
    }
  }

  // 언어 전환 시 정적 + 동적 UI 전체 동기화
  function applyLanguageUI(lang, persist = true) {
    window.I18N.setLang(lang, persist);
    updateMainBadgeUI();
    updateBo3UI();
    updatePowerCountsUI();
    if (pPower) {
      pPower.textContent = getPowerName(state.playerBet);
    }
    if (lobbyMyProfile && userProfile.nickname) {
      lobbyMyProfile.innerHTML = `${escapeHtml(t('lobbyMyPrefix'))} <span class="name-with-badge">${getRankBadgeSVG(getRankTier(userProfile.highestStage, userProfile.masterTitle))}<span class="name-text">${escapeHtml(userProfile.nickname)}</span></span>`;
    }
    if (!screenLobby.classList.contains('hidden')) {
      renderRoomList();
    }
  }

  // ---------- 메인 닉네임 관리 ----------
  function initMainScreen() {
    inputNickname.value = userProfile.nickname || '';

    // 언어 선택 버튼 바인딩 (한글 / ENG / ESP)
    const btnLangKo = $('btn-lang-ko');
    const btnLangEn = $('btn-lang-en');
    const btnLangEs = $('btn-lang-es');
    if (btnLangKo) {
      btnLangKo.addEventListener('click', () => {
        window.soundEngine.playClick();
        applyLanguageUI('ko', true);
      });
    }
    if (btnLangEn) {
      btnLangEn.addEventListener('click', () => {
        window.soundEngine.playClick();
        applyLanguageUI('en', true);
      });
    }
    if (btnLangEs) {
      btnLangEs.addEventListener('click', () => {
        window.soundEngine.playClick();
        applyLanguageUI('es', true);
      });
    }

    // 기기 언어 자동 감지 결과 적용 (저장된 설정 없을 시 한국어 -> ko, 스페인어 -> es, 그 외 -> en)
    applyLanguageUI(window.I18N.lang, false);

    // 한글 IME 조합 중 형제 SVG 리렌더링/불필요한 DOM 조작을 막아 자음·모음이 즉시 화면에 표시되도록 보장
    let isComposingNickname = false;
    const clearNicknameError = () => {
      const wrap = $('nickname-input-wrap');
      const hint = $('nickname-error-hint');
      if (wrap) wrap.classList.remove('input-error');
      if (hint) hint.classList.add('hidden');
    };
    const commitNicknameValue = () => {
      const nextNick = inputNickname.value.trim();
      if (userProfile.nickname !== nextNick) {
        userProfile.nickname = nextNick;
        persistUserProfileOnly();
      }
      if (nextNick) clearNicknameError();
    };

    inputNickname.addEventListener('compositionstart', () => {
      isComposingNickname = true;
      clearNicknameError();
    });
    inputNickname.addEventListener('compositionend', () => {
      isComposingNickname = false;
      commitNicknameValue();
    });
    inputNickname.addEventListener('input', (e) => {
      if (inputNickname.value.trim()) clearNicknameError();
      if (isComposingNickname || (e && e.isComposing)) return;
      commitNicknameValue();
    });
    inputNickname.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !isComposingNickname && !e.isComposing) {
        inputNickname.blur();
      }
    });
    inputNickname.addEventListener('blur', () => {
      isComposingNickname = false;
      commitNicknameValue();
    });
    if (inputRoomTitle) {
      let isComposingRoom = false;
      inputRoomTitle.addEventListener('compositionstart', () => { isComposingRoom = true; });
      inputRoomTitle.addEventListener('compositionend', () => { isComposingRoom = false; });
      inputRoomTitle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !isComposingRoom && !e.isComposing) {
          btnConfirmCreateRoom.click();
        }
      });
    }

    // 비정상 종료 (강제 종료/창 닫기 등) 감지 시 1패 추가 & 커스텀 안내 모달 표시
    try {
      const activeSession = localStorage.getItem(ACTIVE_GAME_KEY);
      if (activeSession) {
        localStorage.removeItem(ACTIVE_GAME_KEY);
        userProfile.losses = (userProfile.losses || 0) + 1;
        saveUserProfile();
        setTimeout(() => {
          showNoticeModal(t('alertAbruptExit'), {
            title: t('dialogTitlePenalty'),
            icon: '⚠️',
            tone: 'danger'
          });
        }, 350);
      }
    } catch (e) {}
  }

  function updateMainBadgeUI() {
    const tier = getRankTier(userProfile.highestStage, userProfile.masterTitle);
    // 랭크 등급이 실제로 바뀔 때만 배지 SVG를 교체해 입력창 IME 조합 방해 원천 차단
    if (mainUserBadge && mainUserBadge.dataset.tier !== tier) {
      mainUserBadge.dataset.tier = tier;
      mainUserBadge.innerHTML = getRankBadgeSVG(tier);
    }
    tierBadgeText.textContent = getTierText(userProfile.highestStage, userProfile.masterTitle);
    if (tierRecordText) {
      tierRecordText.textContent = t('recordFmt', { w: userProfile.wins || 0, l: userProfile.losses || 0 });
    }
  }

  function validateNickname() {
    if (document.activeElement === inputNickname) {
      inputNickname.blur();
    }
    const nick = inputNickname.value.trim();
    const wrap = $('nickname-input-wrap');
    const hint = $('nickname-error-hint');
    if (!nick) {
      if (wrap) {
        wrap.classList.remove('input-error');
        void wrap.offsetWidth;
        wrap.classList.add('input-error');
      }
      if (hint) hint.classList.remove('hidden');
      showNoticeModal(t('alertEnterNick'), {
        title: t('dialogTitleNick'),
        icon: '✏️',
        tone: 'default',
        onOk: () => setTimeout(() => inputNickname.focus(), 80)
      });
      return false;
    }
    if (wrap) wrap.classList.remove('input-error');
    if (hint) hint.classList.add('hidden');
    userProfile.nickname = nick;
    saveUserProfile();
    return true;
  }

  // ---------- 10칸 영토 보드 ----------
  function initTiles() {
    tilesEl.innerHTML = '';
    for (let i = 1; i <= 10; i++) {
      const t = document.createElement('div');
      t.className = 'tile';
      if (i === 1 || i === 10) t.classList.add('edge');
      t.dataset.i = i;
      t.textContent = i;
      tilesEl.appendChild(t);
    }
  }

  // 날아가는 주먹 프로젝타일 SVG (파워 단계별 불꽃/번개 이펙트)
  function buildFlyingFistSVG(power, isPlayerAttacking) {
    const auraColor = power >= 4 ? '#00e5ff' : (isPlayerAttacking ? '#ff1744' : '#2979ff');
    const flameColor = power >= 4 ? '#e040fb' : (isPlayerAttacking ? '#ffd600' : '#00e5ff');
    return `
      <svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg">
        <!-- 뒤쪽 스피드 라인 & 충격파 꼬리 -->
        <path d="M4 45 L45 25 L38 45 L45 65 Z" fill="${flameColor}" opacity="0.85"/>
        <path d="M18 20 L65 12 C95 12 114 26 114 45 C114 64 95 78 65 78 L18 70 L34 45 Z" fill="${auraColor}" opacity="0.9"/>
        <line x1="2" y1="26" x2="36" y2="26" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="0" y1="45" x2="30" y2="45" stroke="#ffd600" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="2" y1="64" x2="36" y2="64" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
        <!-- 거대 주먹 본체 -->
        <rect x="46" y="22" width="56" height="46" rx="14" fill="#ffccaa" stroke="#111" stroke-width="3.5"/>
        <!-- 손가락 마디 입체 표현 -->
        <rect x="86" y="23" width="16" height="11" rx="5" fill="#ffb085" stroke="#111" stroke-width="2.5"/>
        <rect x="88" y="34" width="16" height="11" rx="5" fill="#ffb085" stroke="#111" stroke-width="2.5"/>
        <rect x="88" y="45" width="16" height="11" rx="5" fill="#ffb085" stroke="#111" stroke-width="2.5"/>
        <rect x="85" y="56" width="15" height="11" rx="5" fill="#ffb085" stroke="#111" stroke-width="2.5"/>
        <!-- 엄지손가락 -->
        <path d="M58 66 C58 55 78 55 82 66 C82 73 58 73 58 66 Z" fill="#f5a97f" stroke="#111" stroke-width="2.8"/>
        <!-- 주먹 전면 하이라이트 광택 -->
        <path d="M56 29 L78 29" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      </svg>
    `;
  }

  // 타격 순간 맞는 얼굴 위에 터지는 코믹 폭발 이펙트 SVG
  function buildImpactBurstSVG(power) {
    const outerColor = power >= 4 ? '#e040fb' : '#ff1744';
    return `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="50,2 61,26 88,11 75,37 98,50 74,63 88,89 61,74 50,98 39,74 12,89 26,63 2,50 25,37 12,11 39,26"
                 fill="${outerColor}" stroke="#ffffff" stroke-width="2.5"/>
        <polygon points="50,16 58,34 78,24 67,42 84,50 67,58 78,76 58,66 50,84 42,66 22,76 33,58 16,50 33,42 22,24 42,34"
                 fill="#ffd600"/>
        <circle cx="50" cy="50" r="14" fill="#ffffff"/>
      </svg>
    `;
  }

  // 양쪽 상반신 포트레이트 상태 업데이트 (미니 캐릭터 & AI 1~10단계 보스와 완벽 통일)
  function updateBustPortraits(mine) {
    const oppTerritory = 10 - mine;
    if (bustPlayerSvg) {
      bustPlayerSvg.innerHTML = window.CharSprites.getBustPortraitSVG('PLAYER', 1, mine);
    }
    if (bustAiSvg) {
      const aiKind = state.mode === 'SINGLE' ? 'BOSS' : 'MULTI';
      bustAiSvg.innerHTML = window.CharSprites.getBustPortraitSVG(aiKind, state.currentStage, oppTerritory);
    }
    if (bustPlayer) {
      bustPlayer.classList.toggle('clean-glow', mine >= 6);
      bustPlayer.classList.toggle('danger-bruised', mine <= 4);
    }
    if (bustAi) {
      bustAi.classList.toggle('clean-glow', oppTerritory >= 6);
      bustAi.classList.toggle('danger-bruised', oppTerritory <= 4);
    }
  }

  // 이긴 상반신 캐릭터에서 진 상반신 캐릭터로 주먹이 날아가 때리는 애니메이션
  let punchAnimTimeoutId = null;
  let impactHideTimeoutId = null;
  function resetPunchFX() {
    clearTimeout(punchAnimTimeoutId);
    clearTimeout(impactHideTimeoutId);
    [bustPlayer, bustAi].forEach(el => {
      if (el) el.classList.remove('bust-attacking', 'bust-hit');
    });
    [impactPlayer, impactAi].forEach(el => {
      if (el) el.classList.add('hidden');
    });
    if (flyingFist) {
      flyingFist.classList.add('hidden');
      flyingFist.classList.remove('fly-to-right', 'fly-to-left');
    }
  }

  function triggerPunchAnimation(delta, power = 1) {
    if (!delta || !flyingFist) return;
    resetPunchFX();

    const isPlayerWin = delta > 0;
    const attackerBust = isPlayerWin ? bustPlayer : bustAi;
    const victimBust = isPlayerWin ? bustAi : bustPlayer;
    const victimImpact = isPlayerWin ? impactAi : impactPlayer;

    // 1. 공격자 상반신 돌진 모션 & 주먹 발사
    void flyingFist.offsetWidth;
    if (attackerBust) attackerBust.classList.add('bust-attacking');

    flyingFist.innerHTML = buildFlyingFistSVG(power, isPlayerWin);
    flyingFist.classList.remove('hidden');
    flyingFist.classList.add(isPlayerWin ? 'fly-to-right' : 'fly-to-left');

    // 2. 주먹이 상대 얼굴에 도달하는 순간(240ms) 타격 폭발 & 상처 업데이트!
    punchAnimTimeoutId = setTimeout(() => {
      if (!state.isGameActive) return;
      flyingFist.classList.add('hidden');
      window.soundEngine.playPunchImpact(power);

      if (victimBust) {
        victimBust.classList.remove('bust-hit');
        void victimBust.offsetWidth;
        victimBust.classList.add('bust-hit');
      }
      if (victimImpact) {
        victimImpact.innerHTML = buildImpactBurstSVG(power);
        victimImpact.classList.remove('hidden');
        impactHideTimeoutId = setTimeout(() => victimImpact.classList.add('hidden'), 460);
      }

      // 맞는 순간 땅 개수에 맞춰 패자는 상처가 늘어나고 승자는 깨끗해짐!
      const mine = Math.max(0, Math.min(10, 5 + state.pos));
      updateBustPortraits(mine);
    }, 240);
  }

  function updateBoard(deferBustToPunch = false) {
    const mine = Math.max(0, Math.min(10, 5 + state.pos));
    territoryEl.textContent = `🔴 ${mine} : ${10 - mine} 🔵`;

    tilesEl.querySelectorAll('.tile').forEach(t => {
      const i = +t.dataset.i;
      t.classList.toggle('mine', i <= mine);
      t.classList.toggle('theirs', i > mine);
    });

    const boundary = (mine / 10) * 100;
    playerUnit.style.left = `${Math.max(7, boundary - 7.5)}%`;
    aiUnit.style.left = `${Math.min(93, boundary + 7.5)}%`;

    const oppTerritory = 10 - mine;

    // ★ 상단 트랙 이동용 세련된 치비 캐릭터 렌더링 (5칸 이상 웃는 영웅 / 4칸 이하 우는 표정)
    const pHappy = mine >= 5;
    const pWinning = mine >= 8;
    const pKey = `p_${pHappy ? 1 : 0}_${pWinning ? 1 : 0}`;
    if (playerUnit.dataset.spriteKey !== pKey) {
      playerUnit.dataset.spriteKey = pKey;
      playerUnit.innerHTML = `<div class="char-svg-wrap">${window.CharSprites.getPlayerChibiSVG(pHappy, pWinning)}</div>`;
    }

    // 상대/AI 단계별 맞춤형 세련된 치비 캐릭터 렌더링
    if (state.mode === 'SINGLE') {
      const aPanic = oppTerritory <= 4;
      const aKey = `s_${state.currentStage}_${aPanic ? 1 : 0}`;
      if (aiUnit.dataset.spriteKey !== aKey) {
        aiUnit.dataset.spriteKey = aKey;
        aiUnit.innerHTML = `<div class="char-svg-wrap">${window.CharSprites.getBossChibiSVG(state.currentStage, aPanic)}</div>`;
      }
    } else {
      const aHappy = oppTerritory >= 5;
      const aWinning = oppTerritory >= 8;
      const aKey = `m_${aHappy ? 1 : 0}_${aWinning ? 1 : 0}`;
      if (aiUnit.dataset.spriteKey !== aKey) {
        aiUnit.dataset.spriteKey = aKey;
        aiUnit.innerHTML = `<div class="char-svg-wrap">${window.CharSprites.getMultiOppChibiSVG(aHappy, aWinning)}</div>`;
      }
    }

    if (!deferBustToPunch) {
      updateBustPortraits(mine);
    }

    // 1~10칸 뒷면 절벽 배경: 전진/후퇴 시 미세 패럴랙스 이동 및 양쪽 낭떠러지 위기 긴장감 연동
    if (cliffBackdrop) {
      const clampedPos = Math.max(-5, Math.min(5, state.pos));
      const bgShiftX = 50 + clampedPos * 2.2;
      cliffBackdrop.style.backgroundPosition = `center, center, ${bgShiftX}% 62%`;
      cliffBackdrop.classList.toggle('tension-left', mine <= 2);
      cliffBackdrop.classList.toggle('tension-right', mine >= 8);
      cliffBackdrop.classList.toggle('tension-critical', mine <= 1 || mine >= 9);
    }
  }

  // ---------- ★ [요구사항 2] 3판 2승제 상황표 (아이디 한 줄 깔끔 처리) ----------
  function updateBo3UI() {
    const pNick = userProfile.nickname || t('meLabel');
    const pTier = getRankTier(userProfile.highestStage, userProfile.masterTitle);
    renderNameWithBadge(bo3PName, pTier, pNick);
    bo3PScore.textContent = `${state.setWinsPlayer}${t('winUnit')}`;

    if (state.mode === 'SINGLE') {
      const stg = SINGLE_STAGES[state.currentStage - 1];
      bo3AName.textContent = `${stg.emoji} ${getStageDisplayName(stg)}`;
    } else {
      renderNameWithBadge(bo3AName, state.opponentBadge, state.opponentNickname || t('oppLabel'));
    }
    bo3AScore.textContent = `${state.setWinsOpponent}${t('winUnit')}`;

    const pDots = bo3PDots.querySelectorAll('.dot');
    const aDots = bo3ADots.querySelectorAll('.dot');

    pDots.forEach((d, idx) => {
      d.className = 'dot';
      d.textContent = '－';
      if (idx < state.setHistory.length) {
        if (state.setHistory[idx] === 'P') {
          d.classList.add('win');
          d.textContent = '⭕';
        } else {
          d.classList.add('lose');
          d.textContent = '❌';
        }
      }
    });

    aDots.forEach((d, idx) => {
      d.className = 'dot';
      d.textContent = '－';
      if (idx < state.setHistory.length) {
        if (state.setHistory[idx] === 'O') {
          d.classList.add('win');
          d.textContent = '⭕';
        } else {
          d.classList.add('lose');
          d.textContent = '❌';
        }
      }
    });
  }

  // ---------- ★ [요구사항 1] 파워 사용 횟수 UI 및 필살기 충전 관리 ----------
  function updatePowerCountsUI() {
    pCnt2.textContent = state.powerCounts.p2;
    pCnt3.textContent = state.powerCounts.p3;
    pCnt4.textContent = state.powerCounts.p4;

    // 소진된 버튼 비활성화
    const btnP2 = document.querySelector('.power-btn.p2');
    const btnP3 = document.querySelector('.power-btn.p3');
    if (btnP2) btnP2.classList.toggle('depleted', state.powerCounts.p2 <= 0);
    if (btnP3) btnP3.classList.toggle('depleted', state.powerCounts.p3 <= 0);

    // 필살기 버튼 활성화/잠금 상태
    if (state.powerCounts.p4 > 0) {
      btnSpecial.classList.remove('locked');
      btnSpecial.classList.add('active');
      btnSpecial.title = t('titleUltReady', { cnt: state.powerCounts.p4 });
    } else {
      btnSpecial.classList.add('locked');
      btnSpecial.classList.remove('active');
      btnSpecial.title = t('titleUltLocked');
      if (state.playerBet === 4) setPlayerPower(1);
    }
  }

  // 상대방이 약파워를 3회 연속 썼는지 확인하여 필살기 3회 충전
  function checkOpponentWeakStreak() {
    if (state.weakStreakOpponent >= 3) {
      // 3회 이상 연속 약파워 사용 시 다시 3회로 활성화 및 충전!
      if (state.powerCounts.p4 === 0) {
        window.soundEngine.playThunder();
        triggerScreenShake();
      }
      state.powerCounts.p4 = 3;
      updatePowerCountsUI();
    }
  }

  function setPlayerPower(p) {
    // 횟수 소진 여부 확인
    if (p === 2 && state.powerCounts.p2 <= 0) {
      showNoticeModal(t('alertNoMid'), { title: t('dialogTitleNotice'), icon: '🟠' });
      return;
    }
    if (p === 3 && state.powerCounts.p3 <= 0) {
      showNoticeModal(t('alertNoHard'), { title: t('dialogTitleNotice'), icon: '🔴' });
      return;
    }
    if (p === 4 && state.powerCounts.p4 <= 0) {
      showNoticeModal(t('alertNoUlt'), { title: t('dialogTitleNotice'), icon: '⚡' });
      return;
    }

    state.playerBet = p;
    pPower.textContent = getPowerName(p);
    pPower.className = `power-chip p${p}`;

    powerBtns.forEach(b => {
      b.classList.toggle('selected', +b.dataset.bet === p);
    });
  }

  // ---------- 세트 초기화 (1판 시작 시 파워 횟수 리셋) ----------
  function initSet(isNewMatch = false) {
    resetPunchFX();
    state.pos = 0;
    state.round = 1;
    state.weakStreakPlayer = 0;
    state.weakStreakOpponent = 0;

    // 1판당 횟수 리셋: 중파워 7회, 강파워 5회, 필살기 0회
    state.powerCounts.p1 = Infinity;
    state.powerCounts.p2 = 7;
    state.powerCounts.p3 = 5;
    state.powerCounts.p4 = 0;

    state.aiPowerCounts.p1 = Infinity;
    state.aiPowerCounts.p2 = 7;
    state.aiPowerCounts.p3 = 5;
    state.aiPowerCounts.p4 = 0;

    const stg = SINGLE_STAGES[state.currentStage - 1] || SINGLE_STAGES[0];
    const pNick = userProfile.nickname || t('meLabel');
    const pTier = getRankTier(userProfile.highestStage, userProfile.masterTitle);

    matchStageTitle.textContent = state.mode === 'SINGLE'
      ? t('singleStageHeader', { stage: stg.stage, name: getStageDisplayName(stg) })
      : t('multiStageHeader', { opp: state.opponentNickname });

    renderNameWithBadge(pNameEl, pTier, pNick);
    if (state.mode === 'SINGLE') {
      aNameEl.textContent = `${getStageDisplayName(stg)} ${stg.emoji}`;
    } else {
      renderNameWithBadge(aNameEl, state.opponentBadge, state.opponentNickname || t('oppLabel'));
    }

    updateBoard();
    updateBo3UI();
    updatePowerCountsUI();
    setPlayerPower(1);

    showScreen(screenGame);
    startRound();
  }

  // ---------- 싱글 AI 의사결정 (횟수 제한 반영) ----------
  function getSingleAiDecision() {
    let bet = 1;
    const canUseSpecial = state.aiPowerCounts.p4 > 0;
    const canUseHeavy = state.aiPowerCounts.p3 > 0;
    const canUseMid = state.aiPowerCounts.p2 > 0;

    if (canUseSpecial && Math.random() < 0.7) {
      bet = 4;
    } else if (state.pos >= 3 && canUseHeavy && Math.random() < 0.6) {
      bet = 3;
    } else if (state.pos <= -3 && canUseHeavy && Math.random() < 0.5) {
      bet = 3;
    } else if (canUseMid && Math.random() < 0.65) {
      bet = 2;
    } else if (canUseHeavy && Math.random() < 0.4) {
      bet = 3;
    } else {
      bet = 1; // 약파워는 무제한
    }

    const hand = HAND_KEYS[Math.floor(Math.random() * 3)];
    return { bet, hand };
  }

  function judgeRPS(pHand, aHand) {
    if (pHand === aHand) return 'draw';
    return HANDS[pHand].beats === aHand ? 'win' : 'lose';
  }

  // ---------- 싱글 게임 시작 ----------
  function startSingleGame(stageNum = 1) {
    state.mode = 'SINGLE';
    state.currentStage = stageNum;
    state.setWinsPlayer = 0;
    state.setWinsOpponent = 0;
    state.setHistory = [];
    markGameActive('SINGLE');
    initSet(true);
  }

  // 커스텀 아케이드 SVG 배틀 핸드 캐시 (셔플 및 판정 시 지연 없는 즉각 렌더링)
  const HAND_SVGS_PLAYER = {
    scissors: window.CharSprites.getHandGraphicSVG('scissors', 'hp'),
    rock: window.CharSprites.getHandGraphicSVG('rock', 'hp'),
    paper: window.CharSprites.getHandGraphicSVG('paper', 'hp')
  };
  const HAND_SVGS_AI = {
    scissors: window.CharSprites.getHandGraphicSVG('scissors', 'ha'),
    rock: window.CharSprites.getHandGraphicSVG('rock', 'ha'),
    paper: window.CharSprites.getHandGraphicSVG('paper', 'ha')
  };

  function setArenaHand(el, side, handKey) {
    if (!el) return;
    const map = side === 'PLAYER' ? HAND_SVGS_PLAYER : HAND_SVGS_AI;
    if (el.dataset.handKey !== handKey) {
      el.dataset.handKey = handKey;
      el.innerHTML = map[handKey] || '';
    }
  }

  function initHandArtUI() {
    document.querySelectorAll('.rps-hand-art[data-hand-art]').forEach(el => {
      const k = el.dataset.handArt;
      el.innerHTML = window.CharSprites.getHandGraphicSVG(k, 'btn_' + k);
    });
    setArenaHand(pHand, 'PLAYER', 'rock');
    setArenaHand(aHand, 'AI', 'scissors');
  }

  // ---------- 라운드 시작 (15초 결정 카운트다운) ----------
  function startRound() {
    state.phase = 'ACTIVE';
    state.multiSubmitted = false;
    decisionPanel.classList.remove('locked');
    overlay.classList.add('hidden');
    pZone.classList.remove('win', 'lose');
    aZone.classList.remove('win', 'lose');
    pHand.classList.remove('hand-reveal');
    aHand.classList.remove('hand-reveal');
    aPower.textContent = '?';
    aPower.className = 'power-chip';

    pHand.classList.add('shuffling');
    aHand.classList.add('shuffling');
    window.soundEngine.playRPSVoiceMelody();

    clearInterval(shuffleId);
    let tick = 0;
    shuffleId = setInterval(() => {
      pIdx = (pIdx + 1) % 3;
      aIdx = (aIdx + 1) % 3;
      setArenaHand(pHand, 'PLAYER', HAND_KEYS[pIdx]);
      setArenaHand(aHand, 'AI', HAND_KEYS[aIdx]);
      if (++tick % 2 === 0) window.soundEngine.playShuffleTick();
    }, 85);

    // 15초 타이머
    timerWrap.classList.remove('invisible');
    timerFill.classList.remove('urgent');
    let left = DECIDE_MS;
    timerFill.style.width = '100%';
    timerSec.textContent = '15';

    clearInterval(countdownId);
    countdownId = setInterval(() => {
      left -= 100;
      timerSec.textContent = Math.ceil(Math.max(0, left) / 1000);
      timerFill.style.width = `${Math.max(0, (left / DECIDE_MS) * 100)}%`;

      if (left <= 4000) {
        timerFill.classList.add('urgent');
        if (left % 1000 === 0) window.soundEngine.playTimerTick(true);
      }

      // 15초 동안 미선택 시 타임아웃 패널티: 약파워(1칸)로 패배 처리!
      if (left <= 0) {
        clearInterval(countdownId);
        handleTimeoutDefeat();
      }
    }, 100);
  }

  // 타임아웃 패배 처리
  function handleTimeoutDefeat() {
    if (state.phase !== 'ACTIVE' || state.multiSubmitted) return;

    if (state.mode === 'SINGLE') {
      const ai = getSingleAiDecision();
      const losingHand = Object.keys(HANDS).find(k => HANDS[ai.hand].beats === k) || 'scissors';
      state.playerBet = 1;
      resolveRoundSingle(losingHand, ai.hand, 1, ai.bet, true);
    } else {
      // 멀티 타임아웃: 즉시 패널 잠금 및 셔플 정지 (중복 제출 방지)
      state.multiSubmitted = true;
      clearInterval(countdownId);
      decisionPanel.classList.add('locked');
      clearInterval(shuffleId);
      pHand.classList.remove('shuffling');
      if (state.isHost) {
        const hostHand = 'scissors';
        const hostBet = 1;
        state.multiChoices.host = { hand: hostHand, bet: hostBet, isTimeout: true };
        checkMultiTurnReadyOnHost();
      } else {
        sendMqttMessage({
          type: 'CHOICE_SUBMIT',
          sender: 'GUEST',
          hand: 'scissors',
          bet: 1,
          isTimeout: true,
          matchId: state.matchId
        });
      }
    }
  }

  // 손 버튼 클릭 시
  function onPlayerChooseHand(hand) {
    if (state.phase !== 'ACTIVE' || state.multiSubmitted) return;

    // 파워 횟수 유효성 검사
    if (state.playerBet === 2 && state.powerCounts.p2 <= 0) state.playerBet = 1;
    if (state.playerBet === 3 && state.powerCounts.p3 <= 0) state.playerBet = 1;
    if (state.playerBet === 4 && state.powerCounts.p4 <= 0) state.playerBet = 1;

    window.soundEngine.playLockIn();

    if (state.mode === 'SINGLE') {
      const ai = getSingleAiDecision();
      resolveRoundSingle(hand, ai.hand, state.playerBet, ai.bet, false);
    } else {
      // 멀티플레이 제출 (제출 즉시 타임아웃 타이머 정지해 덮어쓰기 버그 차단)
      state.multiSubmitted = true;
      clearInterval(countdownId);
      if (state.isHost) {
        state.multiChoices.host = { hand, bet: state.playerBet, isTimeout: false };
        decisionPanel.classList.add('locked');
        pHand.classList.remove('shuffling');
        setArenaHand(pHand, 'PLAYER', hand);
        checkMultiTurnReadyOnHost();
      } else {
        state.multiChoices.guest = { hand, bet: state.playerBet, isTimeout: false };
        sendMqttMessage({
          type: 'CHOICE_SUBMIT',
          sender: 'GUEST',
          hand,
          bet: state.playerBet,
          isTimeout: false,
          matchId: state.matchId
        });
        decisionPanel.classList.add('locked');
        pHand.classList.remove('shuffling');
        setArenaHand(pHand, 'PLAYER', hand);
      }
    }
  }

  // ---------- 싱글 라운드 결과 판정 ----------
  function resolveRoundSingle(pHandKey, aHandKey, pBet, aBet, isTimeout = false) {
    // 횟수 차감
    if (pBet === 2 && state.powerCounts.p2 > 0) state.powerCounts.p2--;
    if (pBet === 3 && state.powerCounts.p3 > 0) state.powerCounts.p3--;
    if (pBet === 4 && state.powerCounts.p4 > 0) state.powerCounts.p4--;

    if (aBet === 2 && state.aiPowerCounts.p2 > 0) state.aiPowerCounts.p2--;
    if (aBet === 3 && state.aiPowerCounts.p3 > 0) state.aiPowerCounts.p3--;
    if (aBet === 4 && state.aiPowerCounts.p4 > 0) state.aiPowerCounts.p4--;

    // 연속 약파워 카운트
    if (pBet === 1) state.weakStreakPlayer++;
    else state.weakStreakPlayer = 0;

    if (aBet === 1) state.weakStreakOpponent++;
    else state.weakStreakOpponent = 0;

    // AI에게 플레이어의 3연속 약파워 감지 시 필살기 3회 부여
    if (state.weakStreakPlayer >= 3) state.aiPowerCounts.p4 = 3;

    // 플레이어 필살기 3회 충전 검사
    checkOpponentWeakStreak();
    updatePowerCountsUI();

    let delta = 0;
    let label = '';
    let sub = '';
    let isDrawCounter = false;

    if (isTimeout) {
      delta = -aBet;
      label = t('resTimeout');
      sub = t('subTimeout', { n: -delta });
    } else {
      const rps = judgeRPS(pHandKey, aHandKey);
      if (rps === 'win') {
        delta = pBet;
        label = t('resWin');
        sub = t('subAdvance', { n: pBet });
      } else if (rps === 'lose') {
        delta = -aBet;
        label = t('resLose');
        sub = t('subRetreat', { n: -aBet });
      } else {
        label = t('resDraw');
        if (pBet < aBet) {
          delta = aBet - pBet;
          sub = t('subAdvance', { n: delta });
          isDrawCounter = true;
        } else if (pBet > aBet) {
          delta = -(pBet - aBet);
          sub = t('subRetreat', { n: delta });
          isDrawCounter = true;
        } else {
          delta = 0;
          sub = t('subNoMove');
        }
      }
    }

    state.pos += delta;
    renderRoundOutcomeUI(pHandKey, aHandKey, pBet, aBet, delta, label, sub, isTimeout, isDrawCounter);

    // 세트 승패 결정 시 즉시 낭떠러지 추락 연출 및 효과음
    if (state.pos >= 5) {
      aiUnit.classList.add('falling');
      window.soundEngine.playFall();
    } else if (state.pos <= -5) {
      playerUnit.classList.add('falling');
      window.soundEngine.playFall();
    }

    clearTimeout(resultTimeoutId);
    resultTimeoutId = setTimeout(checkSetOrNextRoundSingle, RESULT_MS);
  }

  // 화면 연출
  function renderRoundOutcomeUI(pHandKey, aHandKey, pBet, aBet, delta, label, sub, isTimeout, isDrawCounter = false) {
    state.phase = 'RESULT';
    clearInterval(shuffleId);
    clearInterval(countdownId);

    timerWrap.classList.add('invisible');
    decisionPanel.classList.add('locked');
    pHand.classList.remove('shuffling', 'hand-reveal');
    aHand.classList.remove('shuffling', 'hand-reveal');
    setArenaHand(pHand, 'PLAYER', pHandKey);
    setArenaHand(aHand, 'AI', aHandKey);
    void pHand.offsetWidth;
    pHand.classList.add('hand-reveal');
    aHand.classList.add('hand-reveal');
    pPower.textContent = getPowerName(pBet);
    pPower.className = `power-chip p${pBet}`;
    aPower.textContent = getPowerName(aBet);
    aPower.className = `power-chip p${aBet}`;

    resultText.textContent = label;
    resultText.className = `result-text ${delta > 0 ? 'win' : delta < 0 ? 'lose' : 'draw'}`;
    resultSub.textContent = sub;
    overlay.classList.remove('hidden');

    if (delta > 0) {
      pZone.classList.add('win');
      aZone.classList.add('lose');
    } else if (delta < 0) {
      aZone.classList.add('win');
      pZone.classList.add('lose');
    }

    if (isDrawCounter && delta !== 0) {
      window.soundEngine.playCounter();
      triggerScreenShake();
    } else if (pBet === 4 || aBet === 4) {
      window.soundEngine.playSpecialHit();
      triggerScreenShake();
    } else if (delta !== 0) {
      window.soundEngine.playHit(Math.abs(delta));
    } else {
      window.soundEngine.playEqualDraw();
    }

    if (delta !== 0) {
      updateBoard(true);
      const hitPower = delta > 0 ? Math.max(pBet, Math.abs(delta)) : Math.max(aBet, Math.abs(delta));
      triggerPunchAnimation(delta, hitPower);
    } else {
      updateBoard(false);
    }
    clearTimeout(speakTimeoutId);
    speakTimeoutId = setTimeout(() => {
      if (state.isGameActive) speak(label.replace('!', ''));
    }, 200);
  }

  // ---------- 한판 승/패 결정 시 3초간 세트 스코어 결과(1승/1패/1승1패 등) 화면 연출 ----------
  function getSetResultText(myWins, oppWins) {
    if (myWins === 1 && oppWins === 0) return t('set1W');
    if (myWins === 0 && oppWins === 1) return t('set1L');
    if (myWins === 1 && oppWins === 1) return t('set1W1L');
    if (myWins === 2 && oppWins === 0) return t('set2W');
    if (myWins === 0 && oppWins === 2) return t('set2L');
    if (myWins === 2 && oppWins === 1) return t('set2W1L');
    if (myWins === 1 && oppWins === 2) return t('set1W2L');
    return t('setFallback', { my: myWins, opp: oppWins });
  }

  function showSetOutcomeUI(myWins, oppWins, isMyWin, onComplete) {
    state.phase = 'SET_RESULT';
    playerUnit.classList.remove('falling');
    aiUnit.classList.remove('falling');

    const txt = getSetResultText(myWins, oppWins);
    resultText.textContent = txt;
    resultText.className = `result-text ${isMyWin ? 'win' : 'lose'}`;

    // 팝 애니메이션 리셋하여 3초간 생동감 있게 팝업
    resultText.style.animation = 'none';
    void resultText.offsetWidth;
    resultText.style.animation = '';

    resultSub.textContent = t('setScoreSub', { my: myWins, opp: oppWins });
    overlay.classList.remove('hidden');

    pZone.classList.remove('win', 'lose');
    aZone.classList.remove('win', 'lose');
    if (isMyWin) {
      pZone.classList.add('win');
      aZone.classList.add('lose');
      window.soundEngine.playVictory();
    } else {
      aZone.classList.add('win');
      pZone.classList.add('lose');
      window.soundEngine.playDefeat();
    }

    clearTimeout(speakTimeoutId);
    speakTimeoutId = setTimeout(() => {
      if (state.isGameActive) speak(txt.replace('!', ''));
    }, 100);

    clearTimeout(resultTimeoutId);
    resultTimeoutId = setTimeout(() => {
      if (!state.isGameActive) return;
      overlay.classList.add('hidden');
      onComplete();
    }, SET_RESULT_MS);
  }

  // 싱글 세트 판정
  function checkSetOrNextRoundSingle() {
    if (state.pos >= 5) {
      handleSetOverSingle('PLAYER');
    } else if (state.pos <= -5) {
      handleSetOverSingle('OPPONENT');
    } else {
      state.round++;
      roundEl.textContent = state.round;
      startRound();
    }
  }

  function handleSetOverSingle(winner) {
    state.phase = 'SET_OVER';
    const isPlayerWon = (winner === 'PLAYER');
    if (isPlayerWon) {
      state.setWinsPlayer++;
      state.setHistory.push('P');
    } else {
      state.setWinsOpponent++;
      state.setHistory.push('O');
    }
    updateBo3UI();

    // 5초간 "이겼다/졌다" 이후 3초간 "1승!/1패!/1승 1패! 등" 보여주고 다음 단계 진행
    showSetOutcomeUI(state.setWinsPlayer, state.setWinsOpponent, isPlayerWon, () => {
      if (state.setWinsPlayer >= 2 || state.setWinsOpponent >= 2) {
        handleMatchOver(state.setWinsPlayer >= 2);
      } else {
        initSet(false);
      }
    });
  }

  // 매치 최종 종료 모달
  function handleMatchOver(isPlayerWon) {
    if (state.matchFinalized) return;
    state.matchFinalized = true;
    markGameFinished();
    state.phase = 'MATCH_OVER';
    overlay.classList.add('hidden');
    modalActionBtns.innerHTML = '';

    if (state.mode === 'SINGLE') {
      if (isPlayerWon) {
        userProfile.wins = (userProfile.wins || 0) + 1;
        window.soundEngine.playVictory();
        modalTrophy.textContent = '🏆';

        const nextStage = state.currentStage + 1;
        if (nextStage > userProfile.highestStage) {
          userProfile.highestStage = nextStage;
        }

        if (state.currentStage === 10) {
          userProfile.masterTitle = true;
          saveUserProfile();
          modalTitle.textContent = t('masterTitle');
          modalTitle.style.color = '#ffd600';
          modalDesc.textContent = t('masterDesc');
          speak(t('masterSpeak'));

          const btnRestart = document.createElement('button');
          btnRestart.className = 'primary-btn';
          btnRestart.textContent = t('btnRestart1');
          btnRestart.onclick = () => { gameoverModal.classList.add('hidden'); startSingleGame(1); };

          const btnHome = document.createElement('button');
          btnHome.className = 'secondary-btn';
          btnHome.textContent = t('btnToMain');
          btnHome.onclick = () => { gameoverModal.classList.add('hidden'); showScreen(screenMain); };

          modalActionBtns.appendChild(btnRestart);
          modalActionBtns.appendChild(btnHome);
        } else {
          let bonusMsg = '';
          if (state.currentStage === 3) bonusMsg = t('bonus3');
          if (state.currentStage === 5) bonusMsg = t('bonus5');
          if (state.currentStage === 8) bonusMsg = t('bonus8');

          saveUserProfile();
          modalTitle.textContent = t('stageWinTitle', { stage: state.currentStage, bonus: bonusMsg });
          modalTitle.style.color = '#00e676';
          modalDesc.textContent = t('stageWinDesc');
          speak(t('speakWin'));

          const btnNext = document.createElement('button');
          btnNext.className = 'primary-btn';
          btnNext.textContent = t('btnNextStage', { stage: nextStage });
          btnNext.onclick = () => { gameoverModal.classList.add('hidden'); startSingleGame(nextStage); };

          const btnHome = document.createElement('button');
          btnHome.className = 'secondary-btn';
          btnHome.textContent = t('btnToMain');
          btnHome.onclick = () => { gameoverModal.classList.add('hidden'); showScreen(screenMain); };

          modalActionBtns.appendChild(btnNext);
          modalActionBtns.appendChild(btnHome);
        }
      } else {
        userProfile.losses = (userProfile.losses || 0) + 1;
        saveUserProfile();
        window.soundEngine.playDefeat();
        modalTrophy.textContent = '💀';
        modalTitle.textContent = t('stageLoseTitle', { stage: state.currentStage });
        modalTitle.style.color = '#ff5252';
        modalDesc.textContent = t('stageLoseDesc');
        speak(t('speakLose'));

        const btnRestart = document.createElement('button');
        btnRestart.className = 'primary-btn';
        btnRestart.textContent = t('btnRestart1Retry');
        btnRestart.onclick = () => { gameoverModal.classList.add('hidden'); startSingleGame(1); };

        const btnHome = document.createElement('button');
        btnHome.className = 'secondary-btn';
        btnHome.textContent = t('btnToMain');
        btnHome.onclick = () => { gameoverModal.classList.add('hidden'); showScreen(screenMain); };

        modalActionBtns.appendChild(btnRestart);
        modalActionBtns.appendChild(btnHome);
      }
    } else {
      // 멀티플레이 매치 종료
      if (isPlayerWon) {
        userProfile.wins = (userProfile.wins || 0) + 1;
        saveUserProfile();
        window.soundEngine.playVictory();
        modalTrophy.textContent = '🏆';
        modalTitle.textContent = t('multiWinTitle');
        modalTitle.style.color = '#00e676';
        modalDesc.textContent = t('multiWinDesc', { opp: state.opponentNickname });
        speak(t('speakFinalWin'));
      } else {
        userProfile.losses = (userProfile.losses || 0) + 1;
        saveUserProfile();
        window.soundEngine.playDefeat();
        modalTrophy.textContent = '💀';
        modalTitle.textContent = t('multiLoseTitle');
        modalTitle.style.color = '#ff5252';
        modalDesc.textContent = t('multiLoseDesc', { opp: state.opponentNickname });
        speak(t('speakFinalLose'));
      }

      // ★ [요구사항] 멀티 게임 종료 후 선택 메뉴: 1. 재대결(30초 제한) / 2. 대기실로 돌아가기 / 3. 메인화면으로 돌아가기
      stopRematchCountdown();
      rematchSec = 30;
      rematchMyReady = false;
      rematchPeerReady = false;

      const btnRematch = document.createElement('button');
      btnRematch.className = 'primary-btn';
      rematchBtnEl = btnRematch;
      updateRematchButtonUI();

      btnRematch.onclick = () => {
        if (rematchMyReady) return;
        rematchMyReady = true;
        updateRematchButtonUI();

        sendMqttMessage({
          type: 'REMATCH_REQUEST',
          sender: state.isHost ? 'HOST' : 'GUEST',
          nick: userProfile.nickname
        });

        if (rematchPeerReady) {
          const nextMatchId = generateMatchId();
          sendMqttMessage({ type: 'REMATCH_START', matchId: nextMatchId });
          startMultiRematchGame(nextMatchId);
        } else {
          modalDesc.textContent = t('rematchRequestedDesc');
        }
      };

      const btnToLobby = document.createElement('button');
      btnToLobby.className = 'secondary-btn';
      btnToLobby.textContent = t('btnToLobby');
      btnToLobby.onclick = () => {
        stopRematchCountdown();
        state.phase = 'IDLE';
        gameoverModal.classList.add('hidden');
        sendMqttMessage({
          type: 'POST_MATCH_EXIT',
          sender: state.isHost ? 'HOST' : 'GUEST'
        });
        leaveRoomClean();
        showScreen(screenLobby);
      };

      const btnToMain = document.createElement('button');
      btnToMain.className = 'secondary-btn';
      btnToMain.textContent = t('btnToMain');
      btnToMain.onclick = () => {
        stopRematchCountdown();
        state.phase = 'IDLE';
        gameoverModal.classList.add('hidden');
        sendMqttMessage({
          type: 'POST_MATCH_EXIT',
          sender: state.isHost ? 'HOST' : 'GUEST'
        });
        leaveRoomClean();
        showScreen(screenMain);
      };

      modalActionBtns.appendChild(btnRematch);
      modalActionBtns.appendChild(btnToLobby);
      modalActionBtns.appendChild(btnToMain);

      // 30초 안에 재대결이 성사되지 않으면 둘 다 자동으로 대기실로 이동
      rematchTimer = setInterval(() => {
        rematchSec--;
        updateRematchButtonUI();
        if (rematchSec <= 0) {
          stopRematchCountdown();
          if (state.phase === 'MATCH_OVER') {
            state.phase = 'IDLE';
            gameoverModal.classList.add('hidden');
            sendMqttMessage({
              type: 'POST_MATCH_EXIT',
              sender: state.isHost ? 'HOST' : 'GUEST'
            });
            leaveRoomClean();
            showScreen(screenLobby);
          }
        }
      }, 1000);
    }

    gameoverModal.classList.remove('hidden');
  }

  // --- 멀티플레이 재대결(30초 카운트다운 & 즉시 재시작 & 상대 퇴장 시 자동 대기실 복귀) ---
  let rematchTimer = null;
  let rematchSec = 30;
  let rematchMyReady = false;
  let rematchPeerReady = false;
  let rematchBtnEl = null;

  function stopRematchCountdown() {
    if (rematchTimer) {
      clearInterval(rematchTimer);
      rematchTimer = null;
    }
    rematchMyReady = false;
    rematchPeerReady = false;
    rematchBtnEl = null;
  }

  function updateRematchButtonUI() {
    if (!rematchBtnEl) return;
    if (rematchMyReady) {
      rematchBtnEl.textContent = t('btnRematchWait', { sec: rematchSec });
      rematchBtnEl.disabled = true;
      rematchBtnEl.style.opacity = '0.8';
    } else if (rematchPeerReady) {
      rematchBtnEl.textContent = t('btnRematchAccept', { sec: rematchSec });
      rematchBtnEl.disabled = false;
      rematchBtnEl.style.opacity = '1';
    } else {
      rematchBtnEl.textContent = t('btnRematch', { sec: rematchSec });
      rematchBtnEl.disabled = false;
      rematchBtnEl.style.opacity = '1';
    }
  }

  function startMultiRematchGame(matchId = null) {
    if (state.isGameActive) return;
    stopRematchCountdown();
    gameoverModal.classList.add('hidden');

    state.mode = 'MULTI';
    state.setWinsPlayer = 0;
    state.setWinsOpponent = 0;
    state.setHistory = [];
    state.multiChoices = { host: null, guest: null };

    markGameActive('MULTI', matchId);
    initSet(true);
  }

  function handlePeerLeftPostMatch() {
    if (state.phase !== 'MATCH_OVER') return;
    stopRematchCountdown();
    state.phase = 'IDLE';
    gameoverModal.classList.add('hidden');
    leaveRoomClean();
    showScreen(screenLobby);
  }

  function triggerScreenShake() {
    gameContainer.classList.add('screen-shake');
    setTimeout(() => gameContainer.classList.remove('screen-shake'), 380);
  }

  // ========================================================
  // ★ [요구사항 3, 4, 5] 멀티플레이 완벽 동기화 (Host-Authoritative)
  // ========================================================
  let mqttClient = null;
  const MQTT_BROKER = 'broker.hivemq.com';
  const MQTT_PORT = 8884;
  const MQTT_PATH = '/mqtt';
  const TOPIC_LOBBY = 'jump2you/lobby/v2/rooms';
  let roomAnnounceTimer = null;
  let lobbyPruneTimer = null;
  let activeRooms = {};

  function stopRoomAnnounceLoop(removeFromLobby = false) {
    if (roomAnnounceTimer) {
      clearInterval(roomAnnounceTimer);
      roomAnnounceTimer = null;
    }
    if (removeFromLobby && state.roomId && state.isHost) {
      sendMqttMessage({ type: 'REMOVE_ROOM', roomId: state.roomId }, TOPIC_LOBBY);
    }
  }

  function startRoomAnnounceLoop(title, hostTier) {
    stopRoomAnnounceLoop(false);
    const announce = () => {
      if (!state.roomId || !state.isHost || state.isGameActive || state.opponentNickname) return;
      sendMqttMessage({
        type: 'ANNOUNCE_ROOM',
        roomId: state.roomId,
        title: title,
        hostNick: userProfile.nickname,
        hostBadge: hostTier
      }, TOPIC_LOBBY);
    };
    announce();
    roomAnnounceTimer = setInterval(announce, 2000);
  }

  function startLobbyPruneLoop() {
    stopLobbyPruneLoop();
    lobbyPruneTimer = setInterval(() => {
      if (!screenLobby.classList.contains('hidden')) {
        renderRoomList();
      }
    }, 3000);
  }

  function stopLobbyPruneLoop() {
    if (lobbyPruneTimer) {
      clearInterval(lobbyPruneTimer);
      lobbyPruneTimer = null;
    }
  }

  function initMqtt() {
    if (mqttClient && mqttClient.isConnected()) return;

    const clientId = 'j2u_' + Math.random().toString(36).substring(2, 10);
    mqttClient = new Paho.MQTT.Client(MQTT_BROKER, MQTT_PORT, MQTT_PATH, clientId);

    mqttClient.onConnectionLost = () => {
      lobbyNetStatus.textContent = t('netLost');
      lobbyNetStatus.previousElementSibling.className = 'status-dot offline';
      if (state.isGameActive && state.mode === 'MULTI') {
        handleSelfNetworkDrop();
      }
      setTimeout(initMqtt, 2000);
    };

    mqttClient.onMessageArrived = (message) => {
      try {
        const payload = JSON.parse(message.payloadString);
        handleMqttMessage(message.destinationName, payload);
      } catch (e) { /* ignore */ }
    };

    mqttClient.connect({
      useSSL: true,
      timeout: 5,
      keepAliveInterval: 15,
      onSuccess: () => {
        lobbyNetStatus.textContent = t('netOnline');
        lobbyNetStatus.previousElementSibling.className = 'status-dot online';
        mqttClient.subscribe(TOPIC_LOBBY);
        if (state.roomId) {
          mqttClient.subscribe(`jump2you/room/${state.roomId}`);
          // 연결 완료 전 방 생성/입장 시 지연된 구독·광고·입장 신호 즉시 처리
          if (state.isHost && !state.isGameActive && !state.opponentNickname && state.pendingRoomTitle) {
            startRoomAnnounceLoop(state.pendingRoomTitle, state.pendingRoomTier);
          } else if (!state.isHost && state.pendingGuestJoin && !state.isGameActive) {
            state.pendingGuestJoin = false;
            sendMqttMessage({
              type: 'GUEST_JOINED',
              guestNick: userProfile.nickname,
              guestBadge: getRankTier(userProfile.highestStage, userProfile.masterTitle)
            });
          }
        }
        if (state.isGameActive && state.mode === 'MULTI' && !state.matchFinalized) {
          clearSelfDisconnectTimer();
          lastOpponentHeartbeat = Date.now();
          sendMqttMessage({
            type: 'PEER_HEARTBEAT',
            sender: state.isHost ? 'HOST' : 'GUEST',
            matchId: state.matchId
          });
        }
      },
      onFailure: () => {
        lobbyNetStatus.textContent = t('netFail');
        lobbyNetStatus.previousElementSibling.className = 'status-dot offline';
        setTimeout(initMqtt, 3000);
      }
    });
  }

  function sendMqttMessage(obj, topic = null) {
    if (!mqttClient || !mqttClient.isConnected()) return;
    const dest = topic || `jump2you/room/${state.roomId}`;
    const msg = new Paho.MQTT.Message(JSON.stringify(obj));
    msg.destinationName = dest;
    mqttClient.send(msg);
  }

  function handleMqttMessage(topic, data) {
    // 1. 로비 방 목록
    if (topic === TOPIC_LOBBY) {
      if (data.type === 'ANNOUNCE_ROOM') {
        activeRooms[data.roomId] = { ...data, lastSeen: Date.now() };
        renderRoomList();
      } else if (data.type === 'REMOVE_ROOM') {
        // 방장이 방을 나갔을 때 로비 목록에서 즉시 삭제!
        delete activeRooms[data.roomId];
        renderRoomList();
      }
      return;
    }

    // 2. 방 내부 메시지
    if (topic === `jump2you/room/${state.roomId}`) {
      switch (data.type) {
        case 'GUEST_JOINED':
          if (state.isHost) {
            // 이미 경기 중이거나 다른 참가자가 있는 방에 제3자 난입 차단!
            if (state.isGameActive || state.phase === 'MATCH_OVER' || state.opponentNickname) break;
            stopRoomAnnounceLoop(true);
            state.opponentNickname = data.guestNick;
            state.opponentBadge = normalizeRankTier(data.guestBadge);
            renderNameWithBadge(waitGuestName, state.opponentBadge, data.guestNick);
            waitGuestAvatar.innerHTML = window.CharSprites.getBustPortraitSVG('MULTI', 1, 7);

            // ★ [요구사항 3] 방장 전용 [게임 시작 (30초)] 버튼 활성화 및 30초 자동 시작 타이머
            btnHostStartGame.classList.remove('hidden');
            waitStatusMsg.textContent = t('waitGuestJoinedHost');
            startHostAutoStartCountdown();
          }
          break;

        case 'GUEST_WAITING_SYNC':
          // 게스트 화면 상태 업데이트
          if (!state.isHost) {
            waitStatusMsg.textContent = t('waitHostCountdown', { sec: data.sec });
          }
          break;

        case 'GUEST_LEFT':
          if (state.isHost) {
            if (state.isGameActive) {
              handleOpponentForfeited(t('reasonGuestLeftGame'));
            } else if (state.phase === 'MATCH_OVER') {
              handlePeerLeftPostMatch();
            } else {
              stopHostAutoStartCountdown();
              state.opponentNickname = '';
              state.opponentBadge = 't1';
              waitGuestName.textContent = t('guestWaiting');
              waitGuestAvatar.textContent = '⏳';
              btnHostStartGame.classList.add('hidden');
              waitStatusMsg.textContent = t('waitOtherPlayer');
              if (state.pendingRoomTitle) {
                startRoomAnnounceLoop(state.pendingRoomTitle, state.pendingRoomTier);
              }
              showNoticeModal(t('alertGuestLeftWait'), { title: t('dialogTitleRoom'), icon: '🚪' });
            }
          }
          break;

        // ★ [요구사항 4] 방장이 나가서 방이 폭파되었을 때 게스트 강제 퇴장
        case 'ROOM_CLOSED':
          if (!state.isHost) {
            if (state.isGameActive) {
              handleOpponentForfeited(t('reasonHostLeftGame'));
            } else if (state.phase === 'MATCH_OVER') {
              handlePeerLeftPostMatch();
            } else {
              leaveRoomClean(true);
              showScreen(screenLobby);
              showNoticeModal(t('alertRoomClosedWait'), { title: t('dialogTitleRoom'), icon: '🚪' });
            }
          }
          break;

        case 'POST_MATCH_EXIT':
          // 게임 종료 후 한 명이라도 대기실/메인화면 이동 선택 시 나머지 한 명도 자동으로 대기실로 이동
          if ((state.isHost && data.sender === 'GUEST') || (!state.isHost && data.sender === 'HOST')) {
            handlePeerLeftPostMatch();
          }
          break;

        case 'REMATCH_REQUEST':
          if ((state.isHost && data.sender === 'GUEST') || (!state.isHost && data.sender === 'HOST')) {
            if (state.phase === 'MATCH_OVER') {
              rematchPeerReady = true;
              if (rematchMyReady) {
                const nextMatchId = generateMatchId();
                sendMqttMessage({ type: 'REMATCH_START', matchId: nextMatchId });
                startMultiRematchGame(nextMatchId);
              } else {
                updateRematchButtonUI();
                modalDesc.textContent = t('rematchIncomingDesc', { nick: data.nick || t('oppLabel') });
              }
            }
          }
          break;

        case 'REMATCH_START':
          if (state.phase === 'MATCH_OVER') {
            startMultiRematchGame(data.matchId || null);
          }
          break;

        case 'PLAYER_FORFEIT':
        case 'PEER_FORFEIT_LWT':
          // 상대방이 기권/이탈/창 닫기/강제 종료(LWT 감지 포함)
          if (data.matchId && state.matchId && data.matchId !== state.matchId) break;
          if ((state.isHost && data.sender === 'GUEST') || (!state.isHost && data.sender === 'HOST')) {
            const msg = data.type === 'PEER_FORFEIT_LWT'
              ? t('reasonPeerDisconnect')
              : t('reasonPeerForfeit', { nick: data.nick || t('oppLabel') });
            handleOpponentForfeited(msg);
          }
          break;

        case 'PEER_HEARTBEAT':
          if (data.matchId && state.matchId && data.matchId !== state.matchId) break;
          if ((state.isHost && data.sender === 'GUEST') || (!state.isHost && data.sender === 'HOST')) {
            lastOpponentHeartbeat = Date.now();
          }
          break;

        case 'GAME_START':
          // 게스트 게임 시작 수신
          if (!state.isHost) {
            stopHostAutoStartCountdown();
            stopRematchCountdown();
            gameoverModal.classList.add('hidden');
            state.opponentNickname = data.hostNick;
            state.opponentBadge = normalizeRankTier(data.hostBadge);
            screenWaiting.classList.add('hidden');
            state.mode = 'MULTI';
            state.setWinsPlayer = 0;
            state.setWinsOpponent = 0;
            state.setHistory = [];
            markGameActive('MULTI', data.matchId || null);
            initSet(true);
          }
          break;

        case 'CHOICE_SUBMIT':
          // 게스트가 선택을 제출 -> 호스트가 수신
          if (data.matchId && state.matchId && data.matchId !== state.matchId) break;
          if (state.isHost && data.sender === 'GUEST' && state.isGameActive) {
            state.multiChoices.guest = { hand: data.hand, bet: data.bet, isTimeout: !!data.isTimeout };
            checkMultiTurnReadyOnHost();
          }
          break;

        // ★ [요구사항 5] 호스트의 공식 판정 동기화 (Host-Authoritative Sync)
        case 'ROUND_SYNC':
          if (data.matchId && state.matchId && data.matchId !== state.matchId) break;
          if (state.isGameActive) {
            handleRoundSyncMessage(data);
          }
          break;
      }
    }
  }

  // --- ★ [요구사항 3] 방장 30초 카운트다운 타이머 ---
  function startHostAutoStartCountdown() {
    stopHostAutoStartCountdown();
    hostAutoStartSec = 30;
    btnHostStartGame.textContent = t('btnStartHost', { sec: hostAutoStartSec });

    hostAutoStartTimer = setInterval(() => {
      hostAutoStartSec--;
      btnHostStartGame.textContent = t('btnStartHost', { sec: hostAutoStartSec });

      // 게스트에게도 남은 초 전송
      sendMqttMessage({ type: 'GUEST_WAITING_SYNC', sec: hostAutoStartSec });

      if (hostAutoStartSec <= 0) {
        stopHostAutoStartCountdown();
        triggerHostStartGame();
      }
    }, 1000);
  }

  function stopHostAutoStartCountdown() {
    clearInterval(hostAutoStartTimer);
    hostAutoStartTimer = null;
  }

  // 방장이 게임 시작 버튼 누름 또는 30초 자동 시작
  function triggerHostStartGame() {
    if (!mqttClient || !mqttClient.isConnected()) {
      showNoticeModal(t('alertHostConnLostStart'), { title: t('dialogTitleDisconnect'), icon: '📡', tone: 'danger' });
      return;
    }
    stopHostAutoStartCountdown();
    stopRoomAnnounceLoop(true);
    btnHostStartGame.classList.add('hidden');

    const newMatchId = generateMatchId();
    sendMqttMessage({
      type: 'GAME_START',
      hostNick: userProfile.nickname,
      hostBadge: getRankTier(userProfile.highestStage, userProfile.masterTitle),
      matchId: newMatchId
    });

    screenWaiting.classList.add('hidden');
    state.mode = 'MULTI';
    state.setWinsPlayer = 0;
    state.setWinsOpponent = 0;
    state.setHistory = [];
    markGameActive('MULTI', newMatchId);
    initSet(true);
  }

  // --- ★ [요구사항 5] 호스트 공식 판정 & 결과 브로드캐스트 ---
  function checkMultiTurnReadyOnHost() {
    if (!state.isHost) return;
    if (state.multiChoices.host && state.multiChoices.guest) {
      const h = state.multiChoices.host;
      const g = state.multiChoices.guest;
      state.multiChoices.host = null;
      state.multiChoices.guest = null;

      // 1. 호스트 기준 파워 횟수 차감
      if (h.bet === 2 && state.powerCounts.p2 > 0) state.powerCounts.p2--;
      if (h.bet === 3 && state.powerCounts.p3 > 0) state.powerCounts.p3--;
      if (h.bet === 4 && state.powerCounts.p4 > 0) state.powerCounts.p4--;

      // 2. 판정 계산 (호스트 기준 이동량 deltaHost)
      let deltaHost = 0;
      let labelHost = '';
      let subHost = '';

      let rpsHost = 'draw';
      if (h.isTimeout && g.isTimeout) {
        deltaHost = 0;
        labelHost = t('resDraw');
        subHost = t('subBothTimeout');
      } else if (h.isTimeout) {
        deltaHost = -g.bet;
        labelHost = t('resTimeout');
        subHost = t('subTimeout', { n: -deltaHost });
      } else if (g.isTimeout) {
        deltaHost = h.bet;
        labelHost = t('resWin');
        subHost = t('subOppTimeout', { n: deltaHost });
      } else {
        rpsHost = judgeRPS(h.hand, g.hand);
        if (rpsHost === 'win') {
          deltaHost = h.bet;
          labelHost = t('resWin');
          subHost = t('subAdvance', { n: h.bet });
        } else if (rpsHost === 'lose') {
          deltaHost = -g.bet;
          labelHost = t('resLose');
          subHost = t('subRetreat', { n: -g.bet });
        } else {
          labelHost = t('resDraw');
          if (h.bet < g.bet) {
            deltaHost = g.bet - h.bet;
            subHost = t('subAdvance', { n: deltaHost });
          } else if (h.bet > g.bet) {
            deltaHost = -(h.bet - g.bet);
            subHost = t('subRetreat', { n: deltaHost });
          } else {
            deltaHost = 0;
            subHost = t('subNoMove');
          }
        }
      }

      state.pos += deltaHost;

      // 약파워 연속 추적 (호스트 관점)
      if (h.bet === 1) state.weakStreakPlayer++;
      else state.weakStreakPlayer = 0;

      if (g.bet === 1) state.weakStreakOpponent++;
      else state.weakStreakOpponent = 0;

      checkOpponentWeakStreak();
      updatePowerCountsUI();

      // 세트 종료 여부 판정
      let isSetOver = false;
      let setWinner = null;
      if (state.pos >= 5) {
        isSetOver = true;
        setWinner = 'HOST';
        state.setWinsPlayer++;
        state.setHistory.push('P');
      } else if (state.pos <= -5) {
        isSetOver = true;
        setWinner = 'GUEST';
        state.setWinsOpponent++;
        state.setHistory.push('O');
      }

      // 매치 종료 여부 (누군가 2승 달성)
      let isMatchOver = false;
      let matchWinner = null;
      if (state.setWinsPlayer >= 2) {
        isMatchOver = true;
        matchWinner = 'HOST';
      } else if (state.setWinsOpponent >= 2) {
        isMatchOver = true;
        matchWinner = 'GUEST';
      }

      // 공식 동기화 메시지 브로드캐스트
      const syncMsg = {
        type: 'ROUND_SYNC',
        matchId: state.matchId,
        hostHand: h.hand,
        guestHand: g.hand,
        hostBet: h.bet,
        guestBet: g.bet,
        deltaHost: deltaHost,
        newPosHost: state.pos,
        labelHost: labelHost,
        subHost: subHost,
        isSetOver: isSetOver,
        setWinner: setWinner,
        hostSetWins: state.setWinsPlayer,
        guestSetWins: state.setWinsOpponent,
        isMatchOver: isMatchOver,
        matchWinner: matchWinner,
        isHostTimeout: !!h.isTimeout,
        isGuestTimeout: !!g.isTimeout,
        isRpsDraw: (!h.isTimeout && !g.isTimeout && rpsHost === 'draw')
      };

      sendMqttMessage(syncMsg);
      // 호스트 자신도 동일한 핸들러로 렌더링
      handleRoundSyncMessage(syncMsg);
    }
  }

  // 양쪽 클라이언트가 동일하게 수신하는 턴 동기화 핸들러
  function handleRoundSyncMessage(data) {
    clearTimeout(resultTimeoutId);

    if (state.isHost) {
      // 호스트 관점 연출
      renderRoundOutcomeUI(
        data.hostHand,
        data.guestHand,
        data.hostBet,
        data.guestBet,
        data.deltaHost,
        data.labelHost,
        data.subHost,
        false,
        !!data.isRpsDraw && data.deltaHost !== 0
      );

      // 세트 종료 시 낭떠러지 추락 연출 및 효과음
      if (data.isSetOver) {
        if (data.setWinner === 'HOST') {
          aiUnit.classList.add('falling');
          window.soundEngine.playFall();
        } else {
          playerUnit.classList.add('falling');
          window.soundEngine.playFall();
        }
      }

      resultTimeoutId = setTimeout(() => {
        if (!state.isGameActive) return;
        if (data.isSetOver) {
          const isHostWon = (data.setWinner === 'HOST');
          showSetOutcomeUI(data.hostSetWins, data.guestSetWins, isHostWon, () => {
            if (data.isMatchOver) {
              handleMatchOver(data.matchWinner === 'HOST');
            } else {
              initSet(false);
            }
          });
        } else {
          state.round++;
          roundEl.textContent = state.round;
          startRound();
        }
      }, RESULT_MS);

    } else {
      // 게스트 관점 연출 (게스트가 왼쪽 '나'이므로 delta 반전)
      const myDelta = -data.deltaHost;
      state.pos = -data.newPosHost;

      // 횟수 차감
      if (data.guestBet === 2 && state.powerCounts.p2 > 0) state.powerCounts.p2--;
      if (data.guestBet === 3 && state.powerCounts.p3 > 0) state.powerCounts.p3--;
      if (data.guestBet === 4 && state.powerCounts.p4 > 0) state.powerCounts.p4--;

      // 게스트 필살기 충전 추적
      if (data.guestBet === 1) state.weakStreakPlayer++;
      else state.weakStreakPlayer = 0;

      if (data.hostBet === 1) state.weakStreakOpponent++;
      else state.weakStreakOpponent = 0;

      checkOpponentWeakStreak();
      updatePowerCountsUI();

      let myLabel = '';
      let mySub = '';
      if (data.isHostTimeout && data.isGuestTimeout) {
        myLabel = t('resDraw');
        mySub = t('subBothTimeout');
      } else if (data.isGuestTimeout) {
        myLabel = t('resTimeout');
        mySub = t('subTimeout', { n: -myDelta });
      } else if (data.isHostTimeout) {
        myLabel = t('resWin');
        mySub = t('subOppTimeout', { n: myDelta });
      } else if (data.isRpsDraw) {
        myLabel = t('resDraw');
        if (myDelta > 0) mySub = t('subAdvance', { n: myDelta });
        else if (myDelta < 0) mySub = t('subRetreat', { n: myDelta });
        else mySub = t('subNoMove');
      } else if (myDelta > 0) {
        myLabel = t('resWin');
        mySub = t('subAdvance', { n: myDelta });
      } else if (myDelta < 0) {
        myLabel = t('resLose');
        mySub = t('subRetreat', { n: myDelta });
      } else {
        myLabel = t('resDraw');
        mySub = t('subNoMove');
      }

      if (data.isSetOver) {
        state.setHistory.push(data.setWinner === 'GUEST' ? 'P' : 'O');
      }
      state.setWinsPlayer = data.guestSetWins;
      state.setWinsOpponent = data.hostSetWins;
      updateBo3UI();

      renderRoundOutcomeUI(
        data.guestHand,
        data.hostHand,
        data.guestBet,
        data.hostBet,
        myDelta,
        myLabel,
        mySub,
        false,
        !!data.isRpsDraw && myDelta !== 0
      );

      // 세트 종료 시 낭떠러지 추락 연출 및 효과음 (게스트 관점: 상대방이 지면 aiUnit 추락)
      if (data.isSetOver) {
        if (data.setWinner === 'GUEST') {
          aiUnit.classList.add('falling');
          window.soundEngine.playFall();
        } else {
          playerUnit.classList.add('falling');
          window.soundEngine.playFall();
        }
      }

      resultTimeoutId = setTimeout(() => {
        if (!state.isGameActive) return;
        if (data.isSetOver) {
          const isGuestWon = (data.setWinner === 'GUEST');
          showSetOutcomeUI(data.guestSetWins, data.hostSetWins, isGuestWon, () => {
            if (data.isMatchOver) {
              handleMatchOver(data.matchWinner === 'GUEST');
            } else {
              initSet(false);
            }
          });
        } else {
          state.round++;
          roundEl.textContent = state.round;
          startRound();
        }
      }, RESULT_MS);
    }
  }

  // --- 로비 방 목록 ---
  function renderRoomList() {
    const now = Date.now();
    roomListContainer.innerHTML = '';
    let count = 0;

    Object.keys(activeRooms).forEach(id => {
      const r = activeRooms[id];
      if (now - r.lastSeen > 6000) {
        delete activeRooms[id];
        return;
      }
      count++;
      const item = document.createElement('div');
      item.className = 'room-item-card';
      const hostTier = normalizeRankTier(r.hostBadge);
      item.innerHTML = `
        <div class="room-info-col">
          <span class="room-card-title">${escapeHtml(r.title)}</span>
          <span class="room-card-meta">${escapeHtml(t('roomHostPrefix'))} <span class="name-with-badge">${getRankBadgeSVG(hostTier)}<span class="name-text">${escapeHtml(r.hostNick)}</span></span></span>
        </div>
        <button class="room-join-btn">${escapeHtml(t('btnJoinRoom'))}</button>
      `;
      item.querySelector('.room-join-btn').onclick = () => joinRoom(r.roomId, r.title, r.hostNick, hostTier);
      roomListContainer.appendChild(item);
    });

    if (count === 0) {
      roomListContainer.appendChild(emptyRoomMsg);
      emptyRoomMsg.classList.remove('hidden');
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 방 만들기
  function createRoom(title) {
    state.isHost = true;
    state.roomId = 'rm_' + Math.random().toString(36).substring(2, 8);
    const hostTier = getRankTier(userProfile.highestStage, userProfile.masterTitle);
    state.pendingRoomTitle = title;
    state.pendingRoomTier = hostTier;
    state.pendingGuestJoin = false;

    waitRoomTitle.textContent = title;
    if (waitHostAvatar) waitHostAvatar.innerHTML = window.CharSprites.getBustPortraitSVG('PLAYER', 1, 7);
    renderNameWithBadge(waitHostName, hostTier, userProfile.nickname);
    waitGuestName.textContent = t('guestWaiting');
    waitGuestAvatar.textContent = '⏳';
    waitStatusMsg.textContent = t('waitOtherPlayer');
    btnHostStartGame.classList.add('hidden');

    screenWaiting.classList.remove('hidden');

    if (mqttClient && mqttClient.isConnected()) {
      mqttClient.subscribe(`jump2you/room/${state.roomId}`);
      startRoomAnnounceLoop(title, hostTier);
    } else {
      initMqtt();
    }
  }

  // 방 참가하기
  function joinRoom(roomId, title, hostNick, hostBadge) {
    state.isHost = false;
    state.roomId = roomId;
    state.opponentNickname = hostNick;
    state.opponentBadge = normalizeRankTier(hostBadge);
    state.pendingRoomTitle = '';
    state.pendingGuestJoin = false;

    const guestTier = getRankTier(userProfile.highestStage, userProfile.masterTitle);

    waitRoomTitle.textContent = title;
    if (waitHostAvatar) waitHostAvatar.innerHTML = window.CharSprites.getBustPortraitSVG('PLAYER', 1, 7);
    renderNameWithBadge(waitHostName, state.opponentBadge, hostNick);
    renderNameWithBadge(waitGuestName, guestTier, userProfile.nickname);
    waitGuestAvatar.innerHTML = window.CharSprites.getBustPortraitSVG('MULTI', 1, 7);
    waitStatusMsg.textContent = t('waitJoinedGuest');
    btnHostStartGame.classList.add('hidden');

    screenWaiting.classList.remove('hidden');

    if (mqttClient && mqttClient.isConnected()) {
      mqttClient.subscribe(`jump2you/room/${roomId}`);
      setTimeout(() => {
        if (!state.roomId || state.roomId !== roomId) return;
        sendMqttMessage({
          type: 'GUEST_JOINED',
          guestNick: userProfile.nickname,
          guestBadge: guestTier
        });
      }, 400);
    } else {
      state.pendingGuestJoin = true;
      initMqtt();
    }
  }

  // ★ [요구사항 4] 방 나가기 및 방 폭파 처리 (skipRoomClosed=true 시 LWT/기권과 중복 전송 방지)
  function leaveRoomClean(skipRoomClosed = false) {
    stopHostAutoStartCountdown();
    stopRematchCountdown();
    stopRoomAnnounceLoop(false);
    disconnectMatchWillClient();

    if (state.roomId && mqttClient && mqttClient.isConnected()) {
      if (state.isHost) {
        if (!skipRoomClosed) {
          sendMqttMessage({ type: 'ROOM_CLOSED' });
        }
        sendMqttMessage({ type: 'REMOVE_ROOM', roomId: state.roomId }, TOPIC_LOBBY);
      } else if (!skipRoomClosed) {
        sendMqttMessage({ type: 'GUEST_LEFT' });
      }
      try {
        mqttClient.unsubscribe(`jump2you/room/${state.roomId}`);
      } catch (e) {}
    }

    state.roomId = null;
    state.matchId = null;
    state.isHost = false;
    state.opponentNickname = '';
    state.opponentBadge = 't1';
    state.pendingRoomTitle = '';
    state.pendingGuestJoin = false;
    btnHostStartGame.classList.add('hidden');
    screenWaiting.classList.add('hidden');
  }

  // ========================================================
  // 이벤트 바인딩
  // ========================================================

  btnModeSingle.addEventListener('click', () => {
    if (!validateNickname()) return;
    window.soundEngine.init();
    // ★ [요구사항 3] 새 싱글 게임 시작 시 획득한 마크는 유지하되 항상 1단계부터 시작
    startSingleGame(1);
  });

  btnModeMulti.addEventListener('click', () => {
    if (!validateNickname()) return;
    window.soundEngine.init();
    lobbyMyProfile.innerHTML = `${escapeHtml(t('lobbyMyPrefix'))} <span class="name-with-badge">${getRankBadgeSVG(getRankTier(userProfile.highestStage, userProfile.masterTitle))}<span class="name-text">${escapeHtml(userProfile.nickname)}</span></span>`;
    initMqtt();
    showScreen(screenLobby);
  });

  btnMainRules.addEventListener('click', () => rulesModal.classList.remove('hidden'));
  btnLobbyBack.addEventListener('click', () => showScreen(screenMain));

  btnOpenCreateRoom.addEventListener('click', () => {
    inputRoomTitle.value = t('defaultRoomTitle', { nick: userProfile.nickname });
    modalCreateRoom.classList.remove('hidden');
  });

  btnConfirmCreateRoom.addEventListener('click', () => {
    const title = inputRoomTitle.value.trim() || t('fallbackRoomTitle');
    modalCreateRoom.classList.add('hidden');
    createRoom(title);
  });

  btnCancelCreateRoom.addEventListener('click', () => modalCreateRoom.classList.add('hidden'));

  btnRefreshRooms.addEventListener('click', () => {
    activeRooms = {};
    renderRoomList();
  });

  // 방장 수동 시작 버튼
  btnHostStartGame.addEventListener('click', () => {
    triggerHostStartGame();
  });

  // 방 나가기 버튼 (방장 나가면 방 폭파 및 게스트 자동 퇴장)
  btnLeaveRoom.addEventListener('click', () => {
    leaveRoomClean();
    showScreen(screenLobby);
  });

  btnInGameExit.addEventListener('click', () => {
    showConfirmModal(t('confirmExitGame'), {
      title: t('dialogTitleExit'),
      icon: '🚪',
      tone: 'danger',
      okText: t('dialogBtnConfirmExit'),
      cancelText: t('dialogBtnCancel'),
      onConfirm: () => handleSurrenderOrExit()
    });
  });

  btnSoundToggle.addEventListener('click', (e) => {
    e.currentTarget.textContent = window.soundEngine.toggle() ? '🔊' : '🔇';
  });

  // 파워 버튼 클릭
  powerBtns.forEach(b => {
    b.addEventListener('click', () => {
      if (state.phase !== 'ACTIVE') return;
      window.soundEngine.playBetSelect();
      setPlayerPower(+b.dataset.bet);
    });
  });

  // 가위/바위/보 버튼 클릭
  rpsBtns.forEach(b => {
    b.addEventListener('click', () => {
      if (state.phase !== 'ACTIVE') return;
      onPlayerChooseHand(b.dataset.hand);
    });
  });

  btnCloseRules.addEventListener('click', () => rulesModal.classList.add('hidden'));

  // 모달 바깥 배경 클릭 & Escape 키 닫기 UX 보강
  rulesModal.addEventListener('click', (e) => {
    if (e.target === rulesModal) rulesModal.classList.add('hidden');
  });
  modalCreateRoom.addEventListener('click', (e) => {
    if (e.target === modalCreateRoom) modalCreateRoom.classList.add('hidden');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!rulesModal.classList.contains('hidden')) {
      rulesModal.classList.add('hidden');
    } else if (!modalCreateRoom.classList.contains('hidden')) {
      modalCreateRoom.classList.add('hidden');
    } else if (appDialogModal && !appDialogModal.classList.contains('hidden') && appDialogCancel.classList.contains('hidden')) {
      appDialogOk.click();
    }
  });

  // 브라우저 닫기/새로고침/뒤로가기/비정상 종료 방어 리스너 (중복 2패 방지 가드 + LWT 정리 적용)
  function handleAbruptUnload() {
    if (state.isGameActive && !state.hasPenalizedUnload && !state.matchFinalized) {
      state.hasPenalizedUnload = true;
      state.matchFinalized = true;
      state.isGameActive = false;
      stopMultiHeartbeat();
      clearSelfDisconnectTimer();
      userProfile.losses = (userProfile.losses || 0) + 1;
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(userProfile));
        localStorage.removeItem(ACTIVE_GAME_KEY);
      } catch (e) {}
      if (state.mode === 'MULTI' && mqttClient && mqttClient.isConnected()) {
        try {
          sendMqttMessage({
            type: 'PLAYER_FORFEIT',
            sender: state.isHost ? 'HOST' : 'GUEST',
            nick: userProfile.nickname,
            matchId: state.matchId
          });
        } catch (e) {}
      }
      disconnectMatchWillClient();
    } else if (state.phase === 'MATCH_OVER' && state.mode === 'MULTI' && state.roomId && mqttClient && mqttClient.isConnected()) {
      try {
        sendMqttMessage({
          type: 'POST_MATCH_EXIT',
          sender: state.isHost ? 'HOST' : 'GUEST'
        });
        leaveRoomClean(true);
      } catch (e) {}
    }
  }

  window.addEventListener('beforeunload', handleAbruptUnload);
  window.addEventListener('pagehide', handleAbruptUnload);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.isGameActive && state.mode === 'MULTI') {
      if (!mqttClient || !mqttClient.isConnected()) {
        handleSelfNetworkDrop();
        initMqtt();
      } else {
        sendMqttMessage({
          type: 'PEER_HEARTBEAT',
          sender: state.isHost ? 'HOST' : 'GUEST',
          matchId: state.matchId
        });
      }
    }
  });

  window.addEventListener('offline', () => {
    if (state.isGameActive && state.mode === 'MULTI') {
      handleSelfNetworkDrop();
    }
  });

  window.addEventListener('online', () => {
    if (state.isGameActive && state.mode === 'MULTI') {
      initMqtt();
    }
  });

  window.addEventListener('popstate', () => {
    if (state.isGameActive && !state.matchFinalized) {
      showConfirmModal(t('confirmBackGame'), {
        title: t('dialogTitleExit'),
        icon: '🚪',
        tone: 'danger',
        okText: t('dialogBtnConfirmExit'),
        cancelText: t('dialogBtnCancel'),
        onConfirm: () => handleSurrenderOrExit(),
        onCancel: () => {
          try { history.pushState({ inGame: true }, ''); } catch (e) {}
        }
      });
    }
  });

  // 초기화 실행
  initTiles();
  initHandArtUI();
  initMainScreen();
  showScreen(screenMain);

  // PWA Service Worker 등록 & 자동 업데이트 확인 (웹/PWA 환경에서 최신 버전 자동 반영)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    let swReloading = false;
    let hadController = !!navigator.serviceWorker.controller;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) {
        hadController = true;
        return;
      }
      if (!swReloading && !state.isGameActive) {
        swReloading = true;
        window.location.reload();
      }
    });

    navigator.serviceWorker.register('./sw.js').then((reg) => {
      // 앱 시작 시 서버의 최신 버전 즉시 확인
      reg.update().catch(() => {});

      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            newWorker.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });

      // 백그라운드 복귀 시에도 자동 업데이트 확인
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          reg.update().catch(() => {});
        }
      });
    }).catch(() => {});
  }
});
