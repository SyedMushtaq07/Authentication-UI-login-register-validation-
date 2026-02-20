/* ══ ShopArc — script.js ══ */

/* ─── PRODUCTS DATA ─── */
const PRODUCTS = [
  { id:1,  name:'Wireless Headphones', cat:'Electronics', price:89.99,  rating:4.6, reviews:1240, emoji:'🎧' },
  { id:2,  name:'Running Sneakers',    cat:'Footwear',    price:119.00, rating:4.4, reviews:876,  emoji:'👟' },
  { id:3,  name:'Leather Wallet',      cat:'Accessories', price:39.99,  rating:4.7, reviews:532,  emoji:'👛' },
  { id:4,  name:'Smart Watch',         cat:'Electronics', price:249.99, rating:4.8, reviews:2100, emoji:'⌚' },
  { id:5,  name:'Yoga Mat',            cat:'Sports',      price:34.99,  rating:4.3, reviews:410,  emoji:'🧘' },
  { id:6,  name:'Sunglasses',          cat:'Accessories', price:59.99,  rating:4.5, reviews:703,  emoji:'🕶️' },
  { id:7,  name:'Bluetooth Speaker',   cat:'Electronics', price:74.99,  rating:4.2, reviews:920,  emoji:'🔊' },
  { id:8,  name:'Canvas Backpack',     cat:'Bags',        price:64.99,  rating:4.6, reviews:318,  emoji:'🎒' },
  { id:9,  name:'Mechanical Keyboard', cat:'Electronics', price:139.99, rating:4.9, reviews:1580, emoji:'⌨️' },
  { id:10, name:'Hiking Boots',        cat:'Footwear',    price:159.00, rating:4.5, reviews:670,  emoji:'🥾' },
  { id:11, name:'Scented Candle Set',  cat:'Home',        price:29.99,  rating:4.4, reviews:294,  emoji:'🕯️' },
  { id:12, name:'Protein Shaker',      cat:'Sports',      price:19.99,  rating:4.1, reviews:187,  emoji:'🥤' },
  { id:13, name:'Desk Lamp',           cat:'Home',        price:44.99,  rating:4.3, reviews:445,  emoji:'🪔' },
  { id:14, name:'Tote Bag',            cat:'Bags',        price:24.99,  rating:4.2, reviews:221,  emoji:'👜' },
  { id:15, name:'Noise-Cancel Buds',   cat:'Electronics', price:199.99, rating:4.7, reviews:3200, emoji:'🎵' },
  { id:16, name:'Resistance Bands',    cat:'Sports',      price:15.99,  rating:4.0, reviews:899,  emoji:'💪' },
];

const CATS = [...new Set(PRODUCTS.map(p => p.cat))].sort();

/* ─── STATE ─── */
let user        = null;
let cart        = [];
let filters     = { cats: [], maxPrice: 500, minStars: 0, sort: 'default', search: '' };

/* ─── LOCAL STORAGE ─── */
const LS = {
  getUser:  ()    => JSON.parse(localStorage.getItem('shopUser') || 'null'),
  setUser:  (u)   => localStorage.setItem('shopUser', JSON.stringify(u)),
  clearUser:()    => localStorage.removeItem('shopUser'),
  getCart:  ()    => JSON.parse(localStorage.getItem('shopCart') || '[]'),
  setCart:  (c)   => localStorage.setItem('shopCart', JSON.stringify(c)),
};

/* ═══════════════════════════════
   AUTH
═══════════════════════════════ */
const authScreen = document.getElementById('authScreen');
const shopScreen = document.getElementById('shopScreen');

function showShop(u) {
  user = u;
  authScreen.classList.add('hidden');
  shopScreen.classList.remove('hidden');
  document.getElementById('navUser').textContent = `Hi, ${u.firstName} 👋`;
  initShop();
}

function showAuth() {
  user = null;
  LS.clearUser();
  shopScreen.classList.add('hidden');
  authScreen.classList.remove('hidden');
}

/* Tab switching */
document.querySelectorAll('.auth-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    document.getElementById(tab.dataset.tab + 'Form').classList.add('active');
    clearAuthErrors();
  });
});

