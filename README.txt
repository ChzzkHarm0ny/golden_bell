골든벨 OBS 크기 조정 패치 v3

1. index.html, answer-layout-v2.css, answer-layout-v3.css, answer-layout-v3.js를 GitHub 저장소 최상위에 업로드합니다. 기존 app.js, store.js, style.css, firebase-config.js 및 Firebase 규칙은 유지합니다.
2. index.html을 자체 수정한 경우에는 기존 index.html을 덮어쓰지 말고, head의 기존 스타일 뒤에 <link rel="stylesheet" href="answer-layout-v3.css?v=3">, body 끝에 <script defer src="answer-layout-v3.js?v=3"></script>를 추가합니다.
3. GitHub Pages 배포 후 Ctrl+F5로 새로고침합니다. MC 방 관리의 참가 및 방송 링크 아래 '전체 송출 화면 크기 조정'을 펼칩니다. 참가자 개인 OBS 링크 아래에는 개인 설정이 표시됩니다.
4. 너비(120~700px), 열(1~8), 간격(0~40px)을 지정하고 실제 송출 미리보기에서 확인합니다. 설정 주소 복사로 생성한 주소를 OBS 브라우저 소스 URL에 붙여넣고 캐시를 새로고침합니다.
5. 설정은 이 브라우저에 방별로 저장되며 실제 송출 설정은 주소에 포함됩니다. MC 설정을 바꿔도 기존 OBS 주소에 자동으로 반영되지 않습니다. 새 주소로 교체해야 합니다.
6. 답안 칸은 인원수에 따라 늘어나지 않습니다. 브라우저 폭이 부족하면 전체 열이 맞도록 줄어듭니다. 탈락/채점/정답 공개 동작은 변경하지 않았습니다. 큰 카드 또는 많은 행은 방송 해상도에서 잘릴 수 있으니 미리보기로 확인하세요.
검증: JS 문법 검사 완료. 이 환경에서 브라우저 페이지 탐색이 차단되어 실제 화면/OBS 및 Firebase 연동 검증은 미완료입니다.
