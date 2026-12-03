(function () {
  var form = document.querySelector('[data-torang-form]');
  var success = document.querySelector('[data-torang-success]');
  if (!form || !success) return;
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    form.hidden = true;
    success.classList.add('is-on');
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
