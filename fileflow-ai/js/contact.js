'use strict';

function init_contact() {
  initAttachZone();
  loadContactPrefill();
}

/* ── Contact type tabs ───────────────────────────────────── */
window.setContactType = function(type, btn) {
  document.querySelectorAll('.ct-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('contact-type').value = type;

  const extraEl = document.getElementById('extra-fields');
  const subjectEl = document.getElementById('cf-subject');
  extraEl.innerHTML = '';

  if (type === 'bug') {
    subjectEl.value = 'Bug Report: ';
    extraEl.innerHTML = `
      <div class="input-wrap" style="margin-bottom:var(--sp-4)">
        <label class="input-label" for="bug-severity">Severity</label>
        <select class="input" id="bug-severity">
          <option>Low — minor inconvenience</option>
          <option>Medium — feature not working</option>
          <option selected>High — blocking my workflow</option>
          <option>Critical — data loss or security issue</option>
        </select>
      </div>
      <div class="input-wrap" style="margin-bottom:var(--sp-4)">
        <label class="input-label" for="bug-steps">Steps to reproduce</label>
        <textarea class="input" id="bug-steps" rows="3" placeholder="1. Open dashboard&#10;2. Click upload&#10;3. …"></textarea>
      </div>`;
  } else if (type === 'billing') {
    subjectEl.value = 'Billing question: ';
    extraEl.innerHTML = `
      <div class="input-wrap" style="margin-bottom:var(--sp-4)">
        <label class="input-label" for="billing-type">Billing issue type</label>
        <select class="input" id="billing-type">
          <option>Charge I don't recognize</option>
          <option>Request a refund</option>
          <option>Change plan</option>
          <option>Cancel subscription</option>
          <option>Download invoice</option>
        </select>
      </div>`;
  } else if (type === 'feature') {
    subjectEl.value = 'Feature Request: ';
    extraEl.innerHTML = `
      <div class="input-wrap" style="margin-bottom:var(--sp-4)">
        <label class="input-label" for="feature-priority">How important is this to you?</label>
        <select class="input" id="feature-priority">
          <option>Nice to have</option>
          <option>Would improve my workflow</option>
          <option>Blocking me from using FileFlow</option>
        </select>
      </div>`;
  } else if (type === 'sales') {
    subjectEl.value = 'Enterprise inquiry: ';
    extraEl.innerHTML = `
      <div class="grid-2" style="gap:var(--sp-4);margin-bottom:var(--sp-4)">
        <div class="input-wrap">
          <label class="input-label" for="sales-company">Company Name</label>
          <input class="input" id="sales-company" placeholder="Acme Corp">
        </div>
        <div class="input-wrap">
          <label class="input-label" for="sales-size">Team Size</label>
          <select class="input" id="sales-size">
            <option>1–10</option><option>11–50</option><option>51–200</option>
            <option>201–1000</option><option>1000+</option>
          </select>
        </div>
      </div>`;
  } else {
    subjectEl.value = '';
  }
};

/* ── Pre-fill from URL params ────────────────────────────── */
function loadContactPrefill() {
  const params = new URLSearchParams(location.search);
  const topic  = params.get('topic');
  if (topic === 'billing')   { setContactType('billing',  document.querySelectorAll('.ct-tab')[2]); }
  if (topic === 'bug')       { setContactType('bug',      document.querySelectorAll('.ct-tab')[1]); }
  if (topic === 'sales')     { setContactType('sales',    document.querySelectorAll('.ct-tab')[4]); }
}

/* ── Attachments ─────────────────────────────────────────── */
let attachedFiles = [];

function initAttachZone() {
  const zone = document.getElementById('attach-zone');
  if (!zone) return;
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.style.borderColor = 'var(--secondary)'; });
  zone.addEventListener('dragleave', () => zone.style.borderColor = '');
  zone.addEventListener('drop', e => { e.preventDefault(); zone.style.borderColor = ''; handleAttachFiles([...e.dataTransfer.files]); });
}

window.handleAttach = function(input) { handleAttachFiles([...input.files]); };

