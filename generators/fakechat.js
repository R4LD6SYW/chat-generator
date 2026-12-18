/* =====================================================================
   generators/fakechat.js  -  Generator FAKE LIVE CHAT

   Kartu gelap bergaya "LIVE CHAT" di atas latar berwarna. Pesan diisi
   manual (username, role, badge & emote membership Hololive ID, warna
   nama). Memakai form bersama (input-name, input-badge, input-message,
   member box, avatar) + panel opsi sendiri (#fakechat-extra).

   Model baris: satu baris "terpilih" selalu ikut berubah saat form
   diedit. Tombol "+ Tambah Pesan Baru" membuat baris kosong baru.
   ===================================================================== */

const FC_FONT = "Poppins, 'Segoe UI', Roboto, Arial, sans-serif";
const FC_MAX_ROWS = 12;
const FC_SWATCHES = ['#4fc3f7', '#9b8cff', '#ff6b8b', '#ffb84d', '#5be39b', '#ffe066'];
const FC_AUTO_PALETTE = ['#4fc3f7', '#9b8cff', '#ff6b8b', '#ffb84d', '#5be39b'];

/* Ukuran (px, skala 1x) - dipakai SAMA oleh preview CSS dan export canvas */
const FC = {
  outerPad: 22, padX: 20, padTop: 16, padBottom: 18,
  labelH: 28, labelGap: 14, rowGap: 12, radius: 26,
  lineH: 24, fontSize: 16, emote: 22,
  avatar: 28, avGap: 10, badge: 16, badgeGap: 6, msgGap: 8
};

let fcChats = [];
let fcSelectedId = null;
let fcNameColor = '';      // '' = otomatis

const FAKECHAT_CSS = `
    .fc-stage {
      width: fit-content;
      flex-shrink: 0;
      box-sizing: content-box;
      user-select: none;
    }

    /* Aturan global "* { font-family: Roboto }" menimpa pewarisan font, jadi dikunci eksplisit */
    .fc-stage,
    .fc-stage * {
      font-family: ${FC_FONT};
    }

    .fc-card {
      width: var(--fc-w, 480px);
      box-sizing: border-box;
      position: relative;
      background: #1e1a36;
      border-radius: ${FC.radius}px;
      padding: ${FC.padTop}px ${FC.padX}px ${FC.padBottom}px;
      box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.16);
    }

    .fc-label {
      display: inline-block;
      height: ${FC.labelH}px;
      line-height: ${FC.labelH}px;
      padding: 0 14px;
      border-radius: ${FC.labelH / 2}px;
      background: #ef3e3e;
      color: #ffffff;
      font-size: 15px;
      font-weight: 800;
      white-space: nowrap;
    }

    .fc-feed {
      display: flex;
      flex-direction: column;
      gap: ${FC.rowGap}px;
      margin-top: ${FC.labelGap}px;
    }

    .fc-card.no-label .fc-feed { margin-top: 0; }

    .fc-row {
      display: flex;
      align-items: flex-start;
      gap: ${FC.avGap}px;
    }

    .fc-avatar {
      width: ${FC.avatar}px;
      height: ${FC.avatar}px;
      border-radius: 50%;
      margin-top: -2px;
      flex-shrink: 0;
      object-fit: cover;
    }

    .fc-text {
      flex: 1;
      min-width: 0;
      font-size: ${FC.fontSize}px;
      line-height: ${FC.lineH}px;
      font-weight: 500;
      color: #f3f0ff;
      overflow-wrap: anywhere;
    }

    .fc-name { font-weight: 700; }

    .fc-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: ${FC.badge}px;
      height: ${FC.badge}px;
      margin-left: ${FC.badgeGap}px;
      vertical-align: -3px;
      line-height: 0;
    }

    .fc-badge .yt-member-badge { width: ${FC.badge}px; height: ${FC.badge}px; }

    .fc-msg {
      margin-left: ${FC.msgGap}px;
      white-space: pre-wrap;
    }

    .fc-text .yt-inline-emote {
      width: ${FC.emote}px;
      height: ${FC.emote}px;
      vertical-align: -5px;
      margin: 0 1px;
    }
`;

const FAKECHAT_HTML = `
  <div id="fakechat-capture" class="fc-stage hidden">
    <div class="fc-card" id="fc-card">
      <div class="fc-label" id="fc-label">LIVE CHAT</div>
      <div class="fc-feed" id="fc-feed"></div>
    </div>
  </div>
`;

