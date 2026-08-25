// Cold Sun shared nav behavior — header solidify, hamburger drawer,
// desktop dropdown hover with debounced close, FAQ accordion toggle.
(function () {
  var header = document.querySelector('.site-header');
  if (header && header.dataset.transparent === 'true') {
    var onScroll = function () {
      if (window.scrollY > 40) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var hamburger = document.querySelector('.hamburger');
  var drawer = document.querySelector('.mobile-drawer');
  if (hamburger && drawer) {
    hamburger.addEventListener('click', function () {
      var open = drawer.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
  }

  var closeTimers = new WeakMap();
  document.querySelectorAll('.nav-links > li').forEach(function (item) {
    var panel = item.querySelector('.dropdown-panel');
    if (!panel) return;
    item.addEventListener('mouseenter', function () {
      clearTimeout(closeTimers.get(item));
      panel.classList.add('open');
    });
    item.addEventListener('mouseleave', function () {
      var t = setTimeout(function () {
        panel.classList.remove('open');
      }, 120);
      closeTimers.set(item, t);
    });
  });

  document.querySelectorAll('.faq-item').forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) {
        item.closest('.faq-shell').querySelectorAll('.faq-item').forEach(function (other) {
          if (other !== item) other.open = false;
        });
      }
    });
  });
})();
