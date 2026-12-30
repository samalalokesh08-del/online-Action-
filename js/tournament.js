// js/tournament.js — AI Innings Simulator, Leaderboard, Scorecards & Sharing

function simulateAiInnings(team) {
  let runs = 0, wickets = 0, strikerIdx = 0;
  const scorecard = team.roster.map(p => ({ name: p.name, runs: 0, balls: 0, out: false, soldPrice: p.soldPrice }));

  for (let b = 0; b < 12 && wickets < team.roster.length; b++) {
    const batter = team.roster[strikerIdx];
    const sc = scorecard[strikerIdx];
    sc.balls++;
    const roll = Math.random() * 100 + (batter.power + batter.timing - 150) * 0.35;

    if (roll < 14) {
      wickets++;
      sc.out = true;
      strikerIdx++;
    } else if (roll < 36) {
      // dot ball
    } else if (roll < 62) {
      runs += 1; sc.runs += 1;
    } else if (roll < 78) {
      runs += 2; sc.runs += 2;
    } else if (roll < 90) {
      runs += 4; sc.runs += 4;
    } else {
      runs += 6; sc.runs += 6;
    }
  }
  return { team, runs, wickets, scorecard };
}

function finishUserInnings() {
  const userResult = {
    team: gameState.teams[0],
    runs: gameState.match.runs,
    wickets: gameState.match.wickets,
    scorecard: gameState.match.scorecard
  };

  const aiResults = gameState.teams.slice(1).map(simulateAiInnings);
  const standings = [userResult, ...aiResults].sort((a, b) => b.runs - a.runs || a.wickets - b.wickets);
  gameState.tournamentResults = standings;

  // Save Career Stats
  const stats = loadCareerStats();
  const userRank = standings.findIndex(r => r.team.isUser) + 1;
  stats.tournamentsPlayed++;
  if (userRank === 1) stats.trophiesWon++;
  if (userResult.runs > stats.bestScore) stats.bestScore = userResult.runs;
  stats.history.unshift({
    team: userResult.team.shortName,
    score: `${userResult.runs}/${userResult.wickets}`,
    rank: userRank,
    won: userRank === 1
  });
  saveCareerStats(stats);

  renderTournamentResults(standings);
  showPhase("phase-3");
}

function renderTournamentResults(standings) {
  const champ = standings[0];
  document.getElementById("winner-headline").textContent = champ.team.isUser
    ? `🏆 ${champ.team.name} Win the IPL Trophy!`
    : `${champ.team.name} Lift the IPL Trophy!`;
  document.getElementById("winner-subtext").textContent =
    `Winning Score: ${champ.runs}/${champ.wickets} in 2.0 Overs`;

  const lb = document.getElementById("leaderboard-list");
  lb.innerHTML = "";
  standings.forEach((entry, idx) => {
    const row = document.createElement("div");
    row.className = "lb-row" + (idx === 0 ? " champion" : "");
    const scRows = entry.scorecard.map(p =>
      `<tr><td>${p.name}${p.out ? "" : "*"}</td><td>${p.runs}</td><td>${p.balls}</td><td>₹${p.soldPrice}Cr</td></tr>`
    ).join("");

    row.innerHTML = `
      <div class="lb-main">
        <span>#${idx + 1} ${entry.team.name} ${entry.team.isUser ? "(You)" : ""}</span>
        <span>${entry.runs} / ${entry.wickets}</span>
      </div>
      <div class="scorecard-detail hidden">
        <table>
          <thead><tr><th>Batter</th><th>R</th><th>B</th><th>Price</th></tr></thead>
          <tbody>${scRows}</tbody>
        </table>
      </div>
    `;
    row.addEventListener("click", () => {
      row.querySelector(".scorecard-detail").classList.toggle("hidden");
    });
    lb.appendChild(row);
  });

  // Orange Cap / MVP
  const allBatters = standings.flatMap(s =>
    s.scorecard.map(p => ({ ...p, teamName: s.team.name }))
  ).sort((a, b) => b.runs - a.runs || a.balls - b.balls);
  const mvp = allBatters[0];
  const sr = mvp.balls ? ((mvp.runs / mvp.balls) * 100).toFixed(1) : "0.0";

  document.getElementById("mvp-name").textContent = mvp.name;
  document.getElementById("mvp-team").textContent = mvp.teamName;
  document.getElementById("mvp-runs").textContent = mvp.runs;
  document.getElementById("mvp-sr").textContent = sr;
  document.getElementById("mvp-price").textContent = `₹${mvp.soldPrice} Cr`;
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btn-play-again").addEventListener("click", () => showPhase("phase-0"));
  document.getElementById("btn-share-result").addEventListener("click", () => {
    const champ = gameState.tournamentResults[0];
    const user = gameState.tournamentResults.find(r => r.team.isUser);
    const text = `🏏 Six & Sold: IPL Edition\nMy Team (${user.team.shortName}): ${user.runs}/${user.wickets}\nChampion: ${champ.team.name} (${champ.runs}/${champ.wickets}) 🏆`;
    navigator.clipboard?.writeText(text);
    const toast = document.getElementById("share-toast");
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 2500);
  });
});
