// Game configuration
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 800;
canvas.height = 500;

// Game state
const game = {
    currentLevel: 0,
    lives: 3,
    score: 0,
    isRunning: false,
    isPaused: false,
    keys: {},
    gravity: 0.5,
    friction: 0.8
};

// Player object
const player = {
    x: 50,
    y: 350,
    width: 30,
    height: 40,
    velocityX: 0,
    velocityY: 0,
    speed: 5,
    jumpPower: 12,
    isOnGround: false,
    color: '#FF0000'
};

// Level definitions
const levels = [
    {
        name: "Level 1 - Getting Started",
        platforms: [
            { x: 0, y: 450, width: 800, height: 50 }, // Ground
            { x: 200, y: 350, width: 150, height: 20 },
            { x: 400, y: 280, width: 120, height: 20 },
            { x: 600, y: 350, width: 100, height: 20 }
        ],
        enemies: [
            { x: 250, y: 320, width: 30, height: 30, direction: 1, speed: 1, range: 100, startX: 250 }
        ],
        obstacles: [
            { x: 500, y: 430, width: 40, height: 20, type: 'spike' }
        ],
        goal: { x: 700, y: 300, width: 40, height: 50 },
        playerStart: { x: 50, y: 350 }
    },
    {
        name: "Level 2 - Moving Up",
        platforms: [
            { x: 0, y: 450, width: 150, height: 50 },
            { x: 200, y: 400, width: 100, height: 20 },
            { x: 350, y: 330, width: 120, height: 20 },
            { x: 520, y: 260, width: 100, height: 20 },
            { x: 650, y: 350, width: 150, height: 20 }
        ],
        enemies: [
            { x: 220, y: 370, width: 30, height: 30, direction: 1, speed: 1.5, range: 80, startX: 220 },
            { x: 540, y: 230, width: 30, height: 30, direction: 1, speed: 1, range: 60, startX: 540 }
        ],
        obstacles: [
            { x: 300, y: 430, width: 100, height: 20, type: 'pit' },
            { x: 620, y: 330, width: 30, height: 20, type: 'spike' }
        ],
        goal: { x: 730, y: 300, width: 40, height: 50 },
        playerStart: { x: 50, y: 350 }
    },
    {
        name: "Level 3 - The Challenge",
        platforms: [
            { x: 0, y: 450, width: 100, height: 50 },
            { x: 150, y: 380, width: 80, height: 20 },
            { x: 280, y: 320, width: 80, height: 20 },
            { x: 400, y: 260, width: 80, height: 20 },
            { x: 520, y: 200, width: 80, height: 20 },
            { x: 640, y: 260, width: 80, height: 20 },
            { x: 700, y: 380, width: 100, height: 20 }
        ],
        enemies: [
            { x: 170, y: 350, width: 30, height: 30, direction: 1, speed: 2, range: 60, startX: 170 },
            { x: 300, y: 290, width: 30, height: 30, direction: 1, speed: 1.5, range: 60, startX: 300 },
            { x: 540, y: 170, width: 30, height: 30, direction: 1, speed: 1, range: 60, startX: 540 }
        ],
        obstacles: [
            { x: 100, y: 430, width: 50, height: 20, type: 'pit' },
            { x: 360, y: 240, width: 40, height: 20, type: 'spike' },
            { x: 600, y: 240, width: 40, height: 20, type: 'spike' }
        ],
        goal: { x: 740, y: 330, width: 40, height: 50 },
        playerStart: { x: 30, y: 350 }
    }
];

// Initialize game
function init() {
    game.isRunning = true;
    loadLevel(game.currentLevel);
    updateDisplay();
    gameLoop();
}

// Load level
function loadLevel(levelIndex) {
    if (levelIndex >= levels.length) {
        showVictory();
        return;
    }

    const level = levels[levelIndex];
    player.x = level.playerStart.x;
    player.y = level.playerStart.y;
    player.velocityX = 0;
    player.velocityY = 0;

    // Reset enemy positions
    level.enemies.forEach(enemy => {
        enemy.x = enemy.startX;
    });
}

// Update display
function updateDisplay() {
    document.getElementById('level-display').textContent = game.currentLevel + 1;
    document.getElementById('lives-display').textContent = game.lives;
    document.getElementById('score-display').textContent = game.score;
}

