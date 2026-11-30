const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));
const pct = value => Number(value).toFixed(1).replace(/\.0$/, "") + "%";
const matchPct = value => {
  if (value > 0 && value < 0.05) return "<0.1%";
  if (value < 100 && value > 99.95) return ">99.9%";
  return pct(value);
};

const surname = player => player.split(" ").at(-1);
const tennisPoint = (value, tiebreak) => tiebreak ? value : ["0", "15", "30", "40", "AD"][value];

async function readData(file) {
  const result = await fetch(new URL(`./data/${file}.json`, import.meta.url));
  if (!result.ok) throw new Error(`${file}: HTTP ${result.status}`);
  return result.json();
}

function link(item) {
  return `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.label)}</a>`;
}

function scorecard(match) {
  return `<table class="legend-final-score" aria-label="Final score, in set order">
    <thead class="legend-sr"><tr><th scope="col">Player</th>${match.sets.map(
      (_, index) => `<th scope="col">Set ${index + 1}</th>`
    ).join("")}</tr></thead>
    <tbody>${match.players.map((name, player) => `<tr>
      <th scope="row">${esc(name)}${player === match.winner ? '<span class="legend-win">WIN</span>' : ""}</th>
      ${match.sets.map(set => {
        const game = set.games[player];
        const opponent = set.games[1 - player];
        return `<td class="${game > opponent ? "won-set" : ""}">${game}${set.tiebreak ? `<small>${set.tiebreak[player]}</small>` : ""}</td>`;
      }).join("")}
    </tr>`).join("")}</tbody>
  </table>`;
}

function scoringRule(match) {
  const final = match.decidingTiebreak;
  return final
    ? `The deciding-set rules called for a first-to-${final.target} tiebreak at ${final.at}–${final.at}, with a two-point margin.`
    : "There was no deciding-set tiebreak. The winner needed a two-game cushion.";
}

function makeTrace(svg, match, chapters) {
  const width = Math.max(265, Math.floor(svg.getBoundingClientRect().width));
  const height = Math.max(235, Math.floor(svg.getBoundingClientRect().height));
  const left = width < 430 ? 32 : 43;
  const right = width - 12;
  const top = 15;
  const bottom = height - 50;
  const mid = (top + bottom) / 2;
  const count = match.points.length;
  const x = index => left + (right - left) * index / count;
  const y = chance => bottom - (bottom - top) * chance / 100;
  const chance = index => index ? match.points[index - 1].chance : match.openingChance;
  const path = Array.from({ length: count + 1 }, (_, index) =>
    `${x(index).toFixed(2)},${y(chance(index)).toFixed(2)}`).join("L");
  const winnerMarks = ["", ""];
  for (const [index, point] of match.points.entries()) {
    winnerMarks[point.winner] += `M${x(index + 0.5).toFixed(2)},${bottom + 11}v7`;
  }
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = `
    <defs>
      <linearGradient id="legend-probability-fill" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#e5fa62" stop-opacity="0.35"/>
        <stop offset="0.5" stop-color="#e5fa62" stop-opacity="0.06"/>
        <stop offset="1" stop-color="#7be2fb" stop-opacity="0.27"/>
      </linearGradient>
      <clipPath id="legend-probability-mask"><rect x="${left}" y="0" width="0" height="${bottom + 3}"/></clipPath>
    </defs>
    ${match.sets.map((set, index) => {
      const a = x(set.start - 1);
      const b = x(set.end);
      return `<rect x="${a}" y="${top}" width="${b - a}" height="${bottom - top}" class="legend-plot-bg ${index % 2 ? "alternating" : ""}"/>
        <line x1="${a}" x2="${a}" y1="${top}" y2="${bottom}" class="legend-plot-rule"/>
        <text x="${(a + b) / 2}" y="${height - 12}" class="legend-plot-label" text-anchor="middle">${width < 460 ? "S" : "SET "}${index + 1}</text>`;
    }).join("")}
    ${[0, 25, 50, 75, 100].map(level => `
      <line x1="${left}" x2="${right}" y1="${y(level)}" y2="${y(level)}" class="legend-plot-rule ${level === 50 ? "even" : ""}"/>
      ${level % 50 === 0 ? `<text x="${left - 6}" y="${y(level) + 4}" text-anchor="end" class="legend-plot-label">${level}%</text>` : ""}
    `).join("")}
    <path d="M${path}" class="legend-plot-full"/>
    <g clip-path="url(#legend-probability-mask)">
      <path d="M${path}L${right},${mid}H${left}Z" fill="url(#legend-probability-fill)"/>
      <path d="M${path}" class="legend-plot-trace"/>
    </g>
    <path d="${winnerMarks[0]}" class="legend-plot-win-a"/><path d="${winnerMarks[1]}" class="legend-plot-win-b"/>
    ${chapters.map(chapter => `<circle cx="${x(chapter.pointNumber)}" cy="${y(chance(chapter.pointNumber))}" r="3.6" class="legend-plot-chapter"/>`).join("")}
    <line class="legend-plot-cursor" y1="${top}" y2="${bottom + 18}"/>
    <circle class="legend-plot-cursor-ball" r="4.5"/>`;
  const mask = svg.querySelector("#legend-probability-mask rect");
  const cursor = svg.querySelector(".legend-plot-cursor");
  const ball = svg.querySelector(".legend-plot-cursor-ball");
  return {
    paint(index) {
      mask.setAttribute("width", x(index) - left + 0.5);
      cursor.setAttribute("x1", x(index));
      cursor.setAttribute("x2", x(index));
      ball.setAttribute("cx", x(index));
      ball.setAttribute("cy", y(chance(index)));
    },
    indexAt(viewX) {
      return Math.round((viewX - left) * count / (right - left));
    },
  };
}

