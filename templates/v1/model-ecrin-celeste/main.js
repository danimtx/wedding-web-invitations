/**
 * L'Écrin Céleste · Fluid Editorial Wedding Engine
 * Zero clunky WebGL 3D. Pure Apple-fluid motion, 2D Parisian star engraving,
 * instant tactile controls, accessible lightbox, live letterpress RSVP & WhatsApp.
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================================
     1. COUTURE OPENING FOLIO (DOUBLE ARCHITECTURAL DOOR REVEAL)
     ========================================================================= */
  const cover = document.getElementById('invitation-cover');
  const btnOpen = document.getElementById('btn-open-invitation');
  const audioEl = document.getElementById('wedding-audio');
  const btnAudio = document.getElementById('btn-audio');
  const audioLabel = document.getElementById('audio-label');

  let coverOpened = false;

  function openCover(withAudio = true) {
    if (coverOpened || !cover) return;
    coverOpened = true;

    cover.classList.add('is-opening');
    document.body.classList.remove('cover-locked');

    if (withAudio) {
      startAudio();
    }

    const revealDelay = prefersReducedMotion ? 160 : 980;
    window.setTimeout(() => {
      cover.classList.add('is-hidden');
      cover.setAttribute('aria-hidden', 'true');
      triggerVisibleReveals();
    }, revealDelay);
  }

  if (btnOpen) {
    btnOpen.addEventListener('click', () => openCover(true));
  }

  /* =========================================================================
     2. AUDIO CONTROLLER
     ========================================================================= */
  let isPlaying = false;

  function syncAudioUI() {
    if (!btnAudio || !audioLabel) return;
    btnAudio.classList.toggle('is-playing', isPlaying);
    btnAudio.setAttribute('aria-pressed', String(isPlaying));
    audioLabel.textContent = isPlaying ? 'Pausar' : 'Música';
  }

  function startAudio() {
    if (!audioEl) return;
    audioEl.volume = 0.45;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          isPlaying = true;
          syncAudioUI();
        })
        .catch(() => {
          isPlaying = false;
          syncAudioUI();
        });
    }
  }

  if (btnAudio && audioEl) {
    btnAudio.addEventListener('click', () => {
      if (audioEl.paused) {
        startAudio();
      } else {
        audioEl.pause();
        isPlaying = false;
        syncAudioUI();
      }
    });
  }

  /* =========================================================================
     3. MOBILE NAVIGATION DRAWER & SCROLLSPY
     ========================================================================= */
  const btnMobileMenu = document.getElementById('btn-mobile-menu');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!btnMobileMenu || !mobileDrawer) return;
    btnMobileMenu.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
    mobileDrawer.classList.toggle('is-open', open);
  }

  if (btnMobileMenu && mobileDrawer) {
    btnMobileMenu.addEventListener('click', () => {
      const next = btnMobileMenu.getAttribute('aria-expanded') !== 'true';
      setDrawerOpen(next);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const inicioSection = document.getElementById('inicio');
  const observedSections = [
    ...(inicioSection ? [inicioSection] : []),
    ...navLinks.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean)
  ];

  if (observedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = '#' + entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );
    observedSections.forEach((sec) => spyObserver.observe(sec));
  }

  /* =========================================================================
     4. HOROLOGICAL COUNTDOWN (NOV 21, 2026 · 16:30 CST)
     ========================================================================= */
  const targetTime = new Date('2026-11-21T16:30:00-06:00').getTime();
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');

  function updateCountdown() {
    const diff = Math.max(0, targetTime - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    if (cdDays) cdDays.textContent = String(days).padStart(2, '0');
    if (cdHours) cdHours.textContent = String(hours).padStart(2, '0');
    if (cdMinutes) cdMinutes.textContent = String(minutes).padStart(2, '0');
    if (cdSeconds) cdSeconds.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* =========================================================================
     5. SCROLL REVEAL CHOREOGRAPHY
     ========================================================================= */
  const revealEls = Array.from(document.querySelectorAll('.reveal-fade, .reveal-curtain'));

  function triggerVisibleReveals() {
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-visible');
      }
    });
  }

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
    triggerVisibleReveals();
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* =========================================================================
     6. INTERACTIVE 2D PARISIAN ENGRAVED STAR CHART (HIGH-DPI CANVAS)
     ========================================================================= */
  const starCanvas = document.getElementById('celestial-chart');
  const constellationBtns = document.querySelectorAll('.constellation-btn');
  const constellationLabel = document.getElementById('constellation-active-label');
  const starCountReadout = document.getElementById('star-count-readout');

  const constellations = {
    cygnus: {
      label: 'CYGNUS · EL CISNE',
      stars: [
        [0.29, 0.25], [0.35, 0.34], [0.41, 0.43], [0.22, 0.38], [0.46, 0.28]
      ],
      links: [[0, 1], [1, 2], [3, 1], [1, 4]]
    },
    lyra: {
      label: 'LYRA · ALPHA LYRAE (VEGA)',
      stars: [
        [0.62, 0.23], [0.68, 0.30], [0.65, 0.38], [0.58, 0.36], [0.60, 0.29]
      ],
      links: [[0, 4], [4, 1], [1, 2], [2, 3], [3, 4]]
    },
    cassiopeia: {
      label: 'CASSIOPEIA · TRONO BOREAL',
      stars: [
        [0.24, 0.67], [0.31, 0.72], [0.38, 0.65], [0.44, 0.73], [0.50, 0.67]
      ],
      links: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    orion: {
      label: 'ORION · CINTURÓN DE INVIERNO',
      stars: [
        [0.64, 0.56], [0.76, 0.58], [0.68, 0.67], [0.71, 0.68], [0.74, 0.69], [0.63, 0.79], [0.77, 0.78]
      ],
      links: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]]
    }
  };

  let activeConstellation = 'all';
  const guestStars = [];

  function initStarChart() {
    if (!starCanvas) return;
    const ctx = starCanvas.getContext('2d');
    if (!ctx) return;

    let width = 500;
    let height = 500;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Deterministic subtle background field (no chaotic flickering)
    const fieldStars = [];
    for (let i = 0; i < 210; i++) {
      const angle = (i * 137.508) * (Math.PI / 180);
      const radius = Math.sqrt(i / 210) * 0.46;
      fieldStars.push({
        x: 0.5 + Math.cos(angle) * radius,
        y: 0.5 + Math.sin(angle) * radius,
        r: (i % 7 === 0) ? 1.55 : (i % 3 === 0 ? 1.05 : 0.65),
        phase: i * 0.7,
        warm: i % 5 === 0
      });
    }

    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let currentOffsetX = 0;
    let currentOffsetY = 0;

    function resizeChart() {
      const rect = starCanvas.parentElement.getBoundingClientRect();
      width = Math.max(280, rect.width);
      height = Math.max(280, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      starCanvas.width = Math.round(width * dpr);
      starCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeChart();
    window.addEventListener('resize', resizeChart);

    starCanvas.addEventListener('pointermove', (e) => {
      if (prefersReducedMotion) return;
      const rect = starCanvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetOffsetX = nx * -16;
      targetOffsetY = ny * -16;
    });

    starCanvas.addEventListener('pointerleave', () => {
      targetOffsetX = 0;
      targetOffsetY = 0;
    });

    let rafId = null;

    function drawFrame(now) {
      const t = prefersReducedMotion ? 0 : now * 0.001;
      currentOffsetX += (targetOffsetX - currentOffsetX) * 0.075;
      currentOffsetY += (targetOffsetY - currentOffsetY) * 0.075;

      ctx.clearRect(0, 0, width, height);

      // Subtle circular clipping mask inside the engraved meridian
      ctx.save();
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, width * 0.455, 0, Math.PI * 2);
      ctx.clip();

      // Background star field
      for (const s of fieldStars) {
        const twinkle = prefersReducedMotion ? 0.72 : 0.52 + 0.38 * Math.sin(t * 0.9 + s.phase);
        const px = s.x * width + currentOffsetX * 0.45;
        const py = s.y * height + currentOffsetY * 0.45;
        ctx.fillStyle = s.warm
          ? `rgba(212, 186, 138, ${twinkle.toFixed(2)})`
          : `rgba(246, 244, 239, ${(twinkle * 0.85).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Constellations
      Object.entries(constellations).forEach(([key, data]) => {
        const isHighlighted = activeConstellation === 'all' || activeConstellation === key;
        const lineAlpha = isHighlighted ? (activeConstellation === key ? 0.72 : 0.34) : 0.09;
        const starAlpha = isHighlighted ? 0.96 : 0.22;

        ctx.strokeStyle = activeConstellation === key
          ? `rgba(212, 186, 138, ${lineAlpha})`
          : `rgba(200, 212, 226, ${lineAlpha})`;
        ctx.lineWidth = activeConstellation === key ? 1.2 : 0.85;

        data.links.forEach(([a, b]) => {
          const sa = data.stars[a];
          const sb = data.stars[b];
          ctx.beginPath();
          ctx.moveTo(sa[0] * width + currentOffsetX, sa[1] * height + currentOffsetY);
          ctx.lineTo(sb[0] * width + currentOffsetX, sb[1] * height + currentOffsetY);
          ctx.stroke();
        });

        data.stars.forEach(([sx, sy], idx) => {
          const px = sx * width + currentOffsetX;
          const py = sy * height + currentOffsetY;
          ctx.fillStyle = `rgba(246, 244, 239, ${starAlpha})`;
          ctx.beginPath();
          ctx.arc(px, py, idx === 0 ? 2.6 : 1.9, 0, Math.PI * 2);
          ctx.fill();
        });

        if (isHighlighted) {
          const anchor = data.stars[0];
          ctx.font = '500 9.5px "DM Sans", sans-serif';
          ctx.fillStyle = activeConstellation === key
            ? 'rgba(212, 186, 138, 0.95)'
            : 'rgba(182, 188, 198, 0.72)';
          ctx.fillText(
            key.toUpperCase(),
            anchor[0] * width + currentOffsetX + 8,
            anchor[1] * height + currentOffsetY - 6
          );
        }
      });

      // Binary Couple Stars at Zenith (Valentina & Maximiliano)
      const vx = 0.47 * width + currentOffsetX * 1.15;
      const vy = 0.49 * height + currentOffsetY * 1.15;
      const mx = 0.53 * width + currentOffsetX * 1.15;
      const my = 0.51 * height + currentOffsetY * 1.15;

      ctx.strokeStyle = 'rgba(212, 186, 138, 0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(mx, my);
      ctx.stroke();

      [
        { x: vx, y: vy, label: 'V' },
        { x: mx, y: my, label: 'M' }
      ].forEach((pt) => {
        ctx.fillStyle = 'rgba(212, 186, 138, 0.22)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F6F4EF';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '500 9px "DM Sans", sans-serif';
        ctx.fillStyle = '#D4BA8A';
        ctx.fillText(pt.label, pt.x - 3, pt.y - 11);
      });

      // Guest RSVP Ignited Stars
      guestStars.forEach((gs) => {
        const gx = gs.x * width + currentOffsetX * 1.1;
        const gy = gs.y * height + currentOffsetY * 1.1;
        const pulse = prefersReducedMotion ? 1 : 0.85 + 0.25 * Math.sin(t * 2.2);

        ctx.fillStyle = `rgba(212, 186, 138, ${(0.28 * pulse).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(gx, gy, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#D4BA8A';
        ctx.beginPath();
        ctx.arc(gx, gy, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '500 9.5px "DM Sans", sans-serif';
        ctx.fillStyle = '#F6F4EF';
        ctx.fillText(gs.name.slice(0, 18), gx + 8, gy + 3);
      });

      ctx.restore();

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    drawFrame(0);

    constellationBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeConstellation = btn.dataset.constellation || 'all';
        constellationBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (constellationLabel) {
          constellationLabel.textContent =
            activeConstellation === 'all'
              ? 'CYGNUS · LYRA · CASSIOPEIA · ORION'
              : constellations[activeConstellation].label;
        }
        if (prefersReducedMotion) drawFrame(0);
      });
    });

    return {
      addGuestStar(name) {
        const angle = (guestStars.length * 1.9 + 0.8) % (Math.PI * 2);
        const dist = 0.16 + ((guestStars.length * 0.07) % 0.22);
        guestStars.push({
          x: 0.5 + Math.cos(angle) * dist,
          y: 0.5 + Math.sin(angle) * dist,
          name
        });
        if (starCountReadout) {
          starCountReadout.textContent = `Valentina & Maximiliano + ${guestStars.length} ${guestStars.length === 1 ? 'invitado' : 'invitados'}`;
        }
        if (prefersReducedMotion) drawFrame(0);
      }
    };
  }

  const starChartApi = initStarChart();

  /* =========================================================================
     7. BANK DETAILS DRAWER & 1-CLICK CLABE COPY
     ========================================================================= */
  const btnToggleBank = document.getElementById('btn-toggle-bank');
  const bankDrawer = document.getElementById('bank-drawer');
  const btnCopyClabe = document.getElementById('btn-copy-clabe');
  const clabeValue = document.getElementById('clabe-value');

  if (btnToggleBank && bankDrawer) {
    btnToggleBank.addEventListener('click', () => {
      const open = !bankDrawer.classList.contains('is-open');
      bankDrawer.classList.toggle('is-open', open);
      bankDrawer.setAttribute('aria-hidden', String(!open));
      btnToggleBank.setAttribute('aria-expanded', String(open));
      btnToggleBank.querySelector('span').textContent = open ? 'Ocultar datos bancarios' : 'Ver datos bancarios';
    });
  }

  if (btnCopyClabe && clabeValue) {
    btnCopyClabe.addEventListener('click', () => {
      const cleanClabe = clabeValue.textContent.replace(/\s+/g, '');
      navigator.clipboard
        .writeText(cleanClabe)
        .then(() => {
          showToast('CLABE interbancaria copiada al portapapeles');
          btnCopyClabe.textContent = 'CLABE copiada';
          window.setTimeout(() => {
            btnCopyClabe.textContent = 'Copiar CLABE interbancaria';
          }, 2600);
        })
        .catch(() => {
          showToast('CLABE: ' + cleanClabe);
        });
    });
  }

  /* =========================================================================
     8. LIVE LETTERPRESS PASS & RSVP SUBMISSION (LOCAL + WHATSAPP)
     ========================================================================= */
  const rsvpForm = document.getElementById('rsvp-form');
  const inputName = document.getElementById('rsvp-name');
  const inputNameError = document.getElementById('rsvp-name-error');
  const selectPasses = document.getElementById('rsvp-passes');
  const inputDiet = document.getElementById('rsvp-diet');
  const inputSong = document.getElementById('rsvp-song');
  const inputMessage = document.getElementById('rsvp-message');
  const radioAttendance = document.querySelectorAll('input[name="attendance"]');
  const btnSubmitRsvp = document.getElementById('btn-submit-rsvp');
  const btnWhatsappRsvp = document.getElementById('btn-whatsapp-rsvp');

  const previewName = document.getElementById('preview-name');
  const previewPasses = document.getElementById('preview-passes');
  const previewStatus = document.getElementById('preview-status');
  const previewNote = document.getElementById('preview-note');

  function syncPassPreview() {
    const nameVal = inputName ? inputName.value.trim() : '';
    const attendance = document.querySelector('input[name="attendance"]:checked')?.value || 'accepted';
    const passesVal = selectPasses ? selectPasses.value : '2';

    if (previewName) {
      previewName.textContent = nameVal || 'Distinguido invitado';
    }
    if (previewPasses) {
      previewPasses.textContent = attendance === 'declined'
        ? 'Sin asistencia'
        : `${passesVal} ${passesVal === '1' ? 'pase' : 'pases'}`;
    }
    if (previewNote) {
      previewNote.textContent = attendance === 'accepted'
        ? 'Será un honor compartir con ustedes esta noche irrepetible en San Miguel de Allende.'
        : 'Agradecemos profundamente su aviso y el cariño que nos acompaña a la distancia.';
    }
  }

  if (inputName) {
    inputName.addEventListener('input', () => {
      if (inputNameError) inputNameError.textContent = '';
      syncPassPreview();
    });
  }

  if (selectPasses) {
    selectPasses.addEventListener('change', syncPassPreview);
  }

  radioAttendance.forEach((radio) => {
    radio.addEventListener('change', syncPassPreview);
  });

  function validateGuestName() {
    const nameVal = inputName ? inputName.value.trim() : '';
    if (!nameVal) {
      if (inputNameError) {
        inputNameError.textContent = 'Por favor escribe tu nombre completo para registrar el pase.';
      }
      if (inputName) inputName.focus();
      return null;
    }
    return nameVal;
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const guestName = validateGuestName();
      if (!guestName) return;

      const attendance = document.querySelector('input[name="attendance"]:checked')?.value || 'accepted';

      if (previewStatus) {
        previewStatus.textContent = attendance === 'accepted' ? 'Confirmado' : 'Declinado';
        previewStatus.classList.toggle('pass-status-confirmed', attendance === 'accepted');
      }

      if (attendance === 'accepted' && starChartApi) {
        starChartApi.addGuestStar(guestName);
      }

      if (btnSubmitRsvp) {
        btnSubmitRsvp.disabled = true;
        btnSubmitRsvp.textContent = attendance === 'accepted' ? 'Asistencia confirmada' : 'Respuesta registrada';
      }

      showToast(
        attendance === 'accepted'
          ? `Gracias, ${guestName}. Tu estrella ya brilla en la carta celeste.`
          : `Gracias por avisarnos, ${guestName}.`
      );
    });
  }

  if (btnWhatsappRsvp) {
    btnWhatsappRsvp.addEventListener('click', () => {
      const guestName = validateGuestName();
      if (!guestName) return;

      const attendance = document.querySelector('input[name="attendance"]:checked')?.value || 'accepted';
      const passes = selectPasses ? selectPasses.value : '2';
      const diet = inputDiet ? inputDiet.value.trim() : '';
      const song = inputSong ? inputSong.value.trim() : '';
      const msg = inputMessage ? inputMessage.value.trim() : '';

      const lines = [
        'Hola Valentina y Maximiliano,',
        `Soy ${guestName}.`,
        attendance === 'accepted'
          ? `Confirmo con alegría mi asistencia a su boda (${passes} ${passes === '1' ? 'lugar' : 'lugares'}).`
          : 'Lamentablemente no podré acompañarlos en esta ocasión, les envío mis mejores deseos.'
      ];
      if (diet) lines.push(`Restricción alimentaria: ${diet}`);
      if (song) lines.push(`Canción sugerida: ${song}`);
      if (msg) lines.push(`Mensaje: ${msg}`);

      const url = `https://wa.me/524151002026?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  /* =========================================================================
     9. FLUID GALLERY LIGHTBOX (MOUSE + KEYBOARD NAVIGATION)
     ========================================================================= */
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let activeGalleryIdx = 0;

  function renderLightboxItem(index) {
    const total = galleryCards.length;
    if (!total || !lbImg || !lbCaption) return;
    activeGalleryIdx = (index + total) % total;
    const card = galleryCards[activeGalleryIdx];
    lbImg.src = card.dataset.src || '';
    lbImg.alt = card.querySelector('img')?.alt || '';
    lbCaption.textContent = card.dataset.caption || '';
  }

  function openLightbox(index) {
    if (!lightbox) return;
    renderLightboxItem(index);
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  galleryCards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => renderLightboxItem(activeGalleryIdx - 1));
  if (lbNext) lbNext.addEventListener('click', () => renderLightboxItem(activeGalleryIdx + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightboxItem(activeGalleryIdx - 1);
    if (e.key === 'ArrowRight') renderLightboxItem(activeGalleryIdx + 1);
  });

  /* =========================================================================
     10. CALENDAR (.ICS) DOWNLOAD
     ========================================================================= */
  document.querySelectorAll('[data-calendar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-calendar');
      const isCeremony = type === 'ceremony';

      const title = isCeremony
        ? 'Boda Valentina & Maximiliano · Ceremonia Religiosa'
        : 'Boda Valentina & Maximiliano · Recepción y Banquete';
      const description = isCeremony
        ? 'Ceremonia nupcial de Valentina de la Garza y Maximiliano Silva.'
        : 'Cóctel al crepúsculo y banquete de gala bajo las estrellas.';
      const location = isCeremony
        ? 'Parroquia de San Miguel Arcángel, Plaza Principal S/N, San Miguel de Allende'
        : 'Rancho Las Sabinas, Camino a la Cieneguita Km 4.2, San Miguel de Allende';
      const dtStart = isCeremony ? '20261121T223000Z' : '20261122T003000Z';
      const dtEnd = isCeremony ? '20261121T233000Z' : '20261122T083000Z';

      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//L Ecrin Celeste//Valentina y Maximiliano//ES',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        `SUMMARY:${title}`,
        `DESCRIPTION:${description}`,
        `LOCATION:${location}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `boda-valentina-maximiliano-${type}.ics`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);

      showToast('Evento guardado para tu calendario');
    });
  });

  /* =========================================================================
     11. TOAST UTILITY
     ========================================================================= */
  const toastStack = document.getElementById('toast-stack');

  function showToast(message) {
    if (!toastStack) return;
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = message;
    toastStack.appendChild(item);

    window.requestAnimationFrame(() => {
      item.classList.add('is-visible');
    });

    window.setTimeout(() => {
      item.classList.remove('is-visible');
      window.setTimeout(() => item.remove(), 350);
    }, 3600);
  }
});