/* Password toggle */
document.querySelectorAll('.pw-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const inp = document.getElementById(btn.dataset.target);
    inp.type = inp.type === 'password' ? 'text' : 'password';
    btn.textContent = inp.type === 'password' ? '👁' : '🙈';
  });
});

/* Password strength */
document.getElementById('regPw').addEventListener('input', function() {
  const val = this.value;
  let score = 0;
  if (val.length >= 6)                score++;
  if (val.length >= 10)               score++;
  if (/[A-Z]/.test(val))             score++;
  if (/[0-9]/.test(val))             score++;
  if (/[^A-Za-z0-9]/.test(val))      score++;

  const pct   = (score / 5) * 100;
  const colors = ['', '#ef4444','#f59e0b','#eab308','#10b981','#10b981'];
  const labels = ['', 'Weak','Fair','Good','Strong','Very Strong'];

  const fill  = document.getElementById('strengthFill');
  const label = document.getElementById('strengthLabel');
  fill.style.width      = val ? pct + '%' : '0%';
  fill.style.background = colors[score] || '';
  label.textContent     = val ? labels[score] : '';
  label.style.color     = colors[score] || '';
});

/* Validation helpers */
function setErr(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}
function clearAuthErrors() {
  ['loginEmailErr','loginPwErr','loginFormErr',
   'regFirstErr','regLastErr','regEmailErr','regPwErr','regPwConfErr','regFormErr','agreeErr'
  ].forEach(id => setErr(id, ''));
}

function validateEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

/* LOGIN */
document.getElementById('loginForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  clearAuthErrors();
  const email = document.getElementById('loginEmail').value.trim();
  const pw    = document.getElementById('loginPw').value;
  let ok = true;

  if (!email)               { setErr('loginEmailErr', 'Email is required.'); ok = false; }
  else if (!validateEmail(email)) { setErr('loginEmailErr', 'Enter a valid email.'); ok = false; }
  if (!pw)                  { setErr('loginPwErr', 'Password is required.'); ok = false; }
  else if (pw.length < 6)  { setErr('loginPwErr', 'Password must be 6+ characters.'); ok = false; }
  if (!ok) return;

  setLoading('loginBtn', true);
  await delay(900);
  setLoading('loginBtn', false);

  // Check if user exists in localStorage (from registration)
  const stored = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  const found  = stored.find(u => u.email === email && u.password === pw);

  if (!found && stored.length && stored.some(u => u.email === email)) {
    setErr('loginFormErr', 'Incorrect password.'); return;
  }

  const u = found || { firstName: email.split('@')[0], lastName: '', email };
  if (document.getElementById('rememberMe').checked) LS.setUser(u);
  showShop(u);
});

/* REGISTER */
document.getElementById('registerForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  clearAuthErrors();
  const first    = document.getElementById('regFirst').value.trim();
  const last     = document.getElementById('regLast').value.trim();
  const email    = document.getElementById('regEmail').value.trim();
  const pw       = document.getElementById('regPw').value;
  const pwConf   = document.getElementById('regPwConf').value;
  const agreed   = document.getElementById('agreeTerms').checked;
  let ok = true;

  if (!first)                  { setErr('regFirstErr', 'First name is required.'); ok = false; }
  if (!last)                   { setErr('regLastErr', 'Last name is required.'); ok = false; }
  if (!email)                  { setErr('regEmailErr', 'Email is required.'); ok = false; }
  else if (!validateEmail(email)) { setErr('regEmailErr', 'Enter a valid email.'); ok = false; }
  if (!pw)                     { setErr('regPwErr', 'Password is required.'); ok = false; }
  else if (pw.length < 6)      { setErr('regPwErr', 'Minimum 6 characters.'); ok = false; }
  if (pw && pw !== pwConf)     { setErr('regPwConfErr', 'Passwords do not match.'); ok = false; }
  if (!agreed)                 { setErr('agreeErr', 'You must agree to the terms.'); ok = false; }
  if (!ok) return;

  setLoading('registerBtn', true);
  await delay(1000);
  setLoading('registerBtn', false);

  const u = { firstName: first, lastName: last, email, password: pw };
  const stored = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  if (stored.find(x => x.email === email)) {
    setErr('regFormErr', 'An account with this email already exists.'); return;
  }
  stored.push(u);
  localStorage.setItem('registeredUsers', JSON.stringify(stored));
  LS.setUser(u);
  showToast('🎉 Account created! Welcome aboard.');
  showShop(u);
});

