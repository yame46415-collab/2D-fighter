const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const health1 = document.getElementById("health1");
const health2 = document.getElementById("health2");
const timerText = document.getElementById("timer");
const overlay = document.getElementById("overlay");
const winnerText = document.getElementById("winner");

const GROUND = 370;
const GRAVITY = 0.8;

let player = makeFighter(120, "#38bdf8", 1);
let enemy = makeFighter(600, "#fb7185", -1);

let keys = {};
let time = 60;
let gameOver = false;

function makeFighter(x, color, facing) {
  return {
    x, y: GROUND, color, facing,
    w: 55, h: 110,
    vy: 0, health: 100,
    punch: 0, kick: 0,
    hurt: 0, walk: 0
  };
}

function playSound(type) {
  const audio = new AudioContext();
  const osc = audio.createOscillator();
  const gain = audio.createGain();

  osc.connect(gain);
  gain.connect(audio.destination);

  if (type === "punch") {
    osc.frequency.value = 180;
    gain.gain.value = .18;
  } else if (type === "kick") {
    osc.frequency.value = 110;
    gain.gain.value = .22;
  } else if (type === "jump") {
    osc.frequency.value = 420;
    gain.gain.value = .1;
  } else if (type === "win") {
    osc.frequency.value = 700;
    gain.gain.value = .2;
  }

  osc.start();
  osc.stop(audio.currentTime + .15);
}

function attack(attacker, defender, damage, range) {
  const distance = Math.abs(attacker.x - defender.x);

  if (distance < range) {
    defender.health -= damage;
    defender.hurt = 12;
    playSound(attacker === player ? "punch" : "kick");
  }
}

function moveFighter(f, direction) {
  f.x += direction * 6;
  f.x = Math.max(30, Math.min(canvas.width - f.w - 30, f.x));
  f.walk = 6;
}

function jump(f) {
  if (f.y >= GROUND) {
    f.vy = -16;
    playSound("jump");
  }
}

function punch(f, opponent) {
  if (f.punch === 0) {
    f.punch = 25;
    attack(f, opponent, 7, 100);
  }
}

function kick(f, opponent) {
  if (f.kick === 0) {
    f.kick = 35;
    attack(f, opponent, 12, 120);
  }
}

function updateFighter(f) {
  f.vy += GRAVITY;
  f.y += f.vy;

  if (f.y > GROUND) {
    f.y = GROUND;
    f.vy = 0;
  }

  if (f.punch > 0) f.punch--;
  if (f.kick > 0) f.kick--;
  if (f.hurt > 0) f.hurt--;
  if (f.walk > 0) f.walk--;
}

function enemyAI() {
  if (gameOver) return;

  const distance = player.x - enemy.x;

  if (Math.abs(distance) > 110) {
    if (distance > 0) moveFighter(enemy, 1);
    else moveFighter(enemy, -1);
  } else {
    if (Math.random() < .04) punch(enemy, player);
    if (Math.random() < .02) kick(enemy, player);
  }

  if (Math.random() < .01) jump(enemy);
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, "#1e3a8a");
  sky.addColorStop(1, "#0f172a");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 300, canvas.width, 150);

  ctx.fillStyle = "#334155";
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(40 + i * 100, 230, 60, 90);
  }

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, GROUND + 110, canvas.width, 50);
}

function drawFighter(f) {
  ctx.save();

  if (f.hurt > 0) {
    ctx.globalAlpha = .55;
  }

  ctx.fillStyle = f.color;
  ctx.fillRect(f.x, f.y, f.w, f.h);

  ctx.fillStyle = "#fcd9b8";
  ctx.fillRect(f.x + 12, f.y - 28, 32, 28);

  ctx.fillStyle = "#111827";
  ctx.fillRect(f.x + 20, f.y - 18, 6, 6);
  ctx.fillRect(f.x + 32, f.y - 18, 6, 6);

  if (f.punch > 0) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(f.x + f.w, f.y + 30, 45, 16);
  }

  if (f.kick > 0) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(f.x + f.w - 10, f.y + 65, 55, 18);
  }

  ctx.restore();
}

function draw() {
  drawBackground();
  drawFighter(player);
  drawFighter(enemy);
}

function checkWinner() {
  if (player.health <= 0) endGame("RED WINS!");
  else if (enemy.health <= 0) endGame("BLUE WINS!");
}

function endGame(message) {
  gameOver = true;
  winnerText.textContent = message;
  overlay.classList.remove("hidden");
  playSound("win");
}

function loop() {
  if (!gameOver) {
    updateFighter(player);
    updateFighter(enemy);
    enemyAI();

    if (time > 0) {
      time -= 1 / 60;
      timerText.textContent = Math.ceil(time);
    }

    if (time <= 0) {
      if (player.health > enemy.health) endGame("BLUE WINS!");
      else if (enemy.health > player.health) endGame("RED WINS!");
      else endGame("DRAW!");
    }

    health1.style.width = Math.max(player.health, 0) + "%";
    health2.style.width = Math.max(enemy.health, 0) + "%";

    checkWinner();
  }

  draw();
  requestAnimationFrame(loop);
}

document.getElementById("left").onclick = () => moveFighter(player, -1);
document.getElementById("right").onclick = () => moveFighter(player, 1);
document.getElementById("jump").onclick = () => jump(player);
document.getElementById("punch").onclick = () => punch(player, enemy);
document.getElementById("kick").onclick = () => kick(player, enemy);

document.getElementById("restart").onclick = () => {
  player = makeFighter(120, "#38bdf8", 1);
  enemy = makeFighter(600, "#fb7185", -1);
  time = 60;
  gameOver = false;
  overlay.classList.add("hidden");
};

loop();
