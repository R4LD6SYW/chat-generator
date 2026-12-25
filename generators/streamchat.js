/* =====================================================================
   generators/streamchat.js  -  Generator STREAM CHAT
   (daftar chat, terjemahan, preset CSS + editor CSS live, export PNG)
   ===================================================================== */
const STREAMCHAT_CSS = String.raw`    /* STREAM CHAT FEED PREVIEW */
    #capture-area {
      width: 396px;
      padding: 6px;
      border-radius: 14px;
    }

    .yt-chat-feed {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-family: 'Roboto', Arial, sans-serif;
    }

    .yt-chat-row {
      background: rgba(24, 24, 27, 0.94);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 16px;
      padding: 14px 18px;
      display: flex;
      align-items: flex-start;
      gap: 14px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
      word-break: break-word;
    }

    .yt-avatar {
      width: 36px !important;
      height: 36px !important;
      min-width: 36px !important;
      min-height: 36px !important;
      max-width: 36px !important;
      max-height: 36px !important;
      border-radius: 50%;
      object-fit: cover;
      flex-shrink: 0;
      margin-top: 2px;
      display: block;
    }

    .yt-content {
      flex: 1;
      min-width: 0;
    }

    .yt-author-wrap {
      display: flex;
      align-items: center;      /* username & badge sejajar di tengah vertikal */
      gap: 6px;
      min-height: 20px;
      margin-bottom: 2px;
    }

    .yt-author {
      display: inline-flex;
      align-items: center;
      min-height: 20px;
      line-height: 20px;        /* tinggi baris tetap = tinggi badge row */
      color: #a8a8b3;
      font-size: 16px;
      font-weight: 600;
    }

    .yt-author-wrap .yt-sc-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      line-height: 0;
      align-self: center;
    }

    .yt-author-wrap .yt-sc-badge svg {
      display: block;
      width: 15px;
      height: 15px;
    }

    /* Role tier = hanya warna nama */
    .yt-author.tier-new { color: #2ba640; }
    .yt-author.tier-1m { color: #00bfa5; }
    .yt-author.tier-6m { color: #ffb300; }
    .yt-author.tier-1y { color: #ff6d00; }
    .yt-author.tier-2y { color: #ff3b30; }
    .yt-author.is-mod { color: #3ea6ff; }
    .yt-author.is-owner {
      background: #ffd600;
      color: #0f0f0f;
      padding: 0 7px;
      border-radius: 10px;
      font-size: 13px;
      height: 20px;
    }

    .yt-message {
      display: block;
      color: #f4f4f6;
      font-size: 17px;
      font-weight: 400;
      line-height: 1.35;
      white-space: pre-wrap;
    }

    .yt-translate-wrap {
      margin-top: 8px;
      display: flex;
      flex-direction: column;
    }

    .yt-translate-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #9e9ea8;
      font-weight: 500;
      margin-bottom: 8px;
    }

    .yt-translate-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.08);
      color: #c9c9d3;
      flex-shrink: 0;
    }

    .yt-translate-divider {
      height: 1px;
      background: rgba(255, 255, 255, 0.14);
      margin-bottom: 8px;
      width: 100%;
    }

    .yt-translated-text {
      font-size: 16px;
      color: #b4b4be;
      line-height: 1.35;
      white-space: pre-wrap;
    }

`;

