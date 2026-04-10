/**
 * FileFlow AI — Core Application Module
 * Lumina Mono Theme | Professional Serenity
 */

'use strict';

/* ══════════════════════════════════════════════════════
   STORAGE — localStorage wrapper
   ══════════════════════════════════════════════════════ */
const Store = {
  get  (key, fallback = null) { try { const v = localStorage.getItem(`ff_${key}`); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set  (key, val)             { try { localStorage.setItem(`ff_${key}`, JSON.stringify(val)); } catch {} },
  del  (key)                  { localStorage.removeItem(`ff_${key}`); },
  push (key, item)            { const arr = this.get(key, []); arr.unshift(item); this.set(key, arr); return arr; },
  seed () {
    if (this.get('seeded')) return;
    this.set('user', { name: 'Alex Morgan', email: 'alex@example.com', avatar: '👤', plan: 'Pro', joined: '2024-01-15', storage_used: 2.4, storage_total: 50 });
    this.set('files', SEED_FILES);
    this.set('activity', SEED_ACTIVITY);
    this.set('seeded', true);
  }
};

/* ══════════════════════════════════════════════════════
   SEED DATA
   ══════════════════════════════════════════════════════ */
const SEED_FILES = [
  { id:'f001', name:'Q4_Report_2024.pdf',    type:'pdf',   size:2456000,  category:'Documents', tags:['finance','report'], uploaded:'2025-03-15', modified:'2025-03-20', starred:true,  ai_score:0.97, duplicate:false },
  { id:'f002', name:'Brand_Guidelines.pdf',  type:'pdf',   size:8900000,  category:'Documents', tags:['branding','design'], uploaded:'2025-03-10', modified:'2025-03-10', starred:false, ai_score:0.93, duplicate:false },
  { id:'f003', name:'Hero_Image.jpg',         type:'image', size:3200000,  category:'Images',    tags:['web','hero'],       uploaded:'2025-03-12', modified:'2025-03-12', starred:true,  ai_score:0.89, duplicate:false },
  { id:'f004', name:'Product_Photos.zip',     type:'archive',size:45000000,category:'Archives',  tags:['product','photos'], uploaded:'2025-03-08', modified:'2025-03-08', starred:false, ai_score:0.78, duplicate:false },
  { id:'f005', name:'Meeting_Notes.docx',     type:'doc',   size:120000,   category:'Documents', tags:['meeting','notes'],  uploaded:'2025-03-18', modified:'2025-03-18', starred:false, ai_score:0.95, duplicate:false },
  { id:'f006', name:'Budget_2025.xlsx',       type:'sheet', size:890000,   category:'Sheets',    tags:['finance','budget'], uploaded:'2025-03-14', modified:'2025-03-16', starred:true,  ai_score:0.91, duplicate:false },
  { id:'f007', name:'Product_Demo.mp4',       type:'video', size:125000000,category:'Videos',    tags:['demo','product'],   uploaded:'2025-03-05', modified:'2025-03-05', starred:false, ai_score:0.84, duplicate:false },
  { id:'f008', name:'Team_Photo.jpg',         type:'image', size:4500000,  category:'Images',    tags:['team','photo'],     uploaded:'2025-03-01', modified:'2025-03-01', starred:false, ai_score:0.88, duplicate:false },
  { id:'f009', name:'Logo_Final.svg',         type:'image', size:45000,    category:'Images',    tags:['logo','brand'],     uploaded:'2025-02-28', modified:'2025-03-10', starred:true,  ai_score:0.99, duplicate:false },
  { id:'f010', name:'App_Wireframes.fig',     type:'design',size:12000000, category:'Design',    tags:['wireframe','ux'],   uploaded:'2025-02-25', modified:'2025-03-15', starred:false, ai_score:0.92, duplicate:false },
  { id:'f011', name:'Hero_Image_copy.jpg',    type:'image', size:3198000,  category:'Images',    tags:['web','hero'],       uploaded:'2025-03-13', modified:'2025-03-13', starred:false, ai_score:0.89, duplicate:true  },
  { id:'f012', name:'Presentation_Final.pptx',type:'slides',size:15600000, category:'Documents', tags:['presentation'],     uploaded:'2025-03-20', modified:'2025-03-21', starred:false, ai_score:0.86, duplicate:false },
];

const SEED_ACTIVITY = [
  { id:'a001', type:'upload',   file:'Q4_Report_2024.pdf',      time:'2025-03-21T10:30:00Z', icon:'📤' },
  { id:'a002', type:'ai_scan',  file:'Hero_Image.jpg',           time:'2025-03-21T10:15:00Z', icon:'🤖' },
  { id:'a003', type:'duplicate',file:'Hero_Image_copy.jpg',      time:'2025-03-21T09:50:00Z', icon:'⚠️' },
  { id:'a004', type:'download', file:'Brand_Guidelines.pdf',     time:'2025-03-20T16:20:00Z', icon:'📥' },
  { id:'a005', type:'starred',  file:'Budget_2025.xlsx',         time:'2025-03-20T14:10:00Z', icon:'⭐' },
  { id:'a006', type:'upload',   file:'App_Wireframes.fig',       time:'2025-03-20T11:00:00Z', icon:'📤' },
];

/* ══════════════════════════════════════════════════════
   TOAST NOTIFICATIONS
   ══════════════════════════════════════════════════════ */
const Toast = {
  container: null,
  init() {
    if (document.querySelector('.toast-container')) return;
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },
  show(message, type = 'info', duration = 3500) {
    if (!this.container) this.init();
    const icons = { success:'✓', error:'✕', info:'ℹ', warning:'⚠' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type]||icons.info}</span><span>${message}</span>`;
    this.container.appendChild(toast);
    requestAnimationFrame(() => { toast.classList.add('show'); });
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
    return toast;
  },
  success(msg, d) { return this.show(msg, 'success', d); },
  error  (msg, d) { return this.show(msg, 'error',   d); },
  info   (msg, d) { return this.show(msg, 'info',    d); },
  warning(msg, d) { return this.show(msg, 'warning', d); }
};

/* ══════════════════════════════════════════════════════
   MODAL
   ══════════════════════════════════════════════════════ */
const Modal = {
  open(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  },
  close(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  },
  closeAll() {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      m.classList.remove('open');
    });
    document.body.style.overflow = '';
  }
};

// Close on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) Modal.closeAll();
  if (e.target.classList.contains('modal-close') || e.target.closest('.modal-close')) {
    const ov = e.target.closest('.modal-overlay');
    if (ov) Modal.close(ov.id);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') Modal.closeAll(); });

/* ══════════════════════════════════════════════════════
   NAVIGATION
   ══════════════════════════════════════════════════════ */
const Nav = {
  init() {
    // Scrolled class
    const nav = document.querySelector('.nav');
    if (nav) {
      const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    // Hamburger
    const burger = document.querySelector('.nav-hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    if (burger && mobileMenu) {
      burger.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
        const spans = burger.querySelectorAll('span');
        burger.classList.toggle('active');
      });
    }

    // Active link
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (href && href === path) link.classList.add('active');
    });
  }
};

/* ══════════════════════════════════════════════════════
   SIDEBAR (Dashboard)
   ══════════════════════════════════════════════════════ */
const Sidebar = {
  init() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const toggleBtns = document.querySelectorAll('.sidebar-toggle');

    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sidebar?.classList.toggle('open');
        overlay?.classList.toggle('open');
      });
    });

    overlay?.addEventListener('click', () => {
      sidebar?.classList.remove('open');
      overlay.classList.remove('open');
    });

    // Active link
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.sidebar-nav-item').forEach(item => {
      const href = item.getAttribute('href');
      if (href && (href === path || href.includes(path.split('.')[0]))) {
        item.classList.add('active');
      }
    });
  }
};

/* ══════════════════════════════════════════════════════
   SCROLL REVEAL
   ══════════════════════════════════════════════════════ */
const ScrollReveal = {
  init() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }
};

/* ══════════════════════════════════════════════════════
   DROPDOWN
   ══════════════════════════════════════════════════════ */
const Dropdown = {
  init() {
    document.addEventListener('click', e => {
      const trigger = e.target.closest('[data-dropdown]');
      if (trigger) {
        const menuId = trigger.dataset.dropdown;
        const menu = document.getElementById(menuId);
        if (!menu) return;
        const isOpen = menu.classList.contains('open');
        document.querySelectorAll('.dropdown-menu.open').forEach(m => m.classList.remove('open'));
        if (!isOpen) menu.classList.add('open');
        return;
      }
      document.querySelectorAll('.dropdown-menu.open').forEach(m => m.classList.remove('open'));
    });
  }
};

/* ══════════════════════════════════════════════════════
   TABS
   ══════════════════════════════════════════════════════ */
function initTabs(container) {
  const tabs   = container.querySelectorAll('.tab');
  const panels = container.querySelectorAll('.tab-panel');
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      panels[i]?.classList.add('active');
    });
  });
}

/* ══════════════════════════════════════════════════════
   FILE UTILITIES
   ══════════════════════════════════════════════════════ */
const FileUtils = {
  formatSize(bytes) {
    if (!bytes) return '0 B';
    const units = ['B','KB','MB','GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024,i)).toFixed(1)} ${units[i]}`;
  },
  ext(name) { return name.split('.').pop().toLowerCase(); },
  icon(type) {
    const map = {
      pdf: '📄', doc: '📝', docx: '📝', sheet: '📊', xlsx: '📊', xls: '📊',
      slides: '📋', pptx: '📋', image: '🖼️', jpg: '🖼️', jpeg: '🖼️', png: '🖼️',
      svg: '🖼️', gif: '🖼️', video: '🎬', mp4: '🎬', mov: '🎬',
      audio: '🎵', mp3: '🎵', archive: '🗜️', zip: '🗜️', design: '🎨', fig: '🎨',
      code: '💻', js: '💻', ts: '💻', py: '💻', default: '📁'
    };
    return map[type] || map.default;
  },
  color(type) {
    const map = {
      pdf:'#ef4444', doc:'#3b82f6', docx:'#3b82f6', sheet:'#22c55e', xlsx:'#22c55e',
      slides:'#f97316', pptx:'#f97316', image:'#a855f7', jpg:'#a855f7',
      video:'#ec4899', audio:'#06b6d4', archive:'#f59e0b',
      design:'#8b5cf6', code:'#6366f1', default:'#6b7280'
    };
    return map[type] || map.default;
  },
  timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff/60000), h = Math.floor(m/60), d = Math.floor(h/24);
    if (d > 30) return new Date(dateStr).toLocaleDateString();
    if (d > 0)  return `${d}d ago`;
    if (h > 0)  return `${h}h ago`;
    if (m > 0)  return `${m}m ago`;
    return 'just now';
  },
  formatDate(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
  }
};

