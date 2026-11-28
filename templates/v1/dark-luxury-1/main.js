/* ==========================================================================
   DARK LUXURY 1 — MOTOR INTERACTIVO Y COREOGRAFÍA 3D
   ========================================================================== */

(() => {
  'use strict';

  const WEDDING_DATE = new Date('2027-11-15T17:00:00-04:00').getTime();
  const ACCOUNT_NUMBER = '100000012345';
  const WHATSAPP_NUMBER = '59170000000';
  const DIAL_CIRCUMFERENCE = 2 * Math.PI * 46;
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const STORY_CHAPTERS = [
    {
      counter: '01 / 03 · El Comienzo',
      title: 'El instante que detuvo la noche',
      body: 'Entre conversaciones largas y el reflejo de las velas, descubrimos que el tiempo corre distinto cuando se encuentra a la persona correcta.',
      photo: 'assets/photos/story-1.jpg',
      alt: 'Isabella y Mateo disfrutando de una cena romántica a la luz de las velas'
    },
    {
      counter: '02 / 03 · La Promesa',
      title: 'Un sí bajo luces cálidas',
      body: 'Bajo un jardín de guirnaldas doradas, una pregunta sincera selló todos los sueños que ya veníamos construyendo juntos.',
      photo: 'assets/photos/story-2.jpg',
      alt: 'Propuesta de matrimonio de rodillas en jardín nocturno iluminado'
    },
    {
      counter: '03 / 03 · La Paz',
      title: 'Caminando hacia el altar',
      body: 'Hoy celebramos este capítulo en nuestra ciudad junto a quienes han iluminado nuestra historia desde el primer día.',
      photo: 'assets/photos/story-3.jpg',
      alt: 'Pareja tomada de la mano frente al horizonte nocturno iluminado'
    }
  ];

  const body = document.body;
  const toastLive = document.getElementById('copy-toast');
  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Utilidades Compartidas: Toast & Portapapeles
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

  async function copyText(value, feedback) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const helper = document.createElement('textarea');
        helper.value = value;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast(feedback || `Copiado: ${value}`);
    } catch {
      showToast(`Copia manual: ${value}`);
    }
  }

  /* ------------------------------------------------------------------------
     1. Audio & Dynamic Island
     ------------------------------------------------------------------------ */
  const audio = document.getElementById('wedding-audio');
  const playBtn = document.getElementById('di-play-btn');
  const iconPlay = document.getElementById('di-icon-play');
  const iconPause = document.getElementById('di-icon-pause');
  const equalizer = document.getElementById('di-equalizer');
  const menuBtn = document.getElementById('di-menu-btn');
  const dropdown = document.getElementById('di-dropdown');

  function setAudioUi(isPlaying) {
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
      playBtn.setAttribute('aria-label', isPlaying ? 'Pausar música ambiental' : 'Reproducir música ambiental');
    }
    if (iconPlay) iconPlay.hidden = isPlaying;
    if (iconPause) iconPause.hidden = !isPlaying;
    if (equalizer) equalizer.classList.toggle('is-playing', isPlaying);
  }

  function fadeInAudio() {
    if (!audio) return;
    audio.volume = 0;
    const playAttempt = audio.play();
    if (!playAttempt || typeof playAttempt.then !== 'function') return;

    playAttempt
      .then(() => {
        setAudioUi(true);
        const targetVolume = 0.55;
        const startTime = performance.now();
        const duration = 1400;

        function ramp(now) {
          if (audio.paused) return;
          const elapsed = Math.max(0, Math.min(1, (now - startTime) / duration));
          audio.volume = Math.max(0, Math.min(1, targetVolume * elapsed));
          if (elapsed < 1) window.requestAnimationFrame(ramp);
        }
        window.requestAnimationFrame(ramp);
      })
      .catch(() => setAudioUi(false));
  }

  if (playBtn && audio) {
    playBtn.addEventListener('click', () => {
      if (audio.paused) {
        fadeInAudio();
      } else {
        audio.pause();
        setAudioUi(false);
      }
    });
  }

  function closeMobileDropdown() {
    if (!dropdown || !menuBtn || dropdown.hidden) return;
    dropdown.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  if (menuBtn && dropdown) {
    menuBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = dropdown.hidden;
      dropdown.hidden = !willOpen;
      menuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    dropdown.querySelectorAll('a').forEach((anchor) => {
      anchor.addEventListener('click', closeMobileDropdown);
    });

    document.addEventListener('click', (event) => {
      if (!dropdown.hidden && !dropdown.contains(event.target) && event.target !== menuBtn) {
        closeMobileDropdown();
      }
    });
  }

  // Scroll-spy para enlaces del Dynamic Island
  const diLinks = Array.from(document.querySelectorAll('.di-link'));
  const trackedSections = diLinks
    .map((link) => {
      const id = link.getAttribute('href')?.replace('#', '');
      return id ? { link, section: document.getElementById(id) } : null;
    })
    .filter((entry) => entry && entry.section);

  if (trackedSections.length > 0 && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          diLinks.forEach((l) => l.classList.remove('is-active'));
          const hit = trackedSections.find((item) => item.section === entry.target);
          if (hit) hit.link.classList.add('is-active');
        });
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );
    trackedSections.forEach((item) => navObserver.observe(item.section));
  }

  /* ------------------------------------------------------------------------
     2. Portada Ceremonial 3D Gatefold (Apertura Coreografiada)
     ------------------------------------------------------------------------ */
  const coverOverlay = document.getElementById('cover-overlay');
  const sealBtn = document.getElementById('ceremony-seal');
  const enterBtn = document.getElementById('enter-btn');
  let gatefoldTriggered = false;

  if (sealBtn) {
    sealBtn.addEventListener('pointermove', (event) => {
      const rect = sealBtn.getBoundingClientRect();
      const xPct = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const yPct = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      sealBtn.style.setProperty('--sx', `${xPct.toFixed(1)}%`);
      sealBtn.style.setProperty('--sy', `${yPct.toFixed(1)}%`);
    });
  }

  function finishGatefoldExit() {
    if (!coverOverlay) return;
    coverOverlay.classList.add('is-exiting');
    coverOverlay.setAttribute('aria-hidden', 'true');
    body.classList.remove('is-locked');

    window.setTimeout(() => {
      coverOverlay.hidden = true;
      const mainContent = document.getElementById('main-content');
      if (mainContent) {
        mainContent.setAttribute('tabindex', '-1');
        mainContent.focus({ preventScroll: true });
      }
    }, 560);
  }

  function openGatefoldCeremony(immediate = false) {
    if (!coverOverlay || gatefoldTriggered) return;
    gatefoldTriggered = true;

    fadeInAudio();

    if (immediate || REDUCED_MOTION) {
      coverOverlay.classList.add('is-unsealing', 'is-opening');
      finishGatefoldExit();
      return;
    }

    // Acto 1: Se rompe el sello y la banda de seda se separa
    coverOverlay.classList.add('is-unsealing');

    // Acto 2: Puertas batientes 3D se abren mostrando el folio interior
    window.setTimeout(() => {
      coverOverlay.classList.add('is-opening');
    }, 200);

    // Acto 3: Disolvencia hacia el Hero después de apreciar el folio
    window.setTimeout(finishGatefoldExit, 1450);
  }

  if (coverOverlay) {
    if (sealBtn) sealBtn.addEventListener('click', () => openGatefoldCeremony(false));
    if (enterBtn) enterBtn.addEventListener('click', () => openGatefoldCeremony(false));
  }

  /* ------------------------------------------------------------------------
     3. Cuenta Regresiva Horológica SVG
     ------------------------------------------------------------------------ */
  const elDays = document.getElementById('cd-days');
  const elHours = document.getElementById('cd-hours');
  const elMinutes = document.getElementById('cd-minutes');
  const elSeconds = document.getElementById('cd-seconds');

  const ringDays = document.getElementById('ring-days');
  const ringHours = document.getElementById('ring-hours');
  const ringMinutes = document.getElementById('ring-minutes');
  const ringSeconds = document.getElementById('ring-seconds');

  function applyRingRatio(circleEl, ratio) {
    if (!circleEl) return;
    const bounded = Math.max(0, Math.min(1, ratio));
    circleEl.style.strokeDasharray = `${DIAL_CIRCUMFERENCE}`;
    circleEl.style.strokeDashoffset = `${DIAL_CIRCUMFERENCE * (1 - bounded)}`;
  }

  function tickCountdown() {
    const diff = Math.max(0, WEDDING_DATE - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    if (elDays) elDays.textContent = String(d).padStart(2, '0');
    if (elHours) elHours.textContent = String(h).padStart(2, '0');
    if (elMinutes) elMinutes.textContent = String(m).padStart(2, '0');
    if (elSeconds) elSeconds.textContent = String(s).padStart(2, '0');

    applyRingRatio(ringDays, (d % 365) / 365 || (d > 0 ? 1 : 0));
    applyRingRatio(ringHours, h / 24);
    applyRingRatio(ringMinutes, m / 60);
    applyRingRatio(ringSeconds, s / 60);
  }

  tickCountdown();
  window.setInterval(tickCountdown, 1000);

  /* ------------------------------------------------------------------------
     4. Lookbook de Historia (3 Capítulos)
     ------------------------------------------------------------------------ */
  const storyTabs = Array.from(document.querySelectorAll('.story-tab'));
  const storyCounter = document.getElementById('story-counter');
  const storyTitle = document.getElementById('story-active-title');
  const storyBody = document.getElementById('story-active-body');
  const storyPhoto = document.getElementById('story-active-photo');

  storyTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.chapter);
      const item = STORY_CHAPTERS[idx];
      if (!item) return;

      storyTabs.forEach((btn) => {
        const current = btn === tab;
        btn.classList.toggle('is-active', current);
        btn.setAttribute('aria-selected', current ? 'true' : 'false');
      });

      if (storyCounter) storyCounter.textContent = item.counter;
      if (storyTitle) storyTitle.textContent = item.title;
      if (storyBody) storyBody.textContent = item.body;

      if (storyPhoto) {
        storyPhoto.style.opacity = '0.28';
        window.setTimeout(() => {
          storyPhoto.src = item.photo;
          storyPhoto.alt = item.alt;
          storyPhoto.style.opacity = '1';
        }, 140);
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Apariciones por Scroll & Riel Cronográfico de Itinerario
     ------------------------------------------------------------------------ */
  const revealNodes = document.querySelectorAll('.reveal-item');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );
    revealNodes.forEach((el) => revealObs.observe(el));
  } else {
    revealNodes.forEach((el) => el.classList.add('is-revealed'));
  }

  const timelineTrack = document.getElementById('timeline-track');
  const timelineFill = document.getElementById('timeline-rail-fill');
  let railRaf = false;

  function updateTimelineRail() {
    railRaf = false;
    if (!timelineTrack || !timelineFill) return;
    const rect = timelineTrack.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const ratio = (vh * 0.72 - rect.top) / Math.max(1, rect.height);
    const bounded = Math.max(0.14, Math.min(1, ratio));
    timelineFill.style.setProperty('--rail-progress', bounded.toFixed(3));
  }

  if (timelineTrack && timelineFill) {
    window.addEventListener(
      'scroll',
      () => {
        if (railRaf) return;
        railRaf = true;
        window.requestAnimationFrame(updateTimelineRail);
      },
      { passive: true }
    );
    updateTimelineRail();
  }

  /* ------------------------------------------------------------------------
     6. Código de Vestimenta: Swatches Interactivos
     ------------------------------------------------------------------------ */
  const swatches = Array.from(document.querySelectorAll('.swatch-chip'));
  const swatchDot = document.getElementById('swatch-dot');
  const swatchName = document.getElementById('swatch-active-name');
  const swatchGuide = document.getElementById('swatch-active-guide');

  swatches.forEach((chip) => {
    chip.addEventListener('click', () => {
      swatches.forEach((item) => {
        const active = item === chip;
        item.classList.toggle('is-selected', active);
        item.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      const color = chip.style.getPropertyValue('--swatch-color');
      if (swatchDot && color) swatchDot.style.setProperty('--swatch-color', color);
      if (swatchName) swatchName.textContent = chip.dataset.swatchName || '';
      if (swatchGuide) swatchGuide.textContent = chip.dataset.swatchGuide || '';
    });
  });

  /* ------------------------------------------------------------------------
     7. Tarjeta Bóveda BNB 3D, Copiado de Cuenta & Hashtag
     ------------------------------------------------------------------------ */
  const bnbCard = document.getElementById('bnb-card');
  const copyAccountBtn = document.getElementById('copy-account-btn');
  const copyHashtagBtn = document.getElementById('copy-hashtag-btn');

  function toggleVaultCard() {
    if (!bnbCard) return;
    const flipped = bnbCard.classList.toggle('is-flipped');
    bnbCard.setAttribute('aria-pressed', flipped ? 'true' : 'false');
  }

  if (bnbCard) {
    bnbCard.addEventListener('click', toggleVaultCard);
    bnbCard.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleVaultCard();
      }
    });

    bnbCard.addEventListener('pointermove', (event) => {
      const rect = bnbCard.getBoundingClientRect();
      const xPct = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const yPct = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      bnbCard.style.setProperty('--mx', `${xPct.toFixed(1)}%`);
      bnbCard.style.setProperty('--my', `${yPct.toFixed(1)}%`);
    });
  }

  if (copyAccountBtn) {
    copyAccountBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const acct = copyAccountBtn.dataset.account || ACCOUNT_NUMBER;
      copyText(acct, 'Número de cuenta copiado');
    });
  }

  if (copyHashtagBtn) {
    copyHashtagBtn.addEventListener('click', () => {
      const tag = copyHashtagBtn.dataset.copy || '#BodaIsaYMateo';
      copyText(tag, `Copiado: ${tag}`);
    });
  }

  /* ------------------------------------------------------------------------
     8. Exportación de Calendario (.ics)
     ------------------------------------------------------------------------ */
  function downloadCeremonyCalendar(type) {
    const isCeremony = type === 'ceremony';
    const startUtc = isCeremony ? '20271115T210000Z' : '20271115T233000Z';
    const endUtc = isCeremony ? '20271115T223000Z' : '20271116T070000Z';
    const summary = isCeremony
      ? 'Boda Isabella & Mateo · Ceremonia Religiosa'
      : 'Boda Isabella & Mateo · Recepción & Gala';
    const location = isCeremony
      ? 'Basílica de San Francisco, Plaza Mayor, La Paz, Bolivia'
      : 'Hotel Casa Grande, Calacoto, La Paz, Bolivia';

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//IsabellaMateoWedding//NocturneVelvet//ES',
      'BEGIN:VEVENT',
      `UID:im-2027-${type}@bodaisaymateo`,
      'DTSTAMP:20261120T000000Z',
      `DTSTART:${startUtc}`,
      `DTEND:${endUtc}`,
      `SUMMARY:${summary}`,
      `LOCATION:${location}`,
      'DESCRIPTION:Etiqueta Rigurosa / Black Tie · Evento solo para adultos.',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isCeremony ? 'ceremonia-isabella-mateo.ics' : 'gala-isabella-mateo.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Evento agregado a tu descarga de calendario');
  }

  document.querySelectorAll('.calendar-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      downloadCeremonyCalendar(btn.dataset.calendar || 'ceremony');
    });
  });

  /* ------------------------------------------------------------------------
     9. Galería Lightbox Accesible
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCap = document.getElementById('lightbox-caption');
  let prevFocus = null;

  function openLightbox(src, caption, trigger) {
    if (!lightbox || !lightboxImg) return;
    prevFocus = trigger || document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Fotografía nupcial';
    if (lightboxCap) lightboxCap.textContent = caption || '';
    lightbox.hidden = false;
    body.classList.add('is-locked');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    body.classList.remove('is-locked');
    if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
  }

  document.querySelectorAll('.lightbox-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(btn.dataset.src, btn.dataset.caption, btn);
    });
  });

  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (dropdown && !dropdown.hidden) {
        closeMobileDropdown();
      } else if (coverOverlay && !coverOverlay.hidden && !gatefoldTriggered) {
        openGatefoldCeremony(true);
      }
    }
  });

  /* ------------------------------------------------------------------------
     10. Pase de Honor en Vivo & Formulario RSVP WhatsApp
     ------------------------------------------------------------------------ */
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpName = document.getElementById('rsvp-name');
  const rsvpNameError = document.getElementById('rsvp-name-error');
  const rsvpStatus = document.getElementById('rsvp-status');
  const rsvpPases = document.getElementById('rsvp-pases');
  const rsvpComments = document.getElementById('rsvp-comments');
  const rsvpFeedback = document.getElementById('rsvp-feedback');

  const passGuestName = document.getElementById('pass-guest-name');
  const passCount = document.getElementById('pass-count');
  const passStatus = document.getElementById('pass-status');

  function syncHonorPass() {
    const cleanName = (rsvpName?.value || '').trim();
    if (passGuestName) passGuestName.textContent = cleanName || 'Tu Nombre Completo';

    const countVal = Number(rsvpPases?.value || 2);
    if (passCount) passCount.textContent = countVal === 1 ? '1 Persona' : `${countVal} Personas`;

    if (passStatus && rsvpStatus) {
      passStatus.textContent = rsvpStatus.value === 'no' ? 'Saludo a Distancia' : 'Asistencia Confirmada';
    }
  }

  if (rsvpName) {
    rsvpName.addEventListener('input', () => {
      if (rsvpNameError) rsvpNameError.textContent = '';
      syncHonorPass();
    });
  }
  if (rsvpStatus) rsvpStatus.addEventListener('change', syncHonorPass);
  if (rsvpPases) rsvpPases.addEventListener('change', syncHonorPass);

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const guestName = (rsvpName?.value || '').trim();
      if (!guestName) {
        if (rsvpNameError) rsvpNameError.textContent = 'Por favor escribe tu nombre y apellido.';
        rsvpName?.focus();
        return;
      }

      const statusText = rsvpStatus?.value === 'no'
        ? 'Lamentablemente no podré asistir.'
        : '¡Sí, confirmo con alegría mi asistencia!';
      const pasesVal = rsvpPases?.value || '2';
      const comments = (rsvpComments?.value || '').trim();

      let msg = `Hola Isabella & Mateo, soy *${guestName}*.\n\n${statusText}\nPersonas: ${pasesVal}`;
      if (comments) msg += `\nMensaje: ${comments}`;

      const waUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (rsvpFeedback) {
        rsvpFeedback.textContent = `Pase registrado para ${guestName}. Abrimos WhatsApp para enviar tu confirmación.`;
      }
      showToast('Confirmación lista en WhatsApp');
    });
  }

  syncHonorPass();

  /* ------------------------------------------------------------------------
     11. Partículas Ambientales Cálidas (Eficientes y Respetuosas)
     ------------------------------------------------------------------------ */
  function initAmbientCanvas() {
    if (REDUCED_MOTION) return;
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    const sprite = document.createElement('canvas');
    sprite.width = 36;
    sprite.height = 36;
    const sCtx = sprite.getContext('2d');
    const grad = sCtx.createRadialGradient(18, 18, 0, 18, 18, 18);
    grad.addColorStop(0, 'rgba(223, 192, 120, 0.72)');
    grad.addColorStop(0.4, 'rgba(200, 162, 82, 0.24)');
    grad.addColorStop(1, 'rgba(200, 162, 82, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 36, 36);

    const count = w < 768 ? 16 : 30;
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      baseX: Math.random() * w,
      size: Math.random() * 5 + 3,
      speedY: Math.random() * 0.35 + 0.16,
      angle: Math.random() * Math.PI * 2,
      angleSpeed: Math.random() * 0.014 + 0.005,
      alpha: Math.random() * 0.36 + 0.14
    }));

    function frame() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < count; i += 1) {
          const p = motes[i];
          p.angle += p.angleSpeed;
          p.y -= p.speedY;
          p.x = p.baseX + Math.sin(p.angle) * 14;

          if (p.y < -24) {
            p.y = h + 24;
            p.baseX = Math.random() * w;
          }

          ctx.globalAlpha = p.alpha;
          ctx.drawImage(sprite, p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
        }
      }
      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  initAmbientCanvas();
})();
