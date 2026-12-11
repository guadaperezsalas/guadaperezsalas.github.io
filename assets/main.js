(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Pantalla de carga (solo la primera vez por visita) ---------- */
  const loader = document.querySelector('.loader');
  /* Barra de arriba al terminar la carga (como en Aluna): aparece una cápsula chica
     solo con "GM." que gira y rebota, después se abre, se escribe el nombre
     de izquierda a derecha y entra el botón del menú. */
  const pillIn = (delay) => {
    const pill = document.querySelector('.pill');
    if (!pill || !pill.animate) return;
    const logo = pill.querySelector('.pill__logo'), name = pill.querySelector('.pill__name'), btn = pill.querySelector('.pill__btn'), sw = document.querySelector('.lang-pill');
    const W = pill.offsetWidth, lw = logo.offsetWidth, small = lw + 42;
    const back = 'cubic-bezier(.34,1.56,.64,1)', inOut = 'cubic-bezier(.77,0,.18,1)';
    const OPEN = delay + 1050, opt = (d, dur, easing) => ({ delay: d, duration: dur, easing, fill: 'both' });
    pill.style.overflow = 'hidden';
    [logo, name, btn].forEach(el => { el.style.flexShrink = '0'; });
    logo.style.display = 'inline-block';
    const anims = [
      pill.animate([{ opacity: 0, transform: 'translateX(-50%) scale(.5)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], opt(delay, 700, back)),
      pill.animate([{ width: small + 'px', paddingRight: '20px' }, { width: small + 'px', paddingRight: '20px', offset: .001 }, { width: W + 'px', paddingRight: '7px' }], opt(OPEN, 1000, inOut)),
      logo.animate([{ transform: 'rotate(-90deg) scale(.4)' }, { transform: 'none' }], opt(delay + 100, 800, back)),
      name.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], opt(OPEN + 100, 1100, 'cubic-bezier(.45,0,.55,1)')),
      btn.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], opt(OPEN + 500, 550, 'cubic-bezier(.22,1,.36,1)')),
      ...(sw ? [sw.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1)' }], opt(OPEN + 950, 650, back))] : [])
    ];
    Promise.all(anims.map(a => a.finished)).then(() => {
      anims.forEach(a => a.cancel());
      pill.style.overflow = ''; logo.style.display = '';
      [logo, name, btn].forEach(el => { el.style.flexShrink = ''; });
    }).catch(() => {});
  };
  const finish = () => {
    goKeep();
    pillIn(450);
    dispatchEvent(new Event('gm-intro-done'));
    loader.classList.add('is-done');
    document.body.classList.remove('is-loading');
    setTimeout(() => loader.remove(), 1000);
  };
  let seen = false;
  try { seen = sessionStorage.getItem('gm-loaded') === '1'; sessionStorage.setItem('gm-loaded', '1'); } catch (e) {}
  // Al actualizar la página la animación vuelve a aparecer, y al terminar
  // el lector queda en el mismo lugar donde estaba.
  const navEntry = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  const isReload = navEntry.type === 'reload' || (performance.navigation && performance.navigation.type === 1);
  if (isReload) seen = false;
  const yKey = 'gm-y:' + location.pathname;
  addEventListener('pagehide', () => { try { sessionStorage.setItem(yKey, String(Math.round(scrollY))); } catch (e) {} });
  let keepY = 0;
  if (loader && isReload && !reduce) {
    try { keepY = +sessionStorage.getItem(yKey) || 0; } catch (e) {}
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }
  const goKeep = () => { if (keepY) window.scrollTo({ top: keepY, left: 0, behavior: 'instant' }); };
  if (!loader) {
    // páginas sin pantalla de carga (por ejemplo, cv.html)
  } else if (seen || reduce) {
    loader.remove();
  } else {
    document.body.classList.add('is-loading');
    goKeep();
    addEventListener('load', goKeep, { once: true });
    // Un trazo entra volando desde la izquierda y, sin cortar, escribe la G y la M
    // (las máscaras descubren las letras reales por donde pasa la lapicera).
    // Después STUDIO choca contra la M y la pantalla sube.
    let done = false, raf = 0;
    const timers = [];
    const end = () => { if (done) return; done = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); finish(); };
    const q = s => loader.querySelector(s);
    const worm = q("#worm"), penG = q("#penG"), penM = q("#penM"), count = q(".loader__count");
    // Copia blanca que sigue a la lapicera con un poco de retraso: el trazo nace lavanda y se va tiñendo de blanco
    const penGw = q("#penGw"), penMw = q("#penMw");
    const len = p => p.getTotalLength();
    const Le = len(worm), Lg = len(penG), Lm = len(penM), SEG = 170;
    const D = Le + Lg + Lm;
    const show = (p, a, b, L) => { if (p) p.style.strokeDasharray = `0 ${a} ${Math.max(0, b - a)} ${L + 99}`; };
    // Arranca suave y llega al final a toda velocidad (sin frenar en la M)
    const ease = x => .45 * x + .55 * (1 - Math.cos(x * Math.PI / 2));
    const T0 = 150, TW = 1900, LAG = 380, END = T0 + TW + LAG + 650;
    const draw = (d, gp, mp) => {
      show(gp, 0, Math.min(Lg, Math.max(0, d - Le)), Lg);
      show(mp, 0, Math.min(Lm, Math.max(0, d - Le - Lg)), Lm);
    };
    const start = performance.now();
    const tick = now => {
      const t = now - start;
      const k = Math.min(1, Math.max(0, (t - T0) / TW));
      const kw = Math.min(1, Math.max(0, (t - T0 - LAG) / TW));
      const d = D * ease(k), dw = D * ease(kw);
      const head = Math.min(d, Le), tail = Math.max(0, d - SEG);
      worm.style.opacity = head > tail ? 1 : 0;
      show(worm, tail, head, Le);
      draw(d, penG, penM);
      draw(dw, penGw, penMw);
      count.textContent = String(Math.min(100, Math.round(t / (END - 300) * 100))).padStart(3, "0");
      if (t < END) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timers.push(setTimeout(() => loader.classList.add("is-studio"), T0 + TW - 120));
    timers.push(setTimeout(() => loader.classList.add("is-hit"), T0 + TW + 250));
    timers.push(setTimeout(end, END));
    q('.loader__skip').addEventListener('click', end);
  }

  /* ---------- Menú ---------- */
  const btn = document.querySelector('.pill__btn');
  const menu = document.getElementById('menu');
  let menuOpen = false, menuTimer = 0;
  const setMenu = open => {
    menuOpen = open;
    btn.setAttribute('aria-expanded', open);
    const t = window.gmI18n ? window.gmI18n.t : s => s;
    btn.setAttribute('aria-label', t(open ? 'Cerrar menú' : 'Abrir menú'));
    clearTimeout(menuTimer);
    if (open) {
      menu.hidden = false;
      void menu.offsetWidth;                 // fuerza el estado inicial antes de animar
      menu.classList.add('is-open');
    } else {
      menu.classList.remove('is-open');
      menuTimer = setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 650);
    }
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!menuOpen));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) setMenu(false); });

  /* ---------- Frases del manifiesto ---------- */
  const manifesto = document.querySelector('.manifesto');
  const lines = [...document.querySelectorAll('.manifesto__line')];
  const onScroll = () => {
    if (reduce || !manifesto) return;
    const r = manifesto.getBoundingClientRect();
    const total = manifesto.offsetHeight - window.innerHeight;
    const p = Math.min(Math.max(-r.top / total, 0), 0.999);
    const idx = Math.floor(p * lines.length);
    lines.forEach((l, i) => l.classList.toggle('is-on', i === idx));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Redes: mazos de piezas (publicaciones e historias) ---------- */
  const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname);
  if (!isLocal) document.querySelectorAll('.pstack.is-empty').forEach(f => f.remove());

  // posición de las cartas de atrás: [x, y, giro, escala]
  const FAN = [[0, 0, 0, 1], [-10, 8, -5, .97], [12, 14, 4.5, .94], [-6, 20, -2.5, .91], [8, 24, 3, .88]];
  document.querySelectorAll('.pstack').forEach(stack => {
    const deck = stack.querySelector('.pstack__deck');
    const cards = [...deck.querySelectorAll('.pstack__card')];
    const out = stack.querySelector('.pstack__n');
    const n = cards.length;
    let top = 0, busy = false, seen = false;
    const layout = () => {
      cards.forEach((c, i) => {
        const pos = (i - top + n) % n;
        const f = FAN[Math.min(pos, FAN.length - 1)];
        c.classList.toggle('is-top', pos === 0);
        c.style.zIndex = 100 - pos;
        c.style.opacity = pos < FAN.length ? 1 : 0;
        c.style.visibility = pos < FAN.length ? 'visible' : 'hidden';
        c.style.transform = `translate(${f[0]}px, ${f[1]}px) rotate(${f[2]}deg) scale(${f[3]})`;
        // carga la imagen recién cuando la carta está por aparecer
        if (pos < FAN.length + 1) { const img = c.querySelector("[data-src]"); if (img) { img.src = img.dataset.src; img.removeAttribute("data-src"); } }
        const v = c.querySelector("video");
        if (v) { if (pos === 0 && !reduce && seen) v.play().catch(() => {}); else v.pause(); }
      });
      if (out) out.textContent = top + 1;
    };
    const go = (dir = 1) => {
      if (n < 2 || busy) return;
      if (dir < 0 || reduce) { top = (top + dir + n) % n; layout(); return; }
      busy = true;
      const c = cards[top];
      c.classList.add('is-out');
      c.style.transform = `translate(${dir * 70}%, -30px) rotate(${dir * 14}deg) scale(.95)`;
      setTimeout(() => {
        top = (top + 1) % n;
        c.style.transition = 'none';
        layout();
        c.offsetWidth; // aplica la posición de atrás sin animar
        c.style.transition = '';
        c.classList.remove('is-out');
        busy = false;
      }, 380);
    };
    if (n < 2) deck.style.cursor = 'default';
    // tocar, arrastrar o usar el teclado
    let x0 = null, moved = false;
    deck.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
    deck.addEventListener('pointermove', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 8) moved = true; });
    deck.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      go(moved && dx < -40 ? -1 : 1);
    });
    deck.addEventListener('pointercancel', () => { x0 = null; });
    deck.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    // con el cursor encima, las piezas se van pasando solas (sin tener que apretar)
    if (n > 1 && !reduce && matchMedia('(hover: hover)').matches) {
      let auto = 0;
      const stop = () => { clearInterval(auto); auto = 0; };
      deck.addEventListener('mouseenter', () => { stop(); go(1); auto = setInterval(() => go(1), 1600); });
      deck.addEventListener('mouseleave', stop);
    }
    layout();
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { seen = e.isIntersecting; layout(); }, { rootMargin: '200px 0px' }).observe(stack);
    else { seen = true; layout(); }
  });

  /* ---------- Redes: videos (vista previa al pasar el mouse + reproductor grande) ---------- */
  const modal = document.querySelector('.vmodal');
  document.querySelectorAll('.vcard:not(.vcard--ig)').forEach(card => {
    const v = card.querySelector('video');
    if (!reduce && matchMedia('(hover: hover)').matches) {
      // vista previa: con el cursor encima pasa los primeros 5 segundos (y vuelve a empezar)
      const PREVIEW = 5;
      v.addEventListener('timeupdate', () => { if (card.matches(':hover') && v.currentTime >= PREVIEW) v.currentTime = 0; });
      card.addEventListener('mouseenter', () => { try { v.currentTime = 0; } catch (e) {} v.play().catch(() => {}); });
      card.addEventListener('mouseleave', () => { v.pause(); try { v.currentTime = 0; } catch (e) {} });
    }
    card.addEventListener('click', () => {
      if (!modal || !modal.showModal) { window.open(v.currentSrc || v.src, '_blank'); return; }
      v.pause();
      const mv = modal.querySelector('video');
      mv.src = v.getAttribute('src');
      mv.poster = v.poster;
      const info = card.querySelector('.vcard__info');
      const name = info ? [...info.children].map(e => e.textContent.trim()).join(' · ') : (v.getAttribute('aria-label') || 'Video');
      modal.setAttribute('aria-label', name); mv.setAttribute('aria-label', name);
      modal.showModal();
      mv.play().catch(() => {});
    });
  });
  if (modal) {
    const mv = modal.querySelector('video');
    const close = () => modal.close();
    modal.querySelector('.vmodal__close').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    modal.addEventListener('close', () => {
      mv.pause(); mv.removeAttribute('src'); mv.load();
      const fr = modal.querySelector('.vmodal__ig'); if (fr) fr.remove();
      modal.classList.remove('is-ig');
    });
  }

  /* ---------- Tira de marcas: el logo que pasa por el centro se agranda y muestra su Instagram ---------- */
  const strip = document.querySelector('.marquee--brands');
  if (strip) {
    const track = strip.querySelector('.marquee__track');
    const brands = [...strip.querySelectorAll('.brand')];
    const MOVE = 1050;       // ms que tarda en pasar de un logo al siguiente (arranca y frena suave)
    const PAUSE = 1350;      // ms de pausa con el logo en el centro (igual para todas las marcas)
    const GROW = 1.0;        // cuánto se agranda el logo central (1.0 = el doble)
    const BLUR = 2;          // px de desenfoque de los logos que no están en el centro
    const n = brands.length / 2;   // la tira está repetida dos veces
    const K = Math.floor(n / 2);   // el logo del centro siempre tiene media tira a cada lado (nunca quedan huecos)
    let on = false, raf = 0, x = null, last = 0, geo = [];
    let idx = 0, phase = 'pause', elapsed = 0, from = 0, refit = false, dir = 1, want = 0, lastW = window.innerWidth;
    const measure = () => { geo = brands.map(b => ({ c: b.offsetLeft + b.offsetWidth / 2, w: b.offsetWidth })); };
    measure();
    // si cambia el ancho (o terminan de cargar las imágenes) se vuelve a medir, pero sigue desde el logo en el que iba
    window.addEventListener('resize', () => { if (window.innerWidth === lastW) return; lastW = window.innerWidth; measure(); refit = true; });
    window.addEventListener('load', () => { measure(); refit = true; });
    track.style.animation = 'none';
    // flechas para pasar las marcas a mano (la tira sigue pasando sola)
    strip.querySelectorAll('.brands__arrow').forEach(b => b.addEventListener('click', () => { want = b.classList.contains('brands__arrow--prev') ? -1 : 1; }));
    const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const tick = now => {
      const dt = last ? Math.min(now - last, 64) : 0; last = now;
      const half = track.scrollWidth / 2;
      const mid = window.innerWidth / 2 - strip.getBoundingClientRect().left;
      if (x === null) {   // arranca con la primera marca de la lista en el centro (la copia de la izquierda llena el hueco)
        idx = n;
        x = mid - geo[idx].c; phase = 'pause'; elapsed = 0;
      } else if (refit) {
        if (phase === 'move') idx += dir;
        if (idx < K) idx += n;
        if (idx >= K + n) idx -= n;
        x = mid - geo[idx].c; phase = 'pause'; elapsed = 0;
      }
      refit = false;
      if (!reduce || phase === 'move' || want) {   // pasa sola siempre, aunque el mouse esté encima
        elapsed += dt;
        if (phase === 'pause' && (want || (!reduce && elapsed >= PAUSE))) { dir = want || 1; want = 0; phase = 'move'; elapsed = 0; from = x; }
        if (phase === 'move') {
          const p = reduce ? 1 : Math.min(1, elapsed / MOVE);
          x = from + (mid - geo[idx + dir].c - from) * ease(p);
          if (p === 1) {
            idx += dir; phase = 'pause'; elapsed = 0;
            if (idx >= K + n) { idx -= n; x += half; }   // vuelve a la otra copia sin que se note
            if (idx < K) { idx += n; x -= half; }   // vuelve a la primera copia sin que se note
          }
        }
      }
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      brands.forEach((b, i) => {
        const d = Math.abs(x + geo[i].c - mid) / geo[i].w;   // distancia al centro, en anchos de logo
        const k = Math.max(0, 1 - d), e = k * k * (3 - 2 * k);
        b.style.setProperty('--s', (1 + GROW * e).toFixed(3));
        b.style.setProperty('--b', (BLUR * (1 - e)).toFixed(2) + 'px');
        b.style.setProperty('--o', (0.6 + 0.4 * e).toFixed(3));
        b.classList.toggle('is-center', d < 0.35);
      });
      if (on) raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      cancelAnimationFrame(raf); last = 0;
      if (on) raf = requestAnimationFrame(tick);
    }).observe(strip);
  }

  /* ---------- Carrusel vertical de frases (sección Puedo) ---------- */
  const vcar = document.querySelector(".vcar");
  if (vcar) {
    const track = vcar.querySelector(".vcar__track");
    const items = [...track.children];
    const n = items.length / 3;          // las frases están repetidas 3 veces para el loop
    let i = n, timer = 0;
    const place = animate => {
      const row = items[0].offsetHeight;
      track.classList.toggle("is-moving", animate);
      track.classList.toggle("is-jump", !animate);
      track.style.transform = `translate3d(0, ${row - i * row}px, 0)`;  // la fila i queda en el medio
      items.forEach((el, k) => el.classList.toggle("is-center", k === i));
      if (!animate) { void track.offsetHeight; requestAnimationFrame(() => track.classList.remove("is-jump")); }
    };
    const next = () => {
      i++; place(true);
      if (i >= 2 * n) setTimeout(() => { i -= n; place(false); }, 950);
    };
    place(false);
    window.addEventListener("resize", () => place(false));
    if (!reduce) {
      new IntersectionObserver(([e]) => {
        clearInterval(timer);
        if (e.isIntersecting) timer = setInterval(next, 2600);
      }).observe(vcar);
    }
  }

  /* ---------- Aparición suave ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.section__head, .about__grid, .project, .pstack, .vcard, .exp__foot, .fb, .puedo__big, .puedo__tag')
      .forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- Contadores: años, marcas, rubros y resultados cuentan desde 0
     cuando su sección está por entrar en pantalla (los años, como 2025, quedan fijos) ---------- */
  const nums = [...document.querySelectorAll('.stats strong, .gms-hero__facts strong, .kpis strong')]
    .map(el => {
      const m = el.textContent.trim().match(/^([^\d]*)(\d+(?:[.,]\d+)?)(.*)$/);
      if (!m) return null;
      const value = parseFloat(m[2].replace(',', '.'));
      if (value >= 1900 && value <= 2100 && !m[1] && !m[3]) return null;
      const dec = (m[2].split(/[.,]/)[1] || '').length;
      return { el, pre: m[1], value, dec, sep: m[2].includes(',') ? ',' : '.', suf: m[3], text: el.textContent };
    })
    .filter(Boolean);
  if (nums.length && !reduce && 'IntersectionObserver' in window) {
    const fmt = (n, v) => n.pre + v.toFixed(n.dec).replace('.', n.sep) + n.suf;
    const run = n => {
      const t0 = performance.now(), dur = 1700;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        n.el.textContent = k < 1 ? fmt(n, n.value * e) : n.text;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    nums.forEach(n => {
      n.el.style.fontVariantNumeric = 'tabular-nums';
      n.el.textContent = fmt(n, 0);
    });
    const cio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        nums.filter(n => n.el === e.target).forEach(run);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    nums.forEach(n => cio.observe(n.el));
  }

  /* ---------- Botón "Descargar PDF" del CV ---------- */
  document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => window.print()));

  document.getElementById('year').textContent = new Date().getFullYear();
})();

