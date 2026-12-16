(function () {
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const copyBtn = document.getElementById('copy-email');
  const copyLabel = document.getElementById('copy-label');

  // Theme toggle
  function syncThemeButtonLabel() {
    if (!themeBtn) return;
    const isDark = root.classList.contains('dark');
    themeBtn.setAttribute(
      'aria-label',
      isDark ? 'Switch to light theme' : 'Switch to dark theme'
    );
  }

  syncThemeButtonLabel();

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const nextIsDark = !root.classList.contains('dark');
      root.classList.toggle('dark', nextIsDark);
      try {
        localStorage.setItem('theme', nextIsDark ? 'dark' : 'light');
      } catch (e) {
        // Ignore storage errors in restricted contexts
      }
      syncThemeButtonLabel();
    });
  }

  // Scroll-reveal animations
  const revealNodes = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealNodes.forEach(function (node) {
      observer.observe(node);
    });
  } else {
    revealNodes.forEach(function (node) {
      node.classList.add('is-visible');
    });
  }

  // Copy email address button
  let copyTimer = null;

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', async function () {
      const email = copyBtn.getAttribute('data-email') || 'athiekkal@gmail.com';
      let copied = false;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (e) {
          copied = fallbackCopy(email);
        }
      } else {
        copied = fallbackCopy(email);
      }

      if (copied) {
        copyLabel.textContent = 'Copied';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyLabel.textContent = 'Copy address';
        }, 2200);
      }
    });
  }

  // Matrix falling-code background canvas
  const matrixCanvas = document.getElementById('matrix-canvas');
  if (matrixCanvas && matrixCanvas.getContext) {
    const ctx = matrixCanvas.getContext('2d');
    const glyphs = '010101ABCDEF0123456789<>/\\{}[]*#+$%';
    const fontSize = 15;
    const frameInterval = 52;
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let columns = 0;
    let drops = [];
    let lastTick = 0;

    function setupMatrix() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      matrixCanvas.width = Math.floor(width * dpr);
      matrixCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      columns = Math.max(1, Math.floor(width / fontSize));
      const maxRows = Math.ceil(height / fontSize);
      drops = Array.from({ length: columns }, function () {
        return Math.floor(Math.random() * maxRows);
      });
    }

    function drawMatrixFrame() {
      const isDark = root.classList.contains('dark');

      // Fade previous glyphs into transparency so theme background & grid stay visible
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.085)';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'source-over';
      ctx.font = '500 ' + fontSize + 'px "JetBrains Mono", monospace';
      ctx.textBaseline = 'top';

      for (let i = 0; i < columns; i++) {
        const ch = glyphs.charAt(Math.floor(Math.random() * glyphs.length));
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        // Highlight leading glyph occasionally for crisp depth
        const isHead = Math.random() > 0.88;
        if (isDark) {
          ctx.fillStyle = isHead ? '#e6ff99' : '#b5f236';
        } else {
          ctx.fillStyle = isHead ? '#14532d' : '#1d6e37';
        }

        ctx.fillText(ch, x, y);

        if (y > height && Math.random() > 0.972) {
          drops[i] = 0;
        } else {
          drops[i] += 1;
        }
      }
    }

    setupMatrix();

    if (prefersReducedMotion) {
      // Draw a few static passes so background still has subtle texture without motion
      for (let pass = 0; pass < 8; pass++) {
        drawMatrixFrame();
      }
    } else {
      function tick(now) {
        if (now - lastTick >= frameInterval) {
          drawMatrixFrame();
          lastTick = now;
        }
        window.requestAnimationFrame(tick);
      }
      window.requestAnimationFrame(tick);
    }

    let resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(setupMatrix, 150);
    });
  }
})();
