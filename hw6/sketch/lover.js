class Lover {
  constructor(_c, _phase) {
    this.c = _c;            // 몸 색
    this.size = 60;         // 몸 크기
    this.homeX = 0;         // 기준 위치
    this.homeY = 0;
    this.x = 0;             // 현재 위치
    this.y = 0;
    this.vy = 0;            // 세로 속도 (중력 우주에서 사용)
    this.angle = _phase;    // 흔들림용 각도 (두 연인의 시작 위상이 다름)

    // 꼬리: 최근 위치 25개를 저장
    this.trailX = [];
    this.trailY = [];
    for (let i = 0; i < 25; i++) {
      this.trailX[i] = 0;
      this.trailY[i] = 0;
    }
  }

  // 새 우주에 들어올 때 위치와 꼬리를 초기화
  reset(_x, _y) {
    this.homeX = _x;
    this.homeY = _y;
    this.x = _x;
    this.y = _y;
    this.vy = 0;
    for (let i = 0; i < this.trailX.length; i++) {
      this.trailX[i] = _x;
      this.trailY[i] = _y;
    }
  }

  // 우주의 규칙(rule)에 따라 움직인다.
  // prog : 0~1 (repel 우주에서 '붙잡고 있는 정도')
  move(rule, prog) {
    this.angle += 0.03;

    switch (rule) {
      case "float": // 평범한 우주 : 둥둥 떠다닌다
        this.x = this.homeX + sin(this.angle) * 15;
        this.y = this.homeY + sin(this.angle * 1.5) * 25;
        break;

      case "gravity": // 중력 우주 : 떨어지고 튀어 오른다 (Class 4~5)
        this.vy = this.vy + 0.35;
        this.y = this.y + this.vy;
        this.x = this.homeX + sin(this.angle) * 30;
        if (this.y > height - 110 - this.size / 2) {
          this.y = height - 110 - this.size / 2;
          this.vy = this.vy * -0.9;
          if (this.vy > -1) {
            this.vy = -random(9, 13); // 멈추려 하면 다시 차올라 튀어 오름
          }
        }
        break;

      case "rock": // 돌 우주 : 꼼짝도 하지 않는다
        this.x = this.homeX;
        this.y = this.homeY;
        break;

      case "glitch": // 글리치 우주 : 계속 어긋나고 떨린다
        this.x = this.homeX + random(-12, 12);
        this.y = this.homeY + random(-12, 12);
        break;

      case "repel": { // 척력 우주 : 서로 밀어낸다. 꾹 붙잡을수록 다가온다
        let shake = (1 - prog) * 4;
        let target = width / 2 - 40;
        if (this.homeX > width / 2) {
          target = width / 2 + 40;
        }
        this.x = map(prog, 0, 1, this.homeX, target) + random(-shake, shake);
        this.y = this.homeY + random(-shake, shake);
        break;
      }

      case "orbit": { // 마지막 우주 : 서로의 주위를 돈다
        let r = 75 + sin(this.angle * 2) * 15;
        this.x = width / 2 + cos(this.angle) * r;
        this.y = 230 + sin(this.angle) * r;
        break;
      }
    }

    // 꼬리 갱신 (Class 7 Trail과 같은 방식)
    for (let i = 0; i < this.trailX.length - 1; i++) {
      this.trailX[i] = this.trailX[i + 1];
      this.trailY[i] = this.trailY[i + 1];
    }
    this.trailX[this.trailX.length - 1] = this.x;
    this.trailY[this.trailY.length - 1] = this.y;
  }

  display(rule) {
    // 꼬리 : 끝으로 갈수록 작고 투명하게
    noStroke();
    for (let i = 0; i < this.trailX.length; i++) {
      let tailSize = (this.size * i) / this.trailX.length;
      fill(red(this.c), green(this.c), blue(this.c), i * 4);
      ellipse(this.trailX[i], this.trailY[i], tailSize, tailSize);
    }

    // 몸
    let bodySize = this.size;
    if (rule === "glitch") {
      bodySize = this.size + random(-10, 10);
    }
    fill(this.c);
    stroke(255);
    strokeWeight(2);
    if (rule === "rock") {
      rect(this.x - bodySize / 2, this.y - bodySize / 2, bodySize, bodySize, 14);
    } else {
      ellipse(this.x, this.y, bodySize, bodySize);
    }

    // 눈 (영화 속 돌의 googly eyes) : 눈동자가 마우스를 따라간다
    let ex = this.size * 0.2;
    let ey = this.size * 0.08;
    let lookX = constrain((mouseX - this.x) * 0.03, -3, 3);
    let lookY = constrain((mouseY - this.y) * 0.03, -3, 3);
    noStroke();
    fill(255);
    ellipse(this.x - ex, this.y - ey, 14, 14);
    ellipse(this.x + ex, this.y - ey, 14, 14);
    fill(0);
    ellipse(this.x - ex + lookX, this.y - ey + lookY, 6, 6);
    ellipse(this.x + ex + lookX, this.y - ey + lookY, 6, 6);
  }
}