// Celular: botón fijo de contacto (aparece pasada la portada, se oculta al llegar a Contacto)
(() => {
  const fab = document.querySelector('.fab-contact');
  const hero = document.querySelector('.hero');
  const contact = document.getElementById('contacto');
  if (!fab || !hero || !contact) return;
  let pastHero = false, atContact = false, down = false, lastY = scrollY;
  const upd = () => fab.classList.toggle('is-on', pastHero && !atContact && !down);
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) < 8) return; const d = y > lastY; lastY = y; if (d !== down) { down = d; upd(); } }, { passive: true });
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; upd(); }).observe(hero);
  new IntersectionObserver(([e]) => { atContact = e.isIntersecting; upd(); }, { threshold: 0.05 }).observe(contact);
})();

// Portada: los videos del mosaico se descargan y reproducen solo cuando están a la vista
(() => {
  const vids = document.querySelectorAll('.mosaic video[data-src]');
  if (!vids.length) return;
  const c = navigator.connection;
  // Sin videos solo con "ahorro de datos" o 2G. Con conexión lenta (3G) esperan
  // a que la página termine de cargar, así no le quitan velocidad.
  if (c && (c.saveData || /(^|-)2g/.test(c.effectiveType || ''))) return;
  const slow = !!(c && /3g/.test(c.effectiveType || ''));
  const start = () => { const io = new IntersectionObserver(entries => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      if (!v.getAttribute('src')) { v.src = v.dataset.src; v.preload = 'auto'; }
      v.play().catch(() => {});
    } else if (!v.paused) v.pause();
  }), { rootMargin: '0px 200px' });
  vids.forEach(v => io.observe(v)); };
  const begin = () => { if (document.body.classList.contains('is-loading')) addEventListener('gm-intro-done', start, { once: true }); else start(); };
  if (slow && document.readyState !== 'complete') addEventListener('load', () => setTimeout(begin, 300), { once: true }); else begin();
})();

