/* =====================================================================
   generators/card376.js  -  Kartu 376px yang DIPAKAI BERSAMA oleh
   Super Chat & Membership Milestone (CSS, markup preview, export PNG).
   Wajib dimuat sebelum superchat.js dan membership.js.
   ===================================================================== */
const CARD376_CSS = String.raw`    /* YOUTUBE SUPER CHAT & MEMBERSHIP CARD (376px STANDARD) */
    .yt-sc-card {
      width: 376px;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
      font-family: 'Roboto', Arial, sans-serif;
    }

    .yt-sc-header {
      display: flex;
      align-items: center;
      padding: 10px 16px;
      gap: 12px;
      min-height: 56px;
    }

    .yt-sc-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      flex-shrink: 0;
      display: block;
    }

    .yt-sc-meta {
      display: flex;
      flex-direction: column;
      justify-content: center;
      flex: 1;
      min-width: 0;
    }

    .yt-sc-author-row {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 13px;
      font-weight: 500;
      line-height: 1.3;
    }

    .yt-sc-author-name {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .yt-sc-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 15px;
      height: 15px;
      flex-shrink: 0;
    }

    .yt-sc-amount {
      font-size: 15px;
      font-weight: 700;
      line-height: 1.3;
      margin-top: 1px;
    }

    .yt-sc-subtext {
      font-size: 12px;
      font-weight: 500;
      opacity: 0.85;
      margin-top: 1px;
    }

    .yt-sc-body {
      padding: 12px 16px;
      font-size: 14px;
      font-weight: 400;
      line-height: 1.45;
      word-break: break-word;
      white-space: pre-wrap;
    }

`;

const CARD376_HTML = String.raw`        <!-- SUPER CHAT & MEMBERSHIP CARD PREVIEW (376px) -->
        <div class="yt-sc-card hidden" id="sc-card">
          <div class="yt-sc-header" id="sc-header">
            <img id="sc-avatar" class="yt-sc-avatar" alt="Avatar" />
            <div class="yt-sc-meta">
              <div class="yt-sc-author-row" id="sc-author-row">
                <span class="yt-sc-author-name" id="sc-author">@</span>
                <span class="yt-sc-badge" id="sc-badge"></span>
                <span class="yt-sc-mbadge" id="sc-member-badge"></span>
              </div>
              <div class="yt-sc-amount" id="sc-primary-val">$50.00</div>
              <div class="yt-sc-subtext hidden" id="sc-subtext">VIP Member</div>
            </div>
          </div>
          <div class="yt-sc-body" id="sc-body"></div>
        </div>

`;

/* Bagian umum render preview kartu (nama, badge, ref elemen) */
function card376Base() {
  const name = document.getElementById('input-name').value || '@';
  const badge = document.getElementById('input-badge').value;
  const authorEl = document.getElementById('sc-author');
  const authorRow = document.getElementById('sc-author-row');
  authorEl.textContent = name;

  // Ikon role: hanya mod / verified (tier new..2y kini hanya mengubah warna nama)
  const roleType = roleIconType(badge, true);
  document.getElementById('sc-badge').innerHTML = roleType ? getBadgeSVG(roleType) : '';
  // Badge membership Hololive ID (jika dipilih)
  document.getElementById('sc-member-badge').innerHTML = currentMemberBadgeHtml();

  return {
    message: document.getElementById('input-message').value,
    header: document.getElementById('sc-header'),
    body: document.getElementById('sc-body'),
    authorRow,
    primaryVal: document.getElementById('sc-primary-val'),
    subtext: document.getElementById('sc-subtext'),
    // Terapkan warna nama tier. Dipanggil setelah warna header diketahui.
    applyName(headerBg, baseOpacity) {
      const st = cardNameStyle(badge, headerBg);
      authorEl.style.color = st.tinted ? st.color : '';
      authorEl.classList.toggle('tinted-chip', !!(st.tinted && st.chip));
      authorRow.style.opacity = st.tinted ? '1' : String(baseOpacity);
    }
  };
}

/* Export kartu ke canvas.
   spec = { headerH, headerBg, bodyBg, textColor, authorAlpha, primaryText, subText, showBody } */
