/**
 * The Lucky Star Scoop - Interactive Storefront Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initBackgroundStars();
  mergeCatalogFromSelect();
  loadCart();
  initAnnouncementBar();
  initHeaderNavigation();
  initHeroCarousel();
  initCatalogMobileSlider();
  initCartDrawer();
  initOrderCalculator();
  initProductCardButtons();
  initSearchBar();
  handleUrlSearchParams();
  renderAllCartViews();
});

/* ==========================================================================
   Randomly Placed Purple Background Stars
   ========================================================================== */
function initBackgroundStars() {
  const container = document.getElementById('bg-stars');
  if (!container) return;

  const starColors = ['#5b21b6', '#6d28d9', '#4c1d95', '#7c3aed', '#6b21a8'];
  const starCount = 110;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('span');
    star.className = 'bg-star';

    const size = Math.floor(Math.random() * 30) + 26; // 26px - 55px
    const top = Math.random() * 100;
    const left = Math.random() * 100;
    const rotation = Math.floor(Math.random() * 360);
    const opacity = (Math.random() * 0.30 + 0.35).toFixed(2); // 0.35 - 0.65
    const color = starColors[Math.floor(Math.random() * starColors.length)];

    star.style.top = `${top.toFixed(2)}%`;
    star.style.left = `${left.toFixed(2)}%`;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.opacity = opacity;
    star.style.color = color;
    star.style.transform = `rotate(${rotation}deg)`;

    star.innerHTML = `
      <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true">
        <path d="M12 2.2l2.92 6.26 6.88.88-5.06 4.76 1.28 6.84L12 17.62l-6.02 3.32 1.28-6.84L2.2 9.34l6.88-.88L12 2.2z"/>
      </svg>
    `;

    fragment.appendChild(star);
  }

  container.appendChild(fragment);
}

/* ==========================================================================
   Shared Helpers & Purchasable Catalog Registry
   ========================================================================== */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function toCents(price) {
  return Math.round(Number(price) * 100);
}

function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

const CATALOG_ITEMS = {
  'star-1': { id: 'star-1', name: '1 Lucky Star Scoop', price: 20, image: 'images/the-lucky-star-scoop-box.jpeg' },
  'star-2': { id: 'star-2', name: '2 Lucky Star Scoops', price: 40, image: 'images/the-lucky-star-scoop-box.jpeg' },
  'star-3': { id: 'star-3', name: '3 Lucky Star Scoops', price: 60, image: 'images/the-lucky-star-scoop-box.jpeg' },
  'star-4': { id: 'star-4', name: '4 Lucky Star Scoops', price: 80, image: 'images/the-lucky-star-scoop-box.jpeg' },
  'star-5': { id: 'star-5', name: '5 Lucky Star Scoops', price: 100, image: 'images/the-lucky-star-scoop-box.jpeg' },
  'star-6': { id: 'star-6', name: '6 Lucky Star Scoops', price: 120, image: 'images/the-lucky-star-scoop-box.jpeg' }
};

function mergeCatalogFromSelect() {
  const tierSelect = document.getElementById('order-tier-select');
  if (!tierSelect) return;

  Array.from(tierSelect.options).forEach(opt => {
    if (!opt.value || CATALOG_ITEMS[opt.value]) return;
    const price = parseFloat(opt.getAttribute('data-price')) || 0;
    if (price <= 0) return;
    const name = opt.text.split(' - ')[0] || opt.text;
    CATALOG_ITEMS[opt.value] = {
      id: opt.value,
      name,
      price,
      image: 'images/the-lucky-star-scoop-box.jpeg'
    };
  });
}

function getCatalogItem(itemId) {
  return CATALOG_ITEMS[itemId] || null;
}

/* ==========================================================================
   Announcement Bar Carousel
   ========================================================================== */
function initAnnouncementBar() {
  const slides = Array.from(document.querySelectorAll('.announcement-slide'));
  const prevBtn = document.getElementById('announcement-prev');
  const nextBtn = document.getElementById('announcement-next');
  const bar = document.querySelector('.announcement-bar');

  if (slides.length <= 1) return;

  let current = 0;
  let timer = null;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, idx) => {
      slide.classList.toggle('active', idx === current);
    });
  }

  function startAuto() {
    stopAuto();
    timer = setInterval(() => show(current + 1), 5500);
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      show(current - 1);
      startAuto();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      show(current + 1);
      startAuto();
    });
  }

  if (bar) {
    bar.addEventListener('mouseenter', stopAuto);
    bar.addEventListener('mouseleave', startAuto);
  }

  startAuto();
}

/* ==========================================================================
   Header Dropdown, Mobile Menu Drawer & Search Modal
   ========================================================================== */
function flashProductCard(el) {
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  el.classList.add('flash-highlight');
  setTimeout(() => {
    el.classList.remove('flash-highlight');
  }, 1300);
}

