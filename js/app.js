/* Estofados Assmann · interações do site */
(() => {
  const WA = '5545998067992';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wa = m => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const CAT = window.AS_CAT, byId = Object.fromEntries(CAT.map(p => [p.id, p])), TEC = window.AS_TEC;
  const src = n => `assets/cat/${n}.jpg`;

  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $('#yr').textContent = new Date().getFullYear();
  const band = $('#band'); band.innerHTML += band.innerHTML;

  /* ---------- cabeçalho ---------- */
  const hdr = $('#hdr'), nav = $('#nav'), bg = $('#burger');
  const menu = o => { nav.classList.toggle('open', o); bg.setAttribute('aria-expanded', o); };
  bg.addEventListener('click', () => menu(!nav.classList.contains('open')));
  const photo = $('#abtImg');
  const onScroll = () => {
    hdr.classList.toggle('on', scrollY > 20); $('.fab').classList.toggle('off', scrollY < innerHeight * .5);
    const r = photo.parentElement.getBoundingClientRect();
    photo.style.transform = `translateY(${Math.max(-3, Math.min(3, ((r.top + r.height / 2) / innerHeight - .5) * -7))}%)`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const navIo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('a', nav).forEach(a => a.classList.toggle('act', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('a', nav).forEach(a => { a.addEventListener('click', () => menu(false)); const s = $(a.hash); if (s) navIo.observe(s); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  $$('.rv').forEach(el => io.observe(el));

  /* ---------- janelas (foco e tecla Esc) ---------- */
  let back = null, openEl = null;
  const pauseAll = () => $$('video.pv').forEach(v => v.pause());
  const playAll = () => $$('video.pv').forEach(v => v.play().catch(() => {}));
  const show = el => {
    if (openEl) openEl.hidden = true; else back = document.activeElement;
    openEl = el; el.hidden = false; document.body.style.overflow = 'hidden'; pauseAll(); $('.x', el).focus();
  };
  const hide = () => {
    if (!openEl) return; const el = openEl; openEl = null; el.hidden = true; document.body.style.overflow = '';
    if (el.id === 'vm') { $('#vmBox').innerHTML = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    if (back) back.focus(); playAll();
  };
  $$('.md,.dw').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.closest('.x')) hide(); }));
  addEventListener('keydown', e => {
    if (!openEl) return;
    if (e.key === 'Escape') hide();
    if (e.key !== 'Tab') return;
    const f = $$('button,a[href],input,video,iframe', openEl || document).filter(x => x.offsetParent); if (!f.length) return;
    const a = f[0], z = f[f.length - 1]; // mantém o foco dentro da janela
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* ---------- tecidos do topo ---------- */
  const swatches = (el, cb) => {
    el.innerHTML = TEC.map(([n, c], i) => `<button type="button" style="--c:${c}" aria-label="Tecido ${n}" title="${n}" aria-pressed="${!i}"></button>`).join('');
    $$('button', el).forEach((b, i) => b.addEventListener('click', () => { $$('button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); cb(TEC[i]); }));
  };
  swatches($('#heroSw'), ([n, c]) => {
    document.documentElement.style.setProperty('--fab', c); $('#heroTec').textContent = n;
    dispatchEvent(new CustomEvent('as:tecido', { detail: c }));
  });

  /* ---------- lista de orçamento ---------- */
  const KEY = 'assmann-lista';
  let list = []; try { list = JSON.parse(localStorage.getItem(KEY) || '[]').filter(i => byId[i]); } catch (e) { list = []; }
  function drawList(bump) {
    $('#lstN').textContent = list.length; $('#lst').setAttribute('aria-label', `Minha lista: ${list.length} ${list.length === 1 ? 'item' : 'itens'}`);
    if (bump) { const b = $('#lst'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    $$('[data-add]').forEach(b => {
      const on = list.includes(b.dataset.add), n = byId[b.dataset.add].n; b.setAttribute('aria-pressed', on);
      if (b.classList.contains('add')) b.setAttribute('aria-label', on ? `Tirar ${n} da lista` : `Pôr ${n} na lista`); else b.textContent = on ? 'Tirar da lista' : 'Pôr na minha lista';
    });
    $('#dwUl').innerHTML = list.map(i => `<li><img src="${src(i)}" alt=""><div><b>${esc(byId[i].n)}</b><br><small>${esc(byId[i].l)}</small></div><button type="button" data-rm="${i}" aria-label="Tirar ${esc(byId[i].n)}">Tirar</button></li>`).join('') || '<li class="empty">Sua lista está vazia. Toque no + das peças de que gostou e peça o orçamento de todas juntas.</li>';
    $('#dwWa').hidden = !list.length;
    $('#dwWa').href = wa(`Olá, Assmann! Montei esta lista no site e quero um orçamento:\n\n${list.map(i => `• ${byId[i].l}: ${byId[i].n}`).join('\n')}\n\nMinha cidade: `);
  }
  const toggle = id => {
    list = list.includes(id) ? list.filter(i => i !== id) : [...list, id];
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* navegação privada: a lista vale só nesta visita */ }
    drawList(true);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]'), r = e.target.closest('[data-rm]'), p = e.target.closest('[data-prod]');
    if (a) toggle(a.dataset.add); else if (r) { toggle(r.dataset.rm); $('#dw .x').focus(); } else if (p) product(p.dataset.prod);
  });
  $('#lst').addEventListener('click', () => show($('#dw')));

  /* ---------- catálogo ---------- */
  const PLUS = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const FIRST = 13; let line = '', term = '', all = false;
  const chips = $('#chips');
  chips.innerHTML = ['', ...window.AS_LINHAS].map(l => `<button type="button" data-l="${l}" aria-pressed="${!l}">${l || 'Tudo'}<small>${l ? CAT.filter(p => p.l === l).length : CAT.length}</small></button>`).join('');
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; line = b.dataset.l; $$('button', chips).forEach(x => x.setAttribute('aria-pressed', x === b)); drawCat(); });
  $('#q').addEventListener('input', e => { term = plain(e.target.value.trim()); drawCat(); });
  const card = (p, free) => `<article class="card${p.big && free ? ' big' : ''}${p.fit === 'g' ? ' cz' : ''}">
      <button type="button" class="ph${p.fit === 'c' ? ' cut' : ''}${p.b ? ' two' : ''}" data-prod="${p.id}" aria-label="Ver ${esc(p.n)}"><img src="${src(p.id)}" alt="${esc(p.l)}: ${esc(p.n)}" loading="lazy">${p.b ? `<img src="${src(p.b)}" alt="" loading="lazy">` : ''}</button>
      <div class="tx"><div><h3>${esc(p.n)}</h3><p>${esc(p.l)}${p.m ? ' · com medidas' : ''}</p></div><button type="button" class="add" data-add="${p.id}">${PLUS}</button></div></article>`;
  function drawCat() {
    const hit = CAT.filter(p => (!line || p.l === line) && (!term || term.split(/\s+/).every(w => plain(`${p.n} ${p.l} ${p.d}`).includes(w))));
    const free = !line && !term, cut = !all && free ? hit.slice(0, FIRST) : hit;
    $('#grid').innerHTML = (cut.length ? cut.map(p => card(p, free)).join('') + (all && free ? `<a class="sob" target="_blank" rel="noopener" href="${wa('Olá, Assmann! Quero uma peça sob medida.')}"><b>Não achou? A fábrica faz.</b><span>Mande a medida e uma foto do ambiente pelo WhatsApp.</span></a>` : '') : '')
      || `<div class="none"><h3>Não achamos esse modelo aqui</h3><p>A Assmann também fabrica sob medida. Conte o que você procura.</p><a class="btn wa" target="_blank" rel="noopener" href="${wa(`Olá, Assmann! Procurei "${$('#q').value}" no site e não achei. Vocês fazem?`)}">Perguntar no WhatsApp</a></div>`;
    $('#more').hidden = cut.length === hit.length;
    $('#catN').textContent = `${hit.length} ${hit.length === 1 ? 'modelo' : 'modelos'}`;
    drawList();
  }
  $('#more button').addEventListener('click', () => { all = true; drawCat(); });
  drawCat();

  function product(id) {
    const p = byId[id], m = p.m;
    $('#pdBox').innerHTML = `<button type="button" class="x" aria-label="Fechar">×</button>
      <div class="pd-i${p.fit === 'g' ? ' cz' : ''}"${p.fit ? '' : ` style="--bgi:url(../${src(p.id)})"`}><img id="pdImg" src="${src(p.id)}" alt="${esc(p.n)}">${p.b ? `<div class="th">${[p.id, p.b].map((b, i) => `<button type="button" data-th="${b}" aria-label="Foto ${i + 1}"><img src="${src(b)}" alt=""></button>`).join('')}</div>` : ''}</div>
      <div class="pd-t"><h2 id="pdT">${esc(p.n)}</h2><p>${esc(p.d)}</p>
      ${m ? `<table><thead><tr>${m.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${m.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="note">Medidas e tecido são combinados no orçamento.</p>'}
      <a class="btn wa full" target="_blank" rel="noopener" href="${wa(`Olá, Assmann! Vi no site "${p.n}" (${p.l}) e quero um orçamento.`)}">Pedir orçamento</a>
      <button type="button" class="btn line full" data-add="${p.id}"></button></div>`;
    $$('[data-th]', $('#pdBox')).forEach(b => b.addEventListener('click', () => { $('#pdImg').src = src(b.dataset.th); }));
    drawList(); show($('#pd'));
  }

  /* ---------- foto ou vídeo em tela cheia, sem sair do site ---------- */
  function viewer({ img, reel, title }) {
    $('#vmBox').innerHTML = img ? `<img src="${img}" alt="${esc(title)}">`
      : reel.v ? `<video src="assets/v/f/${reel.code}.mp4" poster="assets/v/p/${reel.code}.jpg" controls autoplay playsinline></video>`
        : `<iframe src="https://www.instagram.com/reel/${reel.code}/embed/" title="${esc(title)}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    $('#vmT').textContent = title; $('#vmWa').href = wa(`Olá, Assmann! Vi no site "${title}" e quero algo parecido.`);
    show($('#vm'));
    const v = $('#vmBox video'); if (!v) return;
    if ($('#vm').requestFullscreen) $('#vm').requestFullscreen().catch(() => {});
    v.play().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && openEl && openEl.id === 'vm') hide(); });
  // regra do dono: as prévias tocam desde a abertura da página; o observador só retoma se o navegador tiver pausado
  const vis = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !openEl) e.target.play().catch(() => {}); }), { rootMargin: '200px' });

  /* ---------- coleção: carrossel 3D que gira sem parar ---------- */
  (() => {
    const ring = $('#ring'), R = window.AS_RING.map(i => byId[i]), N = R.length; let cur = 0, timer, x0 = null, moved = false;
    ring.innerHTML = R.map(p => `<button type="button" class="it" aria-label="${esc(p.n)}"><img src="${src(p.id)}" alt="" loading="lazy" draggable="false"></button>`).join('');
    const its = $$('.it', ring);
    const lay = () => {
      const w = ring.clientWidth;
      its.forEach((el, i) => {
        let k = ((i - cur) % N + N) % N; if (k > N / 2) k -= N; const a = Math.abs(k);
        el.style.transform = `translate3d(${Math.sign(k) * Math.min(a, 3) * Math.min(w * .27, 330)}px,0,${-a * 190}px) rotateY(${Math.max(-48, Math.min(48, -k * 24))}deg)`;
        el.style.opacity = a > 2 ? 0 : 1; el.style.zIndex = 10 - a; el.style.filter = a ? `brightness(${1 - a * .16})` : ''; el.tabIndex = a ? -1 : 0; el.style.pointerEvents = a > 2 ? 'none' : '';
      });
      $('#rT').textContent = R[cur].n; $('#rP').textContent = R[cur].l;
    };
    const auto = () => { clearInterval(timer); timer = setInterval(() => { if (!openEl) { cur = (cur + 1) % N; lay(); } }, 3600); };
    const go = n => { cur = (cur + n + N) % N; lay(); auto(); };
    ring.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
    addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { moved = true; go(d < 0 ? 1 : -1); } });
    its.forEach((el, i) => el.addEventListener('click', () => { if (moved) return; if (i === cur) product(R[i].id); else { cur = i; lay(); auto(); } }));
    $('#rPrev').addEventListener('click', () => go(-1)); $('#rNext').addEventListener('click', () => go(1));
    addEventListener('resize', lay); lay(); auto();
  })();

  /* ---------- esteira de fotos e vídeos ---------- */
  function belt(reels) {
    const items = window.AS_CASAS.map(([i, t]) => ({ img: src(i), title: t }));
    reels.forEach((r, i) => items.splice(1 + i * 4, 0, { reel: r, title: r.title }));
    const el = $('#belt'), view = $('#beltV');
    const media = it => !it.reel ? `<img src="${it.img}" alt="" draggable="false">`
      : it.reel.v ? `<video class="pv" muted autoplay loop playsinline preload="auto" poster="assets/v/p/${it.reel.code}.jpg" src="assets/v/p/${it.reel.code}.mp4"></video>`
        : `<img src="assets/reels/${it.reel.code}.jpg" alt="" draggable="false">`;
    el.innerHTML = items.map((it, i) => `<button type="button" class="vc${it.reel ? ' v' : ''}" data-i="${i}" aria-label="${it.reel ? 'Assistir' : 'Ampliar'}: ${esc(it.title)}"><span>${media(it)}</span><p>${esc(it.title)}</p></button>`).join('').repeat(2);
    $$('.vc', el).slice(items.length).forEach(b => { b.tabIndex = -1; b.setAttribute('aria-hidden', true); });
    $$('video.pv', el).forEach(v => { v.muted = true; v.play().catch(() => {}); vis.observe(v); });
    let pos = 0, x0 = null, p0 = 0, moved = false, last = 0;
    $$('.vc', el).forEach(b => b.addEventListener('click', () => { if (!moved) viewer(items[+b.dataset.i]); }));
    view.addEventListener('pointerdown', e => { x0 = e.clientX; p0 = pos; moved = false; });
    addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 6) moved = true; pos = p0 - d; });
    const end = () => { x0 = null; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
    requestAnimationFrame(function tick(t) {
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (x0 === null && !openEl) pos += 40 * dt;
      const half = (el.scrollWidth + 16) / 2;
      el.style.transform = `translate3d(${-(((pos % half) + half) % half)}px,0,0)`; requestAnimationFrame(tick);
    });
  }
  fetch('data/reels.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))).catch(() => window.AS_REELS).then(belt);

  /* ---------- grade das redes ---------- */
  $('#ig').innerHTML = ['CZuyge5vJ_Y', 'CiZ3H2tOZvI', 'CnE16EAOr8E', 'CSXKC3WLJTY', 'CelXKD2N_o6', 'Ch7ozGFOhYo', 'CanHv5ROATY', 'CScXyhalD_H'].map(c => `<li><button type="button" data-ig="${c}" aria-label="Ampliar foto do Instagram"><img src="assets/reels/${c}.jpg" alt="" loading="lazy"></button></li>`).join('');
  $$('[data-ig]').forEach(b => b.addEventListener('click', () => viewer({ img: `assets/reels-l/${b.dataset.ig}.jpg`, title: 'Foto do Instagram da Assmann' })));

  /* ---------- monte o seu ---------- */
  (() => {
    const c = window.AS_CFG = { tipo: 'reto', w: 240, cor: TEC[0][1], tec: TEC[0][0] };
    const names = { reto: 'reto', retratil: 'retrátil', chaise: 'com chaise' }, m = n => (n / 100).toFixed(2).replace('.', ',') + ' m';
    const wEl = $('#cW'), pEl = $('#cP'), fit = $('#cFit');
    const check = wall => {
      if (!(wall > 0)) return ['', 'Digite a medida da parede para ver se cabe.'];
      const s = Math.round(wall - c.w);
      if (s < 0) return ['no', `Passa ${-s} cm da parede. Diminua a largura do sofá.`];
      return ['ok', s < 2 ? 'Cabe justo, de ponta a ponta.' : `Cabe. Sobram ${s} cm (${Math.round(s / 2)} cm de cada lado).`];
    };
    const upd = () => {
      c.w = +wEl.value; $('#cWo').textContent = m(c.w); $('#cOut').textContent = `Sofá ${names[c.tipo]} · ${m(c.w)}`;
      const raw = parseFloat(pEl.value.replace(',', '.')), wall = raw > 20 ? raw : raw * 100; // aceita metros ou centímetros
      const [cls, txt] = check(wall); fit.className = `fit ${cls}`; fit.textContent = txt;
      $('#cWa').href = wa(`Olá, Assmann! Montei um sofá no site e quero um orçamento:\n\n• Modelo: ${names[c.tipo]}\n• Largura: ${m(c.w)}\n• Cor: ${c.tec}${wall > 0 ? `\n• Parede: ${m(wall)}` : ''}\n\nMinha cidade: `);
      dispatchEvent(new CustomEvent('as:cfg', { detail: { ...c } }));
    };
    $$('#cTipo button').forEach(b => b.addEventListener('click', () => { c.tipo = b.dataset.t; $$('#cTipo button').forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); }));
    swatches($('#cSw'), ([n, h]) => { c.cor = h; c.tec = n; $('#cTec').textContent = n; upd(); });
    wEl.addEventListener('input', upd); pEl.addEventListener('input', upd); upd();
  })();

  /* ---------- copiar, mapa e formulário ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copiado'; } catch (e) { b.textContent = 'Não deu para copiar'; }
    setTimeout(() => { b.textContent = 'Copiar'; }, 1800);
  }));
  const mio = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; mio.disconnect(); const f = $('#map iframe'); f.src = f.dataset.src; }, { rootMargin: '400px' }); mio.observe($('#map'));
  const qf = $('#qf');
  qf.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('[required]', qf).filter(i => { const b = !i.value.trim(); i.closest('label').classList.toggle('bad', b); return b; });
    $('#qErr').textContent = bad.length ? 'Preencha nome, cidade e o que você procura.' : ''; if (bad.length) { bad[0].focus(); return; }
    const f = Object.fromEntries(new FormData(qf));
    window.open(wa(['Olá, Assmann! Quero um orçamento.\n', `Nome: ${f.nome}`, `Cidade: ${f.cidade}`, `Procuro: ${f.peca}`, f.medida && `Medida: ${f.medida}`, f.msg && `\n${f.msg}`].filter(Boolean).join('\n')), '_blank', 'noopener');
  });

  /* ---------- aberto agora: segunda a sexta, 8h às 18h, horário de Brasília ---------- */
  const open = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const o = !['Sat', 'Sun'].includes(p.weekday) && +p.hour >= 8 && +p.hour < 18;
    $$('.badge').forEach(b => { b.textContent = o ? 'Aberto agora' : 'Fechado agora'; b.classList.toggle('off', !o); });
  };
  open(); setInterval(open, 60000);
})();
