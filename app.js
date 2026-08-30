/**
 * Alhazem Official Mega Store Controller
 * Amazon / Noon Style UI with 3D Hologram Viewer
 */

class AlhazemStore {
  constructor() {
    this.products = (typeof window !== "undefined" && window.ALHAZEM_PRODUCTS) || (typeof ALHAZEM_PRODUCTS !== "undefined" ? ALHAZEM_PRODUCTS : []);
    this.currency = "EGP";
    this.rateUSD = 48.5;
    this.cart = JSON.parse(localStorage.getItem("alhazem_amazon_cart") || "[]");

    this.calcState = {
      pos: 2,
      router: 1,
      ups: 1,
      scanner: 1
    };

    this.init();
  }

  init() {
    this.init3DEngine();
    this.startFlashTimer();
    this.renderCategorySections();
    this.updateCartUI();
    this.updateCalculator();
    this.bindEvents();
  }

  init3DEngine() {
    if (window.Alhazem3D) {
      try {
        this.scene3D = new window.Alhazem3D();
      } catch (e) {
        console.warn("3D engine warning:", e);
      }
    }
  }

  /* ── CURRENCY ── */
  formatPrice(egpPrice) {
    if (this.currency === "USD") {
      const usd = egpPrice / this.rateUSD;
      return `$${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `${egpPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} EGP`;
  }

  toggleCurrency() {
    this.currency = this.currency === "EGP" ? "USD" : "EGP";
    const tag = document.getElementById("currency-display-tag");
    if (tag) tag.innerText = this.currency;
    this.renderCategorySections();
    this.updateCartUI();
    this.updateCalculator();
  }

  /* ── FLASH TIMER ── */
  startFlashTimer() {
    let hours = 14, mins = 35, secs = 40;
    setInterval(() => {
      secs--;
      if (secs < 0) { secs = 59; mins--; }
      if (mins < 0) { mins = 59; hours--; }
      const hStr = String(hours).padStart(2, '0');
      const mStr = String(mins).padStart(2, '0');
      const sStr = String(secs).padStart(2, '0');
      const timerEl = document.getElementById("flash-deal-timer");
      if (timerEl) {
        timerEl.innerText = `${hStr}:${mStr}:${sStr}`;
      }
    }, 1000);
  }

  /* ── RENDER PRODUCTS BY SECTION ── */
  renderCategorySections() {
    if (!this.products || this.products.length === 0) {
      this.products = (typeof window !== "undefined" && window.ALHAZEM_PRODUCTS) || [];
    }

    this.renderSection("deals-products-container", null, 6);
    this.renderSection("pos-products-container", "POS Solutions", 6);
    this.renderSection("networking-products-container", "Networking", 6);
    this.renderSection("scanners-products-container", "Scanners", 6);
    this.renderSection("ups-products-container", "UPS Systems", 6);
    this.renderSection("printers-products-container", "Printers", 6);
  }

  renderSection(containerId, category, limit = 6) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let list = category ? this.products.filter(p => p.category === category) : [...this.products];
    if (list.length === 0) list = this.products.slice(0, limit);
    list = list.slice(0, limit);

    container.innerHTML = list.map(p => {
      const origPrice = p.priceEGP * 1.15;
      return `
        <div class="product-card" onclick="window.store.openModal(${p.id})">
          <span class="card-discount-badge">-15% OFF</span>
          <div class="card-img-wrap">
            <img src="${p.img}" alt="${p.name}" class="card-img" onerror="this.src='logo.png'"/>
          </div>
          <div class="card-brand">${p.brand}</div>
          <h4 class="card-name" title="${p.name}">${p.name}</h4>
          
          <div class="card-ratings">
            <span class="stars"><i class="fa fa-star"></i><i class="fa fa-star"></i><i class="fa fa-star"></i><i class="fa fa-star"></i><i class="fa fa-star-half-alt"></i></span>
            <span class="ratings-count">${p.reviewsCount || 42}</span>
          </div>

          <div class="prime-badge">
            <i class="fa fa-bolt"></i> FAST EXPRESS
          </div>

          <div class="price-row">
            <span class="current-price">${this.formatPrice(p.priceEGP)}</span>
            <span class="original-price">${this.formatPrice(origPrice)}</span>
          </div>

          <div class="delivery-tag">
            Get it by <strong>Tomorrow</strong> • Free Delivery
          </div>

          <div class="card-btn-row">
            <button class="btn-add-cart" onclick="event.stopPropagation(); window.store.addToCart(${p.id});">
              <i class="fa fa-shopping-cart"></i>
              <span>Add to Cart</span>
            </button>
            <button class="btn-quick-3d" title="View 3D Hologram" onclick="event.stopPropagation(); window.store.openModal(${p.id});">
              <i class="fa fa-cube"></i>
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  /* ── 3D QUICK VIEW MODAL ── */
  openModal(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById("product-modal");
    if (!modal) return;

    document.getElementById("modal-p-brand").innerText = product.brand;
    document.getElementById("modal-p-name").innerText = product.name;
    document.getElementById("modal-p-sku").innerText = `SKU: ${product.sku}`;
    document.getElementById("modal-p-price").innerText = this.formatPrice(product.priceEGP);
    document.getElementById("modal-p-odoo-link").href = product.link;

    const waMsg = encodeURIComponent(`Hello Alhazem, I would like to purchase: ${product.name} (${product.sku}) - Price: ${this.formatPrice(product.priceEGP)}`);
    document.getElementById("modal-p-whatsapp").href = `https://wa.me/201000000000?text=${waMsg}`;

    const specsContainer = document.getElementById("modal-p-specs");
    specsContainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #e2e8f0; font-size:0.85rem;">
        <span style="color:#64748b;">Category</span>
        <strong style="color:#0038b8;">${product.category}</strong>
      </div>
      <div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #e2e8f0; font-size:0.85rem;">
        <span style="color:#64748b;">Availability</span>
        <strong style="color:#007600;">In Stock (Immediate Dispatch)</strong>
      </div>
      <div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #e2e8f0; font-size:0.85rem;">
        <span style="color:#64748b;">Official Warranty</span>
        <strong style="color:#0f172a;">2 Years Authorized Coverage</strong>
      </div>
    `;

    modal.classList.add("open");

    if (this.scene3D) {
      try {
        this.scene3D.initModalViewer(product);
      } catch (e) {
        console.warn("Modal 3D viewer note:", e);
      }
    }

    document.getElementById("modal-p-add-cart").onclick = () => {
      this.addToCart(product.id);
      modal.classList.remove("open");
    };
  }

  closeModal() {
    document.getElementById("product-modal")?.classList.remove("open");
  }

  /* ── CART ── */
  addToCart(productId) {
    const p = this.products.find(item => item.id === productId);
    if (!p) return;

    const exist = this.cart.find(i => i.id === productId);
    if (exist) {
      exist.qty += 1;
    } else {
      this.cart.push({ id: p.id, qty: 1 });
    }

    localStorage.setItem("alhazem_amazon_cart", JSON.stringify(this.cart));
    this.updateCartUI();
    this.openCart();
  }

  removeFromCart(productId) {
    this.cart = this.cart.filter(i => i.id !== productId);
    localStorage.setItem("alhazem_amazon_cart", JSON.stringify(this.cart));
    this.updateCartUI();
  }

  updateQty(productId, delta) {
    const item = this.cart.find(i => i.id === productId);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        this.removeFromCart(productId);
        return;
      }
      localStorage.setItem("alhazem_amazon_cart", JSON.stringify(this.cart));
      this.updateCartUI();
    }
  }

  updateCartUI() {
    const badge = document.getElementById("header-cart-count");
    const count = this.cart.reduce((sum, i) => sum + i.qty, 0);
    if (badge) badge.innerText = count;

    const body = document.getElementById("cart-sidebar-items");
    const subtotalEl = document.getElementById("cart-sidebar-subtotal");
    if (!body || !subtotalEl) return;

    if (this.cart.length === 0) {
      body.innerHTML = `<div style="text-align:center; padding:3rem; color:#888;"><i class="fa fa-shopping-cart" style="font-size:3rem; opacity:0.3; margin-bottom:1rem;"></i><p>Your Shopping Cart is empty.</p></div>`;
      subtotalEl.innerText = this.formatPrice(0);
      return;
    }

    let subtotal = 0;
    body.innerHTML = this.cart.map(item => {
      const p = this.products.find(prod => prod.id === item.id);
      if (!p) return "";
      subtotal += p.priceEGP * item.qty;
      return `
        <div style="display:flex; gap:12px; padding:10px; border:1px solid #e2e8f0; border-radius:8px; align-items:center;">
          <img src="${p.img}" style="width:50px; height:50px; object-fit:contain;" onerror="this.src='logo.png'"/>
          <div style="flex-grow:1;">
            <h5 style="font-size:0.85rem; font-weight:700; line-height:1.2;">${p.name}</h5>
            <div style="font-weight:800; color:#0038b8; font-size:0.85rem;">${this.formatPrice(p.priceEGP)}</div>
            <div style="display:flex; align-items:center; gap:6px; margin-top:4px;">
              <button class="stepper-btn" style="background:#e2e8f0; color:#111;" onclick="window.store.updateQty(${p.id}, -1)">-</button>
              <span style="font-weight:700; font-size:0.85rem;">${item.qty}</span>
              <button class="stepper-btn" style="background:#e2e8f0; color:#111;" onclick="window.store.updateQty(${p.id}, 1)">+</button>
            </div>
          </div>
          <button style="border:none; background:transparent; color:#ef4444; cursor:pointer;" onclick="window.store.removeFromCart(${p.id})">
            <i class="fa fa-trash"></i>
          </button>
        </div>
      `;
    }).join("");

    subtotalEl.innerText = this.formatPrice(subtotal);
  }

  openCart() {
    document.getElementById("cart-sidebar")?.classList.add("open");
  }
  closeCart() {
    document.getElementById("cart-sidebar")?.classList.remove("open");
  }

  /* ── B2B ESTIMATOR ── */
  updateCalculator() {
    const prices = { pos: 3200, router: 35000, ups: 11550, scanner: 18500 };
    let total = 0;
    Object.keys(this.calcState).forEach(k => {
      const el = document.getElementById(`calc-val-${k}`);
      if (el) el.innerText = this.calcState[k];
      total += this.calcState[k] * prices[k];
    });
    const totalEl = document.getElementById("calc-total-box");
    if (totalEl) totalEl.innerText = this.formatPrice(total);
  }

  adjustCalc(key, delta) {
    if (this.calcState[key] !== undefined) {
      this.calcState[key] = Math.max(0, this.calcState[key] + delta);
      this.updateCalculator();
    }
  }

  /* ── SEARCH ── */
  handleSearch(query, category = "all") {
    if (!query.trim() && category === "all") return;
    const q = query.toLowerCase();
    const results = this.products.filter(p => {
      const matchCat = category === "all" || p.category === category;
      const matchQuery = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (results.length > 0) {
      this.openModal(results[0].id);
    } else {
      alert(`Found 0 results for "${query}" in category "${category}".`);
    }
  }

  bindEvents() {
    // 3D Parallax Tilt for Hero Product Card
    const heroCard = document.getElementById("hero-product-card");
    const heroSection = document.querySelector(".hero-wrapper");
    if (heroCard && heroSection) {
      heroSection.addEventListener("mousemove", (e) => {
        const rect = heroSection.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        heroCard.style.transform = `perspective(1000px) rotateY(${x * 20}deg) rotateX(${-y * 20}deg) scale3d(1.03, 1.03, 1.03)`;
      });
      heroSection.addEventListener("mouseleave", () => {
        heroCard.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)";
      });
    }

    document.getElementById("header-currency-toggle")?.addEventListener("click", () => this.toggleCurrency());
    document.getElementById("header-cart-trigger")?.addEventListener("click", () => this.openCart());
    document.getElementById("cart-close-btn")?.addEventListener("click", () => this.closeCart());

    document.getElementById("header-search-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("header-search-input").value;
      const cat = document.getElementById("header-search-category").value;
      this.handleSearch(val, cat);
    });

    document.getElementById("back-to-top-btn")?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.store = new AlhazemStore();
});