const STREAMCHAT_HTML = String.raw`        <!-- STREAM CHAT PREVIEW -->
        <div id="capture-area">
          <div class="yt-chat-feed" id="yt-chat-feed"></div>
        </div>

`;

    const CSS_PRESETS = {
      'glass-overlay': `/* Transparent Glass Overlay (Cocok untuk Thumbnail) */
#capture-area {
  background: transparent;
}
.yt-chat-row {
  background: rgba(8, 8, 11, 0.9);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
}
.yt-author {
  color: #ffd166;
}
.yt-author.is-mod { color: #60a5fa; }
.yt-message {
  color: #ffffff;
  font-weight: 500;
}`,

      'yt-dark': `/* YouTube Dark Default */
#capture-area {
  background: rgba(15, 15, 15, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.yt-chat-row {
  background: transparent;
  padding: 6px 8px;
  box-shadow: none;
  border: none;
}
.yt-author {
  color: #aaaaaa;
}
.yt-author.is-mod { color: #3ea6ff; }
.yt-message {
  color: #ffffff;
}`,

      'speech-bubble': `/* Modern Rounded Speech Bubble */
#capture-area {
  background: transparent;
}
.yt-chat-row {
  background: #ffffff;
  border-radius: 18px 18px 18px 4px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.28);
  border: 2px solid #111111;
}
.yt-author {
  color: #d90429;
  font-weight: 800;
}
.yt-author.tier-new { color: #107516; }
.yt-author.tier-1m { color: #00897b; }
.yt-author.tier-6m { color: #b26a00; }
.yt-author.tier-1y { color: #d84315; }
.yt-author.tier-2y { color: #c62828; }
.yt-author.is-mod { color: #3a86ff; }
.yt-message {
  color: #111111;
  font-weight: 600;
}
.yt-translate-badge { color: #555555; }
.yt-translate-icon { background: #e5e5ea; color: #111111; }
.yt-translate-divider { background: #dcdce2; }
.yt-translated-text { color: #333333; }`,

      'neon-stream': `/* Neon Gaming / Cyberpunk Glow */
#capture-area {
  background: rgba(10, 10, 18, 0.88);
  border: 2px solid #00f5d4;
  box-shadow: 0 0 20px rgba(0, 245, 212, 0.35);
}
.yt-chat-row {
  background: rgba(255, 255, 255, 0.04);
  border: none;
  border-left: 3px solid #f72585;
  border-radius: 6px;
}
.yt-author {
  color: #00f5d4;
  text-shadow: 0 0 8px rgba(0, 245, 212, 0.6);
}
.yt-message {
  color: #f8f9fa;
}`,

      'yt-light': `/* YouTube Light Mode */
#capture-area {
  background: #ffffff;
  border: 1px solid #e0e0e0;
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}
.yt-chat-row {
  background: transparent;
  padding: 6px 8px;
  border: none;
  box-shadow: none;
}
.yt-author {
  color: #606060;
}
.yt-author.tier-new { color: #107516; }
.yt-author.tier-1m { color: #00897b; }
.yt-author.tier-6m { color: #b26a00; }
.yt-author.tier-1y { color: #d84315; }
.yt-author.tier-2y { color: #c62828; }
.yt-author.is-mod { color: #065fd4; }
.yt-message {
  color: #0f0f0f;
}
.yt-translate-badge { color: #606060; }
.yt-translate-icon { background: #e5e5e5; color: #0f0f0f; }
.yt-translate-divider { background: #e5e5e5; }
.yt-translated-text { color: #404040; }`,

      'minimal-shadow': `/* No-Box Text Only + Heavy Drop Shadow */
#capture-area {
  background: transparent;
}
.yt-chat-row {
  background: transparent;
  border: none;
  box-shadow: none;
  padding: 4px 6px;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.95)) drop-shadow(0 0 2px rgba(0,0,0,1));
}
.yt-author {
  color: #ffbe0b;
  font-weight: 800;
}
.yt-message {
  color: #ffffff;
  font-weight: 700;
}`
    };

