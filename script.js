/* =====================================================================
   AKASH BAMBHANIYA — PORTFOLIO
   script.js — pure vanilla JS, no dependencies.

   Everything here hooks into elements that already exist in
   index.html — each section below says which ones.

   Sections:
     0. Shared settings (things every feature below checks first)
     0.5 Dynamic years of experience → reads [data-dynamic="exp-years-…"]
         (also fills the footer year from [data-dynamic="year"])
     3. Animated stat counters        → reads .stat-number in index.html
     4. Smooth-scroll nav + active link → reads .nav-link / #main-nav
     5. Mobile nav toggle             → reads #nav-toggle / #main-nav
     6. Scroll-to-top button          → reads #scroll-top
     7. Scroll-reveal animations      → fades in cards, headings, text
     8. Boot everything once the DOM is ready
===================================================================== */

(function () {
  'use strict';

  /* ===================================================================
     0. SHARED SETTINGS
     Every animated feature checks this flag first, so a user who has
     asked their OS for reduced motion gets a static site.
  =================================================================== */
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ===================================================================
     0.5 DYNAMIC YEARS OF EXPERIENCE
     One place to update if the career start date ever changes.
     Every "Eight years" / "8+" figure on the page is computed from
     this single date instead of being hand-typed in multiple spots.

     EXPERIENCE_START — first day of the earliest role on the site
     (Web Designer, Vytech Enterprise, May 2018). Update only this
     line if that changes; everything else recalculates on its own.
  =================================================================== */
  const EXPERIENCE_START = new Date(2018, 4, 1); // May 1, 2018 (month is 0-indexed)

  const YEAR_WORDS = [
    'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight',
    'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen',
    'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty',
  ];

  function getYearsOfExperience() {
    const now = new Date();
    let years = now.getFullYear() - EXPERIENCE_START.getFullYear();
    const hadAnniversaryThisYear =
      now.getMonth() > EXPERIENCE_START.getMonth() ||
      (now.getMonth() === EXPERIENCE_START.getMonth() &&
        now.getDate() >= EXPERIENCE_START.getDate());
    if (!hadAnniversaryThisYear) years -= 1;
    return Math.max(years, 0);
  }

  function yearsToWord(years) {
    return YEAR_WORDS[years] || `${years}+`;
  }

  function initExperienceYears() {
    const years = getYearsOfExperience();
    const word = yearsToWord(years);

    // Text spots that read "Eight years" — hero intro, about bio,
    // and the experience section heading.
    document.querySelectorAll('[data-dynamic="exp-years-word"]').forEach((el) => {
      el.textContent = `${word} years`;
    });

    // The animated "Years Experience" stat counts up to this number
    // instead of a hard-coded data-count value.
    const expStat = document.querySelector('[data-dynamic="exp-years-count"]');
    if (expStat) {
      expStat.dataset.count = String(years);
      // Keep the static text in sync too, so reduced-motion / no-observer
      // visitors see the current value without any animation running.
      expStat.textContent = years + (expStat.dataset.suffix || '');
    }

    // Plain years number (e.g. in the hero code window)
    document.querySelectorAll('[data-dynamic="exp-years-num"]').forEach((el) => {
      el.textContent = String(years);
    });

    // Footer copyright year
    document.querySelectorAll('[data-dynamic="year"]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ===================================================================
     3. ANIMATED STAT COUNTERS
     Connects to the three <p class="stat-number" data-count="…">
     elements inside #stats in index.html. The real values ("8+",
     "10+", "5+") are written in the HTML itself, so crawlers, no-JS
     visitors and reduced-motion users always see the final numbers.
     Only when motion is allowed does this script reset them to 0 and
     count up the first time they scroll into view.
  =================================================================== */
  function initStatCounters() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (!statNumbers.length) return;

    // Nothing to animate: leave the final values from the HTML alone.
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    // Motion is allowed: start from 0 so the count-up has somewhere to go.
    statNumbers.forEach((el) => {
      el.textContent = '0' + (el.dataset.suffix || '');
    });

    function animateCount(el) {
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || '';

      const duration = 1200;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    // IntersectionObserver fires animateCount only once, the first
    // time each number is at least half visible, then stops watching it.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    statNumbers.forEach((el) => observer.observe(el));
  }

  /* ===================================================================
     4. SMOOTH-SCROLL NAV + ACTIVE LINK HIGHLIGHT
     Connects to the <a class="nav-link" href="#…"> links inside
     #main-nav, and to the section each one points to (#about,
     #experience, #services, #contact…) in index.html.
     "Contact" and "Hire Me" both scroll to #contact; only the plain
     "Contact" link gets the active underline (the first match below).
  =================================================================== */
  function initSmoothScrollNav() {
    const header = document.querySelector('.site-header');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    if (!navLinks.length) return;

    // --- smooth scroll, offset so the sticky header doesn't cover the heading ---
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        const targetTop =
          target.getBoundingClientRect().top +
          window.pageYOffset -
          headerHeight -
          16; // small breathing room below the header

        window.scrollTo({
          top: targetTop,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    // --- highlight whichever section is currently in view ---
    // "Contact" and "Hire Me" both point at #contact, so de-duplicate.
    const sections = Array.from(
      new Set(
        Array.from(navLinks).map((link) =>
          document.querySelector(link.getAttribute('href'))
        )
      )
    ).filter(Boolean); // drops any link whose section doesn't exist yet

    if (!sections.length) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeLink = document.querySelector(
            `.nav-link[href="#${entry.target.id}"]`
          );
          if (!activeLink) return;
          navLinks.forEach((l) => {
            l.classList.remove('active');
            l.removeAttribute('aria-current');
          });
          activeLink.classList.add('active');
          activeLink.setAttribute('aria-current', 'location');
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 } // "in view" = crossing the middle of the screen
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ===================================================================
     5. MOBILE NAV TOGGLE
     Connects to #nav-toggle (the hamburger button) and #main-nav
     (the link list) in index.html. Opens/closes the dropdown and
     closes it again once a link is tapped.
  =================================================================== */
  function initMobileNavToggle() {
    const navToggle = document.getElementById('nav-toggle');
    const mainNav = document.getElementById('main-nav');
    if (!navToggle || !mainNav) return;

    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Escape closes the open menu and puts focus back on the button.
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
        mainNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* ===================================================================
     6. SCROLL TO TOP
     Connects to #scroll-top in index.html (a fixed button in the
     bottom-right corner). Fades in once the page has been scrolled
     past one viewport height, and scrolls smoothly back to the top
     when clicked.
  =================================================================== */
  function initScrollTopButton() {
    const button = document.getElementById('scroll-top');
    if (!button) return;

    const SHOW_AFTER = 400; // pixels scrolled before the button appears
    let isVisible = false;
    let ticking = false; // rAF guard so scroll doesn't run this on every single pixel

    function updateVisibility() {
      const shouldShow = window.scrollY > SHOW_AFTER;
      if (shouldShow !== isVisible) {
        isVisible = shouldShow;
        button.classList.toggle('is-visible', isVisible);
      }
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateVisibility);
      },
      { passive: true }
    );

    button.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });

    updateVisibility(); // in case the page loads already scrolled (e.g. back navigation)
  }

  /* ===================================================================
     7. SCROLL-REVEAL ANIMATIONS
     Fades each block in and slides it up 8px the first time it
     scrolls into view (CSS lives at the end of style.css). Elements
     that enter the viewport together are staggered 50ms apart.
     Reveals once only, then strips its own classes so the element's
     normal hover styles work again. Skipped entirely for visitors who
     prefer reduced motion, and content stays visible if JS is off,
     because the hidden state is only ever added from here.
  =================================================================== */
  const REVEAL_SELECTORS = [
    '.stat-card',
    '.section-head',
    '.about-body',
    '.timeline-item',
    '.education-card',
    '.service-card',
    '.stack-groups',
    '.testimonial-card',
    '.contact-cards',
  ].join(',');

  const REVEAL_DURATION_MS = 400;
  const REVEAL_STAGGER_MS = 50;
  const REVEAL_MAX_DELAY_MS = 250; // at most ~six staggered items

  function initScrollReveal() {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const items = document.querySelectorAll(REVEAL_SELECTORS);
    if (!items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Everything that crossed the threshold in this same pass is
        // revealed as one batch, staggered in document order.
        const batch = entries.filter((en) => en.isIntersecting);
        batch.forEach((entry, i) => {
          const el = entry.target;
          observer.unobserve(el);

          const delay = Math.min(i * REVEAL_STAGGER_MS, REVEAL_MAX_DELAY_MS);
          el.style.setProperty('--reveal-delay', delay + 'ms');
          el.classList.add('is-visible');

          // Hand the element back to its own CSS once the animation ends.
          window.setTimeout(() => {
            el.classList.remove('reveal', 'is-visible');
            el.style.removeProperty('--reveal-delay');
          }, delay + REVEAL_DURATION_MS + 50);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
    );

    items.forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /* ===================================================================
     8. BOOT
     Run everything once the DOM is ready. Because this script is
     loaded at the end of <body> in index.html, the DOM is usually
     already parsed by the time this file runs — but this check
     keeps it safe if it's ever moved into <head> instead.
  =================================================================== */
  function init() {
    initExperienceYears();
    initStatCounters();
    initSmoothScrollNav();
    initMobileNavToggle();
    initScrollTopButton();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
