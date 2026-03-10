/* ================================================================
   WISHLIST QUÀ TẶNG CẶP ĐÔI — script.js
   Toàn bộ logic: state, render, actions, animations
================================================================ */

/* ================================================================
   STATE — trạng thái ứng dụng
================================================================ */
let currentOwner    = 'em'; // 'em' | 'anh'
let currentPriority = 5;    // mặc định PHẢI CÓ
let currentImgData  = null; // base64 ảnh preview

// Cấu trúc: wishlist[owner] = { pending: [...], purchased: [...] }
let wishlist = JSON.parse(localStorage.getItem('wishlist_v2') || 'null') || {
  em:  { pending: [], purchased: [] },
  anh: { pending: [], purchased: [] }
};

/* ================================================================
   CONFIG — nhãn & màu độ ưu tiên
================================================================ */
const PRIORITY = {
  1: { label: '🌸 Ước thôi',  cls: 'p-1' },
  2: { label: '💙 Thích nha', cls: 'p-2' },
  3: { label: '💛 Muốn lắm',  cls: 'p-3' },
  4: { label: '🧡 Cần rồi',   cls: 'p-4' },
  5: { label: '❤️‍🔥 PHẢI CÓ', cls: 'p-5' },
};

const CAT_EMOJI = {
  'Quà đôi & lãng mạn': '💑',
  'Thời trang':          '👗',
  'Công nghệ':           '📱',
  'Đồ ăn':              '🍜',
  'Du lịch':            '✈️',
  'Khác':               '✨'
};

/* ================================================================
   SAVE — lưu localStorage và re-render
================================================================ */
function save() {
  localStorage.setItem('wishlist_v2', JSON.stringify(wishlist));
  updateStats();
  renderList();
  renderBought();
}

/* ================================================================
   SWITCH OWNER — chuyển giữa "em" và "anh"
================================================================ */
function switchOwner(owner, btn) {
  currentOwner = owner;

  // Cập nhật tab active
  document.querySelectorAll('.owner-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Cập nhật tiêu đề các section
  const isEm = owner === 'em';
  document.getElementById('listTitle').textContent   = isEm ? '💖 Danh sách ước của em'  : '🎁 Danh sách ước của anh';
  document.getElementById('boughtTitle').textContent = isEm ? '✅ Quà đã mua cho em'      : '✅ Quà đã mua cho anh';
  document.querySelector('#tab-add-btn').textContent = isEm ? '✨ Thêm món quà yêu thích' : '✨ Thêm quà anh muốn';

  updateStats();
  renderList();
  renderBought();
}

/* ================================================================
   SWITCH MAIN TAB — chuyển tab Thêm / Danh sách / Đã mua
================================================================ */
function switchMainTab(tab) {
  ['add', 'list', 'bought'].forEach(t => {
    document.getElementById('panel-' + t).classList.toggle('active', t === tab);
    document.getElementById('tab-' + t + '-btn').classList.toggle('active', t === tab);
  });
}

/* ================================================================
   SELECT PRIORITY — chọn độ ưu tiên
================================================================ */
function selectPriority(p, btn) {
  currentPriority = p;
  document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

/* ================================================================
   IMAGE UPLOAD — xử lý upload ảnh + preview
================================================================ */
function handleImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    currentImgData = ev.target.result;
    const preview = document.getElementById('imgPreview');
    preview.src = currentImgData;
    preview.style.display = 'block';
    document.getElementById('uploadPlaceholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

/* ---- Drag & Drop ---- */
function initDropZone() {
  const dropZone = document.getElementById('dropZone');

  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
  });

  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageUpload({ target: { files: [file] } });
    }
  });
}

