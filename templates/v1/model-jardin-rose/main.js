/**
 * LA SERRE DE CRISTAL · ISABELLA & JULIÁN
 * Editorial Botanical Motion & Interactive Engine
 * Strict Constraint: Zero em-dashes used in this file
 */

(function () {
  'use strict';

  const WEDDING_DATE = new Date('2026-12-12T16:30:00-06:00');
  const CLABE_NUMBER = '012180013948201948';
  const WHATSAPP_NUMBER = '524151234567';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. TOAST UTILITY
  // =========================================================================
  const toastRegion = document.getElementById('toast-region');

  function showToast(message, duration = 3200) {
    if (!toastRegion) return;
    const pill = document.createElement('div');
    pill.className = 'toast-pill';
    pill.textContent = message;
    toastRegion.appendChild(pill);

    requestAnimationFrame(() => {
      pill.classList.add('is-visible');
    });

    setTimeout(() => {
      pill.classList.remove('is-visible');
      setTimeout(() => {
        if (pill.parentNode) pill.parentNode.removeChild(pill);
      }, 360);
    }, duration);
  }

  // =========================================================================
  // 2. CLIPBOARD UTILITY
  // =========================================================================
  function copyText(value, successMessage) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(() => {
        showToast(successMessage);
      }).catch(() => {
        fallbackCopy(value, successMessage);
      });
    } else {
      fallbackCopy(value, successMessage);
    }
  }

  function fallbackCopy(value, successMessage) {
    const area = document.createElement('textarea');
    area.value = value;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(successMessage);
    } catch (_) {
      showToast('Copia manual: ' + value);
    }
    document.body.removeChild(area);
  }

  // =========================================================================
  // 3. FLOATING BOTANICAL PETALS ON COVER VEIL (LIGHTWEIGHT 2D CANVAS)
  // =========================================================================
  let petalRafId = null;

  function initCoverPetals() {
    const canvas = document.getElementById('cover-petals-canvas');
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const palette = [
      'rgba(243, 165, 161, 0.42)',
      'rgba(233, 145, 140, 0.30)',
      'rgba(200, 115, 111, 0.22)',
      'rgba(86, 99, 35, 0.16)'
    ];

    const count = width < 768 ? 16 : 28;
    const petals = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      rx: 4 + Math.random() * 6,
      ry: 7 + Math.random() * 9,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.012,
      vx: (Math.random() - 0.5) * 0.28,
      vy: 0.28 + Math.random() * 0.42,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.014,
      color: palette[Math.floor(Math.random() * palette.length)]
    }));

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.ry);
      ctx.bezierCurveTo(p.rx, -p.ry * 0.5, p.rx, p.ry * 0.5, 0, p.ry);
      ctx.bezierCurveTo(-p.rx, p.ry * 0.5, -p.rx, -p.ry * 0.5, 0, -p.ry);
      ctx.fill();
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.sway += p.swaySpeed;
        p.x += p.vx + Math.sin(p.sway) * 0.35;
        p.y += p.vy;
        p.angle += p.spin;

        if (p.y > height + 24) {
          p.y = -24;
          p.x = Math.random() * width;
        }
        if (p.x < -30) p.x = width + 24;
        if (p.x > width + 30) p.x = -24;

        drawPetal(p);
      }
      petalRafId = requestAnimationFrame(tick);
    }

    tick();
  }

  // =========================================================================
  // 4. COVER CREST SVG STROKE-DRAW & VEIL OPENING
  // =========================================================================
  function animateCoverCrest() {
    const svg = document.getElementById('cover-crest-svg');
    if (!svg || prefersReducedMotion) return;

    const drawPaths = svg.querySelectorAll('.draw-path');
    const fadeLeaves = svg.querySelectorAll('.fade-leaf');

    drawPaths.forEach((el) => {
      if (typeof el.getTotalLength === 'function') {
        const len = el.getTotalLength();
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = `${len}`;
      }
    });

    if (typeof window.gsap !== 'undefined') {
      const tl = window.gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.to(drawPaths, {
        strokeDashoffset: 0,
        duration: 1.45,
        stagger: 0.14
      }).fromTo(
        fadeLeaves,
        { opacity: 0, scale: 0.94, transformOrigin: 'center center' },
        { opacity: 1, scale: 1, duration: 0.75, stagger: 0.04 },
        '-=0.75'
      );
    } else {
      drawPaths.forEach((el) => {
        el.style.strokeDashoffset = '0';
      });
    }
  }

  function initCoverVeil() {
    const coverVeil = document.getElementById('cover-veil');
    const btnOpen = document.getElementById('btn-open-invitation');
    if (!coverVeil || !btnOpen) {
      document.body.classList.remove('is-locked');
      return;
    }

    function openInvitation() {
      if (coverVeil.classList.contains('is-opening')) return;

      coverVeil.classList.add('is-opening');
      document.body.classList.remove('is-locked');
      playAudioSafely();

      setTimeout(() => {
        coverVeil.classList.add('is-hidden');
        if (petalRafId) {
          cancelAnimationFrame(petalRafId);
          petalRafId = null;
        }
        runHeroEntrance();
        if (window.ScrollTrigger) {
          window.ScrollTrigger.refresh();
        }
      }, prefersReducedMotion ? 50 : 750);

      setTimeout(() => {
        coverVeil.style.display = 'none';
      }, prefersReducedMotion ? 100 : 1450);
    }

    btnOpen.addEventListener('click', openInvitation);
  }

  // =========================================================================
  // 5. AMBIENT AUDIO CONTROLLER
  // =========================================================================
  const audioEl = document.getElementById('wedding-audio');
  const btnAudio = document.getElementById('btn-toggle-audio');
  const audioLabel = document.getElementById('audio-label');

  function setAudioState(playing) {
    if (!btnAudio) return;
    btnAudio.classList.toggle('is-playing', playing);
    btnAudio.setAttribute('aria-pressed', playing ? 'true' : 'false');
    if (audioLabel) {
      audioLabel.textContent = playing ? 'PAUSAR' : 'MÚSICA';
    }
  }

  function playAudioSafely() {
    if (!audioEl) return;
    audioEl.volume = 0.45;
    const promise = audioEl.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => setAudioState(true))
        .catch(() => setAudioState(false));
    }
  }

  function initAudioToggle() {
    if (!btnAudio || !audioEl) return;
    btnAudio.addEventListener('click', () => {
      if (audioEl.paused) {
        playAudioSafely();
      } else {
        audioEl.pause();
        setAudioState(false);
      }
    });
  }

  // =========================================================================
  // 6. GSAP EDITORIAL CHOREOGRAPHY & SCROLL ANIMATIONS
  // =========================================================================
  function runHeroEntrance() {
    if (prefersReducedMotion || typeof window.gsap === 'undefined') return;

    const tl = window.gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero-stagger', {
      y: 24,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1
    })
      .from('.hero-flora--left', { x: -32, opacity: 0, duration: 1.15 }, '-=0.85')
      .from('.hero-flora--right', { x: 32, opacity: 0, duration: 1.15 }, '-=1.05');
  }

  function initScrollChoreography() {
    if (prefersReducedMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // Subtle Scroll Parallax on Hero Botanical Plates
    gsap.to('.hero-flora--left .hero-flora__img', {
      y: -36,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.8
      }
    });

    gsap.to('.hero-flora--right .hero-flora__img', {
      y: -48,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.8
      }
    });

    // Editorial Section Reveals (Soft Exponential Ease-Out)
    gsap.utils.toArray('.reveal-up').forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });

    // Right-Margin Botanical Stem SVG Stroke Draw on Scroll
    const marginSvg = document.getElementById('margin-botanical-svg');
    if (marginSvg) {
      const paths = marginSvg.querySelectorAll('.stem-draw');
      paths.forEach((p) => {
        if (typeof p.getTotalLength === 'function') {
          const len = p.getTotalLength();
          p.style.strokeDasharray = `${len}`;
          p.style.strokeDashoffset = `${len}`;
        }
      });

      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#historia',
          start: 'top 75%',
          once: true
        }
      });
    }

    // Venues Portrait Gentle Depth Shift
    gsap.fromTo(
      '.portrait-plate__img',
      { scale: 1.07, yPercent: -2 },
      {
        scale: 1,
        yPercent: 2,
        ease: 'none',
        scrollTrigger: {
          trigger: '#eventos',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6
        }
      }
    );

    // Itinerary Vertical Olive Stem Progress Fill
    const timelineFill = document.getElementById('timeline-fill');
    const timelineLedger = document.getElementById('timeline-ledger');
    if (timelineFill && timelineLedger) {
      gsap.to(timelineFill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timelineLedger,
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: 0.4
        }
      });
    }
  }

  // =========================================================================
  // 7. HEADER SCROLL STATE & ACTIVE NAV LINK SPY
  // =========================================================================
  function initHeaderNavigation() {
    const header = document.getElementById('site-header');
    const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    function onScroll() {
      const y = window.scrollY;
      if (header) {
        header.classList.toggle('is-scrolled', y > 24);
      }

      let currentId = '';
      const probe = y + 180;
      for (let i = 0; i < sections.length; i++) {
        const sec = sections[i];
        if (probe >= sec.offsetTop && probe < sec.offsetTop + sec.offsetHeight) {
          currentId = sec.id;
          break;
        }
      }

      navLinks.forEach((link) => {
        const isMatch = link.getAttribute('href') === `#${currentId}`;
        link.classList.toggle('is-active', isMatch);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // =========================================================================
  // 8. TABULAR COUNTDOWN TIMER
  // =========================================================================
  function initCountdown() {
    const daysEl = document.getElementById('countdown-days');
    const hoursEl = document.getElementById('countdown-hours');
    const minsEl = document.getElementById('countdown-minutes');
    const secsEl = document.getElementById('countdown-seconds');
    const celebrationEl = document.getElementById('countdown-celebration');
    const gridEl = document.getElementById('countdown-grid');

    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    function update() {
      const diff = WEDDING_DATE.getTime() - Date.now();
      if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
        if (celebrationEl) celebrationEl.hidden = false;
        if (gridEl) gridEl.style.opacity = '0.45';
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minsEl.textContent = String(mins).padStart(2, '0');
      secsEl.textContent = String(secs).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
  }

  // =========================================================================
  // 9. INTERACTIVE BOTANICAL DRESS CODE SWATCH ATELIER
  // =========================================================================
  function initSwatchAtelier() {
    const buttons = Array.from(document.querySelectorAll('.swatch-btn'));
    const nameEl = document.getElementById('swatch-active-name');
    const hexEl = document.getElementById('swatch-active-hex');
    const noteEl = document.getElementById('swatch-active-note');

    if (!buttons.length || !nameEl || !hexEl || !noteEl) return;

    function selectSwatch(btn) {
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      nameEl.textContent = btn.getAttribute('data-swatch-name') || '';
      hexEl.textContent = btn.getAttribute('data-swatch-hex') || '';
      noteEl.textContent = btn.getAttribute('data-swatch-note') || '';
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => selectSwatch(btn));
      btn.addEventListener('mouseenter', () => selectSwatch(btn));
    });
  }

  // =========================================================================
  // 10. KEEPSAKE PLAQUE 3D TILT + CLABE & HOTEL CODE COPY
  // =========================================================================
  function initKeepsakeAndCopies() {
    const plaque = document.getElementById('keepsake-plaque');
    const btnCopyClabe = document.getElementById('btn-copy-clabe');
    const copyClabeLabel = document.getElementById('copy-clabe-label');

    if (plaque && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
      plaque.addEventListener('mousemove', (e) => {
        const rect = plaque.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        plaque.style.transform = `rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;
      });

      plaque.addEventListener('mouseleave', () => {
        plaque.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    }

    if (btnCopyClabe) {
      btnCopyClabe.addEventListener('click', () => {
        copyText(CLABE_NUMBER, 'CLABE interbancaria copiada al portapapeles');
        if (copyClabeLabel) {
          const prev = copyClabeLabel.textContent;
          copyClabeLabel.textContent = 'CLABE COPIADA';
          setTimeout(() => {
            copyClabeLabel.textContent = prev;
          }, 2200);
        }
      });
    }

    document.querySelectorAll('[data-copy-code]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-copy-code') || '';
        copyText(code, `Código ${code} copiado al portapapeles`);
      });
    });
  }

  // =========================================================================
  // 11. CALENDAR (.ICS) GENERATOR
  // =========================================================================
  function downloadIcs(type) {
    const isCeremony = type === 'ceremony';
    const title = isCeremony
      ? 'Boda Isabella y Julian · Ceremonia Religiosa'
      : 'Boda Isabella y Julian · Recepción en Invernadero Las Trinitarias';
    const description = isCeremony
      ? 'Ceremonia nupcial en la Parroquia de San Miguel Arcángel.'
      : 'Cóctel de bienvenida, banquete gastronómico y celebración en el Invernadero Las Trinitarias.';
    const location = isCeremony
      ? 'Parroquia de San Miguel Arcángel, Plaza Principal S/N, San Miguel de Allende, Guanajuato'
      : 'Invernadero Las Trinitarias, Camino a la Alborada Km 3.5, San Miguel de Allende, Guanajuato';
    const dtStart = isCeremony ? '20261212T163000' : '20261212T183000';
    const dtEnd = isCeremony ? '20261212T180000' : '20261213T040000';

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//La Serre de Cristal//Isabella y Julian//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `SUMMARY:${title}`,
      `DESCRIPTION:${description}`,
      `LOCATION:${location}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Boda-Isabella-Julian-${type}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Archivo de calendario descargado');
  }

  function initCalendarButtons() {
    document.querySelectorAll('[data-calendar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        downloadIcs(btn.getAttribute('data-calendar'));
      });
    });
  }

  // =========================================================================
  // 12. GALLERY LIGHTBOX WITH KEYBOARD NAVIGATION
  // =========================================================================
  function initLightbox() {
    const lightbox = document.getElementById('gallery-lightbox');
    const imgEl = document.getElementById('lightbox-img');
    const captionEl = document.getElementById('lightbox-caption');
    const btnClose = document.getElementById('lightbox-close');
    const btnPrev = document.getElementById('lightbox-prev');
    const btnNext = document.getElementById('lightbox-next');
    const triggers = Array.from(document.querySelectorAll('.gallery-trigger'));

    if (!lightbox || !imgEl || !captionEl || !triggers.length) return;

    let currentIndex = 0;
    let lastFocus = null;

    function showSlide(index) {
      currentIndex = (index + triggers.length) % triggers.length;
      const trigger = triggers[currentIndex];
      const src = trigger.getAttribute('data-src') || '';
      const caption = trigger.getAttribute('data-caption') || '';
      const thumbImg = trigger.querySelector('img');

      imgEl.src = src;
      imgEl.alt = thumbImg ? thumbImg.alt : caption;
      captionEl.textContent = caption;
    }

    function openLightbox(index, triggerEl) {
      lastFocus = triggerEl;
      showSlide(index);
      lightbox.hidden = false;
      document.body.classList.add('is-locked');
      if (btnClose) btnClose.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove('is-locked');
      if (lastFocus) lastFocus.focus();
    }

    triggers.forEach((trigger, idx) => {
      trigger.addEventListener('click', () => openLightbox(idx, trigger));
    });

    if (btnClose) btnClose.addEventListener('click', closeLightbox);
    if (btnPrev) btnPrev.addEventListener('click', () => showSlide(currentIndex - 1));
    if (btnNext) btnNext.addEventListener('click', () => showSlide(currentIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    window.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showSlide(currentIndex - 1);
      if (e.key === 'ArrowRight') showSlide(currentIndex + 1);
    });
  }

  // =========================================================================
  // 13. LIVE LETTERPRESS RSVP STUDIO + WHATSAPP INTEGRATION
  // =========================================================================
  function initRsvpStudio() {
    const form = document.getElementById('rsvp-form');
    const nameInput = document.getElementById('rsvp-name');
    const nameError = document.getElementById('rsvp-name-error');
    const passesSelect = document.getElementById('rsvp-passes');
    const dietInput = document.getElementById('rsvp-diet');
    const songInput = document.getElementById('rsvp-song');
    const messageInput = document.getElementById('rsvp-message');
    const submitBtn = document.getElementById('btn-submit-rsvp');
    const whatsappBtn = document.getElementById('btn-whatsapp-rsvp');

    const passName = document.getElementById('pass-guest-name');
    const passNote = document.getElementById('pass-guest-note');
    const passCount = document.getElementById('pass-count');
    const passStatus = document.getElementById('pass-status');

    if (!form) return;

    function getAttendance() {
      const checked = form.querySelector('input[name="attendance"]:checked');
      return checked ? checked.value : 'accepted';
    }

    if (nameInput && passName) {
      nameInput.addEventListener('input', () => {
        const val = nameInput.value.trim();
        passName.textContent = val || 'Distinguido Invitado';
        if (val && nameError) nameError.hidden = true;
      });
    }

    if (passesSelect && passCount) {
      passesSelect.addEventListener('change', () => {
        const n = passesSelect.value;
        passCount.textContent = n === '1' ? '1 Boleto' : `${n} Boletos`;
      });
    }

    form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        const accepted = getAttendance() === 'accepted';
        if (passNote) {
          passNote.textContent = accepted
            ? 'Aguardamos con alegría compartir esta velada contigo en San Miguel de Allende.'
            : 'Agradecemos con todo cariño tus bendiciones y buenos deseos a la distancia.';
        }
        if (passStatus) {
          passStatus.textContent = accepted ? 'POR CONFIRMAR' : 'NO ASISTIRÁ';
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const guestName = nameInput ? nameInput.value.trim() : '';
      if (!guestName) {
        if (nameError) nameError.hidden = false;
        if (nameInput) nameInput.focus();
        return;
      }

      const attendance = getAttendance();
      const accepted = attendance === 'accepted';
      const passes = passesSelect ? passesSelect.value : '2';
      const diet = dietInput ? dietInput.value.trim() : '';
      const song = songInput ? songInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      if (passStatus) {
        passStatus.textContent = accepted ? 'CONFIRMADO' : 'REGISTRADO';
      }

      if (typeof window.confetti === 'function' && accepted && !prefersReducedMotion) {
        window.confetti({
          particleCount: 75,
          spread: 85,
          origin: { y: 0.72 },
          colors: ['#F3A5A1', '#C8736F', '#566323', '#FAF9F6', '#F3F0E8']
        });
      }

      // Build formatted WhatsApp confirmation message
      const lines = [
        'Hola Isabella y Julián,',
        `Soy ${guestName}.`,
        accepted
          ? `Confirmo con alegría nuestra asistencia (${passes} ${passes === '1' ? 'pase' : 'pases'}).`
          : 'Lamentablemente no podremos acompañarlos, pero les enviamos todo nuestro cariño.'
      ];
      if (diet) lines.push(`Preferencia de menú: ${diet}`);
      if (song) lines.push(`Canción sugerida: ${song}`);
      if (message) lines.push(`Mensaje: ${message}`);

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      if (whatsappBtn) {
        whatsappBtn.href = waUrl;
        whatsappBtn.hidden = false;
      }

      if (submitBtn) {
        submitBtn.querySelector('span').textContent = 'CONFIRMACIÓN REGISTRADA';
      }

      showToast(`Gracias, ${guestName}. Tu respuesta fue registrada.`);
    });
  }

  // =========================================================================
  // 14. BOOTSTRAP
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    initCoverPetals();
    animateCoverCrest();
    initCoverVeil();
    initAudioToggle();
    initScrollChoreography();
    initHeaderNavigation();
    initCountdown();
    initSwatchAtelier();
    initKeepsakeAndCopies();
    initCalendarButtons();
    initLightbox();
    initRsvpStudio();
  });
})();
