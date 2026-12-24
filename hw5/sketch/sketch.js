// Assignment 5: Visualization
// 한강은 언제 얼었을까? — 첫 결빙일 120년 (1906~2025 겨울)
// 자료: 기상청 한강 결빙 관측 (한강대교 상류 관측 지점, 1906~)
//
// 조작
//  - 막대에 마우스를 올리면 그 겨울의 상세 정보
//  - 위쪽 버튼으로 '해마다' / '10년 단위 평균' 전환
//  - R 키: 막대가 자라나는 애니메이션 다시 보기

// ---------- Bar 클래스: 한 겨울(또는 10년 묶음)을 나타내는 막대 ----------
class Bar {
  constructor(_info, _x, _w) {
    // _info: 객체 리터럴 (상태, 값, 툴팁 문장, 라벨 ...)
    this.status = _info.status; // "frozen"(결빙) / "none"(무결빙) / "missing"(결측)
    this.day = _info.day; // 12월 1일부터 첫 결빙까지 걸린 날수
    this.title = _info.title; // 툴팁 제목
    this.lines = _info.lines; // 툴팁에 넣을 문장들 (배열)
    this.label = _info.label; // x축 라벨 ("" 이면 표시 안 함)
    this.marker = _info.marker; // 무결빙 표시 ("" 이면 없음)

    this.x = _x;
    this.w = _w;
    this.h = 0; // 현재 높이 (0에서 시작해서 목표 높이까지 자란다)
  }

  // 목표 높이를 map()으로 구하고, 매 프레임 조금씩 다가간다 (애니메이션)
  update(axisMax, chartH) {
    let target = 0;
    if (this.status === "frozen") {
      target = map(this.day, 0, axisMax, 0, chartH);
    }
    this.h = this.h + (target - this.h) * 0.1;
  }

  display(chartTop, chartBottom, markerY, hovered, normalDay) {
    let chartH = chartBottom - chartTop;
    noStroke();

    // 마우스가 올라간 열은 옅게 강조 (무결빙·결측 해도 눈에 띄도록)
    if (hovered) {
      fill(255, 236, 214);
      rect(this.x, chartTop, this.w, chartH);
    }

    if (this.status === "missing") {
      // 관측 기록이 없는 해: 연한 회색 띠
      if (!hovered) {
        fill(240);
        rect(this.x, chartTop, this.w, chartH);
      }
    } else {
      // 평년보다 일찍 얼면 진한 파랑, 늦게 얼면 연한 파랑
      if (hovered) {
        fill(255, 140, 0);
      } else if (this.day > normalDay) {
        fill(160, 190, 225);
      } else {
        fill(60, 100, 170);
      }
      rect(this.x, chartBottom - this.h, this.w, this.h);
    }

    // 무결빙 표시 (막대 위쪽 줄)
    if (this.marker !== "") {
      fill(200, 50, 50);
      textAlign(CENTER, CENTER);
      textSize(12);
      text(this.marker, this.x + this.w / 2, markerY);
    }

    // x축 라벨
    if (this.label !== "") {
      if (hovered) {
        fill(0);
      } else {
        fill(110);
      }
      textAlign(CENTER, TOP);
      textSize(11);
      text(this.label, this.x + this.w / 2, chartBottom + 8);
    }
  }

  // 막대가 가늘어서, 좌우로 조금 넓게 검사
  isOver(top, bottom) {
    return (
      mouseX > this.x - this.w * 0.12 &&
      mouseX < this.x + this.w * 1.12 &&
      mouseY > top &&
      mouseY < bottom
    );
  }

  reset() {
    this.h = 0;
  }
}

// ---------- 메인 프로그램 ----------

let data; // 불러온 JSON 전체
let records; // data.records (겨울별 객체의 배열)
let yearBars = []; // 해마다 보기용 Bar 배열
let decadeBars = []; // 10년 단위 보기용 Bar 배열
let bars; // 지금 화면에 쓰는 배열

let showYearly = true; // true: 해마다, false: 10년 단위

