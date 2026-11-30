(()=>{
'use strict';
const form=document.getElementById('aiForm');
if(!form)return;
const input=document.getElementById('aiInput'),send=document.getElementById('aiSend'),log=document.getElementById('aiChatLog'),status=document.getElementById('aiStatus'),reset=document.getElementById('aiReset');
const suggestions=document.querySelectorAll('#aiSuggestions [data-question]');
const endpoint=String(window.HISTORY_AI_CONFIG?.endpoint||'').trim().replace(/\/+$/,'');
const validEndpoint=/^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(endpoint);
let history=[], busy=false, activeController=null;
function setStatus(s,flag){status.textContent=s;status.className=flag?'ai-'+flag:'';}
function scroll(){log.scrollTop=log.scrollHeight;}
function createNode(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;}
function appendMessage(role,content,sources=[],isError=false){
  const el=createNode('div','ai-message '+(role==='user'?'ai-user':'ai-bot')+(isError?' ai-error':''));
  const bubble=createNode('div','ai-bubble');
  for(const para of String(content).split(/\n\s*\n/).filter(Boolean))bubble.appendChild(createNode('p','',para));
  if(sources.length){
    const footer=createNode('div','ai-sources');footer.appendChild(createNode('div','ai-sources-title','Nguồn tham khảo để kiểm chứng'));
    const list=createNode('ul','ai-source-list');
    for(const s of sources.slice(0,7)){
      let url;
      try{url=new URL(s.url);if(!['https:','http:'].includes(url.protocol))continue;}catch{continue;}
      const li=document.createElement('li'),a=document.createElement('a');
      a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=(s.title||url.hostname).slice(0,180);
      const host=createNode('small','',url.hostname);
      li.append(a,document.createElement('br'),host);list.appendChild(li);
    }
    footer.appendChild(list);bubble.appendChild(footer);
  }
  el.appendChild(bubble);log.appendChild(el);scroll();return el;
}
function loading(){const wrap=createNode('div','ai-message ai-bot'),bubble=createNode('div','ai-bubble'),dots=createNode('div','ai-loading');dots.setAttribute('aria-label','Đang tìm nguồn và tổng hợp câu trả lời');for(let i=0;i<3;i++)dots.appendChild(document.createElement('span'));bubble.appendChild(dots);wrap.appendChild(bubble);log.appendChild(wrap);scroll();return wrap;}
async function sendQuestion(question){
  if(busy)return;question=String(question||'').trim();if(!question)return;
  if(question.length>500){appendMessage('bot','Câu hỏi tối đa 500 ký tự. Vui lòng rút ngắn.',[],true);return;}
  appendMessage('user',question);input.value='';
  if(!validEndpoint){appendMessage('bot','Trợ lý chưa kết nối dịch vụ AI. Chủ website cần triển khai Cloudflare Worker và điền địa chỉ vào data/assistant-config.js. Xem HUONG_DAN_CAI_DAT.txt trong bản vá.',[],true);setStatus('Chưa kết nối dịch vụ AI','off');return;}
  busy=true;send.disabled=true;setStatus('Đang tra cứu nguồn lịch sử…','');const waiting=loading();
  const controller=new AbortController();activeController=controller;
  const timeout=setTimeout(()=>controller.abort(),55000);
  try{
    const response=await fetch(endpoint+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history:history.slice(-8)}),signal:controller.signal,credentials:'omit'});
    let data;try{data=await response.json()}catch{throw new Error('Phản hồi của máy chủ không hợp lệ.');}
    if(!response.ok)throw new Error(data?.error||'Máy chủ hiện chưa thể xử lý yêu cầu.');
    const text=String(data.answer||'').trim()||'Tôi chưa tìm được thông tin đủ tin cậy để trả lời.';
    appendMessage('bot',text,Array.isArray(data.sources)?data.sources:[]);
    history.push({role:'user',content:question},{role:'assistant',content:text});
    history=history.slice(-8);
    setStatus('Sẵn sàng trả lời','ok');
  }catch(e){
    appendMessage('bot',e.name==='AbortError'?'Yêu cầu mất quá nhiều thời gian. Vui lòng thử lại.':(e.message||'Không kết nối được dịch vụ. Kiểm tra địa chỉ Worker, khóa API hoặc giới hạn truy cập.'),[],true);
    setStatus('Lỗi kết nối — vui lòng thử lại','off');
  }finally{clearTimeout(timeout);waiting.remove();busy=false;send.disabled=false;activeController=null;scroll();input.focus();}
}
form.addEventListener('submit',e=>{e.preventDefault();sendQuestion(input.value);});
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();if(!busy)sendQuestion(input.value);}});
suggestions.forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.question;input.focus();}));
reset.addEventListener('click',()=>{if(activeController)activeController.abort();history=[];log.querySelectorAll('.ai-message:not(:first-child)').forEach(el=>el.remove());setStatus(validEndpoint?'Sẵn sàng trả lời':'Chưa kết nối dịch vụ AI',validEndpoint?'ok':'off');input.value='';input.focus();});
setStatus(validEndpoint?'Sẵn sàng trả lời':'Chưa kết nối dịch vụ AI',validEndpoint?'ok':'off');
})();
