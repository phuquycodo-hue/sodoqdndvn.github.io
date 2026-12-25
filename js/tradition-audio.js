/* Trình phát MP3 cho trang chi tiết 9 truyền thống – tương thích truyen-thong.js */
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
    .tt-audio-card{box-sizing:border-box;margin:18px 0 22px;padding:16px 18px;border:1px solid #d9c99e;border-radius:16px;background:linear-gradient(135deg,#fffdf6,#f7f0df);box-shadow:0 5px 18px rgba(65,42,20,.08);color:#2d392c}
    .tt-audio-head{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
    .tt-audio-title{font-weight:800;color:#6d1d19;letter-spacing:.02em}
    .tt-audio-subtitle{font-size:.88rem;color:#756b57;margin-top:4px}
    .tt-audio-toggle{display:inline-flex;align-items:center;gap:9px;border:1px solid #9f7d3e;border-radius:999px;background:#781d19;color:#fff;padding:10px 17px;font:inherit;font-weight:750;cursor:pointer;box-shadow:0 3px 10px rgba(70,20,15,.14)}
    .tt-audio-toggle:hover{background:#922923}
    .tt-audio-toggle:focus-visible,.tt-audio-rate:focus-visible,.tt-audio-player:focus-visible{outline:3px solid #c49b43;outline-offset:3px}
    .tt-audio-panel{margin-top:13px;padding:12px 14px;border-radius:12px;background:#fff;border:1px solid #e4dac3}
    .tt-audio-panel[hidden]{display:none!important}
    .tt-audio-player{display:block;width:100%;min-height:40px}
    .tt-audio-tools{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:8px;font-size:.9rem}
    .tt-audio-rate{border:1px solid #cfc3a9;border-radius:8px;background:#fff;padding:5px 8px;color:#3c4638;font:inherit}
    .tt-audio-status{margin:9px 0 0;color:#766746;font-size:.86rem;line-height:1.45}
    @media(max-width:600px){.tt-audio-card{padding:13px}.tt-audio-head{align-items:flex-start}.tt-audio-toggle{width:100%;justify-content:center}}
  `;
  document.head.appendChild(style);

  const dock = document.createElement('section');
  dock.className = 'tt-audio-card';
  dock.setAttribute('aria-label', 'Nghe thuyết minh truyền thống');
  dock.innerHTML = `
    <div class="tt-audio-head">
      <div><div class="tt-audio-title">THUYẾT MINH ÂM THANH</div>
      <div class="tt-audio-subtitle">Truyền thống thứ ${String(id).padStart(2, '0')} · ${escapeText(tradition.title)}</div></div>
      <button type="button" class="tt-audio-toggle"><span aria-hidden="true">▶</span><span data-caption>Nghe thuyết minh</span></button>
    </div>
    <div class="tt-audio-panel" hidden>
      <audio class="tt-audio-player" controls preload="none"></audio>
      <div class="tt-audio-tools"><label for="ttAudioRate">Tốc độ phát</label>
        <select class="tt-audio-rate" id="ttAudioRate" aria-label="Tốc độ phát">
          <option value="1">1×</option><option value="1.25">1,25×</option>
          <option value="1.5">1,5×</option><option value="2">2×</option>
        </select>
      </div>
    </div>
    <p class="tt-audio-status" role="status" aria-live="polite">${src ? 'Nhấn “Nghe thuyết minh” để phát bản ghi âm.' : 'Chưa có đường dẫn MP3 cho truyền thống này.'}</p>`;

  // Đặt bộ phát ngoài #traditionDetail để không bị xóa khi chuyển Trang trước / Trang tiếp.
  detail.parentNode.insertBefore(dock, detail);

  const button = dock.querySelector('.tt-audio-toggle');
  const caption = dock.querySelector('[data-caption]');
  const panel = dock.querySelector('.tt-audio-panel');
  const player = dock.querySelector('audio');
  const status = dock.querySelector('.tt-audio-status');
  const rate = dock.querySelector('.tt-audio-rate');
  let initialized = false;

  button.addEventListener('click', async () => {
    if (!src) {
      panel.hidden = false;
      status.textContent = 'Chưa có MP3. Hãy tải file vào audio/traditions/ và kiểm tra đường dẫn trong data/tradition-audio.js.';
      return;
    }
    panel.hidden = false;
    if (!initialized) {
      player.src = src;
      initialized = true;
    }
    if (!player.paused) {
      player.pause();
      caption.textContent = 'Tiếp tục nghe';
      status.textContent = 'Đã tạm dừng thuyết minh.';
      return;
    }
    try {
      await player.play();
      caption.textContent = 'Tạm dừng thuyết minh';
      status.textContent = 'Đang phát thuyết minh.';
    } catch (error) {
      caption.textContent = 'Nghe thuyết minh';
      status.textContent = 'Không phát được MP3. Kiểm tra tên tệp, đường dẫn và bảo đảm file đã được tải lên GitHub.';
    }
  });

  player.addEventListener('play', () => { caption.textContent = 'Tạm dừng thuyết minh'; });
  player.addEventListener('pause', () => {
    if (!player.ended && player.currentTime > 0) caption.textContent = 'Tiếp tục nghe';
  });
  player.addEventListener('ended', () => {
    caption.textContent = 'Nghe lại thuyết minh';
    status.textContent = 'Đã nghe hết bản thuyết minh.';
  });
  player.addEventListener('error', () => {
    caption.textContent = 'Nghe thuyết minh';
    status.textContent = 'Không tìm thấy hoặc không đọc được MP3. Kiểm tra đường dẫn trong data/tradition-audio.js và tên file trên GitHub.';
  });
  rate.addEventListener('change', () => { player.playbackRate = Number(rate.value) || 1; });
  window.addEventListener('pagehide', () => player.pause());

  function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }
})();
