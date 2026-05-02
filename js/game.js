const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let GAME_WIDTH = 0;
let GAME_HEIGHT = 0;

const enemyTypes = ['rocket', 'satellite', 'asteroid', 'planet', 'ufo'];

const GameState = {
    START: 0,
    PLAYING: 1,
    GAME_OVER: 2
};

let currentState = GameState.START;
let lastTime = 0;

let player;
let enemies = [];
let bullets = [];

let score = 0;
let level = 1;
let lives = 3;
let energy = 100;

// Input handling
const input = { left: false, right: false, shoot: false };

window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
    if (e.code === 'Space') { input.shoot = true; e.preventDefault(); }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
    if (e.code === 'Space') input.shoot = false;
});

// Mobile Controls
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnShoot = document.getElementById('btn-shoot');

function preventDflt(e) { e.preventDefault(); }

btnLeft.addEventListener('touchstart', (e) => { preventDflt(e); input.left = true; });
btnLeft.addEventListener('touchend', (e) => { preventDflt(e); input.left = false; });
btnLeft.addEventListener('mousedown', () => input.left = true);
btnLeft.addEventListener('mouseup', () => input.left = false);
btnLeft.addEventListener('mouseleave', () => input.left = false);

btnRight.addEventListener('touchstart', (e) => { preventDflt(e); input.right = true; });
btnRight.addEventListener('touchend', (e) => { preventDflt(e); input.right = false; });
btnRight.addEventListener('mousedown', () => input.right = true);
btnRight.addEventListener('mouseup', () => input.right = false);
btnRight.addEventListener('mouseleave', () => input.right = false);

btnShoot.addEventListener('touchstart', (e) => { preventDflt(e); input.shoot = true; });
btnShoot.addEventListener('touchend', (e) => { preventDflt(e); input.shoot = false; });
btnShoot.addEventListener('mousedown', () => input.shoot = true);
btnShoot.addEventListener('mouseup', () => input.shoot = false);
btnShoot.addEventListener('mouseleave', () => input.shoot = false);


function resizeCanvas() {
    const container = document.getElementById('game-container');
    GAME_WIDTH = container.clientWidth;
    GAME_HEIGHT = container.clientHeight;
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;
    
    if (player && player.y > GAME_HEIGHT) {
        player.y = GAME_HEIGHT - 80;
    }
}
window.addEventListener('resize', resizeCanvas);


function initGame() {
    resizeCanvas();
    score = 0;
    level = 1;
    lives = 3;
    energy = 100;
    updateUI();
    spawnPlayer();
    startLevel();
}

function spawnPlayer() {
    player = new Player(GAME_WIDTH / 2 - 17.5, GAME_HEIGHT - 80);
}

function startLevel() {
    enemies = [];
    bullets = [];
    energy = 100;
    
    const typeIndex = (level - 1) % enemyTypes.length;
    const type = enemyTypes[typeIndex];
    const speedMult = 1 + (level * 0.2);
    const pattern = level % 2 === 0 ? 'zigzag' : 'row';

    // Calculate columns based on width, ensuring enemies fit screen
    const maxCols = Math.floor(GAME_WIDTH / 60); // 30px width + 30px padding
    const cols = Math.min(6, maxCols > 2 ? maxCols : 3);
    const rows = 4;
    
    const paddingX = 40;
    const paddingY = 40;
    const startX = (GAME_WIDTH - (cols * paddingX)) / 2;
    const startY = - (rows * paddingY) - 50;

    for(let r=0; r<rows; r++) {
        for(let c=0; c<cols; c++) {
            enemies.push(new Enemy(
                startX + c * paddingX,
                startY + r * paddingY,
                type,
                speedMult,
                pattern
            ));
        }
    }
    
    Assets.playLevelUp();
    updateUI();
}

function gameOver() {
    currentState = GameState.GAME_OVER;
    document.getElementById('final-score').innerText = `SCORE: ${score}`;
    document.getElementById('game-over-screen').classList.add('active');
}

function update(dt) {
    if (currentState !== GameState.PLAYING) return;

    // Energy drain
    energy -= dt * (5 + level); // Drain faster on higher levels
    if (energy <= 0) {
        loseLife();
    } else {
        document.getElementById('energy-bar').style.width = `${Math.max(0, energy)}%`;
    }

    player.update(dt, input, GAME_WIDTH);
    if (input.shoot) {
        const b = player.shoot();
        if (b) bullets.push(b);
    }

    enemies.forEach(enemy => {
        enemy.update(dt, GAME_WIDTH);
        
        // Enemy shoots
        const b = enemy.shoot();
        if (b) bullets.push(b);

        // Enemy collision with player
        if (enemy.checkCollision(player)) {
            Assets.playExplosion();
            loseLife();
        }

        // Off screen enemy wraps to top
        if (enemy.y > GAME_HEIGHT) {
            enemy.y = -enemy.height;
        }
    });

    bullets.forEach(bullet => {
        bullet.update(dt);
        if (bullet.y < -50 || bullet.y > GAME_HEIGHT + 50) {
            bullet.markedForDeletion = true;
        }

        if (bullet.isPlayer) {
            enemies.forEach(enemy => {
                if (!enemy.markedForDeletion && bullet.checkCollision(enemy)) {
                    enemy.markedForDeletion = true;
                    bullet.markedForDeletion = true;
                    Assets.playExplosion();
                    score += 10 * level;
                    updateUI();
                }
            });
        } else {
            if (!player.markedForDeletion && bullet.checkCollision(player)) {
                bullet.markedForDeletion = true;
                Assets.playExplosion();
                loseLife();
            }
        }
    });

    // Cleanup
    enemies = enemies.filter(e => !e.markedForDeletion);
    bullets = bullets.filter(b => !b.markedForDeletion);

    // Level complete
    if (enemies.length === 0) {
        level++;
        startLevel();
    }
}

function loseLife() {
    lives--;
    updateUI();
    if (lives <= 0) {
        gameOver();
    } else {
        energy = 100;
        spawnPlayer();
        bullets = [];
        enemies.forEach(e => e.y -= 150); // Push back enemies
    }
}

function updateUI() {
    document.getElementById('score').innerText = `SCORE: ${score}`;
    document.getElementById('level').innerText = `LEVEL: ${level}`;
    document.getElementById('lives').innerText = `VIDAS: ${lives}`;
    document.getElementById('energy-bar').style.width = `${Math.max(0, energy)}%`;
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (currentState === GameState.PLAYING) {
        player.draw(ctx);
        enemies.forEach(e => e.draw(ctx));
        bullets.forEach(b => b.draw(ctx));
    }
}

function loop(timestamp) {
    let dt = (timestamp - lastTime) / 1000;
    if (dt > 0.1) dt = 0.1; // Cap delta time
    lastTime = timestamp;

    update(dt);
    draw();

    requestAnimationFrame(loop);
}

// UI Listeners
document.getElementById('start-btn').addEventListener('click', () => {
    document.getElementById('start-screen').classList.remove('active');
    currentState = GameState.PLAYING;
    initGame();
    // Initialize audio context on first user interaction
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
});

document.getElementById('restart-btn').addEventListener('click', () => {
    document.getElementById('game-over-screen').classList.remove('active');
    currentState = GameState.PLAYING;
    initGame();
});

// Initial Setup
resizeCanvas();
requestAnimationFrame(loop);
