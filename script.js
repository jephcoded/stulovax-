const header = document.querySelector('.site-header');
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelectorAll('.site-nav a');
const faqItems = document.querySelectorAll('.faq-item');
const heroLines = document.querySelectorAll('.hero-copy h1 .hero-line');
const cookieBanner = document.querySelector('.cookie-banner');
const cookieAcceptButton = document.querySelector('.cookie-accept');
const cookieDeclineButton = document.querySelector('.cookie-decline');
const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let lastScrollY = window.scrollY;

const syncScrollDirection = () => {
  const nextScrollY = window.scrollY;
  const isScrollingUp = nextScrollY < lastScrollY;
  const isScrollingDown = nextScrollY > lastScrollY + 2;

  document.body.classList.toggle('is-scrolling-up', isScrollingUp);
  document.body.classList.toggle('is-scrolling-down', isScrollingDown);

  lastScrollY = nextScrollY;
};

syncScrollDirection();
window.addEventListener('scroll', syncScrollDirection, { passive: true });

if (header) {
  const syncHeaderState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 16);
  };

  syncHeaderState();
  window.addEventListener('scroll', syncHeaderState, { passive: true });
}

heroLines.forEach((line, lineIndex) => {
  if (line.querySelector('.hero-word')) {
    return;
  }

  const sourceText = (line.dataset.heroText || line.textContent)
    .replace(/^_+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  const words = sourceText.split(/\s+/);
  line.textContent = '';

  words.forEach((word, wordIndex) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'hero-word';
    wordSpan.textContent = word;
    line.appendChild(wordSpan);

    if (reduceMotionQuery.matches) {
      wordSpan.classList.add('is-visible');
    } else {
      const delay = 140 + lineIndex * 260 + wordIndex * 85;
      window.setTimeout(() => {
        wordSpan.classList.add('is-visible');
      }, delay);
    }

    if (wordIndex < words.length - 1) {
      line.appendChild(document.createTextNode(' '));
    }
  });
});

const revealTargets = document.querySelectorAll(
  '.section-heading, .problem-brief, .problem-summary, .info-card, .service-card, .benefit-card, .country-card, .quote-card, .timeline-step, .faq-item, .consultation-card, .metrics-panel article, .hero-trust > *'
);

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          if (!reduceMotionQuery.matches) {
            entry.target.classList.remove('is-visible');
            entry.target.classList.toggle('reveal-from-up', document.body.classList.contains('is-scrolling-up'));
          }
          return;
        }

        entry.target.classList.toggle('reveal-from-up', document.body.classList.contains('is-scrolling-up'));
        entry.target.classList.add('is-visible');
      });
    },
    {
      threshold: 0.16,
      rootMargin: '-6% 0px -10% 0px',
    }
  );

  revealTargets.forEach((target, index) => {
    target.classList.add('reveal-on-scroll');
    target.style.transitionDelay = `${(index % 4) * 70}ms`;
    revealObserver.observe(target);
  });
} else {
  revealTargets.forEach((target) => {
    target.classList.add('is-visible');
  });
}

if (navToggle && header) {
  const syncNavState = (isOpen) => {
    header.classList.toggle('nav-open', isOpen);
    document.body.classList.toggle('nav-modal-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  };

  syncNavState(false);

  navToggle.addEventListener('click', () => {
    syncNavState(!header.classList.contains('nav-open'));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      syncNavState(false);
    });
  });
}

faqItems.forEach((item) => {
  const trigger = item.querySelector('.faq-trigger');

  if (!trigger) {
    return;
  }

  trigger.addEventListener('click', () => {
    const isActive = item.classList.contains('active');

    faqItems.forEach((faqItem) => {
      faqItem.classList.remove('active');
      const faqTrigger = faqItem.querySelector('.faq-trigger');
      if (faqTrigger) {
        faqTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    if (!isActive) {
      item.classList.add('active');
      trigger.setAttribute('aria-expanded', 'true');
    }
  });
});

if (cookieBanner && cookieAcceptButton && cookieDeclineButton) {
  const cookiePreference = window.localStorage.getItem('stulovax-cookie-consent');

  if (cookiePreference) {
    cookieBanner.classList.add('is-hidden');
  }

  const setCookiePreference = (value) => {
    window.localStorage.setItem('stulovax-cookie-consent', value);
    cookieBanner.classList.add('is-hidden');
  };

  cookieAcceptButton.addEventListener('click', () => {
    setCookiePreference('accepted');
  });

  cookieDeclineButton.addEventListener('click', () => {
    setCookiePreference('declined');
  });
}