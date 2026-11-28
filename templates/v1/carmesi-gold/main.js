(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-ready');

  document.addEventListener('DOMContentLoaded', () => {
    initCoverUnveiling();
    initNavigationAndAudio();
    initHorologicalCountdown();
    initStoryChapters();
    initScrollRevealsAndSvgDraw();
    initTimelineProgress();
    initDressCodeAtelier();
    initMetallicPlateSheen();
    initClipboardActions();
    initCalendarExport();
    initLightbox();
    initRsvpForm();
  });

  /* ==========================================================================
     1. SIGNATURE MOMENT: SCULPTURAL S-CURVE COVER & HOROLOGICAL SEAL
     ========================================================================== */
  function initCoverUnveiling() {
    const overlay = document.getElementById('cover-overlay');
    const sealBtn = document.getElementById('wax-seal-trigger');
    const enterBtn = document.getElementById('enter-invitation-btn');
    if (!overlay) return;

    let isOpened = false;

    // Subtle magnetic tracking on the horological seal (desktop pointer only)
    if (sealBtn && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
      let rafId = null;
      sealBtn.addEventListener('pointermove', (e) => {
        if (isOpened) return;
        const rect = sealBtn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          sealBtn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1.03)`;
        });
      });

      sealBtn.addEventListener('pointerleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        sealBtn.style.transform = '';
      });
    }

    function openInvitation() {
      if (isOpened) return;
      isOpened = true;

      overlay.classList.add('is-opening');
      document.body.classList.remove('cover-locked');

      if (typeof window.startWeddingAudio === 'function') {
        window.startWeddingAudio();
      }

      const hideDelay = prefersReducedMotion ? 220 : 880;
      setTimeout(() => {
        overlay.classList.add('is-hidden');
        overlay.setAttribute('aria-hidden', 'true');
      }, hideDelay);
    }

    if (sealBtn) sealBtn.addEventListener('click', openInvitation);
    if (enterBtn) enterBtn.addEventListener('click', openInvitation);
  }

  /* ==========================================================================
     2. TRANSLUCENT HEADER, SCROLL SPY & AUDIO CONTROLLER
     ========================================================================== */
  function initNavigationAndAudio() {
    const header = document.getElementById('site-header');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    const audioEl = document.getElementById('bg-music');
    const audioBtn = document.getElementById('audio-toggle-btn');
    const audioLabel = audioBtn ? audioBtn.querySelector('.audio-label') : null;

    // Header surface elevation on scroll
    function onScrollHeader() {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 32);
    }
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();

    // Active section indicator dot in header nav
    const sectionMap = navLinks
      .map((link) => ({
        link,
        section: document.getElementById(link.dataset.section || '')
      }))
      .filter((entry) => entry.section);

    if (sectionMap.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            navLinks.forEach((l) => {
              l.classList.toggle('is-active', l.dataset.section === id);
            });
          });
        },
        { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
      );
      sectionMap.forEach(({ section }) => navObserver.observe(section));
    }

    // Mobile drawer toggle
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
        menuBtn.setAttribute('aria-expanded', String(!isOpen));
        drawer.hidden = isOpen;
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          menuBtn.setAttribute('aria-expanded', 'false');
          drawer.hidden = true;
        });
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !drawer.hidden) {
          menuBtn.setAttribute('aria-expanded', 'false');
          drawer.hidden = true;
          menuBtn.focus();
        }
      });
    }

    // Audio playback state
    function setAudioUi(playing) {
      if (!audioBtn) return;
      audioBtn.classList.toggle('is-playing', playing);
      audioBtn.setAttribute('aria-pressed', String(playing));
      audioBtn.setAttribute('aria-label', playing ? 'Pausar música de fondo' : 'Reproducir música de fondo');
      if (audioLabel) audioLabel.textContent = playing ? 'Sonando' : 'Música';
    }

    if (audioBtn && audioEl) {
      audioBtn.addEventListener('click', () => {
        if (audioEl.paused) {
          audioEl.volume = 0.45;
          audioEl.play().then(() => setAudioUi(true)).catch(() => setAudioUi(false));
        } else {
          audioEl.pause();
          setAudioUi(false);
        }
      });
    }

    window.startWeddingAudio = () => {
      if (!audioEl) return;
      audioEl.volume = 0.06;
      audioEl
        .play()
        .then(() => {
          setAudioUi(true);
          let v = 0.06;
          const fade = setInterval(() => {
            v = Math.min(0.45, v + 0.04);
            audioEl.volume = v;
            if (v >= 0.45) clearInterval(fade);
          }, 140);
        })
        .catch(() => setAudioUi(false));
    };
  }

  /* ==========================================================================
     3. HAUTE HORLOGERIE COUNTDOWN WITH LIVE SVG ARCS
     ========================================================================== */
  function initHorologicalCountdown() {
    const root = document.getElementById('countdown');
    if (!root) return;

    const targetTime = new Date(root.dataset.date || '2027-11-20T17:00:00').getTime();
    const els = {
      days: document.getElementById('days'),
      hours: document.getElementById('hours'),
      minutes: document.getElementById('minutes'),
      seconds: document.getElementById('seconds'),
      arcDays: document.getElementById('arc-days'),
      arcHours: document.getElementById('arc-hours'),
      arcMinutes: document.getElementById('arc-minutes'),
      arcSeconds: document.getElementById('arc-seconds'),
      celebration: document.getElementById('countdown-celebration')
    };

    const CIRCUMFERENCE = 2 * Math.PI * 70; // 439.82

    function setArc(el, fraction) {
      if (!el) return;
      const clamped = Math.max(0.03, Math.min(1, fraction));
      el.style.strokeDashoffset = (CIRCUMFERENCE * (1 - clamped)).toFixed(2);
    }

    function tick() {
      const distance = targetTime - Date.now();
      if (distance <= 0) {
        if (els.days) els.days.textContent = '000';
        if (els.hours) els.hours.textContent = '00';
        if (els.minutes) els.minutes.textContent = '00';
        if (els.seconds) els.seconds.textContent = '00';
        setArc(els.arcDays, 1);
        setArc(els.arcHours, 1);
        setArc(els.arcMinutes, 1);
        setArc(els.arcSeconds, 1);
        if (els.celebration) els.celebration.hidden = false;
        return;
      }

      const d = Math.floor(distance / 86400000);
      const h = Math.floor((distance % 86400000) / 3600000);
      const m = Math.floor((distance % 3600000) / 60000);
      const s = Math.floor((distance % 60000) / 1000);

      if (els.days) els.days.textContent = String(d).padStart(2, '0');
      if (els.hours) els.hours.textContent = String(h).padStart(2, '0');
      if (els.minutes) els.minutes.textContent = String(m).padStart(2, '0');
      if (els.seconds) els.seconds.textContent = String(s).padStart(2, '0');

      setArc(els.arcDays, Math.min(1, d / 365));
      setArc(els.arcHours, h / 24);
      setArc(els.arcMinutes, m / 60);
      setArc(els.arcSeconds, s / 60);
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ==========================================================================
     4. INTERACTIVE STORY CHAPTER LOOKBOOK
     ========================================================================== */
  function initStoryChapters() {
    const tabs = Array.from(document.querySelectorAll('.chapter-tab'));
    const slides = Array.from(document.querySelectorAll('.story-slide'));
    const dots = Array.from(document.querySelectorAll('.pager-dot'));
    if (!tabs.length || !slides.length) return;

    function selectChapter(index) {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === index);
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => selectChapter(idx));
    });
  }

  /* ==========================================================================
     5. SCROLL REVEALS & SVG LINE-DRAW ANIMATIONS
     ========================================================================== */
  function initScrollRevealsAndSvgDraw() {
    const reveals = document.querySelectorAll('.reveal');
    const drawSvgs = document.querySelectorAll('.svg-draw');

    // Prepare SVG strokes for line drawing
    if (!prefersReducedMotion) {
      drawSvgs.forEach((svg) => {
        svg.querySelectorAll('path, circle, line').forEach((el) => {
          if (el.getAttribute('stroke-dasharray')) return;
          if (typeof el.getTotalLength === 'function') {
            const len = el.getTotalLength();
            if (len > 0) {
              el.dataset.origLen = String(len);
              el.style.strokeDasharray = `${len}`;
              el.style.strokeDashoffset = `${len}`;
              el.style.transition = 'stroke-dashoffset 1.35s cubic-bezier(0.16, 1, 0.3, 1)';
            }
          }
        });
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');

          // Trigger any SVG line draw inside the revealed block
          entry.target.querySelectorAll('.svg-draw path, .svg-draw circle, .svg-draw line').forEach((strokeEl, idx) => {
            if (!strokeEl.dataset.origLen) return;
            strokeEl.style.transitionDelay = `${idx * 90}ms`;
            strokeEl.style.strokeDashoffset = '0';
          });

          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  /* ==========================================================================
     6. CHRONOGRAPH TIMELINE SCROLL-SCRUBBED SPINE
     ========================================================================== */
  function initTimelineProgress() {
    const timeline = document.getElementById('timeline');
    const fill = document.getElementById('timeline-fill');
    if (!timeline || !fill) return;

    if (prefersReducedMotion) {
      fill.style.transform = 'scaleY(1)';
      return;
    }

    function updateSpine() {
      const rect = timeline.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const start = viewportH * 0.72;
      const progress = (start - rect.top) / rect.height;
      const clamped = Math.max(0, Math.min(1, progress));
      fill.style.transform = `scaleY(${clamped.toFixed(3)})`;
    }

    window.addEventListener('scroll', updateSpine, { passive: true });
    updateSpine();
  }

  /* ==========================================================================
     7. INTERACTIVE ATELIER DRESS CODE SWATCH STRIP
     ========================================================================== */
  function initDressCodeAtelier() {
    const swatches = Array.from(document.querySelectorAll('.swatch-column'));
    const dot = document.getElementById('inspector-dot');
    const nameEl = document.getElementById('inspector-name');
    const noteEl = document.getElementById('inspector-note');
    if (!swatches.length) return;

    function activateSwatch(btn) {
      swatches.forEach((s) => {
        const selected = s === btn;
        s.classList.toggle('is-selected', selected);
        s.setAttribute('aria-selected', String(selected));
      });
      const hex = btn.style.getPropertyValue('--swatch-hex');
      if (dot && hex) dot.style.backgroundColor = hex;
      if (nameEl) nameEl.textContent = btn.dataset.name || '';
      if (noteEl) noteEl.textContent = btn.dataset.note || '';
    }

    swatches.forEach((btn) => {
      btn.addEventListener('click', () => activateSwatch(btn));
    });
  }

  /* ==========================================================================
     8. BRUSHED ROSE-GOLD METALLIC BANK PLATE SHEEN
     ========================================================================== */
  function initMetallicPlateSheen() {
    const plate = document.getElementById('metallic-plate');
    if (!plate || prefersReducedMotion) return;

    plate.addEventListener('pointermove', (e) => {
      const rect = plate.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      plate.style.setProperty('--px', `${x.toFixed(1)}%`);
      plate.style.setProperty('--py', `${y.toFixed(1)}%`);
    });
  }

  /* ==========================================================================
     9. CLIPBOARD COPIERS & TOAST FEEDBACK
     ========================================================================== */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast-live');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = text;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      showToast(successMessage);
    } catch {
      showToast(`Copia manualmente: ${text}`);
    }
  }

  function initClipboardActions() {
    document.querySelectorAll('.btn-copy-code').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.code || '';
        if (code) copyText(code, `Código copiado: ${code}`);
      });
    });

    const clabeBtn = document.querySelector('.btn-copy-clabe');
    if (clabeBtn) {
      clabeBtn.addEventListener('click', () => {
        const clabe = clabeBtn.dataset.clabe || '';
        if (clabe) copyText(clabe, `CLABE copiada: ${clabe}`);
      });
    }

    const hashtagBtn = document.getElementById('hashtag-trigger');
    if (hashtagBtn) {
      hashtagBtn.addEventListener('click', () => {
        const text = hashtagBtn.querySelector('.hashtag-text')?.textContent?.trim() || '#BodaSofiaYAlejandro';
        copyText(text, `Hashtag copiado: ${text}`);
      });
    }
  }

  /* ==========================================================================
     10. CALENDAR EXPORT (.ICS)
     ========================================================================== */
  function initCalendarExport() {
    const calBtn = document.getElementById('add-to-calendar-btn');
    if (!calBtn) return;

    calBtn.addEventListener('click', () => {
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Nuestra Boda//Sofia y Alejandro//ES',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'SUMMARY:Boda Sofía & Alejandro (Ceremonia y Recepción de Gala)',
        'DESCRIPTION:Acompáñanos a celebrar nuestra unión matrimonial en Ciudad de México.',
        'LOCATION:Parroquia de San Juan Bautista / Hacienda San José de las Palmas, CDMX',
        'DTSTART:20271120T230000Z',
        'DTEND:20271121T100000Z',
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Boda-Sofia-y-Alejandro.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Fecha agendada en tu calendario');
    });
  }

  /* ==========================================================================
     11. KEYBOARD-ACCESSIBLE GALLERY LIGHTBOX
     ========================================================================== */
  function initLightbox() {
    const modal = document.getElementById('lightbox-modal');
    const imgEl = document.getElementById('lightbox-img');
    const captionEl = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close-btn');
    const backdrop = document.getElementById('lightbox-backdrop');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    if (!modal || !imgEl) return;

    const triggers = Array.from(document.querySelectorAll('[data-lightbox]'));
    let currentIdx = 0;
    let lastTrigger = null;

    function renderSlide(index) {
      currentIdx = (index + triggers.length) % triggers.length;
      const item = triggers[currentIdx];
      imgEl.src = item.dataset.lightbox || '';
      imgEl.alt = item.querySelector('img')?.alt || 'Fotografía de boda';
      if (captionEl) captionEl.textContent = item.dataset.caption || '';
    }

    function openModal(index, triggerEl) {
      lastTrigger = triggerEl;
      renderSlide(index);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    triggers.forEach((item, idx) => {
      item.addEventListener('click', () => openModal(idx, item));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIdx + 1));

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') renderSlide(currentIdx - 1);
      if (e.key === 'ArrowRight') renderSlide(currentIdx + 1);
    });
  }

  /* ==========================================================================
     12. CONCIERGE RSVP FORM VIA WHATSAPP (INLINE VALIDATION)
     ========================================================================== */
  function initRsvpForm() {
    const form = document.getElementById('rsvp-form');
    if (!form) return;

    const nameInput = document.getElementById('rsvp-name-input');
    const nameError = document.getElementById('rsvp-name-error');
    const passesFieldset = document.getElementById('passes-fieldset');
    const attendanceRadios = form.querySelectorAll('input[name="attendance"]');

    // Dim passes selector when declining
    function syncAttendanceUi() {
      const chosen = form.querySelector('input[name="attendance"]:checked')?.value || '';
      const declining = chosen.toLowerCase().includes('no podré');
      if (passesFieldset) {
        passesFieldset.style.opacity = declining ? '0.45' : '1';
        passesFieldset.querySelectorAll('input').forEach((inp) => {
          inp.disabled = declining;
        });
      }
    }

    attendanceRadios.forEach((r) => r.addEventListener('change', syncAttendanceUi));
    syncAttendanceUi();

    if (nameInput && nameError) {
      nameInput.addEventListener('input', () => {
        if (nameInput.value.trim()) {
          nameError.hidden = true;
          nameInput.removeAttribute('aria-invalid');
        }
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = nameInput ? nameInput.value.trim() : '';
      if (!name) {
        if (nameError) nameError.hidden = false;
        if (nameInput) {
          nameInput.setAttribute('aria-invalid', 'true');
          nameInput.focus();
        }
        return;
      }

      const attendance = form.querySelector('input[name="attendance"]:checked')?.value || 'Sí, con mucho gusto asistiré';
      const declining = attendance.toLowerCase().includes('no podré');
      const passes = declining
        ? '0 pases'
        : form.querySelector('input[name="guests-count"]:checked')?.value || '1 pase';
      const notes = document.getElementById('rsvp-notes')?.value.trim() || 'Sin observaciones';

      const phoneNumber = '525555555555';
      const message =
        `*CONFIRMACIÓN DE ASISTENCIA · BODA SOFÍA & ALEJANDRO*%0A%0A` +
        `*Invitado(s):* ${encodeURIComponent(name)}%0A` +
        `*Asistencia:* ${encodeURIComponent(attendance)}%0A` +
        `*Pases:* ${encodeURIComponent(passes)}%0A` +
        `*Notas / Dieta / Canción:* ${encodeURIComponent(notes)}%0A%0A` +
        `Gracias por compartir este día con nosotros.`;

      window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank', 'noopener');
      showToast('Abriendo WhatsApp con tu confirmación');
    });
  }
})();
