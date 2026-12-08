// ====================================================
// DEVFOLIO X – MASTER JS ENGINE (PRODUCTION READY)
// ====================================================

(function() {
  "use strict";

  // ---------- UTILITIES ----------
  const throttle = (func, limit) => {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  // ---------- THEME MANAGER ----------
  const initTheme = () => {
    const themeToggle = document.querySelector('.theme-toggle');
    const storageKey = 'devfolio-theme';
    let savedTheme;
    try {
      savedTheme = localStorage.getItem(storageKey);
    } catch {
      // The toggle still works when browser storage is disabled.
    }

    const setTheme = (isLight) => {
      document.documentElement.classList.toggle('light-theme', isLight);
      themeToggle.textContent = isLight ? 'Dark Mode' : 'Light Mode';
    };
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    setTheme(savedTheme ? savedTheme === 'light' : prefersLight);

    themeToggle.addEventListener('click', () => {
      const isLight = !document.documentElement.classList.contains('light-theme');
      setTheme(isLight);
      try {
        localStorage.setItem(storageKey, isLight ? 'light' : 'dark');
      } catch {
        // The selection remains active for this page.
      }
    });
  };

  // ---------- ACTIVE SECTION ----------
  const initScrollObservers = () => {
    const header = document.querySelector('.main-header');
    const sections = [...document.querySelectorAll('.nav-list a')].map(link => {
      const section = document.getElementById(link.hash.slice(1));
      return { link, section, heading: section?.querySelector('h1, h2') || section };
    }).filter(entry => entry.section);
    if (!sections.length) return;

    let frame = 0;
    let active;
    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const readingLine = (header.offsetTop + header.offsetHeight + viewport) / 2;
      let next = sections[0];
      for (const entry of sections) {
        if (entry.heading.getBoundingClientRect().top > readingLine) break;
        next = entry;
      }
      const last = sections[sections.length - 1];
      const root = document.documentElement;
      if (window.scrollY > 0 && root.scrollHeight - (window.scrollY + viewport) <= 2 &&
        last.heading.getBoundingClientRect().top < viewport) next = last;
      if (next === active) return;
      active = next;
      for (const { link } of sections) {
        const isActive = link === active.link;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(schedule);
      sections.forEach(({ section }) => observer.observe(section));
    }
    update();
  };

  // ---------- LIQUID GLASS NAVIGATION LENS ----------
  const initNavLens = () => {
    const nav = document.getElementById('main-nav');
    const list = nav?.querySelector('.nav-list');
    const links = [...(list?.querySelectorAll('a') || [])];
    if (!links.length) return;

    const lens = document.createElement('span');
    lens.className = 'nav-lens';
    lens.setAttribute('aria-hidden', 'true');
    lens.hidden = true;
    nav.prepend(lens);

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const desktop = window.matchMedia('(min-width: 901px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let pointerX = null;
    let focusPreview = true;
    let frame = 0;
    let positioned = false;
    let center;
    let renderedWidth;
    let targetWidth = 0;
    let lastFrameTime;
    let destination = 0;
    let springFrame = 0;

    const animate = time => {
      springFrame = 0;
      const elapsed = lastFrameTime === undefined ? 0 : Math.min(time - lastFrameTime, 40);
      lastFrameTime = time;
      const progress = 1 - Math.exp(-elapsed / 75);
      center += (destination - center) * progress;
      renderedWidth += (targetWidth - renderedWidth) * progress;
      const settled = Math.abs(destination - center) < .2 && Math.abs(targetWidth - renderedWidth) < .2;
      if (settled) {
        center = destination;
        renderedWidth = targetWidth;
        lastFrameTime = undefined;
      }
      const stretch = Math.min(5, Math.abs(destination - center) / 18);
      lens.style.setProperty('--lens-center', `${center}px`);
      lens.style.width = `${renderedWidth + stretch}px`;
      if (!settled) springFrame = requestAnimationFrame(animate);
    };

    const render = () => {
      frame = 0;
      const focused = focusPreview && links.find(link => link === document.activeElement && link.matches(':focus-visible'));
      const current = links.find(link => link.classList.contains('active')) ||
        links.find(link => link.hash === window.location.hash) || links[0];
      const target = focused || current;
      const bounds = nav.getBoundingClientRect();
      const item = target.getBoundingClientRect();
      if (!item.width || !item.height) return;

      lens.style.setProperty('--lens-x', `${item.left - bounds.left + nav.scrollLeft - nav.clientLeft}px`);
      const inset = desktop.matches ? 4 : 0;
      lens.style.setProperty('--lens-y', `${item.top - bounds.top + nav.scrollTop - nav.clientTop + inset}px`);
      lens.style.height = `${item.height - inset * 2}px`;
      const tracksPointer = desktop.matches && !reducedMotion.matches;
      lens.classList.toggle('nav-lens-spring', tracksPointer);
      if (tracksPointer) {
        targetWidth = item.width;
        const first = links[0].getBoundingClientRect();
        const last = links.at(-1).getBoundingClientRect();
        const origin = bounds.left + nav.clientLeft;
        const pointer = pointerX === null || focused ? item.left + item.width / 2 : pointerX;
        destination = Math.max(first.left + first.width / 2,
          Math.min(last.left + last.width / 2, pointer)) - origin;
        if (center === undefined) {
          center = destination;
          renderedWidth = targetWidth;
          lens.style.setProperty('--lens-center', `${center}px`);
          lens.style.width = `${renderedWidth}px`;
        }
        if (!springFrame) springFrame = requestAnimationFrame(animate);
      } else {
        lens.style.width = `${item.width}px`;
        if (springFrame) cancelAnimationFrame(springFrame);
        springFrame = 0;
        center = undefined;
        lastFrameTime = undefined;
      }
      lens.hidden = false;
      if (!nav.classList.contains('nav-lens-ready')) nav.classList.add('nav-lens-ready');
      nav.dataset.lensTarget = target.hash.slice(1);
      nav.classList.toggle('nav-lens-preview', target !== current || pointerX !== null);
      if (!positioned) {
        positioned = true;
        requestAnimationFrame(() => lens.classList.add('is-positioned'));
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    list.addEventListener('pointermove', event => {
      if (!desktop.matches || !finePointer.matches || event.pointerType === 'touch' || reducedMotion.matches) return;
      pointerX = event.clientX;
      schedule();
    }, { passive: true });
    list.addEventListener('focusin', () => {
      focusPreview = true;
      schedule();
    });
    window.addEventListener('scroll', () => {
      if (pointerX === null && !focusPreview) return;
      pointerX = null;
      focusPreview = false;
      schedule();
    }, { passive: true });
    const returnToCurrent = () => {
      pointerX = null;
      schedule();
    };
    list.addEventListener('pointerleave', returnToCurrent);
    list.addEventListener('pointercancel', returnToCurrent);
    list.addEventListener('focusout', schedule);
    finePointer.addEventListener('change', returnToCurrent);
    desktop.addEventListener('change', returnToCurrent);
    reducedMotion.addEventListener('change', returnToCurrent);
    window.addEventListener('hashchange', schedule);
    window.addEventListener('resize', schedule, { passive: true });

    // Follow the existing section observer without introducing another scroll handler.
    new MutationObserver(schedule).observe(list, {
      subtree: true, attributes: true, attributeFilter: ['class']
    });
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(list);
    document.fonts?.ready.then(schedule);
    schedule();
  };

  // ---------- MOBILE MENU ----------
  const initMobileHeader = () => {
    const header = document.querySelector('.main-header');
    const mobile = window.matchMedia('(max-width: 900px)');
    const scrollPosition = () => {
      const root = document.scrollingElement;
      return Math.max(0, Math.min(window.scrollY, root.scrollHeight - root.clientHeight));
    };
    let previous = scrollPosition();
    let origin = previous;
    let direction = 0;
    let frame = 0;
    let navigationTimer = 0;

    const show = () => {
      header.classList.remove('header-hidden');
      origin = previous = scrollPosition();
      direction = 0;
    };
    const settleNavigation = () => {
      window.clearTimeout(navigationTimer);
      navigationTimer = window.setTimeout(() => {
        navigationTimer = 0;
        show();
      }, 180);
    };
    const update = () => {
      frame = 0;
      const position = scrollPosition();
      if (position <= 12 || navigationTimer || document.body.classList.contains('menu-open') ||
          header.querySelector(':focus-visible')) {
        show();
        return;
      }
      const delta = position - previous;
      if (Math.abs(delta) < 2) return;
      const nextDirection = Math.sign(delta);
      if (nextDirection !== direction) {
        origin = previous;
        direction = nextDirection;
      }
      previous = position;
      if (direction > 0 && position - origin >= 56) header.classList.add('header-hidden');
      if (direction < 0 && origin - position >= 16) header.classList.remove('header-hidden');
    };

    window.addEventListener('scroll', () => {
      if (!mobile.matches) return;
      if (navigationTimer) settleNavigation();
      if (!frame) frame = requestAnimationFrame(update);
    }, { passive: true });
    const showForNavigation = () => {
      if (!mobile.matches) return;
      show();
      settleNavigation();
    };
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (link?.hash && !event.defaultPrevented && !event.ctrlKey && !event.metaKey &&
          !event.shiftKey && !event.altKey) showForNavigation();
    });
    window.addEventListener('hashchange', showForNavigation);
    header.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) show();
    });
    mobile.addEventListener('change', show);
    window.addEventListener('pageshow', show);
  };

  const initMobileMenu = () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.getElementById('main-nav');
    const menuClose = navMenu.querySelector('.menu-close');
    const mobileLayout = window.matchMedia('(max-width: 900px)');

    const setMenu = (isOpen) => {
      navMenu.classList.toggle('show', isOpen);
      document.body.classList.toggle('menu-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    };

    const closeMenu = () => {
      setMenu(false);
      menuToggle.focus({ preventScroll: true });
    };

    menuToggle.addEventListener('click', () => {
      if (navMenu.classList.contains('show')) {
        closeMenu();
      } else {
        setMenu(true);
        menuClose.focus({ preventScroll: true });
      }
    });
    menuClose.addEventListener('click', closeMenu);
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (!navMenu.classList.contains('show')) return;
        setMenu(false);
        document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
      });
    });

    document.addEventListener('click', event => {
      if (!navMenu.classList.contains('show') || navMenu.contains(event.target) || menuToggle.contains(event.target)) return;
      if (navMenu.contains(document.activeElement)) closeMenu();
      else setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navMenu.classList.contains('show')) {
        closeMenu();
      }
    });
    mobileLayout.addEventListener('change', () => setMenu(false));
  };

  // ---------- CARD LIGHT FOLLOW ----------
  const initCardLight = () => {
  const cards = document.querySelectorAll('.blog-card');

  cards.forEach(card => {
    const handleMouseMove = throttle((e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--x', e.clientX - rect.left + 'px');
      card.style.setProperty('--y', e.clientY - rect.top + 'px');
    }, 16);

    card.addEventListener('mousemove', handleMouseMove);

    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--x', '50%');
      card.style.setProperty('--y', '50%');
    });
  });
};


  // ---------- TYPING EFFECT ----------
  const initTypingEffect = () => {
    const el = document.querySelector('.typing-text');
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fullText = el.textContent.trim();
    el.textContent = "";
    let index = 0;
    const typeNext = () => {
      if (index < fullText.length) {
        el.textContent += fullText[index];
        index++;
        setTimeout(typeNext, 60);
      } else {
        el.classList.add('typing-complete');
      }
    };
    setTimeout(typeNext, 400);
  };

  // ---------- PROJECT DISCLOSURE ----------
  const initProjectDisclosure = () => {
    const disclosure = document.querySelector('.projects-disclosure');
    const summary = disclosure.querySelector('summary');

    summary.addEventListener('click', () => {
      if (!disclosure.open || getComputedStyle(summary).position !== 'sticky') return;
      if (disclosure.getBoundingClientRect().top >= summary.getBoundingClientRect().top) return;

      requestAnimationFrame(() => {
        if (disclosure.open) return;
        summary.focus({ preventScroll: true });
        summary.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    });

    if (!('IntersectionObserver' in window)) return;
    const cueObserver = new IntersectionObserver(([entry]) => {
      summary.classList.toggle('show-expand-cue', !disclosure.open && entry.intersectionRatio >= 0.55);
    }, { threshold: 0.55 });
    cueObserver.observe(summary);

    disclosure.addEventListener('toggle', () => {
      if (disclosure.open) summary.classList.remove('show-expand-cue');
    });
  };

  // ---------- PROJECT SEARCH ----------
  const initProjectSearch = () => {
    const search = document.getElementById('project-search');
    const count = document.getElementById('project-count');
    const clear = document.querySelector('.projects-search-clear');
    const projects = [...document.querySelectorAll('#project-results .project-card')].map(card => ({
      card,
      title: card.querySelector('h3').textContent.toLowerCase(),
      repository: new URL(card.querySelector('.project-link-code').href).pathname.split('/').pop().toLowerCase()
    }));

    const filterProjects = () => {
      const query = search.value.trim().toLowerCase();
      clear.hidden = search.value === '';
      let matches = 0;
      projects.forEach(({ card, title, repository }) => {
        card.hidden = !title.includes(query) && !repository.includes(query);
        if (!card.hidden) matches++;
      });
      count.textContent = matches === 0 ? 'No matching projects' :
        `${matches} project${matches === 1 ? '' : 's'}`;
    };

    search.closest('.projects-search').hidden = false;
    search.addEventListener('input', filterProjects);
    clear.addEventListener('click', () => {
      search.value = '';
      search.focus();
      filterProjects();
    });
    filterProjects();
  };

  // ---------- MASTER INIT ----------
  const init = () => {
    initTheme();
    initScrollObservers();
    initMobileHeader();
    initNavLens();
    initMobileMenu();
    initCardLight();
    initTypingEffect();
    initProjectDisclosure();
    initProjectSearch();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