// Reels de Instagram: el reproductor de Instagram se carga solo al tocar la tarjeta
(() => {
  const modal = document.querySelector('.vmodal');
  document.querySelectorAll('.vcard--ig').forEach(card => {
    card.addEventListener('click', () => {
      const url = `https://www.instagram.com/reel/${card.dataset.ig}/embed/`;
      if (!modal || !modal.showModal) { window.open(`https://www.instagram.com/reel/${card.dataset.ig}/`, '_blank'); return; }
      const fr = document.createElement('iframe');
      fr.className = 'vmodal__ig';
      fr.src = url;
      const info = card.querySelector('.vcard__info');
      fr.title = info ? [...info.children].map(e => e.textContent.trim()).join(' · ') : (card.getAttribute('aria-label') || 'Reel de Instagram');
      fr.allow = 'autoplay; encrypted-media; picture-in-picture';
      fr.setAttribute('allowfullscreen', '');
      modal.setAttribute('aria-label', fr.title);
      modal.classList.add('is-ig');
      modal.appendChild(fr);
      modal.showModal();
    });
  });
})();

// Videos: filtro por marca (en "Todas" se ven los primeros 12 y un botón para ver el resto)
(() => {
  const bar = document.querySelector('.vfilter');
  if (!bar) return;
  const LIMIT = 12;
  const btns = [...bar.querySelectorAll('.vfilter__btn')];
  const cards = [...document.querySelectorAll('.vgrid .vcard')];
  const more = document.querySelector('.vmore');
  const apply = (f, all) => {
    let n = 0;
    cards.forEach(c => {
      const show = (f === 'all' || c.dataset.brand === f) && (f !== 'all' || all || n++ < LIMIT);
      c.classList.toggle('is-hidden', !show);
      if (!show) { const v = c.querySelector('video'); if (v) v.pause(); }
    });
    if (more) more.hidden = !(f === 'all' && !all && cards.length > LIMIT);
  };
  bar.addEventListener('click', e => {
    const b = e.target.closest('.vfilter__btn');
    if (!b) return;
    btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    apply(b.dataset.filter, false);
  });
  if (more) more.querySelector('button').addEventListener('click', () => apply('all', true));
  apply('all', false);
})();

// Portadas de los videos de redes: se cargan recién cuando están por aparecer en pantalla
(() => {
  const vids = document.querySelectorAll('video[data-poster]');
  const set = v => { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); };
  if (!('IntersectionObserver' in window)) { vids.forEach(set); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { set(e.target); io.unobserve(e.target); } }), { rootMargin: '600px 0px' });
  vids.forEach(v => io.observe(v));
})();
