/* ==========================================================================
   AVANTIS INFINITY MUSHROOM — SCRIPT.JS
   Vanilla JS only. Handles: nav, loader, reveal animations, particles,
   product data, cart (localStorage), cart/checkout pages, product detail,
   forms, ripple buttons, toast notifications.
   ========================================================================== */

/* ---------- Product catalogue (single source of truth) ---------- */
const PRODUCTS = [
  {
    id: "lions-mane",
    name: "Lion\u2019s Mane Extract",
    price: 1499,
    oldPrice: 1799,
    img: "images/lions-mane.jpg",
    tag: "Bestseller",
    benefit: "Sharpens focus and supports nerve growth for lasting cognitive clarity.",
    rating: 4.8,
    reviews: 214,
    benefits: [
      "Supports memory, focus and mental clarity",
      "Promotes nerve growth factor (NGF) production",
      "Eases everyday mental fatigue",
      "Non-habit forming, gentle on digestion"
    ],
    ingredients: "100% organic Lion\u2019s Mane (Hericium erinaceus) dual-extracted fruiting body, 30% polysaccharides. Vegetable capsule. No fillers, no additives.",
    usage: "Take 2 capsules daily with breakfast, or as directed by your practitioner. Best used consistently for 8+ weeks for full cognitive benefit."
  },
  {
    id: "reishi",
    name: "Reishi Vitality Blend",
    price: 1699,
    oldPrice: 1999,
    img: "images/reishi.jpg",
    tag: "Calm & Restore",
    benefit: "The 'Mushroom of Immortality' \u2014 eases stress and deepens restorative sleep.",
    rating: 4.9,
    reviews: 302,
    benefits: [
      "Calms the nervous system and reduces stress",
      "Supports deep, restorative sleep",
      "Strengthens long-term immune resilience",
      "Rich in triterpenes and beta-glucans"
    ],
    ingredients: "Organic Reishi (Ganoderma lucidum) dual-extracted fruiting body, 1:1 ratio, 15% beta-glucans. Vegetable capsule.",
    usage: "Take 2 capsules in the evening, 30 minutes before bed. Pairs well with a warm wind-down ritual."
  },
  {
    id: "cordyceps",
    name: "Cordyceps Performance Formula",
    price: 1799,
    oldPrice: 2099,
    img: "images/cordyceps.jpg",
    tag: "Peak Energy",
    benefit: "Fuels cellular energy and stamina for athletes and high performers.",
    rating: 4.7,
    reviews: 178,
    benefits: [
      "Boosts natural energy and endurance",
      "Supports oxygen utilisation during exercise",
      "Aids post-workout recovery",
      "Adaptogenic support for daily vitality"
    ],
    ingredients: "Organic Cordyceps militaris fruiting body extract, 40% polysaccharides. Vegetable capsule.",
    usage: "Take 2 capsules in the morning or 30 minutes pre-workout on an empty stomach."
  },
  {
    id: "turkey-tail",
    name: "Turkey Tail Immune Support",
    price: 1399,
    oldPrice: 1599,
    img: "images/turkey-tail.jpg",
    tag: "Immunity",
    benefit: "Rich in immune-modulating beta-glucans for daily protection.",
    rating: 4.8,
    reviews: 165,
    benefits: [
      "One of the richest natural sources of beta-glucans",
      "Supports gut microbiome diversity",
      "Modulates and strengthens immune response",
      "Gentle enough for daily long-term use"
    ],
    ingredients: "Organic Turkey Tail (Trametes versicolor) fruiting body extract, 25% polysaccharides. Vegetable capsule.",
    usage: "Take 2 capsules daily with a meal. Ideal alongside probiotic-rich foods."
  },
  {
    id: "chaga",
    name: "Chaga Antioxidant Reserve",
    price: 1599,
    oldPrice: 1849,
    img: "images/chaga.jpg",
    tag: "Antioxidant",
    benefit: "One of nature\u2019s densest antioxidant sources, for cellular defence.",
    rating: 4.6,
    reviews: 121,
    benefits: [
      "Exceptionally high in antioxidants (ORAC value)",
      "Supports skin radiance from within",
      "Helps combat everyday oxidative stress",
      "Supports healthy inflammatory response"
    ],
    ingredients: "Wild-harvested Chaga (Inonotus obliquus) sclerotia extract, 20% polysaccharides. Vegetable capsule.",
    usage: "Take 2 capsules daily, morning or evening, with water."
  },
  {
    id: "shiitake",
    name: "Shiitake Daily Wellness",
    price: 1299,
    oldPrice: 1499,
    img: "images/shiitake.jpg",
    tag: "Everyday",
    benefit: "A foundational daily tonic for whole-body wellness and vitality.",
    rating: 4.7,
    reviews: 98,
    benefits: [
      "Supports cardiovascular wellness",
      "Rich source of vitamin D2 and lentinan",
      "Supports healthy skin and collagen",
      "Gentle daily foundation mushroom"
    ],
    ingredients: "Organic Shiitake (Lentinula edodes) fruiting body extract, 20% polysaccharides. Vegetable capsule.",
    usage: "Take 2 capsules daily with any meal."
  }
];

