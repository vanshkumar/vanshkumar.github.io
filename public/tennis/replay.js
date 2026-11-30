const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

const percentage = (value) => `${value.toFixed(1).replace(/\.0$/, "")}%`;
const surname = (name) => name.split(" ").at(-1);
const signedChange = (value) => Math.abs(value) < 0.05 ? "0.0 pp" : `${value < 0 ? "−" : "+"}${Math.abs(value).toFixed(1)} pp`;
const scoreText = (score, tiebreak) => tiebreak ? String(score) : ["0", "15", "30", "40", "AD"][score];

function plotReplay(svg, match) {
  const width = Math.round(svg.clientWidth) || 300;
  const height = Math.round(svg.clientHeight) || 200;
  const left = width < 430 ? 35 : 44;
  const right = width - 9;
  const top = 11;
  const bottom = height - 43;
  const mid = (top + bottom) / 2;
  const ribbon = bottom + 10;
  const total = match.points.length;
  const x = (index) => left + (right - left) * index / total;
  const y = (chance) => bottom - (bottom - top) * chance / 100;
  const chance = (index) => index ? match.points[index - 1].chance : match.openingChance;
  const coordinates = Array.from({length: total + 1}, (_, index) => `${x(index).toFixed(2)},${y(chance(index)).toFixed(2)}`);
  const line = `M${coordinates.join("L")}`;
  const area = `${line}L${right},${mid}H${left}Z`;
  const ticks = match.points.reduce((paths, point, index) => {
    const tickX = x(index + 0.5).toFixed(2);
    paths[point.winner] += `M${tickX},${ribbon}v6`;
    return paths;
  }, ["", ""]);
  const markers = match.moments.map(({point}) =>
    `<circle class="replay-plot-moment" cx="${x(point)}" cy="${y(chance(point))}" r="${width > 550 ? 4 : 3}"></circle>`
  ).join("");
  const bands = match.sets.map((set, i) => {
    const from = x(set.start - 1);
    const to = x(set.end);
    const midX = (from + to) / 2;
    const label = to - from > 66 ? `SET ${i + 1}` : `S${i + 1}`;
    return `
      <rect class="replay-plot-band" x="${from}" y="${top}" width="${to - from}" height="${bottom - top}" opacity="${i % 2 === 0 ? 0.46 : 0.87}"></rect>
      <line class="replay-plot-grid" x1="${from}" y1="${top}" x2="${from}" y2="${bottom}"></line>
      <text class="replay-plot-label" x="${midX}" y="${height - 6}" text-anchor="middle">${label}</text>`;
  }).join("");
  const grid = [100, 75, 50, 25, 0].map((percent) => {
    const lineY = y(percent);
    const label = percent % 50 === 0 ? `<text class="replay-plot-label" x="${left - 8}" y="${lineY + 4}" text-anchor="end">${percent}%</text>` : "";
    return `${label}<line class="replay-plot-grid ${percent === 50 ? "replay-plot-mid" : ""}" x1="${left}" y1="${lineY}" x2="${right}" y2="${lineY}"></line>`;
  }).join("");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = `
    <defs>
      <clipPath id="replay-upto-current"><rect x="${left}" y="0" width="0" height="${height}"></rect></clipPath>
      <clipPath id="replay-above-mid"><rect x="0" y="0" width="${width}" height="${mid}"></rect></clipPath>
      <clipPath id="replay-below-mid"><rect x="0" y="${mid}" width="${width}" height="${height - mid}"></rect></clipPath>
      <linearGradient id="replay-rise-gradient" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
        <stop offset="0%" stop-color="var(--lime)" stop-opacity="0.26"></stop>
        <stop offset="100%" stop-color="var(--lime)" stop-opacity="0.025"></stop>
      </linearGradient>
      <linearGradient id="replay-fall-gradient" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
        <stop offset="0%" stop-color="var(--cyan)" stop-opacity="0.025"></stop>
        <stop offset="100%" stop-color="var(--cyan)" stop-opacity="0.25"></stop>
      </linearGradient>
    </defs>
    ${bands}${grid}
    <path class="replay-plot-unplayed" d="${line}"></path>
    <g clip-path="url(#replay-upto-current)">
      <g clip-path="url(#replay-above-mid)">
        <path d="${area}" fill="url(#replay-rise-gradient)"></path>
        <path class="replay-plot-trace replay-plot-alcaraz" d="${line}"></path>
      </g>
      <g clip-path="url(#replay-below-mid)">
        <path d="${area}" fill="url(#replay-fall-gradient)"></path>
        <path class="replay-plot-trace replay-plot-opponent" d="${line}"></path>
      </g>
    </g>
    <g class="replay-plot-ticks">
      <path class="replay-plot-alcaraz" d="${ticks[0]}"></path>
      <path class="replay-plot-opponent" d="${ticks[1]}"></path>
    </g>
    ${markers}
    <line class="replay-plot-cursor" x1="${left}" y1="${top}" x2="${left}" y2="${ribbon + 8}"></line>
    <circle class="replay-plot-halo" r="8.5"></circle>
    <circle class="replay-plot-current" r="4.2"></circle>`;
  const playedRegion = svg.querySelector("#replay-upto-current rect");
  const cursor = svg.querySelector(".replay-plot-cursor");
  const dots = svg.querySelectorAll(".replay-plot-halo, .replay-plot-current");

  return {
    width, height,
    mark(index) {
      const currentX = x(index);
      const currentY = y(chance(index));
      playedRegion.setAttribute("width", currentX - left);
      cursor.setAttribute("x1", currentX);
      cursor.setAttribute("x2", currentX);
      for (const dot of dots) {
        dot.setAttribute("cx", currentX);
        dot.setAttribute("cy", currentY);
      }
    },
    select(clientX) {
      const bounds = svg.getBoundingClientRect();
      return Math.round(((clientX - bounds.left) * width / bounds.width - left) * total / (right - left));
    },
  };
}