// 차트 영역 (픽셀)
let chartLeft = 80;
let chartRight = 870;
let chartTop = 180;
let chartBottom = 470;
let markerY = 166; // 무결빙(×) 표시를 그리는 줄

let axisMax = 80; // y축 최댓값 (12월 1일 + 80일)
let normalDay = 40; // 평년 첫 결빙일 1월 10일 = 12월 1일로부터 40일째

let hoverIndex = -1;
let missingFirst = -1; // 결측 구간의 처음/끝 번호
let missingLast = -1;

// 화면에 보여줄 요약 문장
let yearlyInsight = "";
let decadeInsight = "";

// 버튼 (객체 리터럴)
let btn1 = { x: 80, y: 86, w: 170, h: 32 };
let btn2 = { x: 256, y: 86, w: 140, h: 32 };

function preload() {
  data = loadJSON("river.json");
}

function setup() {
  createCanvas(900, 560);
  records = data.records;

  makeYearBars();
  makeDecadeBars();
  makeInsights();

  bars = yearBars;
}

function draw() {
  background(255);

  drawTitle();
  drawButton(btn1, "해마다 (1906–2025)", showYearly);
  drawButton(btn2, "10년 단위 평균", !showYearly);
  drawInsight();
  drawAxis();

  // 1) 마우스가 올라간 막대 찾기
  hoverIndex = -1;
  for (let i = 0; i < bars.length; i++) {
    if (bars[i].isOver(chartTop - 26, chartBottom)) {
      hoverIndex = i;
    }
  }

  // 2) 갱신하고 그리기
  for (let i = 0; i < bars.length; i++) {
    bars[i].update(axisMax, chartBottom - chartTop);
    bars[i].display(chartTop, chartBottom, markerY, i === hoverIndex, normalDay);
  }

  drawNormalLine();
  if (showYearly) {
    drawMissingLabel();
  }

  // 3) 툴팁은 맨 위에
  if (hoverIndex !== -1) {
    drawTooltip(bars[hoverIndex]);
  }

  drawLegend();
  drawFooter();
}

// ---------- 데이터 → Bar 만들기 ----------

function makeYearBars() {
  let slot = (chartRight - chartLeft) / records.length;

  for (let i = 0; i < records.length; i++) {
    let r = records[i];
    let info = { status: r.status, day: r.day, title: "", lines: [], label: "", marker: "" };
    info.title = r.winter + "–" + (r.winter + 1) + "년 겨울";

    if (r.status === "frozen") {
      info.lines.push("첫 결빙  " + r.date);
      info.lines.push(compareText(r.day));
    } else if (r.status === "none") {
      info.lines.push("한강이 얼지 않은 겨울");
      info.marker = "×";
    } else {
      info.lines.push("관측 기록 없음 (결측)");
      if (missingFirst === -1) {
        missingFirst = i;
      }
      missingLast = i;
    }

    yearBars[i] = new Bar(info, chartLeft + i * slot + slot * 0.1, slot * 0.8);
  }

  // 10년마다 x축 라벨
  for (let y = 1910; y <= 2020; y += 10) {
    yearBars[y - records[0].winter].label = y;
  }
}

function makeDecadeBars() {
  // 10년 단위로 묶기: 객체 배열 decades
  let decades = [];
  for (let r of records) {
    let d = int(r.winter / 10) * 10;
    let found = null;
    for (let g of decades) {
      if (g.decade === d) {
        found = g;
      }
    }
    if (found === null) {
      found = { decade: d, sum: 0, frozen: 0, none: 0 };
      decades.push(found);
    }
    if (r.status === "frozen") {
      found.sum += r.day;
      found.frozen++;
    } else if (r.status === "none") {
      found.none++;
    }
  }

  let slot = (chartRight - chartLeft) / decades.length;
  for (let i = 0; i < decades.length; i++) {
    let g = decades[i];
    let avg = g.sum / g.frozen;
    let info = { status: "frozen", day: avg, title: "", lines: [], label: "", marker: "" };
    info.title = g.decade + "년대";
    info.label = g.decade + "s";
    info.lines.push("평균 첫 결빙  " + dayToText(avg));
    info.lines.push(compareText(round(avg)));
    info.lines.push("무결빙 " + g.none + "회 (관측 " + (g.frozen + g.none) + "회)");
    if (g.none > 0) {
      info.marker = "×" + g.none;
    }
    decadeBars[i] = new Bar(info, chartLeft + i * slot + slot * 0.15, slot * 0.7);
  }
}