const METRICS = {
  all: { label: "All points", unit: "points won", take: () => true },
  first: { label: "First-serve points", unit: "first-serve points won", take: (point, player) => point.server === player && point.serveNumber === 1 },
  second: { label: "Second-serve points", unit: "second-serve points won", take: (point, player) => point.server === player && point.serveNumber === 2 },
  return: { label: "Return points", unit: "return points won", take: (point, player) => point.server !== player },
  break: { label: "Break points", unit: "break points converted", take: (point, player) => point.breakPoint === player },
  rally: { label: "9+ stroke points", unit: "9+ stroke points won", take: point => Number.isInteger(point.strokes) && point.strokes >= 9 },
};


function renderPicker(element, stories) {
  element.innerHTML = `<div class="legend-picker-title"><p class="legend-kicker">2001–2025</p>
    <h2>Choose a match</h2></div>
    <div class="legend-picker" role="group" aria-label="Classic match">
      ${stories.map(story => `<button type="button" data-story="${esc(story.id)}" data-surface="${esc(story.surface.toLowerCase())}" aria-pressed="false">
        <span>${esc(story.event)} · ${story.year}</span>
        <strong>${story.match.players.map(surname).map(esc).join(" <i>v</i> ")}</strong>
      </button>`).join("")}
    </div>`;
}

function renderCover(element, story) {
  const { match } = story;
  element.dataset.surface = story.surface.toLowerCase();
  element.dataset.court = match.event === "Roland Garros" ? "paris"
    : match.event === "Wimbledon" && match.year !== 2008 ? "grass-day" : "";
  element.innerHTML = `<div class="page-width legend-cover-inner">
    <p class="legend-kicker">${esc(story.event)} · ${story.year} · Men’s final</p>
    <h1 id="match-title">${esc(story.title)}</h1>
    <p class="legend-matchup">${match.players.map(esc).join(' <i>vs</i> ')}</p>
    <p class="legend-dek">${esc(story.dek)}</p>
    <a class="primary-action" href="#timeline">Explore the turning points</a>
    </div>
    <div class="page-width legend-cover-caption">
      <span>${esc(story.surface)} court</span>
      ${story.duration ? `<span>${esc(story.duration)}</span>` : ""}
      <span>${match.points.length} charted points</span>
    </div>`;
}

function matchFilm(match) {
  if (match.id !== "20250608-M-Roland_Garros-F-Jannik_Sinner-Carlos_Alcaraz") return "";
  const film = window.fullCourtMedia ?? {
    video: "./assets/match-film.mp4",
    poster: "./assets/match-film-poster.webp",
  };
  return `<section class="legend-section legend-film" aria-labelledby="legend-film-title">
    <div class="legend-film-copy">
      <p class="legend-kicker">23-second data film</p>
      <h2 id="legend-film-title">Three chances to end it</h2>
      <p>From 0–40 on Alcaraz’s serve to the deciding tiebreak. A silent animation of the score and its stakes.</p>
      <details class="legend-method">
        <summary>Film transcript</summary>
        <p>Alcaraz serves at 3–5, 0–40 in the fourth set. His match-win chance in the score model is 0.9%. The first save takes it to 1.4%, the second to 2.1%, and the third to 3.3%. Back at deuce, he holds, wins the fourth-set tiebreak 7–3, and takes the deciding tiebreak 10–2.</p>
      </details>
    </div>
    <video controls playsinline preload="none" width="1280" height="720" src="${film.video}" poster="${film.poster}" aria-label="Animated score replay of the final’s three saved championship points"></video>
  </section>`;
}

