// js/cricket.js — Google Doodle-Style 2D Arcade Cricket Engine (Delta-Time Physics)

let rafId = null;
let lastTimestamp = 0;

function stopCricketLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
}

function startCricketMatch() {
  showPhase("phase-2");
  const userTeam = gameState.teams[0];
  const rivalBowlers = gameState.teams.slice(1).flatMap(t =>
    t.roster.map(p => ({ ...p, teamShort: t.shortName, teamColor: t.primaryColor }))
  ).sort((a, b) => b.bowling - a.bowling);

  gameState.match = {
    runs: 0,
    wickets: 0,
    balls: 0,
    maxBalls: 12,
    strikerIdx: 0,
    paused: false,
    bowlers: rivalBowlers,
    currentBowler: rivalBowlers[0],
    scorecard: userTeam.roster.map(p => ({ name: p.name, runs: 0, balls: 0, out: false, soldPrice: p.soldPrice })),
    phase: "ready", // ready -> bowling -> hit -> result
    ball: { x: 160, y: 230, vx: 0, vy: 0, z: 0, vz: 0 },
    swingTimer: 0,
    feedbackText: "",
    feedbackTimer: 0,
    delayTimer: 1.0
  };

  document.getElementById("hud-logo").innerHTML = userTeam.svgLogo;
  document.getElementById("hud-team-name").textContent = userTeam.name;
  document.getElementById("ball-history").innerHTML = "";
  document.getElementById("pause-overlay").classList.add("hidden");
  updateMatchHUD();

  lastTimestamp = performance.now();
  stopCricketLoop();
  rafId = requestAnimationFrame(cricketLoop);
}

function updateMatchHUD() {
  const m = gameState.match;
  const userTeam = gameState.teams[0];
  const striker = userTeam.roster[m.strikerIdx] || userTeam.roster[0];
  const overs = `${Math.floor(m.balls / 6)}.${m.balls % 6}`;

  document.getElementById("hud-score").textContent = `${m.runs} / ${m.wickets}`;
  document.getElementById("hud-overs").textContent = `${overs} / 2.0`;
  document.getElementById("hud-striker").textContent = striker.name;
  document.getElementById("hud-bowler").textContent = `${m.currentBowler.name} (${m.currentBowler.style})`;
}

function launchDelivery() {
  const m = gameState.match;
  m.currentBowler = m.bowlers[Math.floor(m.balls / 6) % m.bowlers.length];
  const speedBase = 370 + (m.currentBowler.bowling * 2.2);
  m.ball = { x: 155, y: 235, vx: speedBase, vy: (Math.random() - 0.5) * 28, z: 18, vz: 40 };
  m.phase = "bowling";
  updateMatchHUD();
}

function triggerSwing() {
  const m = gameState.match;
  if (!m || m.paused || m.phase !== "bowling") return;
  m.swingTimer = 0.25;

  const userTeam = gameState.teams[0];
  const batter = userTeam.roster[m.strikerIdx];
  const idealX = 685;
  const dist = m.ball.x - idealX; // negative = early, positive = late
  const sweetSpot = 22 + (batter.timing - 70) * 0.45;

  if (Math.abs(dist) <= sweetSpot) {
    // Perfect timing
    const isSix = Math.random() < (0.45 + (batter.power - 80) * 0.015);
    const runs = isSix ? 6 : 4;
    m.ball.vx = -520 - batter.power * 3;
    m.ball.vy = (Math.random() - 0.5) * 260;
    m.ball.vz = isSix ? 380 : 160;
    recordBallOutcome(runs, false, isSix ? "PERFECT TIMING! MASSIVE SIX! 💥" : "CRACKING FOUR! ⚡");
  } else if (Math.abs(dist) <= sweetSpot * 2.2) {
    // Slightly early or late
    const caught = Math.random() < 0.16;
    if (caught) {
      m.ball.vx = -220;
      m.ball.vy = -120;
      m.ball.vz = 260;
      recordBallOutcome(0, true, dist < 0 ? "EARLY SWING — CAUGHT!" : "LATE EDGE — CAUGHT!");
    } else {
      const runs = Math.random() < 0.55 ? 2 : 1;
      m.ball.vx = -340;
      m.ball.vy = (Math.random() - 0.5) * 200;
      m.ball.vz = 90;
      recordBallOutcome(runs, false, dist < 0 ? `Slightly Early — ${runs} Run(s)` : `Slightly Late — ${runs} Run(s)`);
    }
  } else {
    m.feedbackText = dist < 0 ? "WAY TOO EARLY!" : "WAY TOO LATE!";
    m.feedbackTimer = 1.0;
  }
}

function recordBallOutcome(runs, isWicket, commentary) {
  const m = gameState.match;
  m.phase = "hit";
  m.delayTimer = 1.35;
  m.balls++;
  m.runs += runs;

  const sc = m.scorecard[m.strikerIdx];
  sc.balls++;
  sc.runs += runs;

  if (isWicket) {
    m.wickets++;
    sc.out = true;
    m.strikerIdx = Math.min(m.scorecard.length - 1, m.strikerIdx + 1);
  }

  m.feedbackText = commentary;
  m.feedbackTimer = 1.3;
  document.getElementById("match-commentary").textContent = commentary;

  const badge = document.createElement("span");
  badge.className = "ball-badge" + (isWicket ? " wicket" : runs === 6 ? " six" : runs === 4 ? " four" : "");
  badge.textContent = isWicket ? "W" : runs;
  document.getElementById("ball-history").appendChild(badge);
  updateMatchHUD();
}

