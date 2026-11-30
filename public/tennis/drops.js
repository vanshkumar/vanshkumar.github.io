const situations = {
  high_importance: {
    name: "Score leverage",
    low: "Lower leverage",
    high: "High leverage",
    definition: "A high-leverage point can swing the equal-strength match-win estimate by at least 10 percentage points.",
  },
  tiebreak: {
    name: "Tiebreak",
    low: "Outside a tiebreak",
    high: "In a tiebreak",
    definition: "Tiebreak points compared with other points from the same matches.",
  },
  deciding_set: {
    name: "Deciding set",
    low: "Earlier sets",
    high: "Deciding set",
    definition: "Points in the third or fifth set of a tied match, compared with earlier sets of the same matches.",
  },
  break_point_for: {
    name: "Break point for Alcaraz",
    low: "Other points",
    high: "Break point for",
    definition: "A point on return that can win Alcaraz the game, compared with its complement.",
  },
  break_point_against: {
    name: "Break point against Alcaraz",
    low: "Other points",
    high: "Break point against",
    definition: "A point on serve that can cost Alcaraz the game, compared with its complement.",
  },
  set_point_for: {
    name: "Set point for Alcaraz",
    low: "Other points",
    high: "Set point for",
    definition: "A point that can win Alcaraz the set, compared with its complement.",
  },
  set_point_against: {
    name: "Set point against Alcaraz",
    low: "Other points",
    high: "Set point against",
    definition: "A point that can cost Alcaraz the set, compared with its complement.",
  },
  match_point_for: {
    name: "Match point for Alcaraz",
    low: "Other points",
    high: "Match point for",
    definition: "A point that can win Alcaraz the match, compared with its complement.",
  },
  match_point_against: {
    name: "Match point against Alcaraz",
    low: "Other points",
    high: "Match point against",
    definition: "A point that can cost Alcaraz the match, compared with its complement.",
  },
};

const digits = new Intl.NumberFormat("en-US");
const formatSigned = number => `${number >= 0 ? "+" : "−"}${Math.abs(number).toFixed(2)}`;
const span = (low, high) => `${formatSigned(low)} to ${formatSigned(high)}`;

function drawIntervals(rows) {
  // Shared −4 to +5 percentage-point scale keeps all situations comparable.
  const scale = value => 100 * (value + 4) / 9;
  const grid = [-4, -2, 0, 2, 4].map(value =>
    `<span class="drops-interval-tick" style="--x:${scale(value)}%">${value > 0 ? "+" : ""}${value}</span>`
  ).join("");
  return `<div class="drops-estimates">
    <p class="drops-interval-label">Difference in drops per 100 eligible strokes</p>
    ${rows.map(({ label, value, interval }, index) => `<div class="drops-estimate">
      <span class="drops-estimate-name">${label}</span>
      <div class="drops-estimate-track" aria-hidden="true" style="--zero:${scale(0)}%;--start:${scale(interval[0])}%;--end:${scale(interval[1])}%;--point:${scale(value)}%">
        <i></i><b class="${index === 0 ? "primary" : ""}"></b>
      </div>
      <span class="drops-estimate-value">${formatSigned(value)} <span>(${span(...interval)})</span></span>
    </div>`).join("")}
    <div class="drops-estimate drops-estimate-axis" aria-hidden="true"><span></span><div>${grid}</div><span></span></div>
  </div>`;
}

function pointMarks(marks) {
  const width = Math.max(120, marks.length * 10);
  const end = width - 8;
  const plotted = [...marks].map((mark, index) => {
    const x = 4 + index * end / Math.max(1, marks.length - 1);
    if (mark === "?") return `<path class="drop-mark-unknown" d="M${x - 2} 5l4 6m0 -6l-4 6"/>`;
    if (mark === "W") return `<circle class="drop-mark-won" cx="${x}" cy="8" r="3.1"/>`;
    if (mark === "L") return `<circle class="drop-mark-lost" cx="${x}" cy="8" r="2.9"/>`;
    return `<circle class="drop-mark-none" cx="${x}" cy="8" r="2.1"/>`;
  }).join("");
  return `<svg viewBox="0 0 ${width} 16" aria-hidden="true" preserveAspectRatio="none">${plotted}</svg>`;
}

