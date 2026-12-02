(function () {
  'use strict';

  // ====== CONFIGURE AQUI ======
  var EMAIL_DESTINO = 'eliaspinheiropereiraa@gmail.com';
  // Chave gratuita do Web3Forms (web3forms.com): gere com o seu e-mail e cole aqui
  var WEB3FORMS_KEY = '06eed867-aee0-45a0-806b-697a7a97ed68';
  // ============================

  // Menu mobile
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('menu');

  function closeMenu() {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
  }

  toggle.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });

  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  // Destaque do item de menu da seção visível
  var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { observer.observe(s); });
  }

  // Ano no rodapé
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  // Formulário: valida e envia direto para o e-mail (sem abrir o app de e-mail)
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  var btn = document.getElementById('formBtn');
  var ENDPOINT = 'https://api.web3forms.com/submit';

  function setStatus(tipo, texto) {
    status.className = 'form-status ' + tipo;
    status.textContent = texto;
  }

  function mostrarErroComAlternativa() {
    status.className = 'form-status error';
    status.textContent = 'Não foi possível enviar agora. Tente novamente ou escreva para ';
    var a = document.createElement('a');
    a.href = 'mailto:' + EMAIL_DESTINO;
    a.textContent = EMAIL_DESTINO;
    status.appendChild(a);
    status.appendChild(document.createTextNode('.'));
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // anti-spam: robôs costumam preencher o campo escondido
    if (form.elements._honey && form.elements._honey.value !== '') return;

    var campos = ['nome', 'email', 'mensagem'].map(function (id) { return form.elements[id]; });
    var valido = true;

    campos.forEach(function (c) {
      var ok = c.value.trim() !== '' && (c.type !== 'email' || /^\S+@\S+\.\S+$/.test(c.value));
      c.classList.toggle('invalid', !ok);
      if (!ok) valido = false;
    });

    if (!valido) {
      setStatus('error', 'Preencha nome, um e-mail válido e a mensagem.');
      return;
    }

    var nome = form.elements.nome.value.trim();
    if (!WEB3FORMS_KEY || WEB3FORMS_KEY === 'COLE_SUA_CHAVE_AQUI') {
      setStatus('error', 'Formulário ainda não configurado: falta colar a chave do Web3Forms no arquivo js/main.js.');
      return;
    }

    var dados = {
      access_key: WEB3FORMS_KEY,
      subject: 'Contato pelo site - ' + nome,
      from_name: 'Site Elias P. Pereira',
      name: nome,
      email: form.elements.email.value.trim(),
      message: form.elements.mensagem.value.trim()
    };

    btn.disabled = true;
    btn.textContent = 'Enviando...';
    setStatus('', 'Enviando sua mensagem...');

    // limite de tempo: se o serviço não responder em 15s, avisa o visitante
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 15000);

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(dados),
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        return res.json().then(function (body) { return { ok: res.ok, body: body }; });
      })
      .then(function (r) {
        if (r.ok && r.body.success === true) {
          setStatus('ok', 'Mensagem enviada! Responderei em breve no e-mail informado.');
          form.reset();
        } else {
          console.error('Falha no envio:', r.body);
          mostrarErroComAlternativa();
        }
      })
      .catch(function (err) {
        console.error('Erro de rede:', err);
        mostrarErroComAlternativa();
      })
      .then(function () {
        clearTimeout(timer);
        btn.disabled = false;
        btn.textContent = 'Enviar mensagem';
      });
  });
})();