function initHeaderNavigation() {
  const packagesDropdown = document.getElementById('packages-dropdown');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-menu-drawer');
  const mobileBackdrop = document.getElementById('mobile-drawer-backdrop');
  const mobileClose = document.getElementById('mobile-drawer-close');

  const searchModal = document.getElementById('search-modal');
  const searchOpenBtn = document.getElementById('search-modal-open');
  const searchCloseBtn = document.getElementById('search-modal-close');
  const searchInput = document.getElementById('nav-search-input');

  if (packagesDropdown) {
    document.addEventListener('click', (e) => {
      if (packagesDropdown.open && !packagesDropdown.contains(e.target)) {
        packagesDropdown.open = false;
      }
    });

    packagesDropdown.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        packagesDropdown.open = false;
      });
    });
  }

  function openMobileDrawer() {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileDrawer.classList.add('open');
    mobileBackdrop.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('mobile-menu-open');
  }

  function closeMobileDrawer() {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileDrawer.classList.remove('open');
    mobileBackdrop.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('mobile-menu-open');
  }

  if (mobileToggle) mobileToggle.addEventListener('click', openMobileDrawer);
  if (mobileClose) mobileClose.addEventListener('click', closeMobileDrawer);
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeMobileDrawer);

  if (mobileDrawer) {
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobileDrawer);
    });
  }

  function openSearchModal() {
    if (!searchModal) return;
    searchModal.classList.add('open');
    searchModal.setAttribute('aria-hidden', 'false');
    if (searchOpenBtn) searchOpenBtn.setAttribute('aria-expanded', 'true');
    if (searchInput) {
      setTimeout(() => searchInput.focus(), 40);
    }
  }

  function closeSearchModal() {
    if (!searchModal) return;
    searchModal.classList.remove('open');
    searchModal.setAttribute('aria-hidden', 'true');
    if (searchOpenBtn) searchOpenBtn.setAttribute('aria-expanded', 'false');
    const dropdown = document.getElementById('search-results-dropdown');
    if (dropdown) dropdown.style.display = 'none';
  }

  if (searchOpenBtn) searchOpenBtn.addEventListener('click', openSearchModal);
  if (searchCloseBtn) searchCloseBtn.addEventListener('click', closeSearchModal);

  document.addEventListener('click', (e) => {
    if (
      searchModal &&
      searchModal.classList.contains('open') &&
      !searchModal.contains(e.target) &&
      searchOpenBtn &&
      !searchOpenBtn.contains(e.target)
    ) {
      closeSearchModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (packagesDropdown && packagesDropdown.open) packagesDropdown.open = false;
      if (mobileDrawer && mobileDrawer.classList.contains('open')) closeMobileDrawer();
      if (searchModal && searchModal.classList.contains('open')) closeSearchModal();
    }
  });

  document.querySelectorAll('[data-jump-product]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('data-jump-product');
      const card = document.getElementById(targetId);
      if (card) {
        e.preventDefault();
        flashProductCard(card);
      }
    });
  });

  window.closeSearchModal = closeSearchModal;
}

/* ==========================================================================
   Hero Slideshow Carousel (SqueezeLuck Style)
   ========================================================================== */
function initHeroCarousel() {
  const carousel = document.getElementById('hero-carousel');
  const track = document.getElementById('slideshow-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const autoplayBtn = document.getElementById('carousel-autoplay');
  const dots = Array.from(document.querySelectorAll('.slider-dot'));

  if (!carousel || !track) return;

  const slides = Array.from(track.querySelectorAll('.slideshow-slide'));
  if (slides.length === 0) return;

  const heroVideo = document.getElementById('hero-carousel-video');
  const soundBtn = document.getElementById('hero-video-sound-btn');

  let currentIndex = 0;
  let isPlaying = true;
  let autoplayTimer = null;
  let touchStartX = 0;
  let userMuted = false;

  function updateSoundButton(needsGesture = false) {
    if (!soundBtn || !heroVideo) return;
    const isMuted = needsGesture || heroVideo.muted;
    soundBtn.classList.toggle('needs-gesture', needsGesture);
    soundBtn.classList.toggle('is-muted', isMuted);
    if (needsGesture) {
      soundBtn.setAttribute('aria-label', 'Unmute video');
      soundBtn.title = 'Unmute video';
      soundBtn.setAttribute('aria-pressed', 'false');
    } else if (heroVideo.muted) {
      soundBtn.setAttribute('aria-label', 'Unmute video');
      soundBtn.title = 'Unmute video';
      soundBtn.setAttribute('aria-pressed', 'false');
    } else {
      soundBtn.setAttribute('aria-label', 'Mute video');
      soundBtn.title = 'Mute video';
      soundBtn.setAttribute('aria-pressed', 'true');
    }
  }

  function playActiveVideo(vid) {
    if (!vid) return;
    vid.volume = 1;
    vid.muted = userMuted;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          updateSoundButton(false);
        })
        .catch(() => {
          // Browser blocked unmuted autoplay before user interaction: play muted and prompt for tap
          vid.muted = true;
          vid.play().catch(() => {});
          updateSoundButton(true);
        });
    } else {
      updateSoundButton(false);
    }
  }

  function toggleVideoSound() {
    if (!heroVideo) return;
    userMuted = !heroVideo.muted;
    heroVideo.muted = userMuted;
    heroVideo.volume = 1;
    if (!userMuted && heroVideo.paused) {
      heroVideo.play().catch(() => {});
    }
    updateSoundButton(false);
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleVideoSound();
    });
  }

  if (heroVideo) {
    heroVideo.addEventListener('click', () => {
      toggleVideoSound();
    });
  }

  function unlockAudioOnFirstGesture() {
    if (userMuted || !heroVideo) return;
    const activeSlide = slides[currentIndex];
    if (activeSlide && activeSlide.contains(heroVideo) && heroVideo.muted) {
      heroVideo.muted = false;
      heroVideo.volume = 1;
      heroVideo.play().then(() => updateSoundButton(false)).catch(() => {});
    }
  }

  document.addEventListener('pointerdown', unlockAudioOnFirstGesture, { passive: true });
  document.addEventListener('keydown', unlockAudioOnFirstGesture, { passive: true });

  function goToSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    slides.forEach((slide, idx) => {
      const isActive = idx === currentIndex;
      slide.classList.toggle('is-active', isActive);
      const vid = slide.querySelector('video');
      if (vid) {
        if (isActive) {
          playActiveVideo(vid);
        } else {
          vid.pause();
        }
      }
    });

    dots.forEach((dot, idx) => {
      const active = idx === currentIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  function startTimer() {
    stopTimer();
    if (!isPlaying) return;
    autoplayTimer = setInterval(() => {
      goToSlide(currentIndex + 1);
    }, 5000);
  }

  function stopTimer() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function toggleAutoplay() {
    isPlaying = !isPlaying;
    if (autoplayBtn) {
      autoplayBtn.classList.toggle('is-paused', !isPlaying);
      autoplayBtn.setAttribute('aria-pressed', String(!isPlaying));
      autoplayBtn.setAttribute('aria-label', isPlaying ? 'Pause slideshow' : 'Play slideshow');
    }
    if (isPlaying) startTimer();
    else stopTimer();
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goToSlide(currentIndex - 1);
      startTimer();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goToSlide(currentIndex + 1);
      startTimer();
    });
  }

  if (autoplayBtn) {
    autoplayBtn.addEventListener('click', toggleAutoplay);
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      goToSlide(idx);
      startTimer();
    });
  });

  carousel.addEventListener('mouseenter', stopTimer);
  carousel.addEventListener('mouseleave', startTimer);

  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      goToSlide(currentIndex - 1);
      startTimer();
    } else if (e.key === 'ArrowRight') {
      goToSlide(currentIndex + 1);
      startTimer();
    }
  });

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 45) {
      goToSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
      startTimer();
    }
  }, { passive: true });

  goToSlide(0);
  startTimer();
}

