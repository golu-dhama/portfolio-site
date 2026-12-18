// ====================================================
// DEVFOLIO X – MASTER JS ENGINE (PRODUCTION READY)
// ====================================================

(function() {
  "use strict";

  // ---------- THEME MANAGER ----------
  const initTheme = () => {
    const picker = document.querySelector('.theme-picker');
    const trigger = picker.querySelector('.theme-toggle');
    const panel = picker.querySelector('.theme-panel');
    const label = trigger.querySelector('.theme-current');
    const choices = [...panel.querySelectorAll('button')];
    const root = document.documentElement;
    let palette = root.dataset.theme;
    let mode = root.classList.contains('light-theme') ? 'light' : 'dark';

    const render = () => {
      root.dataset.theme = palette;
      root.classList.toggle('light-theme', mode === 'light');
      root.classList.toggle('dark', mode === 'dark');
      for (const choice of choices) {
        const selected = choice.dataset.palette === palette || choice.dataset.mode === mode;
        choice.setAttribute('aria-pressed', String(selected));
      }
      label.textContent = choices.find(choice => choice.dataset.palette === palette).textContent;
      trigger.setAttribute('aria-label', `Portfolio theme: ${label.textContent}, ${mode} mode`);
    };
    const toggle = open => {
      panel.hidden = !open;
      if (open) panel.scrollTop = 0;
      trigger.setAttribute('aria-expanded', String(open));
    };

    trigger.addEventListener('click', () => toggle(panel.hidden));
    panel.addEventListener('click', event => {
      const choice = event.target.closest('button');
      if (!choice) return;
      palette = choice.dataset.palette || palette;
      mode = choice.dataset.mode || mode;
      render();
      try {
        localStorage.setItem('devfolio-palette', palette);
        localStorage.setItem('devfolio-theme', mode);
      } catch {
        // The selection stays active for this page.
      }
    });
    picker.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || panel.hidden) return;
      event.stopPropagation();
      toggle(false);
      trigger.focus({ preventScroll: true });
    });
    picker.addEventListener('focusout', event => {
      if (!picker.contains(event.relatedTarget)) toggle(false);
    });
    document.addEventListener('click', event => {
      if (!panel.hidden && !picker.contains(event.target)) toggle(false);
    });
    render();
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
    let destination;
    let settleTimer;
    let navigationMoved = false;
    let viewportWidth = window.innerWidth;
    let settledAnchor = null;
    let resizeAnchor = null;
    let resizeTimer;
    let clickedHash;
    const clearResizeAnchor = () => {
      clearTimeout(resizeTimer);
      resizeAnchor = null;
    };
    const settle = () => {
      clearTimeout(settleTimer);
      destination = undefined;
      navigationMoved = false;
      schedule();
    };
    const waitForScroll = (delay = 220) => {
      if (!destination) return;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, delay);
    };
    const setActive = next => {
      if (next === active) return;
      active = next;
      for (const { link } of sections) {
        const isActive = link === active.link;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    };
    const followAnchor = (hash, fromHistory = false) => {
      clearResizeAnchor();
      const target = document.getElementById(hash.slice(1));
      const next = sections.find(({ section }) => section.contains(target));
      if (next !== destination) navigationMoved = false;
      destination = next;
      // A native smooth scroll can start after the hash changes.
      waitForScroll(1500);
      if (destination) setActive(destination);
      else schedule();
      // A history entry can contain a scroll position saved before its section was reached.
      if (fromHistory && next) target.scrollIntoView({ block: 'start' });
    };
    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const readingLine = (header.offsetTop + header.offsetHeight + viewport) / 2;
      let next = sections[0];
      const activeIndex = sections.indexOf(active);
      for (const [index, entry] of sections.entries()) {
        const buffer = activeIndex === -1 ? 0 : index <= activeIndex ? 16 : -16;
        if (index && entry.heading.getBoundingClientRect().top > readingLine + buffer) break;
        next = entry;
      }
      const last = sections[sections.length - 1];
      const root = document.documentElement;
      if (window.scrollY > 0 && root.scrollHeight - (window.scrollY + viewport) <= 2 &&
        last.heading.getBoundingClientRect().top < viewport) next = last;
      setActive(sections.find(({ section }) => section.contains(resizeAnchor)) || destination || next);
      if (resizeAnchor || viewportWidth !== window.innerWidth) return;
      const fragment = document.getElementById(location.hash.slice(1));
      settledAnchor = null;
      if (!fragment || !active.section.contains(fragment)) return;
      const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(fragment).scrollMarginTop) || 0;
      const top = window.scrollY + fragment.getBoundingClientRect().top - padding - margin;
      const position = Math.max(0, Math.min(top, root.scrollHeight - viewport));
      if (Math.abs(window.scrollY - position) <= 24) settledAnchor = fragment;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (!link?.hash || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      clickedHash = link.hash === location.hash ? undefined : link.hash;
      followAnchor(link.hash);
    });
    window.addEventListener('hashchange', () => {
      const fromHistory = location.hash !== clickedHash;
      clickedHash = undefined;
      followAnchor(location.hash, fromHistory);
    });
    window.addEventListener('scroll', () => {
      navigationMoved = Boolean(destination);
      waitForScroll();
      schedule();
    }, { passive: true });
    document.addEventListener('scrollend', () => {
      if (navigationMoved) settle();
    });
    for (const type of ['wheel', 'touchmove']) {
      window.addEventListener(type, () => {
        clearResizeAnchor();
        if (destination) settle();
      }, { passive: true });
    }
    const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
    window.addEventListener('keydown', event => {
      if (event.defaultPrevented || !scrollKeys.has(event.key) ||
          event.target.closest?.('input, textarea, select, button, [contenteditable], dialog')) return;
      clearResizeAnchor();
      if (destination) settle();
    });
    window.addEventListener('resize', () => {
      if (viewportWidth !== window.innerWidth) {
        viewportWidth = window.innerWidth;
        const fragment = document.getElementById(location.hash.slice(1));
        if (fragment && (fragment === resizeAnchor || fragment === settledAnchor ||
            destination?.section.contains(fragment))) {
          resizeAnchor = fragment;
          fragment.scrollIntoView({ block: 'start', behavior: 'instant' });
          clearTimeout(resizeTimer);
          // Responsive images and browser scroll anchoring can finish after the resize event.
          resizeTimer = setTimeout(() => {
            resizeAnchor = null;
            fragment.scrollIntoView({ block: 'start', behavior: 'instant' });
            schedule();
          }, 150);
        }
      }
      schedule();
    });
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
    nav.classList.add('nav-lens-ready');

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const desktop = window.matchMedia('(min-width: 901px)');
    let hoveredLink = null;
    let pendingHover = null;
    let hoverTimer;
    let focusPreview = true;
    let frame = 0;
    let positioned = false;

    const render = () => {
      frame = 0;
      const focused = focusPreview && links.find(link => link === document.activeElement && link.matches(':focus-visible'));
      const current = links.find(link => link.classList.contains('active')) ||
        links.find(link => link.hash === window.location.hash) || links[0];
      const target = focused || hoveredLink || current;
      const bounds = nav.getBoundingClientRect();
      const item = target.getBoundingClientRect();
      if (!item.width || !item.height) return;

      lens.style.setProperty('--lens-x', `${item.left - bounds.left + nav.scrollLeft - nav.clientLeft}px`);
      const inset = desktop.matches ? 4 : 0;
      lens.style.setProperty('--lens-y', `${item.top - bounds.top + nav.scrollTop - nav.clientTop + inset}px`);
      lens.style.height = `${item.height - inset * 2}px`;
      lens.style.width = `${item.width}px`;
      lens.hidden = false;
      nav.dataset.lensTarget = target.hash.slice(1);
      nav.classList.toggle('nav-lens-preview', target !== current);
      if (!positioned) {
        positioned = true;
        requestAnimationFrame(() => lens.classList.add('is-positioned'));
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const clearHover = () => {
      clearTimeout(hoverTimer);
      pendingHover = null;
      hoveredLink = null;
    };
    list.addEventListener('pointermove', event => {
      if (!desktop.matches || !finePointer.matches || event.pointerType === 'touch') return;
      const link = event.target.closest('a');
      if (link === pendingHover) return;
      clearTimeout(hoverTimer);
      pendingHover = link;
      if (link && link !== hoveredLink) {
        // Keep the previous preview while crossing gaps within the link row.
        hoverTimer = setTimeout(() => {
          hoveredLink = link;
          schedule();
        }, 75);
      }
    }, { passive: true });
    list.addEventListener('focusin', event => {
      // Pointer focus arrives before click. Keep the hover preview through that handoff.
      if (!event.target.matches(':focus-visible')) return;
      clearHover();
      focusPreview = true;
      schedule();
    });
    window.addEventListener('scroll', () => {
      if (!focusPreview && !hoveredLink && !pendingHover) return;
      clearHover();
      focusPreview = false;
      schedule();
    }, { passive: true });
    const returnToCurrent = () => {
      clearHover();
      schedule();
    };
    list.addEventListener('pointerleave', returnToCurrent);
    list.addEventListener('pointercancel', returnToCurrent);
    list.addEventListener('focusout', schedule);
    finePointer.addEventListener('change', returnToCurrent);
    desktop.addEventListener('change', returnToCurrent);
    window.addEventListener('hashchange', schedule);
    let layoutFrame = 0;
    const alignToLayout = () => {
      // Coordinates from the old layout should not animate into the new one.
      lens.classList.remove('is-positioned');
      cancelAnimationFrame(frame);
      render();
      cancelAnimationFrame(layoutFrame);
      layoutFrame = requestAnimationFrame(() => {
        layoutFrame = requestAnimationFrame(() => lens.classList.add('is-positioned'));
      });
    };
    window.addEventListener('resize', alignToLayout, { passive: true });

    // Follow the existing section observer without introducing another scroll handler.
    new MutationObserver(schedule).observe(list, {
      subtree: true, attributes: true, attributeFilter: ['class']
    });
    if ('ResizeObserver' in window) new ResizeObserver(alignToLayout).observe(list);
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
    const settleNavigation = (delay = 220) => {
      window.clearTimeout(navigationTimer);
      navigationTimer = window.setTimeout(() => {
        navigationTimer = 0;
        show();
      }, delay);
    };
    const update = () => {
      frame = 0;
      const position = scrollPosition();
      if (position <= 12 || navigationTimer || document.body.classList.contains('menu-open') ||
          header.querySelector(':focus-visible, .theme-toggle[aria-expanded="true"]')) {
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
      settleNavigation(1500);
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
    window.addEventListener('pageshow', () => {
      if (window.location.hash && mobile.matches) showForNavigation();
      else show();
    });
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
    navMenu.addEventListener('focusout', (event) => {
      if (event.relatedTarget && event.relatedTarget !== menuToggle && !navMenu.contains(event.relatedTarget) &&
          navMenu.classList.contains('show')) setMenu(false);
    });
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
            event.metaKey || event.shiftKey || event.altKey) return;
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

  // ---------- PROJECT DISCLOSURE ----------
  const initProjectDisclosure = () => {
    const disclosure = document.querySelector('.projects-disclosure');
    const summary = disclosure.querySelector('summary');
    const archiveLink = document.querySelector('.projects-header-actions a');

    const openFromHash = () => {
      if (location.hash === archiveLink.hash) disclosure.open = true;
    };
    archiveLink.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.shiftKey || event.altKey) return;
      disclosure.open = true;
    });
    window.addEventListener('hashchange', openFromHash);
    openFromHash();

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
    const searchTerms = value => value.toLowerCase().split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);
    const projects = [...document.querySelectorAll('#project-results .project-card')].map(card => ({
      card,
      terms: searchTerms(card.querySelector('h3').textContent + ' ' +
        new URL(card.querySelector('.project-link-code').href).pathname.split('/').pop())
    }));

    const filterProjects = () => {
      const query = searchTerms(search.value);
      const hasSearch = search.value.trim() !== '';
      clear.hidden = search.value === '';
      let matches = 0;
      projects.forEach(({ card, terms }) => {
        card.hidden = hasSearch && (!query.length || !query.every(word => terms.some(term => term.includes(word))));
        if (!card.hidden) matches++;
      });
      count.classList.toggle('is-empty', matches === 0);
      const message = matches === 0 ? 'No matching projects. Try fewer words or clear your search.' :
        `${matches} project${matches === 1 ? '' : 's'}`;
      if (count.textContent !== message) count.textContent = message;
    };

    const archive = search.closest('.projects-disclosure');
    const savedQuery = history.state?.projectArchiveQuery;
    if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward' &&
        typeof savedQuery === 'string') {
      archive.open = true;
      search.value = savedQuery;
    }

    archive.querySelector('#project-results').addEventListener('click', event => {
      const link = event.target.closest('a[href^="https://"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.shiftKey || event.altKey) return;
      history.replaceState({ ...history.state, projectArchiveQuery: search.value }, '');
    });

    search.closest('.projects-search').hidden = false;
    search.addEventListener('input', filterProjects);
    clear.addEventListener('click', () => {
      search.value = '';
      search.focus();
      filterProjects();
    });
    filterProjects();
  };

  const initPortfolioSearch = () => {
    const dialog = document.getElementById('portfolio-search');
    const trigger = document.getElementById('portfolio-search-open');
    const input = document.getElementById('portfolio-search-input');
    const clear = document.getElementById('portfolio-search-clear');
    const results = document.getElementById('portfolio-search-results');
    const status = document.getElementById('portfolio-search-status');
    const sectionLinks = [...document.querySelectorAll('.nav-list a')]
      .map(link => ({ title: link.textContent.trim(), href: link.hash, type: 'Section' }));
    const projectLinks = [...document.querySelectorAll('.project-card')]
      .map(card => {
        const link = card.querySelector('a.project-link-demo, a.action-primary');
        const href = link?.getAttribute('href');
        return {
          title: card.querySelector('h3')?.textContent.trim(),
          href: href?.startsWith('#') ? href : link?.href,
          type: href?.startsWith('#') ? 'Case study' : 'Live demo',
          source: href?.startsWith('#') ? card.querySelector('.project-link-code')?.href : undefined
        };
      })
      .filter(entry => entry.title && entry.href);
    const normalizeSearch = value => value.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim();
    const entries = [...sectionLinks, ...new Map(projectLinks.map(entry => [entry.href, entry])).values()]
      .map(entry => ({ ...entry, searchTitle: normalizeSearch(entry.title), searchPath: entry.href.startsWith('#') && !entry.source ? '' : normalizeSearch(new URL(entry.source || entry.href).pathname.split('/').filter(Boolean).at(-1) || '') }));
    let openFrom;
    let navigateTo;

    const render = () => {
      const query = normalizeSearch(input.value);
      const words = query ? query.split(/\s+/) : [];
      const rank = (entry) => {
        if (entry.searchTitle === query) return 0;
        if (entry.searchTitle.startsWith(query)) return 1;
        return words.every(word => entry.searchTitle.includes(word)) ? 2 : 3;
      };
      const matches = entries.filter(entry => words.every(word =>
        entry.searchTitle.includes(word) || entry.searchPath.includes(word)));
      if (query) matches.sort((first, second) => rank(first) - rank(second));
      results.scrollTop = 0;
      results.replaceChildren(...matches.map(entry => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const detail = document.createElement('span');
        link.href = entry.href;
        link.textContent = entry.title;
        detail.textContent = entry.type;
        link.append(detail);
        item.append(link);
        return item;
      }));
      clear.hidden = input.value === '';
      const message = !query ? '' : matches.length
        ? `${matches.length} result${matches.length === 1 ? '' : 's'}`
        : 'No matches. Try a shorter search or clear the field to see all results.';
      if (status.textContent !== message) status.textContent = message;
    };

    const show = () => {
      if (document.querySelector('dialog[open]')) return;
      openFrom = document.activeElement;
      navigateTo = null;
      input.value = '';
      render();
      dialog.showModal();
      input.focus();
    };

    trigger.querySelector('kbd').textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
    trigger.hidden = false;
    trigger.addEventListener('click', show);
    input.addEventListener('input', render);
    clear.addEventListener('click', () => {
      input.value = '';
      input.focus();
      render();
    });
    results.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const href = link.getAttribute('href');
      navigateTo = href.startsWith('#') ? document.getElementById(href.slice(1)) : null;
      dialog.close();
    });
    dialog.addEventListener('close', () => {
      (navigateTo || openFrom)?.focus({ preventScroll: true });
    });
    dialog.addEventListener('keydown', event => {
      if (event.isComposing || event.keyCode === 229) return;
      const links = [...results.querySelectorAll('a')];
      const active = document.activeElement;
      const index = links.indexOf(active);
      if (!links.length || (active !== input && index < 0)) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = index < 0
          ? (event.key === 'ArrowDown' ? links[0] : links.at(-1))
          : (links[index + (event.key === 'ArrowDown' ? 1 : -1)] || input);
        next.focus();
      } else if (event.key === 'Enter' && active === input && input.value.trim()) {
        event.preventDefault();
        links[0].click();
      }
    });
    document.addEventListener('keydown', event => {
      if (event.defaultPrevented || !(event.ctrlKey || event.metaKey) ||
          event.shiftKey || event.altKey || event.key.toLowerCase() !== 'k' ||
          (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) ||
          document.querySelector('dialog[open]')) return;
      event.preventDefault();
      show();
    });
  };

  const initPrivateCv = (panel) => {
    const endpoint = panel.dataset.endpoint;
    const form = document.getElementById('private-cv-form');
    const requestButton = document.getElementById('private-cv-request');
    const check = document.getElementById('private-cv-check');
    const open = document.getElementById('private-cv-open');
    const download = document.getElementById('private-cv-download');
    const reset = document.getElementById('private-cv-reset');
    const status = document.getElementById('private-cv-status');
    const preview = document.getElementById('private-cv-preview');
    const frame = preview.querySelector('iframe');
    const previewTab = document.getElementById('private-cv-preview-tab');
    const previewDownload = document.getElementById('private-cv-preview-download');
    const storageKey = 'portfolio-private-cv-request';
    let token;
    let polling;
    let expiryTimer;
    let checkingToken;
    let fileUrl;

    panel.hidden = false;

    try { token = localStorage.getItem(storageKey); } catch {}

    const expiredMessage = 'Send a new request to open or download the CV again.';
    const setStatus = (title, detail = '') => {
      if (status.textContent === [title, detail].filter(Boolean).join(' ')) return;
      if (!title) {
        status.replaceChildren();
        return;
      }
      const label = document.createElement('strong');
      label.textContent = title;
      status.replaceChildren(label, detail ? ' ' + detail : '');
    };

    const call = (path, method = 'GET', body) => fetch(endpoint + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } :
        token ? { Authorization: 'Bearer ' + token } : {},
      body,
      redirect: 'error',
      signal: AbortSignal.timeout(12000)
    });

    const releasePreview = () => {
      frame.removeAttribute('src');
      previewTab.removeAttribute('href');
      previewDownload.removeAttribute('href');
      if (fileUrl) URL.revokeObjectURL(fileUrl);
      fileUrl = null;
    };

    const closePreview = () => {
      if (preview.open) preview.close();
      releasePreview();
    };
    preview.addEventListener('close', () => {
      if (preview.open) return;
      releasePreview();
      if (!open.hidden) open.focus({ preventScroll: true });
    });

    const resetView = (message = '') => {
      const activeElement = document.activeElement;
      const previewFocused = preview.contains(activeElement);
      clearInterval(polling);
      clearTimeout(expiryTimer);
      closePreview();
      check.hidden = open.hidden = download.hidden = reset.hidden = true;
      form.hidden = false;
      setStatus(message ? 'CV access expired' : '', message);
      if (previewFocused || [check, open, download, reset].includes(activeElement)) {
        form.elements.name.focus({ preventScroll: true });
      }
    };

    const clearRequest = (message) => {
      try {
        if (localStorage.getItem(storageKey) === token) localStorage.removeItem(storageKey);
      } catch {}
      token = null;
      resetView(message);
    };

    const watchExpiry = (expiresAt, serverTime, activeToken) => {
      clearTimeout(expiryTimer);
      if (!Number.isFinite(expiresAt)) return;
      expiryTimer = setTimeout(() => {
        if (activeToken === token) clearRequest(expiredMessage);
      }, Math.max(0, expiresAt - (serverTime || Date.now())));
    };

    const showApprovalWindow = (accessStarted, expiresAt) => {
      if (!accessStarted || !Number.isFinite(expiresAt)) {
        setStatus('Access approved', 'Your 8-hour access window starts when you first open or download the CV.');
        return;
      }
      const expiryLabel = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
        .format(expiresAt);
      setStatus('CV access active', 'Your access expires ' + expiryLabel + '. After that, send a new request.');
    };

    const checkStatus = async () => {
      if (!token || checkingToken === token || document.hidden) return;
      const activeToken = token;
      checkingToken = activeToken;
      try {
        const response = await call('/request');
        if (activeToken !== token) return;
        if (response.status === 404 || response.status === 410) {
          clearRequest(expiredMessage);
          return;
        }
        if (!response.ok) throw new Error();
        const request = await response.json();
        if (activeToken !== token) return;
        watchExpiry(request.expiresAt, request.serverTime, activeToken);
        const focusedCheck = document.activeElement === check;
        const focusedFileAction = [open, download].includes(document.activeElement);
        form.hidden = true;
        check.hidden = request.approved;
        open.hidden = download.hidden = !request.approved;
        if (request.approved) {
          showApprovalWindow(request.accessStarted, request.expiresAt);
          clearInterval(polling);
          if (focusedCheck) open.focus({ preventScroll: true });
        } else {
          closePreview();
          setStatus('Waiting for approval', 'This page checks automatically while open. You can also return in this browser. Request ID ' + request.id.slice(0, 8) + '.');
          if (focusedFileAction) check.focus({ preventScroll: true });
        }
      } catch {
        if (activeToken === token && !check.hidden) setStatus('Could not check approval', 'Use Check approval to try again.');
      } finally {
        if (checkingToken === activeToken) checkingToken = null;
      }
    };

    const startChecking = (restoreFocus = false) => {
      clearInterval(polling);
      form.hidden = true;
      check.hidden = false;
      reset.hidden = false;
      setStatus('Checking approval…');
      if (restoreFocus) check.focus({ preventScroll: true });
      polling = setInterval(checkStatus, 12000);
      checkStatus();
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (requestButton.disabled) return;
      const keyboardFocus = form.contains(document.activeElement);
      const stillInForm = () => keyboardFocus &&
        (document.activeElement === document.body || form.contains(document.activeElement));
      requestButton.disabled = true;
      setStatus('Sending your CV request…');
      try {
        const details = Object.fromEntries(new FormData(form));
        const response = await call('/request', 'POST', JSON.stringify(details));
        const request = await response.json();
        if (!response.ok) throw new Error(request.error);
        token = request.token;
        try { localStorage.setItem(storageKey, token); } catch {}
        form.reset();
        startChecking(stillInForm());
      } catch (error) {
        setStatus('Could not send your request', ['Enter your name and a valid work email.', 'Too many requests. Try again shortly.'].includes(error.message)
          ? error.message : 'Your details are still here. Try submitting again.');
      } finally {
        requestButton.disabled = false;
        if (form.hidden === false && stillInForm() && document.activeElement === document.body) {
          requestButton.focus({ preventScroll: true });
        }
      }
    });
    check.addEventListener('click', () => {
      if (!token || check.hidden) return;
      setStatus('Checking approval…');
      checkStatus();
    });
    reset.addEventListener('click', () => {
      if (!window.confirm('Forget this browser’s saved CV request and start a new one?')) return;
      clearRequest('');
      form.reset();
      form.elements.name.focus();
    });
    window.addEventListener('storage', (event) => {
      if (event.key !== storageKey || event.newValue === token) return;
      token = event.newValue;
      resetView();
      if (token) startChecking();
    });
    window.addEventListener('focus', checkStatus);
    window.addEventListener('pageshow', checkStatus);
    document.addEventListener('visibilitychange', checkStatus);

    const showFile = async (save) => {
      if (!save && preview.open) return;
      const activeToken = token;
      open.disabled = download.disabled = true;
      try {
        const response = await call('/request/cv');
        if (activeToken !== token) return;
        if (response.status === 404 || response.status === 410) {
          clearRequest(expiredMessage);
          return;
        }
        if (response.status === 403) {
          await checkStatus();
          return;
        }
        if (!response.ok || response.headers.get('Content-Type') !== 'application/pdf') throw new Error();
        const pdf = await response.blob();
        if (activeToken !== token) return;
        const expiresAt = Number(response.headers.get('X-CV-Access-Expires')) || NaN;
        watchExpiry(expiresAt, Number(response.headers.get('X-CV-Server-Time')), activeToken);
        showApprovalWindow(true, expiresAt);
        const url = URL.createObjectURL(pdf);
        if (save) {
          const link = document.createElement('a');
          link.href = url;
          link.download = 'Azad-Dhama-CV.pdf';
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        } else {
          if (fileUrl) URL.revokeObjectURL(fileUrl);
          fileUrl = url;
          frame.src = fileUrl + '#view=FitH&pagemode=none';
          previewTab.href = fileUrl;
          previewDownload.href = fileUrl;
          preview.showModal();
        }
      } catch {
        if (activeToken === token) setStatus(save ? 'Could not download the CV' : 'Could not open the CV', 'Please try again.');
      } finally {
        open.disabled = download.disabled = false;
      }
    };
    open.addEventListener('click', () => showFile(false));
    download.addEventListener('click', () => showFile(true));
    if (token) startChecking();
  };

  // ---------- MASTER INIT ----------
  const init = () => {
    initTheme();
    initScrollObservers();
    initMobileHeader();
    initNavLens();
    initMobileMenu();
    initProjectDisclosure();
    initProjectSearch();
    initPortfolioSearch();
    initPrivateCv(document.getElementById('private-cv-access'));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
