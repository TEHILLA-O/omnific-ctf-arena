const state = {
  player: null,
  challenges: [],
  totalPoints: 0,
  filter: "All",
  leaderboard: [],
  campaign: null,
  defender: null,
};

const els = {
  joinForm: document.getElementById("joinForm"),
  sessionBox: document.getElementById("sessionBox"),
  challengeGrid: document.getElementById("challengeGrid"),
  filters: document.getElementById("filters"),
  miniBoard: document.getElementById("miniBoard"),
  fullBoard: document.getElementById("fullBoard"),
  challengeDetail: document.getElementById("challengeDetail"),
  statCount: document.getElementById("statCount"),
  statPoints: document.getElementById("statPoints"),
  statScore: document.getElementById("statScore"),
  progressLabel: document.getElementById("progressLabel"),
  toast: document.getElementById("toast"),
};

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => els.toast.classList.add("hidden"), 2800);
}

async function api(path, options) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }
  return data;
}

function showView(name) {
  document.getElementById("viewArena").classList.toggle("hidden", name !== "arena");
  document.getElementById("viewChallenge").classList.toggle("hidden", name !== "challenge");
  document.getElementById("viewBoard").classList.toggle("hidden", name !== "board");
  document.getElementById("viewLab").classList.toggle("hidden", name !== "lab");
  document.getElementById("viewRules").classList.toggle("hidden", name !== "rules");
  document.getElementById("viewCampaign").classList.toggle("hidden", name !== "campaign");
  document.getElementById("viewDefender").classList.toggle("hidden", name !== "defender");
}

function renderSession() {
  if (!state.player) {
    els.sessionBox.innerHTML = `
      <form id="joinForm">
        <label class="sr" for="playerName">Display name</label>
        <input id="playerName" name="name" maxlength="24" placeholder="Display name" autocomplete="nickname">
        <button type="submit">Join</button>
      </form>`;
    document.getElementById("joinForm").addEventListener("submit", onJoin);
    els.progressLabel.textContent = "Join with a display name to save progress.";
    els.statScore.textContent = "0";
    return;
  }
  els.sessionBox.innerHTML = `<p class="playerChip">${escapeHtml(state.player.name)} · ${state.player.score} pts</p>`;
  els.progressLabel.textContent = `${state.player.solvedCount} solved`;
  els.statScore.textContent = String(state.player.score);
}

function renderFilters() {
  const labels = ["All", "Web", "Crypto", "Forensics", "OSINT", "Cloud", "Workspace", "Identity", "Logs", "Triage", "Mobile", "AI", "Campaign", "Defender"];
  els.filters.innerHTML = labels
    .map((label) => `<button type="button" data-filter="${label}" class="${state.filter === label ? "active" : ""}">${label}</button>`)
    .join("");
  els.filters.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter;
      renderFilters();
      renderChallenges();
    });
  });
}

function renderChallenges() {
  const rows = state.challenges.filter((challenge) => state.filter === "All" || challenge.category === state.filter);
  els.challengeGrid.innerHTML = rows
    .map(
      (challenge) => `
      <a class="card" href="#challenge/${challenge.id}">
        <div class="meta">
          <span class="cat-${challenge.category}">${challenge.category}</span>
          <span>${challenge.points} pts</span>
        </div>
        <h2>${escapeHtml(challenge.title)}</h2>
        <p>${escapeHtml(challenge.summary)}</p>
        <p style="margin-top:12px">
          <span class="pill">${challenge.difficulty}</span>
          ${challenge.solved ? '<span class="pill solved">Solved</span>' : ""}
        </p>
      </a>`,
    )
    .join("");
}

function renderCampaign() {
  const campaign = state.campaign;
  if (!campaign) {
    return;
  }
  document.getElementById("campaignSummary").innerHTML = `
    <p>${escapeHtml(campaign.summary)}</p>
    <p>${campaign.solvedCount} of ${campaign.totalStages} stages solved.</p>`;
  document.getElementById("campaignStages").innerHTML = campaign.stages
    .map((stage) => {
      const challenge = state.challenges.find((item) => item.id === stage.id);
      const title = challenge ? challenge.title : stage.id;
      if (!stage.unlocked) {
        return `<li class="locked">${escapeHtml(title)}. Solve the previous stage first.</li>`;
      }
      return `<li><a href="#challenge/${stage.id}">${escapeHtml(title)}</a>${stage.solved ? " Solved" : ""}</li>`;
    })
    .join("");
  document.getElementById("campaignTimeline").innerHTML = campaign.timeline
    .map((event) => `<li>${escapeHtml(event.label)}</li>`)
    .join("");
  const form = document.getElementById("reportForm");
  form.classList.toggle("locked", !campaign.reportReady || campaign.reportFiled);
  form.querySelectorAll("input, button").forEach((field) => {
    field.disabled = !campaign.reportReady || campaign.reportFiled;
  });
  document.getElementById("reportHint").textContent = campaign.reportFiled
    ? "Report filed. No extra points for a second filing."
    : campaign.reportReady
      ? "File a short report using facts from the investigation. A correct report is worth 300 points."
      : "Finish the timeline before filing the report. A correct report is worth 300 points.";
}

