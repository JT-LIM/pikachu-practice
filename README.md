# 덕소중 2학년 E스포츠 대회 연습실



덕소중 2학년 학기말 프로젝트의 E스포츠 대회를 위한 피카츄 배구 1인 연습 사이트입니다.

플레이: https://JT-LIM.github.io/pikachu-practice/



원본 물리엔진과 AI를 유지한 15점 선승제 1인 연습 버전입니다. 왼쪽은 플레이어, 오른쪽은 컴퓨터입니다. 공이 바닥에 닿으면 상대가 득점하며, 15점을 먼저 얻으면 승리합니다. 경기 종료 후 다시 시작할 수 있습니다. 게임 안내와 경기 메시지는 한국어입니다.



- 방향키: 이동 / 위쪽: 점프 / Z: 스매시 (방향키와 조합해 다이빙)

- Esc: 일시정지. 다른 창으로 이동하면 자동 일시정지합니다.

- 느림·보통·빠름, 소리 전환, 다시 시작, 모바일 터치 조작 지원

- 서버, 로그인, 온라인 대전, 분석 추적 없음



## 개발



Node.js 22에서 `npm ci`, `npm run build`. `dist`를 정적 웹 서버로 제공하세요.

GitHub Pages는 `gh-pages` 브랜치 루트를 배포합니다.



## 출처



Based on [gorisanson/pikachu-volleyball](https://github.com/gorisanson/pikachu-volleyball).

Original game: 1997 (C) SACHI SOFT / SAWAYAKAN Programmers & (C) Satoshi Takenouchi.

JavaScript reverse engineering: Kyutae Lee (gorisanson).

Original source attribution and copyright comments are preserved. Upstream package is UNLICENSED; this adaptation does not grant additional rights to the original assets or code.

