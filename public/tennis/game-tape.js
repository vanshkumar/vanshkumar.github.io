const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[character]));
const surname = name => name.split(" ").at(-1);
const score = values => values.join("–");
const TYPES = { hold: "Hold", break: "Break", tiebreak: "Tiebreak" };
let nextTapeId = 0;

export function matchGames(match) {
  const bySet = match.sets.map(set => ({ score: set.games, games: [] }));
  let start = 0;
  let breakChances = 0;
  let matchChances = 0;
  let peakLeverage = 0;

  for (const [index, point] of match.points.entries()) {
    if (point.breakPoint === 0 || point.breakPoint === 1) breakChances += 1;
    matchChances += point.matchPoints.length;
    peakLeverage = Math.max(peakLeverage, point.leverage);

    // On every point the game score belongs to the state before play.
    const next = match.points[index + 1];
    if (next?.set === point.set && next.games.every((value, side) => value === point.games[side])) continue;
    const set = bySet[point.set - 1];
    const tiebreak = point.tiebreak;
    const winner = point.winner;
    const type = tiebreak ? "tiebreak" : winner === point.server ? "hold" : "break";

    set.games.push({
      set: point.set,
      game: set.games.length + 1,
      start: start + 1,
      end: index + 1,
      winner,
      type,
      server: tiebreak ? null : point.server,
      points: index + 1 - start,
      score: point.games.map((value, side) => value + Number(side === winner)),
      tiebreakScore: tiebreak ? point.score.map((value, side) => value + Number(side === winner)) : null,
      breakChances, matchChances, peakLeverage,
    });
    start = index + 1;
    breakChances = 0;
    matchChances = 0;
    peakLeverage = 0;
  }
  return bySet;
}

function outcome(game, players) {
  const winner = surname(players[game.winner]);
  if (game.type === "tiebreak") return `${winner} wins the tiebreak`;
  if (game.type === "break") return `${winner} breaks serve`;
  return `${winner} holds serve`;
}

function description(game, players) {
  const names = players.map(surname);
  const gameScore = `${names[0]} ${score(game.score)} ${names[1]}`;
  const tieScore = game.tiebreakScore ? `, tiebreak points ${score(game.tiebreakScore)}` : "";
  return `Set ${game.set}, game ${game.game}. ${outcome(game, players)}. ${gameScore}${tieScore}. ${game.points} points. Replay point ${game.end}.`;
}

function tile(game, match, scale) {
  const label = escapeHtml(description(game, match.players));
  const mark = { hold: "", break: "B", tiebreak: "TB" }[game.type];
  return `<button type="button" class="game-tape-tile game-tape-player-${game.winner} game-tape-${game.type}"
      data-tape-end="${game.end}" tabindex="-1" aria-pressed="false" aria-label="${label}" title="${label}"
      style="--tape-points:${(game.points / scale * 100).toFixed(1)}%">
      <span class="game-tape-face" aria-hidden="true"><span>${mark}</span><i></i></span>
    </button>`;
}

function details(game, players) {
  const unit = (value, label) => `${value} ${label}${value === 1 ? "" : "s"}`;
  const details = [unit(game.points, "point")];
  if (game.tiebreakScore) details.push(`${score(game.tiebreakScore)} in the tiebreak`);
  if (game.matchChances) details.push(unit(game.matchChances, "match point"));
  else if (game.breakChances) details.push(unit(game.breakChances, "break point"));
  const leverage = game.peakLeverage >= 0.05 ? game.peakLeverage.toFixed(1) : "0.0";
  return `<div>
    <p class="game-tape-caption">Set ${game.set} · Game ${game.game}</p>
    <p class="game-tape-outcome"><strong>${escapeHtml(outcome(game, players))}</strong>
      <span>${escapeHtml(surname(players[0]))} ${score(game.score)} ${escapeHtml(surname(players[1]))}</span></p>
  </div>
  <div class="game-tape-detail-points"><span>${details.join(" · ")}</span>
    <span title="The largest win-versus-loss gap in modeled match-win chance on any point in this game">Largest possible swing <strong>${leverage} pp</strong></span>
    <span>Closing point <strong>${game.end}</strong></span></div>`;
}