/* ---------- Opsi & helper ---------- */
function fcOpts() {
  const g = id => document.getElementById(id);
  const label = g('fc-opt-label').value;
  return {
    label,
    showLabel: g('fc-opt-show-label').checked && label.trim() !== '',
    labelBg: g('fc-opt-label-color').value,
    cardBg: g('fc-opt-card-color').value,
    outerBg: g('fc-opt-outer-color').value,
    outerTransparent: g('fc-opt-outer-transparent').checked,
    showAvatar: g('fc-opt-show-avatar').checked,
    width: parseInt(g('fc-opt-width').value, 10) || 480
  };
}

function fcHash(str) {
  let h = 0;
  for (const ch of str) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h;
}

/* Warna nama: pilihan manual > tier > mod/owner > warna otomatis dari username */
function fcNameColorFor(c) {
  if (c.nameColor) return c.nameColor;
  if (TIER_BADGES.includes(c.badge)) return TIER_NAME_COLORS[c.badge];
  if (c.badge === 'mod') return '#5eb0ff';
  if (c.badge === 'owner') return '#ffd54a';
  return FC_AUTO_PALETTE[fcHash((c.name || '').toLowerCase()) % FC_AUTO_PALETTE.length];
}

function fcHasMsg(c) {
  return !!(c.msg && c.msg.trim() !== '');
}

function fcMemberBadgeUrl(c) {
  return (c.member && c.member !== 'none' && c.memberBadge >= 0)
    ? memberBadgeUrl(c.member, c.memberBadge, 64) : '';
}

/* ---------- Baris terpilih <-> form ---------- */
function fcFormValues() {
  return {
    name: (document.getElementById('input-name').value || '').trim() || '@',
    badge: document.getElementById('input-badge').value,
    avatar: currentAvatarDataUrl,
    msg: document.getElementById('input-message').value,
    member: currentMember.id,
    memberBadge: currentMember.badge,
    nameColor: fcNameColor
  };
}

function fcSyncLive() {
  const i = fcChats.findIndex(c => c.id === fcSelectedId);
  if (i !== -1) fcChats[i] = { ...fcChats[i], ...fcFormValues() };
}

function fcLoadSelectedIntoForm() {
  const c = fcChats.find(x => x.id === fcSelectedId);
  if (!c) return;
  document.getElementById('input-name').value = c.name;
  document.getElementById('input-badge').value = c.badge;
  document.getElementById('input-message').value = c.msg;
  currentAvatarDataUrl = c.avatar;
  document.getElementById('sc-avatar').src = c.avatar;
  setFormMember(c.member, c.memberBadge);
  fcNameColor = c.nameColor || '';
  fcRenderSwatches();
}

function fcNewRow() {
  return {
    id: Date.now() + Math.floor(Math.random() * 1000),
    name: '@', badge: 'none', avatar: currentAvatarDataUrl, msg: '',
    member: 'none', memberBadge: -1, nameColor: ''
  };
}

function fcAddRow() {
  if (fcChats.length >= FC_MAX_ROWS) {
    showToast('Maksimal ' + FC_MAX_ROWS + ' pesan per kartu.');
    return;
  }
  const row = fcNewRow();
  fcChats.push(row);
  fcSelectedId = row.id;
  fcLoadSelectedIntoForm();
  renderAll();
}

function fcSelect(id) {
  fcSelectedId = id;
  fcLoadSelectedIntoForm();
  renderAll();
}

function fcDelete(id) {
  if (fcChats.length <= 1) return;
  const idx = fcChats.findIndex(c => c.id === id);
  if (idx === -1) return;
  fcChats.splice(idx, 1);
  if (fcSelectedId === id) {
    fcSelectedId = fcChats[Math.min(idx, fcChats.length - 1)].id;
    fcLoadSelectedIntoForm();
  }
  renderAll();
}

function fcMove(id, dir) {
  const i = fcChats.findIndex(c => c.id === id);
  const j = i + dir;
  if (i === -1 || j < 0 || j >= fcChats.length) return;
  [fcChats[i], fcChats[j]] = [fcChats[j], fcChats[i]];
  renderAll();
}

function fcCustomNameColor(hex) {
  fcNameColor = hex;
  fcRenderSwatches();
  onLiveInput();
}

