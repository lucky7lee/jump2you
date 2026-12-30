# 낭떠러지 가위바위보 (Cliff RPS Battle) — v3.0.5

영토 점령과 후딜레이 카운터 심리전을 결합한 캐주얼 가위바위보 대전 게임입니다.  
웹(PWA)과 안드로이드 앱(API 24+ / Target SDK 36) 모두 지원합니다.

---

## 🌐 공식 주소

- **웹 게임 플레이:** [https://lucky7lee.github.io/jump2you/](https://lucky7lee.github.io/jump2you/)
- **개인정보처리방침:** [https://lucky7lee.github.io/jump2you/privacy.html](https://lucky7lee.github.io/jump2you/privacy.html)
- **GitHub 저장소:** [https://github.com/lucky7lee/jump2you](https://github.com/lucky7lee/jump2you)
- **APK 릴리스 다운로드:** [https://github.com/lucky7lee/jump2you/releases/latest](https://github.com/lucky7lee/jump2you/releases/latest)

---

## 🎮 주요 기능

- **커스텀 다크 글래스 안내/확인 모달 & 단계별 SVG 랭크 엠블럼**
  - Android WebView에서 깨질 수 있는 기본 `alert`/`confirm`을 전면 제거하고 테마 맞춤 모달 적용
  - 비기너 기본 방패 배지 + 3/5/8/10단계(1성·2성·3성·프리즘 다이아) 커스텀 SVG 엠블럼 제공
- **강화된 멀티플레이 비정상 종료/이탈 방어**
  - MQTT Last Will(`PEER_FORFEIT_LWT`) + `matchId` 세션 검증 + 하트비트 + 본인 네트워크 재연결 보호(6.5초 유예) + 중복 승/패 방지 가드
- **다국어 자동 감지 및 즉시 전환 (`한글` / `ENG` / `ESP`)**
  - 기기 언어가 한국어이면 한글, 스페인어이면 스페인어(ESP), 그 외 언어면 영어(ENG)로 자동 시작됩니다.
  - 메인 카드 상단 버튼으로 언제든 전환할 수 있습니다.
- **싱글 챌린지 (1~10단계 보스전 / 3판 2승제)**
  - 개성 넘치는 치비(Chibi) SVG 캐릭터와 10명의 전용 AI 보스(초보 다람쥐 → 가위바위보 황제)
  - 3/5/8/10단계 클리어 시 ⭐ 별 및 💎 다이아몬드 마크 영구 획득
- **실시간 1:1 온라인 멀티플레이**
  - 방 만들기, 방장 30초 시작 카운트다운, 종료 후 30초 재대결 메뉴
  - 이탈/강제 종료 시 1패 & 상대방 몰수승 자동 처리
- **파워 심리전 & 필살기**
  - 약파워(∞ / +1칸), 중파워(7회 / +2칸), 강파워(5회 / +3칸), ⚡필살기(3회 / +4칸)
  - 비겼을 때 낮은 파워를 낸 쪽이 차이만큼 상대를 밀어내는 후딜레이 카운터 규칙
  - 15초 타임아웃 시 약파워 패배 처리
- **고급 UI & 연출**
  - 커스텀 셀셰이딩 SVG 가위·바위·보 핸드 및 양쪽 큰 상반신 포트레이트(상처 누적 / 광채 변형)
  - 양쪽 낭떠러지 절벽 배경 패럴랙스 및 주먹 타격 애니메이션
- **자동 업데이트 지원**
  - Android 앱: Google Play In-App Updates (`IMMEDIATE`) 내장
  - 웹/PWA: Service Worker 자동 버전 확인 및 갱신
