let universes = [];   // 우주 데이터 (객체 배열)
let uni = 0;          // 현재 우주 번호
let lovers = [];      // 두 연인 (Lover 객체)
let dots = [];        // 배경 입자 (객체 배열)

let jumpTimer = 0;    // 0이면 점프 중이 아님. 점프하면 40에서 0까지 줄어든다
let nextUni = 0;      // 점프로 도착할 우주 번호
let loveAngle = 0;    // 사랑의 선이 뛰는 박동용 각도

// ----- 점프 조건에 쓰는 변수들 -----
let progress = 0;     // 점프 조건 달성도 (0 ~ 1)
let stillFrames = 0;  // 마우스가 멈춰 있던 프레임 수
let lastMouseX = 0;
let lastMouseY = 0;
let cornerFrames = 0; // 마우스가 모서리에 머문 프레임 수
let pressCount = 0;   // 키 연타 횟수
let pressIdle = 0;    // 마지막 키 입력 이후 지난 프레임 수
let holdFrames = 0;   // 마우스를 누르고 있던 프레임 수
let dotX = 0;         // 아주 작은 점의 위치
let dotY = 0;
let missFrames = 0;   // '빗나감!' 표시 시간
let missX = 0;
let missY = 0;

function setup() {
  createCanvas(800, 500);
  textAlign(CENTER, CENTER);

  // 우주 6개의 데이터 (객체 리터럴의 배열)
  universes = [
    {
      name: "우주 1 · 아무 일도 없는 우주",
      msg: "이 우주에서 우리는 그냥 서로의 곁에 떠 있다.",
      hint: "마우스를 캔버스 안에서 4초 동안 가만히 두기",
      bg: [25, 30, 65],
      rule: "float",
      action: "still",
      flowX: 0, flowY: -0.3, jitter: 0
    },
    {
      name: "우주 2 · 중력이 우리를 떨어뜨리는 우주",
      msg: "이 우주에서 우리는 계속 떨어지고, 계속 다시 튀어 오른다.",
      hint: "마우스를 오른쪽 아래 노란 칸에 1초 동안 두기",
      bg: [75, 35, 30],
      rule: "gravity",
      action: "corner",
      flowX: 0, flowY: 3, jitter: 0
    },
    {
      name: "우주 3 · 우리가 돌인 우주",
      msg: "이 우주에서 우리는 돌이다. 움직이지 않아도 이어져 있다.",
      hint: "아무 키나 10번 연타하기 (0.5초 넘게 쉬면 처음부터)",
      bg: [45, 48, 52],
      rule: "rock",
      action: "mash",
      flowX: 0, flowY: 0, jitter: 0
    },
    {
      name: "우주 4 · 신호가 깨지는 우주",
      msg: "이 우주에서 우리는 자꾸 어긋난다. 그래도 선은 끊기지 않는다.",
      hint: "아주 작은 노란 점을 정확히 클릭하기",
      bg: [15, 70, 55],
      rule: "glitch",
      action: "tinyDot",
      flowX: 0, flowY: 0, jitter: 4
    },
    {
      name: "우주 5 · 서로를 밀어내는 우주",
      msg: "이 우주에서 우리는 밀어낸다. 다가가려면 오래 붙잡아야 한다.",
      hint: "마우스 버튼을 2초 동안 꾹 누르기 (놓으면 다시 멀어짐)",
      bg: [75, 30, 60],
      rule: "repel",
      action: "hold",
      flowX: 2.5, flowY: 0, jitter: 0
    },
    {
      name: "마지막 우주 · 모든 것이 한꺼번에",
      msg: "어느 우주에서든, 나는 너를 선택한다.",
      hint: "",
      bg: [90, 40, 110],
      rule: "orbit",
      action: "none",
      flowX: 0.5, flowY: -0.5, jitter: 0
    }
  ];

  // 배경 입자 70개 (배열 + 반복문)
  for (let i = 0; i < 70; i++) {
    dots.push({ x: random(width), y: random(height), size: random(1, 4) });
  }

  // 두 연인 : 시작 각도(위상)를 다르게 줌
  lovers[0] = new Lover(color(255, 150, 170), 0);
  lovers[1] = new Lover(color(140, 200, 255), PI);

  enterUniverse(0);
}

