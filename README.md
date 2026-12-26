# 톡톡 놀이폰 · 아기 놀이터

아기랑 함께 쓰는 우리집 놀이폰입니다.

- **웹(PWA)**: https://sdn1209-lang.github.io/toktok-play/
- **안드로이드 앱(APK)**: [최신 APK 내려받기](../../releases/tag/apk-latest) — `toktok-play.apk`
  - 앱 이름: **톡톡 놀이폰**
  - 앱에서는 위쪽 **🔒 아기 잠금** 버튼을 한 번 누르면 화면 고정(`startLockTask`)까지 걸립니다. (처음엔 안드로이드의 '고정' 확인 창이 뜰 수 있어요.)
  - 앱은 인터넷 없이도 동작하며, 뒤로 가기 버튼으로는 앱이 닫히지 않습니다.
- **APK 다시 빌드**: 저장소의 **Actions → Build APK (톡톡 놀이폰) → Run workflow**

## 폴더

- `index.html`, `playground.js`, `voice-*.js/mp3`, `songs.mp3`, `tiles/*.webp`, `*.woff` … 웹사이트(그리고 앱 안에 들어가는 동일한 화면)
- `android-app/` 안드로이드 WebView 래퍼 프로젝트
- `.github/workflows/build-apk.yml` APK 자동 빌드 (GitHub Actions)
