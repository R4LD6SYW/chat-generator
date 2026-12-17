/* =====================================================================
   generators/membership.js  -  Generator MEMBERSHIP MILESTONE
   Memakai kartu 376px dari card376.js (dimuat setelah superchat.js,
   jadi CSS/markup kartu tidak didaftarkan dua kali).
   ===================================================================== */
function renderMembershipPreview() {
  const c = card376Base();
  const months = parseInt(document.getElementById('input-months').value) || 1;
  const tierName = document.getElementById('input-tier-name').value || 'Member';

  c.header.style.backgroundColor = '#0a8043';
  c.header.style.color = '#ffffff';
  c.body.style.backgroundColor = '#0f9d58';
  c.body.style.color = '#ffffff';
  c.applyName('#0a8043', 0.9);

  c.primaryVal.textContent = `Member for ${months} ${months === 1 ? 'month' : 'months'}`;
  c.subtext.textContent = tierName;
  c.subtext.classList.remove('hidden');

  if (c.message.trim() === '') {
    c.body.classList.add('hidden');
  } else {
    c.body.classList.remove('hidden');
    c.body.innerHTML = formatMessageWithEmotesHtml(c.message);
  }
}

function exportMembership(scale) {
  const message = document.getElementById('input-message').value;
  const months = parseInt(document.getElementById('input-months').value) || 1;
  const tierName = document.getElementById('input-tier-name').value || 'Member';
  return exportCard376({
    headerH: 68,
    headerBg: '#0a8043',
    bodyBg: '#0f9d58',
    textColor: '#ffffff',
    authorAlpha: 0.9,
    primaryText: `Member for ${months} ${months === 1 ? 'month' : 'months'}`,
    subText: tierName,
    showBody: message.trim() !== ''
  }, scale);
}

registerGenerator({
  id: 'milestone',
  label: 'Membership',
  sizeBadge: 'Membership Milestone: 376px (HD 3x Export)',
  controls: ['chat-shared-controls', 'milestone-controls'],
  previewId: 'sc-card',
  previewWidth: 376,
  render: renderMembershipPreview,
  exportCanvas: exportMembership
});
