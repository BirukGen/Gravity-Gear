
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const splash = document.getElementById("splash");
const menu = document.getElementById("menu");
const levels = document.getElementById("levels");
const skins = document.getElementById("skins");
const settings = document.getElementById("settings");
const hud = document.getElementById("hud");
const pauseMenu = document.getElementById("pauseMenu");
const gameOverScreen = document.getElementById("gameOver");

const playBtn = document.getElementById("playBtn");
const levelBtn = document.getElementById("levelBtn");
const skinsBtn = document.getElementById("skinsBtn");
const settingsBtn = document.getElementById("settingsBtn");
const backBtns = document.querySelectorAll(".backBtn");
const retryBtn = document.getElementById("retryBtn");
const menuBtn = document.getElementById("menuBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const quitBtn = document.getElementById("quitBtn");
const touchFlip = document.getElementById("touchFlip");

const distanceText = document.getElementById("distanceText");
const bestScoreText = document.getElementById("bestScoreText");
const finalScore = document.getElementById("finalScore");
const progressBar = document.getElementById("progressBar");

const musicVol = document.getElementById("musicVol");
const sfxVol = document.getElementById("sfxVol");

const skinButtons = document.querySelectorAll(".skin-card");
const levelCards = document.querySelectorAll(".level-card");

let W = canvas.width = window.innerWidth;
let H = canvas.height = window.innerHeight;

window.addEventListener("resize", () => {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
});

const save = JSON.parse(localStorage.getItem("axumShiftSave")) || {
  best: 0,
  skin: "gold",
  unlocked: 1
};

bestScoreText.textContent = Math.floor(save.best);

let selectedSkin = save.skin;
let currentLevel = 1;

let running = false;
let paused = false;
let dead = false;

let gravity = 1;
let speed = 7;
let distance = 0;
let checkpoint = 0;

const colors = {
  gold: "#ffd98a",
  cyan: "#65dfff",
  ruby: "#ff627e"
};

const player = {
  x: 150,
  y: 0,
  size: 28,
  vy: 0,
  rot: 0,
  trail: []
};

function resetPlayer() {
  player.y = H - 120;
  player.vy = 0;
  player.rot = 0;
  player.trail = [];
}

resetPlayer();

let obstacles = [];
let particles = [];

function spawnObstacle() {
  const top = Math.random() > 0.5;
  const height = 60 + Math.random() * 80;

  obstacles.push({
    x: W + 50,
    y: top ? 0 : H - height,
    w: 55,
    h: height,
    passed: false
  });
}

function makeParticles(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      life: 30 + Math.random() * 20,
      color
    });
  }
}

function flip() {
  if (!running || paused || dead) return;
  gravity *= -1;
  player.vy = -12 * gravity;
  player.rot += Math.PI;
  makeParticles(player.x, player.y, colors[selectedSkin], 8);
}

window.addEventListener("keydown", e => {
  if (e.code === "Space") flip();
  if (e.code === "Escape" && running && !dead) togglePause();
  if (e.code === "Enter" && dead) startRun();
});

touchFlip.addEventListener("touchstart", e => {
  e.preventDefault();
  flip();
}, { passive: false });

touchFlip.addEventListener("click", flip);

function collide(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.size > b.x &&
    a.y < b.y + b.h &&
    a.y + a.size > b.y
  );
}

function saveGame() {
  localStorage.setItem("axumShiftSave", JSON.stringify(save));
}

function unlockLevel(level) {
  if (level > save.unlocked) {
    save.unlocked = level;
    saveGame();
  }
}

function startRun(level = currentLevel) {
  currentLevel = level;
  running = true;
  paused = false;
  dead = false;
  gravity = 1;
  speed = 7 + (level - 1) * 0.6;
  distance = 0;
  checkpoint = 0;
  obstacles = [];
  particles = [];
  resetPlayer();

  hideAll();
  hud.classList.remove("hidden");
  touchFlip.classList.remove("hidden");
}

function endRun() {
  dead = true;
  running = false;
  hud.classList.add("hidden");
  touchFlip.classList.add("hidden");

  finalScore.textContent = Math.floor(distance);

  if (distance > save.best) {
    save.best = distance;
    bestScoreText.textContent = Math.floor(save.best);
    saveGame();
  }

  gameOverScreen.classList.remove("hidden");
}