export function mountGameTape(element, match, onSeek) {
  const sets = matchGames(match);
  const games = sets.flatMap(set => set.games);
  const longest = Math.max(...games.map(game => game.points));
  const id = `game-tape-${++nextTapeId}`;
  element.classList.add("game-tape");
  element.setAttribute("role", "group");
  element.setAttribute("aria-labelledby", `${id}-title`);
  element.innerHTML = `<header class="game-tape-header">
      <div><h3 id="${id}-title">Game tape</h3><p>Select a game to replay its final point.</p></div>
      <ul class="game-tape-legend" aria-label="Game tape legend">
        <li class="game-tape-player-0"><i class="game-tape-swatch" aria-hidden="true"></i>${escapeHtml(surname(match.players[0]))}</li>
        <li class="game-tape-player-1"><i class="game-tape-swatch" aria-hidden="true"></i>${escapeHtml(surname(match.players[1]))}</li>
        <li><i class="game-tape-key" aria-hidden="true">B</i>Break</li>
        <li><i class="game-tape-key" aria-hidden="true">TB</i>Tiebreak</li>
      </ul>
    </header>
    <p class="game-tape-sr" id="${id}-keys">Use the arrow keys to move between game buttons. Press Enter or Space to replay a game's final point.</p>
    <div class="game-tape-rows" role="group" aria-label="Games in match order" aria-describedby="${id}-keys">
      ${sets.map((set, index) => `<div class="game-tape-row" data-tape-set="${index + 1}">
        <span class="game-tape-set-label">Set ${index + 1}</span>
        <div class="game-tape-games" role="group" aria-label="Set ${index + 1}, ${score(set.score)}">
          ${set.games.map(game => tile(game, match, longest)).join("")}
        </div>
        <strong class="game-tape-set-score" aria-hidden="true">${score(set.score)}</strong>
      </div>`).join("")}
    </div>
    <div class="game-tape-detail"></div>
    <p class="game-tape-footnote">Bar length shows points played, scaled to this match’s longest game (${longest}).</p>`;

  const buttons = [...element.querySelectorAll(".game-tape-tile")];
  const rows = [...element.querySelectorAll(".game-tape-row")];
  const detail = element.querySelector(".game-tape-detail");
  let active = -1;
  let tabbable = -1;

  function makeTabbable(index) {
    if (tabbable === index) return;
    if (tabbable >= 0) buttons[tabbable].tabIndex = -1;
    tabbable = index;
    buttons[index].tabIndex = 0;
  }

  function sync(pointNumber) {
    const index = games.findIndex(game => game.start <= pointNumber && pointNumber <= game.end);
    if (index === active) return;
    if (active >= 0) {
      buttons[active].setAttribute("aria-pressed", "false");
      delete rows[games[active].set - 1].dataset.current;
    }
    active = index;
    if (active < 0) {
      detail.textContent = "The match has not started.";
      return;
    }
    const game = games[index];
    buttons[index].setAttribute("aria-pressed", "true");
    rows[game.set - 1].dataset.current = "";
    detail.innerHTML = details(game, match.players);
    if (!buttons.includes(document.activeElement)) makeTabbable(index);
  }

  element.addEventListener("click", event => {
    const button = event.target.closest(".game-tape-tile");
    if (!button) return;
    const index = buttons.indexOf(button);
    makeTabbable(index);
    const point = games[index].end;
    sync(point);
    onSeek(point);
  });
  element.addEventListener("keydown", event => {
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    let target;
    if (event.key === "ArrowLeft") target = Math.max(0, index - 1);
    if (event.key === "ArrowRight") target = Math.min(buttons.length - 1, index + 1);
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const set = sets[games[index].set + (event.key === "ArrowUp" ? -2 : 0)];
      const closest = set?.games[Math.min(games[index].game, set.games.length) - 1];
      target = closest ? games.indexOf(closest) : index;
    }
    if (event.key === "Home") target = 0;
    if (event.key === "End") target = buttons.length - 1;
    if (target === undefined) return;
    event.preventDefault();
    makeTabbable(target);
    buttons[target].focus();
  });

  makeTabbable(0);
  sync(match.focus ?? 1);
  return { sync };
}
