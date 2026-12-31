/* ==========================================================================
   PintuPotret.id — Interactive Client Logic
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.PINTUPOTRET_DATA;
  if (!DATA) return;

  /* State */
  const activePricelist = DATA.pricelist.filter((c) => c.active !== false);
  let activePortfolioFilter = "all";
  let activePriceCategory = activePricelist[0].id;
  let visiblePortfolioItems = [];
  let lightboxIndex = 0;

  /* Elements */
  const navToggle = document.getElementById("navToggle");
  const navMobile = document.getElementById("navMobile");
  const portfolioTabsEl = document.getElementById("portfolioTabs");
  const portfolioGridEl = document.getElementById("portfolioGrid");
  const videoBlockEl = document.getElementById("videoBlock");
  const videoGridEl = document.getElementById("videoGrid");
  const priceTabsEl = document.getElementById("priceTabs");
  const priceContentEl = document.getElementById("priceContent");
  const flowTrackEl = document.getElementById("flowTrack");
  const faqListEl = document.getElementById("faqList");
  const bookingForm = document.getElementById("bookingForm");
  const bfKategori = document.getElementById("bfKategori");
  const bfPaket = document.getElementById("bfPaket");

  /* Lightbox elements */
  const lightbox = document.getElementById("lightbox");
  const lbImage = document.getElementById("lbImage");
  const lbCode = document.getElementById("lbCode");
  const lbTitle = document.getElementById("lbTitle");
  const lbCounter = document.getElementById("lbCounter");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");

  /* --------------------------------------------------------------------------
     1. Mobile Navigation
     -------------------------------------------------------------------------- */
  if (navToggle && navMobile) {
    navToggle.addEventListener("click", () => {
      const open = navMobile.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.textContent = open ? "TUTUP ×" : "MENU +";
    });

    navMobile.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMobile.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.textContent = "MENU +";
      });
    });
  }

  /* --------------------------------------------------------------------------
     2. Portfolio Filter Tabs + Editorial Mixed-Ratio Grid
     -------------------------------------------------------------------------- */
  function renderPortfolioTabs() {
    const activeCats = DATA.portfolioCategories.filter((c) => c.active);
    portfolioTabsEl.innerHTML = "";

    activeCats.forEach((cat) => {
      const count =
        cat.id === "all"
          ? DATA.portfolioItems.length
          : DATA.portfolioItems.filter((item) => item.category === cat.id).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn" + (cat.id === activePortfolioFilter ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat.id === activePortfolioFilter));
      btn.innerHTML = `${cat.label}<span class="tab-count">[${String(count).padStart(2, "0")}]</span>`;

      btn.addEventListener("click", () => {
        activePortfolioFilter = cat.id;
        renderPortfolioTabs();
        renderPortfolioGrid();
      });

      portfolioTabsEl.appendChild(btn);
    });
  }

  function renderPortfolioGrid() {
    visiblePortfolioItems =
      activePortfolioFilter === "all"
        ? DATA.portfolioItems
        : DATA.portfolioItems.filter((item) => item.category === activePortfolioFilter);

    portfolioGridEl.innerHTML = "";

    visiblePortfolioItems.forEach((item, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `portfolio-card is-${item.orientation}`;
      card.setAttribute("aria-label", `Buka pratinjau ${item.title}`);

      card.innerHTML = `
        <div class="portfolio-media">
          <img
            src="${item.src}"
            alt="${item.title} — ${item.categoryLabel}"
            width="${item.width}"
            height="${item.height}"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div class="portfolio-meta">
          <div class="portfolio-meta-left">
            <span class="portfolio-code">${item.code}</span>
            <span class="portfolio-title">${item.title}</span>
          </div>
          <span class="portfolio-cat">${item.categoryLabel}</span>
        </div>
      `;

      card.addEventListener("click", () => openLightbox(idx));
      portfolioGridEl.appendChild(card);
    });
  }

  /* Video showcase (lazy-load YouTube Unlisted hanya saat diklik) */
  function renderVideos() {
    if (!DATA.videos || DATA.videos.length === 0) {
      videoBlockEl.hidden = true;
      return;
    }

    videoBlockEl.hidden = false;
    videoGridEl.innerHTML = "";

    DATA.videos.forEach((vid) => {
      const card = document.createElement("div");
      card.className = "video-card";
      card.innerHTML = `
        <div class="video-stage">
          <img src="${vid.thumbnail}" alt="${vid.title}" loading="lazy" />
          <button type="button" class="video-play-btn" aria-label="Putar video ${vid.title}">
            <span class="video-play-box">▶ PUTAR VIDEO</span>
          </button>
        </div>
        <div class="portfolio-meta">
          <span class="portfolio-title">${vid.title}</span>
          <span class="portfolio-cat">${vid.category}</span>
        </div>
      `;

      const stage = card.querySelector(".video-stage");
      const playBtn = card.querySelector(".video-play-btn");
      playBtn.addEventListener("click", () => {
        stage.innerHTML = `
          <iframe
            src="https://www.youtube-nocookie.com/embed/${vid.youtubeId}?autoplay=1&rel=0"
            title="${vid.title}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        `;
      });

      videoGridEl.appendChild(card);
    });
  }

  /* --------------------------------------------------------------------------
     3. Lightbox Preview
     -------------------------------------------------------------------------- */
  function updateLightbox() {
    const item = visiblePortfolioItems[lightboxIndex];
    if (!item) return;
    lbImage.src = item.src;
    lbImage.alt = `${item.title} — ${item.categoryLabel}`;
    lbCode.textContent = item.code;
    lbTitle.textContent = `${item.title} · ${item.categoryLabel}`;
    lbCounter.textContent = `${lightboxIndex + 1} / ${visiblePortfolioItems.length}`;
  }

  function openLightbox(index) {
    lightboxIndex = index;
    updateLightbox();
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    lbImage.src = "";
  }

  function stepLightbox(dir) {
    const total = visiblePortfolioItems.length;
    if (!total) return;
    lightboxIndex = (lightboxIndex + dir + total) % total;
    updateLightbox();
  }

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => stepLightbox(-1));
  lbNext.addEventListener("click", () => stepLightbox(1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.classList.contains("lightbox-stage")) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  /* --------------------------------------------------------------------------
     4. Pricelist Tabs + Cards
     -------------------------------------------------------------------------- */
  function renderPriceTabs() {
    priceTabsEl.innerHTML = "";
    activePricelist.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn" + (cat.id === activePriceCategory ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat.id === activePriceCategory));
      btn.textContent = cat.label;

      btn.addEventListener("click", () => {
        activePriceCategory = cat.id;
        renderPriceTabs();
        renderPriceContent();
      });

      priceTabsEl.appendChild(btn);
    });
  }

  function renderPriceContent() {
    const category = activePricelist.find((c) => c.id === activePriceCategory);
    if (!category) return;

    const colsClass = category.packages.length === 2 ? "cols-2" : "cols-3";

    const cardsHtml = category.packages
      .map((pkg) => {
        const badgeHtml = pkg.badge
          ? `<span class="badge${pkg.badge === "HEMAT" ? " badge-outline" : ""}">${pkg.badge}</span>`
          : `<span></span>`;

        const featuresHtml = pkg.features
          .map((feat) => {
            const isRevisionHighlight = feat.toLowerCase().includes("gratis 2x revisi");
            return `<li class="${isRevisionHighlight ? "is-highlight" : ""}">${feat}</li>`;
          })
          .join("");

        return `
          <article class="price-card${pkg.featured ? " is-featured" : ""}">
            <div class="price-card-top">
              <span class="price-duration">${pkg.duration}</span>
              ${badgeHtml}
            </div>
            <h3 class="price-name">${pkg.name}</h3>
            <div class="price-amount">${pkg.price}</div>
            <ul class="price-features">
              ${featuresHtml}
            </ul>
            <button
              type="button"
              class="btn ${pkg.featured ? "btn-accent" : ""} btn-block"
              data-select-category="${category.id}"
              data-select-package="${pkg.name}"
            >
              PILIH PAKET INI ↗
            </button>
          </article>
        `;
      })
      .join("");

    priceContentEl.innerHTML = `
      <div class="price-category-intro">
        <p>${category.subtitle}</p>
        <span class="price-category-note">${category.note}</span>
      </div>
      <div class="price-grid ${colsClass}">
        ${cardsHtml}
      </div>
    `;

    priceContentEl.querySelectorAll("[data-select-package]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const catId = btn.getAttribute("data-select-category");
        const pkgName = btn.getAttribute("data-select-package");
        preselectBookingPackage(catId, pkgName);
      });
    });
  }

  function preselectBookingPackage(categoryId, packageName) {
    bfKategori.value = categoryId;
    populatePackageOptions(categoryId, packageName);
    const bookingSection = document.getElementById("booking");
    if (bookingSection) {
      bookingSection.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => {
        const namaInput = document.getElementById("bfNama");
        if (namaInput) namaInput.focus({ preventScroll: true });
      }, 650);
    }
  }

  /* --------------------------------------------------------------------------
     5. Booking Flow Cards
     -------------------------------------------------------------------------- */
  function renderBookingFlow() {
    flowTrackEl.innerHTML = DATA.bookingSteps
      .map(
        (step) => `
        <article class="flow-card">
          <div class="flow-index">${step.index}</div>
          <div>
            <h3 class="flow-title">${step.index}. ${step.title}</h3>
            <p class="flow-desc">${step.desc}</p>
          </div>
        </article>
      `
      )
      .join("");
  }

  /* --------------------------------------------------------------------------
     6. Quick Booking Form -> WhatsApp Redirect
     -------------------------------------------------------------------------- */
  function populateCategoryOptions() {
    bfKategori.innerHTML = activePricelist
      .map((cat) => `<option value="${cat.id}">${cat.id}</option>`)
      .join("");
  }

  function populatePackageOptions(categoryId, preferredPackage) {
    const category = activePricelist.find((c) => c.id === categoryId) || activePricelist[0];
    bfPaket.innerHTML = category.packages
      .map((pkg) => `<option value="${pkg.name}">${pkg.name} — ${pkg.price}</option>`)
      .join("");

    if (preferredPackage) {
      bfPaket.value = preferredPackage;
    }
  }

  bfKategori.addEventListener("change", () => {
    populatePackageOptions(bfKategori.value);
  });

  function formatDateID(isoDate) {
    if (!isoDate) return "(belum ditentukan)";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember",
    ];
    const mIdx = parseInt(parts[1], 10) - 1;
    return `${parseInt(parts[2], 10)} ${months[mIdx] || parts[1]} ${parts[0]}`;
  }

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const nama = document.getElementById("bfNama").value.trim();
    if (!nama) {
      document.getElementById("bfNama").focus();
      return;
    }

    const kategori = bfKategori.value;
    const paket = bfPaket.value;
    const tanggal = formatDateID(document.getElementById("bfTanggal").value);
    const lokasi = document.getElementById("bfLokasi").value.trim() || "(belum ditentukan)";
    const catatan = document.getElementById("bfCatatan").value.trim() || "-";

    const message = [
      "Halo PintuPotret.id, saya mau tanya ketersediaan jadwal untuk booking:",
      "",
      `- Nama: ${nama}`,
      `- Kategori: ${kategori}`,
      `- Paket: ${paket}`,
      `- Tanggal: ${tanggal}`,
      `- Lokasi: ${lokasi}`,
      `- Catatan: ${catatan}`,
      "",
      "Terima kasih!",
    ].join("\n");

    const waUrl = `https://wa.me/${DATA.brand.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  /* --------------------------------------------------------------------------
     7. FAQ Accordion
     -------------------------------------------------------------------------- */
  function renderFAQ() {
    faqListEl.innerHTML = DATA.faq
      .map(
        (item, idx) => `
        <div class="faq-item${idx === 0 ? " is-open" : ""}">
          <button
            type="button"
            class="faq-trigger"
            aria-expanded="${idx === 0 ? "true" : "false"}"
          >
            <span class="faq-q-wrap">
              <span class="faq-idx">${item.index}.</span>
              <span class="faq-question">${item.question}</span>
            </span>
            <span class="faq-icon" aria-hidden="true">${idx === 0 ? "−" : "+"}</span>
          </button>
          <div class="faq-panel">
            <p>${item.answer}</p>
          </div>
        </div>
      `
      )
      .join("");

    faqListEl.querySelectorAll(".faq-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const item = trigger.closest(".faq-item");
        const isOpen = item.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", String(isOpen));
        trigger.querySelector(".faq-icon").textContent = isOpen ? "−" : "+";
      });
    });
  }

  /* --------------------------------------------------------------------------
     8. Lightweight Scroll Reveal
     -------------------------------------------------------------------------- */
  function initReveal() {
    const targets = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* Init */
  renderPortfolioTabs();
  renderPortfolioGrid();
  renderVideos();
  renderPriceTabs();
  renderPriceContent();
  renderBookingFlow();
  populateCategoryOptions();
  populatePackageOptions(activePricelist[0].id);
  renderFAQ();
  initReveal();
})();
