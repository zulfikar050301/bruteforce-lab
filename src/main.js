import './style.css';
import { CHARSETS, CHARACTER_GROUPS, buildAlphabet, combinationAt, validateTarget } from './engine.js';

const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v15"/>',
  chart: '<path d="M4 3v17h17M8 15l4-5 4 2 5-7"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  step: '<path d="m5 5 10 7-10 7ZM19 5v14"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2 9M3 4v6h6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7Z"/>',
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.info}</svg>`;
const number = value => value.toLocaleString('id-ID');
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
document.querySelector('#app').innerHTML = `
  <header class="header"><div class="header-inner">
    <a class="brand" href="#" aria-label="BruteForce Lab beranda"><span class="brand-symbol">${icon('code')}</span><span>BruteForce<span class="brand-light"> Lab</span><span class="brand-dot">.</span></span></a>
    <nav aria-label="Navigasi utama"><a class="nav-link active" href="#simulasi">${icon('grid')} Simulasi</a><a class="nav-link" href="#konsep">${icon('book')} Konsep dasar</a><a class="nav-link" href="#kompleksitas">${icon('chart')} Kompleksitas</a></nav>
    <span class="header-caption"><span class="online-dot"></span> Ruang belajar algoritma</span>
  </div></header>
  <main>
    <section class="intro" id="simulasi"><div><div class="breadcrumb">Algoritma <span>/</span> Eksplorasi interaktif</div><h1>Setiap kemungkinan punya giliran.</h1><p>Kenali cara kerja brute force. Atur target, jalankan simulasi, dan amati setiap percobaannya.</p></div><div class="intro-tag">${icon('bolt')} Belajar dengan mencoba</div></section>
    <div class="workspace">
      <aside class="panel settings"><div class="panel-title">${icon('grid')} Konfigurasi simulasi</div><div class="settings-body">
        <label class="field-label">Jenis simulasi</label><div class="segmented" role="group" aria-label="Jenis simulasi"><button class="selected" data-mode="pin">${icon('lock')} PIN angka</button><button data-mode="password">${icon('code')} Kata sandi</button></div>
        <fieldset class="character-options"><legend>Jenis karakter</legend><div class="character-grid">${Object.entries(CHARACTER_GROUPS).map(([key, group]) => `<label class="character-option"><input type="checkbox" data-group="${key}" ${key === 'numbers' ? 'checked' : ''} disabled><span>${group.label}<small>${escapeHTML(group.example)}</small></span></label>`).join('')}</div><p id="character-help" class="help">PIN memakai angka. Pilih mode kata sandi untuk menggabungkan jenis karakter.</p></fieldset>
        <div class="field-heading"><label for="length">Panjang karakter</label><select id="length" aria-describedby="length-help">${Array.from({ length: 6 }, (_, i) => `<option value="${i + 1}" ${i === 2 ? 'selected' : ''}>${i + 1} karakter</option>`).join('')}</select></div><p id="length-help" class="help length-help">Perubahan panjang menyesuaikan target dan mengulang simulasi.</p>
        <div class="field-heading"><label for="target">Target PIN</label><span class="small-tag">Bisa diubah</span></div><div class="target-input"><input id="target" value="042" maxlength="6" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="target-help target-error"><button id="visibility" aria-label="Sembunyikan target" title="Tampilkan atau sembunyikan target">${icon('eye')}</button></div><p id="target-help" class="help">Gunakan tepat 3 digit angka (0–9).</p><p id="target-error" class="error" role="alert"></p>
        <div class="rule"></div><details class="charset-details"><summary>Karakter yang digunakan <span id="charset-count">10</span></summary><div id="charset" class="charset"></div></details><p class="help" id="charset-help">10 kemungkinan untuk setiap digit.</p>
        <div class="rule"></div><div class="field-heading"><label for="speed">Kecepatan simulasi</label><span id="speed-label" class="speed-badge">10× / detik</span></div><input id="speed" class="range" type="range" min="0" max="4" value="1" aria-label="Kecepatan simulasi"><div class="range-labels"><span>Pelan</span><span>Cepat</span></div>
        <div class="search-space"><span>Total ruang pencarian</span><strong id="space">1.000 <small>kombinasi</small></strong><div id="formula">10³ = 1.000</div></div>
        <div class="local-note">${icon('info')}<span>Seluruh simulasi berjalan di browser dengan target contoh milikmu.</span></div>
      </div></aside>
      <div class="simulation-content">
      <section class="simulation panel"><div class="simulation-heading"><div class="panel-title"><span class="purple-dot"></span> Arena simulasi</div><span id="status" class="status" role="status">Siap dijalankan</span></div>
        <div class="arena"><div class="arena-label" id="arena-label">Kombinasi yang sedang dicoba</div><div id="digits" class="digits"></div><div class="comparison" id="comparison">${icon('lock')} Mencari target <strong id="target-display">042</strong></div>
          <div class="controls"><button class="primary" id="start">${icon('play')}<span>Mulai simulasi</span></button><button class="secondary" id="step">${icon('step')} Satu langkah</button><button class="reset" id="reset" aria-label="Reset simulasi" title="Reset simulasi">${icon('reset')}</button></div>
          <div class="progress-heading"><span>Progres pencarian</span><strong id="percent">0%</strong></div><div class="progress-track"><div id="progress"></div></div><div class="progress-note"><span id="progress-note">0 dari 1.000 kombinasi diperiksa</span><span>Sesuai urutan alfabet terpilih</span></div>
        </div>
        <div class="metrics"><div><span>${icon('code')} Total percobaan</span><strong id="attempts">0<small> percobaan</small></strong></div><div><span>${icon('clock')} Waktu berjalan</span><strong id="elapsed">0,0<small> detik</small></strong></div><div><span>${icon('bolt')} Kecepatan aktual</span><strong id="actual-speed">0<small> / detik</small></strong></div></div>
      </section>
      <section class="panel history"><div class="history-heading"><div class="panel-title">Riwayat percobaan <span id="history-count">0</span></div><span class="history-caption">12 percobaan terakhir</span></div><div class="table-scroll"><table><thead><tr><th>Percobaan</th><th>Kombinasi</th><th>Hasil</th><th>Waktu aktif</th></tr></thead><tbody id="history-body"></tbody></table><div id="empty-history">${icon('clock')}<p>Belum ada percobaan</p><span>Mulai simulasi untuk melihat proses pencarian.</span></div></div><div class="history-footer"><span class="online-dot"></span> Diperbarui setiap percobaan</div></section>
      <section class="panel algorithm"><div class="panel-title">${icon('code')} Di balik simulasi <span class="small-tag">Pseudocode</span></div><div class="code-block"><div data-line="1"><span>1</span><code><b>untuk setiap</b> kombinasi:</code></div><div data-line="2"><span>2</span><code>  coba(kombinasi)</code></div><div data-line="3"><span>3</span><code>  <b>jika</b> kombinasi == target:</code></div><div data-line="4"><span>4</span><code>    <b>kembalikan</b> "Ditemukan!"</code></div><div data-line="5"><span>5</span><code>  lanjut ke kombinasi berikutnya</code></div></div><div class="algorithm-explanation" id="explanation">${icon('info')}<p>Brute force mencoba setiap kemungkinan secara berurutan sampai menemukan target yang cocok.</p></div></section>
      </div>
    </div>
    <section class="learning" id="konsep"><div class="learning-intro"><span class="learning-icon">${icon('book')}</span><div><h2>Sederhana caranya. Banyak percobaannya.</h2><p>Tak perlu menebak pola. Brute force memeriksa semua kemungkinan.</p></div></div><div class="learning-grid"><article><span class="step-number">01</span><h3>Susun kemungkinan</h3><p>Tentukan karakter dan panjang target. PIN 3 digit punya 10 × 10 × 10 = 1.000 kemungkinan.</p></article><article><span class="step-number">02</span><h3>Coba satu per satu</h3><p>Mulai dari 000, lalu 001, 002, dan seterusnya. Setiap kandidat dibandingkan dengan target.</p></article><article><span class="step-number">03</span><h3>Berhenti saat cocok</h3><p>Jika kandidat sama dengan target, pencarian selesai. Posisi target menentukan jumlah percobaan.</p></article></div></section>
    <section class="complexity" id="kompleksitas"><div><span class="learning-icon">${icon('chart')}</span><h2>Satu karakter tambahan, jauh lebih banyak kemungkinan.</h2><p>Untuk alfabet berukuran <b>k</b> dan panjang tetap <b>n</b>, ruang pencariannya adalah <b>kⁿ</b>. Kasus terbaik hanya 1 percobaan; kasus terburuk memeriksa semua kombinasi.</p><p class="complexity-footnote">Simulasi menganggap panjang target diketahui. Kata sandi memakai 26 huruf kecil; PIN memakai 10 angka.</p></div><div class="complexity-chart" aria-label="Perbandingan ruang pencarian PIN"><div><span>2 digit</span><i style="--bar:8%"></i><strong>100</strong></div><div><span>3 digit</span><i style="--bar:22%"></i><strong>1.000</strong></div><div><span>4 digit</span><i style="--bar:45%"></i><strong>10.000</strong></div><div><span>5 digit</span><i style="--bar:100%"></i><strong>100.000</strong></div><small>Panjang batang bersifat ilustratif · jumlah kombinasi eksak</small></div></section>
    <footer><a href="#" class="footer-brand">${icon('code')} BruteForce Lab.</a><span>Dibuat untuk rasa ingin tahu.</span><span>Eksperimen kecil, pemahaman besar.</span></footer>
  </main>`;

const $ = selector => document.querySelector(selector);
let mode = 'pin', target = '042', running = false, found = false, count = 0, autoCount = 0, elapsed = 0, lastTime = 0, credit = 0, history = [], hidden = false;
const speeds = [1, 10, 50, 200, 1000];
let speed = 10;
let length = 3;
let selectedGroups = ['lowercase'];
const alphabet = () => mode === 'pin' ? CHARSETS.pin : buildAlphabet(selectedGroups);
const total = () => alphabet().length ** length;
const targetError = () => validateTarget(target, mode, alphabet(), length);
const superscript = value => String(value).split('').map(n => '⁰¹²³⁴⁵⁶⁷⁸⁹'[n]).join('');
function reset() {
  running = false; found = false; count = 0; autoCount = 0; elapsed = 0; credit = 0; history = [];
  render();
}
function renderConfig() {
  $('#charset').innerHTML = [...alphabet()].map(c => `<span>${escapeHTML(c)}</span>`).join('');
  $('#charset-count').textContent = alphabet().length;
  $('#space').innerHTML = `${number(total())} <small>kombinasi</small>`;
  $('#formula').textContent = `${alphabet().length}${superscript(length)} = ${number(total())}`;
  $('#charset-help').textContent = `${alphabet().length} kemungkinan untuk setiap ${mode === 'pin' ? 'digit' : 'karakter'}.`;
  $('#target-help').textContent = mode === 'pin' ? `Gunakan tepat ${length} digit angka (0–9).` : `Gunakan tepat ${length} karakter dari jenis yang dipilih.`;
  $('#character-help').textContent = mode === 'pin' ? 'PIN memakai angka. Pilih mode kata sandi untuk menggabungkan jenis karakter.' : 'Gabungkan jenis karakter. Minimal satu jenis harus dipilih.';
  document.querySelectorAll('[data-group]').forEach(input => {
    const selected = mode === 'pin' ? input.dataset.group === 'numbers' : selectedGroups.includes(input.dataset.group);
    input.checked = selected;
    input.disabled = mode === 'pin' || (selectedGroups.length === 1 && selected);
  });
  document.querySelectorAll('[data-mode]').forEach(button => {
    button.classList.toggle('selected', button.dataset.mode === mode);
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  });
  $('.complexity-footnote').textContent = `Simulasi menganggap panjang target diketahui. Pilihan saat ini: ${alphabet().length} karakter berbeda dengan panjang ${length}, menghasilkan ${number(total())} kombinasi. Urutan: angka, huruf kecil, huruf besar, lalu simbol yang dipilih.`;
}
function render() {
  const candidate = count ? combinationAt(count - 1, alphabet(), length) : '–'.repeat(length);
  $('#digits').innerHTML = [...candidate].map((c, i) => `<span class="digit ${found ? 'matched' : count && c === target[i] ? 'partial' : ''}">${escapeHTML(c)}</span>`).join('');
  $('#target-display').textContent = hidden ? '•'.repeat(target.length) : target;
  const error = targetError();
  $('#target-error').textContent = error;
  $('#target').setAttribute('aria-invalid', String(!!error));
  const statusText = found ? 'Target ditemukan' : running ? 'Sedang berjalan' : count ? 'Dijeda' : 'Siap dijalankan';
  if ($('#status').textContent !== statusText) $('#status').textContent = statusText;
  $('#status').className = `status ${found ? 'success' : running ? 'running' : ''}`;
  $('#start').innerHTML = `${icon(running ? 'pause' : 'play')}<span>${found ? 'Selesai' : running ? 'Jeda simulasi' : count ? 'Lanjutkan' : 'Mulai simulasi'}</span>`;
  $('#start').disabled = found || !!error;
  $('#step').disabled = found || running || !!error;
  $('#attempts').innerHTML = `${number(count)}<small> percobaan</small>`;
  $('#elapsed').innerHTML = `${(elapsed / 1000).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}<small> detik</small>`;
  $('#actual-speed').innerHTML = `${elapsed > 0 ? number(Math.round(autoCount / (elapsed / 1000))) : 0}<small> / detik</small>`;
  const pct = count / total() * 100;
  $('#percent').textContent = `${pct.toLocaleString('id-ID', { maximumFractionDigits: 2 })}%`;
  $('#progress').style.width = `${pct}%`;
  $('#progress-note').textContent = `${number(count)} dari ${number(total())} kombinasi diperiksa`;
  $('#history-count').textContent = number(count);
  $('#empty-history').hidden = count > 0;
  $('#history-body').innerHTML = history.map(row => `<tr class="${row.match ? 'found-row' : ''}"><td><span class="row-hash">#</span> ${number(row.index)}</td><td><code>${escapeHTML(row.value)}</code></td><td><span class="result ${row.match ? 'match' : ''}">${row.match ? icon('check') + ' Cocok' : '<span class="result-dot"></span> Tidak cocok'}</span></td><td>${(row.time / 1000).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s</td></tr>`).join('');
  document.querySelectorAll('[data-line]').forEach(line => line.classList.toggle('highlight', count > 0 && Number(line.dataset.line) === (found ? 4 : 3)));
  $('#explanation').innerHTML = `${icon(found ? 'check' : 'info')}<p>${found ? `Target <strong>${hidden ? '•'.repeat(target.length) : escapeHTML(target)}</strong> ditemukan pada percobaan ke-${number(count)}. Algoritma berhenti karena kandidat cocok dengan target.` : count ? `Kandidat <strong>${escapeHTML(candidate)}</strong> belum cocok dengan target. Algoritma melanjutkan ke kombinasi berikutnya. Karakter berwarna ungu menunjukkan posisi yang sudah cocok.` : 'Brute force mencoba setiap kemungkinan secara berurutan sampai menemukan target yang cocok.'}</p>`;
  $('#arena-label').textContent = found ? 'Target berhasil ditemukan!' : 'Kombinasi yang sedang dicoba';
}
function attempt() {
  if (found || count >= total() || targetError()) return;
  const value = combinationAt(count, alphabet(), length);
  count++;
  found = value === target;
  history.unshift({ index: count, value, match: found, time: elapsed });
  if (history.length > 12) history.pop();
  if (found) running = false;
}
function tick(now) {
  const delta = Math.min(now - lastTime, 250);
  lastTime = now;
  if (running) {
    elapsed += delta;
    credit += delta * speed / 1000;
    const batch = Math.floor(credit);
    credit -= batch;
    for (let i = 0; i < batch && running; i++) { attempt(); autoCount++; }
    render();
  }
  requestAnimationFrame(tick);
}
$('#start').addEventListener('click', () => { if (targetError() || found) return; running = !running; credit = 0; render(); });
$('#step').addEventListener('click', () => { attempt(); render(); });
$('#reset').addEventListener('click', reset);
$('#target').addEventListener('input', event => {
  target = event.target.value;
  reset();
});
$('#length').addEventListener('change', event => {
  length = Number(event.target.value);
  target = [...target].map(c => alphabet().includes(c) ? c : alphabet()[0]).join('').slice(0, length).padEnd(length, alphabet()[0]);
  $('#target').value = target;
  renderConfig(); reset();
});
document.querySelectorAll('[data-group]').forEach(input => input.addEventListener('change', () => {
  selectedGroups = [...document.querySelectorAll('[data-group]:checked')].map(checkbox => checkbox.dataset.group);
  renderConfig(); reset();
}));
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
  if (mode === button.dataset.mode) return;
  mode = button.dataset.mode;
  const example = mode === 'pin' ? '042' : 'cat';
  target = [...example].map(c => alphabet().includes(c) ? c : alphabet()[0]).join('').slice(0, length).padEnd(length, alphabet()[0]);
  $('#target').value = target;
  $('#target').inputMode = mode === 'pin' ? 'numeric' : 'text';
  $('.field-heading label[for="target"]').textContent = mode === 'pin' ? 'Target PIN' : 'Target kata sandi';
  renderConfig(); reset();
}));
$('#speed').addEventListener('input', event => { speed = speeds[Number(event.target.value)]; $('#speed-label').textContent = `${number(speed)}× / detik`; event.target.style.setProperty('--range', `${Number(event.target.value) * 25}%`); });
$('#visibility').addEventListener('click', () => { hidden = !hidden; $('#target').type = hidden ? 'password' : 'text'; $('#visibility').setAttribute('aria-label', hidden ? 'Tampilkan target' : 'Sembunyikan target'); render(); });
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => { document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l === link)); }));
renderConfig(); render(); requestAnimationFrame(tick);
