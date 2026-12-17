/* =====================================================================
   generators/ytraid.js  -  Generator YT RAID BANNER
   ===================================================================== */
const YTRAID_CSS = String.raw`    #raid-capture-area {
      padding: 6px;
      border-radius: 16px;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .yt-raid-card {
      width: 520px;
      min-width: 520px;
      background-color: #0f0f0f;
      border-radius: 14px;
      padding: 16px 16px 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
      font-family: 'Roboto', Arial, sans-serif;
      user-select: none;
    }

    .yt-raid-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }

    .yt-raid-user {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      flex: 1;
      min-width: 0;
    }

    .yt-raid-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      object-fit: cover;
      background-color: #272727;
      flex-shrink: 0;
      margin-top: 2px;
      display: block;
    }

    .yt-raid-text {
      color: #f1f1f1;
      font-size: 15px;
      line-height: 1.38;
      font-weight: 400;
      letter-spacing: 0.1px;
      word-break: break-word;
    }

    .yt-raid-kebab {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #f1f1f1;
      flex-shrink: 0;
      margin-right: -4px;
    }

    .yt-raid-bottom {
      display: flex;
      justify-content: flex-end;
      margin-top: 2px;
    }

    .yt-raid-btn-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 34px;
      padding: 0 16px;
      border-radius: 18px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background-color: transparent;
      color: #f1f1f1;
      font-size: 13.5px;
      font-weight: 500;
      letter-spacing: 0.2px;
    }

`;