/* ==========================================================================
   Mobile Catalog Carousel Controls
   ========================================================================== */
function initCatalogMobileSlider() {
  const grid = document.getElementById('catalog-grid');
  const prevBtn = document.getElementById('catalog-prev');
  const nextBtn = document.getElementById('catalog-next');
  const counterEl = document.getElementById('catalog-counter');

  if (!grid || !prevBtn || !nextBtn || !counterEl) return;

  const cards = Array.from(grid.querySelectorAll('.product-card'));
  if (cards.length === 0) return;

  function getActiveCardIndex() {
    const scrollCenter = grid.scrollLeft + grid.clientWidth / 2;
    let closestIdx = 0;
    let minDist = Infinity;

    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(scrollCenter - cardCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });

    return closestIdx;
  }

  function updateCounter() {
    const idx = getActiveCardIndex();
    counterEl.textContent = `${idx + 1} / ${cards.length}`;
  }

  function scrollToCard(idx) {
    const clamped = Math.max(0, Math.min(cards.length - 1, idx));
    const target = cards[clamped];
    if (target) {
      grid.scrollTo({
        left: target.offsetLeft - (grid.clientWidth - target.offsetWidth) / 2,
        behavior: 'smooth'
      });
    }
  }

  prevBtn.addEventListener('click', () => {
    scrollToCard(getActiveCardIndex() - 1);
  });

  nextBtn.addEventListener('click', () => {
    scrollToCard(getActiveCardIndex() + 1);
  });

  grid.addEventListener('scroll', updateCounter, { passive: true });
  updateCounter();
}

/* ==========================================================================
   Multi-Item Shopping Basket State (persisted via localStorage)
   ========================================================================== */
const CART_STORAGE_KEY = 'luckyStarScoopCart';
let cartState = {
  items: [],
  addonVideo: false
};
const cartRenderCallbacks = [];

function loadCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const validItems = Array.isArray(parsed.items)
        ? parsed.items
            .filter(entry => entry && typeof entry.id === 'string' && getCatalogItem(entry.id) && Number.isInteger(entry.qty) && entry.qty > 0)
            .map(entry => ({ id: entry.id, qty: entry.qty }))
        : [];
      cartState = {
        items: validItems,
        addonVideo: Boolean(parsed.addonVideo)
      };
    }
  } catch (e) {
    // Keep in-memory cartState if localStorage is unavailable or malformed
  }
}

function saveCart() {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartState));
  } catch (e) {
    // Ignore storage quota or privacy-mode errors
  }
}

function registerCartRenderer(fn) {
  cartRenderCallbacks.push(fn);
}

function renderAllCartViews() {
  updateNavCartBadge();
  cartRenderCallbacks.forEach(fn => fn());
}

function addToCart(itemId, quantity = 1) {
  const catalogItem = getCatalogItem(itemId);
  if (!catalogItem || quantity <= 0) return false;

  const existing = cartState.items.find(entry => entry.id === itemId);
  if (existing) {
    existing.qty += quantity;
  } else {
    cartState.items.push({ id: itemId, qty: quantity });
  }

  saveCart();
  renderAllCartViews();
  bumpNavCartBadge();
  return true;
}

function updateCartItemQty(itemId, delta) {
  const index = cartState.items.findIndex(entry => entry.id === itemId);
  if (index === -1) return;

  const nextQty = cartState.items[index].qty + delta;
  if (nextQty <= 0) {
    cartState.items.splice(index, 1);
  } else {
    cartState.items[index].qty = nextQty;
  }

  saveCart();
  renderAllCartViews();
}

function removeCartItem(itemId) {
  const nextItems = cartState.items.filter(entry => entry.id !== itemId);
  if (nextItems.length === cartState.items.length) return;
  cartState.items = nextItems;
  saveCart();
  renderAllCartViews();
}

function setAddonVideo(enabled) {
  cartState.addonVideo = Boolean(enabled);
  saveCart();
  renderAllCartViews();
}

function clearCart() {
  cartState.items = [];
  cartState.addonVideo = false;
  saveCart();
  renderAllCartViews();
}