/* ══════════════════════════════════════════════════════
   SEARCH
   ══════════════════════════════════════════════════════ */
const Search = {
  debounceTimer: null,
  debounce(fn, ms = 300) {
    return (...args) => {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => fn(...args), ms);
    };
  },
  filter(files, query) {
    if (!query.trim()) return files;
    const q = query.toLowerCase();
    return files.filter(f =>
      f.name.toLowerCase().includes(q) ||
      f.category?.toLowerCase().includes(q) ||
      f.tags?.some(t => t.toLowerCase().includes(q))
    );
  }
};

/* ══════════════════════════════════════════════════════
   AI ENGINE (Client-side simulation)
   ══════════════════════════════════════════════════════ */
const AI = {
  categories: ['Documents', 'Images', 'Videos', 'Archives', 'Sheets', 'Design', 'Presentations', 'Audio'],
  classify(filename) {
    const ext = FileUtils.ext(filename);
    const map = {
      pdf:'Documents', doc:'Documents', docx:'Documents', txt:'Documents',
      jpg:'Images', jpeg:'Images', png:'Images', gif:'Images', svg:'Images', webp:'Images',
      mp4:'Videos', mov:'Videos', avi:'Videos', mkv:'Videos',
      mp3:'Audio', wav:'Audio', aac:'Audio',
      zip:'Archives', rar:'Archives', '7z':'Archives', tar:'Archives',
      xlsx:'Sheets', xls:'Sheets', csv:'Sheets',
      pptx:'Presentations', ppt:'Presentations',
      fig:'Design', sketch:'Design', xd:'Design',
    };
    return map[ext] || 'Documents';
  },
  confidence() { return (Math.random() * 0.15 + 0.82).toFixed(2); },
  async scan(files, onProgress) {
    const results = [];
    for (let i = 0; i < files.length; i++) {
      await new Promise(r => setTimeout(r, 200 + Math.random() * 300));
      results.push({ ...files[i], category: this.classify(files[i].name), ai_score: +this.confidence() });
      onProgress?.(Math.round(((i+1)/files.length)*100), files[i].name);
    }
    return results;
  },
  findDuplicates(files) {
    const seen = {};
    const dupes = [];
    files.forEach(f => {
      const key = f.size + '_' + f.name.replace(/\s*copy\s*/i,'').replace(/\(\d+\)/, '').trim();
      if (seen[key]) { dupes.push(f.id); dupes.push(seen[key]); }
      else seen[key] = f.id;
    });
    return [...new Set(dupes)];
  }
};

