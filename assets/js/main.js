(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Links de WhatsApp (CTAs) */
  $$('[data-wa]').forEach(function (a) {
    a.href = qh4WaUrl(QH4.msgCTA);
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', function () {
      qh4Push('whatsapp_click', { wa_local: a.getAttribute('data-wa') });
    });
  });

  /* Header */
  var hdr = $('.hdr');
  function onScroll() {
    if (hdr) hdr.classList.toggle('sc', window.scrollY > 40);
    var y = window.scrollY;
    var img = $('.hero-art .a1 img');
    if (img && y < window.innerHeight * 1.2) img.style.transform = 'translateY(' + (-y * 0.06) + 'px)';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Scroll reveal */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        if (e.target.classList.contains('st')) {
          var row = e.target.parentNode;
          var all = $$('.st', row);
          row.style.setProperty('--p', Math.round(((all.indexOf(e.target) + 1) / all.length) * 100) + '%');
        }
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }) : null;
  $$('.rv,.rv-img,.st').forEach(function (el, i) {
    if (io) io.observe(el); else el.classList.add('in');
  });

  $$('.hero-art .rv-img').forEach(function (el) { setTimeout(function () { el.classList.add('in'); }, 250); });

  /* Marquee: duplica o conteúdo para loop contínuo */
  var mq = $('.mq-t');
  if (mq) mq.innerHTML += mq.innerHTML;

  /* Rail de trabalhos: arrastar com mouse */
  var rail = $('.rail');
  if (rail) {
    var down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('drag');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      rail.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () { down = false; rail.classList.remove('drag'); });
    rail.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  /* Lightbox */
  var lb = $('.lb'), lbImg = lb ? $('img', lb) : null, lbCap = null;
  var catOpen = false;
  if (lb) {
    lbCap = document.createElement('p');
    lbCap.className = 'lb-cap';
    lb.appendChild(lbCap);
  }
  function openLb(src, alt, cap) {
    if (!lb) return;
    lbImg.src = src;
    lbImg.alt = alt || '';
    lbCap.textContent = cap || '';
    lb.classList.add('on');
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    lb.classList.remove('on');
    if (!catOpen) document.body.style.overflow = '';
  }
  if (lb) {
    $$('.card').forEach(function (c) {
      c.addEventListener('click', function () {
        var im = $('img', c);
        openLb(im.currentSrc || im.src, im.alt);
      });
    });
    lb.addEventListener('click', closeLb);
  }

  /* Catálogo de materiais: clicar num material da lista abre as chapas.
     Imagens em assets/img/materiais/<tipo>/<nome-sem-acento>.jpg */
  var CAT = {
    granitos: { t: 'Granitos', s: 'Granito', i: ['Branco Ceará', 'Branco Dallas', 'Branco Itaúnas', 'Cinza Andorinha', 'Cinza Corumbá', 'Preto Absoluto', 'Preto São Gabriel', 'Preto Via Láctea', 'Verde Ubatuba'] },
    marmores: { t: 'Mármores', s: 'Mármore', i: ['Bege Bahia', 'Branco Carrara', 'Branco Paraná', 'Branco Piguês', 'Crema Marfil', 'Marrom Imperador', 'Nero Marquina', 'Travertino Navona', 'Travertino Romano'] },
    quartzos: { t: 'Quartzos', s: 'Quartzo', i: ['Branco Prime', 'Branco Stellar', 'Branco Zeus', 'Calacatta', 'Calacatta Gold', 'Carrara', 'Cinza Concrete', 'Preto Stellar'] },
    quartzitos: { t: 'Quartzitos', s: 'Quartzito', i: ['Cristallo', 'Emerald Green', 'Macaubas', 'Mont Blanc', 'Patagonia', 'Perla Santana', 'Perla Venata', 'Super White', 'Taj Mahal'] },
    laminas: { t: 'Lâminas ultracompactas', s: 'Lâmina ultracompacta', i: ['Avorio', 'Calacatta', 'Calacatta Gold', 'Laurent', 'Pietra Grey', 'Statuario', 'Travertino'] }
  };
  function slug(n) {
    return n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  var cat = $('.cat'), lastFocus = null, closeCat = function () {};
  if (cat) {
    var catBox = $('.cat-box', cat), catT = $('#cat-t', cat), catTabs = $('.cat-tabs', cat),
      catGrid = $('.cat-grid', cat), catWa = $('.cat-wa', cat);

    var showCat = function (k) {
      var c = CAT[k];
      catT.textContent = c.t;
      $$('button', catTabs).forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-k') === k)); });
      catGrid.innerHTML = '';
      c.i.forEach(function (n) {
        var src = 'assets/img/materiais/' + k + '/' + slug(n) + '.jpg';
        var label = c.s + ' ' + n;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chapa';
        b.setAttribute('aria-label', 'Ampliar: ' + label);
        b.innerHTML = '<span class="ph"><img loading="lazy" decoding="async" width="900" height="675" alt=""></span><span class="nm"></span>';
        $('img', b).src = src;
        $('img', b).alt = label;
        $('.nm', b).textContent = n;
        b.addEventListener('click', function () {
          openLb(src, label, label);
          qh4Push('material_view', { material_tipo: c.t, material: n });
        });
        catGrid.appendChild(b);
      });
      catWa.href = qh4WaUrl('Olá! Vim pelo site da Marmoraria e gostaria de um orçamento em ' + c.t.toLowerCase() + '.');
      catWa.setAttribute('data-k', k);
      catBox.scrollTop = 0;
    };

    Object.keys(CAT).forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = CAT[k].t;
      b.setAttribute('data-k', k);
      b.addEventListener('click', function () { showCat(k); });
      catTabs.appendChild(b);
    });

    var openCat = function (k) {
      lastFocus = document.activeElement;
      showCat(k);
      cat.hidden = false;
      catOpen = true;
      document.body.style.overflow = 'hidden';
      $('.cat-x', cat).focus();
      qh4Push('material_open', { material_tipo: CAT[k].t });
    };
    closeCat = function () {
      cat.hidden = true;
      catOpen = false;
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };

    $$('.mat[data-cat]').forEach(function (a) {
      a.setAttribute('role', 'button');
      a.addEventListener('click', function (e) {
        e.preventDefault();
        openCat(a.getAttribute('data-cat'));
      });
    });
    $('.cat-x', cat).addEventListener('click', closeCat);
    cat.addEventListener('click', function (e) { if (e.target === cat) closeCat(); });
    catWa.addEventListener('click', function () {
      qh4Push('whatsapp_click', { wa_local: 'catalogo-' + catWa.getAttribute('data-k') });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (lb && lb.classList.contains('on')) closeLb();
    else if (catOpen) closeCat();
  });

  /* FAQ: um aberto por vez */
  $$('details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) $$('details').forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* Formulário */
  var form = $('#form-lead');
  if (form) {
    var btn = $('button[type=submit]', form);
    var started = false;
    var phone = $('#f-whats');

    function maskPhone() {
      var v = phone.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 10) v = v.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
      else if (v.length > 6) v = v.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
      else if (v.length > 2) v = v.replace(/^(\d{2})(\d*)/, '($1) $2');
      phone.value = v;
    }
    function validate() {
      btn.disabled = !form.checkValidity();
    }
    phone.addEventListener('input', maskPhone);
    form.addEventListener('input', function () {
      if (!started) { started = true; qh4Push('form_start'); }
      validate();
    });
    form.addEventListener('change', validate);
    validate();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) return;
      var d = {
        nome: $('#f-nome').value.trim(),
        whatsapp: phone.value.trim(),
        local: $('#f-local').value.trim(),
        projeto: $('#f-projeto').value,
        material: $('#f-material').value,
        mensagem: $('#f-msg').value.trim()
      };
      qh4Push('generate_lead', { projeto: d.projeto, material: d.material });
      btn.disabled = true;
      btn.firstChild.nodeValue = 'Enviando...';

      if (QH4.webhook) {
        var body = new URLSearchParams(d);
        body.append('lp', QH4.lp);
        body.append('origem', document.referrer || 'direto');
        body.append('url', location.href);
        fetch(QH4.webhook, { method: 'POST', mode: 'no-cors', body: body }).catch(function () {})
          .then(function () { location.href = 'obrigado.html'; });
      } else {
        var m = 'Olá! Vim pelo site da Marmoraria e gostaria de solicitar um orçamento.\n\n' +
          '*Nome:* ' + d.nome + '\n' +
          '*WhatsApp:* ' + d.whatsapp + '\n' +
          '*Bairro/Cidade:* ' + d.local + '\n' +
          '*Projeto:* ' + d.projeto + '\n' +
          '*Material:* ' + d.material +
          (d.mensagem ? '\n*Detalhes:* ' + d.mensagem : '');
        setTimeout(function () { location.href = qh4WaUrl(m); }, 250);
      }
    });
  }
})();
