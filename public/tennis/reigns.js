const TOURS = { ATP: 'Men', WTA: 'Women' };
const EVENTS = {
  'Australian Open': { short: 'Australia', mark: 'AO' },
  'Roland Garros': { short: 'Paris', mark: 'RG' },
  Wimbledon: { short: 'Wimbledon', mark: 'W' },
  'US Open': { short: 'US Open', mark: 'US' },
};
const SWATCHES = ['#7be2fb', '#efa078', '#baacfa', '#e5fa62', '#76d4a9', '#f6b9de', '#e6c281', '#89b7fc', '#bdc98a', '#f7a9a1', '#8edbd6', '#d1a4cc', '#d3b8a1', '#a4d4ed'];
const PALETTES = { ATP: SWATCHES, WTA: [SWATCHES[3], SWATCHES[2], SWATCHES[0], SWATCHES[1], ...SWATCHES.slice(4)] };

const html = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const sourceUrl = (url) => typeof url === 'string' && url.startsWith('https://') ? html(url) : '#';
const rangeLabel = ([start, end]) => start === end ? String(start) : `${start}–${end}`;
const inRange = (row, [start, end]) => row.year >= start && row.year <= end;
const finalLabel = (row) => `${row.year} ${row.preOpen ? 'Australian Championships' : row.slam}${row.edition ? ` · ${row.edition}` : ''}`;
const finalResult = (row) => row.championName ?? row.label;
const tourLabel = (tour) => `${TOURS[tour]}’s singles`;
const finalStatus = (row) => [finalLabel(row), finalResult(row), row.preOpen && 'amateur-only edition'].filter(Boolean).join(' · ');
const yearsBetween = ([start, end]) => Array.from({ length: end - start + 1 }, (_, index) => start + index);
const formatScore = (score) => score.replace(/(\d)-(\d)/g, '$1–$2').replace(/\s+(RET|W\/O)$/i, '');

function titleTotals(rows) {
  const totals = new Map();
  for (const row of rows) {
    if (row.preOpen || row.gap) continue;
    const player = totals.get(row.champion) ?? { id: row.champion, name: row.championName, wins: 0, byTournament: {} };
    player.wins += 1;
    player.byTournament[row.slam] = (player.byTournament[row.slam] ?? 0) + 1;
    totals.set(row.champion, player);
  }
  return [...totals.values()].sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name, 'en'));
}

function scaleLabels(years) {
  if (years.length <= 6) return new Set(years);
  const end = years.at(-1);
  const step = years.length > 29 ? 10 : years.length > 14 ? 5 : 2;
  const labels = [years[0]];
  for (const year of years.slice(1, -1)) {
    if (year % step === 0 && year - labels.at(-1) >= step * .65 && end - year >= step * .65) labels.push(year);
  }
  return new Set([...labels, end]);
}

function organizer(data) {
  const tours = {};
  const records = new Map();
  for (const tour of Object.keys(TOURS)) {
    const finals = data.finals.filter((row) => row.tour === tour).map((row) => ({ ...row, key: row.matchId }));
    const gaps = data.gaps.map((row) => ({ ...row, gap: true, key: `${tour}-${row.year}-${row.slam}` }));
    const all = [...finals, ...gaps];
    const cells = new Map();
    for (const row of all) {
      const cell = `${row.year}-${row.slam}`;
      cells.set(cell, [...(cells.get(cell) ?? []), row]);
      records.set(row.key, row);
    }
    const champions = titleTotals(finals);
    tours[tour] = {
      finals, cells, champions,
      colors: new Map(champions.map((champion, index) => [champion.id, PALETTES[tour][index] ?? '#99acbc'])),
    };
  }
  return { tours, records };
}