function draw() {
  let u = universes[uni];
  rectMode(CORNER);
  textAlign(CENTER, CENTER);
  background(u.bg[0], u.bg[1], u.bg[2]);
  loveAngle += 0.1;

  drawDots();

  // 점프 중이 아닐 때만 점프 조건을 확인한다
  if (jumpTimer === 0 && u.action !== "none") {
    checkAction();
  }

  // 연인들이 이 우주의 규칙대로 움직인다
  lovers[0].move(u.rule, progress);
  lovers[1].move(u.rule, progress);

  drawLoveLine();
  lovers[0].display(u.rule);
  lovers[1].display(u.rule);

  drawUniverseMap();
  drawActionGuide();
  drawTexts();

  // 우주 점프 연출
  if (jumpTimer > 0) {
    drawJumpEffect();
    jumpTimer--;
    if (jumpTimer === 20) {
      // 화면이 가장 하얗게 번쩍일 때 우주를 바꾼다
      enterUniverse(nextUni);
    }
  }
}

// ===== 우주 입장 / 점프 =====

// n번 우주로 들어가며 모든 상태를 초기화한다
function enterUniverse(n) {
  uni = n;
  let u = universes[uni];

  progress = 0;
  stillFrames = 0;
  cornerFrames = 0;
  pressCount = 0;
  pressIdle = 0;
  holdFrames = 0;
  dotX = random(100, width - 100);
  dotY = random(110, height - 160);

  lovers[0].reset(width * 0.35, 230);
  lovers[1].reset(width * 0.65, 230);

  if (u.rule === "gravity") {
    lovers[0].y = 150; // 서로 다른 높이에서 떨어뜨린다
    lovers[1].y = 60;
  }
  if (u.rule === "repel") {
    lovers[0].reset(70, 230); // 양쪽 끝에서 시작
    lovers[1].reset(width - 70, 230);
  }
}

function startJump() {
  if (jumpTimer === 0) {
    jumpTimer = 40;
    nextUni = uni + 1;
  }
}

function restartAll() {
  jumpTimer = 0;
  missFrames = 0;
  enterUniverse(0);
}

// ===== 점프 조건 확인 (우주마다 다른 '가능성 낮은 행동') =====

function checkAction() {
  let u = universes[uni];
  progress = 0;

  switch (u.action) {
    case "still": { // 마우스를 가만히 둔다 (4초 = 240프레임)
      let inside = mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height;
      if (inside && mouseX === lastMouseX && mouseY === lastMouseY) {
        stillFrames++;
      } else {
        stillFrames = 0;
      }
      lastMouseX = mouseX;
      lastMouseY = mouseY;
      progress = stillFrames / 240;
      break;
    }

    case "corner": { // 오른쪽 아래 모서리에 1초(60프레임) 두기
      if (mouseX > width - 70 && mouseX < width && mouseY > height - 70 && mouseY < height) {
        cornerFrames++;
      } else {
        cornerFrames = 0;
      }
      progress = cornerFrames / 60;
      break;
    }

    case "mash": { // 키를 10번 연타. 0.5초(30프레임) 넘게 쉬면 처음부터
      if (pressCount > 0) {
        pressIdle++;
        if (pressIdle > 30) {
          pressCount = 0;
        }
      }
      progress = pressCount / 10;
      break;
    }

    case "tinyDot": { // 떠도는 작은 점 (클릭은 mousePressed에서 확인)
      dotX = constrain(dotX + random(-3, 3), 30, width - 30);
      dotY = constrain(dotY + random(-3, 3), 110, height - 130);
      break;
    }

    case "hold": { // 마우스 버튼을 2초(120프레임) 누르고 있기
      if (mouseIsPressed) {
        holdFrames++;
      } else {
        holdFrames = holdFrames - 2;
      }
      holdFrames = constrain(holdFrames, 0, 120);
      progress = holdFrames / 120;
      break;
    }
  }

  if (progress >= 1) {
    startJump();
  }
}

// ===== 그리기 함수들 =====

// 모든 우주를 관통해 이어지는 사랑의 선
function drawLoveLine() {
  let a = lovers[0];
  let b = lovers[1];
  let d = dist(a.x, a.y, b.x, b.y);

  // 멀어질수록 가늘어지지만, 절대 0이 되지는 않는다
  let w = constrain(map(d, 0, 700, 10, 2), 2, 10);
  let amp = 1.5;
  if (universes[uni].rule === "rock") {
    amp = 4; // 돌 우주에서는 움직이지 않는 대신 심장이 크게 뛴다
  }
  w = w + sin(loveAngle) * amp;

  stroke(255, 110, 170);
  strokeWeight(w);
  line(a.x, a.y, b.x, b.y);

  noStroke();
  fill(255, 110, 170);
  let beat = 10 + sin(loveAngle * 2) * 3 * amp / 1.5;
  ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, beat, beat);
}

