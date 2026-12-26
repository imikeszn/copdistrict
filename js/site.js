(function () {
  var button = document.querySelector('.menu-btn');
  var body = document.body;

  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  button.addEventListener('click', function () {
    setMenu(!body.classList.contains('menu-open'));
  });
  document.querySelectorAll('.overlay a, .bar a').forEach(function (link) {
    link.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) {
      setMenu(false);
      button.focus();
    }
  });
  window.matchMedia('(min-width: 60.01rem)').addEventListener('change', function () { setMenu(false); });

  // Service times card: once closed, it stays closed until the browser tab is closed.
  var card = document.querySelector('.times-card');
  if (card) {
    try { card.hidden = sessionStorage.getItem('times-closed') === 'yes'; } catch (e) {}
    card.querySelector('button').addEventListener('click', function () {
      card.hidden = true;
      try { sessionStorage.setItem('times-closed', 'yes'); } catch (e) {}
    });
    // Step aside at the footer so the card never covers the social links.
    new IntersectionObserver(function (entries) {
      card.classList.toggle('aside', entries[0].isIntersecting);
    }).observe(document.querySelector('.foot-end'));
  }

  // Homepage slideshow. It starts paused for visitors who ask their device for less motion.
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slides img'));
  var toggle = document.querySelector('.slides-toggle');
  if (toggle && slides.length > 1) {
    var current = 0;
    var timer = null;
    var next = function () {
      var to = (current + 1) % slides.length;
      if (document.hidden || !slides[to].complete || !slides[to].naturalWidth) return;
      slides[current].classList.remove('on');
      slides[current].setAttribute('aria-hidden', 'true');
      slides[to].classList.add('on');
      slides[to].removeAttribute('aria-hidden');
      current = to;
    };
    var play = function (on) {
      clearInterval(timer);
      timer = on ? setInterval(next, 6000) : null;
      toggle.classList.toggle('paused', !on);
      toggle.setAttribute('aria-label', on ? 'Pause slideshow' : 'Play slideshow');
    };
    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      var start = !timer;
      play(start);
      if (start) next();
    });
    play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // Arrow buttons for the next-steps row.
  var steps = document.querySelector('.steps');
  if (steps) {
    var arrows = document.querySelectorAll('.arrows button');
    var update = function () {
      arrows[0].disabled = steps.scrollLeft < 8;
      arrows[1].disabled = steps.scrollLeft + steps.clientWidth > steps.scrollWidth - 8;
    };
    arrows.forEach(function (arrow, i) {
      arrow.addEventListener('click', function () {
        steps.scrollBy({ left: (i ? 1 : -1) * (steps.children[1].offsetLeft - steps.children[0].offsetLeft),
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    });
    steps.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // The contact form opens the visitor's own email app with the message filled in.
  var form = document.querySelector('#contact-form');
  if (!form) return;
  var topic = new URLSearchParams(location.search).get('topic');
  var option = topic && form.topic.querySelector('option[data-topic="' + CSS.escape(topic) + '"]');
  if (option) option.selected = true;

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var lines = [form.message.value, '', 'Name: ' + form.name.value];
    if (form.phone.value) lines.push('Phone: ' + form.phone.value);
    location.href = 'mailto:cop.ridistrict@gmail.com?subject=' +
      encodeURIComponent('Website: ' + form.topic.value) +
      '&body=' + encodeURIComponent(lines.join('\r\n'));
    form.querySelector('[role="status"]').textContent =
      'Your message is ready in your email app. Press send there to finish. If nothing opened, write to cop.ridistrict@gmail.com.';
  });
})();