function getCartMetrics() {
  const entries = [];
  let totalCents = 0;
  let totalItemCount = 0;

  cartState.items.forEach(entry => {
    const item = getCatalogItem(entry.id);
    if (!item) return;
    const unitPriceCents = toCents(item.price);
    const lineTotalCents = unitPriceCents * entry.qty;
    totalCents += lineTotalCents;
    totalItemCount += entry.qty;
    entries.push({
      id: item.id,
      name: item.name,
      image: item.image,
      unitPriceCents,
      qty: entry.qty,
      lineTotalCents
    });
  });

  if (cartState.addonVideo) {
    totalCents += 100;
  }

  return {
    entries,
    addonVideo: cartState.addonVideo,
    totalCents,
    totalItemCount,
    hasAnyLine: entries.length > 0 || cartState.addonVideo
  };
}

function updateNavCartBadge() {
  const badge = document.getElementById('nav-cart-count');
  if (!badge) return;
  const { totalItemCount } = getCartMetrics();
  badge.textContent = String(totalItemCount);
  badge.classList.toggle('has-items', totalItemCount > 0);
}

function bumpNavCartBadge() {
  const badge = document.getElementById('nav-cart-count');
  if (!badge) return;
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
}

function createRemoveButton(ariaLabel, title, onClick) {
  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'cart-remove-btn';
  removeBtn.title = title;
  removeBtn.setAttribute('aria-label', ariaLabel);
  removeBtn.innerHTML = `
    <svg class="cart-remove-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  `;
  removeBtn.addEventListener('click', onClick);
  return removeBtn;
}

function createQtyControls(itemId, qty) {
  const controls = document.createElement('div');
  controls.className = 'cart-qty-controls';

  const decBtn = document.createElement('button');
  decBtn.type = 'button';
  decBtn.className = 'cart-qty-btn';
  decBtn.textContent = '−';
  decBtn.setAttribute('aria-label', 'Decrease quantity');
  decBtn.addEventListener('click', () => updateCartItemQty(itemId, -1));

  const qtySpan = document.createElement('span');
  qtySpan.className = 'cart-qty-value';
  qtySpan.textContent = String(qty);

  const incBtn = document.createElement('button');
  incBtn.type = 'button';
  incBtn.className = 'cart-qty-btn';
  incBtn.textContent = '+';
  incBtn.setAttribute('aria-label', 'Increase quantity');
  incBtn.addEventListener('click', () => updateCartItemQty(itemId, 1));

  const removeBtn = createRemoveButton('Remove item from basket', 'Remove item', () => removeCartItem(itemId));

  controls.append(decBtn, qtySpan, incBtn, removeBtn);
  return controls;
}

window.addEventListener('storage', (e) => {
  if (e.key === CART_STORAGE_KEY) {
    loadCart();
    renderAllCartViews();
  }
});

/* ==========================================================================
   Searchable Items Registry & Predictive Search Bar
   ========================================================================== */
const SEARCH_ITEMS = [
  {
    id: 'star-scoop-1',
    name: '1 Lucky Star Scoop',
    price: '$20',
    description: '1 Star Scoop packed with sparkling kawaii stars, galactic mochis & surprises',
    target: '#product-star-scoop-1',
    tierValue: 'star-1',
    category: 'The Lucky Star Scoop',
    badge: '1 Scoop',
    image: 'images/the-lucky-star-scoop-box.jpeg'
  },
  {
    id: 'star-scoop-2',
    name: '2 Lucky Star Scoops',
    price: '$40',
    description: '2 Star Scoops packed with sparkling kawaii stars, galactic mochis & surprises',
    target: '#product-star-scoop-2',
    tierValue: 'star-2',
    category: 'The Lucky Star Scoop',
    badge: '2 Scoops',
    image: 'images/the-lucky-star-scoop-box.jpeg'
  },
  {
    id: 'star-scoop-3',
    name: '3 Lucky Star Scoops',
    price: '$60',
    description: '3 Star Scoops packed with sparkling kawaii stars, galactic mochis & surprises',
    target: '#product-star-scoop-3',
    tierValue: 'star-3',
    category: 'The Lucky Star Scoop',
    badge: '3 Scoops',
    image: 'images/the-lucky-star-scoop-box.jpeg'
  },
  {
    id: 'star-scoop-4',
    name: '4 Lucky Star Scoops',
    price: '$80',
    description: '4 Star Scoops packed with sparkling kawaii stars, galactic mochis & surprises',
    target: '#product-star-scoop-4',
    tierValue: 'star-4',
    category: 'The Lucky Star Scoop',
    badge: '4 Scoops',
    image: 'images/the-lucky-star-scoop-box.jpeg'
  },
  {
    id: 'star-scoop-5',
    name: '5 Lucky Star Scoops',
    price: '$100',
    description: '5 Star Scoops packed with sparkling kawaii stars, galactic mochis & surprises',
    target: '#product-star-scoop-5',
    tierValue: 'star-5',
    category: 'The Lucky Star Scoop',
    badge: '5 Scoops',
    image: 'images/the-lucky-star-scoop-box.jpeg'
  },
  {
    id: 'star-scoop-6',
    name: '6 Lucky Star Scoops',
    price: '$120',
    description: '6 Star Scoops packed with sparkling kawaii stars, galactic mochis & surprises',
    target: '#product-star-scoop-6',
    tierValue: 'star-6',
    category: 'The Lucky Star Scoop',
    badge: '6 Scoops',
    image: 'images/the-lucky-star-scoop-box.jpeg'
  },
  {
    id: 'addon-video',
    name: 'Order Packaging Video',
    price: '$1',
    description: '$1 extra we send you a video of packaging your Cute Kawaii Lucky Scoop order',
    target: '#order-builder',
    tierValue: null,
    category: 'Add-ons & Upgrades',
    badge: 'Add-on',
    image: 'images/logo-star-scoop.svg'
  }
];