// Input handling
document.addEventListener('keydown', (e) => {
    game.keys[e.key] = true;

    // Jump
    if ((e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') && player.isOnGround) {
        player.velocityY = -player.jumpPower;
        player.isOnGround = false;
    }
});

document.addEventListener('keyup', (e) => {
    game.keys[e.key] = false;
});

// Update player
function updatePlayer() {
    // Horizontal movement
    if (game.keys['ArrowLeft'] || game.keys['a']) {
        player.velocityX = -player.speed;
    } else if (game.keys['ArrowRight'] || game.keys['d']) {
        player.velocityX = player.speed;
    } else {
        player.velocityX *= game.friction;
    }

    // Apply gravity
    player.velocityY += game.gravity;

    // Update position
    player.x += player.velocityX;
    player.y += player.velocityY;

    // Ground collision (bottom boundary)
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
        player.velocityY = 0;
        player.isOnGround = true;
    }

    // Side boundaries
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }

    // Check if player fell off
    if (player.y > canvas.height) {
        loseLife();
    }
}

// Check collision between two rectangles
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Handle platform collisions
function handlePlatformCollisions() {
    const level = levels[game.currentLevel];
    player.isOnGround = false;

    level.platforms.forEach(platform => {
        if (checkCollision(player, platform)) {
            // Calculate overlap on each side
            const overlapLeft = (player.x + player.width) - platform.x;
            const overlapRight = (platform.x + platform.width) - player.x;
            const overlapTop = (player.y + player.height) - platform.y;
            const overlapBottom = (platform.y + platform.height) - player.y;

            // Find minimum overlap
            const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

            // Resolve collision based on minimum overlap
            if (minOverlap === overlapTop && player.velocityY > 0) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.isOnGround = true;
            } else if (minOverlap === overlapBottom && player.velocityY < 0) {
                player.y = platform.y + platform.height;
                player.velocityY = 0;
            } else if (minOverlap === overlapLeft) {
                player.x = platform.x - player.width;
                player.velocityX = 0;
            } else if (minOverlap === overlapRight) {
                player.x = platform.x + platform.width;
                player.velocityX = 0;
            }
        }
    });
}

// Update enemies
function updateEnemies() {
    const level = levels[game.currentLevel];

    level.enemies.forEach(enemy => {
        // Move enemy
        enemy.x += enemy.direction * enemy.speed;

        // Check if enemy reached its range
        if (Math.abs(enemy.x - enemy.startX) > enemy.range) {
            enemy.direction *= -1;
        }

        // Check collision with player
        if (checkCollision(player, enemy)) {
            loseLife();
        }
    });
}

// Check obstacles
function checkObstacles() {
    const level = levels[game.currentLevel];

    level.obstacles.forEach(obstacle => {
        if (obstacle.type === 'spike' && checkCollision(player, obstacle)) {
            loseLife();
        }
    });
}

// Check goal
function checkGoal() {
    const level = levels[game.currentLevel];

    if (checkCollision(player, level.goal)) {
        completeLevel();
    }
}

// Complete level
function completeLevel() {
    game.isRunning = false;
    game.score += 100;
    updateDisplay();
    document.getElementById('level-complete').classList.remove('hidden');
}

// Lose life
function loseLife() {
    game.lives--;
    updateDisplay();

    if (game.lives <= 0) {
        gameOver();
    } else {
        loadLevel(game.currentLevel);
    }
}

// Game over
function gameOver() {
    game.isRunning = false;
    document.getElementById('game-over-text').textContent = 'Game Over!';
    document.getElementById('game-over').classList.remove('hidden');
}

// Show victory
function showVictory() {
    game.isRunning = false;
    document.getElementById('game-over-text').textContent = 'You Win!';
    document.getElementById('game-over').classList.remove('hidden');
}

// Draw player
function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Draw eyes
    ctx.fillStyle = 'white';
    ctx.fillRect(player.x + 8, player.y + 10, 6, 6);
    ctx.fillRect(player.x + 18, player.y + 10, 6, 6);

    // Draw pupils
    ctx.fillStyle = 'black';
    ctx.fillRect(player.x + 10, player.y + 12, 3, 3);
    ctx.fillRect(player.x + 20, player.y + 12, 3, 3);
}