function mountScoreboard(body, match) {
  const sections = match.sets.map((_, index) => {
    const set = index + 1;
    return `<th scope="col"><button class="replay-set-jump" type="button" data-set="${set}" aria-label="Jump to set ${set}">${set}</button></th>`;
  }).join("");
  const rows = match.players.map((name, player) => `
      <tr class="replay-player-${player}">
        <th scope="row"><span class="replay-serve-dot" aria-hidden="true"></span>${escapeHtml(surname(name))}</th>
        ${'<td class="replay-game-score"></td>'.repeat(match.sets.length)}
        <td class="replay-score-active-point"></td>
      </tr>`).join("");
  body.innerHTML = `
    <table class="replay-score-table" aria-label="Match score before the selected point">
      <caption>Score before point</caption>
      <thead><tr><th scope="col"><span class="replay-visually-hidden">Player</span></th>${sections}<th scope="col"></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  const jumpButtons = [...body.querySelectorAll(".replay-set-jump")];
  const pointHeading = body.querySelector("thead th:last-child");
  const playerRows = [...body.querySelectorAll("tbody tr")].map((row) => ({
    serveDot: row.querySelector(".replay-serve-dot"),
    games: [...row.querySelectorAll(".replay-game-score")],
    score: row.querySelector(".replay-score-active-point"),
  }));

  return (point) => {
    const round = point.set - 1;
    pointHeading.textContent = point.tiebreak ? "TB" : "PTS";
    jumpButtons.forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === round));
      button.parentElement.classList.toggle("replay-score-current", index === round);
    });
    playerRows.forEach(({serveDot, games, score}, player) => {
      serveDot.classList.toggle("is-serving", point.server === player);
      score.textContent = scoreText(point.score[player], point.tiebreak);
      games.forEach((cell, index) => {
        const set = match.sets[index];
        cell.textContent = index < round ? set.games[player] : index === round ? point.games[player] : "·";
        cell.classList.toggle("replay-score-current", index === round);
        cell.classList.toggle("replay-score-won", index < round && set.games[player] > set.games[1 - player]);
      });
    });
  };
}

function announcePoint(point, selected, match) {
  if (selected === 0) return `${match.players[point.server]} to serve first`;
  if (selected === match.points.length) return `${match.players[match.winner]} wins the match`;
  const pointWinner = match.players[point.winner];
  if (point.matchPoints.includes(1 - point.winner)) return `${pointWinner} saves match point`;
  if (selected === match.sets[point.set - 1].end) return `${pointWinner} wins set ${point.set}`;
  return `${pointWinner} wins the point`;
}

export async function mountReplay(element, data) {
  const sourceUrl = () => new URL("./data/replay.json", import.meta.url);
  element.innerHTML = `
    <div class="chapter-heading">
      <p class="chapter-kicker">Match replay</p>
      <h2 class="chapter-title" id="replay-title">The Replay</h2>
      <p class="chapter-intro">Four Alcaraz matches, mapped point by point. Scrub the score or jump to the moments that turned them.</p>
    </div>
    <div class="replay-content" aria-busy="true"><p role="status">Loading match charts…</p></div>`;
  element.setAttribute("aria-labelledby", "replay-title");
  const content = element.querySelector(".replay-content");
  try {
    if (!data) {
      const response = await fetch(sourceUrl());
      if (!response.ok) throw new Error("Match chart unavailable");
      data = await response.json();
    }
  } catch {
    content.setAttribute("aria-busy", "false");
    content.innerHTML = '<p role="alert">Couldn’t load the match charts. Reload the exhibit to try again.</p>';
    return;
  }

  const atlasMatchOrder = [
    "20230716-M-Wimbledon-F-Novak_Djokovic-Carlos_Alcaraz",
    "20250608-M-Roland_Garros-F-Jannik_Sinner-Carlos_Alcaraz",
    "20220907-M-US_Open-QF-Jannik_Sinner-Carlos_Alcaraz",
    "20250713-M-Wimbledon-F-Carlos_Alcaraz-Jannik_Sinner",
  ];
  data = {
    ...data,
    matches: atlasMatchOrder.map(id => data.matches.find(match => match.id === id)).filter(Boolean),
  };

  let match;
  let selected = 0;
  let timer = null;
  let plot;
  let updateScoreboard;
  let speed = 1;
  const source = data.source;
  const datasetUrl = `${source.repository}/tree/${source.commit}`;
  const modelText = `Both players win ${Math.round(data.model.servePointWinChance * 100)}% of their own service points in this equal-strength model. Each result updates the score, which determines the chance of winning the match. The ribbon gives each point equal width. Stroke counts include the in-play serve and charted return attempts. Double faults and penalties count as zero.`;
  content.innerHTML = `
    <div class="replay-matches" role="group" aria-label="Select a match">
      ${data.matches.map((entry, index) => `
        <button type="button" class="replay-match" data-match="${index}" aria-pressed="false">
          <span class="replay-match-year">${entry.year} <span>${escapeHtml(entry.surface)}</span></span>
          <strong>${escapeHtml(entry.event)}</strong>
          <span class="replay-match-player">${escapeHtml(surname(entry.players[0]))} vs ${escapeHtml(surname(entry.players[1]))}</span>
        </button>`).join("")}
    </div>
    <div class="replay-stage">
      <div class="replay-stage-head">
        <div class="replay-match-story">
          <p class="replay-match-venue"></p>
          <h3 class="replay-match-headline"></h3>
          <p class="replay-match-summary"></p>
          <a class="replay-match-video" target="_blank" rel="noopener" hidden></a>
        </div>
        <div class="replay-scoreboard"></div>
      </div>
      <div class="replay-plot-heading">
        <div>
          <p class="replay-plot-title">Alcaraz’s match-win chance</p>
          <p class="replay-plot-subtitle">Based on score alone. One tick per point.</p>
        </div>
        <div class="replay-plot-legend" aria-label="Point winner legend">
          <span class="replay-legend-alcaraz">Alcaraz</span>
          <span class="replay-legend-opponent"></span>
        </div>
      </div>
      <svg class="replay-plot" aria-hidden="true"></svg>
      <div class="replay-readout">
        <div class="replay-chance-card">
          <p class="replay-state-label replay-chance-label">After point</p>
          <div class="replay-chance-values"><strong class="replay-chance"></strong><span class="replay-change" title="Change in Alcaraz’s match-win chance, in percentage points"></span></div>
        </div>
        <div class="replay-point-card">
          <p class="replay-point-meta replay-state-label"></p>
          <p class="replay-point-result"></p>
          <p class="replay-point-detail"></p>
        </div>
      </div>
      <span class="replay-visually-hidden" role="status" aria-atomic="true" id="replay-screen-reader"></span>
      <div class="replay-controls">
        <button class="replay-play" type="button"><span class="replay-play-icon" aria-hidden="true"></span><span class="replay-play-text">Play</span></button>
        <div class="replay-step-controls" role="group" aria-label="Step through points">
          <button type="button" data-step="-1" aria-label="Previous point" title="Previous point"><span aria-hidden="true">−</span></button>
          <button type="button" data-step="1" aria-label="Next point" title="Next point"><span aria-hidden="true">+</span></button>
        </div>
        <label class="replay-visually-hidden" for="replay-scrub">Point in match</label>
        <input class="replay-scrub" id="replay-scrub" type="range" min="0" value="0" step="1">
        <label class="replay-visually-hidden" for="replay-speed">Playback speed</label>
        <select class="replay-speed" id="replay-speed">
          <option value="0.5">½×</option><option value="1" selected>1×</option><option value="2">2×</option>
        </select>
      </div>
    </div>
    <div class="replay-moments" role="group" aria-label="Jump to turning points"></div>
    <details class="replay-method">
      <summary>Method and match sources</summary>
      <div class="replay-method-body">
        <p>${escapeHtml(modelText)}</p>
        <p>Point scores and stroke observations come from matches charted by Edo for the <a href="${escapeHtml(datasetUrl)}" target="_blank" rel="noopener">Match Charting Project</a>, compiled by Jeff Sackmann and volunteer chart contributors. <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.</p>
        <p class="replay-match-sources"></p>
      </div>
    </details>`;
  content.setAttribute("aria-busy", "false");

  const find = (selector) => content.querySelector(selector);
  const scoreboard = find(".replay-scoreboard");
  const scrub = find(".replay-scrub");
  const play = find(".replay-play");
  const playText = find(".replay-play-text");
  const svg = find(".replay-plot");
  const moments = find(".replay-moments");
  const video = find(".replay-match-video");
  const chanceLabel = find(".replay-chance-label");
  const chanceReadout = find(".replay-chance");
  const changeReadout = find(".replay-change");
  const pointMeta = find(".replay-point-meta");
  const pointResult = find(".replay-point-result");
  const pointDetail = find(".replay-point-detail");
  const status = find("#replay-screen-reader");
  const stepBack = find('[data-step="-1"]');
  const stepForward = find('[data-step="1"]');

  function updatePlay() {
    play.classList.toggle("is-playing", timer !== null);
    playText.textContent = timer !== null ? "Pause" : selected === match.points.length ? "Replay" : "Play";
  }

  function pause() {
    if (timer !== null) clearInterval(timer);
    timer = null;
    updatePlay();
  }

  function seek(value, announce = true) {
    selected = Math.min(match.points.length, Math.max(0, Number(value)));
    const point = match.points[Math.max(0, selected - 1)];
    const before = selected > 1 ? match.points[selected - 2].chance : match.openingChance;
    const chance = selected > 0 ? point.chance : match.openingChance;
    const change = chance - before;
    const moment = match.moments.find((item) => item.point === selected);
    const result = announcePoint(point, selected, match);
    const strokeCount = point.strokes ? `${point.strokes} coded stroke${point.strokes === 1 ? "" : "s"}` : "";
    const drop = point.dropBy.length > 0 ? `Drop shot by ${point.dropBy.map((i) => surname(match.players[i])).join(" and ")}` : "";
    const details = [point.ending, strokeCount, drop].filter(Boolean).join(" · ");
    const stakes = selected && point.leverage >= 12 ? ` Win or lose this point, and the match-win estimates are ${point.leverage.toFixed(1)} percentage points apart.` : "";

    updateScoreboard(point);
    chanceLabel.textContent = selected ? "After point" : "Opening chance";
    chanceReadout.textContent = percentage(chance);
    changeReadout.textContent = selected ? signedChange(change) : "";
    changeReadout.classList.toggle("is-negative", change < 0);
    pointMeta.textContent = selected ? `Set ${point.set} · Point ${selected} of ${match.points.length}${point.tiebreak ? " · Tiebreak" : ""}` : "Opening serve";
    pointResult.textContent = moment?.label ?? result;
    pointDetail.textContent = moment ? moment.detail + stakes : (selected ? details || result : "Select a point or start playback.");
    for (const button of moments.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.point) === selected));
    }
    scrub.value = selected;
    scrub.setAttribute("aria-valuetext", selected ? `Point ${selected} of ${match.points.length}, set ${point.set}` : "Before first point");
    scrub.style.setProperty("--replay-progress", `${selected / match.points.length * 100}%`);
    stepBack.disabled = selected <= 0;
    stepForward.disabled = selected >= match.points.length;
    if (announce) {
      const score = point.score.map((value) => scoreText(value, point.tiebreak)).join(" to ");
      status.textContent = `${pointMeta.textContent}. Score before point: ${point.games.join(" to ")} games, ${score}. ${match.players[point.server]} serving. ${result}. Alcaraz match chance ${percentage(chance)}.`;
    }
    plot.mark(selected);
    updatePlay();
  }

  function start() {
    if (selected === match.points.length) seek(0);
    timer = setInterval(() => {
      const next = selected + 1;
      const last = next === match.points.length;
      seek(next, last);
      if (last) pause();
    }, 145 / speed);
    updatePlay();
  }

  function changeMatch(index, position) {
    if (match) pause();
    match = data.matches[index];
    for (const button of content.querySelectorAll(".replay-match")) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.match) === index));
    }
    find(".replay-match-venue").textContent = `${match.venue} · ${match.round}`;
    find(".replay-match-headline").textContent = match.headline;
    find(".replay-match-summary").textContent = match.summary;
    find(".replay-legend-opponent").textContent = surname(match.players[1]);
    video.hidden = !match.video;
    if (match.video) {
      [video.textContent, video.href] = match.video;
    }
    const matchUrl = `https://www.tennisabstract.com/charting/${match.id}.html`;
    const links = [
      ["Point chart", matchUrl],
      ["Match recap", match.recap],
    ];
    find(".replay-match-sources").innerHTML = links.map(([label, href]) =>
      `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`,
    ).join(" <span aria-hidden=\"true\">·</span> ");
    moments.innerHTML = match.moments.map((moment) => `
      <button class="replay-moment" type="button" data-point="${moment.point}" aria-pressed="false">
        <span class="replay-moment-point">Set ${match.points[moment.point - 1].set} · Point ${moment.point}</span>
        <strong>${escapeHtml(moment.label)}</strong>
      </button>`).join("");
    scrub.max = match.points.length;
    updateScoreboard = mountScoreboard(scoreboard, match);
    plot = plotReplay(svg, match);
    seek(position ?? match.focus);
  }

  content.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.match !== undefined) {
      changeMatch(Number(button.dataset.match));
    } else if (button.dataset.step) {
      pause();
      seek(selected + Number(button.dataset.step));
    } else if (button.dataset.point) {
      pause();
      seek(Number(button.dataset.point));
    } else if (button.dataset.set) {
      pause();
      seek(match.sets[Number(button.dataset.set) - 1].start);
    } else if (button === play) {
      if (timer === null) start();
      else pause();
    }
  });
  scrub.addEventListener("input", () => {
    pause();
    seek(scrub.value);
  });
  svg.addEventListener("click", (event) => {
    pause();
    seek(plot.select(event.clientX));
  });
  find(".replay-speed").addEventListener("change", (event) => {
    speed = Number(event.target.value);
    if (timer !== null) {
      pause();
      start();
    }
  });
  element.addEventListener("fullcourt:seek", (event) => {
    const index = data.matches.findIndex((entry) => entry.id === event.detail?.matchId);
    const point = event.detail?.point;
    if (index === -1 || !Number.isInteger(point)) return;
    changeMatch(index, point);
    scrub.focus({preventScroll: true});
  });
  changeMatch(0);
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(() => {
      if (!svg.clientWidth || !svg.clientHeight || (plot.width === svg.clientWidth && plot.height === svg.clientHeight)) return;
      plot = plotReplay(svg, match);
      plot.mark(selected);
    }).observe(svg);
  }
}
