/* ============================================
   MAISON. — script.js
   Fully dynamic shopping cart, product grid,
   and all interactive behaviours.
============================================ */

'use strict';

/* ---------- Product Data ---------- */
const products = [
  {
    id: 1,
    name: 'Aria Headphones',
    category: 'Audio',
    tagline: 'Studio-grade sound in a whisper-thin silhouette.',
    price: 289,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
    alt: 'Minimalist over-ear headphones on a marble surface',
  },
  {
    id: 2,
    name: 'Meridian Watch',
    category: 'Timepieces',
    tagline: 'Swiss movement. Leather strap. Built to outlive trends.',
    price: 349,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    alt: 'Elegant minimalist watch with leather strap on a warm surface',
  },
  {
    id: 3,
    name: 'Cloudstep Sneakers',
    category: 'Footwear',
    tagline: 'All-day comfort wrapped in Italian canvas.',
    price: 179,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
    alt: 'Clean white sneakers on a neutral background',
  },
  {
    id: 4,
    name: 'Sienna Tote',
    category: 'Bags',
    tagline: 'Full-grain leather. Ages beautifully, just like you.',
    price: 425,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80',
    alt: 'Camel leather tote bag on a light linen surface',
  },
  {
    id: 5,
    name: 'Solstice Sunglasses',
    category: 'Eyewear',
    tagline: 'UV400 protection in a hand-polished acetate frame.',
    price: 145,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80',
    alt: 'Stylish sunglasses resting on a sandy surface',
  },
  {
    id: 6,
    name: 'Echo Speaker',
    category: 'Audio',
    tagline: '360° room-filling sound from a palm-sized cabinet.',
    price: 199,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80',
    alt: 'Compact wireless speaker on a wooden shelf',
  },
];

/* ---------- Cart State ---------- */
// Each entry: { id, name, category, price, image, alt, qty }
let cart = [];

/* ---------- DOM References ---------- */
const productGrid  = document.getElementById('product-grid');
const cartBtn      = document.getElementById('cart-btn');
const cartBadge    = document.getElementById('cart-badge');
const cartBackdrop = document.getElementById('cart-backdrop');
const cartDrawer   = document.getElementById('cart-drawer');
const cartBody     = document.getElementById('cart-body');
const cartFooter   = document.getElementById('cart-footer');
const cartClose    = document.getElementById('cart-close');
const navbar       = document.getElementById('navbar');

/* ================================================
   PRODUCT GRID — render all product cards from data
================================================ */
function renderProducts() {
  productGrid.innerHTML = '';

  products.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card fade-up';
    card.setAttribute('role', 'listitem');
    card.setAttribute('aria-label', product.name);

    card.innerHTML = `
      <div class="product-img-wrap">
        <img
          src="${product.image}"
          alt="${product.alt}"
          loading="lazy"
          width="600"
          height="600"
        />
        <span class="product-category">${product.category}</span>
      </div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <p class="product-tagline">${product.tagline}</p>
        <div class="product-footer">
          <span class="product-price">$${product.price}</span>
          <button
            class="add-btn"
            id="add-btn-${product.id}"
            aria-label="Add ${product.name} to cart"
            data-id="${product.id}"
          >+</button>
        </div>
      </div>
    `;

    // Attach add-to-cart click
    card.querySelector('.add-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(product.id);
    });

    productGrid.appendChild(card);
  });
}

/* ================================================
   CART LOGIC
================================================ */

// Add item — or increment qty if already present
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  // Visual feedback on the "+" button
  animateAddButton(productId);

  // Update everything
  updateBadge();
  renderCart();
  openDrawer();
}

// Remove item entirely
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateBadge();
  renderCart();
}

// Change quantity — removes if it hits 0
function changeQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
  } else {
    updateBadge();
    renderCart();
  }
}

// Clear everything
function clearCart() {
  cart = [];
  updateBadge();
  renderCart();
}

/* ---------- Totals ---------- */
function getSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getShipping(subtotal) {
  return subtotal >= 300 ? 0 : 15;
}

function getTotalItems() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

