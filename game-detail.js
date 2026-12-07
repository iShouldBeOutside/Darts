'use strict';
/* game-detail.js — shared game-detail overlay for stats.html / profile.html.
   Usage: showGameDetail(game) where game is one record from darts_games.
   Round-by-round data lives in game.rounds (added in the history update):
     x01:     rounds[pid] = [{score, bust, left}, ...]  (one entry per visit)
     cricket: rounds[pid] = [marks, marks, ...]        (one entry per round)
   Older games have no game.rounds at all — they only stored totals.
   Those show totals plus a clear note, instead of invented detail. */
function _gdEscape(s) {
  const d = document.createElement('div');
  d.textContent = s == null ? '' : String(s);
  return d.innerHTML;
}
function _gdDate(g) {
  try { return new Date(g.date).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }); }
  catch (e) { return ''; }
}
function gameDetailHtml(game) {
  const playersObj = typeof getPlayers === 'function' ? getPlayers() : {};
  const nameOf = (p) => p.name || (playersObj[p.pid] ? playersObj[p.pid].name : p.pid);
  const winnerPid = game.winner;
  let html = `<div class="s-label">[ ${game.gameType === 'cricket' ? 'CRICKET' : 'X01'} · ${String(game.variant || '').toUpperCase()} ]</div>`;
  html += `<div class="row2-hint" style="margin-bottom:0.8rem">${_gdEscape(_gdDate(game))} · Winner: <span style="color:var(--led-amber)">${_gdEscape(nameOf(game.players.find(p => p.pid === winnerPid) || {}))}</span></div>`;
  html += `<div style="overflow-x:auto"><table class="score-table" style="margin-bottom:1rem"><thead><tr><th>PLAYER</th><th>TOTAL</th></tr></thead><tbody>`;
  game.players.forEach(p => {
    const r = (game.results || {})[p.pid] || {};
    const total = game.gameType === 'cricket'
      ? `${r.marks || 0} MARKS / ${r.rounds || 0} RDS · ${r.mpr != null ? r.mpr : '—'} MPR · ${r.points || 0} PTS`
      : `${r.pointsScored || 0} PTS / ${r.dartsThrown || 0} DARTS · ${r.ppd != null ? r.ppd : '—'} PPD`;
    html += `<tr><td>${_gdEscape(nameOf(p))}${p.pid === winnerPid ? ' ★' : ''}</td><td style="color:var(--led-amber)">${total}</td></tr>`;
  });
  html += `</tbody></table></div>`;

  if (!game.rounds) {
    html += `<div class="row2-hint">ROUND-BY-ROUND DETAIL WAS NOT RECORDED FOR THIS GAME — GAMES BEFORE THIS UPDATE ONLY STORED TOTALS. NEW GAMES RECORD EVERY VISIT / ROUND.</div>`;
    return html;
  }
  // Round table: rows = visit/round number, columns = players.
  let maxRounds = 0;
  game.players.forEach(p => { const arr = game.rounds[p.pid] || []; if (arr.length > maxRounds) maxRounds = arr.length; });
  if (maxRounds === 0) {
    html += `<div class="row2-hint">NO ROUND DETAIL IN THIS GAME.</div>`;
    return html;
  }
  html += `<div class="s-label">[ ${game.gameType === 'cricket' ? 'MARKS PER ROUND' : 'VISIT BY VISIT'} ]</div>`;
  html += `<div style="overflow-x:auto"><table class="score-table"><thead><tr><th>${game.gameType === 'cricket' ? 'ROUND' : 'VISIT'}</th>`;
  game.players.forEach(p => { html += `<th>${_gdEscape(nameOf(p))}</th>`; });
  html += `</tr></thead><tbody>`;
  for (let i = 0; i < maxRounds; i++) {
    html += `<tr><td style="text-align:center">${i + 1}</td>`;
    game.players.forEach(p => {
      const arr = game.rounds[p.pid] || [];
      const v = arr[i];
      let cell = '—';
      if (v != null) {
        if (game.gameType === 'cricket') cell = String(v);
        else cell = v.bust ? 'BUST' : `${v.score} <span style="color:var(--text-dim)">(${v.left})</span>`;
      }
      html += `<td style="text-align:center;color:var(--led-amber)">${cell}</td>`;
    });
    html += `</tr>`;
  }
  html += `</tbody></table></div>`;
  if (game.gameType === 'x01') html += `<div class="row2-hint" style="margin-top:0.4rem">NUMBER IN BRACKETS = SCORE LEFT AFTER THAT VISIT.</div>`;
  return html;
}
function showGameDetail(game) {
  if (!game) return;
  let ov = document.getElementById('game-detail-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'game-detail-overlay';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:999;display:none;overflow-y:auto;padding:1rem;';
    ov.innerHTML = `<div style="max-width:560px;margin:2rem auto;background:var(--panel);border:1px solid var(--border);border-radius:0.6rem;padding:1rem">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem">
        <div class="setup-title" style="font-size:1.1rem">GAME DETAIL</div>
        <button class="btn-undo" id="gd-close" style="width:auto;padding:0.4rem 0.8rem">CLOSE</button>
      </div>
      <div id="gd-body"></div>
    </div>`;
    document.body.appendChild(ov);
    ov.querySelector('#gd-close').addEventListener('click', () => { ov.style.display = 'none'; });
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
  }
  ov.querySelector('#gd-body').innerHTML = gameDetailHtml(game);
  ov.style.display = 'block';
  ov.scrollTop = 0;
}
function showGameDetailById(gameId) {
  if (typeof getGames !== 'function') return;
  const g = getGames().find(x => x.gameId === gameId);
  if (g) showGameDetail(g);
}
