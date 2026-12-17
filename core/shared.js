/* =====================================================================
   core/shared.js  -  Helper yang dipakai BERSAMA oleh semua generator
   (avatar, grabber foto profil YouTube, emote, badge, canvas helper)
   ===================================================================== */
let currentAvatarDataUrl = '';

    function createDefaultAvatarPNG(c1, c2) {
      const c = document.createElement('canvas');
      c.width = 240;
      c.height = 240;
      const ctx = c.getContext('2d');

      ctx.save();
      ctx.beginPath();
      ctx.arc(120, 120, 120, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      const grad = ctx.createLinearGradient(0, 0, 240, 240);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 240, 240);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(120, 92, 40, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(120, 216, 72, Math.PI, 0, false);
      ctx.fill();

      ctx.restore();
      return c.toDataURL('image/png');
    }

    function cropImageToCirclePNG(imgElement) {
      const c = document.createElement('canvas');
      c.width = 240;
      c.height = 240;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.save();
      ctx.beginPath();
      ctx.arc(120, 120, 120, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      const sw = imgElement.naturalWidth || imgElement.width;
      const sh = imgElement.naturalHeight || imgElement.height;
      const side = Math.min(sw, sh);
      const sx = (sw - side) / 2;
      const sy = (sh - side) / 2;

      ctx.drawImage(imgElement, sx, sy, side, side, 0, 0, 240, 240);
      ctx.restore();
      return c.toDataURL('image/png');
    }

    /* YOUTUBE CHANNEL AVATAR GRABBER (MULTI-ENGINE PARALLEL + JSONP + UNAVATAR) */
    function isYouTubeVideoUrl(raw) {
      return /(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/)|youtu\.be\/)/i.test(raw || '');
    }

    async function resolveChannelFromVideoUrl(videoUrl) {
      const cleanUrl = /^https?:\/\//i.test(videoUrl) ? videoUrl : 'https://' + videoUrl;
      const oembedUrl = 'https://www.youtube.com/oembed?url=' + encodeURIComponent(cleanUrl) + '&format=json';
      const res = await fetchWithTimeout(oembedUrl, {}, 8000);
      if (!res.ok) throw new Error('Gagal membaca info video YouTube.');
      const data = await res.json();
      if (data && data.author_url) {
        return {
          channelUrl: normalizeYouTubeChannelUrl(data.author_url),
          authorName: data.author_name || ''
        };
      }
      throw new Error('Channel dari video tidak ditemukan.');
    }

    function normalizeYouTubeChannelUrl(raw) {
      let input = (raw || '').trim();
      if (!input) return null;

      if (!/^https?:\/\//i.test(input)) {
        if (input.startsWith('@')) {
          return 'https://www.youtube.com/' + input.split(/[/?#]/)[0];
        }
        if (/^(youtube\.com|www\.youtube\.com|m\.youtube\.com)/i.test(input)) {
          input = 'https://' + input;
        } else if (/^UC[a-zA-Z0-9_-]{20,}$/.test(input)) {
          return 'https://www.youtube.com/channel/' + input;
        } else {
          return 'https://www.youtube.com/@' + input.replace(/^@+/, '').split(/[/?#]/)[0];
        }
      }

      try {
        const u = new URL(input);
        const pathParts = u.pathname.split('/').filter(Boolean);
        if (pathParts.length > 0) {
          if (pathParts[0].startsWith('@')) {
            return 'https://www.youtube.com/' + pathParts[0];
          }
          if (['channel', 'c', 'user'].includes(pathParts[0]) && pathParts[1]) {
            return `https://www.youtube.com/${pathParts[0]}/${pathParts[1]}`;
          }
          return 'https://www.youtube.com/' + pathParts[0];
        }
      } catch (e) {
        return null;
      }
      return input;
    }

    function upgradeYtAvatarResolution(imgUrl) {
      if (!imgUrl) return '';
      let clean = imgUrl.replace(/\u0026/g, '&').replace(/\\//g, '/');
      if (clean.startsWith('//')) clean = 'https:' + clean;
      return clean
        .replace(/=s\d+(-[a-zA-Z0-9_-]+)?/g, '=s800-c-k-c0x00ffffff-no-rj')
        .replace(/\/s\d+(-[a-zA-Z0-9_-]+)?\//g, '/s800-c-k-c0x00ffffff-no-rj/');
    }

    function pickBestAvatarUrl(urls) {
      const unique = [...new Set((urls || []).map(u => u.replace(/\u0026/g, '&').replace(/\\//g, '/')))];
      if (unique.length === 0) return '';
      // Abaikan URL banner YouTube (=w1060, =w1707, =w2120, =w2560, atau -fcrop64)
      const nonBanner = unique.filter(u => !/(=w\d{3,4}|fcrop64)/i.test(u));
      // Prioritaskan URL foto profil persegi/bulat (=s48, =s88, =s176, =s800, -c-k-c0x00ffffff-no-rj)
      const squareAvatar = nonBanner.find(u => /(=s\d+|-c-k-c0x00ffffff-no-rj)/i.test(u));
      if (squareAvatar) return squareAvatar;
      if (nonBanner.length > 0) return nonBanner[0];
      return '';
    }

    function extractChannelInfoFromHtml(html) {
      let avatarUrl = '';
      let handle = '';
      let title = '';

      // 1. Cek langsung struktur JSON ytInitialData untuk avatar channel
      const jsonAvatarMatch = html.match(/"avatar"\s*:\s*\{\s*"thumbnails"\s*:\s*\[\s*\{\s*"url"\s*:\s*"(https:\/\/yt3\.[^"]+)"/i);
      if (jsonAvatarMatch && jsonAvatarMatch[1] && !/(=w\d{3,4}|fcrop64)/i.test(jsonAvatarMatch[1])) {
        avatarUrl = jsonAvatarMatch[1];
      }

      // 2. Cek meta og:image (pastikan bukan banner)
      if (!avatarUrl) {
        const ogImg = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
          || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
        if (ogImg && ogImg[1] && !/(=w\d{3,4}|fcrop64)/i.test(ogImg[1])) {
          avatarUrl = ogImg[1];
        }
      }

      // 3. Scan semua URL yt3 dan filter keluar banner
      if (!avatarUrl) {
        const ytImgs = html.match(/https:\/\/yt3\.(?:googleusercontent\.com|ggpht\.com)\/[a-zA-Z0-9_\-\/=]+/g) || [];
        avatarUrl = pickBestAvatarUrl(ytImgs);
      }

      const ogTitle = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i);
      if (ogTitle && ogTitle[1]) {
        const tmp = document.createElement('textarea');
        tmp.innerHTML = ogTitle[1];
        title = tmp.value.replace(/\s*-\s*YouTube$/i, '').trim();
      }

      const canonicalMatch = html.match(/https:\/\/www\.youtube\.com\/(@[a-zA-Z0-9_.-]+)/);
      if (canonicalMatch && canonicalMatch[1]) {
        handle = canonicalMatch[1];
      }

      return {
        avatarUrl: upgradeYtAvatarResolution(avatarUrl),
        handle,
        title
      };
    }

    function fetchWithTimeout(url, options = {}, ms = 9000) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), ms);
      return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(timer));
    }

    function fetchJsonp(url, ms = 10000) {
      return new Promise((resolve, reject) => {
        const cbName = '__yt_jsonp_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
        const script = document.createElement('script');
        let settled = false;

        const cleanup = () => {
          if (script.parentNode) script.parentNode.removeChild(script);
          try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
        };

        const timer = setTimeout(() => {
          if (!settled) {
            settled = true;
            cleanup();
            reject(new Error('JSONP timeout'));
          }
        }, ms);

        window[cbName] = (data) => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            cleanup();
            resolve(data);
          }
        };

        script.onerror = () => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            cleanup();
            reject(new Error('JSONP script error'));
          }
        };

        const sep = url.includes('?') ? '&' : '?';
        script.src = url + sep + 'callback=' + cbName;
        document.head.appendChild(script);
      });
    }

    function parseHandleOrId(channelUrl) {
      const handleMatch = channelUrl.match(/youtube\.com\/(@[a-zA-Z0-9_.-]+)/i);
      const idMatch = channelUrl.match(/youtube\.com\/channel\/(UC[a-zA-Z0-9_-]+)/i);
      const customMatch = channelUrl.match(/youtube\.com\/(?:c|user)\/([a-zA-Z0-9_.-]+)/i);
      return {
        handle: handleMatch ? handleMatch[1] : null,
        channelId: idMatch ? idMatch[1] : null,
        custom: customMatch ? customMatch[1] : null
      };
    }

    async function loadExternalImageAsCirclePNG(imgUrl) {
      const cleanNoProto = imgUrl.replace(/^https?:\/\//, '');
      const candidates = [
        'https://wsrv.nl/?url=' + encodeURIComponent(cleanNoProto) + '&w=480&h=480&fit=cover&output=png',
        'https://images.weserv.nl/?url=' + encodeURIComponent(cleanNoProto) + '&w=480&h=480&fit=cover&output=png',
        imgUrl,
        'https://api.allorigins.win/raw?url=' + encodeURIComponent(imgUrl)
      ];

      for (const src of candidates) {
        try {
          const circularDataUrl = await new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            const timer = setTimeout(() => reject(new Error('timeout')), 9000);
            img.onload = () => {
              clearTimeout(timer);
              try {
                if ((img.naturalWidth || img.width) < 16) {
                  reject(new Error('Invalid tiny image'));
                  return;
                }
                resolve(cropImageToCirclePNG(img));
              } catch (e) {
                reject(e);
              }
            };
            img.onerror = () => {
              clearTimeout(timer);
              reject(new Error('Image load error'));
            };
            img.src = src;
          });
          if (circularDataUrl) return circularDataUrl;
        } catch (e) {}
      }
      throw new Error('Gambar ditemukan tapi gagal diproses untuk export PNG.');
    }

    async function grabYouTubeAvatar() {
      const rawInput = document.getElementById('input-yt-url').value.trim();
      const btn = document.getElementById('btn-grab-avatar');
      const statusEl = document.getElementById('grab-status');

      if (!rawInput) {
        statusEl.className = 'grab-status err';
        statusEl.textContent = 'Masukkan link channel YouTube, link video, atau @handle terlebih dahulu.';
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Mengambil...';
      statusEl.className = 'grab-status';
      statusEl.textContent = 'Mencari foto profil HD...';

      try {
        let channelUrl = null;
        let preTitle = '';

        if (isYouTubeVideoUrl(rawInput)) {
          statusEl.textContent = 'Mendeteksi channel dari link video...';
          const resolved = await resolveChannelFromVideoUrl(rawInput);
          channelUrl = resolved.channelUrl;
          preTitle = resolved.authorName;
        } else {
          channelUrl = normalizeYouTubeChannelUrl(rawInput);
        }

        if (!channelUrl) {
          throw new Error('Format link YouTube tidak dikenali. Contoh: @wisnugraha atau https://youtube.com/@wisnugraha');
        }

        const parsed = parseHandleOrId(channelUrl);
        const urlWithConsent = channelUrl + (channelUrl.includes('?') ? '&' : '?') + 'ucbcb=1&hl=en';
        const tasks = [];

        // JALUR 1: Direct Avatar Resolver via unavatar.io + wsrv.nl (tanpa perlu scrape HTML!)
        const handleOrCustom = parsed.handle ? parsed.handle.replace(/^@/, '') : (parsed.custom || '');
        if (handleOrCustom) {
          tasks.push((async () => {
            const unavatarTarget = 'unavatar.io/youtube/' + encodeURIComponent(handleOrCustom) + '?fallback=false';
            const png = await loadExternalImageAsCirclePNG('https://' + unavatarTarget);
            return { circularPng: png, handle: parsed.handle || '', title: preTitle };
          })());
        }

        // JALUR 2: JSONP via <script> (menembus batasan CORS Origin: null pada file lokal / content://)
        tasks.push((async () => {
          const data = await fetchJsonp('https://api.allorigins.win/get?url=' + encodeURIComponent(urlWithConsent), 11000);
          if (!data || !data.contents) throw new Error('JSONP empty');
          const info = extractChannelInfoFromHtml(data.contents);
          if (!info.avatarUrl) throw new Error('Avatar not in JSONP HTML');
          const png = await loadExternalImageAsCirclePNG(info.avatarUrl);
          return { circularPng: png, handle: info.handle || parsed.handle || '', title: info.title || preTitle };
        })());

        // JALUR 3: Jina Reader (dengan filter anti-banner)
        tasks.push((async () => {
          const res = await fetchWithTimeout('https://r.jina.ai/' + channelUrl, { headers: { 'Accept': 'text/plain' } }, 10000);
          if (!res.ok) throw new Error('Jina failed');
          const txt = await res.text();
          const allMatches = txt.match(/https:\/\/yt3\.(?:googleusercontent\.com|ggpht\.com)\/[a-zA-Z0-9_\-\/=]+/g) || [];
          const bestAvatar = pickBestAvatarUrl(allMatches);
          if (!bestAvatar) throw new Error('No avatar in Jina');
          const titleMatch = txt.match(/^Title:\s*(.+)$/m);
          const png = await loadExternalImageAsCirclePNG(upgradeYtAvatarResolution(bestAvatar));
          return {
            circularPng: png,
            handle: parsed.handle || '',
            title: titleMatch ? titleMatch[1].replace(/\s*-\s*YouTube$/i, '').trim() : preTitle
          };
        })());

        // JALUR 4: Public Invidious & Piped API instances
        const idForApi = parsed.channelId || parsed.handle;
        if (idForApi) {
          const apiList = [
            'https://inv.nadeko.net/api/v1/channels/' + encodeURIComponent(idForApi),
            'https://invidious.nerdvpn.de/api/v1/channels/' + encodeURIComponent(idForApi),
            'https://yt.artemislena.eu/api/v1/channels/' + encodeURIComponent(idForApi),
            'https://pipedapi.kavin.rocks/channel/' + encodeURIComponent(idForApi),
            'https://api.piped.private.coffee/channel/' + encodeURIComponent(idForApi)
          ];
          apiList.forEach(ep => {
            tasks.push((async () => {
              const res = await fetchWithTimeout(ep, {}, 9000);
              if (!res.ok) throw new Error('API failed');
              const data = await res.json();
              let rawThumb = '';
              let title = preTitle;
              if (data && Array.isArray(data.authorThumbnails) && data.authorThumbnails.length > 0) {
                const sorted = [...data.authorThumbnails].sort((a, b) => (b.width || 0) - (a.width || 0));
                rawThumb = sorted[0].url;
                title = data.author || title;
              } else if (data && data.avatarUrl) {
                rawThumb = data.avatarUrl;
                title = data.name || title;
              }
              if (!rawThumb) throw new Error('No thumb in API');
              const png = await loadExternalImageAsCirclePNG(upgradeYtAvatarResolution(rawThumb));
              return { circularPng: png, handle: parsed.handle || '', title };
            })());
          });
        }

        // JALUR 5: CORS Proxy HTML (allorigins / corsproxy / codetabs)
        const proxyUrls = [
          async () => {
            const r = await fetchWithTimeout('https://api.allorigins.win/get?url=' + encodeURIComponent(urlWithConsent), {}, 10000);
            if (!r.ok) throw new Error('allorigins failed');
            const j = await r.json();
            return j.contents || '';
          },
          async () => {
            const r = await fetchWithTimeout('https://corsproxy.io/?url=' + encodeURIComponent(urlWithConsent), {}, 10000);
            if (!r.ok) throw new Error('corsproxy failed');
            return await r.text();
          },
          async () => {
            const r = await fetchWithTimeout('https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(urlWithConsent), {}, 10000);
            if (!r.ok) throw new Error('codetabs failed');
            return await r.text();
          }
        ];

        proxyUrls.forEach(fn => {
          tasks.push((async () => {
            const html = await fn();
            const info = extractChannelInfoFromHtml(html);
            if (!info.avatarUrl) throw new Error('No avatar in proxy HTML');
            const png = await loadExternalImageAsCirclePNG(info.avatarUrl);
            return { circularPng: png, handle: info.handle || parsed.handle || '', title: info.title || preTitle };
          })());
        });

        // Jalankan semua jalur paralel — ambil yang paling cepat berhasil!
        const result = await Promise.any(tasks);

        document.querySelectorAll('.av-swatch').forEach(s => s.classList.remove('active'));
        document.getElementById('input-avatar').value = '';
        setLockedAvatar(result.circularPng);

        const nameInput = document.getElementById('input-name');
        if (result.handle) {
          nameInput.value = result.handle;
          onLiveInput();
        } else if (result.title) {
          nameInput.value = result.title;
          onLiveInput();
        }

        statusEl.className = 'grab-status ok';
        statusEl.textContent = 'Berhasil mengambil foto profil HD' + (result.title ? ' (' + result.title + ')' : (result.handle ? ' (' + result.handle + ')' : '')) + '!';
        showToast('Foto profil YouTube berhasil diambil!');
      } catch (err) {
        statusEl.className = 'grab-status err';
        const safeUrl = normalizeYouTubeChannelUrl(rawInput);
        if (safeUrl) {
          statusEl.innerHTML = 'Koneksi/proxy dibatasi oleh browser pada file lokal (<code>content://</code>). <a href="' + safeUrl + '" target="_blank" rel="noopener" style="color:#3ea6ff;text-decoration:underline;">Buka channel di tab baru</a> untuk simpan fotonya, lalu pilih lewat <b>Custom Avatar Upload</b> di bawah.';
        } else {
          statusEl.textContent = (err && err.message) ? err.message : 'Gagal mengambil foto profil. Silakan upload manual di bawah.';
        }
      } finally {
        btn.disabled = false;
        btn.textContent = 'Ambil Foto';
      }
    }

    const avatarThemes = [
      ['#f48fb1', '#ce93d8'],
      ['#5e35b1', '#3949ab'],
      ['#00897b', '#00acc1'],
      ['#e53935', '#fb8c00'],
      ['#43a047', '#00897b'],
      ['#37474f', '#546e7a']
    ];

    const YT_EMOTE_IMG_CACHE = {};

    function initEmotePicker() {
      const grid = document.getElementById('yt-emote-grid');
      if (!grid) return;
      grid.innerHTML = '';
      YT_EMOTES.forEach((src, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'emote-btn';
        btn.title = ':yt' + (idx + 1) + ':';
        const img = document.createElement('img');
        img.src = src;
        img.alt = ':yt' + (idx + 1) + ':';
        img.loading = 'lazy';
        btn.appendChild(img);
        btn.onclick = () => insertEmoteToken(':yt' + (idx + 1) + ':');
        grid.appendChild(btn);

        const cacheImg = new Image();
        cacheImg.src = src;
        YT_EMOTE_IMG_CACHE[idx + 1] = cacheImg;
      });
    }

    function insertEmoteToken(token) {
      const ta = document.getElementById('input-message');
      if (!ta) return;
      const start = ta.selectionStart ?? ta.value.length;
      const end = ta.selectionEnd ?? ta.value.length;
      const before = ta.value.substring(0, start);
      const after = ta.value.substring(end);
      // Tambah 1 spasi hanya jika sebelumnya adalah huruf/teks biasa (bukan spasi & bukan emot lain)
      const needsLeadSpace = before.length > 0 && !/\s$/.test(before) && !new RegExp(':(?:' + EMOTE_KIND_SRC + ')\\d+:$').test(before);
      const insertStr = (needsLeadSpace ? ' ' : '') + token;
      if (before.length + insertStr.length + after.length > 350) {
        showToast('Maksimal 350 karakter!');
        return;
      }
      ta.value = before + insertStr + after;
      const newPos = before.length + insertStr.length;
      ta.focus();
      ta.setSelectionRange(newPos, newPos);
      onLiveInput();
    }

    function formatMessageWithEmotesHtml(rawStr) {
      const collapsed = collapseEmoteSpaces(rawStr);
      const escaped = escapeHtml(collapsed);
      return escaped.replace(emoteTokenRegex('g'), (match, kind, numStr) => {
        const n = parseInt(numStr, 10);
        if (kind === 'yt') {
          const idx = n - 1;
          if (idx >= 0 && idx < YT_EMOTES.length) {
            return `<img class="yt-inline-emote" src="${YT_EMOTES[idx]}" alt="${match}" />`;
          }
          return match;
        }
        const url = memberEmoteUrl(kind, n, 96);
        return url ? memberImgHtml(url, 'yt-inline-emote', match) : match;
      });
    }

    function setLockedAvatar(pngDataUrl) {
      currentAvatarDataUrl = pngDataUrl;
      document.getElementById('sc-avatar').src = pngDataUrl;
      const gen = GENERATORS[currentMode];
      if (gen && gen.onInput) gen.onInput();
      renderAll();
    }

    function handleAvatarUpload(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
          document.querySelectorAll('.av-swatch').forEach(s => s.classList.remove('active'));
          const circularPng = cropImageToCirclePNG(img);
          setLockedAvatar(circularPng);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    function getBadgeSVG(type) {
      const svgs = {
        new: `<svg viewBox="0 0 16 16" width="15" height="15"><polygon points="8,1 10.2,5.5 15,6.2 11.5,9.6 12.3,14.5 8,12.2 3.7,14.5 4.5,9.6 1,6.2 5.8,5.5" fill="#2ba640"/></svg>`,
        '1m': `<svg viewBox="0 0 16 16" width="15" height="15"><circle cx="8" cy="8" r="7" fill="#00bfa5"/><polygon points="8,3 9.5,6.2 13,6.7 10.5,9.1 11.1,12.6 8,11 4.9,12.6 5.5,9.1 3,6.7 6.5,6.2" fill="#fff"/></svg>`,
        '6m': `<svg viewBox="0 0 16 16" width="15" height="15"><circle cx="8" cy="8" r="7" fill="#ffb300"/><polygon points="8,3 9.5,6.2 13,6.7 10.5,9.1 11.1,12.6 8,11 4.9,12.6 5.5,9.1 3,6.7 6.5,6.2" fill="#fff"/></svg>`,
        '1y': `<svg viewBox="0 0 16 16" width="15" height="15"><circle cx="8" cy="8" r="7" fill="#e65100"/><polygon points="8,3 9.5,6.2 13,6.7 10.5,9.1 11.1,12.6 8,11 4.9,12.6 5.5,9.1 3,6.7 6.5,6.2" fill="#fff"/></svg>`,
        '2y': `<svg viewBox="0 0 16 16" width="15" height="15"><circle cx="8" cy="8" r="7" fill="#d50000"/><polygon points="8,3 9.5,6.2 13,6.7 10.5,9.1 11.1,12.6 8,11 4.9,12.6 5.5,9.1 3,6.7 6.5,6.2" fill="#fff"/></svg>`,
        mod: `<svg viewBox="0 0 16 16" width="15" height="15"><path fill="#5e84f1" d="M14.7 11.3l-4.6-4.6c.4-1.2.1-2.6-.9-3.6-1.1-1.1-2.7-1.3-4-.6l2.3 2.3-1.7 1.7-2.3-2.3c-.7 1.3-.5 2.9.6 4 1 1 2.4 1.3 3.6.9l4.6 4.6c.4.4 1 .4 1.4 0l1-1c.4-.4.4-1 0-1.4z"/></svg>`,
        verified: `<svg viewBox="0 0 16 16" width="15" height="15"><circle cx="8" cy="8" r="7" fill="currentColor" opacity="0.85"/><path d="M6.5 11.2L3.8 8.5l1.1-1.1 1.6 1.6 4.6-4.6 1.1 1.1z" fill="#111"/></svg>`
      };
      return svgs[type] || '';
    }

    function escapeHtml(str) {
      return (str || '').replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2500);
    }

/* ---------- Canvas helpers (rich text, badge, rounded rect, loader) ---------- */
    function tokenizeRichText(text) {
      text = collapseEmoteSpaces(text);
      const tokens = [];
      const pushText = chunk => {
        for (const p of chunk.split(/( +)/)) {
          if (p !== '') tokens.push({ type: 'text', value: p });
        }
      };
      const regex = emoteTokenRegex('g');
      let lastIndex = 0;
      let match;
      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) pushText(text.slice(lastIndex, match.index));
        const kind = match[1];
        const num = parseInt(match[2], 10);
        const url = kind === 'yt' ? '' : memberEmoteUrl(kind, num, 96);
        const valid = kind === 'yt' ? (num >= 1 && num <= YT_EMOTES.length) : !!url;
        if (valid) {
          tokens.push({ type: 'emote', kind, index: num, url, raw: match[0] });
        } else {
          tokens.push({ type: 'text', value: match[0] });
        }
        lastIndex = regex.lastIndex;
      }
      if (lastIndex < text.length) pushText(text.slice(lastIndex));
      return tokens;
    }

    function wrapRichLines(ctx, text, maxWidth, emoteSize) {
      const paragraphs = (text || '').split('\n');
      const lines = [];
      paragraphs.forEach(p => {
        if (p === '') {
          lines.push([]);
          return;
        }
        const tokens = tokenizeRichText(p);
        let currentLine = [];
        let currentW = 0;

        for (let i = 0; i < tokens.length; i++) {
          const tok = tokens[i];
          const tokW = tok.type === 'emote'
            ? (emoteSize + 2)
            : ctx.measureText(tok.value).width;

          if (currentLine.length === 0 && tok.type === 'text' && /^ +$/.test(tok.value)) {
            continue;
          }

          if (currentW + tokW <= maxWidth) {
            currentLine.push(tok);
            currentW += tokW;
          } else {
            if (currentLine.length > 0) {
              lines.push(currentLine);
              currentLine = [];
              currentW = 0;
              if (tok.type === 'text' && /^ +$/.test(tok.value)) continue;
            }
            if (tok.type === 'text' && tokW > maxWidth) {
              let chunk = '';
              for (const ch of tok.value) {
                if (ctx.measureText(chunk + ch).width <= maxWidth) {
                  chunk += ch;
                } else {
                  lines.push([{ type: 'text', value: chunk }]);
                  chunk = ch;
                }
              }
              if (chunk) {
                currentLine.push({ type: 'text', value: chunk });
                currentW = ctx.measureText(chunk).width;
              }
            } else {
              currentLine.push(tok);
              currentW = tokW;
            }
          }
        }
        if (currentLine.length > 0) lines.push(currentLine);
      });
      return lines;
    }

    function drawRichLine(ctx, lineTokens, startX, startY, lineHeight, emoteSize) {
      let cx = startX;
      const emoteOffsetY = Math.max(0, (lineHeight - emoteSize) / 2 - 1);
      for (const tok of lineTokens) {
        if (tok.type === 'text') {
          ctx.fillText(tok.value, cx, startY);
          cx += ctx.measureText(tok.value).width;
        } else if (tok.type === 'emote') {
          const img = tok.kind === 'yt' ? YT_EMOTE_IMG_CACHE[tok.index] : MEMBER_IMG_CACHE[tok.url];
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, cx + 1, startY + emoteOffsetY, emoteSize, emoteSize);
          }
          cx += emoteSize + 2;
        }
      }
    }

    function wrapTextLines(ctx, text, maxWidth) {
      const paragraphs = (text || '').split('\n');
      const lines = [];
      paragraphs.forEach(p => {
        if (p === '') {
          lines.push('');
          return;
        }
        const words = p.split(' ');
        let currentLine = '';
        for (let i = 0; i < words.length; i++) {
          const word = words[i];
          const testLine = currentLine ? currentLine + ' ' + word : word;
          if (ctx.measureText(testLine).width <= maxWidth) {
            currentLine = testLine;
          } else {
            if (currentLine) lines.push(currentLine);
            if (ctx.measureText(word).width > maxWidth) {
              let chunk = '';
              for (const ch of word) {
                if (ctx.measureText(chunk + ch).width <= maxWidth) {
                  chunk += ch;
                } else {
                  lines.push(chunk);
                  chunk = ch;
                }
              }
              currentLine = chunk;
            } else {
              currentLine = word;
            }
          }
        }
        if (currentLine) lines.push(currentLine);
      });
      return lines;
    }

    function drawRoundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function drawBadgeOnCanvas(ctx, type, x, y, color) {
      if (!type || type === 'none' || type === 'owner' || TIER_BADGES.includes(type)) return 0;
      ctx.save();
      ctx.translate(x, y);
      if (type === 'mod') {
        ctx.fillStyle = '#5e84f1';
        ctx.beginPath();
        ctx.arc(7.5, 7.5, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(6, 3.5, 3, 8);
      } else if (type === 'verified') {
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(7.5, 7.5, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = color === '#ffffff' ? '#111111' : '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(4.5, 7.8);
        ctx.lineTo(6.7, 10);
        ctx.lineTo(10.8, 5.2);
        ctx.stroke();
      } else {
        const badgeColors = { new: '#2ba640', '1m': '#00bfa5', '6m': '#ffb300', '1y': '#e65100', '2y': '#d50000' };
        ctx.fillStyle = badgeColors[type] || '#2ba640';
        ctx.beginPath();
        ctx.arc(7.5, 7.5, 6.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(7.5, 7.5, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return 20;
    }

    function loadImgPromise(src) {
      return new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }
