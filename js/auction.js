// js/auction.js — Franchise Selection, IPL Mega Auction & Batting Order Editor

const SQUAD_SIZE = 5;
const STARTING_PURSE = 60;

function initFranchiseSelect() {
  const grid = document.getElementById("franchise-grid");
  grid.innerHTML = "";
  IPL_TEAMS.forEach(team => {
    const card = document.createElement("div");
    card.className = "team-card" + (team.id === gameState.userTeamId ? " selected" : "");
    card.innerHTML = `
      <div class="team-crest">${team.svgLogo}</div>
      <h3>${team.name}</h3>
      <span>${team.shortName}</span>
    `;
    card.addEventListener("click", () => {
      gameState.userTeamId = team.id;
      applyTeamTheme(team.id);
      if (gameState.rivalTeamIds.includes(team.id)) shuffleRivals();
      initFranchiseSelect();
    });
    grid.appendChild(card);
  });
  renderRivals();
}

function shuffleRivals() {
  const others = IPL_TEAMS.filter(t => t.id !== gameState.userTeamId);
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  gameState.rivalTeamIds = others.slice(0, 3).map(t => t.id);
  renderRivals();
}

function renderRivals() {
  const list = document.getElementById("rivals-list");
  list.innerHTML = "";
  gameState.rivalTeamIds.forEach(id => {
    const t = IPL_TEAMS.find(x => x.id === id);
    const chip = document.createElement("span");
    chip.className = "rival-chip";
    chip.textContent = t.shortName;
    chip.style.borderColor = t.primaryColor;
    list.appendChild(chip);
  });
}

function startAuction() {
  const activeIds = [gameState.userTeamId, ...gameState.rivalTeamIds];
  gameState.teams = activeIds.map((id, idx) => {
    const base = IPL_TEAMS.find(t => t.id === id);
    return { ...base, isUser: idx === 0, purse: STARTING_PURSE, roster: [] };
  });

  // Shuffle 24 IPL players
  gameState.pool = [...IPL_PLAYERS].sort(() => Math.random() - 0.5);
  gameState.lotIndex = 0;
  document.getElementById("auction-log").innerHTML = "";
  addAuctionLog("Welcome to the IPL Mega Auction! Draft 5 stars within ₹60 Cr.");
  showPhase("phase-1");
  renderSidebar();
  loadNextLot();
}

function addAuctionLog(msg) {
  const ul = document.getElementById("auction-log");
  const li = document.createElement("li");
  li.textContent = msg;
  ul.prepend(li);
}

function allSquadsFull() {
  return gameState.teams.every(t => t.roster.length >= SQUAD_SIZE);
}

function maxAllowedBid(team) {
  const slotsLeft = SQUAD_SIZE - team.roster.length;
  if (slotsLeft <= 0) return 0;
  return team.purse - (slotsLeft - 1) * 1; // Reserve ₹1 Cr per remaining slot
}

function loadNextLot() {
  if (gameState.auctionInterval) clearInterval(gameState.auctionInterval);
  if (allSquadsFull() || gameState.lotIndex >= gameState.pool.length) {
    finishAuctionAndFillRemaining();
    return;
  }

  const p = gameState.pool[gameState.lotIndex];
  gameState.currentBid = p.basePrice;
  gameState.highestBidderId = null;
  gameState.bidTimer = 6.0;
  gameState.userPassed = false;

  document.getElementById("lot-counter").textContent = `Lot ${gameState.lotIndex + 1} / ${gameState.pool.length}`;
  document.getElementById("lot-name").textContent = p.name;
  document.getElementById("lot-role").textContent = p.role;
  document.getElementById("lot-style").textContent = `${p.style} • Base Price ₹${p.basePrice} Cr`;
  document.getElementById("stat-power").style.width = `${p.power}%`;
  document.getElementById("stat-timing").style.width = `${p.timing}%`;
  document.getElementById("stat-bowling").style.width = `${p.bowling}%`;
  document.getElementById("val-power").textContent = p.power;
  document.getElementById("val-timing").textContent = p.timing;
  document.getElementById("val-bowling").textContent = p.bowling;

  updateBidUI();

  gameState.auctionInterval = setInterval(() => {
    gameState.bidTimer = Math.max(0, +(gameState.bidTimer - 0.2).toFixed(1));
    if (Math.random() < 0.28) runAiBiddingStep(p);
    updateBidUI();
    if (gameState.bidTimer <= 0) {
      finalizeCurrentLot(p);
    }
  }, 200);
}

