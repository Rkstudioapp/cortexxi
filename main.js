/* ==========================================================================
   Cortexi → ZenCortex Static Guide — Lightweight Vanilla JS
   - Reading progress bar
   - Scroll-spy highlighting for sticky Table of Contents
   - Mobile TOC auto-close on anchor click
   - Accessible FAQ accordion helper (close sibling optional? keep multi-open for 40+ readers)
   - Contact page form mailto/confirmation handler
   - Non-blocking GA4 outbound affiliate click event tracking
   ========================================================================== */

(function () {
  'use strict';

  // 1. Reading progress bar
  var progressBar = document.getElementById('readingProgress');
  function updateProgress() {
    if (!progressBar) return;
    var doc = document.documentElement;
    var scrollTop = window.pageYOffset || doc.scrollTop || 0;
    var maxScroll = doc.scrollHeight - doc.clientHeight;
    var pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
    progressBar.style.width = pct.toFixed(1) + '%';
  }

  // 2. Scroll-spy for Table of Contents
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc-sidebar .toc-list a[href^="#"]'));
  var trackedSections = tocLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      var el = document.getElementById(id);
      return el ? { id: id, el: el, link: link } : null;
    })
    .filter(Boolean);

  function setActiveToc(id) {
    tocLinks.forEach(function (link) {
      var isMatch = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    var observer = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (e) {
            return e.isIntersecting;
          })
          .sort(function (a, b) {
            return a.boundingClientRect.top - b.boundingClientRect.top;
          });
        if (visible.length > 0) {
          setActiveToc(visible[0].target.id);
        }
      },
      {
        rootMargin: '-100px 0px -65% 0px',
        threshold: 0
      }
    );

    trackedSections.forEach(function (item) {
      observer.observe(item.el);
    });
    setActiveToc(trackedSections[0].id);
  }

  // 3. Auto-close mobile TOC after jumping to a section
  var mobileToc = document.querySelector('.toc-mobile');
  if (mobileToc) {
    mobileToc.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileToc.removeAttribute('open');
      });
    });
  }

  // 4. Scroll listener throttled via requestAnimationFrame
  var ticking = false;
  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateProgress();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
  updateProgress();

  // 5. Outbound affiliate click tracking (GA4 safe check)
  var affiliateLinks = document.querySelectorAll('a[href*="zencortex24.com/c/order-now.php"]');
  affiliateLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (typeof window.gtag === 'function') {
        var label = link.getAttribute('data-cta-location') || link.textContent.trim();
        window.gtag('event', 'affiliate_click', {
          event_category: 'outbound',
          event_label: label,
          transport_type: 'beacon'
        });
      }
    });
  });

  // 6. Contact form friendly client-side handling (static site)
  var contactForm = document.getElementById('contactForm');
  var formStatus = document.getElementById('formStatus');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = (contactForm.elements.name.value || '').trim();
      var email = (contactForm.elements.email.value || '').trim();
      var topic = (contactForm.elements.topic.value || 'General Question').trim();
      var message = (contactForm.elements.message.value || '').trim();

      var subject = encodeURIComponent('[cortexxi.com] ' + topic + ' — ' + name);
      var body = encodeURIComponent(
        'Name: ' + name + '\nEmail: ' + email + '\nTopic: ' + topic + '\n\nMessage:\n' + message
      );

      formStatus.textContent =
        'Thank you, ' +
        name +
        '. Your email draft is ready to send to support@cortexxi.com. Note: For ZenCortex order tracking, shipping, or 60-day refund requests, please contact ClickBank directly at clkbank.com.';
      formStatus.classList.add('is-visible');

      // Offer direct mailto trigger without disrupting page state
      var mailLink = document.createElement('a');
      mailLink.href = 'mailto:support@cortexxi.com?subject=' + subject + '&body=' + body;
      mailLink.textContent = ' Open your email app to send this message';
      mailLink.style.display = 'inline-block';
      mailLink.style.marginTop = '8px';
      formStatus.appendChild(document.createElement('br'));
      formStatus.appendChild(mailLink);
      contactForm.reset();
    });
  }
})();
