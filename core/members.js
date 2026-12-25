/* =====================================================================
   core/members.js  -  Fitur membership Hololive ID + warna nama tier

   1) Role tier (new / 1m / 6m / 1y / 2y)  -> HANYA mengubah warna nama.
   2) Pilih member Hololive ID  -> badge membership (di samping nama)
      dan emote membership (token :<id><nomor>: di pesan).
   Butuh: members-data.js (data) dan dimuat setelah shared.js.
   ===================================================================== */

/* ---------- Tier role: warna nama ---------- */
const TIER_BADGES = ['new', '1m', '6m', '1y', '2y'];
const TIER_NAME_COLORS = {
  'new': '#2ba640',   // hijau
  '1m':  '#00bfa5',   // teal
  '6m':  '#ffb300',   // kuning
  '1y':  '#ff6d00',   // oranye
  '2y':  '#ff3b30'    // merah
};
const NAME_CHIP_BG = 'rgba(15, 15, 15, 0.88)';

/* Ikon role yang masih digambar: hanya mod & verified (owner di kartu = verified) */
function roleIconType(badge, ownerAsVerified) {
  if (badge === 'mod' || badge === 'verified') return badge;
  if (badge === 'owner' && ownerAsVerified) return 'verified';
  return '';
}

/* Daftar ikon role yang ditampilkan (role utama + role tambahan), tanpa duplikat.
   Urutan tetap: verified dulu, lalu moderator. */
function roleIconTypes(badge, badge2) {
  const set = new Set();
  [badge, badge2].forEach(b => { if (b === 'mod' || b === 'verified') set.add(b); });
  return ['verified', 'mod'].filter(t => set.has(t));
}

/* Gambar ikon role (mod / verified) dari SVG yang sama dengan preview,
   supaya bentuknya di PNG identik. Mengembalikan null jika gagal. */
async function roleIconImage(type, color) {
  const raw = getBadgeSVG(type);
  if (!raw) return null;
  const svg = raw
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace(/currentColor/g, color);
  return loadImgPromise('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}

/* ---------- Kontras warna (untuk kartu Super Chat / Membership) ---------- */
function parseCssColor(c) {
  c = (c || '').trim();
  let m = c.match(/^#([0-9a-f]{6})$/i);
  if (m) {
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  m = c.match(/rgba?\(([^)]+)\)/i);
  if (m) {
    const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);
    return [p[0] || 0, p[1] || 0, p[2] || 0];
  }
  return [0, 0, 0];
}

function relLuminance(rgb) {
  const f = v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
}

function contrastRatio(colorA, colorB) {
  const l1 = relLuminance(parseCssColor(colorA));
  const l2 = relLuminance(parseCssColor(colorB));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/* Warna nama di kartu. Jika kontras dengan background header < 3,
   nama diberi "chip" gelap supaya warna tier tetap terbaca. */
function cardNameStyle(badge, headerBg) {
  const color = TIER_NAME_COLORS[badge];
  if (!color) return { tinted: false };
  return { tinted: true, color, chip: contrastRatio(color, headerBg) < 3 };
}

/* ---------- Data & URL gambar member ---------- */
const MEMBER_IDS = HL_MEMBERS.map(m => m.id);
const EMOTE_KIND_SRC = ['yt'].concat(MEMBER_IDS).join('|');
const MEMBER_IMG_CACHE = {};     // url -> <img> (aman untuk canvas)
const MEMBER_IMG_PENDING = {};
let currentMember = { id: 'none', badge: -1 };

function emoteTokenRegex(flags) {
  return new RegExp(':(' + EMOTE_KIND_SRC + ')(\\d+):', flags || 'g');
}

function collapseEmoteSpaces(str) {
  const one = ':(?:' + EMOTE_KIND_SRC + ')\\d+:';
  return (str || '').replace(new RegExp('(' + one + ')\\s+(?=' + one + ')', 'g'), '$1');
}

function getMember(id) {
  return HL_MEMBERS.find(m => m.id === id) || null;
}

function memberBadgeUrl(id, idx, size) {
  const m = getMember(id);
  if (!m || idx < 0 || !m.badges[idx]) return '';
  return HL_IMG_BASE + m.badges[idx] + '=s' + (size || 64) + '-k-nd';
}

function memberEmoteUrl(id, n, size) {
  const m = getMember(id);
  if (!m || !(n >= 1) || !m.emotes[n - 1]) return '';
  const s = size || 96;
  return HL_IMG_BASE + m.emotes[n - 1] + '=w' + s + '-h' + s + '-c-k-nd';
}

function memberProxyUrl(url) {
  return 'https://wsrv.nl/?url=' + encodeURIComponent(url.replace(/^https?:\/\//, '')) + '&output=png';
}

/* Jika gambar langsung gagal (mis. CORS), pindah ke proxy sekali saja */
function memberImgOnError(img) {
  if (img.dataset.fb) return;
  img.dataset.fb = '1';
  img.src = memberProxyUrl(img.dataset.orig);
}

function memberImgHtml(url, cls, alt) {
  if (!url) return '';
  return '<img class="' + cls + '" src="' + url + '" data-orig="' + url + '" crossorigin="anonymous" alt="' +
    escapeHtml(alt || '') + '" onerror="memberImgOnError(this)">';
}

function currentMemberBadgeHtml() {
  if (currentMember.id === 'none' || currentMember.badge < 0) return '';
  return memberImgHtml(memberBadgeUrl(currentMember.id, currentMember.badge, 64), 'yt-member-badge', '');
}

/* ---------- Loader gambar untuk canvas (CORS aman) ---------- */
function loadImgCors(src, ms) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => reject(new Error('timeout')), ms || 9000);
    img.onload = () => {
      clearTimeout(timer);
      if (img.naturalWidth > 0) resolve(img); else reject(new Error('empty'));
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error('load error'));
    };
    img.src = src;
  });
}

