/* =====================================================================
   generators/polling.js  -  Generator POLLING CARD (badge "Q")
   ===================================================================== */
const POLLING_CSS = String.raw`    /* POLLING PREVIEW CARD */
    #poll-capture-area {
      width: 396px;
      padding: 46px 16px 24px 16px;
      border-radius: 16px;
      background: linear-gradient(180deg, #33b5ff 0%, #005ce6 100%);
      display: flex;
      justify-content: center;
      align-items: center;
      transition: background 0.25s ease, padding 0.25s ease;
    }

    #poll-capture-area.no-bg {
      background: transparent;
      padding: 40px 6px 10px 6px;
    }

    .poll-card {
      position: relative;
      width: 100%;
      background-color: #ffffff;
      border-radius: 22px;
      padding: 44px 18px 24px 18px;
      box-shadow: 0 10px 25px rgba(0, 40, 110, 0.22);
      display: flex;
      flex-direction: column;
      gap: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }

    .q-avatar-badge {
      position: absolute;
      top: -32px;
      left: 50%;
      transform: translateX(-50%);
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background-color: #e6e6e6;
      border: 4px solid #ffffff;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 30px;
      font-weight: 800;
      color: #666666;
      user-select: none;
    }

    .poll-title {
      font-size: 20px;
      font-weight: 600;
      color: #222222;
      text-align: center;
      line-height: 1.3;
      min-height: 26px;
      word-break: break-word;
    }

    .poll-options-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .poll-bar {
      position: relative;
      width: 100%;
      min-height: 46px;
      background-color: #e6e6e6;
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 14px;
      gap: 10px;
    }

    .poll-fill {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      background-color: #cccccc;
      transition: width 0.25s ease, background-color 0.25s ease;
      z-index: 1;
    }

    .poll-bar.highlighted .poll-fill {
      background-color: #0077ff;
    }

    .poll-left {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
      min-width: 0;
    }

    .radio-circle {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid #888888;
      background-color: transparent;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .poll-bar.highlighted .radio-circle {
      border-color: #111111;
      background-color: #ffffff;
    }

    .poll-bar.highlighted .radio-circle::after {
      content: "";
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background-color: #0077ff;
    }

    .poll-label {
      font-size: 15px;
      font-weight: 600;
      color: #222222;
      word-break: break-word;
    }

    .poll-percent {
      position: relative;
      z-index: 2;
      font-size: 15px;
      font-weight: 700;
      color: #222222;
      white-space: nowrap;
      flex-shrink: 0;
    }
  
`;