function renderRoom(element, story, next) {
  const { match } = story;
  const [player, opponent] = match.players.map(surname).map(esc);
  element.innerHTML = `
    <div class="legend-context">
      <div class="legend-stakes">
        <p class="legend-kicker">What was at stake</p>
        <p>${esc(story.stakes)}</p>
      </div>
      ${scorecard(match)}
    </div>
    <section id="timeline" class="legend-section" aria-labelledby="legend-timeline-title">
      <header class="legend-section-heading">
        <p class="legend-kicker">The match in motion</p>
        <h2 id="legend-timeline-title">Where it turned</h2>
        <p>Pick a moment, or scrub through every point.</p>
      </header>
      <div class="legend-beats" role="group" aria-label="Turning points">
        ${story.chapters.map((chapter, index) => `<button type="button" data-beat="${index}" aria-pressed="false">
          <span>Set ${match.points[chapter.pointNumber - 1].set} · Point ${chapter.pointNumber}</span>
          <strong>${esc(chapter.title)}</strong>
        </button>`).join("")}
      </div>
      <div class="legend-replay">
      <div class="legend-plot-panel">
          <div class="legend-plot-header">
            <div><p class="legend-kicker">Score-only model</p><h3>${player}’s win chance</h3></div>
            <div class="legend-chance"><strong>—</strong><span></span></div>
          </div>
          <svg class="legend-plot" role="img" aria-label="${player}’s score-based chance of winning after each point"></svg>
          <div class="legend-plot-key">
            <span class="legend-key-a">${player} won the point</span>
            <span class="legend-key-b">${opponent} won the point</span>
          </div>
          <div class="legend-transport">
            <button type="button" class="legend-play" aria-pressed="false">Play</button>
            <button type="button" data-step="-1" aria-label="Previous point">−</button>
            <button type="button" data-step="1" aria-label="Next point">+</button>
            <div class="legend-seek">
              <label for="legend-scrub">Point <output id="legend-point-number">1</output> of ${match.points.length}</label>
              <input type="range" id="legend-scrub" min="1" max="${match.points.length}" value="1" step="1">
            </div>
          </div>
          <div class="legend-set-jumps" role="group" aria-label="Jump to set">
            ${match.sets.map((set, index) => `<button type="button" data-set-start="${set.start}">Set ${index + 1}</button>`).join("")}
          </div>
        </div>
        <article class="legend-story-panel" aria-label="Selected turning point">
          <div class="legend-story-copy"></div>
          <div class="legend-point-readout">
            <p class="legend-kicker">Score before this point</p>
            <div class="legend-point-column-labels"><span class="legend-point-set"></span><span>Games</span><span>Points</span></div>
            <div class="legend-point-rows"></div>
            <p class="legend-point-outcome" aria-live="off"></p>
            <a class="legend-point-link" href="#timeline">Link to this point</a>
          </div>
        </article>
      </div>
      <div class="legend-fork" aria-label="The two score outcomes of the selected point">
        <div><p class="legend-kicker">One point, two outcomes</p><p>How the score model changes with the winner of this point.</p></div>
        <div class="legend-fork-results"></div>
      </div>
      <details class="legend-method">
        <summary>How the win chance works</summary>
        <p>Both players start on equal terms and win 65% of their service points. The model applies each match’s actual scoring rules to the score after a point. The trace measures what the score alone implies, without player ratings, fatigue, or court conditions.</p>
        <p>${scoringRule(match)}</p>
      </details>
      <div class="legend-game-tape"></div>
    </section>
    ${matchFilm(match)}
    <section id="tactics" class="legend-section legend-tactics" aria-labelledby="legend-tactics-title">
      <header class="legend-section-heading">
        <p class="legend-kicker">Inside the points</p>
        <h2 id="legend-tactics-title">${esc(story.tactic?.title ?? "Who had the edge?")}</h2>
        <p>${esc(story.tactic?.body ?? "Compare the service, return, and rally points the two players won.")}</p>
      </header>
      <div class="legend-tactics-panel">
        <div class="legend-filter">
          <label>Point type<select class="legend-metric">${Object.entries(METRICS).map(
            ([key, metric]) => `<option value="${key}" ${key === (story.tactic?.metric ?? "all") ? "selected" : ""}>${metric.label}</option>`
          ).join("")}</select></label>
          <label>Sets<select class="legend-metric-set"><option value="all">Whole match</option>${match.sets.map(
            (_, index) => `<option value="${index + 1}">Set ${index + 1}</option>`
          ).join("")}</select></label>
        </div>
        <div class="legend-tactics-results" aria-live="polite"></div>
        <div class="legend-set-comparison"></div>
        <p class="legend-tactics-note">Stroke counts include the legal serve. Serve-number and stroke filters use points with the relevant shot coding. Break chances exclude tiebreaks.</p>
      </div>
    </section>
    <section class="legend-section legend-references" aria-label="Match footage and reporting">
      <div><p class="legend-kicker">The match archive</p>
        <h2>Watch and read</h2>
        <ul>${(story.videos ?? []).map(item => `<li>${link(item)}</li>`).join("")}
          ${story.sources.map(item => `<li>${link(item)}</li>`).join("")}
          <li>${link({ label: `Point chart · ${match.source.chartedBy}`, url: `https://www.tennisabstract.com/charting/${match.id}.html` })}</li>
        </ul>
        <details class="legend-method">
          <summary>Point coverage and score validation</summary>
          <p>${match.points.length} scoring transitions verified against the final result. Stroke sequences are usable for ${match.observedShotPoints} of those points.</p>
          ${match.scoreOrientation.reversedPointScores.length ? `<p>The original chart reverses the expected score order on points ${match.scoreOrientation.reversedPointScores.map(item => item.point).join(", ")}. Those rows were reoriented using the recorded server and adjacent points.</p>` : ""}
          <p>Source file ${esc(match.source.pointsFile)}. The pinned source records and build checksums are kept with the Tennis Lab exhibit.</p>
        </details>
      </div>
      <div class="legend-next">
        <p class="legend-kicker">Next match</p>
        <button type="button" data-story="${esc(next.id)}">${esc(next.event)} ${next.year}
          <strong>${next.match.players.map(surname).map(esc).join(" v ")}</strong>
        </button>
        <p><a href="#matches">See all matches</a></p>
      </div>
    </section>`;
}


function installRoom(room, story, mountGameTape) {
  const { match, chapters } = story;
  const svg = room.querySelector(".legend-plot");
  const input = room.querySelector("#legend-scrub");
  const label = room.querySelector("#legend-point-number");
  const play = room.querySelector(".legend-play");
  const chance = room.querySelector(".legend-chance");
  const copy = room.querySelector(".legend-story-copy");
  const pointRows = room.querySelector(".legend-point-rows");
  const pointSet = room.querySelector(".legend-point-set");
  const outcome = room.querySelector(".legend-point-outcome");
  const pointLink = room.querySelector(".legend-point-link");
  const fork = room.querySelector(".legend-fork-results");
  const beats = Array.from(room.querySelectorAll("[data-beat]"));
  const setJumps = Array.from(room.querySelectorAll("[data-set-start]"));
  const steps = Array.from(room.querySelectorAll("[data-step]"));
  const sourceById = new Map(story.sources.map(source => [source.id, source]));
  const metric = room.querySelector(".legend-metric");
  const metricSet = room.querySelector(".legend-metric-set");
  const results = room.querySelector(".legend-tactics-results");
  const sets = room.querySelector(".legend-set-comparison");
  const count = match.points.length;
  let geometry;
  let index = chapters[0].pointNumber;
  let activeChapter = -1;
  let timer;
  const tape = mountGameTape(room.querySelector(".legend-game-tape"), match, pointNumber => {
    pause();
    seek(pointNumber);
  });

  function pause() {
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
    play.textContent = index === count ? "Replay" : "Play";
    play.setAttribute("aria-pressed", "false");
  }

  function showChapter(chapterIndex) {
    if (chapterIndex === activeChapter) return;
    activeChapter = chapterIndex;
    const chapter = chapters[chapterIndex];
    beats.forEach((button, position) => button.setAttribute("aria-pressed", String(position === chapterIndex)));
    const refs = (chapter.sourceIds ?? []).map(id => sourceById.get(id)).filter(Boolean);
    copy.innerHTML = `<p class="legend-kicker">Set ${match.points[chapter.pointNumber - 1].set} · Point ${chapter.pointNumber}</p>
      <h3>${esc(chapter.title)}</h3><p>${esc(chapter.body)}</p>
      ${refs.length ? `<p class="legend-story-refs">${refs.map(link).join(" · ")}</p>` : ""}`;
  }

  function seek(requested) {
    index = Math.max(1, Math.min(count, requested));
    const point = match.points[index - 1];
    const before = index === 1 ? match.openingChance : match.points[index - 2].chance;
    const change = point.chance - before;
    const nearestChapter = chapters.findLastIndex(chapter => chapter.pointNumber <= index);
    if (timer === undefined) play.textContent = index === count ? "Replay" : "Play";
    geometry?.paint(index);
    tape.sync(index);
    showChapter(Math.max(0, nearestChapter));
    input.value = index;
    label.value = index;
    input.setAttribute("aria-valuetext", `Point ${index} of ${count}, set ${point.set}`);
    chance.querySelector("strong").textContent = matchPct(point.chance);
    chance.querySelector("span").textContent = Math.abs(change) < 0.05
      ? "0.0 pp this point" : `${change > 0 ? "+" : "−"}${Math.abs(change).toFixed(1)} pp this point`;
    steps[0].disabled = index === 1;
    steps[1].disabled = index === count;
    for (const [position, button] of setJumps.entries()) {
      button.classList.toggle("current", position + 1 === point.set);
    }
    pointSet.textContent = `Set ${point.set}${point.tiebreak ? " · Tiebreak" : ""}`;
    pointRows.innerHTML = match.players.map((name, player) => {
      const score = tennisPoint(point.score[player], point.tiebreak);
      return `<div>
        <span class="legend-player legend-player-${player}">${esc(surname(name))}${point.server === player ? '<i>serving</i>' : ""}</span>
        <span aria-label="${point.games[player]} games">${point.games[player]}</span>
        <strong aria-label="${score} point score">${score}</strong>
      </div>`;
    }).join("");
    const note = [
      point.ending,
      Number.isInteger(point.strokes) && point.strokes > 1 ? `${point.strokes} strokes` : null,
      point.matchPoints?.length ? "Championship point" : null,
    ].filter(Boolean).map(esc).join(" · ");
    outcome.innerHTML = `<strong>${esc(surname(match.players[point.winner]))} won the point.</strong>${note ? `<br>${note}` : ""}`;
    pointLink.href = `#${story.id}@${index}`;
    // The match data stores the actual post-point chance and the gap between outcomes.
    const counterfactual = point.chance + (point.winner === 0 ? -point.leverage : point.leverage);
    const alternatives = [0, 1].map(player => {
      const actual = point.winner === player;
      const value = actual ? point.chance : Math.max(0, Math.min(100, counterfactual));
      return `<div class="legend-fork-option ${actual ? "actual" : ""}">
        <span>${esc(surname(match.players[player]))} wins point${actual ? " · actual" : ""}</span>
        <strong>${esc(matchPct(value))}</strong></div>`;
    });
    fork.innerHTML = `<p>${esc(surname(match.players[0]))}’s match-win chance was <strong>${esc(matchPct(before))}</strong> before the point.</p>${alternatives.join("")}`;
  }

  function measure(points, spec, player) {
    const eligible = points.filter(point => spec.take(point, player));
    const won = eligible.filter(point => point.winner === player).length;
    return { won, eligible: eligible.length, share: eligible.length ? won / eligible.length * 100 : null };
  }

  function showMetrics() {
    const spec = METRICS[metric.value];
    const chosenSet = metricSet.value;
    const points = chosenSet === "all" ? match.points : match.points.filter(point => point.set === Number(chosenSet));
    results.innerHTML = match.players.map((name, player) => {
      const { won, eligible, share } = measure(points, spec, player);
      const formatted = share === null ? "—" : pct(share);
      const counts = eligible ? `${won} / ${eligible} ${spec.unit}` : "No eligible points";
      return `<div class="legend-stat-row legend-stat-${player}">
        <span>${esc(name)}</span><strong>${formatted}</strong>
        <div class="legend-stat-bar" aria-hidden="true"><i style="width:${share ?? 0}%"></i></div>
        <small>${counts}</small>
      </div>`;
    }).join("");
    const metricsBySet = match.sets.map((set, number) => {
      const slice = match.points.slice(set.start - 1, set.end);
      const pair = [0, 1].map(player => measure(slice, spec, player));
      return `<tr class="${chosenSet === String(number + 1) ? "current" : ""}">
        <th scope="row">Set ${number + 1}</th>
        ${pair.map(({ won, eligible, share }, player) => `<td class="legend-set-color-${player}" style="--intensity:${(share ?? 0) / 100 * 32}%">
          <strong>${share === null ? "—" : pct(share)}</strong> <span>${won}/${eligible}</span></td>`).join("")}
      </tr>`;
    }).join("");
    sets.innerHTML = `<table aria-label="Set-by-set metric breakdown"><caption>By set</caption>
      <thead><tr><th scope="col">Set</th>${match.players.map(name => `<th scope="col">${esc(surname(name))}</th>`).join("")}</tr></thead>
      <tbody>${metricsBySet}</tbody></table>`;
  }

  geometry = makeTrace(svg, match, chapters);
  const resize = new ResizeObserver(() => {
    geometry = makeTrace(svg, match, chapters);
    geometry.paint(index);
  });
  resize.observe(svg);
  input.addEventListener("input", () => { pause(); seek(Number(input.value)); });
  play.addEventListener("click", () => {
    if (timer !== undefined) return pause();
    if (index === count) seek(1);
    play.textContent = "Pause";
    play.setAttribute("aria-pressed", "true");
    timer = setInterval(() => {
      seek(index + 1);
      if (index === count) pause();
    }, 145);
  });
  svg.addEventListener("click", event => {
    pause();
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const position = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    seek(geometry.indexAt(position.x));
  });
  beats.forEach((button, position) => button.addEventListener("click", () => {
    pause();
    seek(chapters[position].pointNumber);
  }));
  steps.forEach(button => button.addEventListener("click", () => { pause(); seek(index + Number(button.dataset.step)); }));
  setJumps.forEach(button => button.addEventListener("click", () => { pause(); seek(Number(button.dataset.setStart)); }));
  metric.addEventListener("change", showMetrics);
  metricSet.addEventListener("change", showMetrics);
  seek(index);
  showMetrics();
  return {
    dispose() {
      pause();
      resize.disconnect();
    },
    seekTo(pointNumber) {
      pause();
      seek(pointNumber);
    },
  };
}