function makeInsights() {
  let observed = 0;
  let noneTotal = 0;
  let noneRecent = 0;
  let earlySum = 0;
  let earlyN = 0;
  let lateSum = 0;
  let lateN = 0;

  for (let r of records) {
    if (r.status !== "missing") {
      observed++;
    }
    if (r.status === "none") {
      noneTotal++;
      if (r.winter >= 2006) {
        noneRecent++;
      }
    }
    if (r.status === "frozen") {
      if (r.winter < 1950) {
        earlySum += r.day;
        earlyN++;
      }
      if (r.winter >= 1980) {
        lateSum += r.day;
        lateN++;
      }
    }
  }

  yearlyInsight =
    "관측된 " + observed + "개 겨울 중 " + noneTotal +
    "번은 한강이 얼지 않았어요 (그중 " + noneRecent + "번이 최근 20년 안)";
  decadeInsight =
    "첫 결빙 평균: " + dayToText(earlySum / earlyN) + " (1900~40년대) → " +
    dayToText(lateSum / lateN) + " (1980~2020년대)";
}

// ---------- 도우미 함수 ----------

// 12월 1일로부터 며칠째인지 → "1월 10일" 같은 글자
function dayToText(d) {
  d = round(d);
  if (d < 31) {
    return "12월 " + (d + 1) + "일";
  } else if (d < 62) {
    return "1월 " + (d - 30) + "일";
  } else {
    return "2월 " + (d - 61) + "일";
  }
}

// 평년(1월 10일)과 비교한 문장
function compareText(day) {
  let d = day - normalDay;
  if (d > 0) {
    return "평년보다 " + d + "일 늦음";
  } else if (d < 0) {
    return "평년보다 " + (0 - d) + "일 빠름";
  } else {
    return "평년과 같음";
  }
}

function resetBars() {
  for (let b of bars) {
    b.reset();
  }
}

// ---------- 입력 처리 ----------

function mousePressed() {
  if (overButton(btn1) && !showYearly) {
    showYearly = true;
    bars = yearBars;
    resetBars();
  }
  if (overButton(btn2) && showYearly) {
    showYearly = false;
    bars = decadeBars;
    resetBars();
  }
}

function keyPressed() {
  if (key === "r" || key === "R") {
    resetBars();
  }
}

// ---------- 그리기 함수들 ----------

function drawTitle() {
  noStroke();
  fill(30);
  textAlign(LEFT, TOP);
  textSize(22);
  text("한강은 언제 얼었을까? 첫 결빙일 120년 (1906–2025)", chartLeft, 18);
  fill(100);
  textSize(12);
  text("막대 길이 = 겨울이 시작되는 12월 1일부터 한강이 처음 얼 때까지 걸린 날수 (길수록 늦게 얼었다는 뜻)", chartLeft, 48);
  text("막대에 마우스를 올려 보세요  ·  버튼으로 보기 전환  ·  R 키: 애니메이션 다시 보기", chartLeft, 64);
}

function drawInsight() {
  noStroke();
  fill(40);
  textAlign(LEFT, CENTER);
  textSize(14);
  if (showYearly) {
    text(yearlyInsight, chartLeft, 140);
  } else {
    text(decadeInsight, chartLeft, 140);
  }
}

