(function() {
  document.addEventListener('DOMContentLoaded', function() {
    var form = document.getElementById('cotizacion-form');
    var message = document.getElementById('form-success');
    if (!form || !message) return;

    // Only match known form options. Keep a choice made before navigating back.
    var requested = new URLSearchParams(location.search).get('servicio');
    var select = form.elements.namedItem('servicio');
    if (requested && select && !select.value) {
      var option = Array.from(select.options).find(function(item) { return item.dataset.key === requested; });
      if (option) option.selected = true;
    }

    var sending = false;
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      if (sending || !form.reportValidity()) return;
      sending = true;
      form.setAttribute('aria-busy', 'true');
      message.style.display = 'none';

      var submitBtn = form.querySelector('button[type="submit"]');
      var originalContent = submitBtn ? Array.from(submitBtn.childNodes) : [];
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
      }

      fetch(form.action, {
        method: 'POST',
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'strict-origin',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      })
      .then(function(response) {
        if (!response.ok) throw new Error('Formspree error');
        form.reset();
        message.style.display = 'block';
        message.style.background = '#f0faf4';
        message.style.borderColor = '#2ecc71';
        message.style.color = '#1a5c35';
        message.innerHTML = '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg><h3 style="margin-bottom:8px;">¡Solicitud enviada!</h3><p style="color:#2a7a4f;">Gracias. Recibimos tu solicitud y te contactaremos pronto.</p>';
      })
      .catch(function() {
        message.style.display = 'block';
        message.style.background = '#fff7f4';
        message.style.borderColor = '#E8521A';
        message.style.color = '#7a2c13';
        message.innerHTML = '<h3 style="margin-bottom:8px;">No se pudo enviar la solicitud</h3><p>No se pudo enviar la solicitud. Intenta nuevamente o escríbenos a <a href="mailto:Dualformindustries@gmail.com" style="color:#E8521A;">Dualformindustries@gmail.com</a>.</p>';
      })
      .finally(function() {
        if (message.getBoundingClientRect().top < 100) {
          message.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
        }
        sending = false;
        form.removeAttribute('aria-busy');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.replaceChildren(...originalContent);
        }
      });
    });
  });
})();