export async function mountDrops(element, supplied) {
  const data = supplied ?? await fetch(new URL("./data/drops.json", import.meta.url)).then(response => {
    if (!response.ok) throw new Error(`Drop-shot data: HTTP ${response.status}`);
    return response.json();
  });
  element.innerHTML = `
    <header class="chapter-heading">
      <p class="chapter-kicker">Shot selection</p>
      <h2 class="chapter-title">The Drop Shot</h2>
      <p class="chapter-intro">When the score gets tight, does Carlos Alcaraz play short more often? It depends on what kind of pressure he’s under.</p>
    </header>
    <div class="drops-top">
      <article class="drops-analysis">
        <div class="drops-analysis-header">
          <h3>When he drops</h3>
          <label for="drops-situation">Score situation</label>
          <select id="drops-situation">${Object.entries(situations).map(([id, situation]) =>
            `<option value="${id}">${situation.name}</option>`).join("")}</select>
        </div>
        <div class="drops-comparison" aria-live="polite"></div>
      </article>
      <aside class="drops-feature">
        <div class="drops-feature-copy">
          <p class="drops-eyebrow">Roland Garros 2025 · Final</p>
          <h3>At 3–0 in the fifth-set tiebreak</h3>
          <p>Alcaraz played a forehand drop and won the point. The point was worth a ${data.anchor.leverage.toFixed(2)} percentage-point swing in the equal-strength score model.</p>
          <a class="drops-replay" href="#replay">Replay this point</a>
        </div>
      </aside>
    </div>
    <div class="drops-finals">
      <div class="drops-finals-header">
        <div>
          <p class="drops-eyebrow">Two five-set finals</p>
          <h3>Every drop, in order</h3>
          <p>Each row is a set and each mark is a point. Select a set to see how often Alcaraz went short and how often he won the point.</p>
        </div>
        <fieldset class="drops-match-picker">
          <legend>Final</legend>
          ${data.finals.map((match, index) =>
            `<label><input type="radio" name="drops-final" value="${index}" ${index === 0 ? "checked" : ""}><span>${match.label}</span></label>`).join("")}
        </fieldset>
      </div>
      <div class="drops-finals-grid">
        <div>
          <ul class="drops-key" aria-label="Chart legend">
            <li><i class="drop-key-won"></i>Drop, point won</li>
            <li><i class="drop-key-lost"></i>Drop, point lost</li>
            <li><i class="drop-key-none"></i>No initiating drop</li>
            <li><i class="drop-key-unknown">×</i>Shot unobserved</li>
          </ul>
          <div class="drops-set-rows" role="group" aria-label="Sets in selected final"></div>
        </div>
        <div class="drops-set-focus" aria-live="polite"></div>
      </div>
    </div>
    <details class="drops-method">
      <summary>Method and source</summary>
      <p>An attempt is Alcaraz’s first forehand or backhand drop from the baseline, including misses. Eligible strokes are nonreturn baseline drives, slices, lobs, and drops before either player uses a drop or drop volley. The finals strip excludes unobservable shot sequences from its rates and counts point outcomes after the drop.</p>
      <p>Rates compare the same match, serve or return status, and stroke-order group when each group contains both score situations. Counts show the raw contributing strokes. Percentile 95% intervals resample tournament editions. Score leverage uses the score before the point and gives both players a 65% chance of winning a service point.</p>
      <p>Chart selection is observational. Alternate weighting and dropping both featured finals put zero inside the interval for the main score-leverage result. Situational comparisons overlap and their intervals are unadjusted for multiple testing.</p>
      <p>2019–2026 pinned Alcaraz sample. Both finals were charted by Edo. <a href="${data.source.repository}/tree/${data.source.commit}">Match Charting Project snapshot</a> · <a href="https://github.com/vanshkumar/tennis-lab/blob/main/artifacts/alcaraz_drop_shots/results.md">Full Tennis Lab study</a> · <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a></p>
    </details>`;

  const comparison = element.querySelector(".drops-comparison");
  function showComparison(id) {
    const selected = data.comparisons.find(item => item.id === id);
    const { low, high, change, interval, counts, matches } = selected;
    const situation = situations[id];
    const rates = [low, high].map((value, index) => {
      const [drops, strokes] = counts[index];
      const label = index === 0 ? situation.low : situation.high;
      return `<div class="drops-rate">
        <div><span>${label}</span><strong>${value.toFixed(2)}</strong></div>
        <div class="drops-meter" aria-hidden="true"><i style="width:${100 * value / 6}%"></i></div>
        <small>${digits.format(drops)} drops / ${digits.format(strokes)} strokes</small>
      </div>`;
    }).join("");
    const estimates = [{ label: "Main estimate", value: change, interval }];
    if (id === "high_importance") {
      const labels = { equal_match: "Equal match weight", without_two_finals: "Without both finals" };
      for (const alternate of data.sensitivities) {
        estimates.push({ label: labels[alternate.variant], value: alternate.change, interval: alternate.interval });
      }
    }
    comparison.innerHTML = `
      <p class="drops-definition">${situation.definition}</p>
      <div class="drops-effect">
        <strong>${formatSigned(change)}</strong>
        <p>Difference in drops<br>per 100 eligible strokes</p>
      </div>
      <div class="drops-rates">${rates}</div>
      <div class="drops-sample"><span>${matches} matches with both situations</span><span>95% intervals in parentheses</span></div>
      ${drawIntervals(estimates)}`;
  }

  const finalRows = element.querySelector(".drops-set-rows");
  const focus = element.querySelector(".drops-set-focus");
  let finalIndex = 0;

  function selectSet(number) {
    const set = data.finals[finalIndex].sets[number - 1];
    finalRows.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.set) === number));
    });
    focus.innerHTML = `
      <p class="drops-eyebrow">${data.finals[finalIndex].label} · Set ${number}</p>
      <div class="drops-final-numbers">
        <p><strong>${set.attempts}</strong><span>initiating drops</span></p>
        <p><strong>${set.wins}</strong><span>points won after a drop</span></p>
      </div>
      <p class="drops-set-denominator">${set.observed} of ${set.marks.length} points have observable shots. ${(100 * set.attempts / set.observed).toFixed(1)} drops per 100 observable points.</p>`;
  }

  function showFinal(index) {
    finalIndex = index;
    finalRows.innerHTML = data.finals[index].sets.map(set =>
      `<button type="button" data-set="${set.number}" aria-pressed="false" aria-label="Set ${set.number}. ${set.attempts} drops, ${set.wins} subsequent points won.">
        <span>Set ${set.number}</span>${pointMarks(set.marks)}<b>${set.attempts}</b>
      </button>`
    ).join("");
    selectSet(5);
  }

  element.querySelector("#drops-situation").addEventListener("change", event => showComparison(event.target.value));
  element.querySelector(".drops-match-picker").addEventListener("change", event => showFinal(Number(event.target.value)));
  finalRows.addEventListener("click", event => {
    const button = event.target.closest("button[data-set]");
    if (button) selectSet(Number(button.dataset.set));
  });
  element.querySelector(".drops-replay").addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== "#replay") history.pushState({}, "", "#replay");
    const replay = document.getElementById("replay");
    replay.dispatchEvent(new CustomEvent("fullcourt:seek", { detail: data.anchor }));
    replay.scrollIntoView({ behavior: "instant" });
  });

  showComparison("high_importance");
  showFinal(0);
}
