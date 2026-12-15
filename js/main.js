const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const form = document.querySelector('#contact-form');
const statusEl = document.querySelector('#form-status');
const submitBtn = document.querySelector('#submit-btn');

if (form && statusEl && submitBtn) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    statusEl.className = 'form-status';
    statusEl.textContent = 'Enviando consulta...';
    submitBtn.disabled = true;

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.error || 'No se pudo enviar la consulta.');
      }

      statusEl.className = 'form-status ok';
      statusEl.textContent = '¡Consulta enviada con éxito! Nos pondremos en contacto a la brevedad.';
      form.reset();
      if (window.turnstile) {
        window.turnstile.reset();
      }
    } catch (error) {
      statusEl.className = 'form-status error';
      statusEl.textContent = error.message || 'Ocurrió un error al enviar. Intentá nuevamente.';
    } finally {
      submitBtn.disabled = false;
      statusEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
}
