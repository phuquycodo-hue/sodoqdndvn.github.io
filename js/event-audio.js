/* BẢN VÁ ÂM THANH SỰ KIỆN V3
 * - Nút "Nghe thuyết minh" chỉ mở/ẩn khung trình phát.
 * - Nút "Dừng" chuyển thành "▶ Tiếp tục" và giữ nguyên currentTime.
 * - Không thay thế js/detail.js hoặc data/event-audio.js.
 */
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

  const mapping = window.EVENT_AUDIO_FILES || {};
  const path = typeof entry.audio === 'string' && entry.audio.trim()
    ? entry.audio.trim()
    : String(mapping[entry.title] || mapping[`${p}:${e}`] || '').trim();

  const css = document.createElement('style');
  css.textContent = `
    #eventDetail .event-narration{display:flex;flex-direction:column;align-items:flex-end;margin:-4px 0 16px;gap:10px;position:relative;z-index:2}
    #eventDetail .event-narration__button{display:inline-flex;align-items:center;gap:9px;border:1px solid #c6b98f;border-radius:999px;background:#fff9e9;color:#28432e;font:inherit;font-weight:700;padding:10px 16px;cursor:pointer;box-shadow:0 3px 12px rgba(33,50,32,.09);transition:background .15s,transform .15s}
    #eventDetail .event-narration__button:hover{background:#f4e9c6}
    #eventDetail .event-narration__button:focus-visible,#eventDetail .event-narration button:focus-visible,#eventDetail .event-narration input:focus-visible,#eventDetail .event-narration select:focus-visible{outline:3px solid #ad8d36;outline-offset:3px}
    #eventDetail .event-narration__button svg{width:20px;height:20px;flex:none}
    #eventDetail .event-narration__panel{width:min(100%,520px);padding:14px 16px 12px;border-radius:16px;border:1px solid #d6cba9;background:#fffdf5;color:#263a29;box-shadow:0 6px 22px rgba(30,40,27,.09);box-sizing:border-box}
    #eventDetail .event-narration__panel[hidden]{display:none!important}
    #eventDetail .event-narration__controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    #eventDetail .event-narration__play{min-width:112px;border:1px solid #c6b98f;border-radius:9px;background:#294832;color:#fff;font:inherit;font-weight:750;padding:8px 12px;cursor:pointer}
    #eventDetail .event-narration__play:hover{background:#365b40}
    #eventDetail .event-narration__seek{flex:1;min-width:110px;accent-color:#2b4b35;cursor:pointer}
    #eventDetail .event-narration__time{font-size:.83rem;font-variant-numeric:tabular-nums;min-width:86px;text-align:right;color:#514b3b}
    #eventDetail .event-narration__speed{color:#28432e;border:1px solid #c6b98f;background:#fff;border-radius:8px;padding:7px 5px;font:inherit}
    #eventDetail .event-narration__status{color:#6b6044;font-size:.84rem;line-height:1.45;text-align:left;margin:10px 0 0}
    #eventDetail .event-narration__audio{display:none}
    @media(max-width:600px){#eventDetail .event-narration__button{padding:9px 12px;font-size:.88rem}#eventDetail .event-narration__panel{width:100%;padding:12px}#eventDetail .event-narration__controls{gap:8px}#eventDetail .event-narration__play{min-width:104px}}
  `;
  document.head.appendChild(css);

  const dock = document.createElement('div');
  dock.className = 'event-narration';
  dock.setAttribute('aria-label', 'Âm thanh thuyết minh sự kiện');

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'event-narration__button';
  toggle.setAttribute('aria-label', `Mở trình phát thuyết minh: ${entry.title}`);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9.5 9.5 0 0 1 0 13"/></svg><span data-toggle-label>Nghe thuyết minh</span>`;

  const panel = document.createElement('section');
  panel.className = 'event-narration__panel';
  panel.hidden = true;

  const status = document.createElement('p');
  status.className = 'event-narration__status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  if (!path) {
    status.textContent = 'Sự kiện này chưa được bổ sung bản ghi âm.';
    panel.appendChild(status);
  } else {
    const player = document.createElement('audio');
    player.className = 'event-narration__audio';
    player.preload = 'metadata';
    player.src = path;

    const controls = document.createElement('div');
    controls.className = 'event-narration__controls';
    controls.innerHTML = `
      <button type="button" class="event-narration__play" data-play aria-label="Phát thuyết minh">▶ Phát</button>
      <input class="event-narration__seek" data-seek type="range" min="0" max="1000" value="0" step="1" aria-label="Tua đến vị trí âm thanh" disabled>
      <span class="event-narration__time" data-time>0:00 / --:--</span>
      <select class="event-narration__speed" data-speed aria-label="Tốc độ phát"><option value="1">1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option><option value="2">2×</option></select>
    `;
    panel.append(controls, status, player);

    const playButton = controls.querySelector('[data-play]');
    const seek = controls.querySelector('[data-seek]');
    const timeLabel = controls.querySelector('[data-time]');
    const speed = controls.querySelector('[data-speed]');
    let hasStarted = false;
    let seeking = false;

    const formatTime = value => Number.isFinite(value) && value >= 0
      ? `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`
      : '--:--';

    const refresh = () => {
      timeLabel.textContent = `${formatTime(player.currentTime)} / ${formatTime(player.duration)}`;
      const validDuration = Number.isFinite(player.duration) && player.duration > 0;
      seek.disabled = !validDuration;
      if (validDuration && !seeking) {
        seek.value = String(Math.round(1000 * player.currentTime / player.duration));
      }
    };

    const refreshPlayButton = () => {
      if (player.ended) {
        playButton.textContent = '↻ Nghe lại';
        playButton.setAttribute('aria-label', 'Nghe lại từ đầu');
        playButton.title = 'Bản ghi đã kết thúc; phát lại từ đầu';
      } else if (player.paused) {
        playButton.textContent = hasStarted ? '▶ Tiếp tục' : '▶ Phát';
        playButton.setAttribute('aria-label', hasStarted ? 'Tiếp tục nghe' : 'Phát thuyết minh');
        playButton.title = hasStarted ? 'Tiếp tục từ vị trí đang dừng' : 'Phát thuyết minh';
      } else {
        playButton.textContent = 'Ⅱ Dừng';
        playButton.setAttribute('aria-label', 'Tạm dừng thuyết minh');
        playButton.title = 'Tạm dừng tại vị trí hiện tại';
      }
    };

    playButton.addEventListener('click', async () => {
      if (player.paused) {
        // Chỉ đưa về đầu khi bản ghi đã phát hết; pause bình thường luôn giữ currentTime.
        if (player.ended) player.currentTime = 0;
        try {
          await player.play();
          hasStarted = true;
          status.textContent = 'Đang phát thuyết minh.';
        } catch (_) {
          status.textContent = 'Không phát được âm thanh. Hãy kiểm tra tệp MP3, đường dẫn và quyền truy cập.';
        }
      } else {
        player.pause(); // Không đặt currentTime = 0: lần sau sẽ tiếp tục đúng vị trí.
        status.textContent = `Đã tạm dừng tại ${formatTime(player.currentTime)}.`;
      }
      refreshPlayButton();
    });

    seek.addEventListener('pointerdown', () => { seeking = true; });
    seek.addEventListener('pointerup', () => { seeking = false; refresh(); });
    seek.addEventListener('input', () => {
      if (Number.isFinite(player.duration) && player.duration > 0) {
        const nextTime = player.duration * Number(seek.value) / 1000;
        player.currentTime = nextTime;
        timeLabel.textContent = `${formatTime(nextTime)} / ${formatTime(player.duration)}`;
      }
    });
    seek.addEventListener('change', () => { seeking = false; refresh(); });
    speed.addEventListener('change', () => { player.playbackRate = Number(speed.value) || 1; });

    player.addEventListener('loadedmetadata', refresh);
    player.addEventListener('durationchange', refresh);
    player.addEventListener('timeupdate', refresh);
    player.addEventListener('play', () => { hasStarted = true; refreshPlayButton(); status.textContent = 'Đang phát thuyết minh.'; });
    player.addEventListener('pause', () => { refreshPlayButton(); });
    player.addEventListener('ended', () => {
      refresh(); refreshPlayButton();
      status.textContent = 'Đã nghe hết bản thuyết minh. Bạn có thể chọn “Nghe lại”.';
    });
    player.addEventListener('error', () => {
      refreshPlayButton();
      status.textContent = 'Không tìm thấy hoặc không đọc được tệp ghi âm. Kiểm tra đường dẫn trong data/event-audio.js.';
    });
    refresh();
    refreshPlayButton();
    window.addEventListener('pagehide', () => player.pause());
  }

  dock.append(toggle, panel);
  const title = host.querySelector('h1.page-title') || host.querySelector('h1');
  if (title) title.insertAdjacentElement('afterend', dock);
  else host.prepend(dock);

  const toggleLabel = toggle.querySelector('[data-toggle-label]');
  toggle.addEventListener('click', () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening));
    toggleLabel.textContent = opening ? 'Ẩn trình phát' : 'Nghe thuyết minh';
    toggle.setAttribute('aria-label', opening ? `Ẩn trình phát thuyết minh: ${entry.title}` : `Mở trình phát thuyết minh: ${entry.title}`);
    // Khi ẩn khung, tạm dừng nhưng giữ nguyên thời điểm để lần mở sau nghe tiếp.
    if (!opening) {
      const player = panel.querySelector('audio');
      if (player && !player.paused) player.pause();
    }
  });
})();