function chapterMarkup(data) {
  const total = Object.values(data.titleCounts).reduce((sum, count) => sum + count, 0);
  return `
    <div class="chapter-heading">
      <div>
        <p class="chapter-kicker">Grand Slam history</p>
        <h2 class="chapter-title">The Reigns</h2>
      </div>
      <p class="chapter-intro">${total} singles titles, four tournaments. Follow a champion across the Open Era, or pick any edition to see who stood across the net.</p>
    </div>
    <div class="reigns-stories" role="group" aria-label="Featured title runs">
      ${data.stories.map((story) => `<button type="button" data-story="${html(story.id)}" aria-pressed="false"><span>${html(story.name)}</span><strong>${html(story.title)}</strong></button>`).join('')}
    </div>
    <div class="reigns-board">
      <div class="reigns-toolbar">
        <div class="reigns-switch" role="group" aria-label="Singles tour">
          <button type="button" data-tour="ATP" aria-pressed="true">Men</button>
          <button type="button" data-tour="WTA" aria-pressed="false">Women</button>
        </div>
        <div class="reigns-filters">
          <label><span>Years</span><select class="reigns-period-select" aria-label="Years"></select></label>
          <label><span>Spotlight</span><select class="reigns-player-select" aria-label="Spotlight champion"></select></label>
        </div>
      </div>
      <div class="reigns-scroll"><div class="reigns-timeline" role="grid"></div></div>
      <div class="reigns-grid-notes">
        <span><i class="reigns-gap-swatch" aria-hidden="true"></i> No Open Era title</span>
        <span><i class="reigns-split-swatch" aria-hidden="true"></i> Two editions in 1977</span>
      </div>
    </div>
    <div class="reigns-analysis">
      <article class="reigns-inspect" aria-label="Selected final"></article>
      <article class="reigns-ledger" aria-label="Title breakdown"></article>
    </div>
    <div class="reigns-sr" role="status"></div>
    <details class="reigns-method">
      <summary>Data and calendar notes</summary>
      <p>${total} Open Era men’s and women’s singles finals through ${data.end}, compiled from the canonical Jeff Sackmann match files. Each final links to its pinned source row. Players are matched by source ID. Titles are counted in the official edition year, including both 1977 Australian Opens.</p>
      <p>The 1968 Australian Championships were amateur-only and appear as a pre-Open marker. Australia skipped 1986 when it moved the event to January. Wimbledon cancelled its 2020 edition.</p>
      <p><a href="${sourceUrl(data.provenance.calendarSources.australian)}">Australian Open history</a> · <a href="${sourceUrl(data.provenance.calendarSources.wimbledon)}">Wimbledon compendium</a> · <a href="${sourceUrl(data.provenance.licenseUrl)}">Jeff Sackmann data · ${html(data.provenance.license)}</a></p>
    </details>`;
}

function ledgerMarkup(data, state, model) {
  const titles = model.finals.filter((row) => inRange(row, state.range) && !row.preOpen);
  const leaders = titleTotals(titles);
  const denominator = titles.length;
  const period = rangeLabel(state.range);
  if (state.player) {
    const career = model.champions.find((player) => player.id === state.player);
    const visible = leaders.find((player) => player.id === state.player);
    const count = visible?.wins ?? 0;
    const color = model.colors.get(state.player);
    const longest = Math.max(1, ...Object.values(visible?.byTournament ?? {}));
    return `
      <div class="reigns-card-context">${period} · ${tourLabel(state.tour)}</div>
      <div class="reigns-ledger-heading">
        <h3>${html(career.name)}</h3>
        <div><strong style="--swatch:${color}">${count}</strong><span> of ${denominator}<br>titles</span></div>
      </div>
      <div class="reigns-ledger-rows">
        ${data.tournaments.map((event) => {
          const wins = visible?.byTournament[event] ?? 0;
          return `<div class="reigns-ledger-row"><span>${EVENTS[event].short}</span><div class="reigns-track reigns-trophy-track" style="--trophies:${longest}" aria-hidden="true">${Array.from({ length: wins }, () => `<i style="--swatch:${color}"></i>`).join('')}</div><b>${wins}</b></div>`;
        }).join('')}
      </div>`;
  }
  return `
    <div class="reigns-card-context">${period} · ${tourLabel(state.tour)}</div>
    <div class="reigns-ledger-heading">
      <h3>Most titles</h3>
      <div><strong>${denominator}</strong><span> titles<br>in view</span></div>
    </div>
    <div class="reigns-ledger-rows">
      ${leaders.slice(0, 4).map((player) => `<button type="button" class="reigns-ledger-row" data-spotlight="${player.id}" aria-label="Spotlight ${html(player.name)}, ${player.wins} titles"><span>${html(player.name)}</span><span class="reigns-track" aria-hidden="true"><i style="--swatch:${model.colors.get(player.id)};--share:${player.wins / leaders[0].wins * 100}%"></i></span><b>${player.wins}</b></button>`).join('')}
    </div>`;
}

function inspectionMarkup(row, state, model) {
  const story = state.story ? `<div class="reigns-story-detail">${html(state.story.detail)}</div>` : '';
  const title = finalLabel(row);
  if (row.gap) {
    return `<div class="reigns-card-context">${html(title)}</div><h3>${html(row.label)}</h3><p>${html(row.detail)}</p><div class="reigns-final-actions"><a href="${sourceUrl(row.source)}">Tournament history</a></div>${story}`;
  }
  const color = model.colors.get(row.champion) ?? '#a8b8c8';
  const status = row.retirement ? ' · Retirement' : row.walkover ? ' · Walkover' : '';
  const beforeOpen = row.preOpen ? '<p class="reigns-pre-open">Amateur-only edition. The Australian Open joined the Open Era in 1969.</p>' : '';
  const spotlight = row.preOpen ? '' : `<button type="button" data-spotlight="${state.player === row.champion ? 0 : row.champion}">${state.player === row.champion ? 'Show all champions' : 'Spotlight champion'}</button>`;
  return `
    <div class="reigns-card-context">${html(title)} · ${html(row.surface)}${status}</div>
    <h3 style="--swatch:${color}">${html(row.championName)}</h3>
    <p class="reigns-runner-up">def. ${html(row.finalistName)}</p>
    <p class="reigns-score">${html(formatScore(row.score))}</p>
    ${beforeOpen}
    <div class="reigns-final-actions">${spotlight}<a href="${sourceUrl(row.sourceRef)}">Source record</a></div>${story}`;
}

