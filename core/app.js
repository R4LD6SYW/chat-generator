/* =====================================================================
   core/app.js  -  Inti aplikasi: registry generator, ganti mode, render,
   export PNG (download / copy), scaling preview di HP.

   Setiap generator mendaftar lewat registerGenerator({...}):
     id, label, sizeBadge, controls[], previewId, previewWidth,
     css, previewHtml, onInit(), onInput(), render(), exportCanvas(scale),
     fileName()
   ===================================================================== */
let currentMode = 'streamchat';
const GENERATORS = {};
const GENERATOR_ORDER = [];

function registerGenerator(def) {
  GENERATORS[def.id] = def;
  GENERATOR_ORDER.push(def.id);

  if (def.css) {
    const st = document.createElement('style');
    st.dataset.generator = def.id;
    st.textContent = def.css;
    const base = document.getElementById('base-style');
    base.parentNode.insertBefore(st, base);   // sebelum base-style & custom-user-css
  }
  if (def.previewHtml) {
    const tpl = document.createElement('template');
    tpl.innerHTML = def.previewHtml;
    document.getElementById('canvas-stage').appendChild(tpl.content);
  }
}

function unionOf(key) {
  const s = new Set();
  GENERATOR_ORDER.forEach(id => {
    const v = GENERATORS[id][key];
    (Array.isArray(v) ? v : (v ? [v] : [])).forEach(x => s.add(x));
  });
  return s;
}

function setMode(mode) {
  const gen = GENERATORS[mode];
  if (!gen) return;
  currentMode = mode;
  if (gen.onEnter) gen.onEnter();   // hook opsional saat mode dibuka

  const sel = document.getElementById('mode-select-dropdown');
  if (sel && sel.value !== mode) sel.value = mode;
  const pill = document.getElementById('active-mode-pill');
  if (pill) pill.textContent = gen.label || mode;

  const mine = gen.controls || [];
  unionOf('controls').forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', !mine.includes(id));
  });
  unionOf('previewId').forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', id !== gen.previewId);
  });

  document.getElementById('size-badge').textContent = gen.sizeBadge || '';
  renderAll();
  adjustMobilePreviewScale();
}

    function setCanvasBg(cls, btn) {
      const stage = document.getElementById('canvas-stage');
      stage.className = 'canvas-stage ' + cls;
      document.querySelectorAll('.bg-switchers .bg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }

function renderAll() {
  const message = document.getElementById('input-message').value;
  document.getElementById('char-count').textContent = message.length + ' / 350';
  const gen = GENERATORS[currentMode];
  if (gen && gen.render) gen.render();
}

function onLiveInput() {
  const gen = GENERATORS[currentMode];
  if (gen && gen.onInput) gen.onInput();
  renderAll();
}

async function renderToExportCanvas() {
  const gen = GENERATORS[currentMode];
  await preloadExportAssets(currentMode);   // badge & emote member harus termuat dulu
  return gen.exportCanvas(3);
}

function downloadImage() {
  renderToExportCanvas().then(canvas => {
    const gen = GENERATORS[currentMode];
    const link = document.createElement('a');
    const rawName = gen.fileName ? gen.fileName()
      : (document.getElementById('input-name').value || 'chat');
    const safeName = rawName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `${currentMode}_${safeName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('PNG downloaded!');
  }).catch(err => {
    console.error(err);
    showToast('Gagal membuat PNG. Coba lagi.');
  });
}

    function copyToClipboard() {
      if (!navigator.clipboard || !window.ClipboardItem) {
        showToast('Clipboard tidak didukung browser ini, gunakan Download PNG.');
        return;
      }
      renderToExportCanvas().then(canvas => {
        canvas.toBlob(blob => {
          if (!blob) { showToast('Gagal membuat gambar.'); return; }
          navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]).then(() => {
            showToast('Image copied to clipboard!');
          }).catch(() => {
            showToast('Clipboard blocked by browser, use Download PNG.');
          });
        });
      }).catch(err => {
        console.error(err);
        showToast('Gagal membuat gambar. Coba lagi.');
      });
    }


function adjustMobilePreviewScale() {
  const stage = document.getElementById('canvas-stage');
  if (!stage) return;
  const avail = Math.max(260, stage.clientWidth - 16);

  unionOf('previewId').forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.style.transform = ''; el.style.marginBottom = ''; }
  });

  if (window.innerWidth <= 768) {
    const gen = GENERATORS[currentMode];
    const el = gen && document.getElementById(gen.previewId);
    if (el && !el.classList.contains('hidden') && gen.previewWidth && avail < gen.previewWidth) {
      const scale = avail / gen.previewWidth;
      el.style.transform = `scale(${scale})`;
      el.style.transformOrigin = 'top center';
      if (gen.scaleMarginBottom) el.style.marginBottom = `-${Math.round((1 - scale) * gen.scaleMarginBottom)}px`;
    }
  }
}

window.addEventListener('resize', adjustMobilePreviewScale);

function initApp() {
  const container = document.getElementById('avatar-presets');
  avatarThemes.forEach((pair, idx) => {
    const dataUrl = createDefaultAvatarPNG(pair[0], pair[1]);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'av-swatch' + (idx === 0 ? ' active' : '');
    btn.title = 'Default Avatar ' + (idx + 1);
    const im = document.createElement('img');
    im.src = dataUrl;
    btn.appendChild(im);

    btn.onclick = () => {
      document.querySelectorAll('.av-swatch').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('input-avatar').value = '';
      setLockedAvatar(dataUrl);
    };
    container.appendChild(btn);

    if (idx === 0) {
      currentAvatarDataUrl = dataUrl;
      document.getElementById('sc-avatar').src = dataUrl;
    }
  });

  initEmotePicker();
  initMemberUI();
  GENERATOR_ORDER.forEach(id => { const g = GENERATORS[id]; if (g.onInit) g.onInit(); });
  renderAll();
}
