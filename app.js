/* ============================================================
   LIGHTSPRAY MANUAL 2026 — interactions
   ============================================================ */
(function () {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  /* ---------- Reading progress + back to top ---------- */
  const bar = $('#progressBar');
  const toTop = $('#toTop');
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    bar.style.width = pct + '%';
    toTop.classList.toggle('show', window.scrollY > 700);
    updateSpy();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Scroll spy ---------- */
  const spyTargets = $$('section[id]').filter(s => /^(overview|purpose|film|ch\d)$/.test(s.id));
  const sideLinks = $$('.side-link');
  const navLinks = $$('.topnav a');
  function updateSpy() {
    const line = window.scrollY + 140;
    let current = 'overview';
    for (const sec of spyTargets) {
      if (sec.offsetTop <= line) current = sec.id;
    }
    sideLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
    navLinks.forEach(a => a.classList.toggle('active', a.dataset.nav === current));
  }

  /* ---------- Mobile menu ---------- */
  const sidebar = $('#sidebar');
  const menuBtn = $('#menuBtn');
  menuBtn.addEventListener('click', () => {
    const open = sidebar.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('.side-link, .side-sub a').forEach(a =>
    a.addEventListener('click', () => {
      sidebar.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    })
  );

  /* ---------- Search ---------- */
  const search = $('#search');
  const results = $('#searchResults');
  const index = [];

  $$('[data-search]').forEach(el => {
    const heading = el.querySelector('h1, h2, h3');
    const title = heading ? heading.textContent.trim().replace(/\s+/g, ' ') : (el.id || 'Section');
    const chapter = el.closest('section')?.querySelector('h2')?.textContent.trim() || 'Overview';
    index.push({
      id: el.id,
      title,
      chapter,
      titleText: title.toLowerCase(),
      text: (el.dataset.search + ' ' + el.textContent).replace(/\s+/g, ' ').toLowerCase()
    });
  });

  function renderResults(q) {
    const query = q.trim().toLowerCase();
    if (!query) { results.classList.remove('open'); results.innerHTML = ''; return; }
    const words = query.split(/\s+/);
    const hits = index
      .filter(item => words.every(w => item.text.includes(w)))
      .sort((a, b) => {
        const score = item => words.reduce((n, w) => n + (item.titleText.includes(w) ? 2 : 0) + (item.text.includes(w) ? 1 : 0), 0);
        return score(b) - score(a);
      })
      .slice(0, 8);
    if (!hits.length) {
      results.innerHTML = '<div class="empty">No matches in this manual.</div>';
    } else {
      results.innerHTML = hits.map(h =>
        `<a href="#${h.id}" role="option"><strong>${h.title}</strong><span>${h.chapter}</span></a>`
      ).join('');
      $$('a', results).forEach(a => a.addEventListener('click', () => {
        results.classList.remove('open');
        search.value = '';
      }));
    }
    results.classList.add('open');
  }

  search.addEventListener('input', e => renderResults(e.target.value));
  search.addEventListener('focus', () => { if (search.value) renderResults(search.value); });
  document.addEventListener('click', e => {
    if (!e.target.closest('.search-wrap')) results.classList.remove('open');
  });

  /* ---------- Keyboard shortcut ---------- */
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      search.focus();
    }
    if (e.key === 'Escape') {
      results.classList.remove('open');
      closeLightbox();
      if (document.activeElement === search) search.blur();
    }
  });

  /* ---------- Copy buttons ---------- */
  $$('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        toast('Copied to clipboard');
      } catch (err) {
        toast('Copy failed — select the text manually');
      }
    });
  });

  /* ---------- Lightbox ---------- */
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  function closeLightbox() { lightbox.hidden = true; lightboxImg.removeAttribute('src'); }
  $$('.figure img').forEach(img => {
    img.addEventListener('click', () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.hidden = false;
    });
  });
  $('#lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.block, .chapter-head, .purpose-inner, .film-inner, .process-grid, .figure-row');
  if ('IntersectionObserver' in window) {
    revealEls.forEach(el => el.classList.add('reveal'));
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(el => io.observe(el));
  }

  /* ---------- Init ---------- */
  onScroll();
})();