function runAiBiddingStep(player) {
  const aiTeams = gameState.teams.filter(t => !t.isUser && t.roster.length < SQUAD_SIZE && t.id !== gameState.highestBidderId);
  if (!aiTeams.length) return;
  const candidate = aiTeams[Math.floor(Math.random() * aiTeams.length)];
  const rating = (player.power + player.timing + player.bowling) / 3;
  const aiValuation = Math.min(22, Math.round(rating / 5.5) + Math.floor(Math.random() * 5));
  const nextBid = gameState.highestBidderId ? gameState.currentBid + 1 : player.basePrice;

  if (nextBid <= aiValuation && nextBid <= maxAllowedBid(candidate)) {
    gameState.currentBid = nextBid;
    gameState.highestBidderId = candidate.id;
    gameState.bidTimer = 4.5;
    addAuctionLog(`${candidate.shortName} bids ₹${nextBid} Cr for ${player.name}`);
  }
}

function placeUserBid(increment) {
  const userTeam = gameState.teams[0];
  const nextBid = gameState.highestBidderId ? gameState.currentBid + increment : gameState.currentBid;
  if (userTeam.roster.length >= SQUAD_SIZE || nextBid > maxAllowedBid(userTeam)) return;
  if (gameState.highestBidderId === userTeam.id) return;

  gameState.currentBid = nextBid;
  gameState.highestBidderId = userTeam.id;
  gameState.bidTimer = 4.5;
  addAuctionLog(`You (${userTeam.shortName}) bid ₹${nextBid} Cr!`);
  updateBidUI();
}

function passCurrentLot() {
  gameState.userPassed = true;
  gameState.bidTimer = Math.min(gameState.bidTimer, 1.0);
  updateBidUI();
}

function finalizeCurrentLot(player) {
  clearInterval(gameState.auctionInterval);
  if (gameState.highestBidderId) {
    const winner = gameState.teams.find(t => t.id === gameState.highestBidderId);
    winner.purse -= gameState.currentBid;
    winner.roster.push({ ...player, soldPrice: gameState.currentBid });
    addAuctionLog(`🔨 SOLD! ${player.name} goes to ${winner.shortName} for ₹${gameState.currentBid} Cr.`);
  } else {
    addAuctionLog(`Unsold: ${player.name} moves to the reserve pool.`);
  }
  renderSidebar();
  gameState.lotIndex++;
  setTimeout(loadNextLot, 500);
}

function quickAutoDraft() {
  if (gameState.auctionInterval) clearInterval(gameState.auctionInterval);
  finishAuctionAndFillRemaining();
}

function finishAuctionAndFillRemaining() {
  const draftedIds = new Set(gameState.teams.flatMap(t => t.roster.map(p => p.id)));
  const remaining = gameState.pool.filter(p => !draftedIds.has(p.id));

  let idx = 0;
  while (!allSquadsFull() && idx < remaining.length) {
    for (const team of gameState.teams) {
      if (team.roster.length < SQUAD_SIZE && idx < remaining.length) {
        const p = remaining[idx++];
        const price = Math.min(maxAllowedBid(team), Math.max(p.basePrice, Math.floor(Math.random() * 8) + 2));
        team.purse -= price;
        team.roster.push({ ...p, soldPrice: price });
      }
    }
  }
  openBattingOrder();
}