function initSearchBar() {
  const container = document.getElementById('nav-search-container');
  const searchInput = document.getElementById('nav-search-input');
  const clearBtn = document.getElementById('search-clear-btn');
  const dropdown = document.getElementById('search-results-dropdown');

  if (!container || !searchInput || !dropdown) return;

  let selectedIndex = -1;
  let currentResults = [];

  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const escapedText = escapeHtml(text);
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return escapedText.replace(regex, '<mark>$1</mark>');
  }

  function renderDropdown(items, query) {
    dropdown.innerHTML = '';
    currentResults = items;
    selectedIndex = -1;

    if (items.length === 0) {
      const noRes = document.createElement('div');
      noRes.className = 'search-no-results';
      noRes.innerHTML = `No items found matching "<strong>${escapeHtml(query)}</strong>"`;
      dropdown.appendChild(noRes);
      dropdown.style.display = 'block';
      return;
    }

    const groups = {};
    items.forEach(item => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    });

    let itemIndexCounter = 0;
    for (const [categoryName, categoryItems] of Object.entries(groups)) {
      const header = document.createElement('div');
      header.className = 'search-group-header';
      header.textContent = categoryName;
      dropdown.appendChild(header);

      categoryItems.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'search-item';
        itemEl.setAttribute('data-index', String(itemIndexCounter++));
        itemEl.setAttribute('role', 'button');
        itemEl.tabIndex = 0;

        itemEl.innerHTML = `
          <img src="${item.image}" alt="${escapeHtml(item.name)}">
          <div class="search-item-info">
            <div class="search-item-title">${highlightMatch(item.name, query)}</div>
            <div class="search-item-desc">${escapeHtml(item.description)}</div>
          </div>
          <div class="search-item-meta">
            <span class="search-item-price">${escapeHtml(item.price)}</span>
            <span class="search-badge">${escapeHtml(item.badge)}</span>
          </div>
        `;

        itemEl.addEventListener('click', () => selectItem(item));
        dropdown.appendChild(itemEl);
      });
    }

    dropdown.style.display = 'block';
  }

  function selectItem(item) {
    if (item.tierValue) {
      addToCart(item.tierValue, 1);
    }

    if (item.id === 'addon-video') {
      setAddonVideo(true);
    }

    if (typeof window.closeSearchModal === 'function') {
      window.closeSearchModal();
    }

    const targetEl = document.querySelector(item.target) || document.getElementById(`product-${item.id}`);
    if (targetEl) {
      flashProductCard(targetEl);
    }

    hideDropdown();
  }

  function hideDropdown() {
    dropdown.style.display = 'none';
    selectedIndex = -1;
  }

  function updateActiveItem() {
    const renderedItems = dropdown.querySelectorAll('.search-item');
    renderedItems.forEach((el, idx) => {
      if (idx === selectedIndex) {
        el.classList.add('selected');
        el.scrollIntoView({ block: 'nearest' });
      } else {
        el.classList.remove('selected');
      }
    });
  }

  searchInput.addEventListener('input', () => {
    const rawQuery = searchInput.value.trim();
    const query = rawQuery.toLowerCase();

    if (!query) {
      if (clearBtn) clearBtn.style.display = 'none';
      renderDropdown(SEARCH_ITEMS, '');
      return;
    }

    if (clearBtn) clearBtn.style.display = 'block';

    const filtered = SEARCH_ITEMS.filter(item => {
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.price.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    });

    renderDropdown(filtered, rawQuery);
  });

  searchInput.addEventListener('focus', () => {
    const rawQuery = searchInput.value.trim();
    if (!rawQuery) {
      renderDropdown(SEARCH_ITEMS, '');
    } else {
      searchInput.dispatchEvent(new Event('input'));
    }
  });

  searchInput.addEventListener('keydown', (e) => {
    if (dropdown.style.display !== 'block') return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (currentResults.length > 0) {
        selectedIndex = (selectedIndex + 1) % currentResults.length;
        updateActiveItem();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (currentResults.length > 0) {
        selectedIndex = (selectedIndex - 1 + currentResults.length) % currentResults.length;
        updateActiveItem();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < currentResults.length) {
        selectItem(currentResults[selectedIndex]);
      } else if (currentResults.length > 0) {
        selectItem(currentResults[0]);
      }
    } else if (e.key === 'Escape') {
      hideDropdown();
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.style.display = 'none';
      renderDropdown(SEARCH_ITEMS, '');
      searchInput.focus();
    });
  }

  document.addEventListener('click', (e) => {
    if (!container.contains(e.target)) {
      hideDropdown();
    }
  });
}

function handleUrlSearchParams() {
  const params = new URLSearchParams(window.location.search);
  const tierParam = params.get('selectTier');
  if (tierParam && getCatalogItem(tierParam)) {
    addToCart(tierParam, 1);
    params.delete('selectTier');
    const newSearch = params.toString();
    const cleanUrl = window.location.pathname + (newSearch ? `?${newSearch}` : '') + window.location.hash;
    window.history.replaceState({}, '', cleanUrl);
  }
}

/* ==========================================================================
   Slide-Over Shopping Basket Drawer
   ========================================================================== */