function fcRenderSwatches() {
  const box = document.getElementById('fc-name-swatches');
  if (!box) return;
  box.innerHTML = '';
  const make = col => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fc-swatch' + (fcNameColor === col ? ' active' : '');
    if (col) {
      b.style.background = col;
      b.title = col;
    } else {
      b.classList.add('auto');
      b.textContent = 'Auto';
      b.title = 'Warna otomatis (ikut role / username)';
    }
    b.onclick = () => {
      fcNameColor = col;
      fcRenderSwatches();
      onLiveInput();
    };
    box.appendChild(b);
  };
  make('');
  FC_SWATCHES.forEach(make);
}

/* ---------- Preview ---------- */
function renderFakeChat() {
  const o = fcOpts();
  const stage = document.getElementById('fakechat-capture');
  const card = document.getElementById('fc-card');
  const labelEl = document.getElementById('fc-label');

  stage.style.padding = (o.outerTransparent ? 0 : FC.outerPad) + 'px';
  stage.style.background = o.outerTransparent ? 'transparent' : o.outerBg;
  card.style.setProperty('--fc-w', o.width + 'px');
  card.style.background = o.cardBg;
  card.classList.toggle('no-label', !o.showLabel);
  labelEl.style.display = o.showLabel ? '' : 'none';
  labelEl.style.background = o.labelBg;
  labelEl.textContent = o.label;

  // Daftar pesan (panel kontrol)
  const queueBox = document.getElementById('fc-queue-box');
  queueBox.innerHTML = '';
  fcChats.forEach((c, idx) => {
    const q = document.createElement('div');
    q.className = 'queue-item' + (c.id === fcSelectedId ? ' selected' : '');
    q.innerHTML = `
      <div class="queue-info">
        <span class="fc-dot" style="background:${fcNameColorFor(c)}"></span>
        <div class="queue-text">
          <div class="queue-name">${escapeHtml(c.name)}</div>
          <div class="queue-msg">${escapeHtml(c.msg || '(kosong)')}</div>
        </div>
      </div>
      <div class="queue-actions">
        <button type="button" class="mini-btn" ${idx === 0 ? 'disabled' : ''} onclick="fcMove(${c.id}, -1)">▲</button>
        <button type="button" class="mini-btn" ${idx === fcChats.length - 1 ? 'disabled' : ''} onclick="fcMove(${c.id}, 1)">▼</button>
        <button type="button" class="mini-btn" onclick="fcSelect(${c.id})">${c.id === fcSelectedId ? 'Diedit' : 'Edit'}</button>
        ${fcChats.length > 1 ? `<button type="button" class="mini-btn del" onclick="fcDelete(${c.id})">✕</button>` : ''}
      </div>`;
    queueBox.appendChild(q);
  });

  // Kartu
  const feed = document.getElementById('fc-feed');
  feed.innerHTML = '';
  fcChats.forEach(c => {
    const color = fcNameColorFor(c);
    const roleType = roleIconType(c.badge, true);
    const roleHtml = roleType
      ? `<span class="fc-badge" style="color:${color}">${getBadgeSVG(roleType)}</span>` : '';
    const mUrl = fcMemberBadgeUrl(c);
    const memberHtml = mUrl
      ? `<span class="fc-badge">${memberImgHtml(mUrl, 'yt-member-badge', '')}</span>` : '';
    const avatarHtml = o.showAvatar ? `<img class="fc-avatar" src="${c.avatar}" alt="" />` : '';
    const msgHtml = fcHasMsg(c) ? `<span class="fc-msg">${formatMessageWithEmotesHtml(c.msg)}</span>` : '';

    const row = document.createElement('div');
    row.className = 'fc-row';
    row.innerHTML = avatarHtml +
      `<div class="fc-text"><span class="fc-name" style="color:${color}">${escapeHtml(c.name)}</span>` +
      roleHtml + memberHtml + msgHtml + `</div>`;
    feed.appendChild(row);
  });

  adjustMobilePreviewScale();
}

/* ---------- Export PNG ---------- */
async function fcEnsureFonts() {
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('500 16px Poppins'),
        document.fonts.load('700 16px Poppins'),
        document.fonts.load('800 15px Poppins')
      ]),
      new Promise(res => setTimeout(res, 4000))
    ]);
  } catch (e) { /* pakai font cadangan */ }
}

