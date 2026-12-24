"use strict";

// Fiktive Beispieldaten – keine echten Quoten oder Live-Fakten.
const FICTIONAL_RESULT = {
  home: 2,
  away: 1,
};

const FORM_DATA = {
  home: [
    { code: "S", label: "Sieg (3:1)" },
    { code: "S", label: "Sieg (2:0)" },
    { code: "U", label: "Unentschieden (1:1)" },
    { code: "N", label: "Niederlage (1:2)" },
    { code: "S", label: "Sieg (3:1)" },
  ],
  away: [
    { code: "S", label: "Sieg (2:1)" },
    { code: "U", label: "Unentschieden (2:2)" },
    { code: "U", label: "Unentschieden (0:0)" },
    { code: "S", label: "Sieg (3:1)" },
    { code: "N", label: "Niederlage (0:1)" },
  ],
};

function formatWins(count) {
  return count === 1 ? "1 Sieg" : `${count} Siege`;
}

function renderForm(containerId, summaryId, entries) {
  const container = document.getElementById(containerId);
  const summary = document.getElementById(summaryId);
  if (!container || !summary) return;

  container.textContent = "";
  let wins = 0;
  let draws = 0;
  let losses = 0;

  entries.forEach((entry) => {
    if (entry.code === "S") wins += 1;
    if (entry.code === "U") draws += 1;
    if (entry.code === "N") losses += 1;

    const pill = document.createElement("span");
    pill.className = `form-pill form-${entry.code.toLowerCase()}`;
    pill.setAttribute("role", "listitem");
    pill.setAttribute("aria-label", entry.label);
    pill.title = entry.label;
    pill.textContent = entry.code;
    container.appendChild(pill);
  });

  summary.textContent = `${formatWins(wins)}, ${draws} Unentschieden, ${losses} ${losses === 1 ? "Niederlage" : "Niederlagen"}`;
}

function calculatePoints(tipHome, tipAway, actualHome, actualAway) {
  if (tipHome === actualHome && tipAway === actualAway) {
    return { points: 4, reason: "Exaktes Ergebnis richtig getippt." };
  }
  const tipDiff = tipHome - tipAway;
  const actualDiff = actualHome - actualAway;
  if (tipDiff === actualDiff) {
    return { points: 3, reason: "Richtige Tordifferenz getroffen." };
  }
  if (Math.sign(tipDiff) === Math.sign(actualDiff)) {
    return { points: 2, reason: "Richtige Tendenz getroffen." };
  }
  return { points: 0, reason: "Abweichende Tendenz zum Beispielergebnis." };
}

function parseScore(input) {
  const raw = input.value.trim();
  if (raw === "" || !/^\d+$/.test(raw)) {
    return null;
  }
  const value = Number.parseInt(raw, 10);
  if (value < 0 || value > 20) {
    return null;
  }
  return value;
}

function initSimulator() {
  const form = document.getElementById("tipp-form");
  const homeInput = document.getElementById("score-home");
  const awayInput = document.getElementById("score-away");
  const resultBox = document.getElementById("simulator-result");
  const toggleBtn = document.getElementById("btn-toggle-example");
  const resetBtn = document.getElementById("btn-reset");
  const rulesBtn = document.getElementById("btn-rules");
  const rulesContent = document.getElementById("rules-content");

  function announce(message, stateClass) {
    resultBox.className = `simulator-result ${stateClass || ""}`.trim();
    resultBox.textContent = message;
  }

  function evaluate() {
    const tipHome = parseScore(homeInput);
    const tipAway = parseScore(awayInput);
    if (tipHome === null || tipAway === null) {
      announce(
        "Bitte gib für beide Teams ganze Zahlen zwischen 0 und 20 ein.",
        "is-error"
      );
      return;
    }
    const outcome = calculatePoints(
      tipHome,
      tipAway,
      FICTIONAL_RESULT.home,
      FICTIONAL_RESULT.away
    );
    const pointWord = outcome.points === 1 ? "Punkt" : "Punkte";
    announce(
      `Dein fiktiver Tipp ${tipHome}:${tipAway} gegen das Beispielergebnis ${FICTIONAL_RESULT.home}:${FICTIONAL_RESULT.away} ergibt ${outcome.points} ${pointWord}. ${outcome.reason}`,
      "is-success"
    );
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    evaluate();
  });

  toggleBtn.addEventListener("click", () => {
    const pressed = toggleBtn.getAttribute("aria-pressed") === "true";
    if (!pressed) {
      homeInput.value = "1";
      awayInput.value = "1";
      toggleBtn.setAttribute("aria-pressed", "true");
      toggleBtn.textContent = "Anderes Beispiel (2:1)";
    } else {
      homeInput.value = "2";
      awayInput.value = "1";
      toggleBtn.setAttribute("aria-pressed", "false");
      toggleBtn.textContent = "Anderes Beispiel (1:1)";
    }
    evaluate();
  });

  resetBtn.addEventListener("click", () => {
    homeInput.value = "2";
    awayInput.value = "1";
    toggleBtn.setAttribute("aria-pressed", "false");
    toggleBtn.textContent = "Anderes Beispiel (1:1)";
    announce(
      "Zurückgesetzt. Trage deinen fiktiven Tipp ein und wähle „Punkte simulieren“, um die Beispielwertung zu sehen.",
      ""
    );
  });

  rulesBtn.addEventListener("click", () => {
    const expanded = rulesBtn.getAttribute("aria-expanded") === "true";
    rulesBtn.setAttribute("aria-expanded", String(!expanded));
    rulesContent.hidden = expanded;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderForm("home-form", "home-summary", FORM_DATA.home);
  renderForm("away-form", "away-summary", FORM_DATA.away);
  initSimulator();
});
