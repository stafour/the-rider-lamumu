// --- CANVAS VE OYUN AYARLARI ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 600;

// --- EKRAN ELEMENTLERİ ---
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const finalScoreElement = document.getElementById('finalScore');
const gameContainer = document.querySelector('.game-container'); // Oyun konteynerini seçiyoruz

// --- GÖRSELLER ---
const enemyImage = new Image();
enemyImage.src = 'dusman.png'; 

const playerImage = new Image();
playerImage.src = 'user.png';

// --- OYUN DEĞİŞKENLERİ ---
let score = 0;
let gameState = 'start'; // 'start', 'playing', 'gameOver'
const keys = {};

// --- OYUNCU (LAMUMU) ---
const player = {
    x: canvas.width / 2 - 47.5, // Yeni boyuta göre ortalandı
    y: canvas.height - 110,
    width: 95,
    height: 100,
    speed: 5,
    dx: 0,
    dy: 0,
};

// --- MERMİLER VE DÜŞMANLAR ---
let bullets = [];
const bulletSpeed = 7;
let enemies = [];
let baseEnemySpeed = 2; 
let enemySpawnInterval = 100; 
let enemySpawnTimer = enemySpawnInterval;

// --- ARKA PLAN ---
const stars = [];
let planets = [];
for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5,
        speed: Math.random() * 0.5 + 0.2
    });
}

function spawnPlanet() {
    if (Math.random() < 0.002) {
        planets.push({
            x: Math.random() * canvas.width,
            y: -100,
            radius: Math.random() * 40 + 20,
            color: `rgb(${Math.random()*100+100}, ${Math.random()*100+50}, ${Math.random()*100})`,
            speed: 0.5
        });
    }
}

// --- ÇİZİM FONKSİYONLARI ---
function drawPlayer() {
    ctx.drawImage(playerImage, player.x, player.y, player.width, player.height);
}

function drawBullets() {
    bullets.forEach(bullet => {
        ctx.fillStyle = '#ff0';
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.drawImage(enemyImage, enemy.x, enemy.y, enemy.width, enemy.height);
    });
}

function drawBackground() {
    ctx.fillStyle = 'white';
    stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
    planets.forEach(planet => {
        ctx.fillStyle = planet.color;
        ctx.beginPath();
        ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
        ctx.fill();
        planet.y += planet.speed;
    });
}

function drawSign() {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(canvas.width - 150, 50, 10, 100);
    ctx.fillRect(canvas.width - 220, 70, 150, 50);
    ctx.fillStyle = 'white';
    ctx.font = '20px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillText('To the Moon', canvas.width - 145, 100);
    ctx.textAlign = 'left';
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '24px "Courier New"';
    ctx.fillText(`Puan: ${score}`, 20, 40);
}

// --- GÜNCELLEME FONKSİYONLARI ---
function updatePlayerPosition() {
    player.x += player.dx;
    player.y += player.dy;
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
    if (player.y < 0) player.y = 0;
    if (player.y + player.height > canvas.height) player.y = canvas.height - player.height;
}

function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bulletSpeed;
        if (bullets[i].y < 0) bullets.splice(i, 1);
    }
}

function updateEnemies() {
    enemySpawnTimer--;
    if (enemySpawnTimer <= 0) {
        const enemySize = 60;
        enemies.push({
            x: Math.random() * (canvas.width - enemySize),
            y: -enemySize,
            width: enemySize,
            height: enemySize
        });
        let nextSpawnTime = enemySpawnInterval - (score / 5);
        enemySpawnTimer = Math.max(30, nextSpawnTime);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
        let currentEnemySpeed = baseEnemySpeed + (score / 100);
        enemies[i].y += currentEnemySpeed;
        if (enemies[i].y > canvas.height) {
            enemies.splice(i, 1);
        }
    }
}

function checkCollisions() {
    // Mermi - Düşman çarpışması
    for (let i = enemies.length - 1; i >= 0; i--) {
        for (let j = bullets.length - 1; j >= 0; j--) {
            const enemy = enemies[i];
            const bullet = bullets[j];
            if (bullet && enemy &&
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y) {
                enemies.splice(i, 1);
                bullets.splice(j, 1);
                score += 10;
                break;
            }
        }
    }

    // Düşman - Oyuncu çarpışması
    for (const enemy of enemies) {
        if (player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y) {
            
            gameState = 'gameOver';
            finalScoreElement.textContent = score;
            gameOverScreen.classList.remove('hidden');
        }
    }
}

// --- KONTROLLER ---
function movePlayer() {
    player.dx = 0;
    player.dy = 0;
    if (keys['w'] || keys['W']) player.dy = -player.speed;
    if (keys['s'] || keys['S']) player.dy = player.speed;
    if (keys['a'] || keys['A']) player.dx = -player.speed;
    if (keys['d'] || keys['D']) player.dx = player.speed;
}

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (gameState === 'playing' && e.key === ' ') {
        e.preventDefault();
        bullets.push({
            x: player.x + player.width / 2 - 2.5,
            y: player.y,
            width: 5,
            height: 10
        });
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// --- OYUN YÖNETİMİ ---
function resetGame() {
    score = 0;
    player.x = canvas.width / 2 - 47.5;
    player.y = canvas.height - 110;
    bullets = [];
    enemies = [];
    planets = [];
    enemySpawnTimer = enemySpawnInterval;
}

// Start butonu artık oyun konteynerini görünür yapıyor
startButton.addEventListener('click', () => {
    startScreen.style.display = 'none'; // Başlangıç ekranını gizle
    gameContainer.style.visibility = 'visible'; // Oyun konteynerini göster
    gameState = 'playing';
});

restartButton.addEventListener('click', () => {
    resetGame();
    gameOverScreen.classList.add('hidden');
    gameState = 'playing';
});

// --- ANA OYUN DÖNGÜSÜ ---
function gameLoop() {
    // Oyun "playing" durumunda değilse bir şey çizme
    if(gameState !== 'playing' && gameState !== 'gameOver') {
        requestAnimationFrame(gameLoop);
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    drawSign();

    if (gameState === 'playing') {
        movePlayer();
        updatePlayerPosition();
        updateBullets();
        updateEnemies();
        spawnPlanet();
        checkCollisions();

        drawPlayer();
        drawBullets();
        drawEnemies();
        drawScore();
    } else if (gameState === 'gameOver') {
        // Oyun bittiğinde de objeleri çizmeye devam et ki ekran donmasın
        drawPlayer();
        drawBullets();
        drawEnemies();
        drawScore();
    }

    requestAnimationFrame(gameLoop);
}

let imagesToLoad = 2;
function onImageLoad() {
    imagesToLoad--;
    if (imagesToLoad === 0) {
        // Görseller yüklendiğinde ana döngüyü başlatıyoruz
        gameLoop();
    }
}

playerImage.onload = onImageLoad;
enemyImage.onload = onImageLoad;

playerImage.onerror = () => {
    console.error("Oyuncu görseli ('user.png') yüklenemedi.");
    onImageLoad();
};
enemyImage.onerror = () => {
    console.error("Düşman görseli ('dusman.png') yüklenemedi.");
    onImageLoad();
};