function setLoading(btnId, on) {
  const btn = document.getElementById(btnId);
  btn.querySelector('.btn-label').classList.toggle('hidden', on);
  btn.querySelector('.btn-loader').classList.toggle('hidden', !on);
  btn.disabled = on;
}

/* Logout */
document.getElementById('logoutBtn').addEventListener('click', () => {
  if (confirm('Sign out?')) showAuth();
});

/* Auto-login */
(function() {
  const saved = LS.getUser();
  if (saved) showShop(saved);
})();

/* ═══════════════════════════════
   SHOP — INIT
═══════════════════════════════ */
function initShop() {
  cart = LS.getCart();
  buildCategoryFilters();
  bindFilters();
  renderProducts();
  renderCart();
}

/* ─── Category filters ─── */
function buildCategoryFilters() {
  const wrap = document.getElementById('catOptions');
  wrap.innerHTML = CATS.map(cat => `
    <label class="cat-option">
      <input type="checkbox" data-cat="${cat}" ${filters.cats.includes(cat) ? 'checked' : ''}/>
      ${cat}
    </label>
  `).join('');

  wrap.querySelectorAll('input[data-cat]').forEach(cb => {
    cb.addEventListener('change', () => {
      filters.cats = [...wrap.querySelectorAll('input[data-cat]:checked')].map(c => c.dataset.cat);
      renderProducts();
    });
  });
}

/* ─── Bind all filters ─── */
function bindFilters() {
  /* Search */
  document.getElementById('searchBar').addEventListener('input', function() {
    filters.search = this.value.toLowerCase();
    renderProducts();
  });

  /* Price range */
  const priceRange = document.getElementById('priceRange');
  const priceVal   = document.getElementById('priceVal');
  priceRange.addEventListener('input', function() {
    filters.maxPrice = +this.value;
    priceVal.textContent = `$${this.value}`;
    renderProducts();
  });

  /* Stars */
  document.querySelectorAll('.star-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.star-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filters.minStars = +btn.dataset.stars;
      renderProducts();
    });
  });

  /* Sort */
  document.getElementById('sortSelect').addEventListener('change', function() {
    filters.sort = this.value;
    renderProducts();
  });

  /* Clear all */
  document.getElementById('clearFilters').addEventListener('click', resetFilters);
  document.getElementById('resetAllBtn').addEventListener('click', resetFilters);

  /* Filter toggle (mobile) */
  document.getElementById('filterToggle').addEventListener('click', () => {
    document.getElementById('filterPanel').classList.toggle('open');
  });
}

function resetFilters() {
  filters = { cats: [], maxPrice: 500, minStars: 0, sort: 'default', search: '' };
  document.getElementById('searchBar').value = '';
  document.getElementById('priceRange').value = 500;
  document.getElementById('priceVal').textContent = '$500';
  document.querySelectorAll('.star-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.star-btn[data-stars="0"]').classList.add('active');
  document.getElementById('sortSelect').value = 'default';
  buildCategoryFilters();
  renderProducts();
}

