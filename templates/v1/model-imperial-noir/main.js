/**
 * ============================================================================
 * MODEL IMPERIAL NOIR · EDITORIAL MOTION & INTERACTIVE ARCHITECTURE
 * Gatefold Opening · ScrollSpy · 3D Foil Tilt · Live Calligraphy RSVP
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const CONFIG = {
    weddingDate: new Date('2027-11-06T16:30:00-04:00'),
    whatsappNumber: '59170000000',
    coupleNames: 'Valeria & Fernando',
    city: 'La Paz, Bolivia',
    audioVolume: 0.72
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------------------------------
  // 1. INTEGRATED UTILITY AUDIO PLAYER
  // --------------------------------------------------------------------------
  const bgMusic = document.getElementById('bg-music');
  const audioTrigger = document.getElementById('island-pill-trigger');
  const audioIconWrap = document.getElementById('island-icon-state');
  const audioWave = document.getElementById('island-wave');

  let isAudioPlaying = false;
  let audioFadeTimer = null;

  const PLAY_SVG =
    '<svg viewBox="0 0 16 16" fill="currentColor" width="11" height="11"><polygon points="4,2 14,8 4,14" /></svg>';
  const PAUSE_SVG =
    '<svg viewBox="0 0 16 16" fill="currentColor" width="11" height="11"><rect x="3" y="2" width="3.5" height="12" /><rect x="9.5" y="2" width="3.5" height="12" /></svg>';

  function updateAudioUI(playing) {
    if (audioIconWrap) audioIconWrap.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
    if (audioWave) audioWave.classList.toggle('active', playing);
    if (audioTrigger) {
      audioTrigger.setAttribute('aria-pressed', String(playing));
    }
  }

  function fadeAudioIn(audioEl, targetVol, durationMs) {
    clearInterval(audioFadeTimer);
    const stepMs = 50;
    const increment = targetVol / (durationMs / stepMs);
    let current = 0;

    audioFadeTimer = setInterval(() => {
      current = Math.min(targetVol, current + increment);
      audioEl.volume = current;
      if (current >= targetVol) clearInterval(audioFadeTimer);
    }, stepMs);
  }

  function setAudioState(shouldPlay) {
    if (!bgMusic) return;

    if (shouldPlay) {
      bgMusic.volume = 0;
      const promise = bgMusic.play();
      if (promise !== undefined) {
        promise
          .then(() => {
            isAudioPlaying = true;
            fadeAudioIn(bgMusic, CONFIG.audioVolume, 1800);
            updateAudioUI(true);
          })
          .catch(() => {
            isAudioPlaying = false;
            updateAudioUI(false);
          });
      }
    } else {
      clearInterval(audioFadeTimer);
      bgMusic.pause();
      isAudioPlaying = false;
      updateAudioUI(false);
    }
  }

  if (audioTrigger) {
    audioTrigger.addEventListener('click', () => setAudioState(!isAudioPlaying));
  }

  // --------------------------------------------------------------------------
  // 2. SIGNATURE MOMENT · OBSIDIAN COUTURE GATEFOLD OPENING
  // --------------------------------------------------------------------------
  const coverOverlay = document.getElementById('cover-overlay');
  const enterBtn = document.getElementById('enter-invitation-btn');
  const sealBtn = document.getElementById('wax-seal-btn');

  let hasOpened = false;

  function openEditorialFolio() {
    if (hasOpened || !coverOverlay) return;
    hasOpened = true;

    setAudioState(true);
    coverOverlay.classList.add('is-opening');
    document.body.classList.remove('cover-locked');

    const finishDelay = prefersReducedMotion ? 260 : 1080;
    window.setTimeout(() => {
      coverOverlay.classList.add('is-dismissed');
      coverOverlay.setAttribute('aria-hidden', 'true');
    }, finishDelay);
  }

  if (enterBtn) enterBtn.addEventListener('click', openEditorialFolio);
  if (sealBtn) sealBtn.addEventListener('click', openEditorialFolio);

  // --------------------------------------------------------------------------
  // 3. MOBILE NAVIGATION DRAWER
  // --------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileDrawerClose = document.getElementById('mobile-drawer-close');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  function setDrawerOpen(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', String(open));
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => setDrawerOpen(true));
  if (mobileDrawerClose) mobileDrawerClose.addEventListener('click', () => setDrawerOpen(false));
  if (mobileDrawer) {
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) setDrawerOpen(false);
    });
  }
  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  // --------------------------------------------------------------------------
  // 4. STICKY NAV SCROLLSPY, PROGRESS HAIRLINE & SUBTLE HERO PARALLAX
  // --------------------------------------------------------------------------
  const progressBar = document.getElementById('nav-scroll-progress');
  const navLinks = Array.from(document.querySelectorAll('.editorial-nav .nav-link'));
  const heroParallaxImg = document.getElementById('hero-parallax-img');

  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('data-section');
      const el = id ? document.getElementById(id) : null;
      return el ? { id, el, link } : null;
    })
    .filter(Boolean);

  let scrollTicking = false;

  function onScrollFrame() {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar && docHeight > 0) {
      const ratio = Math.min(1, Math.max(0, scrollTop / docHeight));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (heroParallaxImg && !prefersReducedMotion && scrollTop < window.innerHeight * 1.2) {
      const offsetY = scrollTop * 0.14;
      heroParallaxImg.style.transform = `translate3d(0, ${offsetY}px, 0) scale(1.02)`;
    }

    const probeY = scrollTop + 160;
    let activeId = trackedSections[0] ? trackedSections[0].id : null;
    for (let i = 0; i < trackedSections.length; i++) {
      if (trackedSections[i].el.offsetTop <= probeY) {
        activeId = trackedSections[i].id;
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-section') === activeId);
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScrollFrame);
      }
    },
    { passive: true }
  );

  // --------------------------------------------------------------------------
  // 5. 3D METALLIC FOIL POINTER TILT (VAULT BANK CARDS)
  // --------------------------------------------------------------------------
  if (!prefersReducedMotion) {
    const tiltCards = document.querySelectorAll('.tilt-card');
    tiltCards.forEach((card) => {
      let rafId = null;

      card.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        if (rafId) cancelAnimationFrame(rafId);

        rafId = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width;
          const relY = (e.clientY - rect.top) / rect.height;
          const rotateY = (relX - 0.5) * 7;
          const rotateX = (0.5 - relY) * 6;

          card.style.setProperty('--pointer-x', `${(relX * 100).toFixed(1)}%`);
          card.style.setProperty('--pointer-y', `${(relY * 100).toFixed(1)}%`);
          card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
        });
      });

      card.addEventListener('pointerleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  // --------------------------------------------------------------------------
  // 6. TABULAR COUNTDOWN & CELEBRATION STATE
  // --------------------------------------------------------------------------
  const timerDays = document.getElementById('timer-days');
  const timerHours = document.getElementById('timer-hours');
  const timerMinutes = document.getElementById('timer-minutes');
  const timerSeconds = document.getElementById('timer-seconds');
  const countdownClock = document.getElementById('countdown-clock');
  const celebrationBanner = document.getElementById('celebration-banner');

  function updateCountdown() {
    const distance = CONFIG.weddingDate.getTime() - Date.now();

    if (distance <= 0) {
      if (countdownClock) countdownClock.hidden = true;
      if (celebrationBanner) celebrationBanner.hidden = false;
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (timerDays) timerDays.textContent = String(days).padStart(2, '0');
    if (timerHours) timerHours.textContent = String(hours).padStart(2, '0');
    if (timerMinutes) timerMinutes.textContent = String(minutes).padStart(2, '0');
    if (timerSeconds) timerSeconds.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --------------------------------------------------------------------------
  // 7. LIVE CALLIGRAPHY CORRESPONDENCE PREVIEW + URL PERSONALIZATION
  // --------------------------------------------------------------------------
  const guestNameInput = document.getElementById('guest-name');
  const guestNameError = document.getElementById('guest-name-error');
  const guestCountSelect = document.getElementById('guest-count');
  const guestPassesGroup = document.getElementById('guest-passes-group');
  const attendanceRadios = document.querySelectorAll('input[name="attendance"]');

  const calligraphyNameEl = document.getElementById('calligraphy-guest-name');
  const calligraphyStatusEl = document.getElementById('calligraphy-status-badge');
  const calligraphyPassesEl = document.getElementById('calligraphy-passes-badge');

  function syncCorrespondenceCard() {
    const rawName = guestNameInput ? guestNameInput.value.trim() : '';
    if (calligraphyNameEl) {
      calligraphyNameEl.textContent = rawName.length > 0 ? rawName : 'Distinguido Invitado';
    }

    const checkedRadio = document.querySelector('input[name="attendance"]:checked');
    const attending = checkedRadio ? checkedRadio.value === 'si' : true;

    if (calligraphyStatusEl) {
      calligraphyStatusEl.textContent = attending ? 'ASISTIRÉ CON ALEGRÍA' : 'NO PODRÉ ASISTIR';
      calligraphyStatusEl.classList.toggle('is-declined', !attending);
    }

    if (guestPassesGroup) {
      guestPassesGroup.style.display = attending ? 'flex' : 'none';
    }

    if (calligraphyPassesEl) {
      if (!attending) {
        calligraphyPassesEl.style.display = 'none';
      } else {
        calligraphyPassesEl.style.display = 'inline-block';
        const val = guestCountSelect ? parseInt(guestCountSelect.value, 10) : 2;
        calligraphyPassesEl.textContent = `${val} ${val === 1 ? 'PASE' : 'PASES'}`;
      }
    }
  }

  if (guestNameInput) {
    guestNameInput.addEventListener('input', () => {
      if (guestNameError) guestNameError.textContent = '';
      syncCorrespondenceCard();
    });
  }

  if (guestCountSelect) {
    guestCountSelect.addEventListener('change', syncCorrespondenceCard);
  }

  attendanceRadios.forEach((radio) => {
    radio.addEventListener('change', syncCorrespondenceCard);
  });

  function applyURLPersonalization() {
    const params = new URLSearchParams(window.location.search);
    const guestParam = params.get('invitado');
    const passesParam = params.get('pases');
    const greetingEl = document.getElementById('guest-greeting');

    if (guestParam) {
      const decoded = decodeURIComponent(guestParam.replace(/\+/g, ' '));
      if (greetingEl) {
        greetingEl.textContent = `Querida/o ${decoded}, tenemos el honor de invitarte`;
      }
      if (guestNameInput) {
        guestNameInput.value = decoded;
      }
    }

    if (passesParam && guestCountSelect) {
      const num = parseInt(passesParam, 10);
      if (!Number.isNaN(num) && num > 0) {
        guestCountSelect.innerHTML = '';
        for (let i = 1; i <= Math.min(num, 10); i++) {
          const opt = document.createElement('option');
          opt.value = String(i);
          opt.textContent = `${i} ${i === 1 ? 'Pase' : 'Pases'}`;
          if (i === num) opt.selected = true;
          guestCountSelect.appendChild(opt);
        }
      }
    }

    syncCorrespondenceCard();
  }

  applyURLPersonalization();

  // --------------------------------------------------------------------------
  // 8. TOAST & 1-CLICK CLIPBOARD COPY (ACCOUNTS, PROMO CODES, HASHTAG)
  // --------------------------------------------------------------------------
  const toastEl = document.getElementById('toast-notification');
  const toastMessageEl = document.getElementById('toast-message');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    if (toastMessageEl) toastMessageEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  }

  function copyTextToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(successMsg))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('No se pudo copiar automáticamente');
    }
    document.body.removeChild(ta);
  }

  document.querySelectorAll('.btn-copy-account').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      const num = targetEl.textContent.trim();
      copyTextToClipboard(num, `Cuenta ${num} copiada al portapapeles`);
    });
  });

  document.querySelectorAll('.btn-copy-promo, #copy-hashtag-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-code');
      if (!code) return;
      copyTextToClipboard(code, `${code} copiado al portapapeles`);
    });
  });

  // --------------------------------------------------------------------------
  // 9. ADD TO CALENDAR (.ICS + GOOGLE CALENDAR)
  // --------------------------------------------------------------------------
  const EVENT_DATA = {
    ceremony: {
      title: 'Boda Valeria & Fernando · Ceremonia Religiosa',
      start: '20271106T203000Z',
      end: '20271106T220000Z',
      location: 'Basílica Menor de San Francisco, La Paz, Bolivia',
      description: 'Ceremonia religiosa de matrimonio de Valeria y Fernando.'
    },
    reception: {
      title: 'Boda Valeria & Fernando · Recepción de Gala',
      start: '20271106T230000Z',
      end: '20271107T080000Z',
      location: 'Castillo de Achumani, Calle 22 de Achumani #450, La Paz, Bolivia',
      description: 'Recepción de gala y fiesta de matrimonio de Valeria y Fernando.'
    }
  };

  document.querySelectorAll('.add-to-calendar-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-event');
      const ev = EVENT_DATA[key] || EVENT_DATA.ceremony;

      const gcalUrl = `https://calendar.google.com/calendar/event?action=TEMPLATE&text=${encodeURIComponent(
        ev.title
      )}&dates=${ev.start}/${ev.end}&location=${encodeURIComponent(
        ev.location
      )}&details=${encodeURIComponent(ev.description)}`;

      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Valeria & Fernando Wedding//ES',
        'BEGIN:VEVENT',
        `SUMMARY:${ev.title}`,
        `DTSTART:${ev.start}`,
        `DTEND:${ev.end}`,
        `LOCATION:${ev.location}`,
        `DESCRIPTION:${ev.description}`,
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const dl = document.createElement('a');
      dl.href = URL.createObjectURL(blob);
      dl.download = `${key}-boda-valeria-fernando.ics`;
      document.body.appendChild(dl);
      dl.click();
      document.body.removeChild(dl);

      window.open(gcalUrl, '_blank', 'noopener,noreferrer');
    });
  });

  // --------------------------------------------------------------------------
  // 10. EDITORIAL LIGHTBOX WITH CAPTIONS & SWIPE
  // --------------------------------------------------------------------------
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close-btn');
  const lightboxPrev = document.getElementById('lightbox-prev-btn');
  const lightboxNext = document.getElementById('lightbox-next-btn');

  let currentIdx = 0;
  const galleryData = [];

  galleryItems.forEach((item, idx) => {
    const img = item.querySelector('img');
    const cap = item.querySelector('.mosaic-caption');
    if (img) {
      galleryData.push({
        src: img.src,
        alt: img.alt,
        caption: cap ? cap.textContent.trim() : ''
      });
      item.addEventListener('click', () => openLightbox(idx));
    }
  });

  function renderLightboxSlide() {
    const slide = galleryData[currentIdx];
    if (!slide || !lightboxImg) return;
    lightboxImg.src = slide.src;
    lightboxImg.alt = slide.alt;
    if (lightboxCaption) lightboxCaption.textContent = slide.caption;
  }

  function openLightbox(index) {
    if (!lightboxModal || galleryData.length === 0) return;
    currentIdx = index;
    renderLightboxSlide();
    lightboxModal.classList.add('active');
    lightboxModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('active');
    lightboxModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function nextSlide() {
    currentIdx = (currentIdx + 1) % galleryData.length;
    renderLightboxSlide();
  }

  function prevSlide() {
    currentIdx = (currentIdx - 1 + galleryData.length) % galleryData.length;
    renderLightboxSlide();
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxNext) lightboxNext.addEventListener('click', nextSlide);
  if (lightboxPrev) lightboxPrev.addEventListener('click', prevSlide);

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });

    let touchStartX = 0;
    lightboxModal.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    lightboxModal.addEventListener('touchend', (e) => {
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 48) {
        if (delta < 0) nextSlide();
        else prevSlide();
      }
    }, { passive: true });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightboxModal && lightboxModal.classList.contains('active')) closeLightbox();
      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) setDrawerOpen(false);
    }
    if (lightboxModal && lightboxModal.classList.contains('active')) {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    }
  });

  // --------------------------------------------------------------------------
  // 11. WHATSAPP RSVP SUBMISSION WITH INLINE VALIDATION
  // --------------------------------------------------------------------------
  const rsvpSubmitBtn = document.getElementById('rsvp-submit-btn');

  if (rsvpSubmitBtn) {
    rsvpSubmitBtn.addEventListener('click', () => {
      const name = guestNameInput ? guestNameInput.value.trim() : '';
      if (!name) {
        if (guestNameError) {
          guestNameError.textContent = 'Por favor escribe tu nombre completo para confirmar.';
        }
        if (guestNameInput) guestNameInput.focus();
        return;
      }

      const checked = document.querySelector('input[name="attendance"]:checked');
      const willAttend = checked ? checked.value === 'si' : true;
      const passes = guestCountSelect ? guestCountSelect.value : '1';
      const songInput = document.getElementById('guest-song');
      const dietInput = document.getElementById('guest-diet');
      const song = songInput ? songInput.value.trim() : '';
      const diet = dietInput ? dietInput.value.trim() : '';

      let message = '';
      if (willAttend) {
        message =
          `Hola Valeria y Fernando,\n\nCon mucha alegría confirmo mi asistencia a su boda.\n\n` +
          `Nombre: ${name}\n` +
          `Pases confirmados: ${passes}\n`;
        if (song) message += `Canción sugerida: ${song}\n`;
        if (diet) message += `Restricciones alimentarias: ${diet}\n`;
        message += `\nNos vemos el 06 de Noviembre de 2027 en La Paz.`;
      } else {
        message =
          `Hola Valeria y Fernando,\n\nLamentablemente no podré acompañarlos en su boda, ` +
          `pero les deseo toda la felicidad del mundo en esta nueva etapa.\n\n` +
          `Con cariño: ${name}`;
      }

      const whatsappUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // --------------------------------------------------------------------------
  // 12. BACK TO TOP & SCROLL REVEAL OBSERVER
  // --------------------------------------------------------------------------
  const backToTopBtn = document.getElementById('back-to-top-btn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  const revealTargets = document.querySelectorAll('.scroll-reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.1 }
    );

    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('revealed'));
  }
});
