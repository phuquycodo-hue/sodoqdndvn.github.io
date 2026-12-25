/* Trình phát MP3 V3 cho trang chi tiết 9 truyền thống.
 * Nút trên chỉ mở/ẩn khung; nút trong khung phát/tạm dừng và tiếp tục đúng vị trí.
 */
(() => {
  'use strict';
  const detail = document.getElementById('traditionDetail');
  if (!detail) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));
  const traditions = Array.isArray(window.VPA_TRADITIONS) ? window.VPA_TRADITIONS : [];
  const tradition = traditions.find(item => Number(item.id) === id);
  if (!Number.isInteger(id) || !tradition) return;

  const files = window.VPA_TRADITION_AUDIO || {};
  const src = typeof files[id] === 'string' ? files[id].trim() : '';

  const style = document.createElement('style');
  style.textContent = `
    .tt-audio-card{box-sizing:border-box;margin:18px 0 22px;padding:14px 16px;border:1px solid #d9c99e;border-radius:16px;background:linear-gradient(135deg,#fffdf6,#f7f0df);box-shadow:0 5px 18px rgba(65,42,20,.08);color:#2d392c}
    .tt-audio-head{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
    .tt-audio-title{font-weight:800;color:#6d1d19;letter-spacing:.02em}
    .tt-audio-subtitle{font-size:.88rem;color:#756b57;margin-top:4px}
    .tt-audio-toggle{display:inline-flex;align-items:center;gap:9px;border:1px solid #9f7d3e;border-radius:999px;background:#781d19;color:#fff;padding:10px 17px;font:inherit;font-weight:750;cursor:pointer;box-shadow:0 3px 10px rgba(70,20,15,.14)}
    .tt-audio-toggle:hover{background:#922923}
    .tt-audio-panel{margin-top:13px;padding:12px 14px;border-radius:12px;background:#fff;border:1px solid #e4dac3}
    .tt-audio-panel[hidden]{display:none!important}
    .tt-audio-controls{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
    .tt-audio-play{min-width:112px;border:1px solid #9f7d3e;border-radius:9px;background:#294832;color:#fff;padding:8px 12px;font:inherit;font-weight:750;cursor:pointer}
    .tt-audio-play:hover{background:#365b40}
    .tt-audio-seek{flex:1;min-width:110px;accent-color:#781d19;cursor:pointer}
    .tt-audio-time{min-width:86px;text-align:right;font-size:.84rem;font-variant-numeric:tabular-nums;color:#514b3b}
    .tt-audio-rate{border:1px solid #cfc3a9;border-radius:8px;background:#fff;padding:6px;color:#3c4638;font:inherit}
    .tt-audio-status{margin:9px 0 0;color:#766746;font-size:.86rem;line-height:1.45}
    .tt-audio-source{display:none}
    @media(max-width:600px){.tt-audio-card{padding:13px}.tt-audio-head{align-items:flex-start}.tt-audio-toggle{width:100%;justify-content:center}.tt-audio-controls{gap:7px}}
  `;
  document.head.appendChild(style);

  const dock = document.createElement('section');
  dock.className = 'tt-audio-card';
  dock.setAttribute('aria-label', 'Nghe thuyết minh truyền thống');
  dock.innerHTML = `
    <div class="tt-audio-head">
      <div><div class="tt-audio-title">THUYẾT MINH ÂM THANH</div>
      <div class="tt-audio-subtitle">Truyền thống thứ ${String(id).padStart(2, '0')} · ${escapeText(tradition.title)}</div></div>
      <button type="button" class="tt-audio-toggle" aria-expanded="false"><span aria-hidden="true">🔊</span><span data-toggle-label>Nghe thuyết minh</span></button>
    </div>
    <div class="tt-audio-panel" hidden>
      <div class="tt-audio-controls">
        <button type="button" class="tt-audio-play" data-play ${src ? '' : 'disabled'}>▶ Phát</button>
        <input class="tt-audio-seek" data-seek type="range" min="0" max="1000" value="0" step="1" aria-label="Tua đến vị trí âm thanh" disabled>
        <span class="tt-audio-time" data-time>0:00 / --:--</span>
        <select class="tt-audio-rate" data-rate aria-label="Tốc độ phát"><option value="1">1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option><option value="2">2×</option></select>
      </div>
      <p class="tt-audio-status" role="status" aria-live="polite">${src ? 'Nhấn “Phát” để nghe bản thuyết minh.' : 'Chưa có bản ghi âm MP3 cho truyền thống này.'}</p>
      <audio class="tt-audio-source" preload="metadata"></audio>
    </div>`;

  detail.parentNode.insertBefore(dock, detail);

  const toggle = dock.querySelector('.tt-audio-toggle');
  const toggleLabel = dock.querySelector('[data-toggle-label]');
  const panel = dock.querySelector('.tt-audio-panel');
  const player = dock.querySelector('audio');
  const playButton = dock.querySelector('[data-play]');
  const seek = dock.querySelector('[data-seek]');
  const timeLabel = dock.querySelector('[data-time]');
  const rate = dock.querySelector('[data-rate]');
  const status = dock.querySelector('.tt-audio-status');
  let hasStarted = false;
  let seeking = false;

  if (src) player.src = src;

  const formatTime = value => Number.isFinite(value) && value >= 0
    ? `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}` : '--:--';
  const refresh = () => {
    timeLabel.textContent = `${formatTime(player.currentTime)} / ${formatTime(player.duration)}`;
    const validDuration = Number.isFinite(player.duration) && player.duration > 0;
    seek.disabled = !src || !validDuration;
    if (validDuration && !seeking) seek.value = String(Math.round(1000 * player.currentTime / player.duration));
  };
  const refreshButton = () => {
    if (!src) return;
    if (player.ended) playButton.textContent = '↻ Nghe lại';
    else if (player.paused) playButton.textContent = hasStarted ? '▶ Tiếp tục' : '▶ Phát';
    else playButton.textContent = 'Ⅱ Dừng';
  };

  toggle.addEventListener('click', () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening));
    toggleLabel.textContent = opening ? 'Ẩn trình phát' : 'Nghe thuyết minh';
    if (!opening && !player.paused) player.pause(); // giữ nguyên currentTime
  });

  playButton.addEventListener('click', async () => {
    if (!src) return;
    if (player.paused) {
      if (player.ended) player.currentTime = 0;
      try {
        await player.play();
        hasStarted = true;
        status.textContent = 'Đang phát thuyết minh.';
      } catch (_) {
        status.textContent = 'Không phát được MP3. Kiểm tra tên tệp, đường dẫn và bảo đảm file đã được tải lên GitHub.';
      }
    } else {
      player.pause(); // tạm dừng, không tua về đầu
      status.textContent = `Đã tạm dừng tại ${formatTime(player.currentTime)}.`;
    }
    refreshButton();
  });

  seek.addEventListener('pointerdown', () => { seeking = true; });
  seek.addEventListener('pointerup', () => { seeking = false; refresh(); });
  seek.addEventListener('input', () => {
    if (Number.isFinite(player.duration) && player.duration > 0) {
      player.currentTime = player.duration * Number(seek.value) / 1000;
      timeLabel.textContent = `${formatTime(player.currentTime)} / ${formatTime(player.duration)}`;
    }
  });
  seek.addEventListener('change', () => { seeking = false; refresh(); });
  rate.addEventListener('change', () => { player.playbackRate = Number(rate.value) || 1; });
  player.addEventListener('loadedmetadata', refresh);
  player.addEventListener('durationchange', refresh);
  player.addEventListener('timeupdate', refresh);
  player.addEventListener('play', () => { hasStarted = true; refreshButton(); status.textContent = 'Đang phát thuyết minh.'; });
  player.addEventListener('pause', refreshButton);
  player.addEventListener('ended', () => { refresh(); refreshButton(); status.textContent = 'Đã nghe hết bản thuyết minh. Bạn có thể chọn “Nghe lại”.'; });
  player.addEventListener('error', () => { refreshButton(); status.textContent = 'Không tìm thấy hoặc không đọc được MP3. Kiểm tra đường dẫn trong data/tradition-audio.js.'; });
  refresh();
  refreshButton();
  window.addEventListener('pagehide', () => player.pause());

  function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }
})();