const CART_KEY = "avantis_cart";
const money = n => "\u20B9" + n.toLocaleString("en-IN");

/* ---------- Cart storage helpers ---------- */
function getCart(){
  try{ return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch(e){ return []; }
}
function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}
function addToCart(id, qty = 1){
  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ id, qty });
  saveCart(cart);
  const product = PRODUCTS.find(p => p.id === id);
  if (product) showToast(`${product.name} added to cart`);
}
function removeFromCart(id){
  saveCart(getCart().filter(i => i.id !== id));
  renderCartPage();
}
function setQty(id, qty){
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, qty);
  saveCart(cart);
  renderCartPage();
}
function cartTotal(){
  return getCart().reduce((sum, item) => {
    const p = PRODUCTS.find(pr => pr.id === item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
}
function cartCount(){
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}
function updateCartCount(){
  document.querySelectorAll(".cart-count").forEach(el => el.textContent = cartCount());
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg){
  let toast = document.querySelector(".toast");
  if (!toast){
    toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i><span></span>`;
    document.body.appendChild(toast);
  }
  toast.querySelector("span").textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------- Loader ---------- */
function initLoader(){
  const loader = document.querySelector(".loader");
  if (!loader) return;
  window.addEventListener("load", () => {
    setTimeout(() => loader.classList.add("hide"), 400);
  });
  // fallback in case load already fired
  setTimeout(() => loader.classList.add("hide"), 1800);
}

/* ---------- Navbar ---------- */
function initNavbar(){
  const nav = document.querySelector(".navbar");
  if (!nav) return;
  const onScroll = () => {
    if (window.scrollY > 40) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const burger = document.querySelector(".nav-burger");
  const mobileMenu = document.querySelector(".mobile-menu");
  const closeBtn = document.querySelector(".mobile-close");
  if (burger && mobileMenu){
    burger.addEventListener("click", () => mobileMenu.classList.add("open"));
    closeBtn && closeBtn.addEventListener("click", () => mobileMenu.classList.remove("open"));
    mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => mobileMenu.classList.remove("open")));
  }
}

/* ---------- Reveal on scroll ---------- */
function initReveal(){
  const items = document.querySelectorAll(".reveal, .reveal-scale");
  if (!("IntersectionObserver" in window)){
    items.forEach(el => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
  items.forEach((el, i) => {
    el.style.setProperty("--i", i % 8);
    io.observe(el);
  });
}

/* ---------- Hero particles ---------- */
function initParticles(){
  const field = document.querySelector(".hero-particles");
  if (!field) return;
  const count = window.innerWidth < 760 ? 18 : 34;
  for (let i = 0; i < count; i++){
    const p = document.createElement("span");
    const left = Math.random() * 100;
    const size = 2 + Math.random() * 4;
    const duration = 10 + Math.random() * 14;
    const delay = Math.random() * 14;
    p.style.left = left + "%";
    p.style.width = size + "px";
    p.style.height = size + "px";
    p.style.animationDuration = duration + "s";
    p.style.animationDelay = delay + "s";
    field.appendChild(p);
  }
}

/* ---------- Button ripple ---------- */
function initRipple(){
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn) return;
    const circle = document.createElement("span");
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    circle.className = "ripple";
    circle.style.width = circle.style.height = size + "px";
    circle.style.left = (e.clientX - rect.left - size / 2) + "px";
    circle.style.top = (e.clientY - rect.top - size / 2) + "px";
    btn.appendChild(circle);
    setTimeout(() => circle.remove(), 650);
  });
}

/* ---------- Render: featured products (home) ---------- */
function renderFeatured(){
  const wrap = document.querySelector("[data-featured-products]");
  if (!wrap) return;
  const featured = PRODUCTS.slice(0, 3);
  wrap.innerHTML = featured.map(productCardHTML).join("");
  initReveal();
}

/* ---------- Render: full product grid ---------- */
function renderProductGrid(){
  const wrap = document.querySelector("[data-product-grid]");
  if (!wrap) return;
  wrap.innerHTML = PRODUCTS.map(productCardHTML).join("");
  initReveal();

  const filterBtns = document.querySelectorAll("[data-filter]");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      const filtered = filter === "all" ? PRODUCTS : PRODUCTS.filter(p => p.tag.toLowerCase().includes(filter));
      wrap.innerHTML = filtered.map(productCardHTML).join("");
      initReveal();
    });
  });
}

function productCardHTML(p, i){
  return `
  <div class="product-card reveal" style="--i:${i % 6}">
    <a href="product.html?id=${p.id}" class="product-media">
      <img src="${p.img}" alt="${p.name}" loading="lazy">
      <span class="product-tag">${p.tag}</span>
      <span class="quick-view">Quick View</span>
    </a>
    <div class="product-body">
      <a href="product.html?id=${p.id}"><h3>${p.name}</h3></a>
      <p class="product-benefit">${p.benefit}</p>
      <div class="product-footer">
        <span class="price"><span class="old">${money(p.oldPrice)}</span>${money(p.price)}</span>
        <button class="icon-btn" title="Add to cart" onclick="addToCart('${p.id}')"><i class="fa-solid fa-basket-shopping"></i></button>
      </div>
    </div>
  </div>`;
}

/* ---------- Product detail page ---------- */
function renderProductDetail(){
  const root = document.querySelector("[data-product-detail]");
  if (!root) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || PRODUCTS[0].id;
  const p = PRODUCTS.find(pr => pr.id === id) || PRODUCTS[0];
  document.title = `${p.name} \u2014 Avantis Infinity Mushroom`;

  root.innerHTML = `
    <div>
      <div class="pd-gallery-main reveal-scale in"><img src="${p.img}" alt="${p.name}" id="pd-main-img"></div>
      <div class="pd-thumbs">
        <button class="active" onclick="document.getElementById('pd-main-img').src='${p.img}'"><img src="${p.img}" alt=""></button>
        <button onclick="document.getElementById('pd-main-img').src='images/hero-mushrooms.jpg'"><img src="images/hero-mushrooms.jpg" alt=""></button>
        <button onclick="document.getElementById('pd-main-img').src='images/about-banner.jpg'"><img src="images/about-banner.jpg" alt=""></button>
      </div>
    </div>
    <div>
      <div class="eyebrow">${p.tag}</div>
      <h1 class="pd-title">${p.name}</h1>
      <div class="pd-rating">
        ${"\u2605".repeat(Math.round(p.rating))}${"\u2606".repeat(5 - Math.round(p.rating))}
        <span>${p.rating} (${p.reviews} reviews)</span>
      </div>
      <div class="pd-price"><span class="old" style="font-size:16px;">${money(p.oldPrice)}</span> ${money(p.price)}</div>
      <p>${p.benefit} Crafted in small batches using dual-extraction methods that preserve both water- and fat-soluble compounds for maximum bioavailability.</p>
      <div class="pd-qty-row">
        <div class="qty-control">
          <button onclick="pdChangeQty(-1)">\u2212</button>
          <input type="text" id="pd-qty" value="1" readonly>
          <button onclick="pdChangeQty(1)">+</button>
        </div>
        <button class="btn btn-primary" onclick="addToCart('${p.id}', parseInt(document.getElementById('pd-qty').value)); ">
          <i class="fa-solid fa-basket-shopping"></i> Add to Cart
        </button>
      </div>
      <div class="badge-row" style="justify-content:flex-start;">
        <span class="badge-pill"><i class="fa-solid fa-leaf"></i> Organic Certified</span>
        <span class="badge-pill"><i class="fa-solid fa-vial"></i> Lab Tested</span>
        <span class="badge-pill"><i class="fa-solid fa-truck"></i> Free Shipping</span>
      </div>

      <div class="pd-tabs">
        <button class="active" data-tab="benefits">Benefits</button>
        <button data-tab="ingredients">Ingredients</button>
        <button data-tab="usage">Usage</button>
        <button data-tab="reviews">Reviews</button>
      </div>
      <div class="pd-tab-panel active" data-panel="benefits">
        <ul>${p.benefits.map(b => `<li>${b}</li>`).join("")}</ul>
      </div>
      <div class="pd-tab-panel" data-panel="ingredients"><p>${p.ingredients}</p></div>
      <div class="pd-tab-panel" data-panel="usage"><p>${p.usage}</p></div>
      <div class="pd-tab-panel" data-panel="reviews">
        ${reviewHTML("Ananya R.", 5, "The clarity I feel by mid-morning is remarkable. Genuinely worth the investment.")}
        ${reviewHTML("Karthik M.", 5, "Packaging feels premium and the capsules are easy to build into my routine.")}
        ${reviewHTML("Priya S.", 4, "Took about three weeks to notice the difference, but it's now a daily staple.")}
      </div>
    </div>
  `;

  root.querySelectorAll(".pd-tabs button").forEach(btn => {
    btn.addEventListener("click", () => {
      root.querySelectorAll(".pd-tabs button").forEach(b => b.classList.remove("active"));
      root.querySelectorAll(".pd-tab-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      root.querySelector(`[data-panel="${btn.dataset.tab}"]`).classList.add("active");
    });
  });

  // related products
  const related = document.querySelector("[data-related-products]");
  if (related){
    related.innerHTML = PRODUCTS.filter(pr => pr.id !== p.id).slice(0, 3).map(productCardHTML).join("");
  }
  initReveal();
}
function pdChangeQty(delta){
  const input = document.getElementById("pd-qty");
  const val = Math.max(1, parseInt(input.value) + delta);
  input.value = val;
}
function reviewHTML(name, stars, text){
  return `<div style="padding:18px 0; border-bottom:1px dashed rgba(11,61,46,.12);">
    <div style="color:var(--gold); font-size:13px; margin-bottom:6px;">${"\u2605".repeat(stars)}${"\u2606".repeat(5-stars)}</div>
    <p style="margin-bottom:6px;">${text}</p>
    <span style="font-size:12px; color:var(--ink-soft);">${name}</span>
  </div>`;
}

/* ---------- Cart page ---------- */
function renderCartPage(){
  const wrap = document.querySelector("[data-cart-body]");
  if (!wrap) return;
  const cart = getCart();
  const empty = document.querySelector("[data-cart-empty]");
  const full = document.querySelector("[data-cart-full]");

  if (cart.length === 0){
    if (empty) empty.style.display = "block";
    if (full) full.style.display = "none";
    return;
  }
  if (empty) empty.style.display = "none";
  if (full) full.style.display = "grid";

  wrap.innerHTML = cart.map(item => {
    const p = PRODUCTS.find(pr => pr.id === item.id);
    if (!p) return "";
    return `
    <tr>
      <td>
        <div class="cart-product">
          <img src="${p.img}" alt="${p.name}">
          <div><h4>${p.name}</h4><span>${money(p.price)} each</span></div>
        </div>
      </td>
      <td>
        <div class="qty-control">
          <button onclick="setQty('${p.id}', ${item.qty - 1})">\u2212</button>
          <input type="text" value="${item.qty}" readonly>
          <button onclick="setQty('${p.id}', ${item.qty + 1})">+</button>
        </div>
      </td>
      <td>${money(p.price * item.qty)}</td>
      <td><button class="remove-btn" onclick="removeFromCart('${p.id}')"><i class="fa-solid fa-trash"></i> Remove</button></td>
    </tr>`;
  }).join("");

  const subtotal = cartTotal();
  const shipping = subtotal > 2500 || subtotal === 0 ? 0 : 99;
  const total = subtotal + shipping;
  const set = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };
  set("[data-subtotal]", money(subtotal));
  set("[data-shipping]", shipping === 0 ? "Free" : money(shipping));
  set("[data-total]", money(total));
}

/* ---------- Checkout page ---------- */
function renderCheckoutSummary(){
  const wrap = document.querySelector("[data-order-items]");
  if (!wrap) return;
  const cart = getCart();
  if (cart.length === 0){
    wrap.innerHTML = `<p style="color:var(--ink-soft); font-size:14px;">Your cart is empty. <a href="products.html" style="color:var(--teal); text-decoration:underline;">Browse products</a></p>`;
  } else {
    wrap.innerHTML = cart.map(item => {
      const p = PRODUCTS.find(pr => pr.id === item.id);
      if (!p) return "";
      return `<div class="order-item"><span>${p.name} \u00d7 ${item.qty}</span><span>${money(p.price * item.qty)}</span></div>`;
    }).join("");
  }
  const subtotal = cartTotal();
  const shipping = subtotal > 2500 || subtotal === 0 ? 0 : 99;
  const total = subtotal + shipping;
  const set = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };
  set("[data-co-subtotal]", money(subtotal));
  set("[data-co-shipping]", shipping === 0 ? "Free" : money(shipping));
  set("[data-co-total]", money(total));

  document.querySelectorAll(".payment-option").forEach(opt => {
    opt.addEventListener("click", () => {
      document.querySelectorAll(".payment-option").forEach(o => o.classList.remove("active"));
      opt.classList.add("active");
    });
  });

  const form = document.querySelector("[data-checkout-form]");
  if (form){
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (getCart().length === 0){ showToast("Your cart is empty"); return; }
      localStorage.removeItem(CART_KEY);
      updateCartCount();
      document.querySelector("[data-checkout-form-wrap]").style.display = "none";
      document.querySelector("[data-order-success]").style.display = "block";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

/* ---------- Generic contact / newsletter forms ---------- */
function initForms(){
  document.querySelectorAll("[data-newsletter-form]").forEach(form => {
    form.addEventListener("submit", e => {
      e.preventDefault();
      showToast("Welcome to the inner circle \u2014 check your inbox!");
      form.reset();
    });
  });
  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm){
    contactForm.addEventListener("submit", e => {
      e.preventDefault();
      showToast("Message sent \u2014 we\u2019ll reply within 24 hours");
      contactForm.reset();
    });
  }
}

/* ---------- Mycelium divider SVG injector ---------- */
function initMycelium(){
  document.querySelectorAll(".mycelium-divider").forEach(el => {
    el.innerHTML = `<svg viewBox="0 0 220 40" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 20 C 40 5, 60 35, 100 20 S 180 5, 220 20" stroke="var(--gold)" stroke-width="1" fill="none"/>
      <circle cx="20" cy="17" r="2.5" fill="var(--gold)"/>
      <circle cx="100" cy="20" r="3" fill="var(--gold)"/>
      <circle cx="180" cy="16" r="2.5" fill="var(--gold)"/>
      <circle cx="200" cy="22" r="2" fill="var(--gold)"/>
    </svg>`;
  });
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initLoader();
  initNavbar();
  initParticles();
  initRipple();
  initMycelium();
  updateCartCount();
  renderFeatured();
  renderProductGrid();
  renderProductDetail();
  renderCartPage();
  renderCheckoutSummary();
  initForms();
  initReveal();

  // set active nav link
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a, .mobile-menu a").forEach(a => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });
});
