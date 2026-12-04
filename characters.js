// ========================================================
// 상단 1~10칸 트랙 이동용 세련된 치비(Chibi) SVG 캐릭터 스프라이트
// - 플레이어 (5칸 이상 웃는 영웅 / 4칸 이하 우는 표정)
// - 멀티 상대 (사이버 블루 파이터)
// - 싱글 1~10단계 AI 보스 전용 맞춤형 캐릭터 10종
// ========================================================
(function () {
  // 공통 반짝이는 치비 눈 & 표정 빌더 (오른쪽을 향한 3/4 시선)
  function buildChibiEyes(eyeColor, mood = 'happy') {
    if (mood === 'crying') {
      return `
        <!-- 울먹이는 반짝 눈 + 눈물 -->
        <ellipse cx="44" cy="48" rx="6.2" ry="6.8" fill="#182030"/>
        <ellipse cx="64" cy="48" rx="5.8" ry="6.6" fill="#182030"/>
        <ellipse cx="44" cy="50.5" rx="4.6" ry="3.8" fill="#4fc3f7" opacity="0.85"/>
        <ellipse cx="64" cy="50.5" rx="4.2" ry="3.6" fill="#4fc3f7" opacity="0.85"/>
        <circle cx="42" cy="45" r="2.2" fill="#ffffff"/>
        <circle cx="46.5" cy="49.5" r="1.1" fill="#ffffff"/>
        <circle cx="62" cy="45" r="2.1" fill="#ffffff"/>
        <circle cx="66" cy="49.5" r="1.1" fill="#ffffff"/>
        <!-- 처진 눈썹 -->
        <path d="M36 41 Q42 38 49 39" stroke="#231917" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M58 39 Q65 38 71 41" stroke="#231917" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <!-- 주르륵 눈물 줄기 -->
        <path d="M40 54 Q37 61 39 67" stroke="#4fc3f7" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M67 54 Q70 61 68 67" stroke="#4fc3f7" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <!-- 식은땀 -->
        <path d="M27 36 Q24 41 27 44 Q30 41 27 36 Z" fill="#81d4fa" stroke="#0288d1" stroke-width="1"/>
      `;
    }
    if (mood === 'fierce') {
      return `
        <ellipse cx="44" cy="48" rx="6" ry="6.5" fill="#141923"/>
        <ellipse cx="64" cy="48" rx="5.6" ry="6.3" fill="#141923"/>
        <ellipse cx="45" cy="49.5" rx="3.8" ry="3.8" fill="${eyeColor}"/>
        <ellipse cx="65" cy="49.5" rx="3.5" ry="3.6" fill="${eyeColor}"/>
        <circle cx="42.5" cy="45.2" r="2.2" fill="#ffffff"/>
        <circle cx="62.5" cy="45.2" r="2.1" fill="#ffffff"/>
        <path d="M37 39 L50 43" stroke="#181214" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M71 39 L58 43" stroke="#181214" stroke-width="2.8" stroke-linecap="round"/>
      `;
    }
    if (mood === 'smug') {
      return `
        <path d="M38 47 Q44 43 50 47 Q44 53 38 47 Z" fill="#161b26"/>
        <path d="M58 47 Q64 43 70 47 Q64 53 58 47 Z" fill="#161b26"/>
        <circle cx="45" cy="48" r="3" fill="${eyeColor}"/>
        <circle cx="65" cy="48" r="2.8" fill="${eyeColor}"/>
        <circle cx="43.5" cy="46.2" r="1.4" fill="#ffffff"/>
        <circle cx="63.5" cy="46.2" r="1.4" fill="#ffffff"/>
        <path d="M37 40 Q44 39 50 42" stroke="#241914" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M58 42 Q64 38 71 40" stroke="#241914" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      `;
    }
    // 기본 초롱초롱 웃는 치비 눈 (happy)
    return `
      <ellipse cx="44" cy="48" rx="6.2" ry="7" fill="#161b26"/>
      <ellipse cx="64" cy="48" rx="5.8" ry="6.8" fill="#161b26"/>
      <ellipse cx="45" cy="50" rx="4.2" ry="4" fill="${eyeColor}"/>
      <ellipse cx="65" cy="50" rx="3.9" ry="3.8" fill="${eyeColor}"/>
      <circle cx="42.2" cy="45" r="2.4" fill="#ffffff"/>
      <circle cx="46.8" cy="51.2" r="1.1" fill="#ffffff"/>
      <circle cx="62.2" cy="45" r="2.3" fill="#ffffff"/>
      <circle cx="66.5" cy="51.2" r="1.1" fill="#ffffff"/>
      <path d="M38 39 Q44 36.5 49 39" stroke="#261a16" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M59 39 Q64 36.5 69 39" stroke="#261a16" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    `;
  }

  // --------------------------------------------------------
  // 1. 플레이어 & 멀티 상대 치비 파이터 캐릭터
  // --------------------------------------------------------
  function buildFighterChibiSVG(theme, isHappy, isWinning) {
    const isRed = theme === 'player';
    const uid = isRed ? 'pl' : 'mo';
    const main1 = isRed ? '#ff5252' : '#40c4ff';
    const main2 = isRed ? '#c62828' : '#1565c0';
    const accent = isRed ? '#ffd54f' : '#80f5ff';
    const hair1 = isRed ? '#3e2723' : '#1a237e';
    const hair2 = isRed ? '#1f120f' : '#0d133d';
    const eyeColor = isRed ? '#ff7043' : '#29b6f6';

    const aura = isWinning
      ? `<circle cx="52" cy="52" r="44" fill="rgba(255, 214, 0, 0.22)" stroke="#ffd600" stroke-width="2" stroke-dasharray="6 4"/>`
      : '';

    const mouth = isHappy
      ? `<path d="M48 58 Q54 64.5 60 58" stroke="#231815" stroke-width="2.4" fill="#ff8a80" stroke-linecap="round"/>`
      : `<path d="M49 62 Q54 57 59 62" stroke="#231815" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

    const cheeks = isHappy
      ? `<ellipse cx="35" cy="55" rx="4.2" ry="2.4" fill="#ff8a80" opacity="0.65"/>
         <ellipse cx="70" cy="55" rx="3.8" ry="2.2" fill="#ff8a80" opacity="0.65"/>`
      : `<rect x="31" y="53" width="9" height="4" rx="1.5" transform="rotate(-14 35 55)" fill="#ffe0b2" stroke="#a1887f" stroke-width="1"/>`;

    return `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${uid}_body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${main1}"/>
            <stop offset="100%" stop-color="${main2}"/>
          </linearGradient>
          <linearGradient id="${uid}_hair" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${hair1}"/>
            <stop offset="100%" stop-color="${hair2}"/>
          </linearGradient>
          <radialGradient id="${uid}_skin" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stop-color="#ffe5d0"/>
            <stop offset="100%" stop-color="#ffcaa8"/>
          </radialGradient>
        </defs>
        ${aura}
        <!-- 발밑 그림자 -->
        <ellipse cx="52" cy="94" rx="22" ry="4.5" fill="rgba(0,0,0,0.45)"/>
        <!-- 휘날리는 머리띠 리본 -->
        <path d="M24 31 Q10 25 6 33 Q14 37 22 36 Z" fill="${main1}" stroke="#151b26" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M22 36 Q8 38 7 46 Q16 45 24 41 Z" fill="${main2}" stroke="#151b26" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- 치비 몸통 (귀여운 도복/재킷) -->
        <path d="M34 69 C31 80 33 90 39 91 L65 91 C71 90 73 80 70 69 Z" fill="url(#${uid}_body)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- 흰색 도복 카라 & 골드 벨트 -->
        <path d="M43 70 L53 81 L63 70" fill="#ffffff" stroke="#151b26" stroke-width="2" stroke-linejoin="round"/>
        <rect x="34" y="81" width="36" height="5" rx="2" fill="${accent}" stroke="#151b26" stroke-width="1.8"/>
        <!-- 작은 부츠 발 -->
        <ellipse cx="43" cy="91" rx="6.5" ry="4" fill="#263238" stroke="#151b26" stroke-width="2.2"/>
        <ellipse cx="62" cy="91" rx="6.5" ry="4" fill="#263238" stroke="#151b26" stroke-width="2.2"/>
        <!-- 파이팅 포즈 주먹 -->
        <circle cx="31" cy="79" r="6.5" fill="url(#${uid}_skin)" stroke="#151b26" stroke-width="2.3"/>
        <circle cx="75" cy="76" r="7" fill="url(#${uid}_skin)" stroke="#151b26" stroke-width="2.3"/>
        <!-- 치비 얼굴 (큰 동글동글 헤드) -->
        <ellipse cx="52" cy="46" rx="27" ry="25" fill="url(#${uid}_skin)" stroke="#151b26" stroke-width="2.8"/>
        <!-- 스타일리시한 뾰족 앞머리 -->
        <path d="M24 41 C23 19 39 10 56 12 C72 13 82 24 79 41 C75 33 68 30 62 35 C58 29 50 28 44 35 C38 29 30 33 24 41 Z" fill="url(#${uid}_hair)" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- 머리 위 포인트 바보털 -->
        <path d="M51 12 Q55 3 63 8 Q57 10 55 13 Z" fill="url(#${uid}_hair)" stroke="#151b26" stroke-width="2"/>
        <!-- 시그니처 파이터 머리띠 + 중앙 엠블럼 -->
        <path d="M25 32 Q52 25 79 32 L78 38 Q52 31 26 38 Z" fill="url(#${uid}_body)" stroke="#151b26" stroke-width="2.2"/>
        <circle cx="53" cy="31.5" r="4.5" fill="${accent}" stroke="#151b26" stroke-width="1.8"/>
        <!-- 눈, 볼, 입 -->
        ${buildChibiEyes(eyeColor, isHappy ? 'happy' : 'crying')}
        ${cheeks}
        ${mouth}
      </svg>
    `;
  }

  // --------------------------------------------------------
  // 2. 싱글 1~10단계 AI 보스 맞춤형 세련된 치비 캐릭터 10종
  //    (기본 오른쪽을 보도록 제작 -> CSS에서 AI쪽을 좌우반전해 플레이어를 정면 응시)
  // --------------------------------------------------------
  function buildBossChibiSVG(stageNum, isPanicking = false) {
    const panicDrop = isPanicking
      ? `<path d="M23 30 Q19 37 23 41 Q27 37 23 30 Z" fill="#4fc3f7" stroke="#0288d1" stroke-width="1.2"/>`
      : '';

    switch (stageNum) {
      // 1단계: 초보 다람쥐 (Squirrel) - 복슬복슬한 귀여운 도토리 다람쥐
      case 1:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b1_fur" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f6a856"/>
                <stop offset="100%" stop-color="#c66b28"/>
              </linearGradient>
            </defs>
            <ellipse cx="52" cy="94" rx="22" ry="4.5" fill="rgba(0,0,0,0.42)"/>
            <!-- 복슬복슬 말린 다람쥐 꼬리 -->
            <path d="M35 80 C10 78 6 44 22 32 C34 24 41 36 33 48 C27 56 32 66 40 68 Z" fill="url(#b1_fur)" stroke="#1b1410" stroke-width="2.6"/>
            <path d="M24 38 C16 46 17 62 28 68" stroke="#6d3510" stroke-width="4" fill="none" stroke-linecap="round"/>
            <!-- 귀여운 몸통 & 크림색 배 -->
            <ellipse cx="53" cy="79" rx="17" ry="13" fill="url(#b1_fur)" stroke="#1b1410" stroke-width="2.6"/>
            <ellipse cx="56" cy="81" rx="10" ry="9" fill="#fff3e0"/>
            <!-- 초보 빨간 스카프 -->
            <path d="M39 67 Q53 74 68 67 L64 74 Q53 79 42 74 Z" fill="#ef5350" stroke="#1b1410" stroke-width="2"/>
            <!-- 손에 든 작은 도토리 -->
            <ellipse cx="73" cy="79" rx="6" ry="7" fill="#a16236" stroke="#1b1410" stroke-width="2"/>
            <path d="M67 76 Q73 70 79 76 Z" fill="#5d3a1a" stroke="#1b1410" stroke-width="1.8"/>
            <!-- 둥근 다람쥐 귀 -->
            <circle cx="34" cy="24" r="9.5" fill="url(#b1_fur)" stroke="#1b1410" stroke-width="2.6"/>
            <circle cx="34" cy="24" r="5" fill="#ffd8b1"/>
            <circle cx="67" cy="24" r="9.5" fill="url(#b1_fur)" stroke="#1b1410" stroke-width="2.6"/>
            <circle cx="67" cy="24" r="5" fill="#ffd8b1"/>
            <!-- 통통한 볼 얼굴 -->
            <ellipse cx="52" cy="46" rx="26" ry="23" fill="url(#b1_fur)" stroke="#1b1410" stroke-width="2.8"/>
            <ellipse cx="53" cy="54" rx="22" ry="14" fill="#ffecd2"/>
            ${buildChibiEyes('#6d4c41', isPanicking ? 'crying' : 'happy')}
            <ellipse cx="35" cy="55" rx="4.5" ry="2.5" fill="#ff8a80" opacity="0.7"/>
            <ellipse cx="71" cy="55" rx="4.2" ry="2.3" fill="#ff8a80" opacity="0.7"/>
            <polygon points="52,53 56,53 54,56" fill="#4e2a16"/>
            <path d="M49 58 Q54 62 59 58" stroke="#3e2723" stroke-width="2.2" fill="none" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

      // 2단계: 골목길 대장 (Alley Cat) - 반창고와 보라 스카프가 멋진 치즈 고양이 대장
      case 2:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b2_cat" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ffd54f"/>
                <stop offset="100%" stop-color="#f57c00"/>
              </linearGradient>
            </defs>
            <ellipse cx="52" cy="94" rx="22" ry="4.5" fill="rgba(0,0,0,0.42)"/>
            <!-- 살랑이는 고양이 꼬리 -->
            <path d="M34 83 Q12 80 14 58 Q16 48 24 52" stroke="#f57c00" stroke-width="7" fill="none" stroke-linecap="round"/>
            <path d="M34 83 Q12 80 14 58 Q16 48 24 52" stroke="#1b1410" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-dasharray="1 0"/>
            <!-- 몸통 & 스트리트 점퍼 -->
            <path d="M35 68 L69 68 L72 91 L32 91 Z" fill="#37474f" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M37 66 Q53 75 69 66 L66 75 Q53 81 40 75 Z" fill="#ab47bc" stroke="#151b26" stroke-width="2.2"/>
            <!-- 뾰족 고양이 귀 (한쪽 살짝 터프한 컷!) -->
            <polygon points="27,36 25,13 44,24" fill="url(#b2_cat)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="30,31 29,19 40,25" fill="#ffab91"/>
            <polygon points="75,36 79,13 59,24" fill="url(#b2_cat)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="73,31 75,19 63,25" fill="#ffab91"/>
            <!-- 고양이 얼굴 -->
            <ellipse cx="52" cy="46" rx="26" ry="23" fill="url(#b2_cat)" stroke="#151b26" stroke-width="2.8"/>
            <!-- 이마 호랑이 줄무늬 -->
            <path d="M47 24 L47 33 M53 23 L53 34 M59 24 L59 33" stroke="#bf360c" stroke-width="2.6" stroke-linecap="round"/>
            <!-- 고양이 수염 -->
            <path d="M23 49 L32 51 M22 55 L32 55 M73 51 L82 49 M73 55 L83 55" stroke="#3e2723" stroke-width="1.8" stroke-linecap="round"/>
            ${buildChibiEyes('#00e676', isPanicking ? 'crying' : 'smug')}
            <!-- 코 위 터프한 반창고 -->
            <rect x="47" y="49" width="12" height="4.5" rx="1.5" transform="rotate(-10 53 51)" fill="#fff8e1" stroke="#8d6e63" stroke-width="1.2"/>
            <path d="M47 59 Q53 63 60 57" stroke="#231815" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

      // 3단계: 바위산 수련생 (Rock Monk) - 바위 머리띠 & 염주 목걸이 수련생
      case 3:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b3_rock" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#90a4ae"/>
                <stop offset="100%" stop-color="#455a64"/>
              </linearGradient>
              <linearGradient id="b3_robe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ff9800"/>
                <stop offset="100%" stop-color="#e65100"/>
              </linearGradient>
            </defs>
            <ellipse cx="52" cy="94" rx="23" ry="4.5" fill="rgba(0,0,0,0.45)"/>
            <!-- 수련생 도복 몸통 -->
            <path d="M33 68 C31 79 33 91 39 91 L66 91 C72 91 74 79 71 68 Z" fill="url(#b3_robe)" stroke="#151b26" stroke-width="2.6"/>
            <!-- 큼직한 수련 염주 목걸이 -->
            <g fill="#6d4c41" stroke="#151b26" stroke-width="1.6">
              <circle cx="38" cy="71" r="4.5"/>
              <circle cx="45" cy="75" r="4.8"/>
              <circle cx="53" cy="76.5" r="5"/>
              <circle cx="61" cy="75" r="4.8"/>
              <circle cx="68" cy="71" r="4.5"/>
            </g>
            <!-- 단단한 바위 주먹 -->
            <polygon points="71,72 82,70 84,81 74,84" fill="url(#b3_rock)" stroke="#151b26" stroke-width="2.2" stroke-linejoin="round"/>
            <!-- 얼굴 -->
            <ellipse cx="52" cy="46" rx="26" ry="24" fill="#f5caa6" stroke="#151b26" stroke-width="2.8"/>
            <!-- 바위 조각처럼 각진 스타일리시 헤어/투구 -->
            <polygon points="24,42 26,22 39,12 53,8 68,14 79,25 79,42 68,32 54,36 39,31" fill="url(#b3_rock)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M40 16 L47 26 M61 16 L58 27" stroke="#cfd8dc" stroke-width="2" stroke-linecap="round"/>
            ${buildChibiEyes('#ffab00', isPanicking ? 'crying' : 'fierce')}
            <path d="M47 59 L60 59" stroke="#231815" stroke-width="2.8" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

      // 4단계: 질풍의 권사 (Wind Fist) - 민트/에메랄드 바람 오라와 휘날리는 스카프
      case 4:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b4_wind" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#64ffda"/>
                <stop offset="100%" stop-color="#00897b"/>
              </linearGradient>
            </defs>
            <ellipse cx="52" cy="94" rx="22" ry="4.5" fill="rgba(0,0,0,0.42)"/>
            <!-- 주변 소용돌이 질풍 이펙트 -->
            <path d="M12 68 Q26 52 14 34" stroke="#64ffda" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>
            <path d="M84 74 Q94 56 83 38" stroke="#a7ffeb" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.85"/>
            <!-- 휘날리는 에메랄드 스카프 -->
            <path d="M36 69 Q14 62 7 73 Q19 79 35 76 Z" fill="#00e676" stroke="#151b26" stroke-width="2.2"/>
            <!-- 권사 의상 -->
            <path d="M34 69 L70 69 L68 91 L36 91 Z" fill="url(#b4_wind)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M44 69 L53 84 L62 69" fill="#e0f2f1" stroke="#151b26" stroke-width="1.8"/>
            <circle cx="76" cy="76" r="7" fill="#64ffda" stroke="#151b26" stroke-width="2.2"/>
            <!-- 얼굴 -->
            <ellipse cx="52" cy="46" rx="26" ry="24" fill="#ffe1c6" stroke="#151b26" stroke-width="2.8"/>
            <!-- 바람에 날리는 날렵한 민트빛 헤어 -->
            <path d="M23 42 C20 22 36 10 58 12 C74 13 84 22 80 39 L67 31 L61 38 L52 30 L42 38 L34 31 Z" fill="url(#b4_wind)" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M26 24 Q11 20 8 28 Q17 31 26 29 Z" fill="#1de9b6" stroke="#151b26" stroke-width="2"/>
            ${buildChibiEyes('#00e5ff', isPanicking ? 'crying' : 'happy')}
            <path d="M48 58 Q54 63 61 57" stroke="#151b26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

      // 5단계: 강철 골렘 (Iron Golem) - 귀여운 메카닉 실버 아머 & 빛나는 시안 코어
      case 5:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b5_steel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#eceff1"/>
                <stop offset="55%" stop-color="#90a4ae"/>
                <stop offset="100%" stop-color="#455a64"/>
              </linearGradient>
            </defs>
            <ellipse cx="52" cy="94" rx="25" ry="4.5" fill="rgba(0,0,0,0.48)"/>
            <!-- 묵직한 강철 몸통 & 골드 어깨 장갑 -->
            <rect x="30" y="66" width="44" height="25" rx="8" fill="url(#b5_steel)" stroke="#151b26" stroke-width="2.8"/>
            <circle cx="30" cy="73" r="8" fill="#ffb300" stroke="#151b26" stroke-width="2.4"/>
            <circle cx="74" cy="73" r="8" fill="#ffb300" stroke="#151b26" stroke-width="2.4"/>
            <!-- 가슴 에너지 코어 -->
            <polygon points="52,71 59,78 52,85 45,78" fill="#00e5ff" stroke="#151b26" stroke-width="2"/>
            <!-- 강철 투구 헤드 -->
            <rect x="24" y="20" width="56" height="48" rx="18" fill="url(#b5_steel)" stroke="#151b26" stroke-width="2.8"/>
            <!-- 투구 중앙 골드 볏 -->
            <path d="M47 11 L57 11 L59 24 L45 24 Z" fill="#ffd600" stroke="#151b26" stroke-width="2.2" stroke-linejoin="round"/>
            <!-- 어두운 바이저 창 -->
            <rect x="32" y="37" width="42" height="17" rx="8" fill="#102027" stroke="#151b26" stroke-width="2.2"/>
            <!-- 빛나는 LED 눈 -->
            ${isPanicking
              ? `<path d="M40 42 L48 50 M48 42 L40 50 M59 42 L67 50 M67 42 L59 50" stroke="#ff5252" stroke-width="3" stroke-linecap="round"/>`
              : `<ellipse cx="44" cy="45.5" rx="4.5" ry="5" fill="#00e5ff"/>
                 <ellipse cx="63" cy="45.5" rx="4.5" ry="5" fill="#00e5ff"/>
                 <circle cx="43" cy="44" r="1.5" fill="#ffffff"/>
                 <circle cx="62" cy="44" r="1.5" fill="#ffffff"/>`}
            <!-- 턱 장갑 디테일 -->
            <line x1="44" y1="60" x2="62" y2="60" stroke="#37474f" stroke-width="2.6" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

      // 6단계: 그림자 닌자 (Shadow Ninja) - 시크한 인디고 복면 + 붉은 머플러 + 표창
      case 6:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b6_dark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#3949ab"/>
                <stop offset="100%" stop-color="#1a1a2e"/>
              </linearGradient>
            </defs>
            <ellipse cx="52" cy="94" rx="22" ry="4.5" fill="rgba(0,0,0,0.48)"/>
            <!-- 펄럭이는 붉은 닌자 스카프 -->
            <path d="M35 68 Q12 58 6 70 Q18 76 34 75 Z" fill="#ff1744" stroke="#151b26" stroke-width="2.2"/>
            <!-- 닌자 슈트 -->
            <path d="M35 68 L69 68 L67 91 L37 91 Z" fill="url(#b6_dark)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M40 70 L64 89 M64 70 L40 89" stroke="#ff1744" stroke-width="3" stroke-linecap="round"/>
            <!-- 빛나는 수리검 -->
            <g transform="translate(79, 76)">
              <polygon points="0,-10 3,-3 10,0 3,3 0,10 -3,3 -10,0 -3,-3" fill="#e0e0e0" stroke="#151b26" stroke-width="1.8"/>
              <circle cx="0" cy="0" r="2.2" fill="#151b26"/>
            </g>
            <!-- 닌자 후드 헤드 -->
            <ellipse cx="52" cy="45" rx="27" ry="25" fill="url(#b6_dark)" stroke="#151b26" stroke-width="2.8"/>
            <!-- 눈 부분 피부 슬릿 -->
            <rect x="32" y="38" width="42" height="15" rx="7" fill="#ffe0c8" stroke="#151b26" stroke-width="2"/>
            <!-- 이마 금속 서클릿 -->
            <rect x="38" y="25" width="30" height="8" rx="3" fill="#cfd8dc" stroke="#151b26" stroke-width="2"/>
            <circle cx="53" cy="29" r="2.5" fill="#ff1744"/>
            ${buildChibiEyes('#ff1744', isPanicking ? 'crying' : 'fierce')}
            ${panicDrop}
          </svg>
        `;

      // 7단계: 심리전의 마왕 (Mind Demon) - 보랏빛 뿔 + 마왕 망토 + 신비로운 눈빛
      case 7:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b7_cape" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#8e24aa"/>
                <stop offset="100%" stop-color="#311b92"/>
              </linearGradient>
            </defs>
            <ellipse cx="52" cy="94" rx="24" ry="4.5" fill="rgba(0,0,0,0.48)"/>
            <!-- 마왕 하이칼라 망토 -->
            <path d="M24 66 L36 58 L68 58 L80 66 L74 91 L30 91 Z" fill="url(#b7_cape)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="52" cy="73" r="4.5" fill="#ffd600" stroke="#151b26" stroke-width="1.8"/>
            <!-- 휘어진 악마 뿔 -->
            <path d="M31 28 Q20 12 29 5 Q34 15 40 23 Z" fill="#4a148c" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M72 28 Q83 12 74 5 Q69 15 63 23 Z" fill="#4a148c" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- 얼굴 (창백하고 신비로운 라벤더 톤) -->
            <ellipse cx="52" cy="46" rx="26" ry="23" fill="#f3e5f5" stroke="#151b26" stroke-width="2.8"/>
            <!-- 뾰족 보라 헤어 -->
            <path d="M25 40 C25 20 40 12 56 14 C70 15 80 24 78 40 L67 30 L58 37 L50 29 L41 37 L33 30 Z" fill="#4a148c" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            ${buildChibiEyes('#e040fb', isPanicking ? 'crying' : 'smug')}
            <!-- 사악한 귀여운 미소 & 작은 송곳니 -->
            <path d="M46 58 Q53 64 61 57" stroke="#151b26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            <polygon points="58,58 60,62 61,58" fill="#ffffff"/>
            <!-- 떠다니는 사이킥 별빛 -->
            <path d="M84 24 L86 29 L91 31 L86 33 L84 38 L82 33 L77 31 L82 29 Z" fill="#ea80fc"/>
            ${panicDrop}
          </svg>
        `;

      // 8단계: 절벽의 수호신 (Cliff Guard) - 황금 후광 + 번개 헤어 + 백금 갑옷
      case 8:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b8_hair" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#80f5ff"/>
                <stop offset="100%" stop-color="#0288d1"/>
              </linearGradient>
            </defs>
            <ellipse cx="52" cy="94" rx="24" ry="4.5" fill="rgba(0,0,0,0.45)"/>
            <!-- 등 뒤 황금 수호신 후광(헤일로) -->
            <circle cx="52" cy="43" r="37" fill="none" stroke="#ffd600" stroke-width="3.2" stroke-dasharray="10 5" opacity="0.9"/>
            <!-- 화이트 & 골드 수호 갑옷 -->
            <path d="M33 68 L71 68 L69 91 L35 91 Z" fill="#f5f7fa" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M33 68 L52 82 L71 68" fill="none" stroke="#ffd600" stroke-width="4"/>
            <!-- 작은 번개 이펙트 -->
            <polygon points="84,48 77,60 83,60 76,72 89,57 83,57" fill="#ffd600" stroke="#151b26" stroke-width="1.5"/>
            <!-- 얼굴 -->
            <ellipse cx="52" cy="46" rx="26" ry="23" fill="#ffe6d5" stroke="#151b26" stroke-width="2.8"/>
            <!-- 일렉트릭 블루 뾰족 헤어 + 이마 골드 젬 -->
            <path d="M23 41 C22 18 39 9 56 11 C73 12 83 22 80 41 L68 30 L59 38 L51 28 L42 38 L33 30 Z" fill="url(#b8_hair)" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="52,20 57,26 52,32 47,26" fill="#ffd600" stroke="#151b26" stroke-width="1.8"/>
            ${buildChibiEyes('#ffd600', isPanicking ? 'crying' : 'fierce')}
            <path d="M47 58 Q53 62 59 58" stroke="#151b26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

      // 9단계: 패왕 드래곤 (Dragon Lord) - 황금 뿔 + 붉은 용 날개 + 불꽃 오라
      case 9:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b9_red" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ff5252"/>
                <stop offset="100%" stop-color="#b71c1c"/>
              </linearGradient>
              <linearGradient id="b9_gold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ffe57f"/>
                <stop offset="100%" stop-color="#ff8f00"/>
              </linearGradient>
            </defs>
            <ellipse cx="52" cy="94" rx="25" ry="4.5" fill="rgba(0,0,0,0.48)"/>
            <!-- 귀여운 드래곤 날개 -->
            <path d="M34 70 L8 50 L16 68 L10 78 L35 79 Z" fill="url(#b9_red)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M70 70 L94 52 L87 68 L92 78 L69 79 Z" fill="url(#b9_red)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- 드래곤 몸통 & 황금 비늘 배 -->
            <ellipse cx="52" cy="79" rx="18" ry="13" fill="url(#b9_red)" stroke="#151b26" stroke-width="2.6"/>
            <ellipse cx="54" cy="81" rx="10" ry="9" fill="url(#b9_gold)"/>
            <!-- 웅장한 황금 용 뿔 -->
            <path d="M32 25 L18 6 L39 18 Z" fill="url(#b9_gold)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M71 25 L85 6 L64 18 Z" fill="url(#b9_gold)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- 드래곤 헤드 -->
            <ellipse cx="52" cy="46" rx="27" ry="23" fill="url(#b9_red)" stroke="#151b26" stroke-width="2.8"/>
            <ellipse cx="54" cy="54" rx="20" ry="13" fill="#ffcc80"/>
            <!-- 이마 용 비늘 문양 -->
            <polygon points="52,25 58,33 52,38 46,33" fill="url(#b9_gold)" stroke="#151b26" stroke-width="1.6"/>
            ${buildChibiEyes('#ffd600', isPanicking ? 'crying' : 'fierce')}
            <path d="M45 58 Q53 64 62 57" stroke="#151b26" stroke-width="2.5" fill="#b71c1c" stroke-linecap="round"/>
            <polygon points="48,58 50,62 52,58" fill="#ffffff"/>
            <polygon points="56,58 58,62 60,58" fill="#ffffff"/>
            ${panicDrop}
          </svg>
        `;

      // 10단계: 가위바위보 황제 (RPS Emperor) - 다이아몬드 황금 왕관 + 제국 망토 + 찬란한 오라
      case 10:
      default:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b10_gold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fff176"/>
                <stop offset="100%" stop-color="#ff8f00"/>
              </linearGradient>
              <linearGradient id="b10_robe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#d500f9"/>
                <stop offset="100%" stop-color="#4a148c"/>
              </linearGradient>
            </defs>
            <circle cx="52" cy="50" r="45" fill="rgba(255, 214, 0, 0.2)" stroke="#ffd600" stroke-width="2" stroke-dasharray="5 4"/>
            <ellipse cx="52" cy="94" rx="25" ry="4.5" fill="rgba(0,0,0,0.5)"/>
            <!-- 황제 망토 & 하얀 퍼 칼라 -->
            <path d="M26 66 L78 66 L74 91 L30 91 Z" fill="url(#b10_robe)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M30 66 Q52 76 74 66 L72 74 Q52 82 32 74 Z" fill="#ffffff" stroke="#151b26" stroke-width="2"/>
            <circle cx="52" cy="78" r="4.5" fill="#00e5ff" stroke="#151b26" stroke-width="1.8"/>
            <!-- 얼굴 -->
            <ellipse cx="52" cy="49" rx="26" ry="22" fill="#ffe6d5" stroke="#151b26" stroke-width="2.8"/>
            <!-- 위엄 있는 백금발 헤어 -->
            <path d="M25 45 C25 27 40 20 56 21 C70 22 80 30 78 45 L67 35 L58 41 L50 34 L41 41 L33 35 Z" fill="#fff8e1" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- 다이아몬드 황금 왕관 -->
            <polygon points="30,27 33,9 44,18 52,5 60,18 71,9 74,27" fill="url(#b10_gold)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- 왕관 중앙 다이아몬드 보석 -->
            <polygon points="52,13 57,19 52,24 47,19" fill="#00e5ff" stroke="#151b26" stroke-width="1.5"/>
            ${buildChibiEyes('#ffd600', isPanicking ? 'crying' : 'happy')}
            <path d="M47 61 Q53 66 60 60" stroke="#151b26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <!-- 찬란한 황금 스파클 -->
            <path d="M84 18 L86 23 L91 25 L86 27 L84 32 L82 27 L77 25 L82 23 Z" fill="#ffd600"/>
            ${panicDrop}
          </svg>
        `;
    }
  }

  window.CharSprites = {
    getPlayerChibiSVG(isHappy, isWinning) {
      return buildFighterChibiSVG('player', isHappy, isWinning);
    },
    getMultiOppChibiSVG(isHappy, isWinning) {
      return buildFighterChibiSVG('multi', isHappy, isWinning);
    },
    getBossChibiSVG(stageNum, isPanicking) {
      return buildBossChibiSVG(stageNum, isPanicking);
    }
  };
})();
