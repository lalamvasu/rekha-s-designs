/**
 * Rekha's Designs — Shared Multi-Page Motion & Interaction Engine
 * Edit BOUTIQUE_CONFIG below anytime with your confirmed phone, WhatsApp, Instagram, and exact Vizag street address.
 */
const BOUTIQUE_CONFIG = {
  brandName: "Rekha's Designs",
  city: 'Visakhapatnam (Vizag), Andhra Pradesh, India',
  addressPlaceholder: 'Visakhapatnam (Vizag), Andhra Pradesh, India — [Update with exact boutique street address]',
  phoneHref: 'tel:+910000000000',
  phoneDisplay: '+91 00000 00000 (Update with boutique number)',
  whatsappNumber: '910000000000',
  instagramUrl: 'https://instagram.com/'
};

function buildWhatsAppUrl(message) {
  return `https://wa.me/${BOUTIQUE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function wireBoutiqueInfo() {
  document.querySelectorAll('[data-wa-msg]').forEach((el) => {
    const msg = el.getAttribute('data-wa-msg') || `Hello ${BOUTIQUE_CONFIG.brandName}, I would like to enquire about your boutique designs.`;
    el.setAttribute('href', buildWhatsAppUrl(msg));
  });

  document.querySelectorAll('[data-call-link]').forEach((el) => {
    el.setAttribute('href', BOUTIQUE_CONFIG.phoneHref);
  });

  const phoneText = document.getElementById('contactPhoneText');
  if (phoneText) phoneText.textContent = BOUTIQUE_CONFIG.phoneDisplay;

  const addrText = document.getElementById('contactAddressText');
  if (addrText) addrText.textContent = BOUTIQUE_CONFIG.addressPlaceholder;

  const yearEl = document.getElementById('yearSpan');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function wirePageCurtain() {
  const curtain = document.getElementById('pageCurtain');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hideCurtain = () => curtain?.classList.add('is-hidden');
  if (reduced) {
    hideCurtain();
    return;
  }

  // Reveal current page quickly after paint (and guarantee dismissal on pageshow/bfcache)
  setTimeout(hideCurtain, 420);
  window.addEventListener('pageshow', hideCurtain);

  // Smooth velvet curtain wipe when clicking internal multi-page links
  document.querySelectorAll('a[href]').forEach((link) => {
    const rawHref = link.getAttribute('href') || '';
    if (
      !rawHref.startsWith('./') ||
      !rawHref.endsWith('.html') ||
      link.target === '_blank' ||
      link.hasAttribute('download')
    ) {
      return;
    }
    link.addEventListener('click', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      if (!curtain) {
        window.location.href = rawHref;
        return;
      }
      curtain.classList.remove('is-hidden');
      curtain.classList.add('is-entering');
      setTimeout(() => {
        window.location.href = rawHref;
      }, 340);
    });
  });
}

function wireNavigation() {
  const header = document.getElementById('siteHeader');
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const closeBtn = document.getElementById('drawerCloseBtn');

  const onScroll = () => {
    header?.classList.toggle('scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setDrawer = (open) => {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
  };

  menuBtn?.addEventListener('click', () => setDrawer(true));
  closeBtn?.addEventListener('click', () => setDrawer(false));
  drawer?.addEventListener('click', (ev) => {
    if (ev.target === drawer) setDrawer(false);
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') setDrawer(false);
  });
}

function wireLuxuryCursor() {
  const cursor = document.getElementById('luxuryCursor');
  if (!cursor) return;
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    return;
  }

  let cx = -100;
  let cy = -100;
  let tx = -100;
  let ty = -100;

  window.addEventListener('pointermove', (ev) => {
    tx = ev.clientX;
    ty = ev.clientY;
    cursor.classList.add('visible');
  }, { passive: true });

  document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));

  const interactives = 'a, button, .couture-card, .gallery-tile, input, select, textarea';
  document.addEventListener('pointerover', (ev) => {
    if (ev.target?.closest?.(interactives)) cursor.classList.add('active');
  });
  document.addEventListener('pointerout', (ev) => {
    if (ev.target?.closest?.(interactives)) cursor.classList.remove('active');
  });

  const tick = () => {
    cx += (tx - cx) * 0.16;
    cy += (ty - cy) * 0.16;
    cursor.style.left = `${cx}px`;
    cursor.style.top = `${cy}px`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function wire3DTiltCards() {
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    return;
  }
  document.querySelectorAll('.js-tilt').forEach((card) => {
    card.addEventListener('pointermove', (ev) => {
      const rect = card.getBoundingClientRect();
      const x = (ev.clientX - rect.left) / rect.width - 0.5;
      const y = (ev.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

function wireCollectionsPage() {
  const buttons = Array.from(document.querySelectorAll('.filter-btn'));
  const cards = Array.from(document.querySelectorAll('#collectionsGrid .couture-card'));
  if (buttons.length === 0 || cards.length === 0) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      const shown = [];
      cards.forEach((card) => {
        const cats = (card.dataset.category || '').split(/\s+/);
        const visible = filter === 'all' || cats.includes(filter);
        card.classList.toggle('is-hidden', !visible);
        if (visible) shown.push(card);
      });

      if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.gsap.fromTo(
          shown,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
      window.ScrollTrigger?.refresh();
    });
  });

  // Collection Quick-View Detail Modal
  const modal = document.getElementById('detailModal');
  const modalImg = document.getElementById('detailImg');
  const modalCat = document.getElementById('detailCat');
  const modalTitle = document.getElementById('detailTitle');
  const modalDesc = document.getElementById('detailDesc');
  const modalWa = document.getElementById('detailWaBtn');
  const closeBtn = document.getElementById('detailCloseBtn');
  if (!modal || !modalImg || !modalTitle) return;

  const close = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };

  const grid = document.getElementById('collectionsGrid');
  grid?.addEventListener('click', (ev) => {
    const trigger = ev.target?.closest?.('[data-open-detail]');
    if (!trigger) return;
    const card = trigger.closest('.couture-card');
    if (!card) return;
    card.style.transform = '';
    modalImg.hidden = false;
    modalImg.src = card.dataset.img || '';
    modalImg.alt = card.dataset.title || '';
    if (modalCat) modalCat.textContent = card.dataset.catLabel || '';
    modalTitle.textContent = card.dataset.title || '';
    if (modalDesc) modalDesc.textContent = card.dataset.longDesc || '';
    if (modalWa) {
      modalWa.href = buildWhatsAppUrl(
        `Hello Rekha's Designs, I would like to enquire about "${card.dataset.title || 'this boutique outfit'}".`
      );
    }
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('open');
  });

  closeBtn?.addEventListener('click', close);
  modal.addEventListener('click', (ev) => {
    if (ev.target === modal) close();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') close();
  });
}