const POLLING_HTML = String.raw`        <!-- POLLING CARD PREVIEW -->
        <div id="poll-capture-area" class="hidden">
          <div class="poll-card">
            <div class="q-avatar-badge">Q</div>
            <div class="poll-title" id="poll-preview-title"></div>
            <div class="poll-options-list" id="poll-preview-list"></div>
          </div>
        </div>

`;

    /* ================= POLLING GENERATOR MODULE ================= */
    let pollData = [
      { text: "", percent: "", isBlue: false },
      { text: "", percent: "", isBlue: false },
      { text: "", percent: "", isBlue: false }
    ];

    function renderPolling() {
      const editorList = document.getElementById("poll-editor-list");
      const previewList = document.getElementById("poll-preview-list");
      if (!editorList || !previewList) return;

      editorList.innerHTML = "";
      previewList.innerHTML = "";

      let total = 0;

      pollData.forEach((item, index) => {
        const hasPercent = item.percent !== "" && item.percent !== null && !isNaN(parseFloat(item.percent));
        const numericPercent = hasPercent ? parseFloat(item.percent) : 0;
        total += numericPercent;
        const clampedWidth = Math.max(0, Math.min(100, numericPercent));

        const row = document.createElement("div");
        row.className = "poll-option-row";
        row.innerHTML = `
          <input type="text" value="${escapeHtml(item.text)}" placeholder="Ketik nama peserta..." oninput="updatePollOptionText(${index}, this.value)">
          <div class="poll-option-subrow">
            <div class="poll-percent-wrap">
              <input type="number" step="0.1" min="0" max="100" inputmode="decimal" value="${escapeHtml(String(item.percent))}" placeholder="0" oninput="updatePollOptionPercent(${index}, this.value)">
              <span>%</span>
            </div>
            <button type="button" class="btn-poll-highlight ${item.isBlue ? 'active' : ''}" onclick="togglePollBlue(${index})">
              ${item.isBlue ? 'Biru (Aktif)' : 'Abu-abu'}
            </button>
            <button type="button" class="btn-poll-del" onclick="removePollOption(${index})" title="Hapus peserta">✕</button>
          </div>
        `;
        editorList.appendChild(row);

        const bar = document.createElement("div");
        bar.className = `poll-bar ${item.isBlue ? 'highlighted' : ''}`;
        bar.innerHTML = `
          <div class="poll-fill" style="width: ${clampedWidth}%;"></div>
          <div class="poll-left">
            <div class="radio-circle"></div>
            <div class="poll-label">${escapeHtml(item.text)}</div>
          </div>
          <div class="poll-percent">${hasPercent ? numericPercent + " %" : ""}</div>
        `;
        previewList.appendChild(bar);
      });

      const totalEl = document.getElementById("poll-total-percent");
      const roundedTotal = Math.round(total * 10) / 10;
      totalEl.textContent = roundedTotal + "%";
      totalEl.style.color = roundedTotal === 100 ? "#10b981" : "#f59e0b";
    }

    function renderPollingPreviewOnly() {
      const previewList = document.getElementById("poll-preview-list");
      previewList.innerHTML = "";
      let total = 0;

      pollData.forEach((item) => {
        const hasPercent = item.percent !== "" && item.percent !== null && !isNaN(parseFloat(item.percent));
        const numericPercent = hasPercent ? parseFloat(item.percent) : 0;
        total += numericPercent;
        const clampedWidth = Math.max(0, Math.min(100, numericPercent));

        const bar = document.createElement("div");
        bar.className = `poll-bar ${item.isBlue ? 'highlighted' : ''}`;
        bar.innerHTML = `
          <div class="poll-fill" style="width: ${clampedWidth}%;"></div>
          <div class="poll-left">
            <div class="radio-circle"></div>
            <div class="poll-label">${escapeHtml(item.text)}</div>
          </div>
          <div class="poll-percent">${hasPercent ? numericPercent + " %" : ""}</div>
        `;
        previewList.appendChild(bar);
      });

      const totalEl = document.getElementById("poll-total-percent");
      const roundedTotal = Math.round(total * 10) / 10;
      totalEl.textContent = roundedTotal + "%";
      totalEl.style.color = roundedTotal === 100 ? "#10b981" : "#f59e0b";
    }

    function updatePollTitle() {
      const val = document.getElementById("poll-input-title").value;
      document.getElementById("poll-preview-title").textContent = val;
    }

    function updatePollOptionText(index, value) {
      pollData[index].text = value;
      renderPollingPreviewOnly();
    }

    function updatePollOptionPercent(index, value) {
      pollData[index].percent = value;
      renderPollingPreviewOnly();
    }

    function togglePollBlue(index) {
      pollData[index].isBlue = !pollData[index].isBlue;
      renderPolling();
    }

    function togglePollBackground() {
      const captureArea = document.getElementById("poll-capture-area");
      const isChecked = document.getElementById("poll-toggle-bg").checked;
      captureArea.classList.toggle("no-bg", !isChecked);
    }

    function addPollOption() {
      pollData.push({ text: "", percent: "", isBlue: false });
      renderPolling();
    }

    function removePollOption(index) {
      if (pollData.length <= 1) {
        showToast("Minimal harus ada 1 peserta polling.");
        return;
      }
      pollData.splice(index, 1);
      renderPolling();
    }

    function renderPollingToCanvas(scale) {
      const hasBg = document.getElementById("poll-toggle-bg").checked;
      const titleText = document.getElementById("poll-input-title").value || "";

      const outerW = 396;
      const padSide = hasBg ? 16 : 6;
      const padTop = hasBg ? 46 : 40;
      const padBottom = hasBg ? 24 : 10;
      const cardW = outerW - padSide * 2;
      const cardPadX = 18;
      const cardPadTop = 44;
      const cardPadBottom = 24;
      const innerW = cardW - cardPadX * 2;

      const mCtx = document.createElement("canvas").getContext("2d");
      mCtx.font = "600 20px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
      const titleLines = titleText ? wrapTextLines(mCtx, titleText, innerW) : [""];
      const titleLineH = 26;
      const titleH = Math.max(26, titleLines.length * titleLineH);

      const barLayouts = pollData.map(item => {
        const hasPercent = item.percent !== "" && item.percent !== null && !isNaN(parseFloat(item.percent));
        const numPct = hasPercent ? parseFloat(item.percent) : 0;
        const pctStr = hasPercent ? (numPct + " %") : "";

        mCtx.font = "700 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
        const pctW = pctStr ? mCtx.measureText(pctStr).width : 0;
        const labelMaxW = innerW - 28 - 16 - 10 - (pctStr ? pctW + 10 : 0);

        mCtx.font = "600 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
        const labelLines = item.text ? wrapTextLines(mCtx, item.text, Math.max(60, labelMaxW)) : [""];
        const barH = Math.max(46, 16 + labelLines.length * 20);
        return { item, hasPercent, numPct, pctStr, labelLines, barH };
      });

      const barsTotalH = barLayouts.reduce((acc, b, idx) => acc + b.barH + (idx > 0 ? 12 : 0), 0);
      const cardH = cardPadTop + titleH + 16 + barsTotalH + cardPadBottom;
      const totalH = padTop + cardH + padBottom;

      const outCanvas = document.createElement("canvas");
      outCanvas.width = outerW * scale;
      outCanvas.height = totalH * scale;
      const ctx = outCanvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (hasBg) {
        drawRoundRect(ctx, 0, 0, outerW, totalH, 16);
        const grad = ctx.createLinearGradient(0, 0, 0, totalH);
        grad.addColorStop(0, "#33b5ff");
        grad.addColorStop(1, "#005ce6");
        ctx.fillStyle = grad;
        ctx.fill();
      }

      const cardX = padSide;
      const cardY = padTop;

      // White card with subtle shadow
      ctx.save();
      ctx.shadowColor = "rgba(0, 40, 110, 0.22)";
      ctx.shadowBlur = 25;
      ctx.shadowOffsetY = 10;
      drawRoundRect(ctx, cardX, cardY, cardW, cardH, 22);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();

      // Q Avatar Badge at top center of card
      const badgeR = 32;
      const badgeCx = cardX + cardW / 2;
      const badgeCy = cardY;

      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.12)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.beginPath();
      ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(badgeCx, badgeCy, badgeR - 4, 0, Math.PI * 2);
      ctx.fillStyle = "#e6e6e6";
      ctx.fill();

      ctx.fillStyle = "#666666";
      ctx.font = "800 30px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Q", badgeCx, badgeCy + 1);

      // Poll Title
      let curY = cardY + cardPadTop;
      ctx.fillStyle = "#222222";
      ctx.font = "600 20px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      if (titleText) {
        titleLines.forEach(line => {
          ctx.fillText(line, cardX + cardW / 2, curY);
          curY += titleLineH;
        });
      } else {
        curY += titleH;
      }

      curY += 16;

      // Poll Option Bars
      barLayouts.forEach(b => {
        const barX = cardX + cardPadX;
        const barY = curY;

        ctx.save();
        drawRoundRect(ctx, barX, barY, innerW, b.barH, 12);
        ctx.clip();

        // Base grey bar
        ctx.fillStyle = "#e6e6e6";
        ctx.fillRect(barX, barY, innerW, b.barH);

        // Progress fill
        const clamped = Math.max(0, Math.min(100, b.numPct));
        if (clamped > 0) {
          ctx.fillStyle = b.item.isBlue ? "#0077ff" : "#cccccc";
          ctx.fillRect(barX, barY, innerW * (clamped / 100), b.barH);
        }
        ctx.restore();

        // Radio Circle
        const radioCx = barX + 14 + 8;
        const radioCy = barY + b.barH / 2;
        ctx.beginPath();
        ctx.arc(radioCx, radioCy, 7, 0, Math.PI * 2);
        if (b.item.isBlue) {
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = "#111111";
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(radioCx, radioCy, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = "#0077ff";
          ctx.fill();
        } else {
          ctx.lineWidth = 2;
          ctx.strokeStyle = "#888888";
          ctx.stroke();
        }

        // Option Label
        ctx.fillStyle = "#222222";
        ctx.font = "600 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        const textBlockH = b.labelLines.length * 20;
        let textY = barY + (b.barH - textBlockH) / 2 + 2;
        b.labelLines.forEach(ln => {
          ctx.fillText(ln, barX + 14 + 16 + 10, textY);
          textY += 20;
        });

        // Percentage Text
        if (b.pctStr) {
          ctx.fillStyle = "#222222";
          ctx.font = "700 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          ctx.fillText(b.pctStr, barX + innerW - 14, barY + b.barH / 2 + 1);
        }

        curY += b.barH + 12;
      });

      return outCanvas;
    }

registerGenerator({
  id: 'polling',
  label: 'Polling',
  sizeBadge: 'Polling Card Q-Badge (HD 3x Export)',
  controls: ['polling-controls'],
  previewId: 'poll-capture-area',
  previewWidth: 396,
  css: POLLING_CSS,
  previewHtml: POLLING_HTML,
  onInit: renderPolling,
  render: renderPolling,
  exportCanvas: scale => renderPollingToCanvas(scale),
  fileName: () => document.getElementById('poll-input-title').value || 'q_badge'
});
