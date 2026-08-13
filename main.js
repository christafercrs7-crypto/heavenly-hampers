/* =============================================
   HEAVENLY HAMPERS — main.js
   Interactions & Animations
   ============================================= */

/* ── Navbar scroll behavior ── */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

function closeMenu() {
  hamburger.classList.remove('open');
  navLinks.classList.remove('open');
}

/* Close menu on outside click */
document.addEventListener('click', (e) => {
  if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
    closeMenu();
  }
});

/* ── Smooth active nav link highlight ── */
const sections = document.querySelectorAll('section[id]');
const navLinkEls = document.querySelectorAll('.nav-link:not(.nav-cta)');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinkEls.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + entry.target.id) {
          link.classList.add('active');
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(sec => observer.observe(sec));

/* ── Scroll reveal animation ── */
const revealEls = document.querySelectorAll(
  '.collection-card, .why-card, .process-step, .about-grid, .contact-grid, .gallery-item'
);

revealEls.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, 60);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

/* ── Stagger child reveals ── */
const staggerParents = document.querySelectorAll('.collections-grid, .why-grid, .gallery-masonry, .process-steps');

staggerParents.forEach(parent => {
  const children = parent.querySelectorAll('.reveal');
  children.forEach((child, i) => {
    child.style.transitionDelay = `${i * 80}ms`;
  });
});

/* ── Testimonials Slider ── */
const track = document.getElementById('testimonial-track');
const dotsContainer = document.getElementById('slider-dots');

if (track) {
  const cards = track.querySelectorAll('.testimonial-card');
  let current = 0;
  let autoSlideInterval;

  // Create dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  function getVisibleCount() {
    return window.innerWidth < 600 ? 1 : window.innerWidth < 900 ? 2 : 3;
  }

  function goTo(index) {
    const dots = dotsContainer.querySelectorAll('.dot');
    const cardWidth = cards[0].offsetWidth + 20; // 20 = gap
    const maxIndex = Math.max(0, cards.length - getVisibleCount());
    current = Math.min(index, maxIndex);
    track.style.transform = `translateX(-${current * cardWidth}px)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function next() {
    const maxIndex = Math.max(0, cards.length - getVisibleCount());
    goTo(current < maxIndex ? current + 1 : 0);
  }

  // Auto-slide
  function startAutoSlide() {
    autoSlideInterval = setInterval(next, 4000);
  }
  function stopAutoSlide() {
    clearInterval(autoSlideInterval);
  }

  startAutoSlide();
  track.addEventListener('mouseenter', stopAutoSlide);
  track.addEventListener('mouseleave', startAutoSlide);

  // Touch swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) next();
      else goTo(Math.max(0, current - 1));
    }
  }, { passive: true });

  window.addEventListener('resize', () => goTo(current), { passive: true });
}

/* ── Form submission ── */
function handleFormSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('submit-btn');
  const success = document.getElementById('form-success');
  const form = document.getElementById('order-form');

  btn.textContent = 'Sending…';
  btn.disabled = true;

  setTimeout(() => {
    form.reset();
    btn.textContent = 'Send Enquiry ✦';
    btn.disabled = false;
    success.classList.add('show');

    setTimeout(() => success.classList.remove('show'), 5000);
  }, 1200);
}

/* ── Number counter animation for hero stats ── */
function animateCounter(el, target, duration = 2000) {
  let start = null;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    el.textContent = current + (el.dataset.suffix || '');
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const statNums = document.querySelectorAll('.stat-num');
const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      statNums.forEach(el => {
        const raw = el.textContent.replace(/[^0-9]/g, '');
        const suffix = el.textContent.replace(/[0-9]/g, '');
        el.dataset.suffix = suffix;
        animateCounter(el, parseInt(raw));
      });
      heroObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) heroObserver.observe(heroStats);

/* ── Parallax hero ── */
const heroBgImg = document.querySelector('.hero-bg-img');
if (heroBgImg) {
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      heroBgImg.style.transform = `translateY(${scrolled * 0.35}px)`;
    }
  }, { passive: true });
}

/* ── Gallery lightbox (simple) ── */
const galleryItems = document.querySelectorAll('.gallery-item');

galleryItems.forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    const label = item.querySelector('.gallery-overlay span')?.textContent || '';
    openLightbox(img.src, label);
  });
});

function openLightbox(src, caption) {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:9999;background:rgba(15,10,8,0.92);
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    padding:1.5rem;cursor:zoom-out;backdrop-filter:blur(8px);
    animation:fadeUp 0.3s ease;
  `;
  const imgEl = document.createElement('img');
  imgEl.src = src;
  imgEl.style.cssText = `
    max-width:90vw;max-height:82vh;object-fit:contain;
    border-radius:12px;box-shadow:0 24px 80px rgba(0,0,0,0.5);
  `;
  const cap = document.createElement('p');
  cap.textContent = caption;
  cap.style.cssText = `
    color:rgba(255,255,255,0.7);font-family:'Cormorant Garamond',serif;
    font-style:italic;font-size:1.1rem;margin-top:1rem;
  `;
  const close = document.createElement('button');
  close.textContent = '✕';
  close.style.cssText = `
    position:fixed;top:1.5rem;right:1.5rem;background:rgba(255,255,255,0.15);
    color:#fff;border:none;border-radius:50%;width:40px;height:40px;
    font-size:1.1rem;cursor:pointer;display:flex;align-items:center;justify-content:center;
    backdrop-filter:blur(8px);transition:background 0.2s;
  `;
  close.onmouseenter = () => close.style.background = 'rgba(255,255,255,0.25)';
  close.onmouseleave = () => close.style.background = 'rgba(255,255,255,0.15)';

  overlay.appendChild(imgEl);
  overlay.appendChild(cap);
  overlay.appendChild(close);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  const closeLB = () => {
    overlay.remove();
    document.body.style.overflow = '';
  };

  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeLB(); });
  close.addEventListener('click', closeLB);
  document.addEventListener('keydown', function esc(e) {
    if (e.key === 'Escape') { closeLB(); document.removeEventListener('keydown', esc); }
  });
}

/* ── Navbar active style ── */
document.addEventListener('DOMContentLoaded', () => {
  const style = document.createElement('style');
  style.textContent = `.nav-link.active { color: var(--clr-gold) !important; }`;
  document.head.appendChild(style);
});
/* ── Accordion Collections ── */
(function initAccordion() {
  const accWrap = document.getElementById('acc-wrap');
  if (!accWrap) return;

  const panels = Array.from(accWrap.querySelectorAll('.acc-panel'));

  function activatePanel(panel) {
    panels.forEach(p => p.classList.remove('active'));
    panel.classList.add('active');
  }

  // Desktop: hover to expand
  panels.forEach(panel => {
    panel.addEventListener('mouseenter', () => {
      if (window.innerWidth > 768) activatePanel(panel);
    });

    // Mobile: click to expand/collapse
    panel.addEventListener('click', (e) => {
      if (window.innerWidth <= 768) {
        if (panel.classList.contains('active')) {
          panel.classList.remove('active');
        } else {
          activatePanel(panel);
        }
      }
    });
  });

  // Prevent "Enquire Now" link from triggering panel collapse on mobile
  accWrap.querySelectorAll('.acc-cta').forEach(link => {
    link.addEventListener('click', e => e.stopPropagation());
  });

  // Auto-expand first panel on load
  if (panels.length) activatePanel(panels[0]);

  // Re-collapse all when mouse leaves the whole wrap (desktop)
  accWrap.addEventListener('mouseleave', () => {
    if (window.innerWidth > 768) activatePanel(panels[0]);
  });
})();