/* Baseline teks agar posisinya sama dengan CSS line-height (pusatkan area font) */
function fcBaseline(ctx, top, h) {
  const m = ctx.measureText('Hg');
  const asc = (m.fontBoundingBoxAscent !== undefined) ? m.fontBoundingBoxAscent : ctx.measureText('H').actualBoundingBoxAscent * 1.25;
  const desc = (m.fontBoundingBoxDescent !== undefined) ? m.fontBoundingBoxDescent : asc * 0.3;
  return top + (h - (asc + desc)) / 2 + asc;
}

/* Bungkus teks; baris pertama punya lebar lebih sempit (karena ada nama di depannya) */
function fcWrapLines(ctx, text, firstMax, maxW, emoteSize) {
  const lines = [];
  const limit = () => (lines.length === 0 ? firstMax : maxW);

  (text || '').split('\n').forEach(p => {
    if (p === '') { lines.push([]); return; }
    const tokens = tokenizeRichText(p);
    let cur = [];
    let curW = 0;

    for (const tok of tokens) {
      const isSpace = tok.type === 'text' && /^ +$/.test(tok.value);
      const w = tok.type === 'emote' ? emoteSize + 2 : ctx.measureText(tok.value).width;

      if (cur.length === 0 && isSpace && lines.length > 0) continue;
      if (curW + w <= limit()) { cur.push(tok); curW += w; continue; }

      // tidak muat di baris ini
      if (cur.length > 0) {
        lines.push(cur);
        cur = [];
        curW = 0;
        if (isSpace) continue;
      } else if (lines.length === 0 && w <= maxW) {
        lines.push([]);               // baris pertama dikosongkan, kata pindah ke baris 2
        if (isSpace) continue;
      }

      if (tok.type === 'text' && w > limit()) {
        let chunk = '';
        for (const ch of tok.value) {
          if (!chunk || ctx.measureText(chunk + ch).width <= limit()) {
            chunk += ch;
          } else {
            lines.push([{ type: 'text', value: chunk }]);
            chunk = ch;
          }
        }
        if (chunk) {
          cur = [{ type: 'text', value: chunk }];
          curW = ctx.measureText(chunk).width;
        }
      } else {
        cur = [tok];
        curW = w;
      }
    }
    if (cur.length > 0) lines.push(cur);
  });
  return lines;
}

/* Ikon role (mod / verified) dari SVG yang sama dengan preview, supaya bentuknya identik */
async function fcRoleIconImage(type, color) {
  const svg = getBadgeSVG(type)
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace(/currentColor/g, color);
  if (!svg) return null;
  return loadImgPromise('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}

function fcDrawLine(ctx, tokens, x, baseline, emoteSize) {
  let cx = x;
  for (const tok of tokens) {
    if (tok.type === 'text') {
      ctx.fillText(tok.value, cx, baseline);
      cx += ctx.measureText(tok.value).width;
    } else {
      const img = tok.kind === 'yt' ? YT_EMOTE_IMG_CACHE[tok.index] : MEMBER_IMG_CACHE[tok.url];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, cx + 1, baseline - 17, emoteSize, emoteSize);
      }
      cx += emoteSize + 2;
    }
  }
}

