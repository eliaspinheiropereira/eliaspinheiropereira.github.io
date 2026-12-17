(function () {
  'use strict';

  // ====== CONFIGURE AQUI ======
  var EMAIL_DESTINO = 'eliaspinheiropereiraa@gmail.com';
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
  var links = Array.prototype.slice.call(menu.querySelectorAll('a[href^="#"]'));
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

  // Formulário: valida e abre o app de e-mail do visitante com a mensagem pronta
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');

  function setStatus(tipo, texto) {
    status.className = 'form-status ' + tipo;
    status.textContent = texto;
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
    var email = form.elements.email.value.trim();
    var mensagem = form.elements.mensagem.value.trim();

    var assunto = 'Contato pelo site - ' + nome;
    var corpo = mensagem + '\n\n--\n' + nome + '\n' + email;

    window.location.href = 'mailto:' + EMAIL_DESTINO +
      '?subject=' + encodeURIComponent(assunto) +
      '&body=' + encodeURIComponent(corpo);

    setStatus('ok', 'Abrimos o seu aplicativo de e-mail com a mensagem pronta. É só clicar em enviar por lá.');
  });
})();