/* ================================================================
   ADD GIFT — thêm quà vào danh sách
================================================================ */
function addGift(e) {
  // Ripple animation trên nút submit
  const btn  = e.currentTarget;
  const rect = btn.getBoundingClientRect();
  const rpl  = document.createElement('span');
  rpl.className = 'ripple';
  const size = Math.max(rect.width, rect.height);
  rpl.style.cssText = `
    width:${size}px; height:${size}px;
    left:${e.clientX - rect.left - size / 2}px;
    top:${e.clientY - rect.top - size / 2}px
  `;
  btn.appendChild(rpl);
  setTimeout(() => rpl.remove(), 700);

  // Validate tên quà
  const name = document.getElementById('giftName').value.trim();
  if (!name) {
    const input = document.getElementById('giftName');
    input.focus();
    input.style.borderColor = 'var(--pink)';
    setTimeout(() => (input.style.borderColor = ''), 1500);
    return;
  }

  // Tạo object quà mới
  const gift = {
    id:       Date.now(),
    name,
    cat:      document.getElementById('giftCat').value,
    price:    document.getElementById('giftPrice').value,
    priority: currentPriority,
    img:      currentImgData,
    link:     document.getElementById('giftLink').value.trim(),
    note:     document.getElementById('giftNote').value.trim(),
  };

  // Thêm vào đầu danh sách
  wishlist[currentOwner].pending.unshift(gift);
  save();

  // Reset form
  document.getElementById('giftName').value  = '';
  document.getElementById('giftPrice').value = '';
  document.getElementById('giftLink').value  = '';
  document.getElementById('giftNote').value  = '';
  currentImgData = null;
  document.getElementById('imgPreview').style.display      = 'none';
  document.getElementById('uploadPlaceholder').style.display = '';

  // Hiệu ứng & chuyển tab
  showNotification('💝 Đã thêm điều ước mới!', 'Điều ước của bạn đã được lưu 🌸');
  spawnHearts(e.clientX, e.clientY);
  switchMainTab('list');
}

/* ================================================================
   RENDER LIST — render danh sách đang chờ mua
================================================================ */
function renderList() {
  const grid  = document.getElementById('giftsGrid');
  const items = wishlist[currentOwner].pending;
  document.getElementById('listBadge').textContent = items.length;

  if (!items.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">🎁</div>
        <p>Chưa có điều ước nào... hãy thêm nhé! ✨</p>
      </div>`;
    return;
  }

  grid.innerHTML = items.map(g => cardHTML(g, false)).join('');
}

/* ================================================================
   RENDER BOUGHT — render danh sách đã mua
================================================================ */
function renderBought() {
  const grid  = document.getElementById('boughtGrid');
  const items = wishlist[currentOwner].purchased;
  document.getElementById('boughtBadge').textContent    = items.length;
  document.getElementById('purchasedCount').textContent =
    wishlist.em.purchased.length + wishlist.anh.purchased.length;

  if (!items.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">🛒</div>
        <p>Chưa có quà nào được mua... 💕</p>
      </div>`;
    return;
  }

  grid.innerHTML = items.map(g => cardHTML(g, true)).join('');
}

/* ================================================================
   CARD HTML — tạo HTML cho 1 gift card
================================================================ */
function cardHTML(g, isPurchased) {
  const pr       = PRIORITY[g.priority] || PRIORITY[5];
  const catEmoji = CAT_EMOJI[g.cat] || '✨';
  const priceStr = g.price ? Number(g.price).toLocaleString('vi-VN') + '₫' : '';

  const imgContent = g.img
    ? `<img src="${g.img}" alt="${g.name}" loading="lazy">`
    : `<div class="gift-img-placeholder">🎁</div>`;

  const purchasedBadge = isPurchased
    ? `<div class="purchased-badge">❤️ Đã được mua</div>`
    : '';

  const buyBtn = !isPurchased
    ? `<button class="btn-action btn-buy" onclick="markBought(${g.id})">🛒 Đã mua</button>`
    : '';

  const linkBtn = g.link
    ? `<button class="btn-action btn-link" onclick="openLink('${g.link.replace(/'/g, "\\'")}')">🔗 Link</button>`
    : '';

  const deleteBtn =
    `<button class="btn-action btn-delete" onclick="deleteGift(${g.id}, ${isPurchased})">🗑 Xoá</button>`;

  return `
  <div class="gift-card${isPurchased ? ' purchased' : ''}" id="card-${g.id}">
    <div class="gift-img-wrap">
      ${imgContent}
      <div class="priority-badge ${pr.cls}">${pr.label}</div>
      ${purchasedBadge}
    </div>
    <div class="gift-body">
      <div class="gift-name">${escHtml(g.name)}</div>
      <div class="gift-meta">
        ${priceStr ? `<span class="gift-price">${priceStr}</span>` : ''}
        <span class="gift-cat">${catEmoji} ${escHtml(g.cat)}</span>
      </div>
      ${g.note ? `<div class="gift-note">${escHtml(g.note)}</div>` : ''}
      <div class="gift-actions">
        ${buyBtn}${linkBtn}${deleteBtn}
      </div>
    </div>
  </div>`;
}