function handleAttachFiles(files) {
  files.forEach(f => { if (f.size <= 10e6) attachedFiles.push(f); else Toast.warning(`${f.name} exceeds 10 MB limit`); });
  renderAttachList();
}

function renderAttachList() {
  const listEl = document.getElementById('attach-list');
  if (!listEl) return;
  listEl.innerHTML = attachedFiles.map((f,i) => `
    <div class="attach-item">
      <span>${FileUtils.icon(FileUtils.ext(f.name))}</span>
      <span>${f.name}</span>
      <span class="text-muted" style="font-size:.7rem">${FileUtils.formatSize(f.size)}</span>
      <button onclick="removeAttach(${i})">✕</button>
    </div>`).join('');
}

window.removeAttach = function(i) { attachedFiles.splice(i,1); renderAttachList(); };

/* ── Submit ──────────────────────────────────────────────── */
window.submitContact = function(e) {
  e.preventDefault();
  const email  = document.getElementById('cf-email')?.value.trim();
  const btn    = document.getElementById('cf-submit');
  btn.textContent = 'Sending…'; btn.disabled = true;

  setTimeout(() => {
    // Simulate success
    document.getElementById('contact-form')?.classList.add('hidden');
    const successEl = document.getElementById('contact-success');
    successEl?.classList.remove('hidden');
    document.getElementById('success-email').textContent = email;

    Store.push('activity', {
      id: 'a'+Date.now(), type: 'support', file: 'Support ticket submitted',
      time: new Date().toISOString(), icon: '💬'
    });

    Toast.success('Message sent! We\'ll be in touch soon.');
  }, 1500);
};

window.resetContactForm = function() {
  document.getElementById('contact-form')?.classList.remove('hidden');
  document.getElementById('contact-success')?.classList.add('hidden');
  document.getElementById('contact-form').reset();
  attachedFiles = [];
  renderAttachList();
  const cf = document.getElementById('cf-submit');
  if (cf) { cf.textContent = 'Send Message'; cf.disabled = false; }
};

/* ── Chat widget ─────────────────────────────────────────── */
window.openChat = function() {
  const w = document.getElementById('chat-widget');
  w?.classList.remove('hidden');
  document.getElementById('chat-input')?.focus();
};
window.closeChat = function() { document.getElementById('chat-widget')?.classList.add('hidden'); };

window.quickReply = function(text) {
  const msgs = document.getElementById('chat-messages');
  // Remove quick replies
  msgs.querySelectorAll('.quick-replies').forEach(q => q.remove());
  // User message
  addChatMsg(text, 'user');
  // Bot reply (simulated delay)
  setTimeout(() => {
    const replies = {
      'I need help with file upload': 'Sure! For bulk uploads, just drag & drop multiple files onto the Upload panel in your dashboard. Files up to 500 MB are supported. Need more help?',
      'I found a bug': 'I\'m sorry to hear that! Please use the Bug Report tab in this form so our team gets all the right details. Thank you for helping us improve!',
      'Tell me about pricing': 'We have three plans: Free (5 GB), Pro ($12/mo, 100 GB), and Team ($49/mo, 1 TB). All plans include AI classification and duplicate detection. Which plan interests you?'
    };
    addChatMsg(replies[text] || 'Thanks for reaching out! A team member will follow up with you shortly. Is there anything else I can help with?', 'bot');
  }, 1000);
};

window.sendChatMsg = function() {
  const input = document.getElementById('chat-input');
  const text  = input?.value.trim();
  if (!text) return;
  addChatMsg(text, 'user');
  input.value = '';
  setTimeout(() => {
    addChatMsg('Thanks for your message! Our team will follow up with you shortly. In the meantime, feel free to browse our Help Center or check the FAQ.', 'bot');
  }, 1200);
};

window.chatEnter = function(e) { if (e.key === 'Enter') sendChatMsg(); };

function addChatMsg(text, type) {
  const msgs = document.getElementById('chat-messages');
  if (!msgs) return;
  const div = document.createElement('div');
  div.className = `chat-msg ${type}`;
  div.innerHTML = `<div class="chat-bubble">${text}</div><div class="chat-time">Just now</div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}