function updateBidUI() {
  const userTeam = gameState.teams[0];
  const bidder = gameState.teams.find(t => t.id === gameState.highestBidderId);
  document.getElementById("current-bid").textContent = `₹${gameState.currentBid} Cr`;
  document.getElementById("highest-bidder").textContent = bidder ? bidder.shortName : "No Bids Yet";
  document.getElementById("bid-timer").textContent = `${gameState.bidTimer.toFixed(1)}s`;
  document.getElementById("timer-fill").style.width = `${(gameState.bidTimer / 6) * 100}%`;

  const maxBid = maxAllowedBid(userTeam);
  const next1 = gameState.highestBidderId ? gameState.currentBid + 1 : gameState.currentBid;
  const next2 = gameState.highestBidderId ? gameState.currentBid + 2 : gameState.currentBid + 1;
  const isTop = gameState.highestBidderId === userTeam.id;

  document.getElementById("btn-bid-1").disabled = gameState.userPassed || isTop || userTeam.roster.length >= SQUAD_SIZE || next1 > maxBid;
  document.getElementById("btn-bid-2").disabled = gameState.userPassed || isTop || userTeam.roster.length >= SQUAD_SIZE || next2 > maxBid;
}

function renderSidebar() {
  const container = document.getElementById("teams-sidebar");
  container.innerHTML = "";
  gameState.teams.forEach(t => {
    const div = document.createElement("div");
    div.className = "sidebar-team" + (t.isUser ? " is-user" : "");
    div.innerHTML = `
      <div class="sidebar-team-head">
        <span>${t.shortName} (${t.roster.length}/${SQUAD_SIZE})</span>
        <span>₹${t.purse} Cr</span>
      </div>
      <div class="sidebar-roster">
        ${t.roster.length ? t.roster.map(p => `${p.name} (₹${p.soldPrice}Cr)`).join(", ") : "No players yet"}
      </div>
    `;
    container.appendChild(div);
  });
}

function openBattingOrder() {
  showPhase("phase-order");
  renderBattingOrderList();
}

function renderBattingOrderList() {
  const ul = document.getElementById("batting-order-list");
  ul.innerHTML = "";
  const roster = gameState.teams[0].roster;
  roster.forEach((p, idx) => {
    const li = document.createElement("li");
    li.className = "order-item";
    li.innerHTML = `
      <div class="order-item-left">
        <span class="order-rank">${idx + 1}</span>
        <div>
          <strong>${p.name}</strong>
          <div style="font-size:0.78rem;color:var(--muted)">${p.role} • Power ${p.power} • Timing ${p.timing}</div>
        </div>
      </div>
      <div class="order-btns">
        <button class="btn btn-secondary" ${idx === 0 ? "disabled" : ""} onclick="moveBatter(${idx}, -1)">▲</button>
        <button class="btn btn-secondary" ${idx === roster.length - 1 ? "disabled" : ""} onclick="moveBatter(${idx}, 1)">▼</button>
      </div>
    `;
    ul.appendChild(li);
  });
}

function moveBatter(idx, dir) {
  const r = gameState.teams[0].roster;
  const swap = idx + dir;
  if (swap < 0 || swap >= r.length) return;
  [r[idx], r[swap]] = [r[swap], r[idx]];
  renderBattingOrderList();
}

document.addEventListener("DOMContentLoaded", () => {
  applyTeamTheme(gameState.userTeamId);
  initFranchiseSelect();
  document.getElementById("btn-shuffle-rivals").addEventListener("click", shuffleRivals);
  document.getElementById("btn-start-auction").addEventListener("click", startAuction);
  document.getElementById("btn-bid-1").addEventListener("click", () => placeUserBid(1));
  document.getElementById("btn-bid-2").addEventListener("click", () => placeUserBid(2));
  document.getElementById("btn-pass").addEventListener("click", passCurrentLot);
  document.getElementById("btn-auto-draft").addEventListener("click", quickAutoDraft);
  document.getElementById("btn-start-match").addEventListener("click", startCricketMatch);
});
