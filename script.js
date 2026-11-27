const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

document.querySelectorAll('.reveal,.skill-card,.project-card,.timeline,.certificate-card,.experience-card,.coding-card').forEach((el, i) => {
  el.classList.add('reveal');
  el.style.setProperty('--stagger', `${(i % 4) * 85}ms`);
  observer.observe(el);
});

document.getElementById('year').textContent = new Date().getFullYear();

// Animated multilingual greeting and opening halo screen.
const welcomeScreen = document.getElementById('welcome-screen');
const welcomeWord = document.getElementById('welcome-word');
if (welcomeScreen && welcomeWord) {
  const greetings = ['Heylo!', 'Namaste', 'Bonjour', 'Hola', 'Olá', 'Guten Tag', 'Welcome'];
  let greetingIndex = 0;
  const greetingTimer = window.setInterval(() => {
    greetingIndex += 1;
    if (greetingIndex < greetings.length) {
      welcomeWord.textContent = greetings[greetingIndex];
      welcomeWord.style.animation = 'none';
      void welcomeWord.offsetWidth;
      welcomeWord.style.animation = '';
    } else {
      window.clearInterval(greetingTimer);
      welcomeScreen.classList.add('is-gone');
    }
  }, 650);
  window.setTimeout(() => welcomeScreen.classList.add('is-gone'), 5200);
}


// Scroll progress and gentle 3D depth on section cards as they enter the viewport.
const progressBar = document.getElementById('scroll-progress-bar');
let ticking = false;
const updateOnScroll = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  if (progressBar) progressBar.style.width = `${Math.max(0, Math.min(100, ratio * 100))}%`;

  if (!reduceMotion) {
    document.querySelectorAll('.section-heading,.skill-card,.project-card,.experience-card,.certificate-card,.timeline,.coding-card').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const distance = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const tilt = Math.max(-5, Math.min(5, distance * -5.5));
        const depth = Math.max(-18, Math.min(18, -Math.abs(distance) * 18 + 9));
        el.style.setProperty('--scroll-tilt', `${tilt}deg`);
        el.style.setProperty('--scroll-depth', `${depth}px`);
      }
    });
  }
  ticking = false;
};
window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateOnScroll);
    ticking = true;
  }
}, { passive: true });
updateOnScroll();

// Subtle pointer tilt on desktop cards; disabled on touch and reduced-motion devices.
if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.skill-card,.project-card,.experience-card,.certificate-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}


// Scroll-linked 3D movement for the Namaste greeting and engineering portfolio sections.
const namaste = document.querySelector('.namaste-3d');
const heroTitle = document.querySelector('.hero-title-3d');
const engineeringSections = document.querySelectorAll(
  '#education, #experience, #projects, #skills, #certifications'
);
const updatePortfolioDepth = () => {
  if (reduceMotion) return;
  const scrollY = window.scrollY || 0;
  if (namaste && heroTitle) {
    const heroProgress = Math.min(1, scrollY / Math.max(1, window.innerHeight * 0.8));
    namaste.style.setProperty('--greeting-scroll-depth', `${24 - heroProgress * 18}px`);
    namaste.style.transform =
      `translateY(${-heroProgress * 10}px) translateZ(${24 - heroProgress * 18}px) rotateX(${7 - heroProgress * 5}deg)`;
  }
  engineeringSections.forEach((section, index) => {
    const rect = section.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const rotate = Math.max(-2.5, Math.min(2.5, (0.5 - progress) * 5));
      section.style.setProperty('--section-depth-tilt', `${rotate}deg`);
    }
  });
};
window.addEventListener('scroll', updatePortfolioDepth, { passive: true });
updatePortfolioDepth();

// Highlight the section currently being explored and trigger its transition glow.
const portfolioSections = [...document.querySelectorAll('main > section.section:not(.hero)')];
const sectionLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
if ('IntersectionObserver' in window && portfolioSections.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        portfolioSections.forEach(section => section.classList.toggle('section-active', section === entry.target));
        const currentHash = `#${entry.target.id}`;
        sectionLinks.forEach(link => {
          const active = link.getAttribute('href') === currentHash;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    });
  }, { rootMargin: '-28% 0px -48% 0px', threshold: 0 });
  portfolioSections.forEach(section => sectionObserver.observe(section));
}