/* ================================================
   RENDER CART DRAWER
================================================ */
function renderCart() {
  if (cart.length === 0) {
    renderEmptyCart();
    cartFooter.innerHTML = '';
    return;
  }

  // Render items
  cartBody.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <img
        class="cart-item-img"
        src="${item.image}"
        alt="${item.alt}"
        loading="lazy"
        width="64"
        height="64"
      />
      <div class="cart-item-info">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-price">$${item.price}</span>
        <div class="cart-item-controls">
          <button
            class="qty-btn"
            aria-label="Decrease quantity of ${item.name}"
            onclick="changeQty(${item.id}, -1)"
          >−</button>
          <span class="qty-label" aria-live="polite">${item.qty}</span>
          <button
            class="qty-btn"
            aria-label="Increase quantity of ${item.name}"
            onclick="changeQty(${item.id}, 1)"
          >+</button>
        </div>
      </div>
      <button
        class="cart-item-remove"
        aria-label="Remove ${item.name} from cart"
        onclick="removeFromCart(${item.id})"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  `).join('');

  // Render totals + actions in footer
  const subtotal = getSubtotal();
  const shipping = getShipping(subtotal);
  const total = subtotal + shipping;

  cartFooter.innerHTML = `
    <div class="cart-row">
      <span>Subtotal</span>
      <span>$${subtotal.toFixed(2)}</span>
    </div>
    <div class="cart-row">
      <span>Shipping</span>
      <span>${shipping === 0
        ? '<span class="free-ship">Free ✓</span>'
        : '$' + shipping.toFixed(2)
      }</span>
    </div>
    <div class="cart-row total">
      <span>Total</span>
      <span>$${total.toFixed(2)}</span>
    </div>
    <div class="cart-actions">
      <button class="btn-clear" aria-label="Clear all items from cart" onclick="clearCart()">Clear</button>
      <a href="#" class="btn-primary" role="button" aria-label="Proceed to checkout">Checkout →</a>
    </div>
  `;
}

/* ---------- Empty State ---------- */
function renderEmptyCart() {
  cartBody.innerHTML = `
    <div class="cart-empty">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 0 1-8 0"/>
      </svg>
      <h3>Your cart is empty</h3>
      <p>Discover our curated collection and find something you'll love.</p>
      <button class="btn-primary" onclick="closeDrawer()" aria-label="Continue shopping">Continue shopping</button>
    </div>
  `;
}

/* ================================================
   BADGE
================================================ */
function updateBadge() {
  const count = getTotalItems();
  cartBadge.textContent = count;

  if (count > 0) {
    cartBadge.classList.add('visible');
    // Trigger pop animation by removing and re-adding class
    cartBadge.classList.remove('pop');
    void cartBadge.offsetWidth; // force reflow
    cartBadge.classList.add('pop');
  } else {
    cartBadge.classList.remove('visible', 'pop');
  }
}

/* ================================================
   ADD BUTTON ANIMATION (+ → ✓ → +)
================================================ */
function animateAddButton(productId) {
  const btn = document.getElementById(`add-btn-${productId}`);
  if (!btn) return;

  btn.classList.add('added');
  btn.textContent = '';   // the CSS ::after handles the ✓
  btn.setAttribute('aria-label', 'Added to cart');
  btn.disabled = true;

  setTimeout(() => {
    btn.classList.remove('added');
    btn.textContent = '+';
    btn.setAttribute('aria-label', `Add ${products.find(p => p.id === productId)?.name} to cart`);
    btn.disabled = false;
  }, 1200);
}

/* ================================================
   DRAWER OPEN / CLOSE
================================================ */
function openDrawer() {
  cartDrawer.classList.add('open');
  cartBackdrop.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  cartBackdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  // Focus the close button for accessibility
  setTimeout(() => cartClose.focus(), 50);
}

function closeDrawer() {
  cartDrawer.classList.remove('open');
  cartBackdrop.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  cartBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';

  // Return focus to cart button
  cartBtn.focus();
}

/* ================================================
   EVENT LISTENERS
================================================ */

// Cart button opens drawer
cartBtn.addEventListener('click', () => {
  renderCart();
  openDrawer();
});

// Close button
cartClose.addEventListener('click', closeDrawer);

// Backdrop click closes drawer
cartBackdrop.addEventListener('click', closeDrawer);

// Escape key closes drawer
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && cartDrawer.classList.contains('open')) {
    closeDrawer();
  }
});

// Navbar shadow on scroll
window.addEventListener('scroll', () => {
  if (window.scrollY > 10) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

// Intersection Observer for fade-up animations
function observeFadeUps() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.fade-up').forEach(el => {
    el.style.animationPlayState = 'paused';
    observer.observe(el);
  });
}

/* ================================================
   INIT
================================================ */
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderEmptyCart(); // initialise drawer body
  observeFadeUps();
});

// Expose globally so inline onclick attributes in dynamic HTML work
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;
window.clearCart = clearCart;
window.closeDrawer = closeDrawer;