// 버튼: 평소 / 마우스 올림 / 선택됨 세 가지 모습
function drawButton(b, label, active) {
  stroke(60, 100, 170);
  strokeWeight(1);
  if (active) {
    fill(60, 100, 170);
  } else if (overButton(b)) {
    fill(225, 232, 245);
  } else {
    fill(255);
  }
  rect(b.x, b.y, b.w, b.h, 6);

  noStroke();
  if (active) {
    fill(255);
  } else {
    fill(60);
  }
  textAlign(CENTER, CENTER);
  textSize(14);
  text(label, b.x + b.w / 2, b.y + b.h / 2);
}

function overButton(b) {
  return mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h;
}

// y축: 12/1(바닥) · 1/1 · 2/1 눈금. 바닥이 곧 겨울의 시작(0일)이라 축을 자르지 않음
function drawAxis() {
  let tickLabels = ["12/1", "1/1", "2/1"];
  for (let i = 0; i < 3; i++) {
    let y = map(i * 31, 0, axisMax, chartBottom, chartTop);
    stroke(235);
    strokeWeight(1);
    line(chartLeft, y, chartRight, y);
    noStroke();
    fill(120);
    textAlign(RIGHT, CENTER);
    textSize(11);
    text(tickLabels[i], chartLeft - 8, y);
  }

  // 무결빙 줄 이름
  noStroke();
  fill(200, 50, 50);
  textAlign(RIGHT, CENTER);
  textSize(11);
  text("무결빙", chartLeft - 8, markerY);

  // 바닥선
  stroke(100);
  strokeWeight(1);
  line(chartLeft, chartBottom, chartRight, chartBottom);
}

// 평년(1월 10일) 기준선
function drawNormalLine() {
  let y = map(normalDay, 0, axisMax, chartBottom, chartTop);
  stroke(50);
  strokeWeight(1);
  line(chartLeft, y, chartRight, y);
  noStroke();
  fill(50);
  textAlign(RIGHT, CENTER);
  textSize(11);
  text("평년 1/10", chartLeft - 8, y);
}

function drawMissingLabel() {
  let x1 = bars[missingFirst].x;
  let x2 = bars[missingLast].x + bars[missingLast].w;
  noStroke();
  fill(140);
  textAlign(CENTER, TOP);
  textSize(11);
  text("관측 결측", (x1 + x2) / 2, chartTop + 8);
  textSize(10);
  text("1947–54", (x1 + x2) / 2, chartTop + 24);
}

function drawTooltip(b) {
  let bw = 230;
  let bh = 44 + 20 * b.lines.length;
  let tx = constrain(mouseX + 14, 0, width - bw);
  let ty = constrain(mouseY - bh - 10, 0, height - bh);

  stroke(180);
  strokeWeight(1);
  fill(255, 255, 255, 245);
  rect(tx, ty, bw, bh, 6);

  noStroke();
  textAlign(LEFT, TOP);
  fill(30);
  textSize(15);
  text(b.title, tx + 12, ty + 10);

  textSize(12);
  fill(60);
  for (let i = 0; i < b.lines.length; i++) {
    text(b.lines[i], tx + 12, ty + 38 + i * 20);
  }
}

function drawLegend() {
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(11);

  fill(60, 100, 170);
  rect(chartLeft, 500, 11, 11);
  fill(90);
  text("평년(1/10)보다 일찍 얾", chartLeft + 17, 506);

  fill(160, 190, 225);
  rect(275, 500, 11, 11);
  fill(90);
  text("평년보다 늦게 얾", 292, 506);

  fill(200, 50, 50);
  textSize(13);
  text("×", 450, 506);
  fill(90);
  textSize(11);
  text("무결빙 (한강이 얼지 않음)", 464, 506);

  fill(235);
  rect(650, 500, 11, 11);
  fill(90);
  text("관측 결측", 667, 506);
}

function drawFooter() {
  noStroke();
  fill(130);
  textAlign(LEFT, TOP);
  textSize(11);
  text("자료: 기상청 한강 결빙 관측 (한강대교 상류, 1906~)  |  연도는 겨울이 시작되는 해 (예: 1963 = 1963.12~1964.2)  |  2025년 겨울은 2026.1.3 결빙", chartLeft, 530);
}