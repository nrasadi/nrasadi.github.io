/* Small, dependency-free enhancements. Every feature is optional: without JS the
   content, links, BibTeX blocks and full publication list are still in the HTML. */
(function () {
  'use strict';

  function copyText(text, btn) {
    var done = function () {
      if (!btn) return;
      var label = btn.querySelector('.btn-label') || btn;
      var old = label.textContent;
      label.textContent = 'Copied!';
      btn.setAttribute('aria-live', 'polite');
      setTimeout(function () { label.textContent = old; }, 1600);
      var msg = btn.getAttribute('data-copy-msg') || 'Copied to the clipboard.';
      if (typeof window.notification === 'function') window.notification(msg);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  }
  function fallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* Buttons with data-copy (literal text) or data-copy-target (id of an element whose text is copied) */
  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-copy], [data-copy-target]');
    if (!btn) return;
    ev.preventDefault();
    var text = btn.getAttribute('data-copy');
    if (text === null) {
      var el = document.getElementById(btn.getAttribute('data-copy-target'));
      text = el ? el.textContent : '';
    }
    copyText(text.trim() + '\n', btn);
  });

  /* Copy buttons on code blocks inside articles */
  document.querySelectorAll('.mlsys-article pre, .page-prose pre').forEach(function (pre) {
    if (pre.closest('.bibtex-block')) return;
    var wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-sm copy-code'; b.innerHTML = '<span class="btn-label">Copy</span>';
    b.setAttribute('aria-label', 'Copy code');
    b.addEventListener('click', function () { copyText(pre.innerText, b); });
    wrap.appendChild(b);
  });

  /* Reading progress bar */
  var bar = document.getElementById('reading-progress');
  var article = document.querySelector('.mlsys-article');
  if (bar && article) {
    var onScroll = function () {
      var r = article.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var pct = total > 0 ? Math.min(100, Math.max(0, (-r.top / total) * 100)) : 100;
      bar.style.width = pct + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Table of contents from h2/h3 in the article */
  var toc = document.querySelector('.toc[data-auto]');
  if (toc && article) {
    var heads = article.querySelectorAll('h2[id], h3[id]');
    if (heads.length >= 2) {
      var ol = toc.querySelector('ol');
      heads.forEach(function (h) {
        var li = document.createElement('li');
        if (h.tagName === 'H3') li.className = 'toc-h3';
        var a = document.createElement('a');
        a.href = '#' + h.id; a.textContent = h.textContent;
        li.appendChild(a); ol.appendChild(li);
      });
      toc.hidden = false;
      toc.parentNode.classList.add('has-toc');
      if (window.matchMedia('(min-width: 1300px)').matches) toc.setAttribute('open', '');
      if ('IntersectionObserver' in window) {
        var links = toc.querySelectorAll('a');
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id); });
          });
        }, { rootMargin: '-80px 0px -70% 0px' });
        heads.forEach(function (h) { io.observe(h); });
      }
    }
  }

  /* Publication filters (year, topic, venue type) */
  var form = document.getElementById('pub-filters');
  if (form) {
    form.hidden = false;
    var items = document.querySelectorAll('.pub-item');
    var count = document.getElementById('pub-count');
    var yearHeads = document.querySelectorAll('.pub-year-head');
    var apply = function () {
      var y = form.year.value, t = form.topic.value, k = form.kind.value, shown = 0;
      items.forEach(function (it) {
        var ok = (!y || it.dataset.year === y) &&
                 (!k || it.dataset.kind === k) &&
                 (!t || ('|' + it.dataset.topics + '|').indexOf('|' + t + '|') !== -1);
        it.hidden = !ok; if (ok) shown++;
      });
      yearHeads.forEach(function (h) {
        h.hidden = !document.querySelector('.pub-item[data-year="' + h.dataset.year + '"]:not([hidden])');
      });
      if (count) count.textContent = shown + ' of ' + items.length + ' papers';
    };
    var qs = new URLSearchParams(window.location.search);
    ['year', 'topic', 'kind'].forEach(function (k) {
      var v = qs.get(k);
      if (v && form[k] && Array.prototype.some.call(form[k].options, function (o) { return o.value === v || o.text === v; })) form[k].value = v;
    });
    form.addEventListener('change', apply);
    form.addEventListener('reset', function () { setTimeout(apply, 0); });
    apply();
  }

  /* Every link opens in a new tab, except in-page anchors, mail, phone, and downloads. */
  function newTab(a) {
    var h = a.getAttribute('href') || '';
    if (!h || h.charAt(0) === '#' || /^(javascript|mailto|tel):/i.test(h) || a.hasAttribute('download')) return;
    a.target = '_blank';
    if (!/\bnoopener\b/.test(a.rel)) a.rel = (a.rel + ' noopener').trim();
  }
  document.querySelectorAll('a[href]').forEach(newTab);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a) newTab(a);
  }, true);

  /* The basketball in the hobbies list opens a theatre. Nothing is loaded before someone reaches for it. */
  var filmBall = document.querySelector('.film-ball');
  if (filmBall) {
    var theatre = function () { return import('/scripts/theatre.js?v=1'); };
    ['pointerenter', 'touchstart', 'focus'].forEach(function (e) { filmBall.addEventListener(e, function () { theatre().catch(function () {}); }, { once: true, passive: true }); });
    filmBall.addEventListener('click', function () { theatre().then(function (t) { t.open(filmBall); }); });
    if (location.hash === '#basketball') theatre().then(function (t) { t.open(filmBall, true); });
  }
})();