export async function mountReigns(element, suppliedData) {
  const data = suppliedData ?? await fetch('./data/reigns.json').then((response) => {
    if (!response.ok) throw new Error('Could not load Grand Slam title history');
    return response.json();
  });
  const { tours, records } = organizer(data);
  const state = {
    tour: 'ATP',
    range: [data.start, data.end],
    player: 0,
    selected: data.stories[0].selected,
    story: null,
  };
  const predefined = [state.range, [1968, 1979], [1980, 1989], [1990, 1999], [2000, 2009], [2010, 2019], [2020, 2025]];

  element.classList.add('reigns');
  element.innerHTML = chapterMarkup(data);
  const grid = element.querySelector('.reigns-timeline');
  const viewport = element.querySelector('.reigns-scroll');
  const inspector = element.querySelector('.reigns-inspect');
  const ledger = element.querySelector('.reigns-ledger');
  const period = element.querySelector('.reigns-period-select');
  const player = element.querySelector('.reigns-player-select');
  const status = element.querySelector('[role="status"]');
  const tourButtons = [...element.querySelectorAll('[data-tour]')];
  const storyButtons = [...element.querySelectorAll('[data-story]')];
  let marks = new Map();
  let selectedMark;

  function updateControls() {
    for (const button of tourButtons) button.setAttribute('aria-pressed', String(button.dataset.tour === state.tour));
    for (const button of storyButtons) button.setAttribute('aria-pressed', String(button.dataset.story === state.story?.id));
    const current = state.range.join(',');
    const ranges = predefined.some((items) => items.join(',') === current) ? predefined : [...predefined, state.range];
    period.innerHTML = ranges.map((items, index) => `<option value="${items.join(',')}">${index === 0 ? `All years · ${rangeLabel(items)}` : rangeLabel(items)}</option>`).join('');
    period.value = current;
    player.innerHTML = '<option value="0">All champions</option>' + tours[state.tour].champions.map((person) => `<option value="${person.id}">${html(person.name)}</option>`).join('');
    player.value = String(state.player);
  }

  function updateFocus() {
    grid.classList.toggle('is-spotlit', Boolean(state.player));
    for (const [key, mark] of marks) {
      const row = records.get(key);
      mark.classList.toggle('is-spotlight', !row.preOpen && row.champion === state.player);
    }
  }

  function revealMark(mark) {
    const rect = mark.getBoundingClientRect();
    const container = viewport.getBoundingClientRect();
    const labelWidth = grid.querySelector('.reigns-lane-name')?.getBoundingClientRect().width ?? 0;
    if (rect.left < container.left + labelWidth || rect.right > container.right) {
      viewport.scrollLeft += rect.left - container.left - labelWidth - (container.width - labelWidth) / 2;
    }
  }

  function updateSelection({ focus = false, reveal = false } = {}) {
    const row = records.get(state.selected);
    const mark = marks.get(state.selected);
    if (!mark || !row) return;
    if (selectedMark) {
      selectedMark.tabIndex = -1;
      selectedMark.closest('[role="gridcell"]').setAttribute('aria-selected', 'false');
    }
    selectedMark = mark;
    mark.tabIndex = 0;
    mark.closest('[role="gridcell"]').setAttribute('aria-selected', 'true');
    grid.style.setProperty('--picked-year', yearsBetween(state.range).indexOf(row.year) + 2);
    inspector.innerHTML = inspectionMarkup(row, state, tours[state.tour]);
    status.textContent = finalStatus(row);
    if (focus) mark.focus({ preventScroll: true });
    if (reveal) revealMark(mark);
  }

  function draw() {
    const model = tours[state.tour];
    const years = yearsBetween(state.range);
    const labels = scaleLabels(years);
    grid.style.setProperty('--years', years.length);
    grid.setAttribute('aria-label', `${tourLabel(state.tour)} champions, ${rangeLabel(state.range)}. Use arrow keys to browse years and tournaments.`);
    grid.innerHTML = `
      <div class="reigns-axis" role="row"><span class="reigns-lane-name" role="columnheader">Edition</span>
        ${years.map((year) => `<span role="columnheader" aria-label="${year}" class="${labels.has(year) ? 'is-label' : ''}">${labels.has(year) ? year : ''}</span>`).join('')}
      </div>
      ${data.tournaments.map((event) => `<div class="reigns-lane" role="row">
        <strong class="reigns-lane-name" role="rowheader"><span>${event}</span><abbr title="${event}">${EVENTS[event].mark}</abbr></strong>
        ${years.map((year) => {
          const results = model.cells.get(`${year}-${event}`);
          return `<div class="reigns-edition-cell${results.length === 2 ? ' is-split' : ''}" role="presentation">
            ${results.map((row) => `<div role="gridcell" aria-selected="false">
              <button type="button" tabindex="-1" data-mark="${html(row.key)}" class="reigns-mark${row.gap || row.preOpen ? ' is-gap' : ''}" style="--swatch:${model.colors.get(row.champion) ?? '#99acbc'}" aria-label="${html(finalStatus(row))}" title="${html(finalStatus(row))}"></button>
            </div>`).join('')}
          </div>`;
        }).join('')}
      </div>`).join('')}`;
    marks = new Map([...grid.querySelectorAll('[data-mark]')].map((mark) => [mark.dataset.mark, mark]));
    selectedMark = null;
    updateControls();
    updateFocus();
    updateSelection({ reveal: true });
    ledger.innerHTML = ledgerMarkup(data, state, model);
  }

  function setPlayer(champion) {
    state.story = null;
    state.player = champion;
    const selected = records.get(state.selected);
    const model = tours[state.tour];
    if (champion && (selected?.champion !== champion || selected.preOpen)) {
      const titles = model.finals.filter((row) => row.champion === champion && !row.preOpen);
      const visible = titles.filter((row) => inRange(row, state.range));
      if (!visible.length) state.range = [data.start, data.end];
      const candidates = visible.length ? visible : titles;
      state.selected = [...candidates].sort((a, b) => b.eventStart.localeCompare(a.eventStart))[0].key;
    }
    draw();
  }

  period.addEventListener('change', () => {
    state.story = null;
    state.range = period.value.split(',').map(Number);
    const row = records.get(state.selected);
    if (!inRange(row, state.range)) {
      const model = tours[state.tour];
      const titled = model.finals.filter((result) => result.champion === state.player && inRange(result, state.range) && !result.preOpen);
      const bounded = Math.max(state.range[0], Math.min(row.year, state.range[1]));
      state.selected = (titled.at(-1) ?? model.cells.get(`${bounded}-${row.slam}`)[0]).key;
    }
    draw();
  });

  player.addEventListener('change', () => setPlayer(Number(player.value)));

  grid.addEventListener('keydown', (event) => {
    if (!event.target.matches('[data-mark]')) return;
    const { key } = event;
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    const record = records.get(event.target.dataset.mark);
    const model = tours[state.tour];
    const laneIndex = data.tournaments.indexOf(record.slam);
    const lane = grid.querySelectorAll('.reigns-lane')[laneIndex];
    const siblings = [...lane.querySelectorAll('[data-mark]')];
    const at = siblings.indexOf(event.target);
    const destination = {
      ArrowLeft: siblings[at - 1]?.dataset.mark,
      ArrowRight: siblings[at + 1]?.dataset.mark,
      Home: siblings[0].dataset.mark,
      End: siblings.at(-1).dataset.mark,
      ArrowUp: model.cells.get(`${record.year}-${data.tournaments[laneIndex - 1]}`)?.[0].key,
      ArrowDown: model.cells.get(`${record.year}-${data.tournaments[laneIndex + 1]}`)?.[0].key,
    }[key];
    if (!destination) return;
    state.selected = destination;
    updateSelection({ focus: true, reveal: true });
  });

  element.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.mark) {
      state.selected = button.dataset.mark;
      updateSelection({ focus: true, reveal: true });
    } else if (button.dataset.tour && button.dataset.tour !== state.tour) {
      const row = records.get(state.selected);
      state.tour = button.dataset.tour;
      state.player = 0;
      state.story = null;
      const candidates = tours[state.tour].cells.get(`${row.year}-${row.slam}`);
      state.selected = (candidates.find((entry) => entry.edition === row.edition) ?? candidates[0]).key;
      draw();
    } else if (button.dataset.story) {
      const story = data.stories.find((item) => item.id === button.dataset.story);
      Object.assign(state, { tour: story.tour, player: story.player, range: story.range, selected: story.selected, story });
      draw();
    } else if (button.dataset.spotlight) {
      setPlayer(Number(button.dataset.spotlight));
      player.focus({ preventScroll: true });
    }
  });

  draw();
}