function initCartDrawer() {
  const navCartBtn = document.getElementById('nav-cart-btn');
  if (!navCartBtn) return;

  let backdrop = document.getElementById('cart-drawer-backdrop');
  let drawer = document.getElementById('cart-drawer');

  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'cart-drawer-backdrop';
    backdrop.className = 'cart-drawer-backdrop';
    document.body.appendChild(backdrop);
  }

  if (!drawer) {
    drawer = document.createElement('aside');
    drawer.id = 'cart-drawer';
    drawer.className = 'cart-drawer';
    drawer.setAttribute('aria-label', 'Shopping Basket');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = `
      <div class="cart-drawer-header">
        <h3>🛍️ Your Basket</h3>
        <button type="button" class="cart-drawer-close" id="cart-drawer-close" aria-label="Close basket">&times;</button>
      </div>
      <div class="cart-drawer-body" id="cart-drawer-items"></div>
      <div class="cart-drawer-footer">
        <div class="cart-drawer-total-row">
          <span>Total:</span>
          <strong id="cart-drawer-total">$0.00</strong>
        </div>
        <div class="cart-drawer-actions">
          <button type="button" class="buy-btn primary" id="cart-drawer-checkout">Review &amp; Pay with Venmo</button>
          <button type="button" class="clear-cart-btn" id="cart-drawer-clear">Clear Basket</button>
        </div>
      </div>
    `;
    document.body.appendChild(drawer);
  }

  const closeBtn = document.getElementById('cart-drawer-close');
  const itemsContainer = document.getElementById('cart-drawer-items');
  const totalEl = document.getElementById('cart-drawer-total');
  const checkoutBtn = document.getElementById('cart-drawer-checkout');
  const clearBtn = document.getElementById('cart-drawer-clear');

  function openDrawer() {
    backdrop.classList.add('open');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cart-drawer-open');
  }

  function closeDrawer() {
    backdrop.classList.remove('open');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cart-drawer-open');
  }

  navCartBtn.addEventListener('click', openDrawer);
  backdrop.addEventListener('click', closeDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      closeDrawer();
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', clearCart);
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      closeDrawer();
      const orderSection = document.getElementById('order-builder');
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  function renderDrawer() {
    if (!itemsContainer || !totalEl) return;
    const { entries, addonVideo, totalCents, hasAnyLine } = getCartMetrics();

    itemsContainer.innerHTML = '';

    if (!hasAnyLine) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'cart-drawer-empty';
      emptyEl.innerHTML = `
        <p>Your basket is empty!</p>
        <span>Click "Add to Cart" on any Lucky Star Scoop to add it here.</span>
      `;
      itemsContainer.appendChild(emptyEl);
    } else {
      entries.forEach(entry => {
        const row = document.createElement('div');
        row.className = 'cart-drawer-item';

        const img = document.createElement('img');
        img.src = entry.image;
        img.alt = entry.name;

        const details = document.createElement('div');
        details.className = 'cart-drawer-item-details';

        const title = document.createElement('div');
        title.className = 'cart-drawer-item-name';
        title.textContent = entry.name;

        const unitPrice = document.createElement('div');
        unitPrice.className = 'cart-drawer-item-price';
        unitPrice.textContent = `${formatCents(entry.unitPriceCents)} each`;

        const controls = createQtyControls(entry.id, entry.qty);
        details.append(title, unitPrice, controls);

        const lineTotal = document.createElement('div');
        lineTotal.className = 'cart-drawer-item-subtotal';
        lineTotal.textContent = formatCents(entry.lineTotalCents);

        row.append(img, details, lineTotal);
        itemsContainer.appendChild(row);
      });

      if (addonVideo) {
        const addonRow = document.createElement('div');
        addonRow.className = 'cart-drawer-item addon-row';

        const details = document.createElement('div');
        details.className = 'cart-drawer-item-details';

        const title = document.createElement('div');
        title.className = 'cart-drawer-item-name';
        title.textContent = 'Order Packaging Video';

        const unitPrice = document.createElement('div');
        unitPrice.className = 'cart-drawer-item-price';
        unitPrice.textContent = 'Add-on ($1.00)';

        const removeBtn = createRemoveButton(
          'Remove Order Packaging Video add-on',
          'Remove add-on',
          () => setAddonVideo(false)
        );

        details.append(title, unitPrice);

        const lineTotal = document.createElement('div');
        lineTotal.className = 'cart-drawer-item-subtotal';
        lineTotal.textContent = '$1.00';

        addonRow.append(details, removeBtn, lineTotal);
        itemsContainer.appendChild(addonRow);
      }
    }

    totalEl.textContent = formatCents(totalCents);
    if (clearBtn) {
      clearBtn.style.display = hasAnyLine ? 'inline-flex' : 'none';
    }
    if (checkoutBtn) {
      checkoutBtn.disabled = !hasAnyLine;
    }
  }

  registerCartRenderer(renderDrawer);
}

/* ==========================================================================
   Themed Custom Select Dropdown
   ========================================================================== */
