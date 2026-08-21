/**
 * TAAM JEWELLERY & GIFTS - MAIN E-COMMERCE & INTERACTIVE APPLICATION LOGIC
 * Clean, fast, responsive e-commerce engine
 */

(function() {
  'use strict';

  // --- 1. PRODUCT DATABASE ---
  const PRODUCTS = [
    {
      id: 'tj-101',
      title: 'Aura 18K Anti-Tarnish Solitaire Ring',
      category: 'rings',
      price: 1499,
      originalPrice: 2499,
      image: 'assets/images/product-ring.jpg',
      badge: 'Anti-Tarnish 18K',
      rating: 5.0,
      reviews: 48,
      modelKey: 'ring',
      description: 'Hand-crafted with 18k PVD real gold plating on surgical titanium steel. 100% waterproof, sweatproof, and hypoallergenic. Features an ultra-brilliant zircon solitaire gemstone.'
    },
    {
      id: 'tj-102',
      title: 'Royal Emerald & Snake Chain Choker',
      category: 'necklaces',
      price: 1899,
      originalPrice: 2999,
      image: 'assets/images/product-necklace.jpg',
      badge: 'Bestseller',
      rating: 4.9,
      reviews: 62,
      modelKey: 'necklace',
      description: 'Lustrous emerald green crystal centerpiece enclosed in a braided 18K gold bezel, paired with a non-tarnish liquid gold snake chain.'
    },
    {
      id: 'tj-103',
      title: 'Handmade Velvet Bloom Luxury Hamper',
      category: 'hampers',
      price: 2499,
      originalPrice: 3899,
      image: 'assets/images/product-hamper.jpg',
      badge: 'Handcrafted Bloom',
      rating: 5.0,
      reviews: 94,
      modelKey: 'hamper',
      description: 'Signature TAAM gift hamper box containing handcrafted velvet pipe cleaner flower bouquet in blush pink & ivory, accompanied by an 18K anti-tarnish jewellery set.'
    },
    {
      id: 'tj-104',
      title: 'Luxe Tennis & Sleek Bangle Duo',
      category: 'bracelets',
      price: 1699,
      originalPrice: 2799,
      image: 'assets/images/product-bracelet.jpg',
      badge: 'Waterproof',
      rating: 4.9,
      reviews: 37,
      modelKey: 'bracelet',
      description: 'Pairing an 18K gold tennis bracelet lined with sparkling stones with a sleek minimalist cuff. Waterproof and daily-wear safe.'
    },
    {
      id: 'tj-105',
      title: 'Pearl Drop Chunky Gold Hoops',
      category: 'earrings',
      price: 1299,
      originalPrice: 1999,
      image: 'assets/images/product-earrings.jpg',
      badge: 'Hypoallergenic',
      rating: 4.8,
      reviews: 29,
      modelKey: 'earrings',
      description: 'Chunky 18K gold plated hoops adorned with freshwater baroque pearls and micro-pave crystals. Feather-light for sensitive ears.'
    },
    {
      id: 'tj-106',
      title: 'Signature TAAM Floral & Jewel Box',
      category: 'hampers',
      price: 2899,
      originalPrice: 4200,
      image: 'assets/images/hero-banner.jpg',
      badge: 'Gift Edition',
      rating: 5.0,
      reviews: 112,
      modelKey: 'hamper',
      description: 'The ultimate bespoke gifting set. Features handmade forever blooms, an anti-tarnish necklace and ring set, satin ribbons, and a personalized wax-sealed note.'
    }
  ];

  // State
  let cart = JSON.parse(localStorage.getItem('taam_cart') || '[]');
  let wishlist = JSON.parse(localStorage.getItem('taam_wishlist') || '[]');
  let currentCurrency = 'INR';
  let currencyRate = 1;

  // Hamper Builder State
  let hamperConfig = {
    jewel: { id: 'tj-101', name: 'Solitaire Anti-Tarnish Ring', price: 1499 },
    bloom: { id: 'bloom-rose', name: 'Handmade Pastel Rose Bouquet', price: 599 },
    box: { id: 'box-ivory', name: 'Signature Alabaster & Gold Box', price: 399 },
    customNote: 'Wishing you endless joy and sparkling moments!'
  };

  // Spotlight Metadata
  const spotlightData = {
    'ring': {
      id: 'tj-101',
      title: 'Aura 18K Anti-Tarnish Solitaire',
      price: 1499,
      oldPrice: 2499,
      reviews: '(48 Verified Reviews)',
      image: 'assets/images/product-ring.jpg',
      desc: 'Engineered with surgical titanium steel and multi-layer 18K gold PVD plating. Resistant to water, sweat, perfume, and oxidation.'
    },
    'necklace': {
      id: 'tj-102',
      title: 'Royal Emerald & Snake Chain Choker',
      price: 1899,
      oldPrice: 2999,
      reviews: '(62 Verified Reviews)',
      image: 'assets/images/product-necklace.jpg',
      desc: 'Lustrous emerald green crystal centerpiece enclosed in a braided 18K gold bezel, paired with a non-tarnish liquid gold snake chain.'
    },
    'bracelet': {
      id: 'tj-104',
      title: 'Luxe Tennis & Sleek Bangle Duo',
      price: 1699,
      oldPrice: 2799,
      reviews: '(37 Verified Reviews)',
      image: 'assets/images/product-bracelet.jpg',
      desc: 'Pairing an 18K gold tennis bracelet lined with sparkling stones with a sleek minimalist cuff. Waterproof and daily-wear safe.'
    },
    'hamper': {
      id: 'tj-103',
      title: 'Handmade Velvet Bloom & Pearl Jewel',
      price: 2499,
      oldPrice: 3899,
      reviews: '(94 Verified Reviews)',
      image: 'assets/images/product-hamper.jpg',
      desc: 'Signature keepsake crafted with plush velvet pipe cleaner petals, a freshwater core pearl, and non-tarnish 18K gold stem.'
    }
  };
  let currentSpotlightKey = 'ring';

  // --- 2. INITIALIZE DOM ---
  document.addEventListener('DOMContentLoaded', () => {
    renderProductsGrid('all');
    setupCategoryFilters();
    updateCartUI();
    updateWishlistBadge();
    setupHamperBuilder();
    setupNavbarScroll();
    setupCurrencySwitcher();
    setupSearchFilter();
  });

  // --- 3. NAVBAR SCROLL EFFECT ---
  function setupNavbarScroll() {
    const navbar = document.querySelector('.taam-navbar');
    if (!navbar) return;
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  // --- 4. PRODUCT GRID RENDERING ---
  function renderProductsGrid(categoryFilter) {
    const container = document.getElementById('taam-products-grid');
    if (!container) return;

    const filtered = categoryFilter === 'all' 
      ? PRODUCTS 
      : PRODUCTS.filter(p => p.category === categoryFilter);

    container.innerHTML = filtered.map(p => {
      const isWishlisted = wishlist.includes(p.id);
      const displayPrice = formatCurrency(p.price);
      const displayOldPrice = formatCurrency(p.originalPrice);

      return `
        <div class="col-lg-4 col-md-6 mb-4" data-category="${p.category}">
          <div class="product-card-luxury" data-id="${p.id}">
            <span class="product-badge-tarnish"><i class="bi bi-shield-check me-1"></i>${p.badge}</span>
            <button class="product-wishlist-toggle ${isWishlisted ? 'active' : ''}" onclick="toggleWishlist('${p.id}')" aria-label="Add to Wishlist">
              <i class="bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'}"></i>
            </button>
            <div class="product-image-box">
              <img src="${p.image}" alt="${p.title}" loading="lazy">
              <div class="product-quick-actions">
                <button class="quick-action-btn" onclick="openQuickView('${p.id}')">
                  <i class="bi bi-eye"></i> Quick View
                </button>
                <button class="quick-action-btn" onclick="addToCart('${p.id}')">
                  <i class="bi bi-bag-plus"></i> Add to Bag
                </button>
              </div>
            </div>
            <div class="product-body-content">
              <span class="product-category-sub">${p.category}</span>
              <h5 class="product-name-title">${p.title}</h5>
              <div class="product-rating-stars">
                ${'<i class="bi bi-star-fill"></i>'.repeat(Math.floor(p.rating))}
                <span class="ms-1 text-muted">(${p.reviews})</span>
              </div>
              <div class="product-price-row">
                <div>
                  <span class="product-price-current">${displayPrice}</span>
                  <span class="product-price-old">${displayOldPrice}</span>
                </div>
                <button class="add-cart-mini-btn" onclick="addToCart('${p.id}')" aria-label="Add to cart">
                  <i class="bi bi-bag-plus"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function setupCategoryFilters() {
    const filterBtns = document.querySelectorAll('.filter-pill-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.getAttribute('data-filter');
        renderProductsGrid(cat);
      });
    });
  }

  window.filterProductsCategory = function(cat) {
    const filterBtns = document.querySelectorAll('.filter-pill-btn');
    filterBtns.forEach(b => {
      if (b.getAttribute('data-filter') === cat) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
    renderProductsGrid(cat);
    const prodSection = document.getElementById('taam-products');
    if (prodSection) {
      prodSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // --- 5. SPOTLIGHT PIECE SWITCHER ---
  window.switchSpotlightProduct = function(type) {
    const data = spotlightData[type];
    if (!data) return;
    currentSpotlightKey = type;

    // Update active button
    document.querySelectorAll('.type-switch-btn').forEach(b => {
      if (b.getAttribute('data-type') === type) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });

    const imgEl = document.getElementById('spotlight-main-img');
    const titleEl = document.getElementById('spotlight-title');
    const priceEl = document.getElementById('spotlight-price');
    const oldPriceEl = document.getElementById('spotlight-oldprice');
    const reviewsEl = document.getElementById('spotlight-reviews');
    const descEl = document.getElementById('spotlight-desc');

    if (imgEl) {
      imgEl.style.opacity = '0.3';
      setTimeout(() => {
        imgEl.src = data.image;
        imgEl.style.opacity = '1';
      }, 150);
    }
    if (titleEl) titleEl.textContent = data.title;
    if (priceEl) priceEl.textContent = formatCurrency(data.price);
    if (oldPriceEl) oldPriceEl.textContent = formatCurrency(data.oldPrice);
    if (reviewsEl) reviewsEl.textContent = data.reviews;
    if (descEl) descEl.textContent = data.desc;
  };

  window.addSpotlightToCart = function() {
    const data = spotlightData[currentSpotlightKey];
    if (data) {
      addToCart(data.id);
    }
  };

  window.toggleSpotlightWishlist = function() {
    const data = spotlightData[currentSpotlightKey];
    if (data) {
      toggleWishlist(data.id);
    }
  };

  // --- 6. SHOPPING CART SYSTEM ---
  window.addToCart = function(productId, customVariant) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const variantName = customVariant || '18K Gold Plated';
    const existingIndex = cart.findIndex(item => item.id === productId && item.variant === variantName);

    if (existingIndex > -1) {
      cart[existingIndex].qty += 1;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        variant: variantName,
        qty: 1
      });
    }

    saveCart();
    updateCartUI();
    showToast(`Added "${product.title}" to cart!`);

    // Open Cart Drawer
    const cartDrawerEl = document.getElementById('taamCartDrawer');
    if (cartDrawerEl && typeof bootstrap !== 'undefined') {
      const bsOffcanvas = bootstrap.Offcanvas.getOrCreateInstance(cartDrawerEl);
      bsOffcanvas.show();
    }
  };

  window.updateCartQty = function(index, change) {
    if (!cart[index]) return;
    cart[index].qty += change;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
    updateCartUI();
  };

  window.removeCartItem = function(index) {
    if (!cart[index]) return;
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
    showToast('Item removed from cart');
  };

  function saveCart() {
    localStorage.setItem('taam_cart', JSON.stringify(cart));
  }

  function updateCartUI() {
    const cartCountBadges = document.querySelectorAll('.cart-count-badge');
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCountBadges.forEach(b => b.textContent = totalCount);

    const itemsContainer = document.getElementById('cart-items-wrapper');
    const subtotalEl = document.getElementById('cart-subtotal-val');
    if (!itemsContainer) return;

    if (cart.length === 0) {
      itemsContainer.innerHTML = `
        <div class="text-center py-5">
          <i class="bi bi-bag-heart text-muted" style="font-size: 3.5rem;"></i>
          <h6 class="mt-3 font-serif">Your shopping bag is empty</h6>
          <p class="text-muted small">Discover our anti-tarnish waterproof pieces & handmade blooms</p>
          <a href="#taam-products" class="btn btn-taam-primary btn-sm mt-2" data-bs-dismiss="offcanvas">Start Shopping</a>
        </div>
      `;
      if (subtotalEl) subtotalEl.textContent = formatCurrency(0);
      return;
    }

    let subtotal = 0;
    itemsContainer.innerHTML = cart.map((item, idx) => {
      const itemTotal = item.price * item.qty;
      subtotal += itemTotal;
      return `
        <div class="cart-item-card">
          <img src="${item.image}" alt="${item.title}" class="cart-item-img">
          <div class="cart-item-info">
            <h6 class="cart-item-title">${item.title}</h6>
            <div class="cart-item-variant">${item.variant}</div>
            <div class="d-flex align-items-center justify-content-between">
              <div class="cart-qty-ctrl">
                <button class="cart-qty-btn" onclick="updateCartQty(${idx}, -1)">-</button>
                <span class="cart-qty-val">${item.qty}</span>
                <button class="cart-qty-btn" onclick="updateCartQty(${idx}, 1)">+</button>
              </div>
              <span class="cart-item-price">${formatCurrency(itemTotal)}</span>
            </div>
          </div>
          <button class="cart-item-remove" onclick="removeCartItem(${idx})" aria-label="Remove item">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      `;
    }).join('');

    if (subtotalEl) {
      subtotalEl.textContent = formatCurrency(subtotal);
    }
  }

  // --- 7. WISHLIST SYSTEM ---
  window.toggleWishlist = function(productId) {
    const idx = wishlist.indexOf(productId);
    if (idx > -1) {
      wishlist.splice(idx, 1);
      showToast('Removed from your wishlist');
    } else {
      wishlist.push(productId);
      showToast('Added to your wishlist ❤️');
    }
    localStorage.setItem('taam_wishlist', JSON.stringify(wishlist));
    updateWishlistBadge();
    const currentActiveFilter = document.querySelector('.filter-pill-btn.active')?.getAttribute('data-filter') || 'all';
    renderProductsGrid(currentActiveFilter);
  };

  function updateWishlistBadge() {
    const badges = document.querySelectorAll('.wishlist-count-badge');
    badges.forEach(b => b.textContent = wishlist.length);
  }

  // --- 8. QUICK VIEW MODAL ---
  window.openQuickView = function(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const modalTitle = document.getElementById('qv-title');
    const modalImage = document.getElementById('qv-image');
    const modalPrice = document.getElementById('qv-price');
    const modalOldPrice = document.getElementById('qv-oldprice');
    const modalDesc = document.getElementById('qv-desc');
    const modalBtn = document.getElementById('qv-add-btn');

    if (modalTitle) modalTitle.textContent = product.title;
    if (modalImage) modalImage.src = product.image;
    if (modalPrice) modalPrice.textContent = formatCurrency(product.price);
    if (modalOldPrice) modalOldPrice.textContent = formatCurrency(product.originalPrice);
    if (modalDesc) modalDesc.textContent = product.description;
    if (modalBtn) {
      modalBtn.onclick = () => {
        addToCart(product.id);
        const qvModalEl = document.getElementById('taamQuickViewModal');
        if (qvModalEl && typeof bootstrap !== 'undefined') {
          bootstrap.Modal.getInstance(qvModalEl)?.hide();
        }
      };
    }

    const qvModalEl = document.getElementById('taamQuickViewModal');
    if (qvModalEl && typeof bootstrap !== 'undefined') {
      const modal = new bootstrap.Modal(qvModalEl);
      modal.show();
    }
  };

  // --- 9. "BUILD YOUR CUSTOM GIFT HAMPER" INTERACTIVE BUILDER ---
  function setupHamperBuilder() {
    const stepTabs = document.querySelectorAll('.builder-step-tab');
    const stepPanes = document.querySelectorAll('.builder-step-pane');

    stepTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetStep = tab.getAttribute('data-step');
        stepTabs.forEach(t => t.classList.remove('active'));
        stepPanes.forEach(p => p.classList.add('d-none'));

        tab.classList.add('active');
        document.getElementById(`step-pane-${targetStep}`)?.classList.remove('d-none');
      });
    });

    document.querySelectorAll('.builder-choice-card').forEach(card => {
      card.addEventListener('click', () => {
        const type = card.getAttribute('data-type');
        const id = card.getAttribute('data-id');
        const name = card.getAttribute('data-name');
        const price = parseFloat(card.getAttribute('data-price'));

        card.parentElement.querySelectorAll('.builder-choice-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');

        if (type === 'jewel') hamperConfig.jewel = { id, name, price };
        if (type === 'bloom') hamperConfig.bloom = { id, name, price };
        if (type === 'box') hamperConfig.box = { id, name, price };

        updateHamperSummary();
      });
    });

    const noteInput = document.getElementById('hamper-custom-note-input');
    if (noteInput) {
      noteInput.addEventListener('input', (e) => {
        hamperConfig.customNote = e.target.value;
        const noteSummary = document.getElementById('summary-custom-note');
        if (noteSummary) {
          noteSummary.textContent = hamperConfig.customNote || 'No custom note added.';
        }
      });
    }

    updateHamperSummary();
  }

  function updateHamperSummary() {
    const jewelName = document.getElementById('summary-jewel-name');
    const jewelPrice = document.getElementById('summary-jewel-price');
    const bloomName = document.getElementById('summary-bloom-name');
    const bloomPrice = document.getElementById('summary-bloom-price');
    const boxName = document.getElementById('summary-box-name');
    const boxPrice = document.getElementById('summary-box-price');
    const totalPrice = document.getElementById('summary-total-price');

    if (jewelName) jewelName.textContent = hamperConfig.jewel.name;
    if (jewelPrice) jewelPrice.textContent = formatCurrency(hamperConfig.jewel.price);
    if (bloomName) bloomName.textContent = hamperConfig.bloom.name;
    if (bloomPrice) bloomPrice.textContent = formatCurrency(hamperConfig.bloom.price);
    if (boxName) boxName.textContent = hamperConfig.box.name;
    if (boxPrice) boxPrice.textContent = formatCurrency(hamperConfig.box.price);

    const total = hamperConfig.jewel.price + hamperConfig.bloom.price + hamperConfig.box.price;
    if (totalPrice) totalPrice.textContent = formatCurrency(total);
  }

  window.addCustomHamperToCart = function() {
    const total = hamperConfig.jewel.price + hamperConfig.bloom.price + hamperConfig.box.price;
    const hamperItem = {
      id: 'custom-hamper-' + Date.now(),
      title: `Custom Gift Hamper (${hamperConfig.bloom.name})`,
      price: total,
      image: 'assets/images/product-hamper.jpg',
      variant: `Jewel: ${hamperConfig.jewel.name} | Note: "${hamperConfig.customNote.substring(0, 25)}..."`,
      qty: 1
    };

    cart.push(hamperItem);
    saveCart();
    updateCartUI();
    showToast('Your custom gift hamper was added to your bag! 🎁');

    const cartDrawerEl = document.getElementById('taamCartDrawer');
    if (cartDrawerEl && typeof bootstrap !== 'undefined') {
      const bsOffcanvas = bootstrap.Offcanvas.getOrCreateInstance(cartDrawerEl);
      bsOffcanvas.show();
    }
  };

  // --- 10. DIRECT WHATSAPP ORDER GENERATOR ---
  window.openWhatsAppCheckout = function() {
    if (cart.length === 0) {
      showToast('Your bag is empty! Add products first.');
      return;
    }

    // Update modal summary values
    const modalTotal = document.getElementById('checkout-modal-total');
    const badgeText = document.querySelector('.cart-count-badge-text');
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    if (modalTotal) modalTotal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    if (badgeText) badgeText.textContent = `${totalCount} ${totalCount === 1 ? 'item' : 'items'}`;

    // Close cart drawer if open
    const cartDrawerEl = document.getElementById('taamCartDrawer');
    if (cartDrawerEl && typeof bootstrap !== 'undefined') {
      bootstrap.Offcanvas.getInstance(cartDrawerEl)?.hide();
    }

    const checkoutModalEl = document.getElementById('taamCheckoutModal');
    if (checkoutModalEl && typeof bootstrap !== 'undefined') {
      const modal = new bootstrap.Modal(checkoutModalEl);
      modal.show();
    }
  };

  window.sendWhatsAppOrder = function(event) {
    if (event) event.preventDefault();

    if (cart.length === 0) {
      showToast('Your cart is empty.');
      return;
    }

    const name = document.getElementById('cust-name')?.value?.trim() || 'Valued Customer';
    const phone = document.getElementById('cust-phone')?.value?.trim() || '';
    const house = document.getElementById('cust-house')?.value?.trim() || '';
    const street = document.getElementById('cust-street')?.value?.trim() || '';
    const city = document.getElementById('cust-city')?.value?.trim() || '';
    const state = document.getElementById('cust-state')?.value?.trim() || '';
    const pincode = document.getElementById('cust-pincode')?.value?.trim() || '';
    const notes = document.getElementById('cust-notes')?.value?.trim() || '';

    const fullAddress = `${house}, ${street}, ${city}, ${state} - ${pincode}`;

    let total = 0;
    const itemList = cart.map((item, idx) => {
      const lineTotal = item.price * item.qty;
      total += lineTotal;
      return `${idx + 1}. ${item.title} (${item.variant})\n   • Qty: ${item.qty} | Price: ₹${lineTotal.toLocaleString('en-IN')}`;
    }).join('\n\n');

    const messageText = 
      `*NEW ORDER - TAAM JEWELLERY & GIFTS*\n` +
      `----------------------------------------\n` +
      `*CUSTOMER DETAILS:*\n` +
      `• Name: ${name}\n` +
      `• WhatsApp Number: ${phone}\n\n` +
      `*DELIVERY ADDRESS:*\n` +
      `• ${fullAddress}\n\n` +
      (notes !== '' ? `*GIFT NOTE / SPECIAL INSTRUCTION:*\n"${notes}"\n\n` : '') +
      `*ORDERED ITEMS:*\n` +
      `${itemList}\n\n` +
      `----------------------------------------\n` +
      `*GRAND TOTAL PAYABLE:* ₹${total.toLocaleString('en-IN')}\n` +
      `----------------------------------------\n\n` +
      `Please confirm my order and share payment details (UPI/Bank/COD). Thank you!`;

    const whatsappNumber = '919975651624';
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(messageText)}`;

    // Open WhatsApp in new tab
    window.open(whatsappUrl, '_blank');

    // Make cart empty after sending details
    cart = [];
    saveCart();
    updateCartUI();
    updateWishlistBadge();

    // Reset form & close modal
    const form = document.querySelector('#taamCheckoutModal form');
    if (form) form.reset();

    const checkoutModalEl = document.getElementById('taamCheckoutModal');
    if (checkoutModalEl && typeof bootstrap !== 'undefined') {
      bootstrap.Modal.getInstance(checkoutModalEl)?.hide();
    }

    showToast('Order details sent to WhatsApp! Your bag has been emptied. ✨');
  };

  // --- 11. CURRENCY FORMATTER & SWITCHER ---
  function setupCurrencySwitcher() {
    const currencySelect = document.getElementById('currency-selector');
    if (!currencySelect) return;

    currencySelect.addEventListener('change', (e) => {
      currentCurrency = e.target.value;
      currencyRate = currentCurrency === 'USD' ? 0.012 : 1;
      const currentActiveFilter = document.querySelector('.filter-pill-btn.active')?.getAttribute('data-filter') || 'all';
      renderProductsGrid(currentActiveFilter);
      updateCartUI();
      updateHamperSummary();
      updateHamperOptionCardsCurrency();
      
      // Update spotlight price
      if (typeof window.switchSpotlightProduct === 'function') {
        window.switchSpotlightProduct(currentSpotlightKey);
      }

      showToast(`Currency changed to ${currentCurrency}`);
    });
  }

  function updateHamperOptionCardsCurrency() {
    document.querySelectorAll('.builder-choice-card').forEach(card => {
      const priceVal = parseFloat(card.getAttribute('data-price'));
      const priceTag = card.querySelector('.choice-price');
      if (priceTag && !isNaN(priceVal)) {
        priceTag.textContent = formatCurrency(priceVal);
      }
    });
  }

  function formatCurrency(inrAmount) {
    if (currentCurrency === 'USD') {
      const usdVal = (inrAmount * 0.012).toFixed(2);
      return `$${usdVal}`;
    }
    return `₹${inrAmount.toLocaleString('en-IN')}`;
  }
  window.formatCurrencyGlobal = formatCurrency;

  // --- 12. LIVE SEARCH OVERLAY ---
  function setupSearchFilter() {
    const searchInput = document.getElementById('taam-main-search-input');
    const searchResults = document.getElementById('search-results-list');
    if (!searchInput || !searchResults) return;

    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      if (!q) {
        searchResults.innerHTML = '<p class="text-muted text-center py-4">Type to search jewellery, anti-tarnish sets, or handmade blooms...</p>';
        return;
      }

      const matches = PRODUCTS.filter(p => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));

      if (matches.length === 0) {
        searchResults.innerHTML = '<p class="text-muted text-center py-4">No matching products found.</p>';
        return;
      }

      searchResults.innerHTML = matches.map(p => `
        <div class="d-flex align-items-center justify-content-between p-3 border-bottom search-result-item" onclick="openQuickView('${p.id}')" style="cursor:pointer;">
          <div class="d-flex align-items-center gap-3">
            <img src="${p.image}" alt="${p.title}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover;">
            <div>
              <h6 class="mb-0">${p.title}</h6>
              <small class="text-muted">${p.category.toUpperCase()} • ${formatCurrency(p.price)}</small>
            </div>
          </div>
          <i class="bi bi-chevron-right text-muted"></i>
        </div>
      `).join('');
    });
  }

  // --- 13. TOAST NOTIFICATION UTILITY ---
  function showToast(msg) {
    let container = document.querySelector('.taam-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'taam-toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'taam-toast';
    toast.innerHTML = `<i class="bi bi-stars"></i><span>${msg}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      setTimeout(() => toast.remove(), 400);
    }, 2800);
  }
  window.showToast = showToast;

})();
