/**
 * L'Édition Nupciale · Interactive Engine
 * Archival Monochrome Editorial Broadsheet
 * Features: Three.js 3D Silk Ribbon with Pointer Drag + Untie, Audio Visualizer,
 * Tabular Countdown, 3D Flip Gift Card, Live Calligraphy RSVP + WhatsApp,
 * Keyboard-Accessible Gallery Lightbox, and ScrollSpy Chapter Dock.
 *
 * Strict Constraint: Zero em-dashes used anywhere in this file.
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. THREE.JS 3D SILK RIBBON UNTIE (CLICK + POINTER DRAG PHYSICS)
  // =========================================================================
  const canvasRibbon = document.getElementById('canvas-ribbon-3d');
  const coverContainer = document.getElementById('magazine-cover-container');
  const gateLeft = document.getElementById('gate-left');
  const gateRight = document.getElementById('gate-right');
  const btnUntie = document.getElementById('btn-untie-ribbon');
  const medallion = document.getElementById('ribbon-medallion');
  const audioElement = document.getElementById('wedding-audio');
  const audioToggleBtn = document.getElementById('btn-toggle-audio');
  const audioIconPlay = document.getElementById('audio-icon-play');
  const audioIconPause = document.getElementById('audio-icon-pause');
  const audioWaveform = document.getElementById('audio-waveform');

  let ribbonScene, ribbonCamera, ribbonRenderer;
  let ribbonLeftMesh, ribbonRightMesh;
  let ribbonAnimFrame = null;
  let isUntying = false;
  let untieProgress = 0;
  let isCoverOpened = false;
  let dragOffsetPx = 0;
  let isDraggingRibbon = false;
  let dragStartX = 0;

  function initThreeRibbon() {
    if (!canvasRibbon || typeof THREE === 'undefined') return;

    const parent = canvasRibbon.parentElement;
    const width = parent.clientWidth || window.innerWidth;
    const height = parent.clientHeight || window.innerHeight;

    ribbonScene = new THREE.Scene();
    ribbonCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    ribbonCamera.position.z = 50;

    ribbonRenderer = new THREE.WebGLRenderer({
      canvas: canvasRibbon,
      alpha: true,
      antialias: true
    });
    ribbonRenderer.setSize(width, height);
    ribbonRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // Archival Silver-Charcoal Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xF4F4EF, 1.15);
    ribbonScene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xFFFFFF, 1.65);
    keyLight.position.set(18, 28, 42);
    ribbonScene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x70726B, 1.1);
    rimLight.position.set(-22, -16, 20);
    ribbonScene.add(rimLight);

    // Liquid Obsidian-Pewter Silk Material
    const silkMaterialLeft = new THREE.MeshStandardMaterial({
      color: 0x222320,
      roughness: 0.28,
      metalness: 0.42,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96
    });
    const silkMaterialRight = silkMaterialLeft.clone();

    const ribbonGeomLeft = new THREE.PlaneGeometry(36, 4.2, 32, 4);
    ribbonLeftMesh = new THREE.Mesh(ribbonGeomLeft, silkMaterialLeft);
    ribbonLeftMesh.position.set(-18, 0, 0);
    ribbonScene.add(ribbonLeftMesh);

    const ribbonGeomRight = new THREE.PlaneGeometry(36, 4.2, 32, 4);
    ribbonRightMesh = new THREE.Mesh(ribbonGeomRight, silkMaterialRight);
    ribbonRightMesh.position.set(18, 0, 0);
    ribbonScene.add(ribbonRightMesh);

    const clock = new THREE.Clock();

    function renderRibbon() {
      if (isCoverOpened && untieProgress >= 1) {
        ribbonAnimFrame = null;
        return;
      }
      ribbonAnimFrame = requestAnimationFrame(renderRibbon);
      const elapsedTime = clock.getElapsedTime();

      if (!isUntying) {
        const pullWorld = Math.min(Math.abs(dragOffsetPx) * 0.045, 7);
        ribbonLeftMesh.position.x = -18 - pullWorld;
        ribbonRightMesh.position.x = 18 + pullWorld;

        if (!prefersReducedMotion) {
          const posLeft = ribbonGeomLeft.attributes.position;
          for (let i = 0; i < posLeft.count; i++) {
            const x = posLeft.getX(i);
            posLeft.setZ(i, Math.sin(x * 0.14 + elapsedTime * 1.7) * 0.7);
          }
          posLeft.needsUpdate = true;

          const posRight = ribbonGeomRight.attributes.position;
          for (let i = 0; i < posRight.count; i++) {
            const x = posRight.getX(i);
            posRight.setZ(i, Math.sin(x * 0.14 + elapsedTime * 1.7) * 0.7);
          }
          posRight.needsUpdate = true;
        }
      } else if (untieProgress < 1) {
        untieProgress = Math.min(1, untieProgress + 0.032);
        const ease = 1 - Math.pow(1 - untieProgress, 3);

        ribbonLeftMesh.position.x = -18 - ease * 44;
        ribbonLeftMesh.position.y = -ease * 3.5;
        ribbonLeftMesh.rotation.z = -ease * 0.45;

        ribbonRightMesh.position.x = 18 + ease * 44;
        ribbonRightMesh.position.y = -ease * 3.5;
        ribbonRightMesh.rotation.z = ease * 0.45;

        const alpha = Math.max(0, 1 - untieProgress * 1.15);
        silkMaterialLeft.opacity = alpha;
        silkMaterialRight.opacity = alpha;
      }

      ribbonRenderer.render(ribbonScene, ribbonCamera);
    }

    renderRibbon();

    // Pointer Drag Support on Ribbon Canvas (Apple Direct Manipulation Feel)
    canvasRibbon.addEventListener('pointerdown', (e) => {
      if (isCoverOpened) return;
      isDraggingRibbon = true;
      dragStartX = e.clientX;
      dragOffsetPx = 0;
      canvasRibbon.setPointerCapture(e.pointerId);
    });

    canvasRibbon.addEventListener('pointermove', (e) => {
      if (!isDraggingRibbon || isCoverOpened) return;
      dragOffsetPx = e.clientX - dragStartX;
      if (Math.abs(dragOffsetPx) > 70) {
        isDraggingRibbon = false;
        untieAndOpenMagazine();
      }
    });

    canvasRibbon.addEventListener('pointerup', () => {
      if (!isDraggingRibbon) return;
      isDraggingRibbon = false;
      if (Math.abs(dragOffsetPx) < 12) {
        untieAndOpenMagazine();
      } else {
        dragOffsetPx = 0;
      }
    });

    window.addEventListener('resize', () => {
      if (isCoverOpened || !ribbonRenderer) return;
      const newW = parent.clientWidth || window.innerWidth;
      const newH = parent.clientHeight || window.innerHeight;
      ribbonCamera.aspect = newW / newH;
      ribbonCamera.updateProjectionMatrix();
      ribbonRenderer.setSize(newW, newH);
    });
  }

  function untieAndOpenMagazine() {
    if (isCoverOpened) return;
    isCoverOpened = true;
    isUntying = true;

    if (!prefersReducedMotion && typeof confetti === 'function') {
      confetti({
        particleCount: 55,
        spread: 72,
        origin: { y: 0.5 },
        colors: ['#ECECE6', '#C2C3BE', '#42433E', '#141413']
      });
    }

    if (medallion) {
      medallion.style.transition = 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1), opacity 380ms ease';
      medallion.style.transform = 'translate(-50%, -50%) scale(1.25)';
      medallion.style.opacity = '0';
    }

    const delayMs = prefersReducedMotion ? 50 : 380;
    setTimeout(() => {
      if (gateLeft) gateLeft.style.transform = 'translateX(-100%)';
      if (gateRight) gateRight.style.transform = 'translateX(100%)';
      if (coverContainer) {
        coverContainer.classList.add('is-opened');
        setTimeout(() => {
          coverContainer.style.display = 'none';
          if (ribbonAnimFrame) cancelAnimationFrame(ribbonAnimFrame);
        }, 900);
      }
      startAudioPlayback();
    }, delayMs);
  }

  if (btnUntie) btnUntie.addEventListener('click', untieAndOpenMagazine);
  if (medallion) medallion.addEventListener('click', untieAndOpenMagazine);

  initThreeRibbon();


  // =========================================================================
  // 2. AUDIO CONTROLLER & LIVE WAVEFORM VISUALIZER
  // =========================================================================
  let isAudioPlaying = false;

  function startAudioPlayback() {
    if (!audioElement) return;
    audioElement.play().then(() => {
      isAudioPlaying = true;
      updateAudioUI();
    }).catch(() => {
      isAudioPlaying = false;
      updateAudioUI();
    });
  }

  function toggleAudio() {
    if (!audioElement) return;
    if (audioElement.paused) {
      audioElement.play().then(() => {
        isAudioPlaying = true;
        updateAudioUI();
      }).catch(() => {
        showToast('Toca de nuevo para activar la música');
      });
    } else {
      audioElement.pause();
      isAudioPlaying = false;
      updateAudioUI();
    }
  }

  function updateAudioUI() {
    if (!audioIconPlay || !audioIconPause || !audioWaveform) return;
    if (isAudioPlaying) {
      audioIconPlay.classList.add('hidden');
      audioIconPause.classList.remove('hidden');
      audioWaveform.parentElement.classList.add('is-playing');
    } else {
      audioIconPlay.classList.remove('hidden');
      audioIconPause.classList.add('hidden');
      audioWaveform.parentElement.classList.remove('is-playing');
    }
  }

  if (audioToggleBtn) audioToggleBtn.addEventListener('click', toggleAudio);
  if (audioWaveform) audioWaveform.addEventListener('click', toggleAudio);


  // =========================================================================
  // 3. TABULAR EDITORIAL COUNTDOWN (MAY 15, 2027 · 16:30 CST)
  // =========================================================================
  const targetWeddingDate = new Date('2027-05-15T16:30:00-06:00').getTime();
  const elDays = document.getElementById('countdown-days');
  const elHours = document.getElementById('countdown-hours');
  const elMinutes = document.getElementById('countdown-minutes');
  const elSeconds = document.getElementById('countdown-seconds');

  function updateCountdown() {
    const now = Date.now();
    const distance = targetWeddingDate - now;

    if (distance <= 0) {
      if (elDays) elDays.textContent = '00';
      if (elHours) elHours.textContent = '00';
      if (elMinutes) elMinutes.textContent = '00';
      if (elSeconds) elSeconds.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (elDays) elDays.textContent = String(days).padStart(2, '0');
    if (elHours) elHours.textContent = String(hours).padStart(2, '0');
    if (elMinutes) elMinutes.textContent = String(minutes).padStart(2, '0');
    if (elSeconds) elSeconds.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);


  // =========================================================================
  // 4. INTERACTIVE 3D FLIP CARD & 1-CLICK COPY UTILITIES
  // =========================================================================
  const cardFlipper = document.getElementById('card-3d-flipper');
  const btnCopyClabe = document.getElementById('btn-copy-clabe');
  const clabeElement = document.getElementById('clabe-number');

  if (cardFlipper) {
    cardFlipper.addEventListener('click', (e) => {
      if (e.target.closest('#btn-copy-clabe')) return;
      cardFlipper.classList.toggle('is-flipped');
    });

    cardFlipper.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        cardFlipper.classList.toggle('is-flipped');
      }
    });
  }

  if (btnCopyClabe && clabeElement) {
    btnCopyClabe.addEventListener('click', (e) => {
      e.stopPropagation();
      const clabeText = clabeElement.textContent.replace(/\s+/g, '');
      copyText(clabeText, 'CLABE copiada al portapapeles', () => {
        const labelSpan = btnCopyClabe.querySelector('span');
        if (!labelSpan) return;
        const original = labelSpan.textContent;
        labelSpan.textContent = 'CLABE Copiada';
        setTimeout(() => {
          labelSpan.textContent = original;
        }, 2600);
      });
    });
  }

  // Hotel Discount Code Copy Buttons
  document.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-copy-code');
      if (code) copyText(code, 'Código ' + code + ' copiado');
    });
  });

  function copyText(text, successMsg, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(successMsg);
        if (onDone) onDone();
      }).catch(() => {
        showToast('Copia manual: ' + text);
      });
    } else {
      showToast('Copia manual: ' + text);
    }
  }


  // =========================================================================
  // 5. LIVE CALLIGRAPHY RSVP PASS, INLINE VALIDATION & WHATSAPP
  // =========================================================================
  const inputRsvpName = document.getElementById('rsvp-name');
  const nameError = document.getElementById('rsvp-name-error');
  const calligraphyName = document.getElementById('calligraphy-guest-name');
  const calligraphyPassCount = document.getElementById('calligraphy-pass-count');
  const calligraphyStatus = document.getElementById('calligraphy-guest-status');
  const calligraphyBadge = document.getElementById('calligraphy-status-badge');
  const selectPasses = document.getElementById('rsvp-passes');
  const radioAttendance = document.querySelectorAll('input[name="attendance"]');
  const rsvpForm = document.getElementById('rsvp-form');
  const btnWhatsappRsvp = document.getElementById('btn-whatsapp-rsvp');
  const btnSubmitRsvp = document.getElementById('btn-submit-rsvp');

  if (inputRsvpName && calligraphyName) {
    inputRsvpName.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      calligraphyName.textContent = val.length > 0 ? val : 'Distinguido Invitado';
      if (val.length > 0 && nameError) {
        nameError.classList.add('hidden');
        inputRsvpName.removeAttribute('aria-invalid');
      }
    });
  }

  if (selectPasses && calligraphyPassCount) {
    selectPasses.addEventListener('change', (e) => {
      const count = e.target.value;
      calligraphyPassCount.textContent = count === '1' ? '1 Boleto' : count + ' Boletos';
    });
  }

  radioAttendance.forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'accepted') {
        if (calligraphyBadge) calligraphyBadge.textContent = 'Confirmado';
        if (calligraphyStatus) {
          calligraphyStatus.textContent = 'Aguardamos con ilusión el honor de celebrar juntos en San Miguel de Allende.';
        }
      } else {
        if (calligraphyBadge) calligraphyBadge.textContent = 'Declinado';
        if (calligraphyStatus) {
          calligraphyStatus.textContent = 'Lamentamos tu ausencia; tu cariño nos acompaña en este día especial.';
        }
      }
    });
  });

  function validateRsvpName() {
    const guestName = inputRsvpName ? inputRsvpName.value.trim() : '';
    if (!guestName) {
      if (nameError) nameError.classList.remove('hidden');
      if (inputRsvpName) {
        inputRsvpName.setAttribute('aria-invalid', 'true');
        inputRsvpName.focus();
      }
      return null;
    }
    return guestName;
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const guestName = validateRsvpName();
      if (!guestName) return;

      const attendance = document.querySelector('input[name="attendance"]:checked')?.value || 'accepted';
      if (calligraphyBadge) {
        calligraphyBadge.textContent = attendance === 'accepted' ? 'Confirmado' : 'Declinado';
      }

      if (attendance === 'accepted' && !prefersReducedMotion && typeof confetti === 'function') {
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.65 },
          colors: ['#ECECE6', '#C2C3BE', '#42433E', '#141413']
        });
      }

      showToast('Confirmación registrada para ' + guestName);

      if (btnSubmitRsvp) {
        btnSubmitRsvp.disabled = true;
        btnSubmitRsvp.classList.add('opacity-70', 'cursor-not-allowed');
        btnSubmitRsvp.textContent = 'Asistencia Registrada';
      }
    });
  }

  if (btnWhatsappRsvp) {
    btnWhatsappRsvp.addEventListener('click', () => {
      const guestName = validateRsvpName();
      if (!guestName) return;

      const attendance = document.querySelector('input[name="attendance"]:checked')?.value || 'accepted';
      const passes = selectPasses ? selectPasses.value : '2';
      const diet = (document.getElementById('rsvp-diet')?.value || '').trim();
      const song = (document.getElementById('rsvp-song')?.value || '').trim();
      const message = (document.getElementById('rsvp-message')?.value || '').trim();

      const lines = [
        'Hola Sofía y Leonardo, envío mi confirmación para su boda (15 de mayo de 2027):',
        'Invitado: ' + guestName,
        'Respuesta: ' + (attendance === 'accepted' ? 'Confirmo mi asistencia (' + passes + ' lugares)' : 'Lamentablemente no podré asistir')
      ];
      if (diet) lines.push('Restricciones: ' + diet);
      if (song) lines.push('Canción sugerida: ' + song);
      if (message) lines.push('Mensaje: ' + message);

      const url = 'https://wa.me/5214151234567?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }


  // =========================================================================
  // 6. SCROLLSPY (TOP BAR + FLOATING CHAPTER DOCK) & SUBTLE REVEALS
  // =========================================================================
  const sections = document.querySelectorAll('.lookbook-section');
  const chapterLinks = document.querySelectorAll('.chapter-link');
  const topNavLinks = document.querySelectorAll('.editorial-nav-link');
  const scrubberBar = document.getElementById('chapter-scrubber-bar');

  function updateActiveChapter() {
    let currentId = 'inicio';
    const scrollPos = window.scrollY + 220;

    if (scrubberBar) {
      scrubberBar.classList.toggle('is-dock-visible', window.scrollY > 260);
    }

    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = sec.getAttribute('id') || currentId;
      }
    });

    chapterLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('active', isMatch);
      if (isMatch && scrubberBar) {
        const leftPos = link.offsetLeft - scrubberBar.offsetWidth / 2 + link.offsetWidth / 2;
        scrubberBar.scrollTo({ left: leftPos, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });

    topNavLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('is-active', isMatch);
    });
  }

  window.addEventListener('scroll', updateActiveChapter, { passive: true });
  updateActiveChapter();

  // Gentle Progressive Reveal (never traps content hidden)
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal-ready');
    const revealEls = document.querySelectorAll('.reveal-plate');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach((el) => io.observe(el));
  }


  // =========================================================================
  // 7. ARCHIVAL GALLERY LIGHTBOX WITH KEYBOARD & PREV/NEXT NAVIGATION
  // =========================================================================
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const btnCloseLightbox = document.getElementById('btn-close-lightbox');
  const btnPrevLightbox = document.getElementById('btn-prev-lightbox');
  const btnNextLightbox = document.getElementById('btn-next-lightbox');
  let activeGalleryIndex = 0;

  function showGalleryIndex(idx) {
    if (!galleryItems.length || !lightbox || !lightboxImg) return;
    activeGalleryIndex = (idx + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeGalleryIndex];
    lightboxImg.src = item.getAttribute('data-src') || '';
    if (lightboxCaption) lightboxCaption.textContent = item.getAttribute('data-caption') || '';
  }

  function openLightbox(idx) {
    showGalleryIndex(idx);
    if (!lightbox) return;
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox || lightbox.classList.contains('hidden')) return;
    lightbox.classList.remove('flex');
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  if (btnCloseLightbox) btnCloseLightbox.addEventListener('click', closeLightbox);
  if (btnPrevLightbox) btnPrevLightbox.addEventListener('click', () => showGalleryIndex(activeGalleryIndex - 1));
  if (btnNextLightbox) btnNextLightbox.addEventListener('click', () => showGalleryIndex(activeGalleryIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showGalleryIndex(activeGalleryIndex - 1);
    if (e.key === 'ArrowRight') showGalleryIndex(activeGalleryIndex + 1);
  });


  // =========================================================================
  // 8. CALENDAR EVENT (.ICS) GENERATOR
  // =========================================================================
  window.downloadCalendarEvent = function (type) {
    const isCeremony = type === 'ceremony';
    const title = isCeremony
      ? 'Boda Sofía y Leonardo · Ceremonia Religiosa'
      : 'Boda Sofía y Leonardo · Gran Gala y Recepción';
    const description = isCeremony
      ? 'Ceremonia nupcial de Sofía de la Torre y Leonardo Alba en San Miguel de Allende.'
      : 'Cóctel de bienvenida, banquete de gala y celebración en Hacienda Las Trinitarias.';
    const location = isCeremony
      ? 'Capilla de San Antonio, Calle del Campanario 14, Centro Histórico, San Miguel de Allende'
      : 'Hacienda Las Trinitarias, Camino a la Alborada Km 3.5, Valle de Alcocer, San Miguel de Allende';
    const startDate = isCeremony ? '20270515T223000Z' : '20270516T003000Z';
    const endDate = isCeremony ? '20270515T233000Z' : '20270516T080000Z';

    const icsData = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Edition Nupciale//Sofia y Leonardo//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'SUMMARY:' + title,
      'DESCRIPTION:' + description,
      'LOCATION:' + location,
      'DTSTART:' + startDate,
      'DTEND:' + endDate,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'boda-sofia-leonardo-' + type + '.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Evento guardado en tu calendario');
  };


  // =========================================================================
  // 9. TOAST NOTIFICATION UTILITY
  // =========================================================================
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 360);
    }, 3600);
  }
});
