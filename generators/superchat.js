/* =====================================================================
   generators/superchat.js  -  Generator SUPER CHAT
   (mata uang, tier warna, preset nominal, render preview, export)
   ===================================================================== */
    const currencyConfig = {
      USD: { symbol: '$', rate: 1, decimals: 2, presets: [1, 2, 5, 10, 20, 50, 100, 500] },
      IDR: { symbol: 'Rp', rate: 10000, decimals: 0, presets: [10000, 20000, 50000, 100000, 200000, 500000, 1000000, 5000000] },
      JPY: { symbol: '¥', rate: 100, decimals: 0, presets: [100, 200, 500, 1000, 2000, 5000, 10000, 50000] },
      EUR: { symbol: '€', rate: 1, decimals: 2, presets: [1, 2, 5, 10, 20, 50, 100, 500] },
      GBP: { symbol: '£', rate: 1, decimals: 2, presets: [1, 2, 5, 10, 20, 50, 100, 500] },
      SGD: { symbol: 'S$', rate: 1.5, decimals: 2, presets: [2, 3, 8, 15, 30, 75, 150, 750] },
      AUD: { symbol: 'A$', rate: 1.5, decimals: 2, presets: [2, 3, 8, 15, 30, 75, 150, 750] },
      CAD: { symbol: 'CA$', rate: 1.4, decimals: 2, presets: [2, 3, 7, 14, 28, 70, 140, 700] }
    };

    const tierClasses = ['p-blue', 'p-cyan', 'p-teal', 'p-yellow', 'p-orange', 'p-magenta', 'p-red', 'p-red'];

    function onCurrencyChange() {
      const curr = document.getElementById('input-currency').value;
      const cfg = currencyConfig[curr];
      const presetContainer = document.getElementById('preset-buttons');
      presetContainer.innerHTML = '';

      cfg.presets.forEach((val, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn ' + tierClasses[idx];
        btn.textContent = formatMoney(val, curr);
        btn.onclick = () => setAmount(val);
        presetContainer.appendChild(btn);
      });

      document.getElementById('input-amount').value = cfg.presets[5];
      renderAll();
    }

    function formatMoney(amount, curr) {
      const cfg = currencyConfig[curr];
      if (curr === 'IDR') return 'Rp' + Math.round(amount).toLocaleString('id-ID');
      if (curr === 'JPY') return '¥' + Math.round(amount).toLocaleString('ja-JP');
      return cfg.symbol + amount.toLocaleString('en-US', {
        minimumFractionDigits: cfg.decimals,
        maximumFractionDigits: cfg.decimals
      });
    }

    function getTierColors(usdEquivalent) {
      if (usdEquivalent >= 100) {
        return { name: 'Red Tier ($100+)', header: '#d00000', body: '#e62117', text: '#ffffff', authorOpacity: 0.85, allowBody: true };
      } else if (usdEquivalent >= 50) {
        return { name: 'Magenta Tier ($50+)', header: '#c2185b', body: '#e91e63', text: '#ffffff', authorOpacity: 0.85, allowBody: true };
      } else if (usdEquivalent >= 20) {
        return { name: 'Orange Tier ($20+)', header: '#e65100', body: '#f57c00', text: '#ffffff', authorOpacity: 0.85, allowBody: true };
      } else if (usdEquivalent >= 10) {
        return { name: 'Yellow Tier ($10+)', header: '#ffb300', body: '#ffca28', text: '#000000', authorOpacity: 0.75, allowBody: true };
      } else if (usdEquivalent >= 5) {
        return { name: 'Teal Tier ($5+)', header: '#00bfa5', body: '#1de9b6', text: '#000000', authorOpacity: 0.75, allowBody: true };
      } else if (usdEquivalent >= 2) {
        return { name: 'Cyan Tier ($2+)', header: '#00b8d4', body: '#00e5ff', text: '#000000', authorOpacity: 0.75, allowBody: true };
      } else {
        return { name: 'Blue Tier ($1)', header: '#1565c0', body: '#1565c0', text: '#ffffff', authorOpacity: 0.85, allowBody: false };
      }
    }

    function setAmount(val) {
      document.getElementById('input-amount').value = val;
      renderAll();
    }

function renderSuperChatPreview() {
  const c = card376Base();
  c.subtext.classList.add('hidden');
  const curr = document.getElementById('input-currency').value;
  const amount = parseFloat(document.getElementById('input-amount').value) || 0;
  const usdEquiv = amount / currencyConfig[curr].rate;
  const tier = getTierColors(usdEquiv);

  document.getElementById('tier-label').textContent = tier.name;
  c.primaryVal.textContent = formatMoney(amount, curr);

  c.header.style.backgroundColor = tier.header;
  c.header.style.color = tier.text;
  c.body.style.backgroundColor = tier.body;
  c.body.style.color = tier.text;
  c.applyName(tier.header, tier.authorOpacity);

  if (!tier.allowBody || c.message.trim() === '') {
    c.body.classList.add('hidden');
  } else {
    c.body.classList.remove('hidden');
    c.body.innerHTML = formatMessageWithEmotesHtml(c.message);
  }
}

function exportSuperChat(scale) {
  const message = document.getElementById('input-message').value;
  const curr = document.getElementById('input-currency').value;
  const amount = parseFloat(document.getElementById('input-amount').value) || 0;
  const usdEquiv = amount / currencyConfig[curr].rate;
  const tier = getTierColors(usdEquiv);
  return exportCard376({
    headerH: 60,
    headerBg: tier.header,
    bodyBg: tier.body,
    textColor: tier.text,
    authorAlpha: tier.authorOpacity,
    primaryText: formatMoney(amount, curr),
    subText: '',
    showBody: tier.allowBody && message.trim() !== ''
  }, scale);
}

registerGenerator({
  id: 'superchat',
  label: 'Super Chat',
  sizeBadge: 'Locked Size: 376px (HD 3x Export)',
  controls: ['chat-shared-controls', 'money-controls'],
  previewId: 'sc-card',
  previewWidth: 376,
  css: CARD376_CSS,          // CSS & markup kartu dimiliki card376.js
  previewHtml: CARD376_HTML,
  render: renderSuperChatPreview,
  exportCanvas: exportSuperChat
});