function createCustomSelectShell(selectEl, {
  triggerId = '',
  initialText = '',
  isPlaceholder = false
} = {}) {
  if (!selectEl || selectEl.dataset.customized === 'true') return null;
  selectEl.dataset.customized = 'true';

  selectEl.classList.add('native-select-hidden');
  selectEl.tabIndex = -1;
  selectEl.setAttribute('aria-hidden', 'true');

  const wrapper = document.createElement('div');
  wrapper.className = 'custom-select-wrapper';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  if (triggerId) trigger.id = triggerId;
  trigger.className = 'custom-select-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');

  const valueSpan = document.createElement('span');
  valueSpan.className = isPlaceholder ? 'custom-select-value placeholder' : 'custom-select-value';
  valueSpan.textContent = initialText;

  const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chevron.setAttribute('class', 'custom-select-chevron');
  chevron.setAttribute('viewBox', '0 0 24 24');
  chevron.setAttribute('fill', 'none');
  chevron.setAttribute('stroke', 'currentColor');
  chevron.setAttribute('stroke-width', '2.5');
  chevron.setAttribute('stroke-linecap', 'round');
  chevron.setAttribute('stroke-linejoin', 'round');
  chevron.setAttribute('aria-hidden', 'true');
  const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  polyline.setAttribute('points', '6 9 12 15 18 9');
  chevron.appendChild(polyline);

  trigger.append(valueSpan, chevron);

  const menu = document.createElement('div');
  menu.className = 'custom-select-menu';
  menu.setAttribute('role', 'listbox');
  menu.tabIndex = -1;

  const optionButtons = [];
  let highlightedIndex = -1;

  function setHighlighted(index) {
    optionButtons.forEach((btn, idx) => {
      const isActive = idx === index;
      btn.classList.toggle('highlighted', isActive);
      if (isActive) {
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
    highlightedIndex = index;
  }

  function closeMenu() {
    wrapper.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
    setHighlighted(-1);
  }

  function openMenu() {
    wrapper.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    setHighlighted(-1);
  }

  trigger.addEventListener('click', () => {
    if (wrapper.classList.contains('open')) closeMenu();
    else openMenu();
  });

  wrapper.addEventListener('keydown', (e) => {
    const isOpen = wrapper.classList.contains('open');

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        openMenu();
        if (optionButtons.length > 0) setHighlighted(0);
      } else if (optionButtons.length > 0) {
        setHighlighted((highlightedIndex + 1) % optionButtons.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        openMenu();
        if (optionButtons.length > 0) setHighlighted(optionButtons.length - 1);
      } else if (optionButtons.length > 0) {
        setHighlighted((highlightedIndex - 1 + optionButtons.length) % optionButtons.length);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (isOpen && highlightedIndex >= 0 && optionButtons[highlightedIndex]) {
        e.preventDefault();
        optionButtons[highlightedIndex].click();
      } else if (document.activeElement === trigger) {
        e.preventDefault();
        if (isOpen) closeMenu();
        else openMenu();
      }
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeMenu();
      trigger.focus();
    } else if (e.key === 'Tab' && isOpen) {
      closeMenu();
    }
  });

  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) {
      closeMenu();
    }
  });

  const labelEl = selectEl.id ? document.querySelector(`label[for="${selectEl.id}"]`) : null;
  if (labelEl) {
    labelEl.addEventListener('click', (e) => {
      e.preventDefault();
      trigger.focus();
      openMenu();
    });
  }

  wrapper.append(trigger, menu);
  selectEl.insertAdjacentElement('afterend', wrapper);

  return {
    trigger,
    valueSpan,
    menu,
    optionButtons,
    setHighlighted,
    closeMenu
  };
}

function initCustomOrderDropdown(selectEl) {
  if (!selectEl) return;

  const rawPlaceholder = selectEl.options[0]?.text || 'Select a Star Scoop to add';
  const placeholderText = rawPlaceholder.replace(/^--+\s*|\s*--+$/g, '').trim() || 'Select a Star Scoop to add';

  const shell = createCustomSelectShell(selectEl, {
    triggerId: 'order-tier-custom-trigger',
    initialText: placeholderText,
    isPlaceholder: true
  });
  if (!shell) return;

  const { trigger, valueSpan, menu, optionButtons, setHighlighted, closeMenu } = shell;
  let feedbackTimer = null;

  const items = Array.from(selectEl.options)
    .filter(opt => opt.value)
    .map(opt => {
      const catalogItem = getCatalogItem(opt.value);
      const priceCents = toCents(opt.getAttribute('data-price') || catalogItem?.price || 0);
      const label = catalogItem?.name || opt.text.split(' - ')[0] || opt.text;
      return {
        value: opt.value,
        label,
        priceText: formatCents(priceCents),
        image: catalogItem?.image || 'images/the-lucky-star-scoop-box.jpeg'
      };
    });

  function pickOption(item) {
    closeMenu();
    selectEl.value = item.value;
    selectEl.dispatchEvent(new Event('change'));

    if (feedbackTimer) clearTimeout(feedbackTimer);
    trigger.classList.add('added');
    valueSpan.classList.remove('placeholder');
    valueSpan.textContent = `✓ Added ${item.label}`;
    feedbackTimer = setTimeout(() => {
      trigger.classList.remove('added');
      valueSpan.classList.add('placeholder');
      valueSpan.textContent = placeholderText;
      feedbackTimer = null;
    }, 1100);
  }

  items.forEach(item => {
    const optBtn = document.createElement('button');
    optBtn.type = 'button';
    optBtn.className = 'custom-select-option';
    optBtn.setAttribute('role', 'option');
    optBtn.setAttribute('data-value', item.value);

    const img = document.createElement('img');
    img.src = item.image;
    img.alt = '';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'custom-select-option-name';
    nameSpan.textContent = item.label;

    const priceSpan = document.createElement('span');
    priceSpan.className = 'custom-select-option-price';
    priceSpan.textContent = item.priceText;

    optBtn.append(img, nameSpan, priceSpan);
    const btnIndex = optionButtons.length;
    optBtn.addEventListener('mouseenter', () => setHighlighted(btnIndex));
    optBtn.addEventListener('click', () => pickOption(item));

    optionButtons.push(optBtn);
    menu.appendChild(optBtn);
  });
}

/* ==========================================================================
   Order Calculator & Venmo Note Generator
   ========================================================================== */
