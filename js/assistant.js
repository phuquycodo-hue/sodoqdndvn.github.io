/*
 * TRO LY AI - LUU HOI THOAI KHI CHUYEN TRANG
 * Ban va chi can thay js/assistant.js tren GitHub Pages.
 * - Luu toan bo tin nhan (ca nguon tham khao) va ngu canh hoi thoai trong localStorage.
 * - Tu khoi phuc khi quay lai tro-ly.html hoac tai lai trang.
 * - Neu roi trang trong luc cho AI, tu gui lai cau hoi dang do khi quay lai.
 * - Chi xoa hoi thoai khi nhan nut "Tro chuyen moi".
 * - Khong gui lich su sang may chu nao khac ngoai Worker da cau hinh.
 */
(() => {
  'use strict';
  const form = document.getElementById('aiForm');
  if (!form) return;

  const input = document.getElementById('aiInput');
  const send = document.getElementById('aiSend');
  const log = document.getElementById('aiChatLog');
  const status = document.getElementById('aiStatus');
  const reset = document.getElementById('aiReset');
  const suggestions = document.querySelectorAll('#aiSuggestions [data-question]');
  const endpoint = String(window.HISTORY_AI_CONFIG?.endpoint || '').trim().replace(/\/+$/, '');
  const validEndpoint = /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(endpoint);

  // Key phu thuoc vao origin cua website, khong phu thuoc trang dang xem.
  const STORAGE_KEY = 'qdndvn_tro_ly_lich_su_conversation_v1';
  let messages = [];
  let history = []; // Ngu canh gui den Worker (chi cac cap hoi-dap thanh cong).
  let pending = null; // Cau hoi chua co ket qua neu nguoi dung chuyen trang.
  let busy = false;
  let activeController = null;
  let activeRequest = null;
  let requestGeneration = 0;
  let warnedAboutStorage = false;
  let resumeOnFinish = false;

  function setStatus(s, flag) {
    status.textContent = s;
    status.className = flag ? 'ai-' + flag : '';
  }

  function scroll() { log.scrollTop = log.scrollHeight; }

  function createNode(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  // Giu lai cach hien thi bong chat va nguon tu ban goc; textContent ngan XSS.
  function appendMessage(role, content, sources = [], isError = false) {
    const el = createNode('div', 'ai-message ' + (role === 'user' ? 'ai-user' : 'ai-bot') + (isError ? ' ai-error' : ''));
    const bubble = createNode('div', 'ai-bubble');
    for (const para of String(content).split(/\n\s*\n/).filter(Boolean)) {
      bubble.appendChild(createNode('p', '', para));
    }
    if (Array.isArray(sources) && sources.length) {
      const footer = createNode('div', 'ai-sources');
      footer.appendChild(createNode('div', 'ai-sources-title', 'Nguồn tham khảo để kiểm chứng'));
      const list = createNode('ul', 'ai-source-list');
      for (const s of sources.slice(0, 2)) {
        let url;
        try {
          url = new URL(s.url);
          if (!['https:', 'http:'].includes(url.protocol)) continue;
        } catch { continue; }
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = url.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = String(s.title || url.hostname).slice(0, 180);
        li.append(a, document.createElement('br'), createNode('small', '', url.hostname));
        list.appendChild(li);
      }
      if (list.childElementCount) {
        footer.appendChild(list);
        bubble.appendChild(footer);
      }
    }
    el.appendChild(bubble);
    log.appendChild(el);
    scroll();
    return el;
  }

  function loading() {
    const wrap = createNode('div', 'ai-message ai-bot');
    const bubble = createNode('div', 'ai-bubble');
    const dots = createNode('div', 'ai-loading');
    dots.setAttribute('aria-label', 'Đang tìm nguồn và tổng hợp câu trả lời');
    for (let i = 0; i < 3; i++) dots.appendChild(document.createElement('span'));
    bubble.appendChild(dots);
    wrap.appendChild(bubble);
    log.appendChild(wrap);
    scroll();
    return wrap;
  }

  function normalizeSources(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, 12).filter(s => s && typeof s.url === 'string')
      .map(s => ({url: s.url.slice(0, 2048), title: String(s.title || '').slice(0, 180)}));
  }

  function showStorageWarning() {
    if (warnedAboutStorage) return;
    warnedAboutStorage = true;
    const note = document.querySelector('.ai-note');
    if (!note) return;
    const text = createNode('strong', '', ' Lưu ý: Trình duyệt đang chặn lưu trữ hoặc bộ nhớ đã đầy; lịch sử trò chuyện có thể không được giữ lại khi chuyển trang.');
    text.style.color = '#a24d23';
    note.appendChild(text);
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 1,
        messages,
        history: history.slice(-8),
        pending,
        draft: input.value
      }));
    } catch {
      showStorageWarning();
    }
  }

  function addMessage(role, content, sources = [], isError = false) {
    const item = {
      role: role === 'user' ? 'user' : 'bot',
      content: String(content),
      sources: normalizeSources(sources),
      isError: Boolean(isError)
    };
    messages.push(item);
    appendMessage(item.role, item.content, item.sources, item.isError);
    persist();
  }

  function readSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.version !== 1 || !Array.isArray(saved.messages)) return;
      messages = saved.messages.filter(m => m && ['user', 'bot'].includes(m.role) && typeof m.content === 'string')
        .map(m => ({role: m.role, content: m.content, sources: normalizeSources(m.sources), isError: !!m.isError}));
      history = Array.isArray(saved.history) ? saved.history.filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string').slice(-8) : [];
      pending = saved.pending && typeof saved.pending.question === 'string' && saved.pending.question.trim()
        ? {question: saved.pending.question, context: Array.isArray(saved.pending.context) ? saved.pending.context.slice(-8) : history.slice(-8)}
        : null;
      if (typeof saved.draft === 'string') input.value = saved.draft.slice(0, 500);
      messages.forEach(m => appendMessage(m.role, m.content, m.sources, m.isError));
    } catch {
      showStorageWarning();
    }
  }

  function finishRequest(waiting, controller, generation) {
    waiting.remove();
    if (generation !== requestGeneration) return;
    busy = false;
    send.disabled = false;
    if (activeController === controller) activeController = null;
    activeRequest = null;
    scroll();
    input.focus({preventScroll: true});
    if (resumeOnFinish && pending) {
      resumeOnFinish = false;
      Promise.resolve().then(processPending);
    }
  }

  async function processPending() {
    if (busy || !pending) return;
    const job = pending;
    const generation = ++requestGeneration;
    if (!validEndpoint) {
      pending = null;
      addMessage('bot', 'Trợ lý chưa kết nối dịch vụ AI. Chủ website cần kiểm tra địa chỉ Worker trong data/assistant-config.js.', [], true);
      setStatus('Chưa kết nối dịch vụ AI', 'off');
      return;
    }

    busy = true;
    send.disabled = true;
    setStatus('Đang tra cứu đúng chủ đề và tổng hợp câu trả lời… (bài dài cần thêm thời gian)', '');
    const waiting = loading();
    const controller = new AbortController();
    const requestInfo = {cancelForNavigation: false};
    activeController = controller;
    activeRequest = requestInfo;
    const timeout = setTimeout(() => controller.abort(), 300000);

    try {
      const response = await fetch(endpoint + '/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        // Only send compact context; full answers remain in localStorage.
        body: JSON.stringify({question: job.question, history: job.context.slice(-8).map(m => ({role: m.role, content: String(m.content || '').slice(0, m.role === 'user' ? 500 : 1000)}))}),
        signal: controller.signal,
        credentials: 'omit'
      });
      let data;
      try { data = await response.json(); }
      catch { throw new Error('Phản hồi của máy chủ không hợp lệ.'); }
      if (!response.ok) throw new Error(data?.error || 'Máy chủ hiện chưa thể xử lý yêu cầu.');
      if (generation !== requestGeneration || requestInfo.cancelForNavigation) return;

      const answer = String(data?.answer || '').trim() || 'Tôi chưa tìm được thông tin đủ tin cậy để trả lời.';
      history = [...job.context, {role: 'user', content: job.question}, {role: 'assistant', content: answer}].slice(-8);
      pending = null;
      addMessage('bot', answer, data?.sources);
      setStatus('Sẵn sàng trả lời', 'ok');
    } catch (e) {
      // Khi chuyen trang, giu "pending" de tiep tuc hoi khi quay lai.
      if (generation !== requestGeneration || requestInfo.cancelForNavigation) return;
      pending = null;
      addMessage('bot', e.name === 'AbortError'
        ? 'Yêu cầu mất quá nhiều thời gian. Vui lòng thử lại.'
        : (e.message || 'Không kết nối được dịch vụ. Kiểm tra địa chỉ Worker hoặc giới hạn truy cập.'), [], true);
      setStatus('Lỗi kết nối — vui lòng thử lại', 'off');
    } finally {
      clearTimeout(timeout);
      finishRequest(waiting, controller, generation);
    }
  }

  function sendQuestion(question) {
    if (busy || pending) return;
    question = String(question || '').trim();
    if (!question) return;
    if (question.length > 500) {
      addMessage('bot', 'Câu hỏi tối đa 500 ký tự. Vui lòng rút ngắn.', [], true);
      return;
    }
    input.value = '';
    addMessage('user', question);
    // Ghi xuong localStorage TRUOC khi bat dau goi mang.
    pending = {question, context: history.slice(-8)};
    persist();
    processPending();
  }

  form.addEventListener('submit', e => { e.preventDefault(); sendQuestion(input.value); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!busy) sendQuestion(input.value);
    }
  });
  input.addEventListener('input', persist);
  suggestions.forEach(b => b.addEventListener('click', () => {
    input.value = b.dataset.question || '';
    persist();
    input.focus();
  }));

  reset.addEventListener('click', () => {
    // Huy cau tra loi cu, ngan callback bat dong bo ghi lai lich su sau reset.
    requestGeneration++;
    if (activeController) activeController.abort();
    activeController = null;
    activeRequest = null;
    busy = false;
    send.disabled = false;
    resumeOnFinish = false;
    messages = [];
    history = [];
    pending = null;
    while (log.children.length > 1) log.lastElementChild.remove();
    input.value = '';
    try { localStorage.removeItem(STORAGE_KEY); } catch { showStorageWarning(); }
    setStatus(validEndpoint ? 'Sẵn sàng trả lời' : 'Chưa kết nối dịch vụ AI', validEndpoint ? 'ok' : 'off');
    input.focus();
  });

  // Bo trang giua luc dang cho AI: cau hoi duoc giu lai thay vi ghi mot loi gia.
  window.addEventListener('pagehide', () => {
    if (activeRequest) activeRequest.cancelForNavigation = true;
    if (activeController) activeController.abort();
  });
  // Xu ly trang duoc khoi phuc tu back-forward cache cua trinh duyet.
  window.addEventListener('pageshow', event => {
    if (!event.persisted || !pending) return;
    if (busy) resumeOnFinish = true;
    else processPending();
  });

  readSaved();
  setStatus(validEndpoint ? 'Sẵn sàng trả lời' : 'Chưa kết nối dịch vụ AI', validEndpoint ? 'ok' : 'off');
  if (pending) processPending();
})();
