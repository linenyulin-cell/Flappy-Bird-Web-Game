class Bird {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 35;
        this.height = 35;

        this.speedY = 0;
        this.gravity = 0.11;
        this.jumpPower = -3.3;

        this.speedX = 0;
    }

    update(canvas) {
        // 加上重力
        this.speedY += this.gravity;
        this.y += this.speedY;

        // 左右移動
        this.x += this.speedX;

        // 上方邊界
        if (this.y < 0) {
            this.y = 0;
            this.speedY = 0;
        }

        // 下方邊界，碰到地板會小回彈
        if (this.y + this.height > canvas.height) {
            this.y = canvas.height - this.height;
            this.speedY = -3;
        }

        // 左右邊界
        if (this.x < 0) {
            this.x = 0;
        }

        if (this.x + this.width > canvas.width) {
            this.x = canvas.width - this.width;
        }
    }

    draw(ctx) {
        // 小鳥身體
        ctx.fillStyle = "yellow";
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 眼睛
        ctx.fillStyle = "black";
        ctx.fillRect(this.x + 23, this.y + 8, 5, 5);

        // 嘴巴
        ctx.fillStyle = "orange";
        ctx.fillRect(this.x + 32, this.y + 16, 12, 6);
    }

    flyUp() {
        this.speedY = this.jumpPower;
    }

    moveLeft() {
        this.speedX = -3;
    }

    moveRight() {
        this.speedX = 3;
    }

    stopMove() {
        this.speedX = 0;
    }
}

class Obstacle {
    constructor(x, canvasHeight) {
        this.x = x;
        this.width = 50;
        this.gap = 140;
        this.speed = 1.5;
		 this.passed = false;

        this.topHeight = Math.floor(Math.random() * 180) + 50;
        this.bottomY = this.topHeight + this.gap;
        this.bottomHeight = canvasHeight - this.bottomY;
    }

    update() {
        // 障礙物往左移動
        this.x -= this.speed;
    }

    draw(ctx) {
        ctx.fillStyle = "green";

        // 上方水管
        ctx.fillRect(this.x, 0, this.width, this.topHeight);

        // 下方水管
        ctx.fillRect(this.x, this.bottomY, this.width, this.bottomHeight);
    }

    isOut() {
        return this.x + this.width < 0;
    }

    hitBird(bird) {
        // 簡單的矩形碰撞判斷
        let birdRight = bird.x + bird.width;
        let birdBottom = bird.y + bird.height;
        let obstacleRight = this.x + this.width;

        let hitTop =
            birdRight > this.x &&
            bird.x < obstacleRight &&
            bird.y < this.topHeight;

        let hitBottom =
            birdRight > this.x &&
            bird.x < obstacleRight &&
            birdBottom > this.bottomY;

        return hitTop || hitBottom;
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById("gameCanvas");
        this.ctx = this.canvas.getContext("2d");

        this.bird = new Bird(100, 200);
        this.obstacles = [];

        this.frame = 0;
        this.gameOver = false;
		this.score = 0;

        this.addKeyboardControl();
        this.gameLoop();
    }

    addKeyboardControl() {
        document.addEventListener("keydown", (event) => {
            if (event.code === "Space") {
                if (this.gameOver) {
                    this.restart();
                } else {
                    this.bird.flyUp();
                }
            }

            if (event.code === "ArrowLeft") {
                this.bird.moveLeft();
            }

            if (event.code === "ArrowRight") {
                this.bird.moveRight();
            }
        });

        document.addEventListener("keyup", (event) => {
            if (event.code === "ArrowLeft" || event.code === "ArrowRight") {
                this.bird.stopMove();
            }
        });
    }

    update() {
        if (this.gameOver) {
            return;
        }

        this.frame++;

        this.bird.update(this.canvas);

        // 每隔一段時間產生一組障礙物
        if (this.frame % 160 === 0) {
            this.obstacles.push(new Obstacle(this.canvas.width, this.canvas.height));
        }

        for (let i = 0; i < this.obstacles.length; i++) {
            this.obstacles[i].update();

            if (this.obstacles[i].hitBird(this.bird)) {
                this.gameOver = true;
            }
			if (
        !this.obstacles[i].passed &&
        this.bird.x > this.obstacles[i].x + this.obstacles[i].width
    ) {
        this.obstacles[i].passed = true;
        this.score += 100;
    }
        }

        // 把已經離開畫面的障礙物刪了
        this.obstacles = this.obstacles.filter(obstacle => !obstacle.isOut());
    }

    drawCloud(x, y) {
        this.ctx.fillStyle = "white";
        this.ctx.beginPath();
        this.ctx.arc(x, y, 20, 0, Math.PI * 2);
        this.ctx.arc(x + 25, y - 10, 25, 0, Math.PI * 2);
        this.ctx.arc(x + 55, y, 20, 0, Math.PI * 2);
        this.ctx.fill();
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 背景圖
        this.ctx.fillStyle = "skyblue";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 雲朵
        this.drawCloud(80, 80);
        this.drawCloud(300, 120);
        this.drawCloud(560, 70);

        // 地面
        this.ctx.fillStyle = "lightgreen";
        this.ctx.fillRect(0, this.canvas.height - 30, this.canvas.width, 30);

        // 障礙物
        for (let i = 0; i < this.obstacles.length; i++) {
            this.obstacles[i].draw(this.ctx);
        }

        this.bird.draw(this.ctx);
		this.ctx.fillStyle = "black";
		this.ctx.font = "30px Arial";
		this.ctx.fillText("Score: " + this.score, 20, 40);

        if (this.gameOver) {
            this.ctx.fillStyle = "red";
            this.ctx.font = "40px Arial";
            this.ctx.fillText("Game Over", 250, 220);

            this.ctx.fillStyle = "black";
            this.ctx.font = "20px Arial";
            this.ctx.fillText("按空白鍵重新開始", 275, 260);
        }
    }

    restart() {
        this.bird = new Bird(100, 200);
        this.obstacles = [];
        this.frame = 0;
        this.gameOver = false;
		this.score = 0;//重置分數
    }

    gameLoop() {
        this.update();
        this.draw();

        requestAnimationFrame(() => this.gameLoop());
    }
}

let game = new Game();