function renderTrackList(elementId, challengeIds) {
  document.getElementById(elementId).innerHTML = challengeIds
    .map((id) => {
      const challenge = state.challenges.find((item) => item.id === id);
      if (!challenge) {
        return "";
      }
      return `<li><a href="#challenge/${challenge.id}">${escapeHtml(challenge.title)}</a>${challenge.solved ? " Solved" : ""}</li>`;
    })
    .join("");
}

function renderDefender() {
  const defender = state.defender;
  if (!defender) {
    return;
  }
  document.getElementById("defenderSummary").innerHTML = `
    <p>${escapeHtml(defender.summary)}</p>
    <p>${escapeHtml(defender.incident)}</p>`;
  const ce = defender.tracks.find((track) => track.id === "cyber-essentials");
  const gdpr = defender.tracks.find((track) => track.id === "uk-gdpr");
  renderTrackList("ceList", ce ? ce.challengeIds : []);
  renderTrackList("gdprList", gdpr ? gdpr.challengeIds : []);
  document.getElementById("drillClock").innerHTML = defender.started
    ? `<p>Awareness: ${escapeHtml(defender.awarenessLabel)}. Hours used: ${defender.hoursElapsed}. Hours left: ${defender.hoursLeft}.</p>`
    : `<p>The fictional clock starts at ${escapeHtml(defender.awarenessLabel)} when you start the drill.</p>`;
  const form = document.getElementById("drillForm");
  const locked = !defender.started || defender.filed;
  form.classList.toggle("locked", locked);
  form.querySelectorAll("input, button[type=submit]").forEach((field) => {
    field.disabled = locked;
  });
  document.getElementById("drillStart").disabled = defender.started;
  document.getElementById("drillAdvance").disabled = !defender.started || defender.filed;
  document.getElementById("drillHint").textContent = defender.filed
    ? defender.late
      ? "Drill filed after the 72 hour window. No points awarded."
      : "Drill filed on time."
    : defender.started
      ? "File the drill report before the fictional 72 hour window closes. A correct on time report is worth 400 points."
      : "Start the drill, work the steps, and file the report before the fictional 72 hour window closes. A correct on time report is worth 400 points.";
}

function renderBoards() {
  const rows = state.leaderboard;
  if (rows.length === 0) {
    els.miniBoard.innerHTML = "<li>No scores yet.</li>";
    els.fullBoard.innerHTML = `<tr><td colspan="4">No scores yet.</td></tr>`;
    return;
  }
  els.miniBoard.innerHTML = rows
    .slice(0, 5)
    .map((row) => `<li>${escapeHtml(row.name)} · ${row.score}</li>`)
    .join("");
  els.fullBoard.innerHTML = rows
    .map(
      (row) => `<tr><td>${row.rank}</td><td>${escapeHtml(row.name)}</td><td>${row.score}</td><td>${row.solvedCount}</td></tr>`,
    )
    .join("");
}