function togglePause() {
  paused = !paused;
  pauseMenu.classList.toggle("hidden", !paused);
}

function hideAll() {
  [menu, levels, skins, settings, pauseMenu, gameOverScreen].forEach(el => {
    el.classList.add("hidden");
  });
}

function showMenu() {
  running = false;
  paused = false;
  dead = false;
  hud.classList.add("hidden");
  touchFlip.classList.add("hidden");
  hideAll();
  menu.classList.remove("hidden");
}

playBtn.onclick = () => startRun(1);
levelBtn.onclick = () => {
  hideAll();
  levels.classList.remove("hidden");
};
skinsBtn.onclick = () => {
  hideAll();
  skins.classList.remove("hidden");
};
settingsBtn.onclick = () => {
  hideAll();
  settings.classList.remove("hidden");
};

backBtns.forEach(btn => btn.onclick = showMenu);
retryBtn.onclick = () => startRun(currentLevel);
menuBtn.onclick = showMenu;
pauseBtn.onclick = togglePause;
resumeBtn.onclick = togglePause;
quitBtn.onclick = showMenu;

skinButtons.forEach(btn => {
  btn.onclick = () => {
    skinButtons.forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    selectedSkin = btn.dataset.skin;
    save.skin = selectedSkin;
    saveGame();
  };
});

levelCards.forEach(card => {
  const lvl = Number(card.dataset.level);
  if (lvl <= save.unlocked) card.classList.remove("locked");

  card.onclick = () => {
    if (lvl <= save.unlocked) startRun(lvl);
  };
});

function update() {
  if (!running || paused || dead) return;

  distance += speed * 0.1;
  distanceText.textContent = Math.floor(distance);
  progressBar.style.width = `${Math.min((distance % 1000) / 10, 100)}%`;

  if (Math.random() < 0.02) spawnObstacle();

  player.vy += 0.75 * gravity;
  player.y += player.vy;

  if (player.y < 0) {
    player.y = 0;
    player.vy = 0;
  }

  if (player.y > H - player.size) {
    player.y = H - player.size;
    player.vy = 0;
  }

  player.trail.push({
    x: player.x + player.size / 2,
    y: player.y + player.size / 2,
    life: 18
  });

  if (player.trail.length > 25) player.trail.shift();

  obstacles.forEach(o => {
    o.x -= speed;

    if (!o.passed && o.x + o.w < player.x) {
      o.passed = true;
      checkpoint++;

      if (checkpoint % 10 === 0) {
        speed += 0.5;
        unlockLevel(Math.min(3, currentLevel + 1));
        makeParticles(player.x, player.y, "#ffffff", 20);
      }
    }

    if (collide(player, o)) {
      makeParticles(player.x, player.y, "#ff4444", 30);
      endRun();
    }
  });

  obstacles = obstacles.filter(o => o.x + o.w > -100);

  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
  });

  particles = particles.filter(p => p.life > 0);
}

function drawBackground() {
  ctx.fillStyle = "#07090f";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(255,255,255,.04)";
  for (let x = 0; x < W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(216,181,106,.06)";
  ctx.fillRect(0, H - 40, W, 40);
  ctx.fillRect(0, 0, W, 40);
}

function drawPlayer() {
  const color = colors[selectedSkin];

  player.trail.forEach((t, i) => {
    ctx.globalAlpha = i / player.trail.length;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(player.x + player.size / 2, player.y + player.size / 2);
  ctx.rotate(player.rot);

  ctx.shadowColor = color;
  ctx.shadowBlur = 20;
  ctx.fillStyle = color;
  ctx.fillRect(-player.size / 2, -player.size / 2, player.size, player.size);

  ctx.restore();
}

function drawObstacles() {
  ctx.fillStyle = "#d8b56a";

  obstacles.forEach(o => {
    ctx.shadowColor = "#d8b56a";
    ctx.shadowBlur = 12;
    ctx.fillRect(o.x, o.y, o.w, o.h);
  });

  ctx.shadowBlur = 0;
}

function drawParticles() {
  particles.forEach(p => {
    ctx.globalAlpha = p.life / 50;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function loop() {
  update();
  drawBackground();
  drawObstacles();
  drawParticles();
  drawPlayer();
  requestAnimationFrame(loop);
}

setTimeout(() => {
  splash.classList.add("hidden");
  menu.classList.remove("hidden");
}, 2800);

loop();
