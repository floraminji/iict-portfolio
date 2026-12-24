



let lightOn = true;     // 방 불이 켜져 있는가
let overSwitch = false; // 마우스가 스위치 위에 있는가

// 남동생 위치 (침대 옆에 고정)
let brotherX = 300;

// 스위치 버튼 위치와 크기
let swX = 340;
let swY = 150;
let swW = 40;
let swH = 70;

function setup() {
  createCanvas(480, 400);
  textAlign(CENTER, CENTER);
  textFont('sans-serif');
}

function draw() {
  // 마우스가 스위치 위에 있는지 확인 (논리 연산자 AND)
  overSwitch = mouseX > swX && mouseX < swX + swW &&
               mouseY > swY && mouseY < swY + swH;

  // 불이 켜졌을 때 / 꺼졌을 때 밝기 배율
  let k;
  if (lightOn) {
    k = 1;
  } else {
    k = 0.3;
  }

  // ---------- 방 배경 ----------
  background(255 * k, 245 * k, 200 * k);
  noStroke();
  fill(210 * k, 170 * k, 120 * k);
  rect(0, 300, width, 100); // 바닥

  // ---------- 침대 ----------
  fill(140 * k, 90 * k, 60 * k);
  rect(30, 255, 240, 50);     // 침대 프레임
  fill(255 * k, 255 * k, 255 * k);
  rect(40, 235, 60, 25);      // 베개
  fill(120 * k, 160 * k, 230 * k);
  rect(100, 237, 165, 30);    // 이불

  // ---------- 누나 ----------
  fill(60 * k, 40 * k, 30 * k);
  ellipse(70, 225, 46, 38);   // 머리카락
  fill(255 * k, 220 * k, 190 * k);
  ellipse(75, 228, 38, 38);   // 얼굴

  stroke(0);
  strokeWeight(2);
  if (lightOn) {
    // 눈 뜨고 있음
    fill(0);
    ellipse(68, 226, 5, 5);
    ellipse(83, 226, 5, 5);
  } else {
    // 눈 감음
    line(64, 226, 72, 226);
    line(79, 226, 87, 226);
  }
  noStroke();

  // ---------- 스위치 버튼 ----------
  stroke(0);
  strokeWeight(2);
  if (overSwitch && lightOn) {
    fill(255, 230, 100);    // mouseover
    strokeWeight(4);
  } else {
    fill(235);              // normal
  }
  rect(swX, swY, swW, swH, 6);

  noStroke();
  if (lightOn) {
    fill(255, 120, 0);      // ON: 손잡이 위
    rect(swX + 8, swY + 8, 24, 26);
  } else {
    fill(90);               // OFF: 손잡이 아래
    rect(swX + 8, swY + 36, 24, 26);
  }

  // ---------- 남동생 (처음부터 침대 옆에 서 있음) ----------
  fill(255 * k, 220 * k, 190 * k);
  ellipse(brotherX, 220, 36, 36);          // 얼굴
  fill(70 * k, 170 * k, 90 * k);
  rect(brotherX - 15, 238, 30, 45);        // 몸
  fill(50 * k, 50 * k, 100 * k);
  rect(brotherX - 15, 283, 13, 22);        // 왼다리
  rect(brotherX + 2, 283, 13, 22);         // 오른다리
  fill(0);
  ellipse(brotherX - 6, 218, 4, 4);        // 눈
  ellipse(brotherX + 6, 218, 4, 4);
  if (lightOn == false) {
    stroke(255 * k, 220 * k, 190 * k);     // 스위치를 누르는 팔
    strokeWeight(6);
    line(brotherX + 12, 250, swX + 8, swY + 45);
    noStroke();
  }

  // ---------- 말풍선 ----------
  fill(255);
  stroke(0);
  strokeWeight(2);
  ellipse(150, 135, 210, 65);
  ellipse(105, 180, 14, 14);
  ellipse(92, 198, 8, 8);
  noStroke();
  fill(0);
  textSize(15);
  if (lightOn) {
    text("야야야 진짜진짜진짜 급해\n빨리와빨리와빨리와", 150, 135);
  } else {
    text("불꺼", 150, 135);
  }

  // ---------- 안내 문구 ----------
  fill(120);
  textSize(12);
  
  text("아무 키나 누르면 처음으로 돌아갑니다", width / 2, 380);
}

// 스위치를 클릭하면 불이 꺼짐
function mousePressed() {
  if (overSwitch && lightOn) {
    lightOn = false;
  }
}

// 키보드를 누르면 화면과 global 변수를 모두 초기화
  function keyPressed() {
  if (key == 's') {
    saveCanvas('screenshot', 'png');
  } else {
    lightOn = true;
    overSwitch = false;
  }
}