function renderChallenge(id) {
  const challenge = state.challenges.find((item) => item.id === id);
  if (!challenge) {
    els.challengeDetail.innerHTML = "<p>Challenge not found.</p>";
    return;
  }
  els.challengeDetail.innerHTML = `
    <p class="eyebrow">${challenge.category} · ${challenge.difficulty} · ${challenge.points} pts</p>
    <h1>${escapeHtml(challenge.title)}</h1>
    <p>${escapeHtml(challenge.brief)}</p>
    ${
      challenge.solved
        ? `<div class="panel"><p><strong>Business impact.</strong> ${escapeHtml(challenge.impact)}</p><p><strong>The fix.</strong> ${escapeHtml(challenge.fix)}</p></div>`
        : ""
    }
    <p><a href="${challenge.labPath}" target="_blank" rel="noreferrer">Open lab in a new tab</a></p>
    <iframe class="labFrame" title="${escapeHtml(challenge.title)} lab" src="${challenge.labPath}" sandbox="allow-scripts allow-forms allow-same-origin allow-downloads"></iframe>
    <form class="submitRow" id="submitForm">
      <input id="flagInput" name="flag" placeholder="OMNIFIC{flag_here}" autocomplete="off">
      <button type="submit">Submit flag</button>
    </form>
    <div class="hintBox">
      <button type="button" class="ghost" id="hintButton">Reveal hint</button>
      <div id="hintList"></div>
    </div>
  `;
  document.getElementById("submitForm").addEventListener("submit", (event) => onSubmit(event, challenge.id));
  document.getElementById("hintButton").addEventListener("click", () => onHint(challenge.id));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function refresh() {
  const [challengeData, me, board, campaignData, defenderData] = await Promise.all([
    api("/api/challenges"),
    api("/api/me"),
    api("/api/leaderboard"),
    api("/api/campaign"),
    api("/api/defender"),
  ]);
  state.challenges = challengeData.challenges;
  state.totalPoints = challengeData.totalPoints;
  state.player = me.player;
  state.leaderboard = board.leaderboard;
  state.campaign = campaignData.campaign;
  state.defender = defenderData.defender;
  els.statCount.textContent = String(state.challenges.length);
  els.statPoints.textContent = String(state.totalPoints);
  renderSession();
  renderFilters();
  renderChallenges();
  renderCampaign();
  renderDefender();
  renderBoards();
}

async function onJoin(event) {
  event.preventDefault();
  const name = new FormData(event.target).get("name");
  try {
    await api("/api/players", { method: "POST", body: JSON.stringify({ name }) });
    await refresh();
    toast("You joined the arena.");
    route();
  } catch (error) {
    toast(error.message);
  }
}

async function onSubmit(event, challengeId) {
  event.preventDefault();
  const flag = document.getElementById("flagInput").value;
  try {
    const result = await api("/api/submit", {
      method: "POST",
      body: JSON.stringify({ challengeId, flag }),
    });
    toast(result.message);
    await refresh();
    renderChallenge(challengeId);
  } catch (error) {
    toast(error.message);
  }
}

async function onHint(challengeId) {
  try {
    const result = await api("/api/hints", {
      method: "POST",
      body: JSON.stringify({ challengeId }),
    });
    document.getElementById("hintList").innerHTML = result.hints
      .map((hint) => `<p>${escapeHtml(hint)}</p>`)
      .join("");
  } catch (error) {
    toast(error.message);
  }
}

function route() {
  const hash = location.hash.replace(/^#/, "") || "arena";
  if (hash.startsWith("challenge/")) {
    showView("challenge");
    renderChallenge(hash.slice("challenge/".length));
    return;
  }
  if (hash === "campaign") {
    showView("campaign");
    renderCampaign();
    return;
  }
  if (hash === "defender") {
    showView("defender");
    renderDefender();
    return;
  }
  if (hash === "leaderboard") {
    showView("board");
    return;
  }
  if (hash === "lab") {
    showView("lab");
    return;
  }
  if (hash === "rules") {
    showView("rules");
    return;
  }
  showView("arena");
}

els.joinForm.addEventListener("submit", onJoin);
document.getElementById("reportForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  try {
    const result = await api("/api/campaign/report", {
      method: "POST",
      body: JSON.stringify({
        company: form.get("company"),
        entry: form.get("entry"),
        access: form.get("access"),
        data: form.get("data"),
        cleanup: form.get("cleanup"),
      }),
    });
    toast(result.message);
    await refresh();
    renderCampaign();
  } catch (error) {
    toast(error.message);
  }
});
document.getElementById("drillStart").addEventListener("click", async () => {
  try {
    const result = await api("/api/defender/drill/start", { method: "POST", body: "{}" });
    toast(result.message);
    await refresh();
    renderDefender();
  } catch (error) {
    toast(error.message);
  }
});
document.getElementById("drillAdvance").addEventListener("click", async () => {
  try {
    const result = await api("/api/defender/drill/advance", {
      method: "POST",
      body: JSON.stringify({ hours: 8 }),
    });
    toast(result.message);
    await refresh();
    renderDefender();
  } catch (error) {
    toast(error.message);
  }
});
document.getElementById("drillForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  try {
    const result = await api("/api/defender/drill/submit", {
      method: "POST",
      body: JSON.stringify({
        contain: form.get("contain"),
        risk: form.get("risk"),
        ico: form.get("ico"),
        people: form.get("people"),
        record: form.get("record"),
      }),
    });
    toast(result.message);
    await refresh();
    renderDefender();
  } catch (error) {
    toast(error.message);
  }
});
window.addEventListener("hashchange", route);

refresh()
  .then(route)
  .catch((error) => toast(error.message));