async function exportFakeChat(scale) {
  await fcEnsureFonts();
  const o = fcOpts();
  const cardW = o.width;
  const pad = o.outerTransparent ? 0 : FC.outerPad;
  const textX = FC.padX + (o.showAvatar ? FC.avatar + FC.avGap : 0);
  const textMaxW = cardW - FC.padX - textX;
  const nameFont = '700 ' + FC.fontSize + 'px ' + FC_FONT;
  const msgFont = '500 ' + FC.fontSize + 'px ' + FC_FONT;

  const mCtx = document.createElement('canvas').getContext('2d');
  const rows = [];

  for (const c of fcChats) {
    const roleType = roleIconType(c.badge, true);
    const mUrl = fcMemberBadgeUrl(c);
    const mImg = mUrl ? await loadMemberImage(mUrl) : null;
    const avImg = o.showAvatar ? await loadImgPromise(c.avatar) : null;
    const hasMsg = fcHasMsg(c);
    const color = fcNameColorFor(c);
    const roleImg = roleType ? await fcRoleIconImage(roleType, color) : null;

    mCtx.font = nameFont;
    const nameW = Math.min(mCtx.measureText(c.name).width, textMaxW);
    const prefix = nameW
      + (roleType ? FC.badgeGap + FC.badge : 0)
      + (mImg ? FC.badgeGap + FC.badge : 0)
      + (hasMsg ? FC.msgGap : 0);

    mCtx.font = msgFont;
    const lines = hasMsg
      ? fcWrapLines(mCtx, c.msg, Math.max(0, textMaxW - prefix), textMaxW, FC.emote)
      : [];
    const textH = Math.max(1, lines.length) * FC.lineH;
    const h = o.showAvatar ? Math.max(textH, FC.avatar - 2) : textH;
    rows.push({ c, roleType, roleImg, mImg, avImg, hasMsg, nameW, lines, h, color });
  }

  let y = FC.padTop;
  if (o.showLabel) y += FC.labelH + FC.labelGap;
  rows.forEach((r, i) => {
    r.y = y;
    y += r.h + (i < rows.length - 1 ? FC.rowGap : 0);
  });
  const cardH = y + FC.padBottom;

  const W = cardW + pad * 2;
  const H = cardH + pad * 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.textBaseline = 'alphabetic';

  if (!o.outerTransparent) {
    ctx.fillStyle = o.outerBg;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.save();
  ctx.translate(pad, pad);

  // Kartu + garis tepi tipis (di dalam)
  drawRoundRect(ctx, 0, 0, cardW, cardH, FC.radius);
  ctx.fillStyle = o.cardBg;
  ctx.fill();
  drawRoundRect(ctx, 0.75, 0.75, cardW - 1.5, cardH - 1.5, FC.radius - 0.75);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Label pill
  if (o.showLabel) {
    ctx.font = '800 15px ' + FC_FONT;
    const lw = Math.ceil(ctx.measureText(o.label).width) + 28;
    drawRoundRect(ctx, FC.padX, FC.padTop, lw, FC.labelH, FC.labelH / 2);
    ctx.fillStyle = o.labelBg;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(o.label, FC.padX + 14, fcBaseline(ctx, FC.padTop, FC.labelH));
  }

  // Baris pesan
  for (const r of rows) {
    if (r.avImg) {
      ctx.drawImage(r.avImg, FC.padX, r.y - 2, FC.avatar, FC.avatar);
    }

    ctx.font = nameFont;
    const base = fcBaseline(ctx, r.y, FC.lineH);
    ctx.fillStyle = r.color;
    ctx.fillText(r.c.name, textX, base, textMaxW);

    let cx = textX + r.nameW;
    if (r.roleType) {
      cx += FC.badgeGap;
      if (r.roleImg) ctx.drawImage(r.roleImg, cx + 0.5, base - 12.5, 15, 15);
      else drawBadgeOnCanvas(ctx, r.roleType, cx, base - 12.5, r.color);
      cx += FC.badge;
    }
    if (r.mImg) {
      cx += FC.badgeGap;
      ctx.drawImage(r.mImg, cx, base - 13, FC.badge, FC.badge);
      cx += FC.badge;
    }
    if (r.hasMsg) cx += FC.msgGap;

    ctx.font = msgFont;
    ctx.fillStyle = '#f3f0ff';
    r.lines.forEach((ln, i) => {
      const lineBase = fcBaseline(ctx, r.y + i * FC.lineH, FC.lineH);
      fcDrawLine(ctx, ln, i === 0 ? cx : textX, lineBase, FC.emote);
    });
  }

  ctx.restore();
  return canvas;
}

registerGenerator({
  id: 'fakechat',
  label: 'Fake Live Chat',
  sizeBadge: 'Fake Live Chat Card (HD 3x Export)',
  controls: ['chat-shared-controls', 'fakechat-extra'],
  previewId: 'fakechat-capture',
  get previewWidth() { return fcOpts().width + (fcOpts().outerTransparent ? 0 : FC.outerPad * 2); },
  get scaleMarginBottom() {
    const el = document.getElementById('fakechat-capture');
    return el ? el.offsetHeight : 0;
  },
  css: FAKECHAT_CSS,
  previewHtml: FAKECHAT_HTML,
  onInit() {
    const row = fcNewRow();
    fcChats = [row];
    fcSelectedId = row.id;
    fcRenderSwatches();
  },
  onEnter() {
    fcLoadSelectedIntoForm();   // form bersama ikut isi baris terpilih
  },
  onInput: fcSyncLive,
  render: renderFakeChat,
  exportCanvas: exportFakeChat,
  fileName: () => 'live_chat'
});
