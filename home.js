/* ============================================================
   home.js – MyCode landing page interactions
   ============================================================ */

/* ----------------------------------------------------------
   1. Language dropdown
   ---------------------------------------------------------- */
function toggleLangMenu() {
  const menu   = document.getElementById('langMenu');
  const toggle = document.getElementById('langToggle');
  const isOpen = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(isOpen));
}

// Close the dropdown when the user clicks outside of it
document.addEventListener('click', function (e) {
  const dropdown = document.getElementById('langDropdown');
  if (dropdown && !dropdown.contains(e.target)) {
    const menu   = document.getElementById('langMenu');
    const toggle = document.getElementById('langToggle');
    if (menu)   menu.classList.remove('open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }
});

// Close with the Escape key (accessibility)
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    const menu   = document.getElementById('langMenu');
    const toggle = document.getElementById('langToggle');
    if (menu)   menu.classList.remove('open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    if (toggle) toggle.focus();
  }
});


/* ----------------------------------------------------------
   2. Email form – client-side validation & redirect
   ---------------------------------------------------------- */
(function () {
  const form = document.querySelector('.email-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    const input = form.querySelector('input[type="email"]');
    if (!input) return;

    const email = input.value.trim();

    // Simple RFC-5322-lite pattern
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!EMAIL_RE.test(email)) {
      e.preventDefault();
      showFormError(input, 'Please enter a valid email address.');
      return;
    }

    clearFormError(input);

    // Append email as a query parameter so signin.html can pre-fill it
    e.preventDefault();
    const dest = new URL(form.action, window.location.href);
    dest.searchParams.set('email', email);
    window.location.href = dest.toString();
  });

  function showFormError(input, message) {
    clearFormError(input);
    input.classList.add('input-error');
    const err = document.createElement('span');
    err.className = 'form-error-msg';
    err.setAttribute('role', 'alert');
    err.textContent = message;
    input.parentNode.insertBefore(err, input.nextSibling);
    input.focus();
  }

  function clearFormError(input) {
    input.classList.remove('input-error');
    const prev = input.parentNode.querySelector('.form-error-msg');
    if (prev) prev.remove();
  }

  // Clear error as the user types
  const emailInput = form.querySelector('input[type="email"]');
  if (emailInput) {
    emailInput.addEventListener('input', function () {
      clearFormError(emailInput);
    });
  }
})();


/* ----------------------------------------------------------
   3. Mosaic grid – subtle random tint on cards
   ---------------------------------------------------------- */
(function () {
  const cards = document.querySelectorAll('.grid-bg .card');
  if (!cards.length) return;

  cards.forEach(function (card) {
    // Randomly highlight ~20 % of cards for the mosaic effect
    if (Math.random() < 0.2) {
      card.style.opacity = (0.06 + Math.random() * 0.1).toFixed(2);
    }
  });
})();


/* ----------------------------------------------------------
   4. Navbar – shrink / add backdrop on scroll
   ---------------------------------------------------------- */
(function () {
  const nav = document.querySelector('nav');
  if (!nav) return;

  let lastScroll = 0;

  window.addEventListener('scroll', function () {
    const currentScroll = window.scrollY;

    if (currentScroll > 60) {
      nav.classList.add('nav-scrolled');
    } else {
      nav.classList.remove('nav-scrolled');
    }

    // Hide nav when scrolling down fast; show when scrolling up
    if (currentScroll > lastScroll + 5 && currentScroll > 120) {
      nav.classList.add('nav-hidden');
    } else if (currentScroll < lastScroll - 5) {
      nav.classList.remove('nav-hidden');
    }

    lastScroll = currentScroll;
  }, { passive: true });
})();


/* ----------------------------------------------------------
   5. Feature cards – fade-in on scroll (IntersectionObserver)
   ---------------------------------------------------------- */
(function () {
  const features = document.querySelectorAll('.feature');
  if (!features.length) return;

  // Add the initial hidden state via JS so it degrades gracefully
  features.forEach(function (el, i) {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(28px)';
    el.style.transition =
      'opacity .5s ease ' + (i * 0.1) + 's, transform .5s ease ' + (i * 0.1) + 's';
  });

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  features.forEach(function (el) { observer.observe(el); });
})();


/* ----------------------------------------------------------
   6. Hero heading – typewriter / staggered letter reveal
   ---------------------------------------------------------- */
(function () {
  const h1 = document.querySelector('.hero-content h1');
  if (!h1) return;

  // Split the text into individual letter <span>s
  const raw   = h1.innerHTML;           // preserve <br> tags
  const parts = raw.split(/(<br\s*\/?>)/i);
  let html    = '';
  let delay   = 0;

  parts.forEach(function (part) {
    if (/^<br/i.test(part)) {
      html += part;
    } else {
      part.split('').forEach(function (ch) {
        const safe = ch === ' ' ? '&nbsp;' : ch;
        html +=
          '<span class="letter" style="' +
          'display:inline-block;' +
          'opacity:0;' +
          'transform:translateY(12px);' +
          'transition:opacity .35s ease ' + delay.toFixed(3) + 's,' +
          'transform .35s ease ' + delay.toFixed(3) + 's' +
          '">' + safe + '</span>';
        delay += 0.022;
      });
    }
  });

  h1.innerHTML = html;

  // Trigger after a short paint delay
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      h1.querySelectorAll('.letter').forEach(function (span) {
        span.style.opacity   = '1';
        span.style.transform = 'translateY(0)';
      });
    });
  });
})();


/* ----------------------------------------------------------
   7. "Get Started" button – ripple effect
   ---------------------------------------------------------- */
(function () {
  const btn = document.querySelector('.email-form button[type="submit"]');
  if (!btn) return;

  btn.addEventListener('click', function (e) {
    const rect   = btn.getBoundingClientRect();
    const x      = e.clientX - rect.left;
    const y      = e.clientY - rect.top;
    const ripple = document.createElement('span');

    ripple.style.cssText =
      'position:absolute;border-radius:50%;background:rgba(255,255,255,.25);' +
      'width:0;height:0;top:' + y + 'px;left:' + x + 'px;' +
      'transform:translate(-50%,-50%);pointer-events:none;' +
      'animation:ripple .6s ease-out forwards;';

    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);

    setTimeout(function () { ripple.remove(); }, 700);
  });

  // Inject the keyframe once
  if (!document.getElementById('ripple-style')) {
    const style = document.createElement('style');
    style.id    = 'ripple-style';
    style.textContent =
      '@keyframes ripple{to{width:200px;height:200px;opacity:0;}}';
    document.head.appendChild(style);
  }
})();


/* ----------------------------------------------------------
   8. Smooth-scroll for in-page anchor links
   ---------------------------------------------------------- */
document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});