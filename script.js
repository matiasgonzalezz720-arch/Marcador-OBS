const $ = id => document.getElementById(id);

const state = {
  homeTeam: 'Local',
  awayTeam: 'Visitante',
  homeScore: 0,
  awayScore: 0,
  elapsed: 0,
  running: false,
  period: '1° TIEMPO',
  showOverlay: true,
  timer: null
};

const overlayMode = new URLSearchParams(location.search).get('overlay') === '1';

function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return hours
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function syncText() {
  const ids = [
    ['previewHome', state.homeTeam], ['previewAway', state.awayTeam],
    ['overlayHome', state.homeTeam], ['overlayAway', state.awayTeam],
    ['homeControlName', state.homeTeam], ['awayControlName', state.awayTeam],
    ['previewHomeScore', state.homeScore], ['previewAwayScore', state.awayScore],
    ['overlayHomeScore', state.homeScore], ['overlayAwayScore', state.awayScore],
    ['homeScore', state.homeScore], ['awayScore', state.awayScore],
    ['previewPeriod', state.period], ['overlayPeriod', state.period]
  ];
  ids.forEach(([id, value]) => { if ($(id)) $(id).textContent = value; });

  ['previewTime', 'controlTime', 'overlayTime'].forEach(id => {
    if ($(id)) $(id).textContent = formatTime(state.elapsed);
  });
  if ($('statusBadge')) {
    $('statusBadge').textContent = state.running ? 'En vivo' : 'En pausa';
    $('statusBadge').classList.toggle('live', state.running);
  }
  if ($('timerToggle')) $('timerToggle').textContent = state.running ? 'Pausar' : 'Iniciar';
  if ($('overlay')) $('overlay').classList.toggle('hidden', !state.showOverlay);
}

function persist() {
  localStorage.setItem('marcadorState', JSON.stringify({
    homeTeam: state.homeTeam, awayTeam: state.awayTeam,
    homeScore: state.homeScore, awayScore: state.awayScore,
    elapsed: state.elapsed, period: state.period, showOverlay: state.showOverlay
  }));
  syncText();
}

function startTimer() {
  if (state.running) return;
  state.running = true;
  let last = Date.now();
  state.timer = setInterval(() => {
    const now = Date.now();
    state.elapsed += (now - last) / 1000;
    last = now;
    persist();
  }, 250);
  persist();
}

function pauseTimer() {
  state.running = false;
  clearInterval(state.timer);
  state.timer = null;
  persist();
}

function resetMatch(confirmReset = true) {
  if (confirmReset && !confirm('¿Iniciar un partido nuevo? Se conservará el historial.')) return;
  pauseTimer();
  state.elapsed = 0;
  state.homeScore = 0;
  state.awayScore = 0;
  persist();
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem('marcadorState'));
    if (!saved) return;
    Object.assign(state, saved, { running: false });
  } catch (_) {}
  if ($('homeTeam')) {
    $('homeTeam').value = state.homeTeam;
    $('awayTeam').value = state.awayTeam;
    $('period').value = state.period;
    $('showOverlay').checked = state.showOverlay;
  }
}

function setupTabs() {
  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(item => item.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
    tab.classList.add('active');
    $(tab.dataset.tab).classList.add('active');
  }));
}

function setupControls() {
  ['homeTeam', 'awayTeam'].forEach(id => $(id).addEventListener('input', event => {
    state[id === 'homeTeam' ? 'homeTeam' : 'awayTeam'] = event.target.value.trim() || (id === 'homeTeam' ? 'Local' : 'Visitante');
    persist();
  }));
  $('period').addEventListener('change', event => { state.period = event.target.value; persist(); });
  $('showOverlay').addEventListener('change', event => { state.showOverlay = event.target.checked; persist(); });
  $('timerToggle').addEventListener('click', () => state.running ? pauseTimer() : startTimer());
  $('timerReset').addEventListener('click', () => { pauseTimer(); state.elapsed = 0; persist(); });
  document.querySelectorAll('.score-btn').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.team === 'home' ? 'homeScore' : 'awayScore';
    state[key] = Math.max(0, state[key] + Number(button.dataset.change));
    persist();
  }));
  $('resetMatch').addEventListener('click', () => resetMatch(true));
  $('openOverlay').addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.set('overlay', '1');
    window.open(url.href, 'marcador-overlay', 'popup,width=900,height=180');
  });
  $('saveMatch').addEventListener('click', saveMatch);
  $('clearMatches').addEventListener('click', () => {
    if (!confirm('¿Eliminar todo el historial?')) return;
    localStorage.removeItem('marcadorMatches');
    renderMatches();
  });
}

function saveMatch() {
  const matches = getMatches();
  matches.unshift({
    date: new Date().toLocaleString('es'),
    homeTeam: state.homeTeam,
    awayTeam: state.awayTeam,
    homeScore: state.homeScore,
    awayScore: state.awayScore,
    period: state.period
  });
  localStorage.setItem('marcadorMatches', JSON.stringify(matches));
  renderMatches();
  alert('Partido guardado en resultados.');
}

function getMatches() {
  try { return JSON.parse(localStorage.getItem('marcadorMatches')) || []; }
  catch (_) { return []; }
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}

function renderMatches() {
  const body = $('matchesBody');
  if (!body) return;
  const matches = getMatches();
  body.innerHTML = matches.length ? matches.map(match => `
    <tr>
      <td>${escapeHtml(match.date)}</td>
      <td>${escapeHtml(match.homeTeam)}</td>
      <td><strong>${match.homeScore} – ${match.awayScore}</strong></td>
      <td>${escapeHtml(match.awayTeam)}</td>
      <td>${escapeHtml(match.period)}</td>
    </tr>`).join('') : '<tr><td colspan="5" class="muted">No hay partidos guardados.</td></tr>';
}

function setupOverlayMode() {
  if (!overlayMode) return;
  $('controlApp').remove();
  $('overlay').classList.add('active');
  document.body.style.background = 'transparent';
  document.body.style.overflow = 'hidden';
  window.addEventListener('storage', event => {
    if (event.key === 'marcadorState') loadAndApplyStorage();
  });
  loadAndApplyStorage();
}

function loadAndApplyStorage() {
  loadState();
  syncText();
}

loadState();
if (!overlayMode) {
  setupTabs();
  setupControls();
  renderMatches();
}
setupOverlayMode();
syncText();
