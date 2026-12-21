/* =========================================================
   Sunidh Kumar — Ultra-Modern Portfolio Interactions
   Constellation Canvas · 3D Tilt · Mini-Terminal · Themes
   ========================================================= */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- Dynamic Footer Year ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------------- Toast Notification ---------------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2800);
  }

  /* ---------------- Accent Color Switcher ---------------- */
  const THEMES = {
    cyan: { label: 'Cyan', primary: '56, 189, 248', secondary: '129, 140, 248' },
    emerald: { label: 'Emerald', primary: '52, 211, 153', secondary: '45, 212, 191' },
    violet: { label: 'Violet', primary: '167, 139, 250', secondary: '244, 114, 182' },
  };
  const themeOrder = Object.keys(THEMES);
  const themeSwitcher = document.getElementById('themeSwitcher');
  const themeLabel = document.getElementById('themeLabel');

  let currentTheme = document.documentElement.getAttribute('data-theme') || 'cyan';
  if (!THEMES[currentTheme]) currentTheme = 'cyan';

  function applyTheme(theme, announce = false) {
    if (!THEMES[theme]) return false;
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    if (themeLabel) themeLabel.textContent = THEMES[theme].label;
    try {
      localStorage.setItem('sk-accent-theme', theme);
    } catch {}
    if (announce) {
      showToast(`Accent theme switched to ${THEMES[theme].label}`);
    }
    if (typeof drawStaticConstellation === 'function' && prefersReducedMotion) {
      drawStaticConstellation();
    }
    return true;
  }

  if (themeSwitcher) {
    themeSwitcher.addEventListener('click', () => {
      const next = themeOrder[(themeOrder.indexOf(currentTheme) + 1) % themeOrder.length];
      applyTheme(next, true);
    });
  }

  /* ---------------- Interactive Constellation Canvas ---------------- */
  const canvas = document.getElementById('heroCanvas');
  const heroSection = document.getElementById('hero');
  let drawStaticConstellation = null;

  if (canvas && heroSection && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const pointer = { x: null, y: null, active: false };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = null;

    function createParticles() {
      const count = Math.min(82, Math.max(28, Math.floor((width * height) / 14500)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.48,
        vy: (Math.random() - 0.5) * 0.48,
        r: Math.random() * 1.9 + 0.9,
        alt: Math.random() > 0.62,
      }));
    }

    function resizeCanvas() {
      const rect = heroSection.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    }

    function renderFrame(animate = true) {
      ctx.clearRect(0, 0, width, height);
      const palette = THEMES[currentTheme] || THEMES.cyan;
      const maxDist = 132;
      const pointerDist = 165;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (animate) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          if (pointer.active && pointer.x !== null) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 110 && dist > 1) {
              const force = (110 - dist) / 110;
              p.x += (dx / dist) * force * 0.7;
              p.y += (dy / dist) * force * 0.7;
            }
          }
        }

        // Draw particle node
        const color = p.alt ? palette.secondary : palette.primary;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, 0.72)`;
        ctx.fill();

        // Draw constellation edges between nearby particles
        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${palette.primary}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Draw interactive lines to cursor
        if (pointer.active && pointer.x !== null) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointerDist) {
            const alpha = (1 - dist / pointerDist) * 0.42;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${palette.secondary}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }

    drawStaticConstellation = () => renderFrame(false);

    resizeCanvas();

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeCanvas();
        if (prefersReducedMotion) renderFrame(false);
      }, 150);
    });

    if (hasFinePointer) {
      heroSection.addEventListener('pointermove', (event) => {
        const rect = heroSection.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
        pointer.active = true;
      });
      heroSection.addEventListener('pointerleave', () => {
        pointer.active = false;
      });
    }

    if (prefersReducedMotion) {
      renderFrame(false);
    } else {
      const loop = () => {
        renderFrame(true);
        rafId = window.requestAnimationFrame(loop);
      };
      loop();

      // Pause loop when tab is hidden to save battery/CPU
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          window.cancelAnimationFrame(rafId);
        } else {
          loop();
        }
      });
    }
  }

  // Sync theme label after initialization
  applyTheme(currentTheme, false);

  /* ---------------- Typing Animation ---------------- */
  const typingEl = document.getElementById('typingText');
  const phrases = [
    'B.Tech IT Student @ MMMUT',
    'Learning C++ & Problem Solving',
    'Exploring Web Development',
    'Shipping Projects on Vercel',
  ];

  if (typingEl) {
    if (prefersReducedMotion) {
      typingEl.textContent = phrases[0];
    } else {
      let phraseIndex = 0;
      let charIndex = 0;
      let isDeleting = false;

      const tick = () => {
        const current = phrases[phraseIndex];

        if (isDeleting) {
          charIndex -= 1;
          typingEl.textContent = current.slice(0, charIndex);
        } else {
          charIndex += 1;
          typingEl.textContent = current.slice(0, charIndex);
        }

        let delay = isDeleting ? 38 : 68;

        if (!isDeleting && charIndex === current.length) {
          isDeleting = true;
          delay = 1650;
        } else if (isDeleting && charIndex === 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          delay = 360;
        }

        window.setTimeout(tick, delay);
      };

      tick();
    }
  }

  /* ---------------- Navbar Scroll Effect ---------------- */
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  };
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });

  /* ---------------- Mobile Navigation ---------------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const closeMenu = () => {
    if (!navToggle || !navLinks) return;
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (
        navLinks.classList.contains('open') &&
        !navLinks.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ---------------- Active Section Highlight ---------------- */
  const sections = document.querySelectorAll('main section[id]');
  const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

  if ('IntersectionObserver' in window && sections.length && navItems.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navItems.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ---------------- Scroll Reveal ---------------- */
  const revealItems = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min((index % 4) * 70, 210)}ms`;
      revealObserver.observe(el);
    });
  }

  /* ---------------- Spotlight Cursor Tracking ---------------- */
  document.querySelectorAll('.spotlight').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });

  /* ---------------- 3D Tilt Hover Effect ---------------- */
  if (hasFinePointer && !prefersReducedMotion) {
    const maxTilt = 9;

    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const px = x / rect.width;
        const py = y / rect.height;

        const rotateY = (px - 0.5) * maxTilt * 2;
        const rotateX = (0.5 - py) * maxTilt * 2;

        card.classList.add('tilting');
        card.style.transitionDelay = '0ms';
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
        card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener('pointerleave', () => {
        card.classList.remove('tilting');
        card.style.transform = '';
      });
    });
  }

  /* ---------------- Interactive Mini-Terminal ---------------- */
  const terminalShell = document.getElementById('terminalShell');
  const terminalOutput = document.getElementById('terminalOutput');
  const terminalForm = document.getElementById('terminalForm');
  const terminalInput = document.getElementById('terminalInput');
  const commandHistory = [];
  let historyIndex = -1;

  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function appendLine(html, className = '') {
    if (!terminalOutput) return;
    const line = document.createElement('div');
    line.className = `term-line ${className}`.trim();
    line.innerHTML = html;
    terminalOutput.appendChild(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function runCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    commandHistory.push(trimmed);
    historyIndex = commandHistory.length;

    appendLine(
      `<span class="term-user">sunidh@mmmut</span><span class="term-sep">:</span><span class="term-path">~</span><span class="term-dollar">$</span> ${escapeHtml(trimmed)}`,
      'term-cmd-echo'
    );

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(' ');

    switch (cmd) {
      case 'help':
        appendLine(
          `<div class="term-table">` +
            `<span class="term-key">about</span><span>Who I am &amp; what I'm studying</span>` +
            `<span class="term-key">skills</span><span>Languages, tools &amp; platforms</span>` +
            `<span class="term-key">projects</span><span>Live &amp; upcoming builds</span>` +
            `<span class="term-key">contact</span><span>Email &amp; GitHub links</span>` +
            `<span class="term-key">theme [name]</span><span>Switch accent (cyan | emerald | violet)</span>` +
            `<span class="term-key">date</span><span>Current local date &amp; time</span>` +
            `<span class="term-key">echo [text]</span><span>Print text back to terminal</span>` +
            `<span class="term-key">clear</span><span>Clear terminal screen</span>` +
          `</div>`
        );
        break;

      case 'about':
      case 'whoami':
        appendLine(
          `<strong>Sunidh Kumar</strong> — B.Tech 1st-year IT student at <strong>MMMUT Gorakhpur</strong>.\n` +
          `Currently mastering C &amp; C++ fundamentals and building responsive web projects.`
        );
        break;

      case 'skills':
        appendLine(
          `Languages : <span class="term-accent">C++</span>, <span class="term-accent">C</span>\n` +
          `Web Core  : <span class="term-accent">HTML</span>, <span class="term-accent">CSS</span>, <span class="term-accent">JavaScript</span>\n` +
          `Workflow  : <span class="term-accent">Git</span>, <span class="term-accent">Vercel</span>`
        );
        break;

      case 'projects':
      case 'ls':
        appendLine(
          `1. <span class="term-accent">Personal Portfolio Website</span>  [LIVE] — HTML, CSS, JS, Vercel\n` +
          `2. <span class="term-accent">C++ Console Toolkit</span>         [SOON] — C++, C, Git\n` +
          `3. <span class="term-accent">Responsive Web Mini-Apps</span>    [SOON] — HTML, CSS, JS`
        );
        break;

      case 'contact':
      case 'github':
        appendLine(
          `GitHub : <a class="term-link" href="https://github.com/Sunidh404" target="_blank" rel="noopener noreferrer">https://github.com/Sunidh404</a>\n` +
          `Email  : <a class="term-link" href="mailto:sunidhsingh710@gmail.com">sunidhsingh710@gmail.com</a>\n` +
          `Campus : MMMUT, Gorakhpur, UP, India`
        );
        break;

      case 'theme': {
        const target = arg.toLowerCase();
        if (!target) {
          const next = themeOrder[(themeOrder.indexOf(currentTheme) + 1) % themeOrder.length];
          applyTheme(next, true);
          appendLine(`Theme switched to <span class="term-accent">${THEMES[next].label}</span>. Try: theme cyan | emerald | violet`);
        } else if (applyTheme(target, true)) {
          appendLine(`Theme switched to <span class="term-accent">${THEMES[target].label}</span>.`);
        } else {
          appendLine(`Unknown theme "${escapeHtml(arg)}". Choose: cyan, emerald, or violet.`, 'term-error');
        }
        break;
      }

      case 'date':
        appendLine(escapeHtml(new Date().toLocaleString()));
        break;

      case 'echo':
        appendLine(escapeHtml(arg || ''));
        break;

      case 'clear':
      case 'cls':
        if (terminalOutput) terminalOutput.innerHTML = '';
        break;

      default:
        appendLine(
          `Command not found: <span class="term-accent">${escapeHtml(cmd)}</span>. Type <span class="term-accent">help</span> for available commands.`,
          'term-error'
        );
    }
  }

  if (terminalForm && terminalInput) {
    terminalForm.addEventListener('submit', (event) => {
      event.preventDefault();
      runCommand(terminalInput.value);
      terminalInput.value = '';
    });

    terminalInput.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp') {
        if (!commandHistory.length) return;
        event.preventDefault();
        historyIndex = Math.max(0, historyIndex - 1);
        terminalInput.value = commandHistory[historyIndex] || '';
      } else if (event.key === 'ArrowDown') {
        if (!commandHistory.length) return;
        event.preventDefault();
        historyIndex = Math.min(commandHistory.length, historyIndex + 1);
        terminalInput.value = commandHistory[historyIndex] || '';
      }
    });
  }

  if (terminalOutput && terminalInput) {
    terminalOutput.addEventListener('click', (event) => {
      if (event.target.closest('a')) return;
      terminalInput.focus({ preventScroll: true });
    });
  }

  if (terminalShell) {
    terminalShell.querySelectorAll('.quick-cmd').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-cmd');
        if (cmd) runCommand(cmd);
        if (terminalInput) terminalInput.focus({ preventScroll: true });
      });
    });
  }

  /* ---------------- Copy Email Button ---------------- */
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(`Copy manually: ${value}`);
      }
    });
  });

  /* ---------------- Placeholder Links ---------------- */
  document.querySelectorAll('.placeholder-link').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const label = link.getAttribute('data-label') || 'This link';
      showToast(`${label} is coming soon!`);
    });
  });

  /* ---------------- Contact Form Validation ---------------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = contactForm.elements.namedItem('name').value.trim();
      const email = contactForm.elements.namedItem('email').value.trim();
      const message = contactForm.elements.namedItem('message').value.trim();

      if (!name || !email || !message) {
        showToast('Please fill out your name, email, and message.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Please enter a valid email address.');
        return;
      }

      showToast(`Thanks, ${name}! Message noted — or email sunidhsingh710@gmail.com directly.`);
      contactForm.reset();
    });
  }
})();
