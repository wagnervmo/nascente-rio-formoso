/* Nascente do Rio Formoso — scripts do site
 * CONFIGURAÇÃO: quando o WhatsApp oficial existir, preencha WA_NUMBER
 * no formato internacional, só dígitos (ex.: '5567999999999').
 * Enquanto estiver vazio, os botões de WhatsApp levam para a página de Contato
 * e os formulários mostram a confirmação na própria página.
 */
{
  const WA_NUMBER = '';
  const WA_TEXT = 'Olá! Quero saber mais sobre a visita à Nascente do Rio Formoso.';

  const waUrl = (text) => 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text || WA_TEXT);

  // WhatsApp links
  document.querySelectorAll('[data-wa]').forEach((a) => {
    if (WA_NUMBER) { a.href = waUrl(a.dataset.wa || WA_TEXT); a.target = '_blank'; a.rel = 'noopener'; }
  });
  const fl = document.querySelector('.wa-float');
  if (fl && !WA_NUMBER) fl.remove();

  // Header state
  const hdr = document.querySelector('.hdr');
  const onScroll = () => { if (hdr && !hdr.classList.contains('light')) hdr.classList.toggle('solid', window.scrollY > 60); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const mb = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (mb && nav) {
    mb.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      hdr.classList.toggle('menu-open', open);
      mb.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      nav.classList.remove('open'); hdr.classList.remove('menu-open'); document.body.style.overflow = '';
    }));
  }

  // Reveal on scroll
  const revealObs = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  document.querySelectorAll('.reveal').forEach((el) => revealObs ? revealObs.observe(el) : el.classList.add('in'));

  // Gallery controls
  document.querySelectorAll('[data-gallery]').forEach((ctrl) => {
    const g = document.getElementById(ctrl.dataset.gallery);
    if (!g) return;
    const step = (d) => g.scrollBy({ left: d * (g.querySelector('figure')?.offsetWidth || 300) + d * 16, behavior: 'smooth' });
    ctrl.querySelector('.prev')?.addEventListener('click', () => step(-1));
    ctrl.querySelector('.next')?.addEventListener('click', () => step(1));
    g.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  });

  // Forms: monta mensagem para WhatsApp (quando houver número) ou confirma na página
  document.querySelectorAll('form[data-lead]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const data = new FormData(f);
      const lines = [];
      data.forEach((v, k) => { if (String(v).trim()) lines.push(k + ': ' + v); });
      const msg = (f.dataset.lead || 'Contato pelo site') + '\n' + lines.join('\n');
      const ok = f.querySelector('.form-ok');
      if (WA_NUMBER) {
        const a = document.createElement('a');
        a.href = waUrl(msg); a.target = '_blank'; a.rel = 'noopener';
        document.body.appendChild(a); a.click(); a.remove();
      }
      if (ok) ok.classList.add('show');
      f.querySelectorAll('input,select,textarea').forEach((el) => { if (el.type !== 'checkbox') el.value = ''; });
    });
  });

  // Blog filter
  const chips = document.querySelectorAll('.chip[data-cat]');
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    const cat = c.dataset.cat;
    document.querySelectorAll('.posts .post').forEach((p) => {
      p.style.display = (cat === 'todos' || p.dataset.cat === cat) ? '' : 'none';
    });
  }));


  // ---------- O rio: linha contínua que atravessa a página ----------
  const main = document.querySelector('main');
  if (main) {
    const NS = 'http://www.w3.org/2000/svg';
    const layer = document.createElement('div');
    layer.className = 'river';
    layer.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS(NS, 'svg');
    const mk = (cls) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', cls); svg.appendChild(p); return p; };
    const glow = mk('glow'), core = mk('core'), shine = mk('shine');
    layer.appendChild(svg);
    main.prepend(layer);
    let total = 0, startY = 0, endY = 1;

    const draw = () => {
      layer.querySelectorAll('.river-label,.spring').forEach((n) => n.remove());
      const W = main.clientWidth, H = main.offsetHeight;
      const mr = main.getBoundingClientRect();
      const relY = (el) => el.getBoundingClientRect().top - mr.top;
      const gut = Math.max(W * 0.05, 18);
      const contentLeft = Math.max(0, (W - 1240) / 2) + gut;
      const L = Math.max(9, Math.min(contentLeft * 0.5, 110));
      const R = W - L;
      const amp = Math.min(L * 0.55, 26);
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.style.height = H + 'px';
      const st = main.querySelector('[data-river-start]');
      let y = st ? relY(st) + st.offsetHeight / 2 : 40;
      let x = L;
      let d = `M ${x} ${y}`;
      const meander = (toY) => {
        let k = 0;
        while (toY - y > 420) {
          const ny = y + 360; const off = (k++ % 2 ? -amp : amp) * (x === L ? 1 : -1);
          d += ` C ${x} ${y + 120} ${x + off} ${ny - 240} ${x + off} ${ny - 180} S ${x} ${ny - 60} ${x} ${ny}`;
          y = ny;
        }
        if (toY > y) { d += ` L ${x} ${toY}`; y = toY; }
      };
      const sp = document.createElement('div'); sp.className = 'spring'; sp.innerHTML = '<i></i><i></i><i></i><b></b>';
      sp.style.left = x + 'px'; sp.style.top = y + 'px'; layer.appendChild(sp);
      startY = y;
      const edges = [...main.querySelectorAll('.edge')].map((e) => ({ t: relY(e), h: e.offsetHeight })).filter((e) => e.t > y).sort((a, b) => a.t - b.t);
      edges.forEach((e) => {
        meander(e.t);
        const nx = x === L ? R : L, my = e.t + e.h / 2, by = e.t + e.h;
        d += ` C ${x} ${my} ${nx} ${my} ${nx} ${by}`;
        x = nx; y = by;
      });
      meander(H - 2);
      endY = H;
      [glow, core, shine].forEach((p) => p.setAttribute('d', d));
      total = core.getTotalLength();
      [glow, core].forEach((p) => { p.style.strokeDasharray = total; });
      shine.style.strokeDasharray = '2 16';
      // rótulos escritos à mão
      main.querySelectorAll('[data-river-label]').forEach((el) => {
        const ly = relY(el) + 60;
        if (ly < startY) return;
        // descobre de que lado o rio está nesta altura
        let side = 'L';
        edges.forEach((e) => { if (e.t + e.h / 2 < ly) side = side === 'L' ? 'R' : 'L'; });
        const lab = document.createElement('div');
        lab.className = 'river-label' + (side === 'R' ? ' r' : '') + (el.closest('.night,.deep,.hero,.immersive,.art-hero,.clay,.waterbg') ? ' on-dark' : '');
        lab.textContent = el.dataset.riverLabel;
        lab.style.left = (side === 'L' ? L : R) + 'px'; lab.style.top = ly + 'px';
        if (W > 1100) layer.appendChild(lab);
      });
      progress();
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progress = () => {
      if (!total) return;
      if (reduce) { glow.style.strokeDashoffset = 0; core.style.strokeDashoffset = 0; return; }
      const mr = main.getBoundingClientRect();
      const reach = -mr.top + window.innerHeight * 0.8;
      const p = Math.max(0.04, Math.min(1, (reach - startY) / (endY - startY)));
      const off = total * (1 - p);
      glow.style.strokeDashoffset = off; core.style.strokeDashoffset = off;
      shine.style.opacity = 0.9;
      shine.style.clipPath = `inset(0 0 ${Math.max(0, (1 - (reach / endY)) * 100)}% 0)`;
    };
    let raf = 0;
    window.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(progress); }, { passive: true });
    const riverRO = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); });
    riverRO.observe(main);
    window.addEventListener('load', draw);
    draw();
  }


  // ---------- Seção da marca: partes interativas ----------
  const stage = document.querySelector('.logo-stage');
  if (stage) {
    const parts = [...stage.querySelectorAll('.lp')];
    let timer = null, idx = -1, touched = false;
    const set = (k) => { stage.dataset.active = k; parts.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.part === k))); };
    parts.forEach((b) => {
      b.addEventListener('click', () => { touched = true; clearInterval(timer); set(b.dataset.part); });
      b.addEventListener('mouseenter', () => { if (window.matchMedia('(hover:hover)').matches) { touched = true; clearInterval(timer); set(b.dataset.part); } });
    });
    stage.addEventListener('mouseleave', () => { if (touched && window.matchMedia('(hover:hover)').matches) set(''); });
    // setas: do cartão até a parte da logo
    const svgA = stage.querySelector('.lp-arrows');
    const sym = stage.querySelector('.lp-symbol');
    const targets = { green: [0.2, 0.42], blue: [0.6, 0.7], orange: [0.8, 0.42] };
    const drawArrows = () => {
      if (!svgA || !sym || getComputedStyle(svgA).display === 'none') return;
      const sr = stage.getBoundingClientRect(), yr = sym.getBoundingClientRect();
      svgA.setAttribute('viewBox', `0 0 ${sr.width} ${sr.height}`);
      parts.forEach((b) => {
        const k = b.dataset.part, path = svgA.querySelector('.ar-' + k);
        if (!path) return;
        const br = b.getBoundingClientRect();
        const left = br.left + br.width / 2 < yr.left + yr.width / 2;
        const x1 = (left ? br.right + 10 : br.left - 10) - sr.left, y1 = br.top + br.height / 2 - sr.top;
        const x2 = yr.left + yr.width * targets[k][0] - sr.left, y2 = yr.top + yr.height * targets[k][1] - sr.top;
        const dx = x2 - x1, dy = y2 - y1;
        const c1x = x1 + dx * 0.45, c1y = y1 - 40 + (k === 'blue' ? 60 : 0), c2x = x2 - dx * 0.35, c2y = y2 + (k === 'orange' ? -50 : 40);
        path.setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)} C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${(x2 - Math.sign(dx) * 14).toFixed(1)} ${y2.toFixed(1)}`);
        const L = path.getTotalLength(); path.style.strokeDasharray = L; if (!stage.classList.contains('drawn')) path.style.strokeDashoffset = L; else path.style.strokeDashoffset = 0;
      });
    };
    const arrowRO = new ResizeObserver(drawArrows); arrowRO.observe(stage);
    window.addEventListener('load', drawArrows);
    const cycle = () => { idx = (idx + 1) % parts.length; set(parts[idx].dataset.part); };
    const stageObs = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          stage.classList.add('drawn'); svgA && svgA.querySelectorAll('.ar').forEach((pp) => { pp.style.strokeDashoffset = 0; });
          if (!touched && !timer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setTimeout(cycle, 1400); timer = setInterval(() => { if (!touched) cycle(); }, 3600); }
        } else if (timer) { clearInterval(timer); timer = null; if (!touched) set(''); }
      });
    }, { threshold: 0.35 });
    stageObs.observe(stage);
  }

  // ---------- História: paradas do caminho ----------
  const stopLinks = document.querySelectorAll('.stop-nav a');
  if (stopLinks.length) {
    const stopObs = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) stopLinks.forEach((a) => a.classList.toggle('on', a.dataset.stop === e.target.dataset.stop)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.stop').forEach((s) => stopObs.observe(s));
  }

  // Ano no rodapé
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
}
