const roundNames = {
  R128: "First round",
  R64: "Second round",
  R32: "Third round",
  R16: "Fourth round",
  QF: "Quarterfinal",
  SF: "Semifinal",
  F: "Final",
};
const number = new Intl.NumberFormat("en-US");
const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const swColors = {
  field: "#0a1422",
  line: "#263b50",
  soft: "#8ea5bb",
  ink: "#f5f7f4",
  cyan: "#7be2fb",
  lime: "#e5fa62",
  font: '"IBM Plex Mono", ui-monospace, monospace',
};

function addOptions(select, entries) {
  for (const [value, label] of entries) select.add(new Option(label, value));
}

function summarise(data, filters) {
  const [firstYear, lastYear] = filters.era;
  const yearBins = Array.from(
    { length: lastYear - firstYear + 1 },
    () => new Array(data.metadata.binCount).fill(0)
  );
  const totals = { matches: 0, ties: 0, upsets: 0, expected: 0, heavyMatchups: 0, heavyUpsets: 0 };
  const matchesFilters = (row) => (
    row.year >= firstYear && row.year <= lastYear
    && (!filters.tour || filters.tour === row.tour)
    && (!filters.slam || filters.slam === row.slam)
    && (!filters.round || filters.round === row.round)
  );
  for (const group of data.groups) {
    if (!matchesFilters(group)) continue;
    for (const field of Object.keys(totals)) totals[field] += group[field];
    const bins = yearBins[group.year - firstYear];
    for (let i = 0; i < group.bins.length; i += 2) bins[group.bins[i]] += group.bins[i + 1];
  }
  return { totals, yearBins, firstYear, lastYear, landmarks: data.landmarks.filter(matchesFilters) };
}

