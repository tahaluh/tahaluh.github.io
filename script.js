// Bilingual content: Portuguese is the HTML source (read by crawlers),
// English lives next to it in data-en / data-en-alt / data-en-label attributes.
const languageToggle = document.querySelector('[data-language-toggle]');
const resumeLinks = document.querySelectorAll('[data-resume-link]');

const translatable = [...document.querySelectorAll('[data-en]')].map((element) => ({
  element,
  pt: element.innerHTML,
  en: element.dataset.en,
}));

const attributeTargets = [
  ['[data-en-alt]', 'alt', 'enAlt'],
  ['[data-en-label]', 'aria-label', 'enLabel'],
].flatMap(([selector, attribute, key]) =>
  [...document.querySelectorAll(selector)].map((element) => ({
    element,
    attribute,
    pt: element.getAttribute(attribute),
    en: element.dataset[key],
  })),
);

const fixedAttributes = [
  ['.brand', 'aria-label', 'Ir para o início', 'Go to the top'],
  ['.main-nav', 'aria-label', 'Navegação principal', 'Main navigation'],
  ['.hero-links', 'aria-label', 'Links', 'Links'],
];

const localizedMeta = {
  pt: {
    title: 'Thauã Magalhães | Desenvolvedor Full Stack: TypeScript, React e Node.js',
    description: 'Thauã Magalhães, Software Engineer full stack em João Pessoa. TypeScript, React, Next.js, Node.js, AWS e IA aplicada (RAG). Casos reais com números: +100 mil chats, ~4 milhões de webhooks por dia.',
    social: 'TypeScript, React, Node.js, AWS e IA aplicada. Casos reais: plataforma de jogos com IA, migração Gatsby→Next.js e analytics com ~4 milhões de webhooks por dia.',
  },
  en: {
    title: 'Thauã Magalhães | Full Stack Developer: TypeScript, React & Node.js',
    description: 'Thauã Magalhães, full stack Software Engineer based in João Pessoa, Brazil. TypeScript, React, Next.js, Node.js, AWS and applied AI (RAG). Real cases with numbers: 100K+ chats, ~4 million webhooks per day.',
    social: 'TypeScript, React, Node.js, AWS and applied AI. Real cases: an AI game-creation platform, a Gatsby→Next.js migration and analytics at ~4 million webhooks per day.',
  },
};

const params = new URLSearchParams(window.location.search).get('lang');
let stored = null;
try { stored = window.localStorage.getItem('portfolio-language'); } catch { /* storage blocked */ }
const browserLanguage = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase();
let currentLanguage = ['pt', 'en'].includes(params)
  ? params
  : (['pt', 'en'].includes(stored) ? stored : (browserLanguage.startsWith('pt') ? 'pt' : 'en'));

const applyLanguage = (language) => {
  currentLanguage = language;
  const en = language === 'en';
  document.documentElement.lang = en ? 'en' : 'pt-BR';
  translatable.forEach(({ element, pt, en: english }) => { element.innerHTML = en ? english : pt; });
  attributeTargets.forEach(({ element, attribute, pt, en: english }) => element.setAttribute(attribute, en ? english : pt));
  fixedAttributes.forEach(([selector, attribute, pt, english]) => document.querySelector(selector)?.setAttribute(attribute, en ? english : pt));

  const meta = localizedMeta[language];
  document.title = meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  ['og:description', 'twitter:description'].forEach((name) => {
    document.querySelector(`meta[property="${name}"], meta[name="${name}"]`)?.setAttribute('content', meta.social);
  });
  document.querySelector('meta[property="og:locale"]')?.setAttribute('content', en ? 'en_US' : 'pt_BR');

  if (languageToggle) {
    languageToggle.textContent = en ? 'PT' : 'EN';
    languageToggle.setAttribute('aria-label', en ? 'Mudar para português' : 'Switch to English');
  }
  resumeLinks.forEach((link) => {
    link.href = en ? './assets/resume-thaua-magalhaes-en.pdf' : './assets/cv-thaua-magalhaes-pt.pdf';
  });
  document.querySelectorAll('[data-resume-label]').forEach((label) => {
    label.textContent = en ? 'Résumé (EN)' : 'Currículo (PT)';
  });
};

languageToggle?.addEventListener('click', () => {
  const next = currentLanguage === 'pt' ? 'en' : 'pt';
  try { window.localStorage.setItem('portfolio-language', next); } catch { /* storage blocked */ }
  applyLanguage(next);
});

applyLanguage(currentLanguage);

const menuButton = document.querySelector('[data-menu-button]');
const menu = document.querySelector('[data-menu]');
const header = document.querySelector('[data-header]');

const setMenu = (open) => {
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
};

if (menuButton && menu) {
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
}

const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const reveals = document.querySelectorAll('.reveal');

if (reducedMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((element) => element.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const delay = Number(entry.target.dataset.delay || 0) * 90;
      window.setTimeout(() => entry.target.classList.add('is-visible'), delay);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
  reveals.forEach((element) => observer.observe(element));
}