/* ─── Render Products ─── */
function renderProducts() {
  let list = PRODUCTS.filter(p => {
    const matchCat    = !filters.cats.length || filters.cats.includes(p.cat);
    const matchPrice  = p.price <= filters.maxPrice;
    const matchStars  = p.rating >= filters.minStars;
    const matchSearch = !filters.search || p.name.toLowerCase().includes(filters.search) || p.cat.toLowerCase().includes(filters.search);
    return matchCat && matchPrice && matchStars && matchSearch;
  });

  /* Sort */
  switch (filters.sort) {
    case 'price-asc':  list.sort((a,b) => a.price - b.price); break;
    case 'price-desc': list.sort((a,b) => b.price - a.price); break;
    case 'rating':     list.sort((a,b) => b.rating - a.rating); break;
    case 'name':       list.sort((a,b) => a.name.localeCompare(b.name)); break;
  }

  const grid     = document.getElementById('productsGrid');
  const noResult = document.getElementById('noResults');
  const count    = document.getElementById('resultsCount');

  grid.innerHTML = '';
  count.innerHTML = `Showing <strong>${list.length}</strong> of ${PRODUCTS.length} products`;

  if (!list.length) {
    noResult.classList.remove('hidden');
    return;
  }
  noResult.classList.add('hidden');

  list.forEach((p, i) => {
    const inCart = cart.some(c => c.id === p.id);
    const card = document.createElement('div');
    card.className = 'product-card';
    card.style.animationDelay = `${i * 0.03}s`;
    card.innerHTML = `
      <div class="product-img">${p.emoji}</div>
      <div class="product-body">
        <div class="product-cat">${p.cat}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          ${'★'.repeat(Math.round(p.rating))}${'☆'.repeat(5-Math.round(p.rating))}
          <span>${p.rating}</span>
          <span class="rating-count">(${p.reviews.toLocaleString()})</span>
        </div>
        <div class="product-footer">
          <span class="product-price">$${p.price.toFixed(2)}</span>
          <button class="add-btn ${inCart ? 'in-cart' : ''}" data-id="${p.id}" title="${inCart ? 'In cart' : 'Add to cart'}">
            ${inCart ? '✓' : '+'}
          </button>
        </div>
      </div>
    `;

    card.querySelector('.add-btn').addEventListener('click', e => {
      e.stopPropagation();
      addToCart(p);
    });

    grid.appendChild(card);
  });
}

/* ═══════════════════════════════
   CART
═══════════════════════════════ */
function addToCart(product) {
  const existing = cart.find(c => c.id === product.id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
    showToast(`🛒 "${product.name}" added to cart`);
  }
  LS.setCart(cart);
  renderCart();
  renderProducts();
  bumpBadge();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  LS.setCart(cart);
  renderCart();
  renderProducts();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { removeFromCart(id); return; }
  LS.setCart(cart);
  renderCart();
}

function renderCart() {
  const total  = cart.reduce((s, c) => s + c.qty, 0);
  const amount = cart.reduce((s, c) => s + c.price * c.qty, 0);

  document.getElementById('cartBadge').textContent   = total;
  document.getElementById('cartBadgeLg').textContent = total;

  const itemsEl  = document.getElementById('cartItems');
  const footer   = document.getElementById('cartFooter');
  const emptyEl  = document.getElementById('cartEmpty');

  itemsEl.innerHTML = '';

  if (!cart.length) {
    footer.style.display = 'none';
    emptyEl.style.display = '';
    return;
  }

  emptyEl.style.display  = 'none';
  footer.style.display   = '';

  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-img">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
        <div class="cart-qty">
          <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
        </div>
      </div>
      <button class="cart-item-remove" data-id="${item.id}" title="Remove">✕</button>
    `;
    el.querySelector('.cart-item-remove').addEventListener('click', () => removeFromCart(item.id));
    el.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => changeQty(item.id, btn.dataset.action === 'inc' ? 1 : -1));
    });
    itemsEl.appendChild(el);
  });

  document.getElementById('cartSubtotal').textContent = `$${amount.toFixed(2)}`;
  document.getElementById('cartTotal').textContent    = `$${amount.toFixed(2)}`;
}

/* Cart drawer open/close */
function openCart()  {
  document.getElementById('cartDrawer').classList.remove('hidden');
  document.getElementById('cartOverlay').classList.remove('hidden');
}

function closeCart() {
  document.getElementById('cartDrawer').classList.add('hidden');
  document.getElementById('cartOverlay').classList.add('hidden');
}

document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);
document.getElementById('continueShopping').addEventListener('click', closeCart);

document.getElementById('checkoutBtn').addEventListener('click', () => {
  showToast('🎉 Order placed! (simulation)');
  cart = [];
  LS.setCart(cart);
  renderCart();
  renderProducts();
  closeCart();
});

function bumpBadge() {
  const badge = document.getElementById('cartBadge');
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
}

/* ═══════════════════════════════
   TOAST
═══════════════════════════════ */
function showToast(msg, duration = 2800) {
  const wrap  = document.getElementById('toastWrap');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  wrap.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* ─── Util ─── */
function delay(ms) { return new Promise(res => setTimeout(res, ms)); }