async function exportCard376(spec, scale) {
  const cardW = 376;
  const padX = 16;
  const { headerH, headerBg, bodyBg, textColor, authorAlpha, primaryText, subText, showBody } = spec;
  const name = document.getElementById('input-name').value || 'Anonymous';
  const badge = document.getElementById('input-badge').value;
  const message = document.getElementById('input-message').value;

  // Warna nama tier, ikon role, dan badge membership
  const roleType = roleIconType(badge, true);
  const mUrl = (currentMember.id !== 'none' && currentMember.badge >= 0)
    ? memberBadgeUrl(currentMember.id, currentMember.badge, 64) : '';
  const mImg = mUrl ? await loadMemberImage(mUrl) : null;
  const nameSt = cardNameStyle(badge, headerBg);
  const nameColor = nameSt.tinted ? nameSt.color : textColor;
  const nameAlpha = nameSt.tinted ? 1 : authorAlpha;
  const chipPad = (nameSt.tinted && nameSt.chip) ? 6 : 0;
  const iconsW = (roleType ? 20 : 0) + (mImg ? 21 : 0);

        const measureCanvas = document.createElement('canvas');
        const mCtx = measureCanvas.getContext('2d');
        mCtx.font = '400 14px Roboto, Arial, sans-serif';
        const lines = showBody ? wrapRichLines(mCtx, message, cardW - padX * 2, 20) : [];
        const lineHeight = 20.5;
        const bodyH = showBody ? (12 + lines.length * lineHeight + 12) : 0;
        const totalH = headerH + bodyH;

        const outCanvas = document.createElement('canvas');
        outCanvas.width = cardW * scale;
        outCanvas.height = totalH * scale;
        const ctx = outCanvas.getContext('2d');
        ctx.scale(scale, scale);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        drawRoundRect(ctx, 0, 0, cardW, totalH, 8);
        ctx.clip();

        ctx.fillStyle = headerBg;
        ctx.fillRect(0, 0, cardW, headerH);

        if (bodyH > 0) {
          ctx.fillStyle = bodyBg;
          ctx.fillRect(0, headerH, cardW, bodyH);
        }

        const avatarImg = await loadImgPromise(currentAvatarDataUrl);
        const avSize = 40;
        const avX = 16;
        const avY = (headerH - avSize) / 2;

        if (avatarImg) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(avX + avSize / 2, avY + avSize / 2, avSize / 2, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(avatarImg, avX, avY, avSize, avSize);
          ctx.restore();
        }

        const textX = avX + avSize + 12;
        const maxTextW = cardW - textX - 16;
        ctx.save();
        ctx.globalAlpha = nameAlpha;
        ctx.font = '500 13px Roboto, Arial, sans-serif';
        ctx.textBaseline = 'top';
        const authorY = subText ? 11 : 13;
        const maxNameW = maxTextW - iconsW - chipPad * 2;
        const nameW = Math.min(ctx.measureText(name).width, maxNameW);
        if (chipPad) {
          ctx.fillStyle = NAME_CHIP_BG;
          drawRoundRect(ctx, textX - chipPad, authorY - 2, nameW + chipPad * 2, 17, 8.5);
          ctx.fill();
        }
        ctx.fillStyle = nameColor;
        ctx.fillText(name, textX, authorY, maxNameW);
        ctx.restore();

        let iconX = textX + nameW + chipPad + 5;
        if (roleType) {
          drawBadgeOnCanvas(ctx, roleType, iconX, authorY, textColor);
          iconX += 20;
        }
        if (mImg) {
          ctx.drawImage(mImg, iconX, authorY - 0.5, 16, 16);
        }

        ctx.fillStyle = textColor;
        ctx.font = '700 15px Roboto, Arial, sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillText(primaryText, textX, subText ? 28 : 30, maxTextW);

        if (subText) {
          ctx.save();
          ctx.globalAlpha = 0.85;
          ctx.font = '500 12px Roboto, Arial, sans-serif';
          ctx.fillText(subText, textX, 46, maxTextW);
          ctx.restore();
        }

        if (showBody) {
          ctx.fillStyle = textColor;
          ctx.font = '400 14px Roboto, Arial, sans-serif';
          ctx.textBaseline = 'top';
          lines.forEach((line, idx) => {
            drawRichLine(ctx, line, padX, headerH + 12 + idx * lineHeight, lineHeight, 20);
          });
        }


  return outCanvas;
}