// Draw platforms
function drawPlatforms() {
    const level = levels[game.currentLevel];

    level.platforms.forEach(platform => {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

        // Add texture
        ctx.fillStyle = '#654321';
        for (let i = 0; i < platform.width; i += 20) {
            ctx.fillRect(platform.x + i, platform.y, 2, platform.height);
        }
    });
}

// Draw enemies
function drawEnemies() {
    const level = levels[game.currentLevel];

    level.enemies.forEach(enemy => {
        ctx.fillStyle = '#FF6347';
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);

        // Draw angry eyes
        ctx.fillStyle = 'white';
        ctx.fillRect(enemy.x + 5, enemy.y + 8, 8, 8);
        ctx.fillRect(enemy.x + 17, enemy.y + 8, 8, 8);

        ctx.fillStyle = 'black';
        ctx.fillRect(enemy.x + 7, enemy.y + 10, 4, 4);
        ctx.fillRect(enemy.x + 19, enemy.y + 10, 4, 4);
    });
}

// Draw obstacles
function drawObstacles() {
    const level = levels[game.currentLevel];

    level.obstacles.forEach(obstacle => {
        if (obstacle.type === 'spike') {
            ctx.fillStyle = '#333';
            ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

            // Draw spikes
            ctx.fillStyle = '#555';
            const spikeCount = 4;
            const spikeWidth = obstacle.width / spikeCount;
            for (let i = 0; i < spikeCount; i++) {
                ctx.beginPath();
                ctx.moveTo(obstacle.x + i * spikeWidth, obstacle.y + obstacle.height);
                ctx.lineTo(obstacle.x + i * spikeWidth + spikeWidth / 2, obstacle.y);
                ctx.lineTo(obstacle.x + (i + 1) * spikeWidth, obstacle.y + obstacle.height);
                ctx.fill();
            }
        } else if (obstacle.type === 'pit') {
            ctx.fillStyle = '#000';
            ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        }
    });
}

// Draw goal
function drawGoal() {
    const level = levels[game.currentLevel];
    const goal = level.goal;

    // Draw flag pole
    ctx.fillStyle = '#666';
    ctx.fillRect(goal.x + 5, goal.y, 5, goal.height);

    // Draw flag
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.moveTo(goal.x + 10, goal.y);
    ctx.lineTo(goal.x + 35, goal.y + 10);
    ctx.lineTo(goal.x + 10, goal.y + 20);
    ctx.closePath();
    ctx.fill();

    // Animate flag
    const wave = Math.sin(Date.now() / 200) * 2;
    ctx.fillStyle = '#FFA500';
    ctx.fillRect(goal.x + 35 + wave, goal.y + 5, 3, 10);
}

// Draw background
function drawBackground() {
    // Sky
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    drawCloud(100, 50, 60);
    drawCloud(300, 80, 50);
    drawCloud(550, 60, 70);
}

function drawCloud(x, y, size) {
    ctx.beginPath();
    ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
    ctx.arc(x + size * 0.4, y, size * 0.4, 0, Math.PI * 2);
    ctx.arc(x + size * 0.7, y, size * 0.5, 0, Math.PI * 2);
    ctx.arc(x + size * 0.35, y - size * 0.3, size * 0.4, 0, Math.PI * 2);
    ctx.fill();
}

// Main game loop
function gameLoop() {
    if (!game.isRunning) return;

    // Update
    updatePlayer();
    handlePlatformCollisions();
    updateEnemies();
    checkObstacles();
    checkGoal();

    // Draw
    drawBackground();
    drawPlatforms();
    drawObstacles();
    drawEnemies();
    drawGoal();
    drawPlayer();

    requestAnimationFrame(gameLoop);
}

// Event listeners for buttons
document.getElementById('restart-btn').addEventListener('click', () => {
    document.getElementById('game-over').classList.add('hidden');
    game.currentLevel = 0;
    game.lives = 3;
    game.score = 0;
    game.isRunning = true;
    loadLevel(game.currentLevel);
    updateDisplay();
    gameLoop();
});

document.getElementById('next-level-btn').addEventListener('click', () => {
    document.getElementById('level-complete').classList.add('hidden');
    game.currentLevel++;
    game.isRunning = true;
    loadLevel(game.currentLevel);
    updateDisplay();
    gameLoop();
});

// Start game
init();