function renderPlot(ctx, width, height, view, selection = {}) {
  const { firstYear, lastYear, yearBins, landmarks } = view;
  const left = width < 440 ? 38 : 47;
  const right = width < 440 ? 14 : 21;
  const top = 18;
  const bottom = height - 31;
  const years = yearBins.length;
  const binCount = yearBins[0].length;
  const plotWidth = width - left - right;
  const plotHeight = bottom - top;
  const cellWidth = plotWidth / years;
  const cellHeight = plotHeight / binCount;
  const xAt = (year) => left + (year - firstYear + 0.5) * cellWidth;
  const yAt = (chance) => bottom - chance * plotHeight;

  ctx.fillStyle = swColors.field;
  ctx.fillRect(0, 0, width, height);
  const fill = ctx.createLinearGradient(0, top, 0, bottom);
  fill.addColorStop(0, "rgba(81,167,222,0.025)");
  fill.addColorStop(0.49, "rgba(81,167,222,0.025)");
  fill.addColorStop(0.50, "rgba(222,250,98,0.03)");
  fill.addColorStop(1, "rgba(222,250,98,0.005)");
  ctx.fillStyle = fill;
  ctx.fillRect(left, top, plotWidth, plotHeight);

  const ticks = [firstYear];
  const interval = width < 440 ? 10 : years <= 12 ? 2 : 5;
  for (let year = Math.ceil((firstYear + 1) / interval) * interval; year < lastYear; year += interval) {
    if ((year - firstYear) * cellWidth > 49 && (lastYear - year) * cellWidth > 45) ticks.push(year);
  }
  ticks.push(lastYear);

  ctx.font = `11px ${swColors.font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (const year of ticks) {
    const x = xAt(year);
    ctx.strokeStyle = "rgba(122,161,192,0.15)";
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();
    ctx.fillStyle = swColors.soft;
    ctx.fillText(String(year), x, bottom + 12);
  }

  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (const chance of [1, 0.75, 0.5, 0.25, 0]) {
    const y = yAt(chance);
    ctx.strokeStyle = chance === 0.5 ? "#8c9eae" : swColors.line;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - right, y);
    ctx.stroke();
    ctx.fillStyle = chance === 0.5 ? swColors.ink : swColors.soft;
    ctx.fillText(`${chance * 100}%`, left - 7, y);
  }

  const markLimit = Math.min(cellWidth, cellHeight) * 0.56;
  for (const [yearIndex, bins] of yearBins.entries()) {
    const x = xAt(firstYear + yearIndex);
    for (const [bin, count] of bins.entries()) {
      if (!count) continue;
      const y = yAt((bin + 0.5) / binCount);
      const weight = Math.min(1, Math.log2(count + 1) / 5);
      const radius = Math.min(markLimit, 1.0 + weight * 2.9);
      const underdog = bin < binCount / 2;
      ctx.fillStyle = underdog ? swColors.lime : swColors.cyan;
      ctx.globalAlpha = 0.065 + 0.17 * weight;
      ctx.beginPath();
      ctx.arc(x, y, radius * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.34 + 0.64 * weight;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  if (selection.cell) {
    const { year, bin } = selection.cell;
    const x = xAt(year);
    const y = yAt((bin + 0.5) / binCount);
    ctx.strokeStyle = "rgba(232,245,255,0.42)";
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.moveTo(left, y);
    ctx.lineTo(width - right, y);
    ctx.stroke();
    ctx.strokeStyle = swColors.ink;
    ctx.strokeRect(x - cellWidth / 2 + 0.5, y - cellHeight / 2 + 0.5, cellWidth - 1, cellHeight - 1);
  }

  const drawnLandmarks = [];
  for (const match of landmarks) {
    const x = xAt(match.year);
    const y = yAt(match.winChance);
    const active = match.id === selection.landmark?.id;
    if (active) {
      ctx.strokeStyle = "rgba(229,250,98,0.42)";
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(229,250,98,0.17)";
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = swColors.field;
    ctx.strokeStyle = active ? swColors.lime : swColors.ink;
    ctx.lineWidth = active ? 2 : 1;
    ctx.beginPath();
    ctx.arc(x, y, active ? 7 : 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = swColors.lime;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1;
    drawnLandmarks.push({ x, y, match });
  }

  if (!view.totals.matches) {
    ctx.fillStyle = swColors.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `14px ${swColors.font}`;
    ctx.fillText("No eligible matches in this view", width / 2, yAt(0.65));
  }

  return {
    land: drawnLandmarks,
    hitCell(x, y) {
      if (x < left || x >= width - right || y < top || y > bottom) return null;
      return {
        year: firstYear + Math.floor((x - left) / cellWidth),
        bin: Math.min(binCount - 1, Math.floor((bottom - y) / cellHeight)),
      };
    },
  };
}

function savePlot(view, filters, match, attribution, license) {
  const canvas = document.createElement("canvas");
  const width = 1320;
  const height = 840;
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  ctx.fillStyle = swColors.field;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = swColors.lime;
  ctx.font = `15px ${swColors.font}`;
  ctx.fillText("FULL COURT / PRE-MATCH ELO", 40, 45);
  ctx.fillStyle = swColors.ink;
  ctx.font = 'bold 60px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText("THE SHOCKWAVES", 37, 111);
  const cohort = [
    filters.tour || "ATP & WTA",
    filters.slam || "All four Slams",
    filters.round ? roundNames[filters.round] : "All rounds",
    `${view.firstYear}–${view.lastYear}`,
  ].join("  /  ");
  ctx.font = `17px ${swColors.font}`;
  ctx.fillText(cohort, 40, 148);
  ctx.fillStyle = swColors.cyan;
  ctx.fillText("Winner's pre-match chance  /  favorites above 50%, upsets below", 40, 184);
  ctx.save();
  ctx.translate(40, 207);
  renderPlot(ctx, 1240, 468, view, { landmark: match });
  ctx.restore();
  ctx.fillStyle = swColors.ink;
  const { totals } = view;
  const summary = totals.matches ?
    `${number.format(totals.upsets)} upsets / ${number.format(totals.matches)} matches. ` +
      `${percent.format(totals.upsets / totals.matches)} actual, ${percent.format(totals.expected / totals.matches)} expected by Elo.` :
    "No eligible matches in this view.";
  ctx.fillText(summary, 40, 705);
  if (match) {
    ctx.fillStyle = swColors.lime;
    ctx.fillText(
      `${match.year} ${match.slam} · ${match.winner} def. ${match.loser} · ${percent.format(match.winChance)}`,
      40, 745
    );
  }
  ctx.font = `13px ${swColors.font}`;
  ctx.fillStyle = swColors.soft;
  ctx.fillText(`Data adapted from ${attribution} (${license}). Completed Slam singles with a unique Elo favorite.`, 40, 786);
  ctx.fillText("creativecommons.org/licenses/by-nc-sa/4.0/  ·  Elo uses results strictly before each event's recorded start date.", 40, 810);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "full-court-shockwaves.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
}

export async function mountShockwaves(element, data) {
  element.innerHTML = `
    <header class="chapter-heading">
      <p class="chapter-kicker">Pre-match Elo</p>
      <h2 class="chapter-title">The Shockwaves</h2>
      <p class="chapter-intro">When the player expected to lose walks off the winner. Follow the fault line through 38 seasons of Grand Slam singles.</p>
    </header>
    <div class="sw-exhibit" aria-busy="true">
      <p class="sw-loading" role="status">Loading the upset atlas…</p>
    </div>
  `;
  const exhibit = element.querySelector(".sw-exhibit");
  if (!data) {
    try {
      const response = await fetch(new URL("./data/shockwaves.json", import.meta.url));
      if (!response.ok) throw new Error(`Unexpected status ${response.status}`);
      data = await response.json();
    } catch {
      exhibit.removeAttribute("aria-busy");
      exhibit.innerHTML = '<p class="sw-loading" role="status">The upset atlas couldn’t load. Refresh to try again.</p>';
      return;
    }
  }
  const { metadata } = data;
  exhibit.innerHTML = `
    <div class="sw-toolbar">
      <div class="sw-filters" aria-label="Filter Grand Slam matches" role="group">
        <label>Tour<select data-sw-filter="tour"></select></label>
        <label>Major<select data-sw-filter="slam"></select></label>
        <label>Round<select data-sw-filter="round"></select></label>
        <label>Era<select data-sw-filter="era"></select></label>
      </div>
    </div>
    <div class="sw-metrics" aria-label="Summary of selected matches">
      <div class="sw-metric sw-metric-primary">
        <span class="sw-metric-label">Favorites who lost</span>
        <strong data-sw-metric="actual"></strong>
        <span class="sw-metric-caption" data-sw-metric="count"></span>
      </div>
      <div class="sw-metric">
        <span class="sw-metric-label">Expected to lose</span>
        <strong data-sw-metric="expected"></strong>
        <span class="sw-metric-caption" data-sw-metric="difference"></span>
      </div>
      <div class="sw-metric">
        <span class="sw-metric-label">Winners given 20% or less</span>
        <strong data-sw-metric="deep"></strong>
        <span class="sw-metric-caption" data-sw-metric="deepCaption"></span>
      </div>
    </div>
    <figure class="sw-figure" aria-labelledby="sw-plot-title">
      <div class="sw-figure-top">
        <div>
          <h3 id="sw-plot-title">Winner’s pre-match chance</h3>
          <ul class="sw-legend">
            <li><i class="sw-key-favorite"></i> Favorite won</li>
            <li><i class="sw-key-underdog"></i> Underdog won</li>
            <li><i class="sw-key-landmark"></i> Landmark</li>
          </ul>
        </div>
        <button class="sw-save" type="button">Download PNG</button>
      </div>
      <p id="sw-plot-instructions" class="sw-sr-only">Probability rises vertically from zero to 100 percent. Each column is one year. Use left and right arrows for the season and up and down for the probability band. Press Enter to select a nearby landmark. See the landmark buttons for named matches.</p>
      <div class="sw-plot" tabindex="0" role="group" aria-label="Timeline of winner probabilities" aria-describedby="sw-plot-instructions sw-cell">
        <canvas aria-hidden="true"></canvas>
      </div>
      <figcaption class="sw-plot-caption">
        <span id="sw-cell" data-sw-readout aria-live="polite">Each mark is a two-point probability band. Brighter marks contain more matches.</span>
        <span data-sw-years></span>
      </figcaption>
    </figure>
    <div class="sw-landmarks">
      <div>
        <h3>Landmark upsets</h3>
        <div class="sw-landmark-buttons" aria-label="Spotlight a landmark match" role="group"></div>
      </div>
      <aside class="sw-spotlight" aria-label="Selected landmark">
        <p class="sw-spotlight-place" data-sw-story="place"></p>
        <div class="sw-spotlight-result">
          <strong data-sw-story="probability"></strong>
          <div>
            <h4 data-sw-story="match"></h4>
            <p class="sw-spotlight-score" data-sw-story="score"></p>
          </div>
        </div>
        <p class="sw-spotlight-note" data-sw-story="note"></p>
        <a class="sw-source-row" data-sw-story="source">Match source</a>
      </aside>
    </div>
    <details class="sw-method">
      <summary>Model, denominator, and sources</summary>
      <p>The favorite is the player surface Elo gave more than a 50% chance to win. An upset is a win by the other player. The expected upset rate averages the underdog’s chance across all eligible matches. These are descriptive comparisons.</p>
      <p>The chart uses completed main-draw singles at each Slam in 1988–2025. It excludes exact 50/50 predictions, walkovers, retirements, and unresolved record conflicts. Each event’s forecasts use only results from strictly before its recorded start date. “Winners given 20% or less” counts underdog wins where the favorite was given at least an 80% chance.</p>
      <p>Match data adapted from Jeff Sackmann. <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a> · <a href="https://github.com/racketbracket/tennis_atp/tree/712be0c5ade693cdab9e69c23a71a0edf5a23c44">Pinned ATP source</a> · <a href="https://github.com/VictorSquidWei/tennis_wta/tree/1bde6315e2a642109935171d5b18fba85f7b827b">Pinned WTA source</a></p>
    </details>
  `;
  exhibit.removeAttribute("aria-busy");

  const selectors = Object.fromEntries(
    Array.from(exhibit.querySelectorAll("[data-sw-filter]"), (select) => [select.dataset.swFilter, select])
  );
  const allYears = [metadata.startYear, metadata.endYear];
  addOptions(selectors.tour, [["", "Both tours"], ...metadata.tours.map((tour) => [tour, tour])]);
  addOptions(selectors.slam, [["", "All four Slams"], ...metadata.slams.map((slam) => [slam, slam])]);
  addOptions(selectors.round, [
    ["", "All rounds"],
    ...metadata.rounds.map((round) => [round, roundNames[round]]),
  ]);
  addOptions(selectors.era, [
    ["", `${metadata.startYear}–${metadata.endYear}`],
    ...metadata.eras.map(([start, end], index) => [String(index), `${start}–${end}`]),
  ]);

  const plot = exhibit.querySelector(".sw-plot");
  const canvas = plot.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const readout = exhibit.querySelector("[data-sw-readout]");
  const landmarkButtons = exhibit.querySelector(".sw-landmark-buttons");
  const metric = (name) => exhibit.querySelector(`[data-sw-metric="${name}"]`);
  const story = (name) => exhibit.querySelector(`[data-sw-story="${name}"]`);
  const defaultReadout = readout.textContent;
  let active = data.landmarks[0];
  let cell = null;
  let geometry;
  let view;
  let filters;

  for (const match of data.landmarks) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.landmark = match.id;
    const heading = document.createElement("span");
    const chance = document.createElement("strong");
    heading.textContent = match.heading;
    chance.textContent = percent.format(match.winChance);
    button.append(heading, chance);
    button.setAttribute("aria-label", `${match.heading}, ${match.year}, ${chance.textContent} chance`);
    button.addEventListener("click", () => selectLandmark(match, true));
    landmarkButtons.append(button);
  }

  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!ctx || width < 80 || height < 80) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2.5);
    const physicalWidth = Math.round(width * scale);
    const physicalHeight = Math.round(height * scale);
    if (canvas.width !== physicalWidth || canvas.height !== physicalHeight) {
      canvas.width = physicalWidth;
      canvas.height = physicalHeight;
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    geometry = renderPlot(ctx, width, height, view, { cell, landmark: active });
  }

  function renderStory() {
    const isVisible = active && view.landmarks.includes(active);
    const source = story("source");
    story("place").textContent = active
      ? [`${active.year} ${active.slam}`, active.tour, roundNames[active.round]].join(" / ")
      : "Match spotlight";
    story("probability").textContent = active ? percent.format(active.winChance) : "—";
    story("match").textContent = active ? `${active.winner} def. ${active.loser}` : "Choose a landmark";
    story("score").textContent = active ? active.score.replaceAll("-", "–") : "";
    story("note").textContent = active ? active.note : "Choose a match to locate it in the atlas.";
    if (active) source.href = active.sourceRef;
    source.hidden = !active;
    for (const button of landmarkButtons.children) {
      button.setAttribute("aria-pressed", String(Boolean(isVisible && button.dataset.landmark === active.id)));
    }
  }

  function update() {
    filters = {
      tour: selectors.tour.value,
      slam: selectors.slam.value,
      round: selectors.round.value,
      era: metadata.eras[selectors.era.value] || allYears,
    };
    view = summarise(data, filters);
    if (active && !view.landmarks.includes(active)) active = view.landmarks[0] || null;
    cell = null;
    const { totals } = view;
    const actual = totals.upsets / totals.matches;
    const expected = totals.expected / totals.matches;
    const difference = Math.round((actual - expected) * 1000) / 10;
    metric("actual").textContent = totals.matches ? percent.format(actual) : "—";
    metric("count").textContent = `${number.format(totals.upsets)} of ${number.format(totals.matches)} matches`;
    metric("expected").textContent = totals.matches ? percent.format(expected) : "—";
    const direction = difference > 0 ? "above" : "below";
    metric("difference").textContent = !totals.matches || difference === 0
      ? totals.matches ? "Observed rate matched Elo at this precision" : "No eligible matchups"
      : `${Math.abs(difference).toFixed(1)} pp ${direction} Elo’s expectation`;
    metric("deep").textContent = number.format(totals.heavyUpsets);
    metric("deepCaption").textContent = `of ${number.format(totals.heavyMatchups)} matchups with an 80%+ favorite`;
    exhibit.querySelector("[data-sw-years]").textContent = `${view.firstYear}–${view.lastYear}`;
    readout.textContent = defaultReadout;
    renderStory();
    draw();
  }

  function selectLandmark(match, reveal) {
    active = match;
    if (reveal) {
      if (selectors.tour.value && selectors.tour.value !== match.tour) selectors.tour.value = match.tour;
      if (selectors.slam.value && selectors.slam.value !== match.slam) selectors.slam.value = match.slam;
      if (selectors.round.value && selectors.round.value !== match.round) selectors.round.value = match.round;
      if (match.year < view.firstYear || match.year > view.lastYear) {
        selectors.era.value = String(metadata.eras.findIndex(([start, end]) => start <= match.year && match.year <= end));
      }
    }
    update();
    readout.textContent = `${match.year} ${match.slam} · ${match.heading} · ${percent.format(match.winChance)} chance`;
  }

  function showCell(next, match) {
    cell = next;
    if (match) {
      readout.textContent = `${match.year} ${match.slam} · ${match.heading} · ${percent.format(match.winChance)} chance`;
    } else if (cell) {
      const step = 100 / metadata.binCount;
      const count = view.yearBins[cell.year - view.firstYear][cell.bin];
      const start = cell.bin * step;
      const upper = (cell.bin + 1) * step;
      const band = upper === 100 ? `${start}–100%` : `${start}% to under ${upper}%`;
      readout.textContent = `${cell.year} · ${band} winner’s chance · ${number.format(count)} ${count === 1 ? "match" : "matches"}`;
    } else {
      readout.textContent = defaultReadout;
    }
    draw();
  }

  function hit(event) {
    const { left, top } = canvas.getBoundingClientRect();
    const x = event.clientX - left;
    const y = event.clientY - top;
    const nearest = geometry?.land.find((item) => Math.hypot(item.x - x, item.y - y) < 9);
    return { next: geometry?.hitCell(x, y) || null, match: nearest?.match };
  }

  plot.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const { next, match } = hit(event);
    plot.classList.toggle("sw-over-landmark", Boolean(match));
    showCell(next, match);
  });
  plot.addEventListener("pointerleave", () => {
    plot.classList.remove("sw-over-landmark");
    showCell(null);
  });
  plot.addEventListener("click", (event) => {
    const { next, match } = hit(event);
    if (match) selectLandmark(match, false);
    else showCell(next);
  });
  plot.addEventListener("keydown", (event) => {
    const handled = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "Enter", "Escape"];
    if (!handled.includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Escape") {
      showCell(null);
      return;
    }
    const { firstYear, lastYear } = view;
    const binCount = metadata.binCount;
    const initial = active
      ? { year: active.year, bin: Math.floor(active.winChance * binCount) }
      : { year: firstYear, bin: binCount / 2 };
    let { year, bin } = cell || initial;
    if (event.key === "ArrowLeft") year = Math.max(firstYear, year - 1);
    if (event.key === "ArrowRight") year = Math.min(lastYear, year + 1);
    if (event.key === "ArrowDown") bin = Math.max(0, bin - 1);
    if (event.key === "ArrowUp") bin = Math.min(binCount - 1, bin + 1);
    if (event.key === "Home") year = firstYear;
    if (event.key === "End") year = lastYear;
    const local = view.landmarks.find(
      (match) => match.year === year && Math.abs(Math.floor(match.winChance * binCount) - bin) <= 1
    );
    if (event.key === "Enter" && local) selectLandmark(local, false);
    else showCell({ year, bin }, local);
  });
  for (const select of Object.values(selectors)) select.addEventListener("change", update);
  exhibit.querySelector(".sw-save").addEventListener("click", () => {
    savePlot(view, filters, active, metadata.attribution, metadata.license);
  });
  new ResizeObserver(draw).observe(plot);
  document.fonts?.ready.then(draw);
  update();
}
