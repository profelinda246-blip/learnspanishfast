/* ==========================================================================
   Learn Spanish Fast hoy — shared behaviour
   Vanilla JS, no build step. Split by feature; each is a no-op if its
   markup isn't present on the page, so this one file can be shared.
   ========================================================================== */
(function () {
  'use strict';

  if (!window.lsfLeadPing) {
    var lh = document.createElement('script');
    lh.src = '/js/lead-hook.js';
    document.head.appendChild(lh);
  }

  /* ------------------------------------------------------ courses flyout
     Opens on hover (desktop) and on focus/click (keyboard + touch).
     Closes on mouseleave, Escape, or a click outside. This fixes the
     accessibility gap the design handoff explicitly flagged: the
     prototype was hover-only with no keyboard or touch support. */
  function initFlyouts() {
    document.querySelectorAll('.flyout').forEach(function (wrap) {
      var trigger = wrap.querySelector('.flyout-trigger');
      var panel = wrap.querySelector('.flyout-panel');
      if (!trigger || !panel) return;

      var closeTimer = null;

      function open() {
        if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
        panel.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
      }
      function close() {
        if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
        panel.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      }
      // Small delay before closing on mouseleave, cancelled by open(): a
      // short, fast mouse move from the trigger to the panel can briefly
      // leave the .flyout box (e.g. crossing the gap above the panel), and
      // closing immediately on that would drop the menu before a click on
      // an item can land.
      function scheduleClose() {
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = setTimeout(close, 200);
      }

      wrap.addEventListener('mouseenter', open);
      wrap.addEventListener('mouseleave', scheduleClose);
      trigger.addEventListener('focus', open);
      wrap.addEventListener('focusout', function (e) {
        if (!wrap.contains(e.relatedTarget)) close();
      });
      wrap.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(); trigger.focus(); }
      });
      document.addEventListener('click', function (e) {
        if (!wrap.contains(e.target)) close();
      });
    });
  }

  /* --------------------------------------------------------- FAQ accordion
     One row open at a time; clicking the open row closes it. */
  function initFaq() {
    var rows = document.querySelectorAll('.faq-row');
    if (!rows.length) return;

    rows.forEach(function (row) {
      var btn = row.querySelector('.faq-q');
      var sign = row.querySelector('.faq-sign');
      var answer = row.querySelector('.faq-a');
      btn.addEventListener('click', function () {
        var isOpen = btn.getAttribute('aria-expanded') === 'true';
        rows.forEach(function (r) {
          var b = r.querySelector('.faq-q');
          var s = r.querySelector('.faq-sign');
          var a = r.querySelector('.faq-a');
          b.setAttribute('aria-expanded', 'false');
          s.textContent = '+';
          a.hidden = true;
        });
        if (!isOpen) {
          btn.setAttribute('aria-expanded', 'true');
          sign.textContent = '−';
          answer.hidden = false;
        }
      });
    });
  }

  /* ------------------------------------------------------- placement quiz
     Score = number ticked, min(score, 6) looks up the recommendation.
     Statements are ordered by difficulty, so count is a proxy for
     "highest thing you can do" (see BEHAVIOR.md open question
     about using the highest-ticked index instead — noted for Linda). */
  var RESULTS = [
    { level: 'Beginning I', slug: 'beginning-i', body: "Start at the beginning, and enjoy it. This class is for true beginners and for anyone who took Spanish at school but still can't speak it. You'll acquire the top 100+ verbs and words through storytelling and finish able to talk about yourself in the present tense.", cta: 'See Beginning I' },
    { level: 'Beginning I', slug: 'beginning-i', body: 'Beginning I is still your class. You have a few words already, which will make the first weeks comfortable rather than easy, and you’ll build real spoken fluency in the present tense from there.', cta: 'See Beginning I' },
    { level: 'Beginning II', slug: 'beginning-ii', body: 'You can speak on familiar topics in the present, so Beginning II is the right jump: real language in real situations, the basic past tense from the first class, and everything from Beginning I reinforced.', cta: 'See Beginning II' },
    { level: 'Intermediate', slug: 'intermediate', body: 'You are ready for Intermediate (prerequisite: Beginning II or equivalent). Expect a review of the present indicative, then the past tense, all through stories and small-group talking rather than drills.', cta: 'See Intermediate' },
    { level: 'Advanced I', slug: 'advanced-i', body: "You already narrate in the past and read comfortably, so Advanced I fits: a guided conversation course entirely in Spanish, across the past, present, future and subjunctive.", cta: 'See Advanced I' },
    { level: 'Advanced II', slug: 'advanced-ii', body: 'You belong in the top class: abstract ideas across multiple tenses, real conversation at pace, and no grammar drills in sight. Advanced II continues Advanced I, and confident speakers can also join it directly.', cta: 'See Advanced II' },
    { level: 'Advanced II', slug: 'advanced-ii', body: 'You can do everything on the list, so come talk to Profe Linda about Advanced II.', cta: 'See Advanced II' }
  ];

  function initPlacement() {
    var rows = document.querySelectorAll('.check-row');
    if (!rows.length) return;

    var kicker = document.getElementById('result-kicker');
    var levelEl = document.getElementById('result-level');
    var bodyEl = document.getElementById('result-body');
    var ctaEl = document.getElementById('result-cta');
    var resetBtn = document.getElementById('result-reset');

    var picked = new Set();

    function render() {
      rows.forEach(function (row, i) {
        var dot = row.querySelector('.check-dot');
        var isPicked = picked.has(i);
        dot.classList.toggle('is-checked', isPicked);
        dot.textContent = isPicked ? '✓' : '';
        row.setAttribute('aria-pressed', isPicked ? 'true' : 'false');
      });

      var score = picked.size;
      var r = RESULTS[Math.min(score, 6)];
      kicker.textContent = score === 0 ? 'Tick the statements above' : 'Ticked ' + score + ' of 6 · suggested class';
      levelEl.textContent = r.level;
      bodyEl.textContent = r.body;
      ctaEl.textContent = r.cta;
      ctaEl.href = 'all-classes.html#' + r.slug;
    }

    rows.forEach(function (row, i) {
      row.addEventListener('click', function () {
        if (picked.has(i)) picked.delete(i); else picked.add(i);
        render();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        picked.clear();
        render();
      });
    }

    render();
  }

  /* ---------------------------------------------------------- thank you
     One page (thank-you.html) shared by all 5 Stripe Payment Links,
     each configured in the Stripe Dashboard to redirect here with
     ?class=<slug> after a successful payment. Reads the slug and
     fills in that class's recap + materials; falls back to a generic
     message if the slug is missing or unrecognized. */
  function initThankYou() {
    var recap = document.getElementById('ty-recap');
    if (!recap) return;

    var CLASSES = {
      'beginning-i': {
        name: 'Beginning I',
        format: 'Live via Zoom',
        meets: 'Thursdays, 5:20 to 7:00pm · 7 weeks',
        term: 'Jan 28 to Mar 11, 2027',
        novelTitle: 'Pobre Ana',
        novel: ' (paperback).',
        workbook: 'Amazon: LSF Beginning I curriculum.',
        workbookUrl: 'https://www.amazon.com/dp/B0DX29JDT3',
        coverUrl: 'https://www.tprsbooks.com/shop/pobre-ana/',
        novelImg: 'img/novel-pobre-ana.jpg',
        novelAlt: 'Pobre Ana novel cover, by Blaine Ray'
      },
      'beginning-ii': {
        name: 'Beginning II',
        meets: 'Thursdays, 5:20 to 7:00pm · 7 weeks',
        term: 'Oct 22 to Dec 10, 2026',
        novelTitle: 'Aventuras en el Día de los Muertos',
        novel: '.',
        workbook: 'Amazon: LSF curriculum book.',
        workbookUrl: 'https://www.amazon.com/dp/B0FVFM4JPP',
        coverUrl: 'https://www.tprsbooks.com/shop/aventuras-en-el-dia-de-los-muertos/',
        novelImg: 'img/novel-aventuras-dia-de-los-muertos.webp',
        novelAlt: 'Aventuras en el Día de los Muertos novel cover, by Eliana Peck, PhD and Laura Drury'
      },
      'intermediate': {
        name: 'Intermediate',
        prereq: 'After {link} or equivalent',
        prereqLink: { text: 'Beginning II', href: 'all-classes.html#beginning-ii' },
        meets: 'Wednesdays, 5:20 to 7:00pm · 6 weeks',
        term: 'Feb 3 to Mar 10, 2027',
        novelTitle: 'Robo en la Noche',
        novel: ', by Kristy Placido (paperback).',
        workbook: 'Amazon: LSF curriculum book — link coming soon. Email Profe Linda if you need it sooner.',
        coverUrl: 'https://www.waysidepublishing.com/languages/spanish/robo-en-la-noche',
        novelImg: 'img/novel-robo-en-la-noche.webp',
        novelAlt: 'Robo en la Noche novel cover, by Kristy Placido'
      },
      'advanced-i': {
        name: 'Advanced I',
        prereq: 'Comfortable with the subjunctive and most tenses',
        meets: 'Tuesdays, 5:20 to 7:00pm · 5 weeks',
        term: 'Feb 9 to Mar 9, 2027',
        novelTitle: 'La Casa en Mango Street',
        novel: ', by Sandra Cisneros (25th anniversary edition, translated by Elena Poniatowska).',
        workbook: 'Amazon: activity guide for this novel — link coming soon. Email Profe Linda if you need it sooner.',
        coverUrl: 'https://www.amazon.com/dp/B00C8S9VAW',
        novelImg: 'img/novel-casa-mango-street.webp',
        novelAlt: 'La Casa en Mango Street novel cover, by Sandra Cisneros, translated by Elena Poniatowska (25th anniversary edition)',
        continuation: {
          text: 'Advanced I & II are designed as one continuous course, and that’s still what we recommend — but if you’re already a confident speaker, Advanced II can be taken on its own. If you haven’t registered for it yet and want to continue, here’s the link.',
          href: 'https://buy.stripe.com/6oUaEQ1fafEz74pbCycZa05',
          linkText: 'Register for Advanced II →'
        }
      },
      'advanced-ii': {
        name: 'Advanced II',
        prereq: 'Comfortable speaking Spanish (Advanced I recommended, not required)',
        meets: 'Tuesdays, 5:20 to 7:00pm · 5 weeks',
        term: 'Oct 20 to Nov 17, 2026',
        novelTitle: 'Vida o Muerte en el Cusco',
        novel: ', by Lisa Ray Turner and Blaine Ray — same novel, continued.',
        workbook: 'Amazon: Advanced Activity & Comprehension Guide.',
        workbookUrl: 'https://www.amazon.com/dp/B0HJ6TSK97',
        coverUrl: 'https://www.tprsbooks.com/shop/vida-o-muerte-en-el-cusco/',
        novelImg: 'img/novel-vida-o-muerte-cusco.jpg',
        novelAlt: 'Vida o Muerte en el Cusco novel cover, by Lisa Ray Turner and Blaine Ray'
      }
    };

    var slug = new URLSearchParams(location.search).get('class');
    var data = slug && CLASSES[slug];
    var materials = document.getElementById('ty-materials');
    var fallback = document.getElementById('ty-fallback');

    if (!data) {
      recap.hidden = true;
      if (materials) materials.hidden = true;
      if (fallback) fallback.hidden = false;
      return;
    }

    document.getElementById('ty-heading').textContent = 'Gracias, ' + data.name + '!';
    document.getElementById('ty-lead').textContent =
      'You’re registered for ' + data.name + '. We’ll send the Zoom link and reading guide before your first class.';
    document.getElementById('ty-class-name').textContent = data.name;
    document.getElementById('ty-meets').textContent = data.meets;
    document.getElementById('ty-term').textContent = data.term;
    var novelEl = document.getElementById('ty-novel');
    novelEl.textContent = '';
    var novelLink = document.createElement('a');
    novelLink.href = data.coverUrl;
    novelLink.target = '_blank';
    novelLink.rel = 'noopener';
    novelLink.textContent = data.novelTitle;
    novelEl.appendChild(novelLink);
    novelEl.appendChild(document.createTextNode(data.novel));
    var workbookEl = document.getElementById('ty-workbook');
    workbookEl.textContent = data.workbook + ' ';
    if (data.workbookUrl) {
      var workbookLink = document.createElement('a');
      workbookLink.href = data.workbookUrl;
      workbookLink.target = '_blank';
      workbookLink.rel = 'noopener';
      workbookLink.textContent = 'Buy on Amazon →';
      workbookEl.appendChild(workbookLink);
    }

    var coverBox = document.getElementById('ty-novel-cover');
    var coverLink = document.getElementById('ty-novel-link');
    if (coverLink) {
      if (data.coverUrl) {
        coverLink.href = data.coverUrl;
        coverLink.setAttribute('aria-label', data.novelAlt.replace(/ novel cover.*/, '') + ': see the book (opens in a new tab)');
      } else {
        coverLink.removeAttribute('href');
        coverLink.classList.remove('cover-link');
      }
    }
    var novelImg = document.getElementById('ty-novel-img');
    var novelPlaceholder = document.getElementById('ty-novel-placeholder');
    if (data.novelImg) {
      coverBox.classList.add('ph--filled');
      novelImg.hidden = false;
      novelImg.src = data.novelImg;
      novelImg.alt = data.novelAlt;
      novelPlaceholder.hidden = true;
    } else {
      coverBox.classList.remove('ph--filled');
      novelImg.hidden = true;
      novelPlaceholder.hidden = false;
      novelPlaceholder.textContent = 'Novel cover: ' + data.novelName;
    }

    if (data.format) {
      document.getElementById('ty-format-row').hidden = false;
      document.getElementById('ty-format').textContent = data.format;
    }
    if (data.prereq) {
      document.getElementById('ty-prereq-row').hidden = false;
      var prereqEl = document.getElementById('ty-prereq');
      if (data.prereqLink) {
        var parts = data.prereq.split('{link}');
        var pl = document.createElement('a');
        pl.href = data.prereqLink.href;
        pl.textContent = data.prereqLink.text;
        prereqEl.textContent = '';
        prereqEl.appendChild(document.createTextNode(parts[0]));
        prereqEl.appendChild(pl);
        prereqEl.appendChild(document.createTextNode(parts[1] || ''));
      } else {
        prereqEl.textContent = data.prereq;
      }
    }
    if (data.continuation) {
      var wrap = document.getElementById('ty-continuation-wrap');
      var note = document.getElementById('ty-continuation');
      wrap.hidden = false;
      note.textContent = data.continuation.text + ' ';
      var link = document.createElement('a');
      link.href = data.continuation.href;
      link.textContent = data.continuation.linkText;
      link.style.color = 'inherit';
      link.style.textDecoration = 'underline';
      note.appendChild(link);
    }
  }

  /* -------------------------------------------------------- mobile nav
     Hamburger toggle for .site-nav below the CSS breakpoint (860px).
     Closes on a nav link click (so tapping a page/anchor collapses the
     menu), on Escape, or if the window is resized back to desktop
     width — a real risk here since .is-open would otherwise persist
     as a dead class if someone rotates a tablet or resizes. */
  function initMobileNav() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.querySelector('.site-nav');
    if (!toggle || !nav) return;

    function close() {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
    function open() {
      nav.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    }

    toggle.addEventListener('click', function () {
      if (nav.classList.contains('is-open')) close(); else open();
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') close();
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && e.target !== toggle && !toggle.contains(e.target)) {
        close();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) close();
    });
  }


  /* ------------------------------------------------- email list popup (Kit)
     Joins Kit form 10200479. Shows once after ~18 s or half-page scroll;
     after a close it stays away for 7 days, after a signup for good.
     Skipped on the thank-you page. Any page can open it with a link or
     button carrying data-open-signup. */
  var KIT_FORM = '10200479';
  var KIT_URL = 'https://app.kit.com/forms/' + KIT_FORM + '/subscriptions';
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  function initSignupPopup() {
    if (/thank-you|story/.test(location.pathname)) return;
    var pop = document.createElement('div');
    pop.className = 'lsf-pop'; pop.hidden = true;
    pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-labelledby', 'lsf-pop-title');
    pop.innerHTML =
      '<div class="lsf-pop__backdrop" data-close></div>' +
      '<div class="lsf-pop__box">' +
        '<div class="lsf-pop__img"><img src="img/profe-linda-meet.jpg" alt="" loading="lazy"></div>' +
        '<div class="lsf-pop__body">' +
          '<button type="button" class="lsf-pop__close" data-close aria-label="Close">&times;</button>' +
          '<div class="lsf-pop__form-wrap">' +
            '<div class="eyebrow">¡Hola! · Free mini-lesson</div>' +
            '<h2 id="lsf-pop-title">Read your first story in Spanish, <em>in 15 minutes</em></h2>' +
            '<p class="lsf-pop__text">Even if you’ve never studied a word. A short, funny story with audio, so you can feel how our classes work.</p>' +
            '<ul class="lsf-pop__list"><li>20 easy words and a story you’ll actually understand</li><li>Audio to listen and read along</li><li>Plus new class dates and Spanish tips. No spam.</li></ul>' +
            '<form class="lsf-pop__form" action="' + KIT_URL + '" method="post" target="lsf-kit-frame" novalidate>' +
              '<label for="lsf-pop-email">Email address</label>' +
              '<input id="lsf-pop-email" type="email" name="email_address" placeholder="Your email address" autocomplete="email" required>' +
              '<button type="submit" class="pill pill--accent">Get my free story</button>' +
              '<p class="lsf-pop__msg" aria-live="polite"></p>' +
            '</form>' +
          '</div>' +
          '<div class="lsf-pop__done" hidden>' +
            '<div class="eyebrow">¡Gracias!</div>' +
            '<h2>Your story is ready!</h2>' +
            '<p class="lsf-pop__text">Everything is on one page: your 20 words, the story with audio, and a quick 5-question quiz. Prefer paper? Download the PDF to print.</p>' +
            '<div class="lsf-pop__actions">' +
              '<a href="story.html" class="pill pill--accent">Start the mini-lesson</a>' +
              '<a href="downloads/un-perro-que-habla-espanol.pdf" target="_blank" rel="noopener" class="pill pill--outline">Download the PDF</a>' +
            '</div>' +
            '<p class="lsf-pop__fine">You’re also on Profe Linda’s list for new class dates and tips. Unsubscribe anytime.</p>' +
            
          '</div>' +
        '</div>' +
      '</div>' +
      '<iframe name="lsf-kit-frame" title="" hidden></iframe>';
    document.body.appendChild(pop);

    var form = pop.querySelector('form'), input = pop.querySelector('input'), btn = form.querySelector('button');
    var msg = pop.querySelector('.lsf-pop__msg'), lastFocus = null, shown = false;

    function open() {
      if (!pop.hidden) return;
      shown = true; lastFocus = document.activeElement;
      pop.hidden = false; document.body.style.overflow = 'hidden';
      setTimeout(function () { input.focus(); }, 50);
    }
    function close() {
      pop.hidden = true; document.body.style.overflow = '';
      if (store('lsf_signup') !== 'done') store('lsf_signup', String(Date.now()));
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function done() {
      store('lsf_signup', 'done');
      pop.querySelector('.lsf-pop__form-wrap').hidden = true;
      pop.querySelector('.lsf-pop__done').hidden = false;
      pop.querySelector('.lsf-pop__done a').focus();
    }

    pop.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', function (e) {
      if (pop.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = [].filter.call(pop.querySelectorAll('button, input'), function (el) { return el.offsetParent; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open-signup]');
      if (t) { e.preventDefault(); open(); }
    });

    form.addEventListener('submit', function (e) {
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        e.preventDefault(); msg.textContent = 'Please enter a valid email address.'; input.focus(); return;
      }
      if (window.lsfLeadPing) window.lsfLeadPing(email, 'popup');
      if (!window.fetch) { setTimeout(done, 400); return; }   // old browsers: plain form post into the hidden frame
      e.preventDefault();
      msg.textContent = ''; btn.disabled = true; btn.textContent = 'Sending…';
      fetch(KIT_URL, { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(form) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (res.ok && (!res.d.status || res.d.status === 'success' || res.d.status === 'quarantined')) { done(); return; }
          btn.disabled = false; btn.textContent = 'Get my free story';
          msg.textContent = 'Something went wrong. Please check your email and try again.';
        })
        .catch(function () {               // blocked by the browser: send the normal way instead
          form.submit(); setTimeout(done, 600);
        });
    });

    // When to show it on its own
    var last = store('lsf_signup');
    if (last === 'done') return;
    if (last && Date.now() - Number(last) < 7 * 24 * 3600 * 1000) return;
    var timer = setTimeout(open, 18000);
    function onScroll() {
      var h = document.documentElement.scrollHeight - innerHeight;
      if (h > 0 && scrollY / h > 0.5) { window.removeEventListener('scroll', onScroll); clearTimeout(timer); if (!shown) open(); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initFlyouts();
    initFaq();
    initPlacement();
    initThankYou();
    initMobileNav();
    initSignupPopup();
  });
})();