let editingChatId = null;
let streamChats = [];

    function applyCssPreset() {
      const key = document.getElementById('css-preset-select').value;
      document.getElementById('css-editor').value = CSS_PRESETS[key] || '';
      updateLiveCss();
    }

    function updateLiveCss() {
      const cssText = document.getElementById('css-editor').value;
      document.getElementById('custom-user-css').textContent = cssText;
    }

    function toggleTranslateBox() {
      const checked = document.getElementById('input-has-translate').checked;
      document.getElementById('translate-fields').classList.toggle('hidden', !checked);
      onLiveInput();
    }

    function getFormChatValues() {
      return {
        name: document.getElementById('input-name').value || '@',
        badge: document.getElementById('input-badge').value,
        avatar: currentAvatarDataUrl,
        msg: document.getElementById('input-message').value,
        hasTranslate: document.getElementById('input-has-translate').checked,
        translateLabel: document.getElementById('input-translate-label').value || 'Diterjemahkan',
        translatedMsg: document.getElementById('input-translated-msg').value,
        member: currentMember.id,
        memberBadge: currentMember.badge,
        badge2: document.getElementById('input-badge2').value
      };
    }

    /* Kelas CSS nama sesuai role (tier = warna saja). Moderator di role tambahan
       ikut mewarnai nama kecuali role utama sudah tier / owner. */
    function authorClassFor(badge, badge2) {
      let cls = 'yt-author';
      if (TIER_BADGES.includes(badge)) cls += ' tier-' + badge;
      else if (badge === 'owner') cls += ' is-owner';
      else if (badge === 'mod' || badge2 === 'mod') cls += ' is-mod';
      return cls;
    }

    /* Ambil warna nama yang benar-benar dipakai preview (ikut preset / CSS custom) */
    function probeAuthorColor(cls) {
      const feed = document.getElementById('yt-chat-feed');
      const probe = document.createElement('span');
      probe.className = cls;
      probe.style.cssText = 'position:absolute;visibility:hidden;';
      feed.appendChild(probe);
      const color = getComputedStyle(probe).color;
      feed.removeChild(probe);
      return color;
    }

    function syncLiveStreamItem() {
      const vals = getFormChatValues();
      if (editingChatId !== null) {
        const idx = streamChats.findIndex(c => c.id === editingChatId);
        if (idx !== -1) {
          streamChats[idx] = { ...streamChats[idx], ...vals };
        }
      } else if (streamChats.length === 1) {
        streamChats[0] = { ...streamChats[0], ...vals };
      }
    }

    function addOrSaveQueueChat() {
      const vals = getFormChatValues();
      if (editingChatId !== null) {
        const idx = streamChats.findIndex(c => c.id === editingChatId);
        if (idx !== -1) streamChats[idx] = { id: editingChatId, ...vals };
        editingChatId = null;
        document.getElementById('btn-queue-chat').textContent = '+ Tambah Baris Chat ke Daftar';
      } else {
        streamChats.push({ id: Date.now(), ...vals });
      }
      document.getElementById('input-message').value = '';
      document.getElementById('input-translated-msg').value = '';
      renderAll();
    }

    function editQueueChat(id) {
      const item = streamChats.find(c => c.id === id);
      if (!item) return;
      editingChatId = id;
      document.getElementById('input-name').value = item.name;
      document.getElementById('input-badge').value = item.badge;
      document.getElementById('input-badge2').value = item.badge2 || 'none';
      document.getElementById('input-message').value = item.msg;
      document.getElementById('input-has-translate').checked = !!item.hasTranslate;
      document.getElementById('input-translate-label').value = item.translateLabel || 'Diterjemahkan';
      document.getElementById('input-translated-msg').value = item.translatedMsg || '';
      document.getElementById('translate-fields').classList.toggle('hidden', !item.hasTranslate);
      currentAvatarDataUrl = item.avatar;
      document.getElementById('sc-avatar').src = item.avatar;
      setFormMember(item.member, item.memberBadge);
      document.getElementById('btn-queue-chat').textContent = 'Simpan Perubahan Baris Ini';
      renderAll();
    }

    function deleteQueueChat(id) {
      streamChats = streamChats.filter(c => c.id !== id);
      if (editingChatId === id) {
        editingChatId = null;
        document.getElementById('btn-queue-chat').textContent = '+ Tambah Baris Chat ke Daftar';
      }
      renderAll();
    }

    function renderStreamChat() {
      const queueBox = document.getElementById('chat-queue-box');
      queueBox.innerHTML = '';

      streamChats.forEach(c => {
        const qDiv = document.createElement('div');
        qDiv.className = 'queue-item';
        qDiv.innerHTML = `
          <div class="queue-info">
            <img src="${c.avatar}" alt="" />
            <div class="queue-text">
              <div class="queue-name">${escapeHtml(c.name)}</div>
              <div class="queue-msg">${escapeHtml(c.msg || '(kosong)')}${c.hasTranslate && c.translatedMsg ? ' → ' + escapeHtml(c.translatedMsg) : ''}</div>
            </div>
          </div>
          <div class="queue-actions">
            <button type="button" class="mini-btn" onclick="editQueueChat(${c.id})">Edit</button>
            ${streamChats.length > 1 ? `<button type="button" class="mini-btn del" onclick="deleteQueueChat(${c.id})">✕</button>` : ''}
          </div>
        `;
        queueBox.appendChild(qDiv);
      });

      const feedEl = document.getElementById('yt-chat-feed');
      feedEl.innerHTML = '';

      streamChats.forEach(c => {
        const authorClass = authorClassFor(c.badge, c.badge2);

        // Ikon role hanya untuk mod / verified (bisa dua sekaligus); tier new..2y cuma warna nama
        const roleHtml = roleIconTypes(c.badge, c.badge2)
          .map(t => `<span class="yt-sc-badge">${getBadgeSVG(t)}</span>`).join('');
        const mUrl = (c.member && c.member !== 'none' && c.memberBadge >= 0)
          ? memberBadgeUrl(c.member, c.memberBadge, 64) : '';
        const memberHtml = mUrl ? `<span class="yt-mbadge">${memberImgHtml(mUrl, 'yt-member-badge', '')}</span>` : '';
        const badgeSvg = roleHtml + memberHtml;

        const translateHtml = (c.hasTranslate && c.translatedMsg.trim() !== '') ? `
          <div class="yt-translate-wrap">
            <div class="yt-translate-badge">
              <span class="yt-translate-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/></svg>
              </span>
              <span>${escapeHtml(c.translateLabel || 'Diterjemahkan')}</span>
            </div>
            <div class="yt-translate-divider"></div>
            <div class="yt-translated-text">${formatMessageWithEmotesHtml(c.translatedMsg)}</div>
          </div>
        ` : '';

        const row = document.createElement('div');
        row.className = 'yt-chat-row';
        row.innerHTML = `
          <img class="yt-avatar" src="${c.avatar}" alt="" />
          <div class="yt-content">
            <div class="yt-author-wrap">
              <span class="${authorClass}">${escapeHtml(c.name)}</span>
              ${badgeSvg}
            </div>
            <span class="yt-message">${formatMessageWithEmotesHtml(c.msg)}</span>
            ${translateHtml}
          </div>
        `;
        feedEl.appendChild(row);
      });
    }

    function getLiveComputedTheme() {
      const cap = document.getElementById('capture-area');
      const row = document.querySelector('#yt-chat-feed .yt-chat-row');
      const author = document.querySelector('#yt-chat-feed .yt-author');
      const msg = document.querySelector('#yt-chat-feed .yt-message');
      const trText = document.querySelector('#yt-chat-feed .yt-translated-text');

      const capCs = cap ? getComputedStyle(cap) : null;
      const rowCs = row ? getComputedStyle(row) : null;
      const authorCs = author ? getComputedStyle(author) : null;
      const msgCs = msg ? getComputedStyle(msg) : null;
      const trCs = trText ? getComputedStyle(trText) : null;

      return {
        capBg: capCs ? capCs.backgroundColor : 'rgba(0, 0, 0, 0)',
        capBorder: capCs && parseFloat(capCs.borderWidth) > 0 ? capCs.borderColor : null,
        rowBg: rowCs ? rowCs.backgroundColor : 'rgba(24, 24, 27, 0.94)',
        rowBorder: rowCs && parseFloat(rowCs.borderWidth) > 0 ? rowCs.borderColor : null,
        rowRadius: rowCs ? (parseFloat(rowCs.borderTopLeftRadius) || 16) : 16,
        authorColor: authorCs ? authorCs.color : '#a8a8b3',
        msgColor: msgCs ? msgCs.color : '#f4f4f6',
        trColor: trCs ? trCs.color : '#b4b4be'
      };
    }


