/**
 * Westeros Royal · Edición Cine HBO · Motor Interactivo
 * Física fluida estilo Apple + Canvas 3D de Brasas/Escarcha + Audio + RSVP
 */

(function () {
  'use strict';

  const cfg = window.WEDDING_CONFIG;
  if (!cfg) return;

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let currentAllegiance = 'union';

  /* --------------------------------------------------------------------------
     1. Toast de Estado
     -------------------------------------------------------------------------- */
  function showToast(msg) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  /* --------------------------------------------------------------------------
     2. Explosión de Brasas al Quebrar el Sello Real
     -------------------------------------------------------------------------- */
  window.__spawnEmberBurst = function () {
    if (reducedMotion.matches) return;
    const btn = $('#open-invitation');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2 - 20;
    const palette = ['#EAD7B2', '#C8AD7E', '#E06D32', '#B82E1E', '#FFFFFF'];

    for (let i = 0; i < 28; i++) {
      const dot = document.createElement('span');
      dot.className = 'ember-burst';
      const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.35;
      const dist = 70 + Math.random() * 160;
      const size = 3 + Math.random() * 5;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${cx}px`;
      dot.style.top = `${cy}px`;
      dot.style.background = palette[i % palette.length];
      dot.style.boxShadow = `0 0 12px ${palette[i % palette.length]}`;
      dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      dot.style.setProperty('--ty', `${Math.sin(angle) * dist - 30}px`);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 950);
    }
  };

  /* --------------------------------------------------------------------------
     3. Motor Atmosférico 3D (Canvas de Brasas de Fuego y Escarcha del Norte)
     -------------------------------------------------------------------------- */
  function setupRealmCanvas() {
    const canvas = $('#realm-canvas');
    if (!canvas || reducedMotion.matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent) || window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.75);
    const count = isMobile ? 28 : 56;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let px = 0, py = 0, tx = 0, ty = 0;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      tx = (e.clientX / w - 0.5) * 24;
      ty = (e.clientY / h - 0.5) * 16;
    }, { passive: true });

    const particles = Array.from({ length: count }, (_, idx) => {
      const z = 0.25 + Math.random() * 0.75;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        z,
        r: (0.9 + Math.random() * 1.9) * z,
        vx: (Math.random() - 0.5) * 0.35 * z,
        vy: (0.24 + Math.random() * 0.55) * z,
        phase: Math.random() * Math.PI * 2,
        seed: idx / count
      };
    });

    function kindFor(seed) {
      if (currentAllegiance === 'stark') return seed < 0.8 ? 'ice' : 'gold';
      if (currentAllegiance === 'targaryen') return seed < 0.8 ? 'fire' : 'gold';
      return seed < 0.42 ? 'ice' : 'fire';
    }

    function frame(now) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        px += (tx - px) * 0.05;
        py += (ty - py) * 0.05;
        const t = now * 0.001;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const kind = kindFor(p.seed);
          p.x += p.vx + Math.sin(t * 1.2 + p.phase) * 0.3 * p.z;

          if (kind === 'ice') {
            p.y += p.vy * 0.7;
            if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
          } else {
            p.y -= p.vy * 0.9;
            if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          }

          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;

          const alpha = (0.22 + 0.38 * (Math.sin(t * 2 + p.phase) * 0.5 + 0.5)) * p.z;
          ctx.beginPath();
          ctx.arc(p.x + px * p.z, p.y + py * p.z, p.r, 0, Math.PI * 2);
          ctx.fillStyle = kind === 'ice'
            ? `rgba(215, 228, 242, ${alpha.toFixed(2)})`
            : kind === 'fire'
              ? `rgba(235, 130, 62, ${(alpha * 1.15).toFixed(2)})`
              : `rgba(234, 215, 178, ${alpha.toFixed(2)})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* --------------------------------------------------------------------------
     4. Parallax Fluido del Capítulo Monumental + Inclinación 3D
     -------------------------------------------------------------------------- */
  function setupFluidParallax() {
    if (reducedMotion.matches) return;
    const spireImg = $('#spire-parallax');
    if (!spireImg) return;

    let currentY = 0;
    let targetY = 0;

    function updateTarget() {
      const rect = spireImg.parentElement.getBoundingClientRect();
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const clamped = Math.max(0, Math.min(1, progress));
      targetY = (clamped - 0.5) * -72;
    }

    window.addEventListener('scroll', updateTarget, { passive: true });
    updateTarget();

    function tick() {
      currentY += (targetY - currentY) * 0.1;
      spireImg.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function setup3DTilt() {
    if (reducedMotion.matches) return;
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${((x - 0.5) * 7).toFixed(2)}deg`);
        el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* --------------------------------------------------------------------------
     5. Audio con Fallback Automático (GoT MP3 -> Canción Compartida)
     -------------------------------------------------------------------------- */
  function setupAudio() {
    const btn = $('#audio-toggle');
    if (!btn) return null;

    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.55;
    let triedFallback = false;
    let playing = false;

    audio.src = cfg.audio.primarySrc;
    audio.addEventListener('error', () => {
      if (!triedFallback && cfg.audio.fallbackSrc) {
        triedFallback = true;
        audio.src = cfg.audio.fallbackSrc;
        if (playing) audio.play().catch(() => {});
      }
    });

    const syncUI = () => {
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.classList.toggle('is-playing', playing);
    };

    const play = async () => {
      try {
        await audio.play();
        playing = true;
      } catch {
        playing = false;
      }
      syncUI();
    };

    const pause = () => {
      audio.pause();
      playing = false;
      syncUI();
    };

    btn.addEventListener('click', () => (playing ? pause() : play()));
    return { play, pause };
  }

  /* --------------------------------------------------------------------------
     6. Selector de Estandarte (Stark / Unión / Targaryen)
     -------------------------------------------------------------------------- */
  function setupAllegiance() {
    const status = $('#allegiance-status');
    const select = $('#houseAllegiance');
    const shieldBtns = $$('.shield-btn');

    const copy = {
      stark: { name: 'Casa Stark · Hielo y Honor', toast: 'Atmósfera Casa Stark activada' },
      union: { name: 'Alianza de Hielo y Fuego', toast: 'Alianza de Hielo y Fuego activada' },
      targaryen: { name: 'Casa Targaryen · Fuego y Sangre', toast: 'Atmósfera Casa Targaryen activada' }
    };

    function apply(house, notify) {
      if (!copy[house]) return;
      currentAllegiance = house;
      document.documentElement.setAttribute('data-allegiance', house);
      shieldBtns.forEach(b => b.classList.toggle('is-active', b.dataset.setAllegiance === house));
      if (status) status.innerHTML = `Atmósfera activa: <strong>${copy[house].name}</strong>`;
      if (select && select.value !== house) select.value = house;
      if (notify) showToast(copy[house].toast);
    }

    $$('[data-set-allegiance]').forEach(btn => {
      btn.addEventListener('click', () => apply(btn.dataset.setAllegiance, true));
    });
    if (select) {
      select.addEventListener('change', () => apply(select.value, true));
    }
  }

  /* --------------------------------------------------------------------------
     7. Render Dinámico de Secciones (Itinerario, Swatches, Posadas, Galería)
     -------------------------------------------------------------------------- */
  function renderDynamicLists() {
    const tl = $('#timeline');
    if (tl) {
      tl.innerHTML = cfg.timeline.map(item => `
        <li class="schedule__item">
          <span class="schedule__num">${item.num}</span>
          <time class="schedule__time" datetime="${item.time}">${item.time}</time>
          <div>
            <h3 class="schedule__title">${item.title}</h3>
            <p class="schedule__note">${item.note}</p>
          </div>
        </li>
      `).join('');
    }

    const swatches = $('#dress-swatches');
    if (swatches) {
      swatches.innerHTML = cfg.event.dressCode.colors.map(c => `
        <div class="swatch">
          <span class="swatch__dot" style="background:${c.hex}" aria-hidden="true"></span>
          <span class="swatch__name">${c.name}</span>
        </div>
      `).join('');
    }

    const lodging = $('#lodging');
    if (lodging) {
      lodging.innerHTML = cfg.lodging.map(l => `
        <li class="lodging-item">
          <div>
            <strong>${l.name}</strong>
            <span>${l.detail}</span>
          </div>
          <a href="${l.url}" target="_blank" rel="noopener">Mapa →</a>
        </li>
      `).join('');
    }

    const gallery = $('#gallery');
    if (gallery) {
      gallery.innerHTML = cfg.gallery.map((g, i) => `
        <button class="gallery__item" type="button" data-gallery-index="${i}" aria-label="Ver imagen: ${g.caption}">
          <img src="${g.src}" alt="${g.alt}" decoding="async">
          <span class="gallery__cap">${g.caption}</span>
        </button>
      `).join('');
    }
  }

  /* --------------------------------------------------------------------------
     8. Cuenta Regresiva + Calendario + Copiado + Drawer + Lightbox + RSVP
     -------------------------------------------------------------------------- */
  function setupCountdown() {
    const target = new Date(cfg.event.date).getTime();
    const els = {
      d: $('[data-days]'),
      h: $('[data-hours]'),
      m: $('[data-minutes]'),
      s: $('[data-seconds]')
    };
    const pad = n => String(n).padStart(2, '0');

    function tick() {
      const dist = Math.max(0, target - Date.now());
      if (els.d) els.d.textContent = pad(Math.floor(dist / 86400000));
      if (els.h) els.h.textContent = pad(Math.floor((dist % 86400000) / 3600000));
      if (els.m) els.m.textContent = pad(Math.floor((dist % 3600000) / 60000));
      if (els.s) els.s.textContent = pad(Math.floor((dist % 60000) / 1000));
    }
    tick();
    setInterval(tick, 1000);
  }

  function setupCalendarAndCopy() {
    $$('[data-calendar]').forEach(btn => {
      btn.addEventListener('click', () => {
        const isCer = btn.dataset.calendar === 'ceremony';
        const item = isCer ? cfg.ceremony : cfg.reception;
        const start = new Date(`${cfg.event.date.slice(0, 10)}T${item.time}:00-04:00`);
        const end = new Date(start.getTime() + (isCer ? 90 : 300) * 60000);
        const stamp = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
        const q = new URLSearchParams({
          action: 'TEMPLATE',
          text: `Boda ${cfg.couple.bride} & ${cfg.couple.groom} (${isCer ? 'Ceremonia' : 'Recepción'})`,
          dates: `${stamp(start)}/${stamp(end)}`,
          details: 'Unión de la Casa Stark y la Casa Targaryen.',
          location: `${item.name}, ${item.address}`,
          ctz: 'America/La_Paz'
        });
        window.open(`https://calendar.google.com/calendar/render?${q.toString()}`, '_blank');
      });
    });

    $$('[data-copy-target]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const text = btn.dataset.copyText || '';
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast(`Copiado: ${text}`);
      });
    });
  }

  function setupDrawer() {
    const toggle = $('#menu-toggle');
    const drawer = $('#mobile-drawer');
    if (!toggle || !drawer) return;

    const close = () => {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('drawer-open');
    };

    toggle.addEventListener('click', () => {
      const open = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('drawer-open', open);
    });

    $$('[data-close-drawer], .drawer__list a', drawer).forEach(el => el.addEventListener('click', close));
  }

  function setupLightbox() {
    const lb = $('#lightbox');
    const img = $('#lightbox-image');
    const cap = $('#lightbox-caption');
    const count = $('#lightbox-count');
    if (!lb || !img) return;
    let curr = 0;

    const show = (i) => {
      curr = (i + cfg.gallery.length) % cfg.gallery.length;
      img.src = cfg.gallery[curr].src;
      img.alt = cfg.gallery[curr].alt;
      if (cap) cap.textContent = cfg.gallery[curr].caption;
      if (count) count.textContent = `${curr + 1} / ${cfg.gallery.length}`;
      lb.hidden = false;
      requestAnimationFrame(() => lb.classList.add('is-open'));
      document.body.classList.add('lightbox-open');
    };

    const close = () => {
      lb.classList.remove('is-open');
      document.body.classList.remove('lightbox-open');
      setTimeout(() => { lb.hidden = true; }, 240);
    };

    $$('[data-gallery-index]').forEach(btn => {
      btn.addEventListener('click', () => show(parseInt(btn.dataset.galleryIndex, 10)));
    });
    $$('[data-lightbox-close]', lb).forEach(el => el.addEventListener('click', close));
    $('#lightbox-prev')?.addEventListener('click', () => show(curr - 1));
    $('#lightbox-next')?.addEventListener('click', () => show(curr + 1));

    document.addEventListener('keydown', (e) => {
      if (!lb.hidden) {
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') show(curr - 1);
        if (e.key === 'ArrowRight') show(curr + 1);
      }
    });
  }

  function setupRSVP() {
    const form = $('#rsvp-form');
    const nameInput = $('#guestName');
    const nameErr = $('#guestName-error');
    if (!form) return;

    const houseLabels = {
      stark: 'Casa Stark · Invernalia',
      targaryen: 'Casa Targaryen · Rocadragón',
      union: 'Alianza de Hielo y Fuego'
    };

    nameInput?.addEventListener('input', () => {
      if (nameErr) nameErr.hidden = true;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('guestName') || '').toString().trim();
      if (!name) {
        if (nameErr) {
          nameErr.textContent = 'Por favor escribe tu nombre completo para despachar el cuervo.';
          nameErr.hidden = false;
        }
        nameInput?.focus();
        return;
      }

      const house = (data.get('houseAllegiance') || currentAllegiance).toString();
      const isYes = data.get('attendance') === 'yes';
      const passes = data.get('guestsCount') || '1';
      const dietary = (data.get('dietary') || '').toString().trim();
      const msg = (data.get('message') || '').toString().trim();

      let text = `*CONFIRMACIÓN DE ASISTENCIA · ELARA & DAMIÁN*\n\n`;
      text += `• *Invitado:* ${name}\n`;
      text += `• *Estandarte:* ${houseLabels[house] || houseLabels.union}\n`;
      text += `• *Respuesta:* ${isYes ? 'Asistiremos con honor' : 'No podremos asistir'}\n`;
      if (isYes) text += `• *Pases:* ${passes}\n`;
      if (dietary) text += `• *Restricción alimentaria:* ${dietary}\n`;
      if (msg) text += `• *Mensaje:* "${msg}"\n`;

      const phone = cfg.rsvp.whatsappPhone.replace(/[^0-9]/g, '');
      window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`, '_blank');
      showToast('Cuervo despachado hacia WhatsApp');
    });
  }

  function setupReveal() {
    const els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-revealed'));
      return;
    }
    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('is-revealed');
          o.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(el => obs.observe(el));
  }

  function applyPersonalization() {
    try {
      const p = new URLSearchParams(window.location.search);
      const guest = (p.get('invitado') || '').trim();
      if (guest) {
        const g = $('#entry-greeting');
        if (g) g.textContent = `Honor a ${guest} · Convocatoria de las Casas Stark y Targaryen`;
        const inp = $('#guestName');
        if (inp) inp.value = guest;
      }
    } catch { /* ignore */ }
  }

  function init() {
    applyPersonalization();
    renderDynamicLists();
    setupCountdown();
    setupAllegiance();
    setupCalendarAndCopy();
    setupDrawer();
    setupLightbox();
    setupRSVP();
    setupReveal();
    setupRealmCanvas();
    setupFluidParallax();
    setup3DTilt();

    window.__weddingAudio = setupAudio();
  }

  document.documentElement.classList.add('js');
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