function initOrderCalculator() {
  const scoopSelect = document.getElementById('order-tier-select');
  initCustomOrderDropdown(scoopSelect);

  const nameInput = document.getElementById('customer-name');
  const packagingVideoCheck = document.getElementById('addon-video');
  const receiptList = document.getElementById('order-receipt-list');
  const memoDisplay = document.getElementById('venmo-memo-display');
  const copyMemoBtn = document.getElementById('btn-copy-memo');
  const clearCartBtn = document.getElementById('btn-clear-cart');

  function updateOrder() {
    if (!receiptList || !memoDisplay) return;

    const { entries, addonVideo, totalCents, hasAnyLine } = getCartMetrics();
    const customerName = nameInput ? nameInput.value.trim() : '';

    if (packagingVideoCheck) {
      packagingVideoCheck.checked = addonVideo;
    }

    if (clearCartBtn) {
      clearCartBtn.style.display = hasAnyLine ? 'inline-flex' : 'none';
    }

    receiptList.innerHTML = '';

    if (!hasAnyLine) {
      const emptyLi = document.createElement('li');
      emptyLi.innerHTML = `<span>No items in your basket yet</span>`;
      receiptList.appendChild(emptyLi);

      const totalLi = document.createElement('li');
      totalLi.className = 'total-line';
      totalLi.innerHTML = `<span>Total:</span> <span>$0.00</span>`;
      receiptList.appendChild(totalLi);

      memoDisplay.textContent = '';
      return;
    }

    entries.forEach(entry => {
      const li = document.createElement('li');
      li.className = 'receipt-item';

      const info = document.createElement('div');
      info.className = 'receipt-item-info';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'receipt-item-name';
      nameSpan.textContent = entry.name;
      info.appendChild(nameSpan);

      if (entry.qty > 1) {
        const unitSpan = document.createElement('span');
        unitSpan.className = 'receipt-item-unit';
        unitSpan.textContent = `(${formatCents(entry.unitPriceCents)} each)`;
        info.appendChild(unitSpan);
      }

      const rightCol = document.createElement('div');
      rightCol.className = 'receipt-item-actions';

      const controls = createQtyControls(entry.id, entry.qty);
      const priceStrong = document.createElement('strong');
      priceStrong.className = 'receipt-item-price';
      priceStrong.textContent = formatCents(entry.lineTotalCents);

      rightCol.append(controls, priceStrong);
      li.append(info, rightCol);
      receiptList.appendChild(li);
    });

    if (addonVideo) {
      const li = document.createElement('li');
      li.className = 'receipt-item';

      const info = document.createElement('div');
      info.className = 'receipt-item-info';
      const nameSpan = document.createElement('span');
      nameSpan.className = 'receipt-item-name';
      nameSpan.textContent = 'Order Packaging Video';
      info.appendChild(nameSpan);

      const rightCol = document.createElement('div');
      rightCol.className = 'receipt-item-actions';

      const removeBtn = createRemoveButton(
        'Remove Order Packaging Video add-on',
        'Remove add-on',
        () => setAddonVideo(false)
      );

      const priceStrong = document.createElement('strong');
      priceStrong.className = 'receipt-item-price';
      priceStrong.textContent = '$1.00';

      rightCol.append(removeBtn, priceStrong);
      li.append(info, rightCol);
      receiptList.appendChild(li);
    }

    const totalLi = document.createElement('li');
    totalLi.className = 'total-line';
    totalLi.innerHTML = `<span>Total:</span> <span>${formatCents(totalCents)}</span>`;
    receiptList.appendChild(totalLi);

    const memoParts = entries.map(entry => (entry.qty > 1 ? `${entry.qty}x ${entry.name}` : entry.name));
    if (addonVideo) {
      memoParts.push('Order Packaging Video');
    }
    let memo = `The Lucky Star Scoop Order: ${memoParts.join(' + ')} (${formatCents(totalCents)})`;
    if (customerName) {
      memo += ` | For: ${customerName}`;
    }

    memoDisplay.textContent = memo;
  }

  registerCartRenderer(updateOrder);

  if (scoopSelect) {
    scoopSelect.addEventListener('change', () => {
      const selectedId = scoopSelect.value;
      if (selectedId) {
        addToCart(selectedId, 1);
        scoopSelect.value = '';
      }
    });
  }

  if (packagingVideoCheck) {
    packagingVideoCheck.addEventListener('change', () => {
      setAddonVideo(packagingVideoCheck.checked);
    });
  }

  if (nameInput) {
    nameInput.addEventListener('input', updateOrder);
    nameInput.addEventListener('change', updateOrder);
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', clearCart);
  }

  if (copyMemoBtn) {
    copyMemoBtn.addEventListener('click', () => {
      const memoText = memoDisplay.textContent.trim();
      if (!memoText) {
        alert('Please add at least one item to your basket first!');
        return;
      }
      navigator.clipboard.writeText(memoText).then(() => {
        const originalText = copyMemoBtn.innerHTML;
        copyMemoBtn.innerHTML = '✅ Copied to Clipboard!';
        setTimeout(() => {
          copyMemoBtn.innerHTML = originalText;
        }, 2000);
      }).catch(() => {
        alert('Memo copied: ' + memoText);
      });
    });
  }
}

/* ==========================================================================
   Product Card "Add to Cart" Buttons
   ========================================================================== */
function initProductCardButtons() {
  const buyButtons = document.querySelectorAll('.buy-btn[data-select-tier]');

  buyButtons.forEach(btn => {
    btn._originalText = btn.textContent;
    btn.addEventListener('click', () => {
      const targetValue = btn.getAttribute('data-select-tier');
      if (targetValue && addToCart(targetValue, 1)) {
        if (btn._feedbackTimer) {
          clearTimeout(btn._feedbackTimer);
        }
        btn.classList.add('added');
        btn.textContent = '✓ Added to Basket!';
        btn._feedbackTimer = setTimeout(() => {
          btn.classList.remove('added');
          btn.textContent = btn._originalText;
          btn._feedbackTimer = null;
        }, 1200);
      }
    });
  });
}