function cricketLoop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;

  const m = gameState.match;
  if (m && !m.paused) {
    updateCricketPhysics(dt);
    drawCricketCanvas();
  }
  rafId = requestAnimationFrame(cricketLoop);
}

function updateCricketPhysics(dt) {
  const m = gameState.match;
  if (m.swingTimer > 0) m.swingTimer = Math.max(0, m.swingTimer - dt);
  if (m.feedbackTimer > 0) m.feedbackTimer = Math.max(0, m.feedbackTimer - dt);

  if (m.phase === "ready") {
    m.delayTimer -= dt;
    if (m.delayTimer <= 0) launchDelivery();
  } else if (m.phase === "bowling") {
    m.ball.x += m.ball.vx * dt;
    m.ball.y += m.ball.vy * dt;
    m.ball.z = Math.max(0, m.ball.z + m.ball.vz * dt);
    m.ball.vz -= 260 * dt;
    if (m.ball.z === 0 && m.ball.vz < 0) m.ball.vz = 110;

    if (m.ball.x >= 742) {
      const bowled = Math.abs(m.ball.y - 235) < 20;
      recordBallOutcome(0, bowled, bowled ? "CLEAN BOWLED! 🎯" : "Dot Ball — Beat the Bat!");
    }
  } else if (m.phase === "hit") {
    m.ball.x += m.ball.vx * dt;
    m.ball.y += m.ball.vy * dt;
    m.ball.z = Math.max(0, m.ball.z + m.ball.vz * dt);
    m.ball.vz -= 340 * dt;
    m.delayTimer -= dt;

    if (m.delayTimer <= 0) {
      if (m.balls >= m.maxBalls || m.wickets >= gameState.teams[0].roster.length) {
        stopCricketLoop();
        finishUserInnings();
      } else {
        m.phase = "ready";
        m.delayTimer = 0.65;
      }
    }
  }
}

function drawCricketCanvas() {
  const canvas = document.getElementById("cricket-canvas");
  const ctx = canvas.getContext("2d");
  const m = gameState.match;
  const userTeam = gameState.teams[0];

  // Stadium Sky & Outfield
  ctx.fillStyle = "#166534";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Crowd Stands
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, canvas.width, 95);
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 3 === 0 ? userTeam.primaryColor : "#334155";
    ctx.beginPath();
    ctx.arc(16 + i * 20, 70 + (i % 2) * 10, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Boundary Rope
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 110, canvas.width - 48, canvas.height - 130);

  // Pitch Strip
  ctx.fillStyle = "#d6b37c";
  ctx.fillRect(140, 195, 610, 82);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, 195); ctx.lineTo(190, 277);
  ctx.moveTo(685, 195); ctx.lineTo(685, 277);
  ctx.stroke();

  // Sweet-Spot Indicator
  ctx.fillStyle = "rgba(250, 204, 21, 0.22)";
  ctx.fillRect(660, 195, 50, 82);

  // Stumps
  ctx.fillStyle = "#fde047";
  ctx.fillRect(740, 218, 5, 36);
  ctx.fillRect(142, 218, 5, 36);

  // Bowler Sprite
  ctx.fillStyle = m.currentBowler.teamColor || "#ef4444";
  ctx.beginPath();
  ctx.arc(155, 232, 16, 0, Math.PI * 2);
  ctx.fill();

  // Batter Sprite (Franchise Colored)
  ctx.fillStyle = userTeam.primaryColor;
  ctx.beginPath();
  ctx.arc(705, 232, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = userTeam.secondaryColor;
  ctx.fillRect(696, 214, 18, 8); // Helmet

  // Bat
  ctx.save();
  ctx.translate(698, 240);
  ctx.rotate(m.swingTimer > 0 ? -1.4 : 0.45);
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(-4, 0, 8, 34);
  ctx.restore();

  // Ball & Shadow
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(m.ball.x, m.ball.y + 8, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(m.ball.x, m.ball.y - m.ball.z * 0.45, 7, 0, Math.PI * 2);
  ctx.fill();

  // Floating Feedback
  if (m.feedbackTimer > 0) {
    ctx.fillStyle = "#facc15";
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(m.feedbackText, canvas.width / 2, 155);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btn-swing").addEventListener("click", triggerSwing);
  document.getElementById("cricket-canvas").addEventListener("click", triggerSwing);
  document.getElementById("btn-pause").addEventListener("click", () => {
    if (!gameState.match) return;
    gameState.match.paused = true;
    document.getElementById("pause-overlay").classList.remove("hidden");
  });
  document.getElementById("btn-resume").addEventListener("click", () => {
    if (!gameState.match) return;
    gameState.match.paused = false;
    lastTimestamp = performance.now();
    document.getElementById("pause-overlay").classList.add("hidden");
  });
  window.addEventListener("keydown", e => {
    if (e.code === "Space" && document.getElementById("phase-2").classList.contains("active")) {
      e.preventDefault();
      triggerSwing();
    }
  });
});
