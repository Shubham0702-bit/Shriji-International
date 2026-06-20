// ============================================
// SHRIJI INTERNATIONAL — Shared Interactions
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Sticky header ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');

    // scroll progress
    const progress = document.querySelector('.scroll-progress');
    if (progress) {
      const h = document.documentElement;
      const pct = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
      progress.style.width = pct + '%';
    }

    // back to top
    const btt = document.querySelector('.back-to-top');
    if (btt) {
      if (window.scrollY > 600) btt.classList.add('show');
      else btt.classList.remove('show');
    }
  };
  window.addEventListener('scroll', onScroll);
  onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector('.mobile-toggle');
  const menu = document.querySelector('.mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('open');
      menu.classList.toggle('open');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      toggle.classList.remove('open');
      menu.classList.remove('open');
      document.body.style.overflow = '';
    }));
  }

  /* ---------- Back to top click ---------- */
  const btt = document.querySelector('.back-to-top');
  if (btt) btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal], [data-stagger]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const counterIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.counter, 10);
          const duration = 1800;
          const start = performance.now();
          const animate = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target).toLocaleString();
            if (progress < 1) requestAnimationFrame(animate);
            else el.textContent = target.toLocaleString();
          };
          requestAnimationFrame(animate);
          counterIO.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => counterIO.observe(c));
  }

  /* ---------- Hero rotating text ---------- */
  const rotator = document.querySelector('[data-rotator]');
  if (rotator) {
    const phrases = JSON.parse(rotator.dataset.rotator);
    let i = 0;
    const span = rotator.querySelector('span');
    setInterval(() => {
      span.style.opacity = '0';
      span.style.transform = 'translateY(14px)';
      setTimeout(() => {
        i = (i + 1) % phrases.length;
        span.textContent = phrases[i];
        span.style.opacity = '1';
        span.style.transform = 'translateY(0)';
      }, 420);
    }, 3400);
  }

  /* ---------- Generic carousel (about, testimonials) ---------- */
  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const track = carousel.querySelector('[data-track]');
    const slides = Array.from(track.children);
    const prevBtn = carousel.querySelector('[data-prev]');
    const nextBtn = carousel.querySelector('[data-next]');
    const dotsWrap = carousel.querySelector('[data-dots]');
    let index = 0;
    let autoplay = carousel.dataset.autoplay !== 'false';
    let timer;

    if (dotsWrap) {
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      });
    }

    function update() {
      track.style.transform = `translateX(-${index * 100}%)`;
      if (dotsWrap) {
        Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle('active', i === index));
      }
    }
    function goTo(i) { index = (i + slides.length) % slides.length; update(); resetTimer(); }
    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }
    function resetTimer() {
      if (!autoplay) return;
      clearInterval(timer);
      timer = setInterval(next, 4500);
    }

    if (nextBtn) nextBtn.addEventListener('click', next);
    if (prevBtn) prevBtn.addEventListener('click', prev);
    resetTimer();
    update();
  });

  /* ---------- Product filter (products page) ---------- */
  const filterBtns = document.querySelectorAll('[data-filter]');
  const productCards = document.querySelectorAll('[data-category]');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        productCards.forEach(card => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  /* ---------- Product search (products page) ---------- */
  const searchInput = document.querySelector('[data-product-search]');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      productCards.forEach(card => {
        const name = card.dataset.name ? card.dataset.name.toLowerCase() : '';
        card.style.display = name.includes(q) ? '' : 'none';
      });
      // reset filter pills visually
      filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
    });
  }

  /* ---------- Contact form (mock submit) ---------- */
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      btn.innerHTML = 'Sending...';
      btn.disabled = true;
      setTimeout(() => {
        contactForm.style.display = 'none';
        document.querySelector('[data-form-success]').style.display = 'block';
      }, 900);
    });
  }

  /* ---------- World map route draw (signature element) ---------- */
  const routePaths = document.querySelectorAll('[data-route-path]');
  if (routePaths.length) {
    const mapIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.closest('svg').classList.add('routes-active');
          mapIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    routePaths.forEach(p => mapIO.observe(p.closest('svg')));
  }

  /* ---------- Parallax hero image drift ---------- */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (parallaxEls.length) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      parallaxEls.forEach(el => {
        const speed = parseFloat(el.dataset.parallax) || 0.3;
        el.style.transform = `translateY(${y * speed}px)`;
      });
    }, { passive: true });
  }

});
