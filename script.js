// عناصر من الـ DOM
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const bestScoreEl = document.getElementById('bestScore');
const startBtn = document.getElementById('startBtn');
const gameOverMessage = document.getElementById('gameOverMessage');
const finalScoreEl = document.getElementById('finalScore');

// حجم الكانفس
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// اللاعب
const player = {
    x: WIDTH / 2 - 25,
    y: HEIGHT - 60,
    width: 50,
    height: 20,
    speed: 6,
    dx: 0
};

// الأعداء (العقبات)
let obstacles = [];

// الحالة
let isRunning = false;
let isGameOver = false;
let score = 0;
let bestScore = 0;
let lastTime = 0;
let spawnTimer = 0;
let spawnInterval = 1000; // كل كم ملي ثانية ينزل عدو جديد

// حركة الكيبورد
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    a: false,
    d: false
};

document.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = false;
    }
});

// زر البداية / إعادة التشغيل
startBtn.addEventListener('click', () => {
    startGame();
});

// بداية اللعبة
function startGame() {
    // إعادة التهيئة
    player.x = WIDTH / 2 - player.width / 2;
    player.y = HEIGHT - 60;
    player.dx = 0;

    obstacles = [];
    score = 0;
    spawnTimer = 0;
    spawnInterval = 1000;
    isGameOver = false;
    isRunning = true;
    scoreEl.textContent = score;
    gameOverMessage.classList.add('hidden');

    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

// لوب اللعبة
function gameLoop(timestamp) {
    if (!isRunning) return;

    const delta = timestamp - lastTime;
    lastTime = timestamp;

    update(delta);
    draw();

    requestAnimationFrame(gameLoop);
}

// تحديث المنطق
function update(delta) {
    // تحديث حركة اللاعب
    player.dx = 0;
    if (keys.ArrowLeft || keys.a) {
        player.dx = -player.speed;
    }
    if (keys.ArrowRight || keys.d) {
        player.dx = player.speed;
    }

    player.x += player.dx;

    // منع الخروج عن حدود الشاشة
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > WIDTH) player.x = WIDTH - player.width;

    // سباون العقبات
    spawnTimer += delta;
    if (spawnTimer >= spawnInterval) {
        spawnObstacle();
        spawnTimer = 0;

        // مع الوقت نخلي العقبات تظهر أسرع
        if (spawnInterval > 350) {
            spawnInterval -= 20;
        }
    }

    // تحديث العقبات
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.y += o.speed;

        // لو نزلت تحت الشاشة نحذفها ونزيد السكور
        if (o.y > HEIGHT) {
            obstacles.splice(i, 1);
            score += 1;
            scoreEl.textContent = score;
        } else {
            // فحص الاصطدام
            if (isColliding(player, o)) {
                endGame();
                return;
            }
        }
    }
}

// رسم كل شيء
function draw() {
    // خلفية
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // رسم اللاعب
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // رسم العقبات
    ctx.fillStyle = '#ef4444';
    obstacles.forEach(o => {
        ctx.fillRect(o.x, o.y, o.width, o.height);
    });

    // رسم خطوط خفيفة كخلفية (ديكور بسيط)
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1;
    for (let i = 0; i < HEIGHT; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(WIDTH, i);
        ctx.stroke();
    }
}

// إنشاء عدو جديد
function spawnObstacle() {
    const minWidth = 40;
    const maxWidth = 120;
    const width = Math.random() * (maxWidth - minWidth) + minWidth;

    const x = Math.random() * (WIDTH - width);
    const y = -30;

    const minSpeed = 3;
    const maxSpeed = 7;
    const speed = Math.random() * (maxSpeed - minSpeed) + minSpeed;

    obstacles.push({
        x,
        y,
        width,
        height: 20,
        speed
    });
}

// فحص الاصطدام (مستطيل مع مستطيل)
function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// نهاية اللعبة
function endGame() {
    isRunning = false;
    isGameOver = true;
    finalScoreEl.textContent = score;

    if (score > bestScore) {
        bestScore = score;
        bestScoreEl.textContent = bestScore;
    }

    gameOverMessage.classList.remove('hidden');
}