// 별처럼 흐르는 배경 입자 (우주마다 흐르는 방향이 다르다)
function drawDots() {
  let u = universes[uni];
  noStroke();
  fill(255, 120);
  for (let p of dots) {
    p.x = p.x + u.flowX + random(-u.jitter, u.jitter);
    p.y = p.y + u.flowY + random(-u.jitter, u.jitter);
    if (p.x < 0) { p.x = width; }
    if (p.x > width) { p.x = 0; }
    if (p.y < 0) { p.y = height; }
    if (p.y > height) { p.y = 0; }
    ellipse(p.x, p.y, p.size, p.size);
  }
}

// 위쪽 우주 지도 : 우주들을 하나의 선(사랑)이 꿰뚫는다
function drawUniverseMap() {
  let startX = width / 2 - (universes.length - 1) * 20;

  stroke(255, 110, 170);
  strokeWeight(2);
  line(startX, 28, startX + (universes.length - 1) * 40, 28);

  for (let i = 0; i < universes.length; i++) {
    let u = universes[i];
    stroke(255);
    strokeWeight(2);
    if (i <= uni) {
      fill(u.bg[0] + 90, u.bg[1] + 90, u.bg[2] + 90);
    } else {
      fill(40); // 아직 가지 않은 우주
    }
    let s = 12;
    if (i === uni) {
      s = 20;
    }
    ellipse(startX + i * 40, 28, s, s);
  }
}

// 점프 조건을 화면에서 안내하는 그림
function drawActionGuide() {
  let u = universes[uni];

  if (u.action === "corner") {
    noFill();
    stroke(255, 240, 150);
    strokeWeight(2);
    rect(width - 70, height - 70, 70, 70);
  }

  if (u.action === "tinyDot") {
    noStroke();
    fill(255, 240, 150);
    ellipse(dotX, dotY, 10, 10);
  }

  if (u.action === "mash") {
    noStroke();
    fill(255, 240, 150);
    textSize(28);
    text(pressCount + " / 10", width / 2, 100);
  }

  if (missFrames > 0) {
    noStroke();
    textSize(14);
    fill(255, 120, 120, missFrames * 8);
    text("빗나감!", missX, missY - 15);
    missFrames--;
  }
}

// 우주 이름, 사랑의 한마디, 조건 안내, 진행 막대
function drawTexts() {
  let u = universes[uni];
  noStroke();

  fill(255);
  textSize(22);
  text(u.name, width / 2, 62);

  fill(255, 200, 220);
  textSize(16);
  text(u.msg, width / 2, height - 88);

  textSize(14);
  fill(255, 240, 150);
  if (u.action === "none") {
    text("R 키(영문 입력 상태)를 누르면 첫 번째 우주로 돌아갑니다", width / 2, height - 52);
  } else {
    text("다음 우주로 가는 방법 : " + u.hint, width / 2, height - 58);

    if (u.action !== "tinyDot") {
      noFill();
      stroke(255);
      strokeWeight(1);
      rect(width / 2 - 150, height - 40, 300, 10);
      noStroke();
      fill(255, 110, 170);
      rect(width / 2 - 150, height - 40, 300 * progress, 10);
    }
  }
}

// 점프 연출 : 색 막대 글리치 + 하얀 번쩍임
function drawJumpEffect() {
  noStroke();
  for (let i = 0; i < 25; i++) {
    fill(random(255), random(255), random(255), 160);
    rect(random(width), random(height), random(50, 300), random(4, 24));
  }

  // 40 -> 20 : 점점 하얘짐 / 20 -> 0 : 점점 걷힘
  let a;
  if (jumpTimer > 20) {
    a = map(jumpTimer, 40, 20, 0, 255);
  } else {
    a = map(jumpTimer, 20, 0, 255, 0);
  }
  fill(255, a);
  rect(0, 0, width, height);

  fill(40, 20, 80, a);
  textSize(44);
  text("JUMP!", width / 2, height / 2);
}

// ===== 입력 이벤트 =====

function mousePressed() {
  let u = universes[uni];
  if (jumpTimer === 0 && u.action === "tinyDot") {
    if (dist(mouseX, mouseY, dotX, dotY) < 12) {
      startJump();
    } else {
      missFrames = 30;
      missX = mouseX;
      missY = mouseY;
    }
  }
}

function keyPressed() {
  if (key === "r" || key === "R") {
    restartAll();
  } else if (jumpTimer === 0 && universes[uni].action === "mash") {
    pressCount++;
    pressIdle = 0;
  }
}