// ========================================================
// 통일된 세련된 치비(Chibi) SVG 캐릭터 시스템
// 1) 상단 1~10칸 트랙 이동용 미니 치비 캐릭터 (플레이어 / 멀티 상대 / AI 1~10단계)
// 2) 양쪽 끝 큰 상반신(얼굴 강조) 클로즈업 포트레이트 (0~10칸 상처/깨끗함 단계 변형)
// ========================================================
(function () {
  // --------------------------------------------------------
  // 공통: 미니 트랙용 치비 눈 빌더
  // --------------------------------------------------------
  function buildChibiEyes(eyeColor, mood = 'happy') {
    if (mood === 'crying') {
      return `
        <ellipse cx="44" cy="48" rx="6.2" ry="6.8" fill="#182030"/>
        <ellipse cx="64" cy="48" rx="5.8" ry="6.6" fill="#182030"/>
        <ellipse cx="44" cy="50.5" rx="4.6" ry="3.8" fill="#4fc3f7" opacity="0.85"/>
        <ellipse cx="64" cy="50.5" rx="4.2" ry="3.6" fill="#4fc3f7" opacity="0.85"/>
        <circle cx="42" cy="45" r="2.2" fill="#ffffff"/>
        <circle cx="46.5" cy="49.5" r="1.1" fill="#ffffff"/>
        <circle cx="62" cy="45" r="2.1" fill="#ffffff"/>
        <circle cx="66" cy="49.5" r="1.1" fill="#ffffff"/>
        <path d="M36 41 Q42 38 49 39" stroke="#231917" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M58 39 Q65 38 71 41" stroke="#231917" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M40 54 Q37 61 39 67" stroke="#4fc3f7" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M67 54 Q70 61 68 67" stroke="#4fc3f7" stroke-width="2.6" fill="none" stroke-linecap="round"/>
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
  // 공통: 큰 상반신 포트레이트(얼굴 강조) 전용 표정 / 상처 / 깨끗함 레이어
  // --------------------------------------------------------
  function buildBustFaceDetails(tiles, eyeColor, baseStyle = 'happy', opts = {}) {
    const cxL = opts.eyeLX || 42;
    const cxR = opts.eyeRX || 64;
    const cyE = opts.eyeY || 49;
    const cyM = opts.mouthY || 62;
    const hideMouth = !!opts.hideMouth;
    const hasFang = !!opts.hasFang;

    // 1) 눈 & 눈썹 (0~10칸 연동)
    let eyes = '';
    if (tiles === 0) {
      // K.O. 기절 (X _ X)
      eyes = `
        <path d="M${cxL - 5} ${cyE - 5} L${cxL + 5} ${cyE + 5} M${cxL + 5} ${cyE - 5} L${cxL - 5} ${cyE + 5}" stroke="#181c24" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M${cxR - 5} ${cyE - 5} L${cxR + 5} ${cyE + 5} M${cxR + 5} ${cyE - 5} L${cxR - 5} ${cyE + 5}" stroke="#181c24" stroke-width="3.2" stroke-linecap="round"/>
      `;
    } else if (tiles <= 2) {
      // 울먹이며 질끈 감은 귀여운 눈 + 눈물 뚝뚝
      eyes = `
        <path d="M${cxL - 6} ${cyE - 3} L${cxL + 4} ${cyE + 1} L${cxL - 6} ${cyE + 5}" stroke="#181c24" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M${cxR + 6} ${cyE - 3} L${cxR - 4} ${cyE + 1} L${cxR + 6} ${cyE + 5}" stroke="#181c24" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M${cxL - 6} ${cyE - 10} Q${cxL} ${cyE - 12} ${cxL + 6} ${cyE - 8}" stroke="#231917" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M${cxR - 6} ${cyE - 8} Q${cxR} ${cyE - 12} ${cxR + 6} ${cyE - 10}" stroke="#231917" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      `;
    } else if (tiles <= 4) {
      // 울먹이는 초롱초롱 위기 눈
      eyes = `
        <ellipse cx="${cxL}" cy="${cyE}" rx="6.8" ry="7.4" fill="#161b26"/>
        <ellipse cx="${cxR}" cy="${cyE}" rx="6.4" ry="7.2" fill="#161b26"/>
        <ellipse cx="${cxL + 0.5}" cy="${cyE + 2}" rx="4.8" ry="4.2" fill="${eyeColor}" opacity="0.9"/>
        <ellipse cx="${cxR + 0.5}" cy="${cyE + 2}" rx="4.5" ry="4" fill="${eyeColor}" opacity="0.9"/>
        <ellipse cx="${cxL}" cy="${cyE + 4.8}" rx="4.8" ry="2.2" fill="#81d4fa" opacity="0.85"/>
        <ellipse cx="${cxR}" cy="${cyE + 4.8}" rx="4.5" ry="2.2" fill="#81d4fa" opacity="0.85"/>
        <circle cx="${cxL - 2}" cy="${cyE - 3}" r="2.6" fill="#ffffff"/>
        <circle cx="${cxR - 2}" cy="${cyE - 3}" r="2.5" fill="#ffffff"/>
        <path d="M${cxL - 7} ${cyE - 9} Q${cxL} ${cyE - 12} ${cxL + 6} ${cyE - 10}" stroke="#231917" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M${cxR - 6} ${cyE - 10} Q${cxR} ${cyE - 12} ${cxR + 7} ${cyE - 9}" stroke="#231917" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      `;
    } else if (tiles >= 8) {
      // 의기양양 반짝반짝 별빛 눈
      eyes = `
        <ellipse cx="${cxL}" cy="${cyE}" rx="7" ry="7.8" fill="#151b26"/>
        <ellipse cx="${cxR}" cy="${cyE}" rx="6.6" ry="7.6" fill="#151b26"/>
        <ellipse cx="${cxL + 1}" cy="${cyE + 2}" rx="4.8" ry="4.6" fill="${eyeColor}"/>
        <ellipse cx="${cxR + 1}" cy="${cyE + 2}" rx="4.5" ry="4.4" fill="${eyeColor}"/>
        <circle cx="${cxL - 2.2}" cy="${cyE - 3.2}" r="2.8" fill="#ffffff"/>
        <circle cx="${cxL + 2.8}" cy="${cyE + 3.2}" r="1.4" fill="#fff59d"/>
        <circle cx="${cxR - 2.2}" cy="${cyE - 3.2}" r="2.7" fill="#ffffff"/>
        <circle cx="${cxR + 2.6}" cy="${cyE + 3.2}" r="1.4" fill="#fff59d"/>
        <path d="M${cxL - 7} ${cyE - 11} Q${cxL} ${cyE - 14.5} ${cxL + 6} ${cyE - 10.5}" stroke="#231917" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M${cxR - 6} ${cyE - 10.5} Q${cxR} ${cyE - 14.5} ${cxR + 7} ${cyE - 11}" stroke="#231917" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      `;
    } else {
      // 5~7칸: 캐릭터 고유의 세련된 치비 눈매 (happy / fierce / smug)
      if (baseStyle === 'fierce') {
        eyes = `
          <ellipse cx="${cxL}" cy="${cyE}" rx="6.6" ry="7.2" fill="#151b26"/>
          <ellipse cx="${cxR}" cy="${cyE}" rx="6.2" ry="7" fill="#151b26"/>
          <ellipse cx="${cxL + 1}" cy="${cyE + 1.8}" rx="4.4" ry="4.3" fill="${eyeColor}"/>
          <ellipse cx="${cxR + 1}" cy="${cyE + 1.8}" rx="4.1" ry="4.1" fill="${eyeColor}"/>
          <circle cx="${cxL - 2}" cy="${cyE - 3}" r="2.5" fill="#ffffff"/>
          <circle cx="${cxR - 2}" cy="${cyE - 3}" r="2.4" fill="#ffffff"/>
          <path d="M${cxL - 7} ${cyE - 10} L${cxL + 7} ${cyE - 6.5}" stroke="#1c1517" stroke-width="3" stroke-linecap="round"/>
          <path d="M${cxR + 7} ${cyE - 10} L${cxR - 7} ${cyE - 6.5}" stroke="#1c1517" stroke-width="3" stroke-linecap="round"/>
        `;
      } else if (baseStyle === 'smug') {
        eyes = `
          <path d="M${cxL - 7} ${cyE} Q${cxL} ${cyE - 5.5} ${cxL + 7} ${cyE} Q${cxL} ${cyE + 7} ${cxL - 7} ${cyE} Z" fill="#151b26"/>
          <path d="M${cxR - 6.5} ${cyE} Q${cxR} ${cyE - 5.5} ${cxR + 6.5} ${cyE} Q${cxR} ${cyE + 7} ${cxR - 6.5} ${cyE} Z" fill="#151b26"/>
          <circle cx="${cxL + 1}" cy="${cyE + 0.8}" r="3.6" fill="${eyeColor}"/>
          <circle cx="${cxR + 1}" cy="${cyE + 0.8}" r="3.4" fill="${eyeColor}"/>
          <circle cx="${cxL - 1.2}" cy="${cyE - 1.4}" r="1.7" fill="#ffffff"/>
          <circle cx="${cxR - 1.2}" cy="${cyE - 1.4}" r="1.6" fill="#ffffff"/>
          <path d="M${cxL - 7} ${cyE - 9} Q${cxL} ${cyE - 11} ${cxL + 7} ${cyE - 7.5}" stroke="#231917" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M${cxR - 7} ${cyE - 7.5} Q${cxR} ${cyE - 11} ${cxR + 7} ${cyE - 9}" stroke="#231917" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        `;
      } else {
        eyes = `
          <ellipse cx="${cxL}" cy="${cyE}" rx="6.8" ry="7.6" fill="#151b26"/>
          <ellipse cx="${cxR}" cy="${cyE}" rx="6.4" ry="7.4" fill="#151b26"/>
          <ellipse cx="${cxL + 1}" cy="${cyE + 2}" rx="4.6" ry="4.5" fill="${eyeColor}"/>
          <ellipse cx="${cxR + 1}" cy="${cyE + 2}" rx="4.3" ry="4.3" fill="${eyeColor}"/>
          <circle cx="${cxL - 2.2}" cy="${cyE - 3}" r="2.6" fill="#ffffff"/>
          <circle cx="${cxL + 2.5}" cy="${cyE + 3}" r="1.2" fill="#ffffff"/>
          <circle cx="${cxR - 2.2}" cy="${cyE - 3}" r="2.5" fill="#ffffff"/>
          <circle cx="${cxR + 2.3}" cy="${cyE + 3}" r="1.2" fill="#ffffff"/>
          <path d="M${cxL - 6} ${cyE - 10.5} Q${cxL} ${cyE - 13.5} ${cxL + 6} ${cyE - 10}" stroke="#231917" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M${cxR - 6} ${cyE - 10} Q${cxR} ${cyE - 13.5} ${cxR + 6} ${cyE - 10.5}" stroke="#231917" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        `;
      }
    }

    // 2) 입 모양 (0~10칸 연동)
    let mouth = '';
    if (!hideMouth) {
      if (tiles >= 8) {
        mouth = `
          <path d="M46 ${cyM - 1} Q54 ${cyM + 10} 62 ${cyM - 1} Z" fill="#e53935" stroke="#181c24" stroke-width="2" stroke-linejoin="round"/>
          <path d="M48 ${cyM} Q54 ${cyM + 4} 60 ${cyM} Z" fill="#ffffff"/>
        `;
      } else if (tiles >= 6) {
        mouth = `
          <path d="M46 ${cyM} Q54 ${cyM + 7} 62 ${cyM - 1}" stroke="#181c24" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          ${hasFang ? `<polygon points="58,${cyM} 60,${cyM + 4} 61.5,${cyM - 0.5}" fill="#ffffff"/>` : ''}
        `;
      } else if (tiles === 5) {
        mouth = `
          <path d="M48 ${cyM + 1} Q54 ${cyM + 4} 60 ${cyM}" stroke="#181c24" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          ${hasFang ? `<polygon points="57,${cyM + 1} 59,${cyM + 4.5} 60.5,${cyM + 0.5}" fill="#ffffff"/>` : ''}
        `;
      } else if (tiles === 4) {
        mouth = `<path d="M46 ${cyM + 3} Q50 ${cyM - 1} 54 ${cyM + 2.5} Q58 ${cyM + 6} 62 ${cyM + 2}" stroke="#181c24" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      } else if (tiles >= 2) {
        mouth = `
          <ellipse cx="54" cy="${cyM + 2}" rx="6.5" ry="4.5" fill="#880e4f" stroke="#181c24" stroke-width="2"/>
          <ellipse cx="54" cy="${cyM + 4.5}" rx="4" ry="2" fill="#ff80ab"/>
        `;
      } else {
        mouth = `
          <path d="M45 ${cyM + 6} Q54 ${cyM - 5} 63 ${cyM + 6} Z" fill="#880e4f" stroke="#181c24" stroke-width="2.2"/>
          <ellipse cx="54" cy="${cyM + 5.5}" rx="4.8" ry="2.2" fill="#ff80ab"/>
        `;
      }
    }

    // 3) 5칸 이하 상처/멍/반창고/혹/눈물 누적 레이어!
    let wounds = '';
    if (tiles <= 5) {
      // 5칸: 가벼운 대치 먼지/미세 스크래치 (6칸 이상 점령하면 완전히 사라짐!)
      wounds += `<path d="M26 57 L32 55 M27 60 L33 58" stroke="#8d493a" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>`;
    }
    if (tiles <= 4) {
      // 4칸: 볼에 보라 멍 + 귀여운 일자 반창고 + 식은땀
      wounds += `
        <ellipse cx="30" cy="59" rx="6.5" ry="4" fill="rgba(142, 36, 170, 0.32)"/>
        <g transform="rotate(-16 30 59)">
          <rect x="23" y="56" width="14" height="6" rx="2.2" fill="#ffe8c2" stroke="#a1887f" stroke-width="1.2"/>
          <line x1="28" y1="56.5" x2="28" y2="61.5" stroke="#d7ccc8" stroke-width="1"/>
          <line x1="32" y1="56.5" x2="32" y2="61.5" stroke="#d7ccc8" stroke-width="1"/>
        </g>
        <path d="M18 35 Q14 42 18 46 Q22 42 18 35 Z" fill="#4fc3f7" stroke="#0288d1" stroke-width="1.1"/>
      `;
    }
    if (tiles <= 3) {
      // 3칸: 이마 십자(+) 반창고 + 반대편 볼 붉은 부기 + 찰과상 증가
      wounds += `
        <ellipse cx="72" cy="59" rx="6" ry="4" fill="rgba(229, 57, 53, 0.38)"/>
        <g transform="translate(32, 28) rotate(14)">
          <rect x="-7" y="-2.5" width="14" height="5" rx="1.6" fill="#fff8e1" stroke="#8d6e63" stroke-width="1.1"/>
          <rect x="-2.5" y="-7" width="5" height="14" rx="1.6" fill="#fff8e1" stroke="#8d6e63" stroke-width="1.1"/>
        </g>
        <path d="M64 65 L71 63 M66 68 L72 66" stroke="#7f1d1d" stroke-width="1.7" stroke-linecap="round"/>
      `;
    }
    if (tiles <= 2) {
      // 2칸: 시퍼런 눈탱이 밤탱이 + 머리 위 귀여운 빨간 혹 + 양쪽 눈물 줄기
      wounds += `
        <ellipse cx="${cxR}" cy="${cyE}" rx="9.5" ry="7.2" fill="rgba(74, 20, 140, 0.45)"/>
        <circle cx="36" cy="11" r="7.5" fill="#ff5252" stroke="#b71c1c" stroke-width="1.8"/>
        <path d="M33 7.5 Q36 5 40 7.5" stroke="#ffcdd2" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M${cxL - 2} ${cyE + 6} Q${cxL - 5} ${cyE + 15} ${cxL - 3} ${cyE + 23}" stroke="#29b6f6" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <path d="M${cxR + 2} ${cyE + 6} Q${cxR + 5} ${cyE + 15} ${cxR + 3} ${cyE + 23}" stroke="#29b6f6" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      `;
    }
    if (tiles <= 1) {
      // 1칸(벼랑 끝): 양쪽 눈 멍 + 쌍혹 + 코피 주르륵
      wounds += `
        <ellipse cx="${cxL}" cy="${cyE}" rx="9" ry="7" fill="rgba(49, 27, 146, 0.46)"/>
        <circle cx="50" cy="9" r="6.5" fill="#ef5350" stroke="#8e0000" stroke-width="1.6"/>
        <path d="M55 ${cyE + 8} L55 ${cyM + 4} Q55 ${cyM + 7} 53 ${cyM + 7}" stroke="#e53935" stroke-width="3" fill="none" stroke-linecap="round"/>
      `;
    }
    if (tiles === 0) {
      // 0칸(K.O.): 머리 위 빙글빙글 별
      wounds += `
        <path d="M22 14 L24 19 L29 21 L24 23 L22 28 L20 23 L15 21 L20 19 Z" fill="#ffd600"/>
        <path d="M77 12 L79 17 L84 19 L79 21 L77 26 L75 21 L70 19 L75 17 Z" fill="#ffeb3b"/>
      `;
    }

    // 4) 6칸 이상 점령할수록 얼굴이 뽀얗고 깨끗하게 반짝이는 광채 레이어!
    let cleanShine = '';
    if (tiles >= 6) {
      cleanShine += `
        <ellipse cx="32" cy="57" rx="5.5" ry="3" fill="#ff8a80" opacity="0.52"/>
        <ellipse cx="72" cy="57" rx="5" ry="2.8" fill="#ff8a80" opacity="0.52"/>
        <ellipse cx="34" cy="52" rx="4.5" ry="2.2" fill="#ffffff" opacity="0.55" transform="rotate(-15 34 52)"/>
      `;
    }
    if (tiles >= 7) {
      cleanShine += `
        <path d="M84 20 L86 26 L92 28 L86 30 L84 36 L82 30 L76 28 L82 26 Z" fill="#ffd600"/>
      `;
    }
    if (tiles >= 8) {
      cleanShine += `
        <path d="M16 24 L18 29 L23 31 L18 33 L16 38 L14 33 L9 31 L14 29 Z" fill="#fff59d"/>
      `;
    }
    if (tiles >= 9) {
      cleanShine += `
        <path d="M86 58 L87.5 62 L91.5 63.5 L87.5 65 L86 69 L84.5 65 L80.5 63.5 L84.5 62 Z" fill="#ffd600"/>
      `;
    }
    if (tiles >= 10) {
      cleanShine += `
        <circle cx="52" cy="48" r="46" fill="none" stroke="#ffd600" stroke-width="2.5" stroke-dasharray="7 5" opacity="0.9"/>
      `;
    }

    return `${eyes}${mouth}${wounds}${cleanShine}`;
  }

  // 상반신 배경 오라 (점령 우세 시 화사한 광채, 4칸 이하 시 붉은 위기감)
  function buildBustBgAura(tiles, tintColor) {
    let aura = `<rect width="100" height="100" fill="${tintColor}" opacity="0.22"/>`;
    if (tiles >= 6) {
      const op = Math.min(0.6, 0.16 + (tiles - 5) * 0.09);
      aura += `<circle cx="52" cy="50" r="${35 + (tiles - 5) * 2.5}" fill="rgba(255, 215, 0, ${op})"/>`;
    } else if (tiles <= 4) {
      const op = Math.min(0.55, (5 - tiles) * 0.12);
      aura += `<circle cx="52" cy="50" r="44" fill="rgba(213, 0, 0, ${op})"/>`;
    }
    return aura;
  }

  // 피부 톤 (6칸 이상 점령할수록 뽀얗고 화사하게, 4칸 이하는 살짝 멍든 톤)
  function getDynamicSkin(tiles, baseBright = '#ffe8d6', baseNormal = '#ffd6ba') {
    if (tiles >= 8) return baseBright;
    if (tiles >= 6) return '#ffe0c7';
    if (tiles === 5) return baseNormal;
    if (tiles === 4) return '#f5c3a6';
    if (tiles === 3) return '#ebb39b';
    if (tiles <= 2) return '#df9e92';
    return baseNormal;
  }

  // --------------------------------------------------------
  // A. 양쪽 끝 큰 상반신(얼굴 강조) 치비 포트레이트 빌더
  //    kind: 'PLAYER' | 'MULTI' | 'BOSS'
  // --------------------------------------------------------
  function getBustPortraitSVG(kind, stageNum, tiles) {
    const uid = kind === 'PLAYER' ? 'bp' : 'ba';

    // 1) 플레이어(레드) & 멀티 상대(사이버 블루) 상반신
    if (kind === 'PLAYER' || kind === 'MULTI') {
      const isRed = kind === 'PLAYER';
      const main1 = isRed ? '#ff5252' : '#40c4ff';
      const main2 = isRed ? '#c62828' : '#1565c0';
      const accent = isRed ? '#ffd54f' : '#80f5ff';
      const hair1 = isRed ? '#3e2723' : '#1e2a78';
      const hair2 = isRed ? '#1f120f' : '#0d133d';
      const eyeColor = isRed ? '#ff7043' : '#29b6f6';
      const skin = getDynamicSkin(tiles);

      return `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_m" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${main1}"/>
              <stop offset="100%" stop-color="${main2}"/>
            </linearGradient>
            <linearGradient id="${uid}_h" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${hair1}"/>
              <stop offset="100%" stop-color="${hair2}"/>
            </linearGradient>
          </defs>
          ${buildBustBgAura(tiles, main1)}
          <!-- 뒤쪽 머리띠 리본 -->
          <path d="M22 33 Q6 26 2 35 Q12 40 21 38 Z" fill="${main1}" stroke="#151b26" stroke-width="2.2"/>
          <path d="M20 39 Q5 42 4 51 Q14 50 22 45 Z" fill="${main2}" stroke="#151b26" stroke-width="2.2"/>
          <!-- 상반신 도복 어깨 -->
          <path d="M12 100 C16 78 32 73 52 73 C72 73 86 79 90 100 Z" fill="url(#${uid}_m)" stroke="#151b26" stroke-width="2.6"/>
          <path d="M36 74 L52 91 L68 74" fill="#ffffff" stroke="#151b26" stroke-width="2.2" stroke-linejoin="round"/>
          <!-- 귀 -->
          <ellipse cx="20" cy="50" rx="5.5" ry="7.5" fill="${skin}" stroke="#151b26" stroke-width="2.2"/>
          <!-- 크게 강조된 귀여운 치비 얼굴 -->
          <ellipse cx="52" cy="48" rx="31" ry="29" fill="${skin}" stroke="#151b26" stroke-width="2.8"/>
          <!-- 뾰족 스타일리시 헤어 + 바보털 -->
          <path d="M20 42 C20 17 38 8 58 10 C76 12 87 24 83 42 C78 33 70 30 63 36 C58 29 50 28 43 36 C36 29 27 33 20 42 Z" fill="url(#${uid}_h)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M51 10 Q56 1 65 7 Q58 9 56 12 Z" fill="url(#${uid}_h)" stroke="#151b26" stroke-width="2"/>
          <!-- 파이터 머리띠 & 골드 엠블럼 -->
          <path d="M21 32 Q52 24 83 32 L82 39 Q52 31 22 39 Z" fill="url(#${uid}_m)" stroke="#151b26" stroke-width="2.3"/>
          <circle cx="53" cy="31.5" r="5" fill="${accent}" stroke="#151b26" stroke-width="2"/>
          ${buildBustFaceDetails(tiles, eyeColor, 'happy')}
          <!-- 전면 가드 주먹 -->
          <circle cx="83" cy="84" r="10.5" fill="${skin}" stroke="#151b26" stroke-width="2.5"/>
          <path d="M77 81 L88 81 M77 85 L88 85" stroke="#a1684c" stroke-width="1.6" stroke-linecap="round"/>
        </svg>
      `;
    }

    // 2) 싱글 1~10단계 AI 보스 전용 클로즈업 상반신 (미니 캐릭터와 완벽 통일!)
    switch (stageNum) {
      // 1단계: 초보 다람쥐
      case 1:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f7ad5c"/>
                <stop offset="100%" stop-color="#c66b28"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#ff9800')}
            <!-- 뒤쪽 복슬 꼬리 -->
            <path d="M24 88 C4 82 2 44 19 32 C31 24 37 38 28 52 C22 61 25 74 34 78 Z" fill="url(#${uid}_b1)" stroke="#1b1410" stroke-width="2.5"/>
            <!-- 상반신 & 빨간 초보 스카프 -->
            <path d="M16 100 C20 79 34 74 52 74 C70 74 84 80 88 100 Z" fill="url(#${uid}_b1)" stroke="#1b1410" stroke-width="2.6"/>
            <ellipse cx="54" cy="91" rx="16" ry="12" fill="#fff3e0"/>
            <path d="M30 74 Q52 84 74 74 L70 83 Q52 90 34 83 Z" fill="#ef5350" stroke="#1b1410" stroke-width="2.2"/>
            <!-- 둥근 다람쥐 귀 -->
            <circle cx="30" cy="22" r="11" fill="url(#${uid}_b1)" stroke="#1b1410" stroke-width="2.6"/>
            <circle cx="30" cy="22" r="5.8" fill="#ffd8b1"/>
            <circle cx="72" cy="22" r="11" fill="url(#${uid}_b1)" stroke="#1b1410" stroke-width="2.6"/>
            <circle cx="72" cy="22" r="5.8" fill="#ffd8b1"/>
            <!-- 통통한 다람쥐 얼굴 -->
            <ellipse cx="52" cy="49" rx="31" ry="27" fill="url(#${uid}_b1)" stroke="#1b1410" stroke-width="2.8"/>
            <ellipse cx="54" cy="58" rx="26" ry="17" fill="#ffecd2"/>
            <polygon points="52,55 57,55 54.5,58.5" fill="#4e2a16"/>
            ${buildBustFaceDetails(tiles, '#795548', 'happy', { eyeY: 47, mouthY: 63 })}
          </svg>
        `;

      // 2단계: 골목길 대장 (치즈 고양이)
      case 2:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ffd54f"/>
                <stop offset="100%" stop-color="#f57c00"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#ffb300')}
            <!-- 스트리트 점퍼 & 보라 스카프 -->
            <path d="M14 100 C18 78 34 74 52 74 C70 74 86 79 90 100 Z" fill="#37474f" stroke="#151b26" stroke-width="2.6"/>
            <path d="M29 73 Q52 84 75 73 L71 84 Q52 92 33 84 Z" fill="#ab47bc" stroke="#151b26" stroke-width="2.3"/>
            <!-- 뾰족 고양이 귀 -->
            <polygon points="23,37 21,9 43,23" fill="url(#${uid}_b2)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="27,31 26,17 38,24" fill="#ffab91"/>
            <polygon points="80,37 84,9 61,23" fill="url(#${uid}_b2)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="77,31 79,17 65,24" fill="#ffab91"/>
            <!-- 치즈 고양이 얼굴 -->
            <ellipse cx="52" cy="49" rx="31" ry="27" fill="url(#${uid}_b2)" stroke="#151b26" stroke-width="2.8"/>
            <path d="M46 23 L46 33 M53 22 L53 34 M60 23 L60 33" stroke="#bf360c" stroke-width="3" stroke-linecap="round"/>
            <path d="M18 52 L29 54 M17 59 L29 58 M77 54 L88 52 M77 58 L89 59" stroke="#3e2723" stroke-width="2" stroke-linecap="round"/>
            ${buildBustFaceDetails(tiles, '#00e676', 'smug', { eyeY: 48, mouthY: 63 })}
            <rect x="47" y="52" width="12" height="4.5" rx="1.6" transform="rotate(-10 53 54)" fill="#fff8e1" stroke="#8d6e63" stroke-width="1.2"/>
          </svg>
        `;

      // 3단계: 바위산 수련생
      case 3:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b3r" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#90a4ae"/>
                <stop offset="100%" stop-color="#455a64"/>
              </linearGradient>
              <linearGradient id="${uid}_b3o" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ff9800"/>
                <stop offset="100%" stop-color="#e65100"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#ff9800')}
            <path d="M12 100 C16 78 32 74 52 74 C72 74 86 79 90 100 Z" fill="url(#${uid}_b3o)" stroke="#151b26" stroke-width="2.6"/>
            <!-- 염주 목걸이 -->
            <g fill="#6d4c41" stroke="#151b26" stroke-width="1.8">
              <circle cx="32" cy="78" r="5.5"/>
              <circle cx="42" cy="83" r="6"/>
              <circle cx="53" cy="85" r="6.2"/>
              <circle cx="64" cy="83" r="6"/>
              <circle cx="74" cy="78" r="5.5"/>
            </g>
            <!-- 얼굴 -->
            <ellipse cx="52" cy="49" rx="30" ry="27" fill="${getDynamicSkin(tiles, '#ffe0c2', '#f3c29c')}" stroke="#151b26" stroke-width="2.8"/>
            <!-- 바위 스타일 각진 헤어 -->
            <polygon points="20,44 22,22 37,10 53,6 70,12 83,24 83,44 70,33 54,37 37,32" fill="url(#${uid}_b3r)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M39 15 L47 26 M63 15 L59 27" stroke="#cfd8dc" stroke-width="2.2" stroke-linecap="round"/>
            ${buildBustFaceDetails(tiles, '#ffab00', 'fierce')}
          </svg>
        `;

      // 4단계: 질풍의 권사
      case 4:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b4" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#64ffda"/>
                <stop offset="100%" stop-color="#00897b"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#1de9b6')}
            <!-- 질풍 바람결 -->
            <path d="M6 72 Q22 52 10 30" stroke="#64ffda" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.8"/>
            <path d="M88 76 Q98 54 87 34" stroke="#a7ffeb" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.8"/>
            <!-- 스카프 & 도복 -->
            <path d="M28 74 Q6 67 2 79 Q14 86 30 82 Z" fill="#00e676" stroke="#151b26" stroke-width="2.2"/>
            <path d="M14 100 C18 78 34 74 52 74 C70 74 86 79 90 100 Z" fill="url(#${uid}_b4)" stroke="#151b26" stroke-width="2.6"/>
            <path d="M39 75 L53 91 L67 75" fill="#e0f2f1" stroke="#151b26" stroke-width="2"/>
            <!-- 얼굴 -->
            <ellipse cx="52" cy="49" rx="30" ry="27" fill="${getDynamicSkin(tiles)}" stroke="#151b26" stroke-width="2.8"/>
            <!-- 바람에 날리는 민트 헤어 -->
            <path d="M19 43 C17 20 35 8 59 10 C77 12 88 22 84 41 L70 31 L62 39 L52 30 L41 39 L31 31 Z" fill="url(#${uid}_b4)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M23 23 Q7 18 4 27 Q14 31 24 29 Z" fill="#1de9b6" stroke="#151b26" stroke-width="2"/>
            ${buildBustFaceDetails(tiles, '#00e5ff', 'happy')}
          </svg>
        `;

      // 5단계: 강철 골렘
      case 5:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b5" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#eceff1"/>
                <stop offset="55%" stop-color="#90a4ae"/>
                <stop offset="100%" stop-color="#455a64"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#00e5ff')}
            <!-- 강철 어깨 갑옷 & 가슴 코어 -->
            <path d="M10 100 C14 78 32 74 52 74 C72 74 88 78 92 100 Z" fill="url(#${uid}_b5)" stroke="#151b26" stroke-width="2.6"/>
            <circle cx="20" cy="84" r="10" fill="#ffb300" stroke="#151b26" stroke-width="2.4"/>
            <circle cx="84" cy="84" r="10" fill="#ffb300" stroke="#151b26" stroke-width="2.4"/>
            <polygon points="52,79 60,87 52,95 44,87" fill="#00e5ff" stroke="#151b26" stroke-width="2"/>
            <!-- 강철 헤드 -->
            <rect x="20" y="19" width="64" height="56" rx="22" fill="url(#${uid}_b5)" stroke="#151b26" stroke-width="2.8"/>
            <path d="M46 9 L58 9 L60 24 L44 24 Z" fill="#ffd600" stroke="#151b26" stroke-width="2.3" stroke-linejoin="round"/>
            <!-- 바이저 창 -->
            <rect x="28" y="38" width="49" height="21" rx="9.5" fill="#0d1b22" stroke="#151b26" stroke-width="2.4"/>
            ${tiles === 0
              ? `<path d="M36 44 L46 53 M46 44 L36 53 M58 44 L68 53 M68 44 L58 53" stroke="#ff5252" stroke-width="3.2" stroke-linecap="round"/>`
              : tiles <= 3
                ? `<path d="M36 44 L45 48.5 L36 53 M68 44 L59 48.5 L68 53" stroke="#ff5252" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
                : `<ellipse cx="42" cy="48.5" rx="5.5" ry="6" fill="#00e5ff"/>
                   <ellipse cx="63" cy="48.5" rx="5.5" ry="6" fill="#00e5ff"/>
                   <circle cx="40.5" cy="46.5" r="2" fill="#ffffff"/>
                   <circle cx="61.5" cy="46.5" r="2" fill="#ffffff"/>`}
            <!-- 골렘 손상 금/스파크 또는 광채 -->
            ${tiles <= 4 ? `<path d="M26 28 L34 35 L31 41" stroke="#37474f" stroke-width="2" fill="none" stroke-linecap="round"/>` : ''}
            ${tiles <= 2 ? `<circle cx="35" cy="11" r="7" fill="#ff5252" stroke="#b71c1c" stroke-width="1.8"/><path d="M74 26 L68 34 L73 39" stroke="#ff5252" stroke-width="2" fill="none"/>` : ''}
            ${tiles >= 7 ? `<path d="M84 18 L86 24 L92 26 L86 28 L84 34 L82 28 L76 26 L82 24 Z" fill="#ffd600"/>` : ''}
            ${tiles >= 9 ? `<path d="M16 20 L18 25 L23 27 L18 29 L16 34 L14 29 L9 27 L14 25 Z" fill="#80f5ff"/>` : ''}
          </svg>
        `;

      // 6단계: 그림자 닌자
      case 6:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b6" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#3949ab"/>
                <stop offset="100%" stop-color="#1a1a2e"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#5c6bc0')}
            <!-- 붉은 닌자 머플러 -->
            <path d="M26 75 Q6 64 2 76 Q14 84 29 82 Z" fill="#ff1744" stroke="#151b26" stroke-width="2.2"/>
            <path d="M14 100 C18 78 34 74 52 74 C70 74 86 79 90 100 Z" fill="url(#${uid}_b6)" stroke="#151b26" stroke-width="2.6"/>
            <path d="M34 76 L70 98 M70 76 L34 98" stroke="#ff1744" stroke-width="3.5" stroke-linecap="round"/>
            <!-- 닌자 후드 헤드 -->
            <ellipse cx="52" cy="48" rx="31" ry="29" fill="url(#${uid}_b6)" stroke="#151b26" stroke-width="2.8"/>
            <!-- 눈 부분 피부 슬릿 -->
            <rect x="28" y="39" width="50" height="19" rx="8.5" fill="${getDynamicSkin(tiles)}" stroke="#151b26" stroke-width="2.2"/>
            <!-- 이마 금속 서클릿 -->
            <rect x="35" y="24" width="36" height="9.5" rx="3.5" fill="#cfd8dc" stroke="#151b26" stroke-width="2.2"/>
            <circle cx="53" cy="28.8" r="3" fill="#ff1744"/>
            ${buildBustFaceDetails(tiles, '#ff1744', 'fierce', { eyeY: 48.5, hideMouth: true })}
          </svg>
        `;

      // 7단계: 심리전의 마왕
      case 7:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b7" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#8e24aa"/>
                <stop offset="100%" stop-color="#311b92"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#ab47bc')}
            <!-- 하이칼라 마왕 망토 -->
            <path d="M10 100 L16 66 L36 59 L68 59 L88 66 L94 100 Z" fill="url(#${uid}_b7)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="52" cy="83" r="5.5" fill="#ffd600" stroke="#151b26" stroke-width="2"/>
            <!-- 악마 뿔 -->
            <path d="M29 28 Q16 10 27 3 Q33 14 40 23 Z" fill="#4a148c" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M75 28 Q88 10 77 3 Q71 14 64 23 Z" fill="#4a148c" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <!-- 라벤더 얼굴 -->
            <ellipse cx="52" cy="49" rx="30" ry="27" fill="${tiles <= 2 ? '#d7b7dc' : '#f3e5f5'}" stroke="#151b26" stroke-width="2.8"/>
            <path d="M21 43 C21 20 39 11 57 13 C74 14 85 24 82 43 L69 31 L59 39 L50 30 L40 39 L31 31 Z" fill="#4a148c" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            ${buildBustFaceDetails(tiles, '#e040fb', 'smug', { hasFang: true })}
          </svg>
        `;

      // 8단계: 절벽의 수호신
      case 8:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b8" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#80f5ff"/>
                <stop offset="100%" stop-color="#0288d1"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#ffd600')}
            <!-- 황금 헤일로 후광 -->
            <circle cx="52" cy="46" r="42" fill="none" stroke="#ffd600" stroke-width="3.2" stroke-dasharray="10 5" opacity="0.9"/>
            <!-- 화이트 & 골드 수호 갑옷 -->
            <path d="M12 100 C16 78 32 74 52 74 C72 74 86 79 90 100 Z" fill="#f5f7fa" stroke="#151b26" stroke-width="2.6"/>
            <path d="M28 76 L52 93 L76 76" fill="none" stroke="#ffd600" stroke-width="4.5" stroke-linecap="round"/>
            <!-- 얼굴 -->
            <ellipse cx="52" cy="49" rx="30" ry="27" fill="${getDynamicSkin(tiles)}" stroke="#151b26" stroke-width="2.8"/>
            <!-- 일렉트릭 블루 헤어 & 골드 젬 -->
            <path d="M19 43 C18 18 37 8 57 10 C76 11 87 22 84 43 L70 31 L60 39 L51 28 L41 39 L31 31 Z" fill="url(#${uid}_b8)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="52,19 58,26 52,33 46,26" fill="#ffd600" stroke="#151b26" stroke-width="2"/>
            ${buildBustFaceDetails(tiles, '#ffd600', 'fierce')}
          </svg>
        `;

      // 9단계: 패왕 드래곤
      case 9:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b9r" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ff5252"/>
                <stop offset="100%" stop-color="#b71c1c"/>
              </linearGradient>
              <linearGradient id="${uid}_b9g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ffe57f"/>
                <stop offset="100%" stop-color="#ff8f00"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#ff3d00')}
            <!-- 뒤쪽 드래곤 날개 -->
            <path d="M28 80 L2 52 L11 76 L5 90 L30 92 Z" fill="url(#${uid}_b9r)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M76 80 L98 54 L91 76 L96 90 L74 92 Z" fill="url(#${uid}_b9r)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- 상반신 & 황금 비늘 -->
            <path d="M16 100 C20 79 34 74 52 74 C70 74 84 79 88 100 Z" fill="url(#${uid}_b9r)" stroke="#151b26" stroke-width="2.6"/>
            <ellipse cx="54" cy="92" rx="16" ry="12" fill="url(#${uid}_b9g)"/>
            <!-- 황금 용 뿔 -->
            <path d="M29 26 L13 4 L38 18 Z" fill="url(#${uid}_b9g)" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M75 26 L91 4 L66 18 Z" fill="url(#${uid}_b9g)" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <!-- 드래곤 얼굴 -->
            <ellipse cx="52" cy="49" rx="31" ry="27" fill="url(#${uid}_b9r)" stroke="#151b26" stroke-width="2.8"/>
            <ellipse cx="54" cy="58" rx="23" ry="15" fill="#ffcc80"/>
            <polygon points="52,25 59,34 52,40 45,34" fill="url(#${uid}_b9g)" stroke="#151b26" stroke-width="1.8"/>
            ${buildBustFaceDetails(tiles, '#ffd600', 'fierce', { hasFang: true })}
          </svg>
        `;

      // 10단계: 가위바위보 황제
      case 10:
      default:
        return `
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${uid}_b10g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fff176"/>
                <stop offset="100%" stop-color="#ff8f00"/>
              </linearGradient>
              <linearGradient id="${uid}_b10r" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#d500f9"/>
                <stop offset="100%" stop-color="#4a148c"/>
              </linearGradient>
            </defs>
            ${buildBustBgAura(tiles, '#ffd600')}
            <!-- 제국 망토 & 화이트 퍼 칼라 -->
            <path d="M10 100 L16 74 L88 74 L94 100 Z" fill="url(#${uid}_b10r)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M22 73 Q52 85 82 73 L79 84 Q52 93 25 84 Z" fill="#ffffff" stroke="#151b26" stroke-width="2.2"/>
            <circle cx="52" cy="88" r="5" fill="#00e5ff" stroke="#151b26" stroke-width="1.8"/>
            <!-- 얼굴 -->
            <ellipse cx="52" cy="52" rx="30" ry="26" fill="${getDynamicSkin(tiles)}" stroke="#151b26" stroke-width="2.8"/>
            <!-- 백금발 헤어 -->
            <path d="M21 47 C21 28 39 20 57 21 C74 22 85 31 82 47 L69 36 L59 43 L50 35 L40 43 L31 36 Z" fill="#fff8e1" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <!-- 다이아몬드 황금 왕관 -->
            <polygon points="27,28 31,8 43,18 52,3 61,18 73,8 77,28" fill="url(#${uid}_b10g)" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="52,12 58,19 52,25 46,19" fill="#00e5ff" stroke="#151b26" stroke-width="1.6"/>
            ${buildBustFaceDetails(tiles, '#ffd600', 'happy', { eyeY: 51, mouthY: 65 })}
          </svg>
        `;
    }
  }

  // --------------------------------------------------------
  // B. 상단 1~10칸 트랙 이동용 미니 치비 파이터 (플레이어 & 멀티 상대)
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
        <ellipse cx="52" cy="94" rx="22" ry="4.5" fill="rgba(0,0,0,0.45)"/>
        <path d="M24 31 Q10 25 6 33 Q14 37 22 36 Z" fill="${main1}" stroke="#151b26" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M22 36 Q8 38 7 46 Q16 45 24 41 Z" fill="${main2}" stroke="#151b26" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M34 69 C31 80 33 90 39 91 L65 91 C71 90 73 80 70 69 Z" fill="url(#${uid}_body)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M43 70 L53 81 L63 70" fill="#ffffff" stroke="#151b26" stroke-width="2" stroke-linejoin="round"/>
        <rect x="34" y="81" width="36" height="5" rx="2" fill="${accent}" stroke="#151b26" stroke-width="1.8"/>
        <ellipse cx="43" cy="91" rx="6.5" ry="4" fill="#263238" stroke="#151b26" stroke-width="2.2"/>
        <ellipse cx="62" cy="91" rx="6.5" ry="4" fill="#263238" stroke="#151b26" stroke-width="2.2"/>
        <circle cx="31" cy="79" r="6.5" fill="url(#${uid}_skin)" stroke="#151b26" stroke-width="2.3"/>
        <circle cx="75" cy="76" r="7" fill="url(#${uid}_skin)" stroke="#151b26" stroke-width="2.3"/>
        <ellipse cx="52" cy="46" rx="27" ry="25" fill="url(#${uid}_skin)" stroke="#151b26" stroke-width="2.8"/>
        <path d="M24 41 C23 19 39 10 56 12 C72 13 82 24 79 41 C75 33 68 30 62 35 C58 29 50 28 44 35 C38 29 30 33 24 41 Z" fill="url(#${uid}_hair)" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M51 12 Q55 3 63 8 Q57 10 55 13 Z" fill="url(#${uid}_hair)" stroke="#151b26" stroke-width="2"/>
        <path d="M25 32 Q52 25 79 32 L78 38 Q52 31 26 38 Z" fill="url(#${uid}_body)" stroke="#151b26" stroke-width="2.2"/>
        <circle cx="53" cy="31.5" r="4.5" fill="${accent}" stroke="#151b26" stroke-width="1.8"/>
        ${buildChibiEyes(eyeColor, isHappy ? 'happy' : 'crying')}
        ${cheeks}
        ${mouth}
      </svg>
    `;
  }

  // --------------------------------------------------------
  // C. 상단 1~10칸 트랙 이동용 싱글 AI 보스 미니 치비 10종
  // --------------------------------------------------------
  function buildBossChibiSVG(stageNum, isPanicking = false) {
    const panicDrop = isPanicking
      ? `<path d="M23 30 Q19 37 23 41 Q27 37 23 30 Z" fill="#4fc3f7" stroke="#0288d1" stroke-width="1.2"/>`
      : '';

    switch (stageNum) {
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
            <path d="M35 80 C10 78 6 44 22 32 C34 24 41 36 33 48 C27 56 32 66 40 68 Z" fill="url(#b1_fur)" stroke="#1b1410" stroke-width="2.6"/>
            <path d="M24 38 C16 46 17 62 28 68" stroke="#6d3510" stroke-width="4" fill="none" stroke-linecap="round"/>
            <ellipse cx="53" cy="79" rx="17" ry="13" fill="url(#b1_fur)" stroke="#1b1410" stroke-width="2.6"/>
            <ellipse cx="56" cy="81" rx="10" ry="9" fill="#fff3e0"/>
            <path d="M39 67 Q53 74 68 67 L64 74 Q53 79 42 74 Z" fill="#ef5350" stroke="#1b1410" stroke-width="2"/>
            <ellipse cx="73" cy="79" rx="6" ry="7" fill="#a16236" stroke="#1b1410" stroke-width="2"/>
            <path d="M67 76 Q73 70 79 76 Z" fill="#5d3a1a" stroke="#1b1410" stroke-width="1.8"/>
            <circle cx="34" cy="24" r="9.5" fill="url(#b1_fur)" stroke="#1b1410" stroke-width="2.6"/>
            <circle cx="34" cy="24" r="5" fill="#ffd8b1"/>
            <circle cx="67" cy="24" r="9.5" fill="url(#b1_fur)" stroke="#1b1410" stroke-width="2.6"/>
            <circle cx="67" cy="24" r="5" fill="#ffd8b1"/>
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
            <path d="M34 83 Q12 80 14 58 Q16 48 24 52" stroke="#f57c00" stroke-width="7" fill="none" stroke-linecap="round"/>
            <path d="M34 83 Q12 80 14 58 Q16 48 24 52" stroke="#1b1410" stroke-width="2.2" fill="none" stroke-linecap="round"/>
            <path d="M35 68 L69 68 L72 91 L32 91 Z" fill="#37474f" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M37 66 Q53 75 69 66 L66 75 Q53 81 40 75 Z" fill="#ab47bc" stroke="#151b26" stroke-width="2.2"/>
            <polygon points="27,36 25,13 44,24" fill="url(#b2_cat)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="30,31 29,19 40,25" fill="#ffab91"/>
            <polygon points="75,36 79,13 59,24" fill="url(#b2_cat)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="73,31 75,19 63,25" fill="#ffab91"/>
            <ellipse cx="52" cy="46" rx="26" ry="23" fill="url(#b2_cat)" stroke="#151b26" stroke-width="2.8"/>
            <path d="M47 24 L47 33 M53 23 L53 34 M59 24 L59 33" stroke="#bf360c" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M23 49 L32 51 M22 55 L32 55 M73 51 L82 49 M73 55 L83 55" stroke="#3e2723" stroke-width="1.8" stroke-linecap="round"/>
            ${buildChibiEyes('#00e676', isPanicking ? 'crying' : 'smug')}
            <rect x="47" y="49" width="12" height="4.5" rx="1.5" transform="rotate(-10 53 51)" fill="#fff8e1" stroke="#8d6e63" stroke-width="1.2"/>
            <path d="M47 59 Q53 63 60 57" stroke="#231815" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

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
            <path d="M33 68 C31 79 33 91 39 91 L66 91 C72 91 74 79 71 68 Z" fill="url(#b3_robe)" stroke="#151b26" stroke-width="2.6"/>
            <g fill="#6d4c41" stroke="#151b26" stroke-width="1.6">
              <circle cx="38" cy="71" r="4.5"/>
              <circle cx="45" cy="75" r="4.8"/>
              <circle cx="53" cy="76.5" r="5"/>
              <circle cx="61" cy="75" r="4.8"/>
              <circle cx="68" cy="71" r="4.5"/>
            </g>
            <polygon points="71,72 82,70 84,81 74,84" fill="url(#b3_rock)" stroke="#151b26" stroke-width="2.2" stroke-linejoin="round"/>
            <ellipse cx="52" cy="46" rx="26" ry="24" fill="#f5caa6" stroke="#151b26" stroke-width="2.8"/>
            <polygon points="24,42 26,22 39,12 53,8 68,14 79,25 79,42 68,32 54,36 39,31" fill="url(#b3_rock)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M40 16 L47 26 M61 16 L58 27" stroke="#cfd8dc" stroke-width="2" stroke-linecap="round"/>
            ${buildChibiEyes('#ffab00', isPanicking ? 'crying' : 'fierce')}
            <path d="M47 59 L60 59" stroke="#231815" stroke-width="2.8" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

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
            <path d="M12 68 Q26 52 14 34" stroke="#64ffda" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>
            <path d="M84 74 Q94 56 83 38" stroke="#a7ffeb" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.85"/>
            <path d="M36 69 Q14 62 7 73 Q19 79 35 76 Z" fill="#00e676" stroke="#151b26" stroke-width="2.2"/>
            <path d="M34 69 L70 69 L68 91 L36 91 Z" fill="url(#b4_wind)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M44 69 L53 84 L62 69" fill="#e0f2f1" stroke="#151b26" stroke-width="1.8"/>
            <circle cx="76" cy="76" r="7" fill="#64ffda" stroke="#151b26" stroke-width="2.2"/>
            <ellipse cx="52" cy="46" rx="26" ry="24" fill="#ffe1c6" stroke="#151b26" stroke-width="2.8"/>
            <path d="M23 42 C20 22 36 10 58 12 C74 13 84 22 80 39 L67 31 L61 38 L52 30 L42 38 L34 31 Z" fill="url(#b4_wind)" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M26 24 Q11 20 8 28 Q17 31 26 29 Z" fill="#1de9b6" stroke="#151b26" stroke-width="2"/>
            ${buildChibiEyes('#00e5ff', isPanicking ? 'crying' : 'happy')}
            <path d="M48 58 Q54 63 61 57" stroke="#151b26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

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
            <rect x="30" y="66" width="44" height="25" rx="8" fill="url(#b5_steel)" stroke="#151b26" stroke-width="2.8"/>
            <circle cx="30" cy="73" r="8" fill="#ffb300" stroke="#151b26" stroke-width="2.4"/>
            <circle cx="74" cy="73" r="8" fill="#ffb300" stroke="#151b26" stroke-width="2.4"/>
            <polygon points="52,71 59,78 52,85 45,78" fill="#00e5ff" stroke="#151b26" stroke-width="2"/>
            <rect x="24" y="20" width="56" height="48" rx="18" fill="url(#b5_steel)" stroke="#151b26" stroke-width="2.8"/>
            <path d="M47 11 L57 11 L59 24 L45 24 Z" fill="#ffd600" stroke="#151b26" stroke-width="2.2" stroke-linejoin="round"/>
            <rect x="32" y="37" width="42" height="17" rx="8" fill="#102027" stroke="#151b26" stroke-width="2.2"/>
            ${isPanicking
              ? `<path d="M40 42 L48 50 M48 42 L40 50 M59 42 L67 50 M67 42 L59 50" stroke="#ff5252" stroke-width="3" stroke-linecap="round"/>`
              : `<ellipse cx="44" cy="45.5" rx="4.5" ry="5" fill="#00e5ff"/>
                 <ellipse cx="63" cy="45.5" rx="4.5" ry="5" fill="#00e5ff"/>
                 <circle cx="43" cy="44" r="1.5" fill="#ffffff"/>
                 <circle cx="62" cy="44" r="1.5" fill="#ffffff"/>`}
            <line x1="44" y1="60" x2="62" y2="60" stroke="#37474f" stroke-width="2.6" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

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
            <path d="M35 68 Q12 58 6 70 Q18 76 34 75 Z" fill="#ff1744" stroke="#151b26" stroke-width="2.2"/>
            <path d="M35 68 L69 68 L67 91 L37 91 Z" fill="url(#b6_dark)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M40 70 L64 89 M64 70 L40 89" stroke="#ff1744" stroke-width="3" stroke-linecap="round"/>
            <g transform="translate(79, 76)">
              <polygon points="0,-10 3,-3 10,0 3,3 0,10 -3,3 -10,0 -3,-3" fill="#e0e0e0" stroke="#151b26" stroke-width="1.8"/>
              <circle cx="0" cy="0" r="2.2" fill="#151b26"/>
            </g>
            <ellipse cx="52" cy="45" rx="27" ry="25" fill="url(#b6_dark)" stroke="#151b26" stroke-width="2.8"/>
            <rect x="32" y="38" width="42" height="15" rx="7" fill="#ffe0c8" stroke="#151b26" stroke-width="2"/>
            <rect x="38" y="25" width="30" height="8" rx="3" fill="#cfd8dc" stroke="#151b26" stroke-width="2"/>
            <circle cx="53" cy="29" r="2.5" fill="#ff1744"/>
            ${buildChibiEyes('#ff1744', isPanicking ? 'crying' : 'fierce')}
            ${panicDrop}
          </svg>
        `;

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
            <path d="M24 66 L36 58 L68 58 L80 66 L74 91 L30 91 Z" fill="url(#b7_cape)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="52" cy="73" r="4.5" fill="#ffd600" stroke="#151b26" stroke-width="1.8"/>
            <path d="M31 28 Q20 12 29 5 Q34 15 40 23 Z" fill="#4a148c" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M72 28 Q83 12 74 5 Q69 15 63 23 Z" fill="#4a148c" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <ellipse cx="52" cy="46" rx="26" ry="23" fill="#f3e5f5" stroke="#151b26" stroke-width="2.8"/>
            <path d="M25 40 C25 20 40 12 56 14 C70 15 80 24 78 40 L67 30 L58 37 L50 29 L41 37 L33 30 Z" fill="#4a148c" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            ${buildChibiEyes('#e040fb', isPanicking ? 'crying' : 'smug')}
            <path d="M46 58 Q53 64 61 57" stroke="#151b26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            <polygon points="58,58 60,62 61,58" fill="#ffffff"/>
            <path d="M84 24 L86 29 L91 31 L86 33 L84 38 L82 33 L77 31 L82 29 Z" fill="#ea80fc"/>
            ${panicDrop}
          </svg>
        `;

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
            <circle cx="52" cy="43" r="37" fill="none" stroke="#ffd600" stroke-width="3.2" stroke-dasharray="10 5" opacity="0.9"/>
            <path d="M33 68 L71 68 L69 91 L35 91 Z" fill="#f5f7fa" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M33 68 L52 82 L71 68" fill="none" stroke="#ffd600" stroke-width="4"/>
            <polygon points="84,48 77,60 83,60 76,72 89,57 83,57" fill="#ffd600" stroke="#151b26" stroke-width="1.5"/>
            <ellipse cx="52" cy="46" rx="26" ry="23" fill="#ffe6d5" stroke="#151b26" stroke-width="2.8"/>
            <path d="M23 41 C22 18 39 9 56 11 C73 12 83 22 80 41 L68 30 L59 38 L51 28 L42 38 L33 30 Z" fill="url(#b8_hair)" stroke="#151b26" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="52,20 57,26 52,32 47,26" fill="#ffd600" stroke="#151b26" stroke-width="1.8"/>
            ${buildChibiEyes('#ffd600', isPanicking ? 'crying' : 'fierce')}
            <path d="M47 58 Q53 62 59 58" stroke="#151b26" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            ${panicDrop}
          </svg>
        `;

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
            <path d="M34 70 L8 50 L16 68 L10 78 L35 79 Z" fill="url(#b9_red)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M70 70 L94 52 L87 68 L92 78 L69 79 Z" fill="url(#b9_red)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <ellipse cx="52" cy="79" rx="18" ry="13" fill="url(#b9_red)" stroke="#151b26" stroke-width="2.6"/>
            <ellipse cx="54" cy="81" rx="10" ry="9" fill="url(#b9_gold)"/>
            <path d="M32 25 L18 6 L39 18 Z" fill="url(#b9_gold)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M71 25 L85 6 L64 18 Z" fill="url(#b9_gold)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <ellipse cx="52" cy="46" rx="27" ry="23" fill="url(#b9_red)" stroke="#151b26" stroke-width="2.8"/>
            <ellipse cx="54" cy="54" rx="20" ry="13" fill="#ffcc80"/>
            <polygon points="52,25 58,33 52,38 46,33" fill="url(#b9_gold)" stroke="#151b26" stroke-width="1.6"/>
            ${buildChibiEyes('#ffd600', isPanicking ? 'crying' : 'fierce')}
            <path d="M45 58 Q53 64 62 57" stroke="#151b26" stroke-width="2.5" fill="#b71c1c" stroke-linecap="round"/>
            <polygon points="48,58 50,62 52,58" fill="#ffffff"/>
            <polygon points="56,58 58,62 60,58" fill="#ffffff"/>
            ${panicDrop}
          </svg>
        `;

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
            <path d="M26 66 L78 66 L74 91 L30 91 Z" fill="url(#b10_robe)" stroke="#151b26" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M30 66 Q52 76 74 66 L72 74 Q52 82 32 74 Z" fill="#ffffff" stroke="#151b26" stroke-width="2"/>
            <circle cx="52" cy="78" r="4.5" fill="#00e5ff" stroke="#151b26" stroke-width="1.8"/>
            <ellipse cx="52" cy="49" rx="26" ry="22" fill="#ffe6d5" stroke="#151b26" stroke-width="2.8"/>
            <path d="M25 45 C25 27 40 20 56 21 C70 22 80 30 78 45 L67 35 L58 41 L50 34 L41 41 L33 35 Z" fill="#fff8e1" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <polygon points="30,27 33,9 44,18 52,5 60,18 71,9 74,27" fill="url(#b10_gold)" stroke="#151b26" stroke-width="2.4" stroke-linejoin="round"/>
            <polygon points="52,13 57,19 52,24 47,19" fill="#00e5ff" stroke="#151b26" stroke-width="1.5"/>
            ${buildChibiEyes('#ffd600', isPanicking ? 'crying' : 'happy')}
            <path d="M47 61 Q53 66 60 60" stroke="#151b26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <path d="M84 18 L86 23 L91 25 L86 27 L84 32 L82 27 L77 25 L82 23 Z" fill="#ffd600"/>
            ${panicDrop}
          </svg>
        `;
    }
  }

  // --------------------------------------------------------
  // D. 고품질 아케이드 셀셰이딩 가위/바위/보 배틀 핸드 SVG
  //    (OS 이모지 대체 -> 기기 상관없이 선명하고 통일된 게임 그래픽!)
  // --------------------------------------------------------
  function getHandGraphicSVG(handKey, uid = 'h') {
    if (handKey === 'rock') {
      return `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="hand-svg hand-svg-rock">
          <defs>
            <radialGradient id="${uid}_r_aura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ff6d00" stop-opacity="0.48"/>
              <stop offset="68%" stop-color="#ff1744" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#ff1744" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="${uid}_r_skin" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffe0c2"/>
              <stop offset="55%" stop-color="#ffbc8a"/>
              <stop offset="100%" stop-color="#e89463"/>
            </linearGradient>
            <linearGradient id="${uid}_r_cuff" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ff5252"/>
              <stop offset="100%" stop-color="#b71c1c"/>
            </linearGradient>
          </defs>
          <!-- 에너지 후광 -->
          <circle cx="50" cy="50" r="46" fill="url(#${uid}_r_aura)"/>
          <circle cx="50" cy="50" r="39" fill="none" stroke="#ff8a65" stroke-width="1.5" stroke-dasharray="6 5" opacity="0.55"/>
          <!-- 손목 배틀 아대 -->
          <rect x="30" y="72" width="40" height="17" rx="6" fill="url(#${uid}_r_cuff)" stroke="#161b26" stroke-width="3"/>
          <rect x="34" y="76" width="32" height="4" rx="2" fill="#ffd600" opacity="0.9"/>
          <!-- 주먹 본체 -->
          <rect x="20" y="29" width="60" height="48" rx="18" fill="url(#${uid}_r_skin)" stroke="#161b26" stroke-width="3.2"/>
          <!-- 4개 손가락 마디 (귀엽고 탄탄한 입체감) -->
          <rect x="20" y="25" width="15" height="23" rx="7.5" fill="url(#${uid}_r_skin)" stroke="#161b26" stroke-width="2.8"/>
          <rect x="34" y="21" width="16" height="26" rx="8" fill="url(#${uid}_r_skin)" stroke="#161b26" stroke-width="2.8"/>
          <rect x="49" y="22" width="16" height="25" rx="8" fill="url(#${uid}_r_skin)" stroke="#161b26" stroke-width="2.8"/>
          <rect x="64" y="27" width="15" height="22" rx="7.5" fill="url(#${uid}_r_skin)" stroke="#161b26" stroke-width="2.8"/>
          <!-- 힘차게 감싼 엄지 -->
          <path d="M22 49 C22 40 50 38 56 49 C60 56 54 63 45 63 L28 63 C22 63 22 56 22 49 Z" fill="#ffc699" stroke="#161b26" stroke-width="3" stroke-linejoin="round"/>
          <!-- 너클 하이라이트 광택 -->
          <path d="M38 26 L46 26 M53 27 L61 27" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity="0.85"/>
          <path d="M28 48 Q40 44 49 49" stroke="#ffffff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.75"/>
          <!-- 임팩트 스파클 -->
          <path d="M84 18 L86 24 L92 26 L86 28 L84 34 L82 28 L76 26 L82 24 Z" fill="#ffd600"/>
        </svg>
      `;
    }

    if (handKey === 'scissors') {
      return `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="hand-svg hand-svg-scissors">
          <defs>
            <radialGradient id="${uid}_s_aura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.46"/>
              <stop offset="68%" stop-color="#2979ff" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#2979ff" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="${uid}_s_skin" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffe2c6"/>
              <stop offset="55%" stop-color="#ffbe8d"/>
              <stop offset="100%" stop-color="#e89463"/>
            </linearGradient>
            <linearGradient id="${uid}_s_cuff" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#40c4ff"/>
              <stop offset="100%" stop-color="#1565c0"/>
            </linearGradient>
          </defs>
          <!-- 에너지 후광 -->
          <circle cx="50" cy="50" r="46" fill="url(#${uid}_s_aura)"/>
          <circle cx="50" cy="50" r="39" fill="none" stroke="#80d8ff" stroke-width="1.5" stroke-dasharray="6 5" opacity="0.55"/>
          <!-- 손목 배틀 아대 -->
          <rect x="31" y="75" width="38" height="16" rx="6" fill="url(#${uid}_s_cuff)" stroke="#161b26" stroke-width="3"/>
          <rect x="35" y="79" width="30" height="4" rx="2" fill="#80f5ff" opacity="0.95"/>
          <!-- V자 검지 & 중지 (시원하게 뻗은 가위 날!) -->
          <rect x="27" y="10" width="15" height="44" rx="7.5" transform="rotate(-14 34 32)" fill="url(#${uid}_s_skin)" stroke="#161b26" stroke-width="3"/>
          <rect x="52" y="10" width="15" height="44" rx="7.5" transform="rotate(14 59 32)" fill="url(#${uid}_s_skin)" stroke="#161b26" stroke-width="3"/>
          <!-- 손바닥 본체 -->
          <rect x="24" y="42" width="52" height="37" rx="16" fill="url(#${uid}_s_skin)" stroke="#161b26" stroke-width="3.2"/>
          <!-- 접힌 약지 & 새끼손가락 -->
          <rect x="50" y="43" width="14" height="21" rx="7" fill="#f7ad7c" stroke="#161b26" stroke-width="2.8"/>
          <rect x="63" y="47" width="13" height="19" rx="6.5" fill="#f7ad7c" stroke="#161b26" stroke-width="2.8"/>
          <!-- 접은 엄지 -->
          <path d="M24 55 C24 46 47 45 53 54 C56 60 51 66 43 66 L30 66 C24 66 24 60 24 55 Z" fill="#ffc99e" stroke="#161b26" stroke-width="3" stroke-linejoin="round"/>
          <!-- 손가락 광택 -->
          <path d="M31 19 L34 31" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
          <path d="M62 19 L59 31" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
          <!-- 시안 일렉트릭 스파클 -->
          <path d="M47 16 L49 21 L54 23 L49 25 L47 30 L45 25 L40 23 L45 21 Z" fill="#80f5ff"/>
        </svg>
      `;
    }

    // paper (보)
    return `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="hand-svg hand-svg-paper">
        <defs>
          <radialGradient id="${uid}_p_aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00e676" stop-opacity="0.46"/>
            <stop offset="68%" stop-color="#00b248" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#00b248" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${uid}_p_skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe2c6"/>
            <stop offset="55%" stop-color="#ffbe8d"/>
            <stop offset="100%" stop-color="#e89463"/>
          </linearGradient>
          <linearGradient id="${uid}_p_cuff" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#00e676"/>
            <stop offset="100%" stop-color="#008e46"/>
          </linearGradient>
        </defs>
        <!-- 에너지 후광 -->
        <circle cx="50" cy="50" r="46" fill="url(#${uid}_p_aura)"/>
        <circle cx="50" cy="50" r="39" fill="none" stroke="#69f0ae" stroke-width="1.5" stroke-dasharray="6 5" opacity="0.55"/>
        <!-- 손목 배틀 아대 -->
        <rect x="32" y="76" width="38" height="15" rx="6" fill="url(#${uid}_p_cuff)" stroke="#161b26" stroke-width="3"/>
        <rect x="36" y="80" width="30" height="4" rx="2" fill="#b9f6ca" opacity="0.95"/>
        <!-- 활짝 편 5개 손가락 -->
        <rect x="13" y="42" width="13" height="28" rx="6.5" transform="rotate(-34 19 56)" fill="url(#${uid}_p_skin)" stroke="#161b26" stroke-width="2.8"/>
        <rect x="27" y="16" width="12.5" height="36" rx="6.2" transform="rotate(-8 33 34)" fill="url(#${uid}_p_skin)" stroke="#161b26" stroke-width="2.8"/>
        <rect x="43" y="11" width="13" height="39" rx="6.5" fill="url(#${uid}_p_skin)" stroke="#161b26" stroke-width="2.8"/>
        <rect x="59" y="15" width="12.5" height="36" rx="6.2" transform="rotate(8 65 33)" fill="url(#${uid}_p_skin)" stroke="#161b26" stroke-width="2.8"/>
        <rect x="73" y="26" width="11.5" height="31" rx="5.8" transform="rotate(17 78 41)" fill="url(#${uid}_p_skin)" stroke="#161b26" stroke-width="2.8"/>
        <!-- 손바닥 본체 -->
        <path d="M24 44 L76 44 L74 66 C73 74 65 79 51 79 C37 79 27 74 25 65 Z" fill="url(#${uid}_p_skin)" stroke="#161b26" stroke-width="3" stroke-linejoin="round"/>
        <!-- 손금 & 실드 하이라이트 -->
        <path d="M35 58 Q50 51 64 59" stroke="#d48458" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.75"/>
        <ellipse cx="49" cy="64" rx="11" ry="5" fill="#ffffff" opacity="0.32"/>
        <!-- 에메랄드 스파클 -->
        <path d="M16 20 L18 25 L23 27 L18 29 L16 34 L14 29 L9 27 L14 25 Z" fill="#69f0ae"/>
      </svg>
    `;
  }

  // --------------------------------------------------------
  // 단계별 커스텀 SVG 랭크 엠블럼 배지 (닉네임 앞 장착용)
  // tier: 't1' (비기너) | 't3' (1성) | 't5' (2성) | 't8' (3성) | 'master' (다이아 달인)
  // 각 인스턴스마다 고유 gradient ID를 부여해 hidden 화면/중복 표시 시 색상 깨짐 방지
  // --------------------------------------------------------
  let rankBadgeUid = 0;
  function getRankBadgeSVG(tier) {
    const u = ++rankBadgeUid;
    if (tier === 'master') {
      // 10단계 정복: 프리즘 다이아몬드 달인 엠블럼
      return `<svg class="rank-badge-svg rank-master" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="rb_mglow_${u}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff59d" stop-opacity="0.9"/>
            <stop offset="60%" stop-color="#00e5ff" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="#7c4dff" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="rb_dia_${u}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e0ffff"/>
            <stop offset="35%" stop-color="#00e5ff"/>
            <stop offset="72%" stop-color="#7c4dff"/>
            <stop offset="100%" stop-color="#ff4081"/>
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="15" fill="url(#rb_mglow_${u})"/>
        <polygon points="16,3 27,11 22,27 10,27 5,11" fill="#18122b" stroke="#ffd600" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="16,4.8 25.2,11.6 16,26.8 6.8,11.6" fill="url(#rb_dia_${u})"/>
        <polygon points="16,4.8 20.5,11.6 11.5,11.6" fill="#ffffff" opacity="0.72"/>
        <polygon points="16,26.8 11.5,11.6 20.5,11.6" fill="#ffffff" opacity="0.22"/>
        <path d="M16,1.2 L17.1,4 L19.8,5 L17.1,6 L16,8.8 L14.9,6 L12.2,5 L14.9,4 Z" fill="#fff59d"/>
        <path d="M27,20 L27.8,22 L29.8,22.8 L27.8,23.6 L27,25.6 L26.2,23.6 L24.2,22.8 L26.2,22 Z" fill="#00e5ff"/>
      </svg>`;
    }
    if (tier === 't8') {
      // 8~9단계: 절벽의 정복자 (크림슨 골드 왕관 방패 + 별 3개)
      return `<svg class="rank-badge-svg rank-t8" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="rb_t8bg_${u}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ff5252"/>
            <stop offset="55%" stop-color="#c62828"/>
            <stop offset="100%" stop-color="#4a0018"/>
          </linearGradient>
        </defs>
        <path d="M10,7 L12.5,2.5 L16,6 L19.5,2.5 L22,7 Z" fill="#ffd600" stroke="#7c2d12" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M16,6 L27,9.5 L25.5,20 C24.5,25.2 20.5,28.5 16,30 C11.5,28.5 7.5,25.2 6.5,20 L5,9.5 Z" fill="url(#rb_t8bg_${u})" stroke="#ffd600" stroke-width="2" stroke-linejoin="round"/>
        <path d="M16,8.8 L24,11.3 L22.8,19.3 C22,23.1 19.3,25.7 16,27 C12.7,25.7 10,23.1 9.2,19.3 L8,11.3 Z" fill="none" stroke="rgba(255,238,88,0.45)" stroke-width="1"/>
        <polygon points="16,9.8 17.3,13 20.7,13.2 18.1,15.3 18.9,18.6 16,16.8 13.1,18.6 13.9,15.3 11.3,13.2 14.7,13" fill="#ffd600" stroke="#78350f" stroke-width="0.55"/>
        <polygon points="11.4,17.2 12.3,19.4 14.6,19.6 12.8,21.1 13.4,23.3 11.4,22.1 9.4,23.3 10,21.1 8.2,19.6 10.5,19.4" fill="#ffe082" stroke="#78350f" stroke-width="0.5"/>
        <polygon points="20.6,17.2 21.5,19.4 23.8,19.6 22,21.1 22.6,23.3 20.6,22.1 18.6,23.3 19.2,21.1 17.4,19.6 19.7,19.4" fill="#ffe082" stroke="#78350f" stroke-width="0.5"/>
      </svg>`;
    }
    if (tier === 't5') {
      // 5~7단계: 강철의 파이터 (코발트 윙 방패 + 별 2개)
      return `<svg class="rank-badge-svg rank-t5" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="rb_t5bg_${u}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#40c4ff"/>
            <stop offset="52%" stop-color="#1565c0"/>
            <stop offset="100%" stop-color="#0a2463"/>
          </linearGradient>
        </defs>
        <path d="M5,11 L1.5,9 L3.5,16 L6,17 Z" fill="#ffd600" stroke="#0f172a" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M27,11 L30.5,9 L28.5,16 L26,17 Z" fill="#ffd600" stroke="#0f172a" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M16,3.5 L26.5,7.5 L25,19 C24,24.2 20.5,27.3 16,29 C11.5,27.3 8,24.2 7,19 L5.5,7.5 Z" fill="url(#rb_t5bg_${u})" stroke="#e0f2fe" stroke-width="2" stroke-linejoin="round"/>
        <path d="M16,6 L24,9 L22.8,18.2 C22,22.2 19.3,24.7 16,26.1 C12.7,24.7 10,22.2 9.2,18.2 L8,9 Z" fill="none" stroke="#ffd600" stroke-width="1"/>
        <polygon points="12.2,12.2 13.3,15 16.2,15.2 13.9,17 14.6,19.8 12.2,18.2 9.8,19.8 10.5,17 8.2,15.2 11.1,15" fill="#ffd600" stroke="#78350f" stroke-width="0.5"/>
        <polygon points="19.8,12.2 20.9,15 23.8,15.2 21.5,17 22.2,19.8 19.8,18.2 17.4,19.8 18.1,17 15.8,15.2 18.7,15" fill="#ffd600" stroke="#78350f" stroke-width="0.5"/>
      </svg>`;
    }
    if (tier === 't3') {
      // 3~4단계: 바위산 수련생 (실버 앰버 방패 + 별 1개)
      return `<svg class="rank-badge-svg rank-t3" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="rb_t3bg_${u}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffb74d"/>
            <stop offset="55%" stop-color="#f57c00"/>
            <stop offset="100%" stop-color="#6d2800"/>
          </linearGradient>
        </defs>
        <path d="M16,3 L26.5,7 L25,18.8 C24,24.2 20.5,27.5 16,29 C11.5,27.5 8,24.2 7,18.8 L5.5,7 Z" fill="url(#rb_t3bg_${u})" stroke="#fff8e1" stroke-width="2" stroke-linejoin="round"/>
        <path d="M16,5.8 L23.8,8.8 L22.6,18 C21.8,22.2 19.2,24.8 16,26.2 C12.8,24.8 10.2,22.2 9.4,18 L8.2,8.8 Z" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
        <polygon points="16,9.5 18,14.2 23,14.6 19.2,17.8 20.3,22.7 16,20.1 11.7,22.7 12.8,17.8 9,14.6 14,14.2" fill="#ffe57f" stroke="#7c2d12" stroke-width="0.9" stroke-linejoin="round"/>
      </svg>`;
    }
    // 기본 비기너(1~2단계): 에메랄드 브론즈 새싹 루키 방패!
    return `<svg class="rank-badge-svg rank-t1" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="rb_t1bg_${u}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#34d399"/>
          <stop offset="55%" stop-color="#059669"/>
          <stop offset="100%" stop-color="#064e3b"/>
        </linearGradient>
      </defs>
      <path d="M16,3.5 L26,7.5 L24.6,18.8 C23.7,24 20.3,27.2 16,28.8 C11.7,27.2 8.3,24 7.4,18.8 L6,7.5 Z" fill="url(#rb_t1bg_${u})" stroke="#fde68a" stroke-width="2" stroke-linejoin="round"/>
      <path d="M16,6.2 L23.5,9 L22.4,18 C21.6,22 19.1,24.6 16,25.9 C12.9,24.6 10.4,22 9.6,18 L8.5,9 Z" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
      <path d="M16,22.5 L16,13.5" stroke="#fef08a" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M16,15.5 C12.2,15.2 10.2,12.5 11.4,9.8 C14,9.7 16,11.8 16,15.5 Z" fill="#bef264" stroke="#14532d" stroke-width="1"/>
      <path d="M16,14.5 C19.8,14.2 21.8,11.5 20.6,8.8 C18,8.7 16,10.8 16,14.5 Z" fill="#d9f99d" stroke="#14532d" stroke-width="1"/>
    </svg>`;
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
    },
    getBustPortraitSVG(kind, stageNum, tiles) {
      return getBustPortraitSVG(kind, stageNum, tiles);
    },
    getHandGraphicSVG(handKey, uid) {
      return getHandGraphicSVG(handKey, uid);
    },
    getRankBadgeSVG(tier) {
      return getRankBadgeSVG(tier);
    }
  };
})();
