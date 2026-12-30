// js/state.js — Central State & Career Persistence (localStorage)

const STORAGE_KEY = "six_and_sold_ipl_career_v1";

const gameState = {
  userTeamId: "csk",
  rivalTeamIds: ["mi", "rcb", "kkr"],
  teams: [], // Active 4 franchise objects with purse & roster
  pool: [],
  lotIndex: 0,
  currentBid: 0,
  highestBidderId: null,
  bidTimer: 6.0,
  userPassed: false,
  auctionInterval: null,
  match: null,
  tournamentResults: []
};

function loadCareerStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { trophiesWon: 0, tournamentsPlayed: 0, bestScore: 0, history: [] };
}

function saveCareerStats(stats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (e) {}
}

function applyTeamTheme(teamId) {
  const team = IPL_TEAMS.find(t => t.id === teamId) || IPL_TEAMS[0];
  document.documentElement.style.setProperty("--team-primary", team.primaryColor);
  document.documentElement.style.setProperty("--team-secondary", team.secondaryColor);
}

function showPhase(phaseId) {
  document.querySelectorAll(".phase").forEach(el => el.classList.remove("active"));
  const target = document.getElementById(phaseId);
  if (target) target.classList.add("active");
}

function openTrophyRoom() {
  const stats = loadCareerStats();
  document.getElementById("career-trophies").textContent = stats.trophiesWon;
  document.getElementById("career-played").textContent = stats.tournamentsPlayed;
  document.getElementById("career-best").textContent = stats.bestScore;

  const list = document.getElementById("career-history");
  list.innerHTML = "";
  if (!stats.history.length) {
    list.innerHTML = "<li>No completed seasons yet. Win your first IPL trophy!</li>";
  } else {
    stats.history.slice(0, 8).forEach(item => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${item.team} (${item.score})</span><strong>${item.won ? "🏆 Champion" : "#" + item.rank}</strong>`;
      list.appendChild(li);
    });
  }
  document.getElementById("trophy-modal").classList.remove("hidden");
}

function closeTrophyRoom() {
  document.getElementById("trophy-modal").classList.add("hidden");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btn-trophy-room").addEventListener("click", openTrophyRoom);
  document.getElementById("btn-close-modal").addEventListener("click", closeTrophyRoom);
  document.getElementById("btn-reset-career").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    openTrophyRoom();
  });
  document.getElementById("btn-restart-nav").addEventListener("click", () => {
    if (gameState.auctionInterval) clearInterval(gameState.auctionInterval);
    if (typeof stopCricketLoop === "function") stopCricketLoop();
    showPhase("phase-0");
  });
});