/* ══════════════════════════════════════════════════════
   COUNTER ANIMATION
   ══════════════════════════════════════════════════════ */
function animateCount(el, target, duration = 1500, prefix = '', suffix = '') {
  const start = 0, step = (target / (duration / 16));
  let cur = start;
  const tick = () => {
    cur = Math.min(cur + step, target);
    el.textContent = prefix + (Number.isInteger(target) ? Math.floor(cur) : cur.toFixed(1)) + suffix;
    if (cur < target) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ══════════════════════════════════════════════════════
   DRAG & DROP FILE UPLOAD
   ══════════════════════════════════════════════════════ */
function initDropZone(zone, onFiles) {
  if (!zone) return;
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragging'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragging'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('dragging');
    const files = [...e.dataTransfer.files];
    onFiles?.(files);
  });
  zone.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file'; input.multiple = true;
    input.onchange = () => onFiles?.([...input.files]);
    input.click();
  });
}

/* ══════════════════════════════════════════════════════
   PAGE TRANSITIONS
   ══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Remove page loader
  const loader = document.getElementById('page-loader');
  if (loader) setTimeout(() => loader.classList.add('hidden'), 400);

  // Init shared UI
  Toast.init();
  Nav.init();
  Sidebar.init();
  ScrollReveal.init();
  Dropdown.init();

  // Init tabs
  document.querySelectorAll('.tabs-container').forEach(c => initTabs(c));

  // Seed data once
  Store.seed();

  // Page-specific init
  const page = document.body.dataset.page;
  if (page && window[`init_${page}`]) window[`init_${page}`]();
});

// Expose globals
window.Store = Store;
window.Toast = Toast;
window.Modal = Modal;
window.FileUtils = FileUtils;
window.Search = Search;
window.AI = AI;
window.animateCount = animateCount;
window.initDropZone = initDropZone;