/* ================================================================
   MARK BOUGHT — đánh dấu quà đã được mua
================================================================ */
function markBought(id) {
  const idx = wishlist[currentOwner].pending.findIndex(g => g.id === id);
  if (idx === -1) return;

  // Chuyển sang purchased
  const [gift] = wishlist[currentOwner].pending.splice(idx, 1);
  wishlist[currentOwner].purchased.unshift(gift);
  save();

  spawnHearts(window.innerWidth / 2, window.innerHeight / 2);
  showNotification('🛒 Đã đánh dấu mua!', 'Quà đã được lưu vào danh sách đã mua 💕');
}

/* ================================================================
   DELETE GIFT — xoá quà
================================================================ */
function deleteGift(id, isPurchased) {
  if (!confirm('Xoá quà này?')) return;
  const list = isPurchased ? 'purchased' : 'pending';
  wishlist[currentOwner][list] = wishlist[currentOwner][list].filter(g => g.id !== id);
  save();
}

/* ================================================================
   OPEN LINK — mở link sản phẩm
================================================================ */
function openLink(url) {
  window.open(url, '_blank', 'noopener');
}

/* ================================================================
   UPDATE STATS — cập nhật số liệu trên header
================================================================ */
function updateStats() {
  const total =
    wishlist.em.pending.length + wishlist.em.purchased.length +
    wishlist.anh.pending.length + wishlist.anh.purchased.length;
  document.getElementById('totalCount').textContent     = total;
  document.getElementById('purchasedCount').textContent =
    wishlist.em.purchased.length + wishlist.anh.purchased.length;
}

/* ================================================================
   NOTIFICATION POPUP — hiển thị thông báo
================================================================ */
let notifTimer = null;

function showNotification(
  title = '💝 Đã thêm điều ước mới!',
  body  = 'Điều ước của bạn đã được lưu 🌸'
) {
  const el = document.getElementById('notification');
  el.querySelector('strong').textContent = title;

  // Cập nhật body text (text node thứ 2 trong .notif-text)
  const textEl = el.querySelector('.notif-text');
  const textNodes = Array.from(textEl.childNodes).filter(n => n.nodeType === 3);
  if (textNodes.length) textNodes[0].textContent = ' ' + body;

  el.classList.add('show');
  clearTimeout(notifTimer);
  notifTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

/* ================================================================
   FLOATING HEARTS — hiệu ứng tim bay
================================================================ */
function spawnHearts(x, y) {
  const emojis = ['❤️', '💖', '💗', '💕', '💝', '💞', '🌸'];

  for (let i = 0; i < 8; i++) {
    setTimeout(() => {
      const el  = document.createElement('span');
      el.className = 'floating-heart';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];

      const offsetX = (Math.random() - 0.5) * 120;
      const size    = 14 + Math.random() * 14;
      el.style.cssText = `left:${x + offsetX}px; top:${y}px; font-size:${size}px`;

      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2200);
    }, i * 80);
  }
}

/* ================================================================
   UTILITY
================================================================ */
function escHtml(s) {
  return String(s)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;');
}

/* ================================================================
   INIT — khởi tạo khi DOM sẵn sàng
================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initDropZone();
  updateStats();
  renderList();
  renderBought();
});