function loadMemberImage(url) {
  if (!url) return Promise.resolve(null);
  if (MEMBER_IMG_CACHE[url]) return Promise.resolve(MEMBER_IMG_CACHE[url]);
  if (MEMBER_IMG_PENDING[url]) return MEMBER_IMG_PENDING[url];

  MEMBER_IMG_PENDING[url] = (async () => {
    for (const src of [url, memberProxyUrl(url)]) {
      try {
        const img = await loadImgCors(src);
        MEMBER_IMG_CACHE[url] = img;
        return img;
      } catch (e) { /* coba sumber berikutnya */ }
    }
    return null;
  })().finally(() => { delete MEMBER_IMG_PENDING[url]; });

  return MEMBER_IMG_PENDING[url];
}

function collectMemberEmoteUrls(text, set) {
  const re = emoteTokenRegex('g');
  let m;
  while ((m = re.exec(text || '')) !== null) {
    if (m[1] === 'yt') continue;
    const u = memberEmoteUrl(m[1], parseInt(m[2], 10), 96);
    if (u) set.add(u);
  }
}

/* Dipanggil sebelum export: pastikan semua badge & emote member sudah termuat */
async function preloadExportAssets(mode) {
  const urls = new Set();
  const texts = [document.getElementById('input-message').value];
  const addBadge = (id, idx) => {
    if (id && id !== 'none' && idx >= 0) {
      const u = memberBadgeUrl(id, idx, 64);
      if (u) urls.add(u);
    }
  };

  if (mode === 'streamchat') {
    streamChats.forEach(c => {
      texts.push(c.msg, c.translatedMsg);
      addBadge(c.member, c.memberBadge);
    });
  } else if (mode === 'fakechat') {
    fcChats.forEach(c => {
      texts.push(c.msg);
      addBadge(c.member, c.memberBadge);
    });
  } else if (mode === 'superchat' || mode === 'milestone') {
    addBadge(currentMember.id, currentMember.badge);
  }
  texts.forEach(t => collectMemberEmoteUrls(t, urls));
  await Promise.all([...urls].map(loadMemberImage));
}

/* ---------- UI: dropdown member, grid badge, grid emote ---------- */
function initMemberUI() {
  const sel = document.getElementById('input-member');
  if (!sel) return;
  HL_MEMBERS.forEach(m => {
    const o = document.createElement('option');
    o.value = m.id;
    o.textContent = m.name;
    sel.appendChild(o);
  });
  renderMemberUI();
}

function onMemberChange() {
  const id = document.getElementById('input-member').value;
  // Otomatis pilih badge pertama supaya efeknya langsung terlihat
  currentMember = { id, badge: id === 'none' ? -1 : 0 };
  renderMemberUI();
  onLiveInput();
}

function selectMemberBadge(idx) {
  currentMember.badge = idx;
  renderMemberBadgeGrid();
  onLiveInput();
}

/* Dipakai saat mengedit baris chat di daftar Stream Chat */
function setFormMember(id, badgeIdx) {
  const valid = id && id !== 'none' && getMember(id);
  currentMember = valid
    ? { id, badge: (typeof badgeIdx === 'number') ? badgeIdx : -1 }
    : { id: 'none', badge: -1 };
  document.getElementById('input-member').value = currentMember.id;
  renderMemberUI();
}

function renderMemberUI() {
  const has = currentMember.id !== 'none';
  document.getElementById('member-badge-wrap').classList.toggle('hidden', !has);
  document.getElementById('member-emote-wrap').classList.toggle('hidden', !has);
  renderMemberBadgeGrid();
  renderMemberEmoteGrid();
}

function renderMemberBadgeGrid() {
  const grid = document.getElementById('member-badge-grid');
  grid.innerHTML = '';
  const m = getMember(currentMember.id);
  if (!m) return;

  const none = document.createElement('button');
  none.type = 'button';
  none.className = 'badge-btn' + (currentMember.badge < 0 ? ' active' : '');
  none.title = 'Tanpa badge';
  none.textContent = '✕';
  none.onclick = () => selectMemberBadge(-1);
  grid.appendChild(none);

  m.badges.forEach((_, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'badge-btn' + (currentMember.badge === idx ? ' active' : '');
    btn.title = 'Badge ' + (idx + 1);
    btn.innerHTML = memberImgHtml(memberBadgeUrl(m.id, idx, 64), '', 'Badge ' + (idx + 1));
    btn.onclick = () => selectMemberBadge(idx);
    grid.appendChild(btn);
  });
}

function renderMemberEmoteGrid() {
  const grid = document.getElementById('member-emote-grid');
  const title = document.getElementById('member-emote-name');
  grid.innerHTML = '';
  const m = getMember(currentMember.id);
  if (!m) { title.textContent = ''; return; }

  title.textContent = m.name;
  m.emotes.forEach((_, i) => {
    const n = i + 1;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'emote-btn';
    btn.title = ':' + m.id + n + ':';
    btn.innerHTML = memberImgHtml(memberEmoteUrl(m.id, n, 48), '', ':' + m.id + n + ':');
    btn.onclick = () => insertEmoteToken(':' + m.id + n + ':');
    grid.appendChild(btn);
  });
}
