const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let player = { x: 175, y: 550, width: 50, height: 20, color: "lime", hp: 100 };
let bullets = [];
let enemies = [];
let bombs = [];
let healthPacks = [];
let boss = null;
let bossHP = 200;
let bossBullets = [];
let explosions = [];

let gameOver = false;
let score = 0;
let kills = 0;
let enemySpeed = 2;
let currentWeapon = "shotgun";

// Controls
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" && player.x > 0) player.x -= 20;
  if (e.key === "ArrowRight" && player.x + player.width < canvas.width) player.x += 20;
  if (e.key === " ") shoot();
  if (e.key === "w") toggleWeapon();
});

function toggleWeapon() {
  currentWeapon = currentWeapon === "rocket" ? "shotgun" : "rocket";
}

// Shoot
function shoot() {
  if (currentWeapon === "rocket") {
    bullets.push({ x: player.x + 20, y: player.y, width: 10, height: 20, speed: 5, damage: 10, color: "orange" });
  } else {
    [-10, 0, 10].forEach(offset => {
      bullets.push({ x: player.x + 20 + offset, y: player.y, width: 5, height: 10, speed: 5, damage: 2, color: "cyan" });
    });
  }
}

// Enemy spawn
function createEnemy() {
  const x = Math.random() * (canvas.width - 40);
  enemies.push({ x, y: 0, width: 40, height: 20, speed: enemySpeed });
}

// Bomb & HP
function createBomb() {
  const x = Math.random() * (canvas.width - 30);
  bombs.push({ x, y: 0, width: 30, height: 30, speed: 2 });
}
function createHealthPack() {
  const x = Math.random() * (canvas.width - 20);
  healthPacks.push({ x, y: 0, width: 20, height: 20, speed: 2 });
}

// Boss
function spawnBoss() {
  boss = { x: 100, y: 50, width: 200, height: 40, speed: 2, direction: 1 };
}

// Boss shoot
function bossShoot() {
  if (boss) {
    bossBullets.push({
      x: boss.x + boss.width / 2 - 5,
      y: boss.y + boss.height,
      width: 10,
      height: 20,
      speed: 4
    });
  }
}

// Update
function update() {
  if (gameOver) return;

  // Player bullets
  bullets.forEach((b, i) => {
    b.y -= b.speed;
    if (b.y < 0) bullets.splice(i, 1);
  });

  // Enemies
  enemies.forEach((e, i) => {
    e.y += e.speed;
    if (e.y > canvas.height) enemies.splice(i, 1);
    if (collision(e, player)) {
      player.hp -= 20;
      enemies.splice(i, 1);
      if (player.hp <= 0) endGame();
    }
  });

  // Bullet vs enemy
  bullets.forEach((b, bi) => {
    enemies.forEach((e, ei) => {
      if (collision(b, e)) {
        bullets.splice(bi, 1);
        enemies.splice(ei, 1);
        score += 10;
        kills++;
        if (kills === 15 && !boss) spawnBoss();
      }
    });
  });

  // Bullet vs boss
  if (boss) {
    bullets.forEach((b, bi) => {
      if (collision(b, boss)) {
        bullets.splice(bi, 1);
        bossHP -= b.damage;
        score += 5;
        if (bossHP <= 0) {
          boss = null;
          alert("🎉 Kamu menang! Skor: " + score);
          gameOver = true;
        }
      }
    });

    boss.x += boss.speed * boss.direction;
    if (boss.x <= 0 || boss.x + boss.width >= canvas.width) boss.direction *= -1;
  }

  // Boss bullets
  bossBullets.forEach((b, i) => {
    b.y += b.speed;
    if (b.y > canvas.height) bossBullets.splice(i, 1);
    if (collision(b, player)) {
      bossBullets.splice(i, 1);
      explosions.push({ x: player.x + 20, y: player.y, radius: 10, time: 10 });
      player.hp -= 15;
      if (player.hp <= 0) endGame();
    }
  });

  // Bomb
  bombs.forEach((b, i) => {
    b.y += b.speed;
    if (collision(b, player)) {
      bombs.splice(i, 1);
      enemies = [];
      score += 50;
    }
    if (b.y > canvas.height) bombs.splice(i, 1);
  });

  // Health pack
  healthPacks.forEach((h, i) => {
    h.y += h.speed;
    if (collision(h, player)) {
      healthPacks.splice(i, 1);
      player.hp = Math.min(player.hp + 20, 100);
    }
    if (h.y > canvas.height) healthPacks.splice(i, 1);
  });

  // Update explosions
  explosions.forEach((e, i) => {
    e.time--;
    e.radius += 1.5;
    if (e.time <= 0) explosions.splice(i, 1);
  });
}

// Collision
function collision(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
         a.y < b.y + b.height && a.y + a.height > b.y;
}

// End
function endGame() {
  gameOver = true;
  alert("Game Over! Skor: " + score);
}

// Draw
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Player
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // HP bar
  ctx.fillStyle = "white";
  ctx.fillRect(10, 10, 100, 10);
  ctx.fillStyle = "lime";
  ctx.fillRect(10, 10, player.hp, 10);
  ctx.strokeStyle = "black";
  ctx.strokeRect(10, 10, 100, 10);

  // Bullets
  bullets.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.width, b.height);
  });

  // Boss bullets
  bossBullets.forEach((b) => {
    ctx.fillStyle = "magenta";
    ctx.fillRect(b.x, b.y, b.width, b.height);
  });

  // Enemies
  ctx.fillStyle = "red";
  enemies.forEach((e) => {
    ctx.fillRect(e.x, e.y, e.width, e.height);
  });

  // Bombs
  ctx.fillStyle = "blue";
  bombs.forEach((b) => {
    ctx.fillRect(b.x, b.y, b.width, b.height);
  });

  // Health packs
  ctx.fillStyle = "green";
  healthPacks.forEach((h) => {
    ctx.fillRect(h.x, h.y, h.width, h.height);
  });

  // Boss
  if (boss) {
    ctx.fillStyle = "purple";
    ctx.fillRect(boss.x, boss.y, boss.width, boss.height);

    ctx.fillStyle = "white";
    ctx.fillRect(50, 30, 300, 20);
    ctx.fillStyle = "red";
    ctx.fillRect(50, 30, (bossHP / 200) * 300, 20);
    ctx.strokeStyle = "black";
    ctx.strokeRect(50, 30, 300, 20);
  }

  // Explosions
  explosions.forEach(e => {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,0,0,0.5)";
    ctx.fill();
  });

  // Info
  ctx.fillStyle = "white";
  ctx.font = "16px Arial";
  ctx.fillText("Score: " + score, 10, canvas.height - 10);
  ctx.fillText("Senjata: " + currentWeapon, 280, canvas.height - 10);
}

// Loop
function gameLoop() {
  update();
  draw();
  if (!gameOver) requestAnimationFrame(gameLoop);
}

// Intervals
setInterval(() => {
  if (!gameOver && !boss) {
    createEnemy();
    enemySpeed += 0.05;
  }
}, 1300);

setInterval(() => {
  if (!gameOver) createBomb();
}, 8000);

setInterval(() => {
  if (!gameOver) createHealthPack();
}, 9000);

setInterval(() => {
  if (!gameOver && boss) bossShoot();
}, 2000);

// Start
gameLoop();