export async function mountLegends(root, supplied, mountGameTape) {
  const [editorial, replayData] = await Promise.all([
    supplied?.stories ?? readData("stories"),
    supplied?.replay ?? readData("replay"),
  ]);
  const matchById = new Map(replayData.matches.map(match => [match.id, match]));
  const stories = editorial.stories.map(story => ({ ...story, match: matchById.get(story.matchId) }));
  if (!stories.length || stories.some(story => !story.match)) throw new Error("Missing point data for a match story");
  const picker = root.querySelector("#matches");
  const cover = root.querySelector("#cover");
  const room = document.createElement("article");
  room.className = "legend-room page-width";
  root.querySelector(".legend-poster").before(room);
  renderPicker(picker, stories);
  let currentStory;
  let roomController;

  function select(id, scrollToCover) {
    const selected = stories.find(story => story.id === id);
    if (!selected || selected === currentStory) return;
    roomController?.dispose();
    currentStory = selected;
    const next = stories[(stories.indexOf(selected) + 1) % stories.length];
    for (const button of picker.querySelectorAll("button[data-story]")) {
      button.setAttribute("aria-pressed", String(button.dataset.story === id));
    }
    renderCover(cover, selected);
    renderRoom(room, selected, next);
    roomController = installRoom(room, selected, mountGameTape);
    document.title = `${selected.event} ${selected.year} | Full Court`;
    if (scrollToCover) {
      cover.scrollIntoView({ behavior: "instant" });
      const title = cover.querySelector("h1");
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }

  root.addEventListener("click", event => {
    const button = event.target.closest("button[data-story]");
    if (!button) return;
    history.pushState({}, "", `#${button.dataset.story}`);
    select(button.dataset.story, true);
  });

  function readLocation(initial = false) {
    const hash = location.hash.slice(1);
    const [id, target] = hash.split("@");
    const selected = stories.find(story => story.id === id);
    if (selected) {
      const pointNumber = Number(target);
      const validPoint = Number.isInteger(pointNumber) && pointNumber >= 1 && pointNumber <= selected.match.points.length;
      select(selected.id, !initial && !validPoint);
      if (validPoint) {
        roomController.seekTo(pointNumber);
        document.getElementById("timeline").scrollIntoView({ behavior: "instant" });
      }
      return;
    }
    if (initial || !hash) select(stories[0].id, !initial);
    if (initial) document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
  }

  window.addEventListener("hashchange", () => readLocation());
  readLocation(true);
}