const YTRAID_HTML = String.raw`        <!-- YT RAID BANNER PREVIEW -->
        <div id="raid-capture-area" class="hidden">
          <div id="raidBanner" class="yt-raid-card">
            <div class="yt-raid-top">
              <div class="yt-raid-user">
                <img id="raidPreviewAvatar" class="yt-raid-avatar" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23272727'/><circle cx='50' cy='38' r='18' fill='%23777'/><path d='M20 85c0-17 13-30 30-30s30 13 30 30' fill='%23777'/></svg>" alt="Avatar">
                <div id="raidPreviewText" class="yt-raid-text">dan penontonnya baru saja bergabung. Sapalah!</div>
              </div>
              <div class="yt-raid-kebab">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M12 16.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zM10.5 12c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5-1.5.67-1.5 1.5zm0-6c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5-1.5.67-1.5 1.5z"/>
                </svg>
              </div>
            </div>
            <div class="yt-raid-bottom">
              <div id="raidPreviewBtnText" class="yt-raid-btn-pill">Pelajari lebih lanjut</div>
            </div>
          </div>
        </div>
`;

    /* =========================================================================
       YT RAID GENERATOR LOGIC (DARI youtube-raid-generator-v4.html)
       ========================================================================= */
    const raidPresets = {
      id: {
        suffix: 'dan penontonnya baru saja bergabung. Sapalah!',
        btn: 'Pelajari lebih lanjut',
        space: true
      },
      en: {
        suffix: 'and their viewers just joined. Say hello!',
        btn: 'Learn more',
        space: true
      },
      jp: {
        suffix: 'さんと視聴者が参加しました。挨拶しましょう！',
        btn: '詳細',
        space: false
      }
    };

    const RAID_DEFAULT_AVATAR = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23272727'/><circle cx='50' cy='38' r='18' fill='%23777'/><path d='M20 85c0-17 13-30 30-30s30 13 30 30' fill='%23777'/></svg>";
    let raidAvatarDataUrl = RAID_DEFAULT_AVATAR;
    let raidDebounceTimer = null;
    let raidLastFetchedQuery = '';

    function getRaidFormattedMessage() {
      let name = document.getElementById('raid-channel-name').value.trim();
      if (name && !name.startsWith('@')) {
        name = '@' + name;
      }
      const suffix = document.getElementById('raid-suffix-input').value;
      const isJapanese = document.getElementById('raid-lang-select').value === 'jp';
      const separator = (!name || isJapanese) ? '' : ' ';
      return `${name}${separator}${suffix}`;
    }

    function updateRaidPreview() {
      document.getElementById('raidPreviewText').textContent = getRaidFormattedMessage();
      document.getElementById('raidPreviewBtnText').textContent = document.getElementById('raid-btn-text').value;
    }

    function applyRaidLanguagePreset() {
      const selected = document.getElementById('raid-lang-select').value;
      const p = raidPresets[selected] || raidPresets.id;
      document.getElementById('raid-suffix-input').value = p.suffix;
      document.getElementById('raid-btn-text').value = p.btn;
      updateRaidPreview();
    }

    function setRaidStatus(msg, type = 'info') {
      const el = document.getElementById('raid-status-msg');
      el.textContent = msg;
      el.className = `raid-status-msg ${type}`;
    }

    function parseRaidChannelInput(raw) {
      let input = (raw || '').trim();
      if (!input) return null;

      let clean = input.split('?')[0].split('#')[0].replace(/\/(featured|videos|streams|shorts|live|community|playlists|channels|about)\/?$/i, '');

      if (clean.startsWith('@')) {
        const handle = clean.split('/')[0];
        if (handle.length < 2) return null;
        return {
          url: `https://www.youtube.com/${handle}`,
          handle: handle
        };
      }

      if (!/^https?:\/\//i.test(clean) && clean.includes('youtube.com')) {
        clean = 'https://' + clean;
      }

      const atMatch = clean.match(/youtube\.com\/(@[^/?#]+)/i);
      if (atMatch && atMatch[1]) {
        const decodedHandle = decodeURIComponent(atMatch[1]);
        return {
          url: `https://www.youtube.com/${decodedHandle}`,
          handle: decodedHandle
        };
      }

      const pathMatch = clean.match(/youtube\.com\/(channel\/[^/?#]+|c\/[^/?#]+|user\/[^/?#]+)/i);
      if (pathMatch && pathMatch[1]) {
        return {
          url: `https://www.youtube.com/${pathMatch[1]}`,
          handle: null
        };
      }

      if (!raw.includes('/') && !raw.includes('.') && !raw.includes(' ')) {
        const handle = '@' + raw.trim();
        return {
          url: `https://www.youtube.com/${handle}`,
          handle: handle
        };
      }

      return null;
    }

    async function fetchRaidChannelMetadata(targetUrl) {
      const strategies = [
        async (u) => {
          const res = await fetch(`https://r.jina.ai/${u}`);
          if (!res.ok) throw new Error('jina failed');
          return await res.text();
        },
        async (u) => {
          const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(u)}`);
          if (!res.ok) throw new Error('allorigins json failed');
          const data = await res.json();
          return data.contents || '';
        },
        async (u) => {
          const res = await fetch(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(u)}`);
          if (!res.ok) throw new Error('codetabs failed');
          return await res.text();
        },
        async (u) => {
          const res = await fetch(`https://corsproxy.io/?url=${encodeURIComponent(u)}`);
          if (!res.ok) throw new Error('corsproxy failed');
          return await res.text();
        }
      ];

      for (const fetchFn of strategies) {
        try {
          const body = await fetchFn(targetUrl);
          if (!body || body.length < 200) continue;

          let avatarUrl = null;
          const ogImgMatch = body.match(/<meta\s+(?:property|name)="og:image"\s+content="([^"]+)"/i) ||
                             body.match(/<meta\s+content="([^"]+)"\s+(?:property|name)="og:image"/i);

          if (ogImgMatch && ogImgMatch[1] && ogImgMatch[1].includes('yt3.')) {
            avatarUrl = ogImgMatch[1];
          } else {
            const yt3Match = body.match(/https:\/\/yt3\.(?:googleusercontent\.com|ggpht\.com)\/[a-zA-Z0-9_-]+=s\d+[^"'\s\)]*/);
            if (yt3Match) avatarUrl = yt3Match[0];
          }

          let extractedHandle = null;
          const canonicalMatch = body.match(/"canonicalBaseUrl"\s*:\s*"\/(@[^"]+)"/) ||
                                 body.match(/URL Source:\s*https:\/\/www\.youtube\.com\/(@[^\s]+)/i) ||
                                 body.match(/https:\/\/www\.youtube\.com\/(@[a-zA-Z0-9_.-]+)/);

          if (canonicalMatch && canonicalMatch[1]) {
            extractedHandle = decodeURIComponent(canonicalMatch[1]);
          }

          if (avatarUrl) {
            return { avatarUrl, extractedHandle };
          }
        } catch (e) {}
      }
      throw new Error('Tidak dapat mengambil data channel. Pastikan @handle atau link YouTube benar.');
    }

    async function raidImageUrlToDataURL(imgUrl) {
      const cleanUrl = imgUrl.replace(/\u0026/g, '&');
      const hdUrl = cleanUrl.replace(/=s\d+(-[a-zA-Z0-9-]+)?$/, '=s800-c-k-c0x00ffffff-no-rj');

      const imgCandidates = [
        `https://wsrv.nl/?url=${encodeURIComponent(hdUrl)}&w=400&h=400&fit=cover&output=png`,
        `https://corsproxy.io/?url=${encodeURIComponent(hdUrl)}`,
        hdUrl
      ];

      for (const candidate of imgCandidates) {
        try {
          const res = await fetch(candidate);
          if (!res.ok) continue;
          const blob = await res.blob();
          if (!blob.type.startsWith('image/')) continue;
          return await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        } catch (e) {}
      }
      throw new Error('Gagal mengunduh gambar profil HD.');
    }

    async function fetchRaidChannelData(force = false) {
      const urlInput = document.getElementById('raid-yt-url');
      const fetchBtn = document.getElementById('raid-fetch-btn');
      const nameInput = document.getElementById('raid-channel-name');

      const parsed = parseRaidChannelInput(urlInput.value);
      if (!parsed) {
        if (force) setRaidStatus('Masukkan link channel YouTube atau @handle terlebih dahulu.', 'err');
        return;
      }

      if (!force && parsed.url === raidLastFetchedQuery) return;
      raidLastFetchedQuery = parsed.url;

      if (parsed.handle) {
        nameInput.value = parsed.handle;
        updateRaidPreview();
      }

      fetchBtn.disabled = true;
      setRaidStatus('Mengambil foto profil HD & nama channel...', 'info');

      try {
        const { avatarUrl, extractedHandle } = await fetchRaidChannelMetadata(parsed.url);

        const finalHandle = extractedHandle || parsed.handle;
        if (finalHandle) {
          nameInput.value = finalHandle;
          updateRaidPreview();
        }

        const base64Avatar = await raidImageUrlToDataURL(avatarUrl);
        raidAvatarDataUrl = base64Avatar;
        document.getElementById('raidPreviewAvatar').src = base64Avatar;

        setRaidStatus(`Berhasil memuat profil HD untuk ${finalHandle || 'channel'}!`, 'ok');
        showToast('Profil YouTube Raid berhasil dimuat!');
      } catch (err) {
        raidLastFetchedQuery = '';
        setRaidStatus(err.message || 'Gagal mengambil data channel. Coba klik Ambil HD.', 'err');
      } finally {
        fetchBtn.disabled = false;
      }
    }

    function onRaidUrlInput() {
      clearTimeout(raidDebounceTimer);
      const urlInput = document.getElementById('raid-yt-url');
      const nameInput = document.getElementById('raid-channel-name');
      const parsed = parseRaidChannelInput(urlInput.value);
      if (parsed && parsed.handle) {
        nameInput.value = parsed.handle;
        updateRaidPreview();
      } else if (!urlInput.value.trim()) {
        nameInput.value = '';
        updateRaidPreview();
      }
      raidDebounceTimer = setTimeout(() => {
        if (parseRaidChannelInput(urlInput.value)) {
          fetchRaidChannelData(false);
        }
      }, 850);
    }

    async function renderRaidToCanvas(scale) {
      const cardW = 520;
      const padX = 16;
      const padTop = 16;
      const padBottom = 14;
      const avSize = 36;
      const avGap = 12;
      const kebabW = 24;
      const rightGap = 12;

      const textMaxW = cardW - padX * 2 - avSize - avGap - kebabW - rightGap;
      const fullText = getRaidFormattedMessage();
      const btnText = document.getElementById('raid-btn-text').value || '';

      const mCtx = document.createElement('canvas').getContext('2d');
      mCtx.font = '400 15px Roboto, Arial, sans-serif';
      const lines = fullText ? wrapTextLines(mCtx, fullText, textMaxW) : [''];
      const lineHeight = 20.7;
      const textBlockH = Math.max(avSize + 2, lines.length * lineHeight);

      const bottomGap = 12;
      const btnH = 34;
      const cardH = padTop + textBlockH + bottomGap + btnH + padBottom;

      const outCanvas = document.createElement('canvas');
      outCanvas.width = cardW * scale;
      outCanvas.height = cardH * scale;
      const ctx = outCanvas.getContext('2d');
      ctx.scale(scale, scale);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Card background (#0f0f0f with 14px radius)
      drawRoundRect(ctx, 0, 0, cardW, cardH, 14);
      ctx.fillStyle = '#0f0f0f';
      ctx.fill();

      // Avatar circle (36x36)
      const avX = padX;
      const avY = padTop + 2;
      const avImg = await loadImgPromise(raidAvatarDataUrl);
      ctx.save();
      ctx.beginPath();
      ctx.arc(avX + avSize / 2, avY + avSize / 2, avSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#272727';
      ctx.fillRect(avX, avY, avSize, avSize);
      if (avImg) {
        ctx.drawImage(avImg, avX, avY, avSize, avSize);
      }
      ctx.restore();

      // Raid message text
      const textX = avX + avSize + avGap;
      ctx.fillStyle = '#f1f1f1';
      ctx.font = '400 15px Roboto, Arial, sans-serif';
      ctx.textBaseline = 'top';
      lines.forEach((line, idx) => {
        ctx.fillText(line, textX, padTop + idx * lineHeight);
      });

      // Kebab menu icon (3 vertical dots on top right)
      const kebabCenterX = cardW - padX - 8;
      const kebabTopY = padTop + 4;
      ctx.fillStyle = '#f1f1f1';
      [0, 5, 10].forEach(dy => {
        ctx.beginPath();
        ctx.arc(kebabCenterX, kebabTopY + dy, 1.4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Bottom Pill Button ("Pelajari lebih lanjut")
      ctx.font = '500 13.5px Roboto, Arial, sans-serif';
      const btnTextW = ctx.measureText(btnText).width;
      const btnW = Math.max(64, btnTextW + 32);
      const btnX = cardW - padX - btnW;
      const btnY = padTop + textBlockH + bottomGap;

      drawRoundRect(ctx, btnX, btnY, btnW, btnH, 17);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#f1f1f1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btnText, btnX + btnW / 2, btnY + btnH / 2 + 0.5);
      ctx.textAlign = 'left';

      return outCanvas;
    }

registerGenerator({
  id: 'ytraid',
  label: 'YT RAID',
  sizeBadge: 'YT Raid Banner: 520px (HD 3x Export)',
  controls: ['ytraid-controls'],
  previewId: 'raid-capture-area',
  previewWidth: 532,
  scaleMarginBottom: 110,
  css: YTRAID_CSS,
  previewHtml: YTRAID_HTML,
  render: updateRaidPreview,
  exportCanvas: scale => renderRaidToCanvas(scale),
  fileName: () => document.getElementById('raid-channel-name').value || 'youtube'
});
