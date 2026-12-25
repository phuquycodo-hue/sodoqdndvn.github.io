/* BẢN VÁ ÂM THANH SỰ KIỆN – KHÔNG THAY THẾ js/detail.js */
(() => {
  'use strict';
  const host = document.getElementById('eventDetail');
  if (!host || !window.PERIODS) return;
  const params = new URLSearchParams(window.location.search);
  const p = Number(params.get('p'));
  const e = Number(params.get('e'));
  if (!Number.isInteger(p) || !Number.isInteger(e) || p < 0 || e < 0 ||
      params.get('p') === null || params.get('e') === null) return;
  const entry = window.PERIODS[p]?.events?.[e];
  if (!entry) return;

  // Prefer the audio set on an event itself, then the explicit mapping by title / index.
  const mapping = window.EVENT_AUDIO_FILES || {};
  const path = typeof entry.audio === 'string' && entry.audio.trim()
    ? entry.audio.trim()
    : (mapping[entry.title] || mapping[`${p}:${e}`] || '').trim();

  const css = document.createElement('style');
  css.textContent = `
    #eventDetail .event-narration { display:flex; flex-direction:column; align-items:flex-end;
      margin: -4px 0 16px; gap:10px; position:relative; z-index:1; }
    #eventDetail .event-narration__button { display:inline-flex; align-items:center; gap:9px;
      border:1px solid #c6b98f; border-radius:999px; background:#fff9e9; color:#28432e;
      font:inherit; font-weight:700; padding:10px 16px; cursor:pointer;
      box-shadow:0 3px 12px rgba(33,50,32,.09); transition:background .15s,transform .15s; }
    #eventDetail .event-narration__button:hover { background:#f4e9c6; }
    #eventDetail .event-narration__button:focus-visible, #eventDetail .event-narration button:focus-visible,
    #eventDetail .event-narration input:focus-visible, #eventDetail .event-narration select:focus-visible {
      outline:3px solid #ad8d36; outline-offset:3px; }
    #eventDetail .event-narration__button svg { width:20px; height:20px; flex:none; }
    #eventDetail .event-narration__button[data-empty="true"] { opacity:.72; cursor:help; }
    #eventDetail .event-narration__panel { width:min(100%,430px); padding:13px 16px 12px;
      border-radius:16px; border:1px solid #d6cba9; background:#fffdf5; color:#263a29;
      box-shadow:0 6px 22px rgba(30,40,27,.09); box-sizing:border-box; }
    #eventDetail .event-narration__panel[hidden] { display:none!important; }
    #eventDetail .event-narration__controls { display:flex; align-items:center; gap:10px; }
    #eventDetail .event-narration__controls input[type="range"] { flex:1; min-width:0; accent-color:#2b4b35; }
    #eventDetail .event-narration__controls button { font:inherit; border:1px solid #c6b98f;
      border-radius:8px; background:#fff; padding:5px 8px; color:#28432e; cursor:pointer; }
    #eventDetail .event-narration__controls select { color:#28432e; border:1px solid #c6b98f;
      background:#fff; border-radius:8px; padding:5px 3px; }
    #eventDetail .event-narration__time { font-size:.83rem; font-variant-numeric:tabular-nums;
      min-width:82px; text-align:right; }
    #eventDetail .event-narration__status { color:#6b6044; font-size:.83rem; line-height:1.4;
      text-align:right; margin:0; }
    @media(max-width:600px){
      #eventDetail .event-narration__button { padding:9px 12px; font-size:.88rem; }
      #eventDetail .event-narration__panel { width:100%; }
      #eventDetail .event-narration__controls { flex-wrap:wrap; }
      #eventDetail .event-narration__controls input[type="range"] { min-width:120px; }
    }
  `;
  document.head.appendChild(css);

  const dock = document.createElement('div');
  dock.className = 'event-narration';
  dock.setAttribute('aria-label', 'Âm thanh thuyết minh sự kiện');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'event-narration__button';
  toggle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>
    <path d="M18.5 5.5a9.5 9.5 0 0 1 0 13"/></svg>
    <span>Nghe thuyết minh</span>`;
  toggle.setAttribute('aria-label', `Nghe thuyết minh sự kiện: ${entry.title}`);
  toggle.setAttribute('aria-expanded', 'false');
  dock.appendChild(toggle);
  const status = document.createElement('p');
  status.className = 'event-narration__status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  if (!path) {
    toggle.dataset.empty = 'true';
    toggle.title = 'Sự kiện này chưa có bản ghi âm';
    toggle.addEventListener('click', () => {
      status.textContent = 'Sự kiện này chưa được bổ sung bản ghi âm.';
    });
    dock.appendChild(status);
  } else {
    const player = document.createElement('audio');
    player.preload = 'metadata';
    player.src = path;
    const panel = document.createElement('div');
    panel.className = 'event-narration__panel';
    panel.hidden = true;
    panel.innerHTML = `<div class="event-narration__controls">
      <button type="button" data-stop title="Dừng và phát lại từ đầu">■ Dừng</button>
      <input type="range" data-seek min="0" max="1000" value="0" step="1"
        aria-label="Tua đến vị trí âm thanh" />
      <span class="event-narration__time" data-time>0:00 / --:--</span>
      <select data-speed aria-label="Tốc độ phát">
        <option value="1">1×</option><option value="1.25">1.25×</option>
        <option value="1.5">1.5×</option><option value="2">2×</option>
      </select>
    </div>`;
    const seek = panel.querySelector('[data-seek]');
    const timeLabel = panel.querySelector('[data-time]');
    const stop = panel.querySelector('[data-stop]');
    const speed = panel.querySelector('[data-speed]');
    const caption = toggle.querySelector('span');
    const fmt = v => Number.isFinite(v) && v >= 0
      ? `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}` : '--:--';
    const refresh = () => {
      timeLabel.textContent = `${fmt(player.currentTime)} / ${fmt(player.duration)}`;
      if (Number.isFinite(player.duration) && player.duration > 0) {
        seek.value = String(Math.round(1000 * player.currentTime / player.duration));
      }
    };
    const stopped = () => {
      caption.textContent = 'Nghe thuyết minh';
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
    };
    toggle.addEventListener('click', async () => {
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      if (!player.paused) {
        player.pause(); caption.textContent = 'Tiếp tục nghe';
        status.textContent = 'Đã tạm dừng.';
        return;
      }
      try {
        await player.play();
        caption.textContent = 'Tạm dừng thuyết minh';
        status.textContent = 'Đang phát bản ghi âm.';
      } catch (_) {
        caption.textContent = 'Nghe thuyết minh';
        status.textContent = 'Không phát được âm thanh. Hãy kiểm tra tệp MP3 và đường dẫn.';
      }
    });
    stop.addEventListener('click', () => {
      player.pause(); player.currentTime = 0;
      refresh(); stopped(); status.textContent = 'Đã dừng phát.';
    });
    seek.addEventListener('input', () => {
      if (Number.isFinite(player.duration) && player.duration > 0) {
        player.currentTime = player.duration * Number(seek.value) / 1000;
      }
    });
    speed.addEventListener('change', () => { player.playbackRate = Number(speed.value) || 1; });
    player.addEventListener('loadedmetadata', refresh);
    player.addEventListener('timeupdate', refresh);
    player.addEventListener('durationchange', refresh);
    player.addEventListener('ended', () => { stopped(); status.textContent = 'Đã nghe hết bản thuyết minh.'; });
    player.addEventListener('error', () => {
      stopped();
      status.textContent = 'Không tìm thấy hoặc không đọc được tệp ghi âm. Kiểm tra đường dẫn trong data/event-audio.js.';
    });
    dock.append(panel, status, player);
    window.addEventListener('pagehide', () => player.pause());
  }
  // Anchor to the page title, not to #articleText (which is redrawn by pagination).
  const title = host.querySelector('h1.page-title') || host.querySelector('h1');
  if (title) title.insertAdjacentElement('afterend', dock);
  else host.prepend(dock);
})();