async function exportStreamChat(scale) {
          const theme = getLiveComputedTheme();
          const cardW = 396;
          const gap = 10;
          const padX = 18;
          const padY = 14;
          const avSize = 36;
          const avGap = 14;

          const mCtx = document.createElement('canvas').getContext('2d');
          const layouts = [];
          let totalH = 0;

          for (let i = 0; i < streamChats.length; i++) {
            const c = streamChats[i];
            const avImg = await loadImgPromise(c.avatar);
            const mUrl = (c.member && c.member !== 'none' && c.memberBadge >= 0)
              ? memberBadgeUrl(c.member, c.memberBadge, 64) : '';
            const mImg = mUrl ? await loadMemberImage(mUrl) : null;
            const roleImgs = {};
            for (const t of roleIconTypes(c.badge, c.badge2)) {
              roleImgs[t] = await roleIconImage(t, theme.authorColor);
            }
            const textMaxW = cardW - padX * 2 - avSize - avGap;

            mCtx.font = '400 17px Roboto, Arial, sans-serif';
            const msgLines = c.msg ? wrapRichLines(mCtx, c.msg, textMaxW, 22) : [];

            const hasTr = !!(c.hasTranslate && c.translatedMsg && c.translatedMsg.trim() !== '');
            mCtx.font = '400 16px Roboto, Arial, sans-serif';
            const trLines = hasTr ? wrapRichLines(mCtx, c.translatedMsg, textMaxW, 20) : [];

            const authorH = 22;
            const msgH = msgLines.length * 22.5;
            const trH = hasTr ? (8 + 25 + 8 + trLines.length * 21.5) : 0;
            const innerH = Math.max(avSize, authorH + msgH + trH);
            const boxH = padY * 2 + innerH;

            layouts.push({ c, avImg, mImg, roleImgs, msgLines, hasTr, trLines, boxH, y: totalH });
            totalH += boxH + (i < streamChats.length - 1 ? gap : 0);
          }

          if (totalH === 0) totalH = 80;

          const outCanvas = document.createElement('canvas');
          outCanvas.width = cardW * scale;
          outCanvas.height = totalH * scale;
          const ctx = outCanvas.getContext('2d');
          ctx.scale(scale, scale);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          if (theme.capBg && theme.capBg !== 'rgba(0, 0, 0, 0)' && theme.capBg !== 'transparent') {
            drawRoundRect(ctx, 0, 0, cardW, totalH, 14);
            ctx.fillStyle = theme.capBg;
            ctx.fill();
            if (theme.capBorder) {
              ctx.strokeStyle = theme.capBorder;
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
          }

          for (const it of layouts) {
            drawRoundRect(ctx, 0, it.y, cardW, it.boxH, theme.rowRadius);
            if (theme.rowBg && theme.rowBg !== 'rgba(0, 0, 0, 0)' && theme.rowBg !== 'transparent') {
              ctx.fillStyle = theme.rowBg;
              ctx.fill();
            }
            if (theme.rowBorder) {
              ctx.strokeStyle = theme.rowBorder;
              ctx.lineWidth = 1;
              ctx.stroke();
            }

            const avX = padX;
            const avY = it.y + padY + 2;
            if (it.avImg) {
              ctx.save();
              ctx.beginPath();
              ctx.arc(avX + avSize / 2, avY + avSize / 2, avSize / 2, 0, Math.PI * 2);
              ctx.clip();
              ctx.drawImage(it.avImg, avX, avY, avSize, avSize);
              ctx.restore();
            }

            const tx = padX + avSize + avGap;
            const maxW = cardW - tx - padX;
            let curY = it.y + padY;

            const isOwner = it.c.badge === 'owner';
            const roleTypes = roleIconTypes(it.c.badge, it.c.badge2);
            // ruang untuk ikon di kanan nama (tiap role 21px, badge member 22px)
            const reserve = roleTypes.length * 21 + (it.mImg ? 22 : 0);
            let afterNameX = tx;

            // Garis tengah baris username (tinggi baris 20px) -> username & badge sejajar
            const nameMidY = curY + 10;
            ctx.textBaseline = 'middle';
            if (isOwner) {
              ctx.font = '700 13px Roboto, Arial, sans-serif';
              const owW = Math.min(ctx.measureText(it.c.name).width + 14, maxW);
              drawRoundRect(ctx, tx, curY, owW, 20, 10);
              ctx.fillStyle = '#ffd600';
              ctx.fill();
              ctx.fillStyle = '#0f0f0f';
              ctx.fillText(it.c.name, tx + 7, nameMidY, owW - 14);
              afterNameX = tx + owW + 6;
            } else {
              ctx.fillStyle = probeAuthorColor(authorClassFor(it.c.badge, it.c.badge2));
              ctx.font = '600 16px Roboto, Arial, sans-serif';
              ctx.fillText(it.c.name, tx, nameMidY, maxW - reserve);
              const nw = Math.min(ctx.measureText(it.c.name).width, maxW - reserve);
              afterNameX = tx + nw + 6;
            }
            // Ikon role (mod / verified), lalu badge membership; dipusatkan ke garis tengah nama
            roleTypes.forEach(t => {
              const img = it.roleImgs[t];
              if (img) ctx.drawImage(img, afterNameX, nameMidY - 7.5, 15, 15);
              else drawBadgeOnCanvas(ctx, t, afterNameX, nameMidY - 7.5, theme.authorColor);
              afterNameX += 21;
            });
            if (it.mImg) {
              ctx.drawImage(it.mImg, afterNameX, nameMidY - 8, 16, 16);
            }
            ctx.textBaseline = 'top';

            curY += 22;
            ctx.fillStyle = theme.msgColor;
            ctx.font = '400 17px Roboto, Arial, sans-serif';
            it.msgLines.forEach(ln => {
              drawRichLine(ctx, ln, tx, curY, 22.5, 22);
              curY += 22.5;
            });

            if (it.hasTr) {
              curY += 8;
              drawRoundRect(ctx, tx, curY, 18, 18, 4);
              ctx.fillStyle = 'rgba(150, 150, 160, 0.16)';
              ctx.fill();

              ctx.save();
              ctx.translate(tx + 1.5, curY + 1.5);
              ctx.scale(15 / 24, 15 / 24);
              ctx.globalAlpha = 0.85;
              ctx.fillStyle = theme.msgColor;
              ctx.fill(new Path2D("M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"));
              ctx.restore();

              ctx.fillStyle = '#9e9ea8';
              ctx.font = '500 13px Roboto, Arial, sans-serif';
              ctx.fillText(it.c.translateLabel || 'Diterjemahkan', tx + 24, curY + 2, maxW - 24);

              curY += 25;
              ctx.fillStyle = 'rgba(150, 150, 160, 0.25)';
              ctx.fillRect(tx, curY, maxW, 1);

              curY += 8;
              ctx.fillStyle = theme.trColor;
              ctx.font = '400 16px Roboto, Arial, sans-serif';
              it.trLines.forEach(ln => {
                drawRichLine(ctx, ln, tx, curY, 21.5, 20);
                curY += 21.5;
              });
            }
          }

  return outCanvas;
}

registerGenerator({
  id: 'streamchat',
  label: 'Stream Chat',
  sizeBadge: 'Stream Chat Card (HD 3x Export)',
  controls: ['chat-shared-controls', 'translate-controls', 'streamchat-extra', 'extra-role-wrap'],
  previewId: 'capture-area',
  previewWidth: 396,
  css: STREAMCHAT_CSS,
  previewHtml: STREAMCHAT_HTML,
  onInit() {
    streamChats = [{
      id: 1, name: '@', badge: 'none', avatar: currentAvatarDataUrl, msg: '',
      hasTranslate: false, translateLabel: 'Diterjemahkan', translatedMsg: '',
      member: 'none', memberBadge: -1, badge2: 'none'
    }];
    document.getElementById('css-preset-select').value = 'glass-overlay';
    applyCssPreset();
  },
  onInput: syncLiveStreamItem,
  render: renderStreamChat,
  exportCanvas: exportStreamChat
});
