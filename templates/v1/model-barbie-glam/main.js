/* ==========================================================================
   MODEL BARBIE GLAM — MOTOR INTERACTIVO
   ========================================================================== */

(() => {
  'use strict';

  const WEDDING_DATE = new Date('2026-12-12T16:30:00-06:00').getTime();
  const CLABE_NUMBER = '012180019284710293';
  const RSVP_WHATSAPP = '5215512345678';
  const DIAL_CIRCUMFERENCE = 2 * Math.PI * 46;

  const STORY_CHAPTERS = [
    {
      index: '01 / 03 · Dreamhouse',
      heading: 'Un encuentro inolvidable frente al Pacífico',
      body: 'Lo que comenzó con una coincidencia inesperada en una terraza rosada al caer la tarde en Malibú se transformó en miles de kilómetros recorridos de la mano y un amor luminoso que hoy celebra su capítulo eterno.',
      photo: 'assets/photos/story-1.jpg',
      alt: 'Ramo de peonías rosadas con lazo crema sobre fondo luminoso'
    },
    {
      index: '02 / 03 · Alta Costura',
      heading: 'Atardeceres compartidos entre viajes y música',
      body: 'Entre caminatas interminables por París, brindis espontáneos y tardes junto al mar, descubrimos que nuestro hogar siempre está donde coincidimos los dos.',
      photo: 'assets/photos/story-2.jpg',
      alt: 'Valentina y Rodrigo abrazados frente al mar durante el atardecer'
    },
    {
      index: '03 / 03 · Promesa Eterna',
      heading: 'El sí más luminoso frente al mar de Los Cabos',
      body: 'Bajo un cielo de tonos pastel y con el sonido de las olas como único testigo, prometimos escribir toda una vida juntos en Cabo San Lucas.',
      photo: 'assets/photos/story-3.jpg',
      alt: 'Retrato nupcial íntimo bajo el velo frente al océano al atardecer'
    }
  ];

  // Referencias DOM principales
  const body = document.body;
  const coverOverlay = document.getElementById('cover-overlay');
  const coverSealBtn = document.getElementById('cover-seal-btn');
  const enterBtn = document.getElementById('enter-btn');

  const bgMusic = document.getElementById('bg-music');
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const audioLabel = document.getElementById('audio-label');

  const menuToggleBtn = document.getElementById('menu-toggle-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const toastLive = document.getElementById('toast-live');

  let toastTimer = null;
  let lastFocusedBeforeLightbox = null;

  /* ------------------------------------------------------------------------
     Utilidades: Toast y Portapapeles
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastLive) return;
    toastLive.textContent = message;
    toastLive.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastLive.hidden = true;
    }, 2800);
  }

  async function copyToClipboard(text, feedbackLabel) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast(feedbackLabel || `Copiado: ${text}`);
    } catch {
      showToast('Copia manual disponible en pantalla.');
    }
  }

  /* ------------------------------------------------------------------------
     Audio Ambiental
     ------------------------------------------------------------------------ */
  function updateAudioUi(playing) {
    if (!audioToggleBtn || !audioLabel) return;
    audioToggleBtn.classList.toggle('is-playing', playing);
    audioToggleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    audioToggleBtn.setAttribute('aria-label', playing ? 'Pausar música ambiental' : 'Reproducir música ambiental');
    audioLabel.textContent = playing ? 'Sonando' : 'Música';
  }

  function startAudioGracefully() {
    if (!bgMusic) return;
    bgMusic.volume = 0.42;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => updateAudioUi(true))
        .catch(() => updateAudioUi(false));
    }
  }

  if (audioToggleBtn && bgMusic) {
    audioToggleBtn.addEventListener('click', () => {
      if (bgMusic.paused) {
        startAudioGracefully();
      } else {
        bgMusic.pause();
        updateAudioUi(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Portada Dreamhouse: Apertura de Arcos Romanos
     ------------------------------------------------------------------------ */
  function unlockInvitation() {
    if (!coverOverlay || coverOverlay.classList.contains('is-open')) return;
    coverOverlay.classList.add('is-open');
    coverOverlay.setAttribute('aria-hidden', 'true');
    body.classList.remove('is-locked');
    startAudioGracefully();

    window.setTimeout(() => {
      coverOverlay.hidden = true;
      const mainHero = document.getElementById('main-content');
      if (mainHero) {
        mainHero.setAttribute('tabindex', '-1');
        mainHero.focus({ preventScroll: true });
      }
    }, 760);
  }

  if (coverOverlay) {
    body.classList.add('is-locked');
    if (coverSealBtn) coverSealBtn.addEventListener('click', unlockInvitation);
    if (enterBtn) enterBtn.addEventListener('click', unlockInvitation);
  }

  /* ------------------------------------------------------------------------
     Navegación Móvil y Scroll-Spy
     ------------------------------------------------------------------------ */
  if (menuToggleBtn && mobileDrawer) {
    menuToggleBtn.addEventListener('click', () => {
      const willOpen = mobileDrawer.hidden;
      mobileDrawer.hidden = !willOpen;
      menuToggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        menuToggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.replace('#', '');
      return id ? { link, section: document.getElementById(id) } : null;
    })
    .filter((item) => item && item.section);

  if (observedSections.length > 0 && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((nav) => nav.classList.remove('is-active'));
          const active = observedSections.find((item) => item.section === entry.target);
          if (active) active.link.classList.add('is-active');
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    observedSections.forEach((item) => spyObserver.observe(item.section));
  }

  /* ------------------------------------------------------------------------
     Cuenta Regresiva Horológica SVG
     ------------------------------------------------------------------------ */
  const elDays = document.getElementById('cd-days');
  const elHours = document.getElementById('cd-hours');
  const elMinutes = document.getElementById('cd-minutes');
  const elSeconds = document.getElementById('cd-seconds');

  const ringDays = document.getElementById('ring-days');
  const ringHours = document.getElementById('ring-hours');
  const ringMinutes = document.getElementById('ring-minutes');
  const ringSeconds = document.getElementById('ring-seconds');

  function setRingRatio(circle, ratio) {
    if (!circle) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    circle.style.strokeDasharray = `${DIAL_CIRCUMFERENCE}`;
    circle.style.strokeDashoffset = `${DIAL_CIRCUMFERENCE * (1 - clamped)}`;
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, WEDDING_DATE - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (elDays) elDays.textContent = String(days).padStart(2, '0');
    if (elHours) elHours.textContent = String(hours).padStart(2, '0');
    if (elMinutes) elMinutes.textContent = String(minutes).padStart(2, '0');
    if (elSeconds) elSeconds.textContent = String(seconds).padStart(2, '0');

    setRingRatio(ringDays, (days % 365) / 365 || (days > 0 ? 1 : 0));
    setRingRatio(ringHours, hours / 24);
    setRingRatio(ringMinutes, minutes / 60);
    setRingRatio(ringSeconds, seconds / 60);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     Lookbook de Historia (3 Capítulos)
     ------------------------------------------------------------------------ */
  const storyTabs = Array.from(document.querySelectorAll('.story-tab'));
  const storyIndexEl = document.getElementById('story-index-indicator');
  const storyTitleEl = document.getElementById('story-active-title');
  const storyBodyEl = document.getElementById('story-active-body');
  const storyPhotoEl = document.getElementById('story-active-photo');

  storyTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.chapter);
      const chapter = STORY_CHAPTERS[idx];
      if (!chapter) return;

      storyTabs.forEach((btn) => {
        const isCurrent = btn === tab;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });

      if (storyIndexEl) storyIndexEl.textContent = chapter.index;
      if (storyTitleEl) storyTitleEl.textContent = chapter.heading;
      if (storyBodyEl) storyBodyEl.textContent = chapter.body;

      if (storyPhotoEl) {
        storyPhotoEl.style.opacity = '0.25';
        window.setTimeout(() => {
          storyPhotoEl.src = chapter.photo;
          storyPhotoEl.alt = chapter.alt;
          storyPhotoEl.style.opacity = '1';
        }, 160);
      }
    });
  });

  /* ------------------------------------------------------------------------
     Apariciones al Desplazarse & Línea de Tiempo Dinámica
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal-item');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-revealed'));
  }

  const timelineTrack = document.getElementById('timeline-track');
  const timelineFill = document.getElementById('timeline-fill');
  let rafScheduled = false;

  function syncTimelineRail() {
    rafScheduled = false;
    if (!timelineTrack || !timelineFill) return;
    const rect = timelineTrack.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const progress = (vh * 0.72 - rect.top) / Math.max(1, rect.height);
    const clamped = Math.max(0.12, Math.min(1, progress));
    timelineFill.style.setProperty('--rail-progress', clamped.toFixed(3));
  }

  if (timelineTrack && timelineFill) {
    window.addEventListener(
      'scroll',
      () => {
        if (rafScheduled) return;
        rafScheduled = true;
        window.requestAnimationFrame(syncTimelineRail);
      },
      { passive: true }
    );
    syncTimelineRail();
  }

  /* ------------------------------------------------------------------------
     Código de Vestimenta: Swatches Interactivos
     ------------------------------------------------------------------------ */
  const swatchButtons = Array.from(document.querySelectorAll('.swatch-chip'));
  const swatchDot = document.getElementById('swatch-preview-dot');
  const swatchName = document.getElementById('swatch-active-name');
  const swatchFabric = document.getElementById('swatch-active-fabric');
  const swatchNote = document.getElementById('swatch-active-note');

  swatchButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      swatchButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-selected', active);
        item.setAttribute('aria-checked', active ? 'true' : 'false');
      });

      const color = btn.style.getPropertyValue('--swatch-color');
      if (swatchDot && color) swatchDot.style.setProperty('--swatch-color', color);
      if (swatchName) swatchName.textContent = btn.dataset.swatchName || '';
      if (swatchFabric) swatchFabric.textContent = btn.dataset.swatchFabric || '';
      if (swatchNote) swatchNote.textContent = btn.dataset.swatchNote || '';
    });
  });

  /* ------------------------------------------------------------------------
     Códigos de Hotel, Hashtag y Tarjeta 3D Barbie Platinum
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.copy-code-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.copy;
      if (value) copyToClipboard(value, `Copiado: ${value}`);
    });
  });

  const platinumCard = document.getElementById('platinum-card');
  const copyClabeBtn = document.getElementById('copy-clabe-btn');

  if (copyClabeBtn) {
    copyClabeBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      copyToClipboard(CLABE_NUMBER, 'CLABE copiada al portapapeles');
    });
  }

  function togglePlatinumFlip() {
    if (!platinumCard) return;
    const isFlipped = platinumCard.classList.toggle('is-flipped');
    platinumCard.setAttribute('aria-pressed', isFlipped ? 'true' : 'false');
  }

  if (platinumCard) {
    platinumCard.addEventListener('click', togglePlatinumFlip);
    platinumCard.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        togglePlatinumFlip();
      }
    });

    platinumCard.addEventListener('pointermove', (event) => {
      const rect = platinumCard.getBoundingClientRect();
      const xPct = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const yPct = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      platinumCard.style.setProperty('--mx', `${xPct.toFixed(1)}%`);
      platinumCard.style.setProperty('--my', `${yPct.toFixed(1)}%`);
    });
  }

  /* ------------------------------------------------------------------------
     Exportación de Calendario (.ics)
     ------------------------------------------------------------------------ */
  function downloadBarbieCalendar(type) {
    const isCeremony = type === 'ceremony';
    const startUtc = isCeremony ? '20261212T223000Z' : '20261213T003000Z';
    const endUtc = isCeremony ? '20261213T000000Z' : '20261213T080000Z';
    const summary = isCeremony
      ? 'Boda Valentina & Rodrigo · Ceremonia Religiosa'
      : 'Boda Valentina & Rodrigo · Pink Beach Gala';
    const location = isCeremony
      ? 'Capilla de Cristal Las Palmas, Misiones del Cabo, Cabo San Lucas'
      : 'The Pink Beach Club & Poolside, Playa El Medano, Cabo San Lucas';

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ValentinaRodrigoWedding//ThePinkPalace//ES',
      'BEGIN:VEVENT',
      `UID:vr-2026-${type}@thepinkpalace`,
      `DTSTAMP:20260101T000000Z`,
      `DTSTART:${startUtc}`,
      `DTEND:${endUtc}`,
      `SUMMARY:${summary}`,
      `LOCATION:${location}`,
      'DESCRIPTION:Te esperamos en The Pink Palace · Dress code Barbiecore & Black Tie Chic.',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = isCeremony ? 'ceremonia-valentina-rodrigo.ics' : 'gala-valentina-rodrigo.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Evento descargado para tu calendario');
  }

  window.downloadBarbieCalendar = downloadBarbieCalendar;

  document.querySelectorAll('.calendar-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      downloadBarbieCalendar(btn.dataset.calendar || 'ceremony');
    });
  });

  /* ------------------------------------------------------------------------
     Galería Lightbox Accesible
     ------------------------------------------------------------------------ */
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  function openLightbox(src, caption, triggerEl) {
    if (!lightboxModal || !lightboxImg) return;
    lastFocusedBeforeLightbox = triggerEl || document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Fotografía de galería';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightboxModal.hidden = false;
    body.classList.add('is-locked');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightboxModal || lightboxModal.hidden) return;
    lightboxModal.hidden = true;
    body.classList.remove('is-locked');
    if (lastFocusedBeforeLightbox && typeof lastFocusedBeforeLightbox.focus === 'function') {
      lastFocusedBeforeLightbox.focus();
    }
  }

  document.querySelectorAll('.lightbox-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox(trigger.dataset.src, trigger.dataset.caption, trigger);
    });
  });

  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightboxModal && !lightboxModal.hidden) {
        closeLightbox();
      } else if (mobileDrawer && !mobileDrawer.hidden) {
        mobileDrawer.hidden = true;
        if (menuToggleBtn) menuToggleBtn.setAttribute('aria-expanded', 'false');
      } else if (coverOverlay && !coverOverlay.classList.contains('is-open')) {
        unlockInvitation();
      }
    }
  });

  /* ------------------------------------------------------------------------
     Pase VIP en Vivo & Confirmación Concierge RSVP
     ------------------------------------------------------------------------ */
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpNameInput = document.getElementById('rsvp-name');
  const rsvpNameError = document.getElementById('rsvp-name-error');
  const rsvpGuestsSelect = document.getElementById('rsvp-guests');
  const rsvpDrinkSelect = document.getElementById('rsvp-drink');
  const rsvpSongInput = document.getElementById('rsvp-song');
  const rsvpNotesInput = document.getElementById('rsvp-notes');
  const rsvpFeedback = document.getElementById('rsvp-feedback');

  const vipGuestName = document.getElementById('vip-guest-name');
  const vipPassCount = document.getElementById('vip-pass-count');
  const vipGuestStatus = document.getElementById('vip-guest-status');

  function syncVipPass() {
    const rawName = (rsvpNameInput?.value || '').trim();
    if (vipGuestName) {
      vipGuestName.textContent = rawName || 'Nombre del Invitado';
    }

    const selectedGuests = Number(rsvpGuestsSelect?.value || 2);
    if (vipPassCount) {
      vipPassCount.textContent = selectedGuests === 1 ? '1 Lugar' : `${selectedGuests} Lugares`;
    }

    const attendanceInput = document.querySelector('input[name="attendance"]:checked');
    const isDeclined = attendanceInput && attendanceInput.value.toLowerCase().includes('no podré');
    if (vipGuestStatus) {
      vipGuestStatus.textContent = isDeclined ? 'A distancia · Cariño' : 'Confirmado · VIP';
    }
  }

  if (rsvpNameInput) {
    rsvpNameInput.addEventListener('input', () => {
      if (rsvpNameError) rsvpNameError.textContent = '';
      syncVipPass();
    });
  }

  if (rsvpGuestsSelect) rsvpGuestsSelect.addEventListener('change', syncVipPass);
  document.querySelectorAll('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener('change', syncVipPass);
  });

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const guestName = (rsvpNameInput?.value || '').trim();
      if (!guestName) {
        if (rsvpNameError) rsvpNameError.textContent = 'Por favor escribe tu nombre completo.';
        rsvpNameInput?.focus();
        return;
      }

      const attendance = document.querySelector('input[name="attendance"]:checked')?.value || 'Confirmo mi asistencia';
      const guests = rsvpGuestsSelect?.value || '2';
      const drink = rsvpDrinkSelect?.value || 'Champán Rosado';
      const song = (rsvpSongInput?.value || '').trim() || 'Sorpresa del DJ';
      const notes = (rsvpNotesInput?.value || '').trim() || 'Sin comentarios adicionales';

      const waLines = [
        '*THE PINK PALACE · CONFIRMACIÓN VIP*',
        `Invitado: ${guestName}`,
        `Estado: ${attendance}`,
        `Lugares: ${guests}`,
        `Brindis: ${drink}`,
        `Canción sugerida: ${song}`,
        `Mensaje / Alergias: ${notes}`
      ];

      const waUrl = `https://wa.me/${RSVP_WHATSAPP}?text=${encodeURIComponent(waLines.join('\n'))}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (rsvpFeedback) {
        rsvpFeedback.textContent = `Pase registrado para ${guestName}. Abrimos WhatsApp para completar tu envío.`;
      }
      showToast('Confirmación lista en WhatsApp');
    });
  }

  syncVipPass();
})();