function wireGalleryLightbox() {
  const lightbox = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const caption = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');
  if (!lightbox || !img || !caption) return;

  const close = () => lightbox.classList.remove('open');

  document.querySelectorAll('#galleryGrid .gallery-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      img.hidden = false;
      img.src = tile.dataset.src || '';
      img.alt = tile.dataset.caption || "Rekha's Designs Gallery";
      caption.textContent = tile.dataset.caption || '';
      lightbox.classList.add('open');
    });
  });

  closeBtn?.addEventListener('click', close);
  lightbox.addEventListener('click', (ev) => {
    if (ev.target === lightbox) close();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') close();
  });
}

function wireContactForm() {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = document.getElementById('cName')?.value.trim() || '';
    const phone = document.getElementById('cPhone')?.value.trim() || '';
    const interest = document.getElementById('cInterest')?.value || 'Boutique Collections';
    const message = document.getElementById('cMessage')?.value.trim() || '';

    if (!name || !phone || !message) {
      status.textContent = 'Please enter your name, phone/WhatsApp number, and enquiry details.';
      status.classList.add('show');
      return;
    }

    const composed = [
      `Hello Rekha's Designs (Visakhapatnam),`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Enquiry: ${interest}`,
      `Details: ${message}`
    ].join('\n');

    status.textContent = `Thank you, ${name}. Opening your pre-filled enquiry on WhatsApp...`;
    status.classList.add('show');
    window.open(buildWhatsAppUrl(composed), '_blank', 'noopener,noreferrer');
  });
}

function initMotion() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap) {
    return;
  }

  const gsap = window.gsap;
  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  if (window.Lenis) {
    const lenis = new window.Lenis({
      duration: 1.15,
      smoothWheel: true,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });
    if (window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
    }
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Hero Entrance Kinetic Reveal
  const heroItems = document.querySelectorAll('.js-hero-reveal');
  if (heroItems.length > 0) {
    gsap.from(heroItems, {
      y: 34,
      opacity: 0,
      duration: 0.9,
      stagger: 0.11,
      delay: 0.25,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  }

  const heroPhoto = document.getElementById('heroPhotoImg');
  if (heroPhoto) {
    gsap.from(heroPhoto, {
      scale: 1.1,
      duration: 1.6,
      ease: 'power3.out',
      clearProps: 'transform'
    });
  }

  if (!window.ScrollTrigger) return;

  if (heroPhoto) {
    gsap.to(heroPhoto, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: { trigger: '.hero-3d', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  // Scrubbed Editorial Portrait Parallax
  document.querySelectorAll('.js-parallax').forEach((img) => {
    gsap.to(img, {
      yPercent: -9,
      ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  // Subtle Horizontal Drift on Home Runway Track (desktop only)
  const runway = document.getElementById('runwayTrack');
  if (runway && window.innerWidth > 1024) {
    gsap.fromTo(
      runway,
      { x: 24 },
      {
        x: -24,
        ease: 'none',
        scrollTrigger: { trigger: '.runway-overflow', start: 'top bottom', end: 'bottom top', scrub: true }
      }
    );
  }

  // Gold Hairline Draws
  document.querySelectorAll('.js-divider').forEach((line) => {
    gsap.from(line, {
      scaleX: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: line, start: 'top 88%', once: true }
    });
  });

  // Editorial Section Reveals
  document.querySelectorAll('.js-reveal').forEach((block) => {
    gsap.from(block, {
      y: 36,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: block, start: 'top 86%', once: true }
    });
  });

  // Staggered Card Entrances
  document.querySelectorAll('.js-stagger-group').forEach((group) => {
    const items = group.querySelectorAll('.js-stagger-item');
    if (items.length === 0) return;
    gsap.from(items, {
      y: 36,
      opacity: 0,
      duration: 0.8,
      stagger: 0.09,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: group, start: 'top 85%', once: true }
    });
  });
}

window.addEventListener('DOMContentLoaded', () => {
  wireBoutiqueInfo();
  wirePageCurtain();
  wireNavigation();
  wireLuxuryCursor();
  wire3DTiltCards();
  wireCollectionsPage();
  wireGalleryLightbox();
  wireContactForm();
  initMotion();
});
