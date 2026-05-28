/* ==========================================================
   CONTACTO.JS - Formulario de contacto con EmailJS
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    // Basic validation
    clearErrors();
    let valid = true;
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const subject = document.getElementById('contact-subject').value;
    const message = document.getElementById('contact-message').value.trim();

    if (!name) { showError('contact-name', 'El nombre es obligatorio'); valid = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('contact-email', 'Email inválido'); valid = false; }
    if (!subject) { showError('contact-subject', 'Selecciona un asunto'); valid = false; }
    if (!message || message.length < 10) { showError('contact-message', 'Mensaje muy corto (mín. 10 caracteres)'); valid = false; }

    if (!valid) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar Mensaje';
      return;
    }

    // reCAPTCHA
    let recaptchaToken = '';
    if (typeof grecaptcha !== 'undefined') {
      try {
        recaptchaToken = grecaptcha.getResponse();
      } catch {}
    }

    // Try EmailJS if available, or just simulate
    try {
      if (typeof emailjs !== 'undefined') {
        await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
          from_name: name,
          from_email: email,
          subject: subject,
          message: message,
          'g-recaptcha-response': recaptchaToken
        }, 'YOUR_USER_ID');
      }

      // Also save to Supabase
      const sb = getSupabase();
      if (sb) {
        await sb.from('contact_messages').insert({
          name, email, subject, message, created_at: new Date().toISOString()
        });
      }

      // Success
      const container = document.getElementById('toast-container');
      if (container) {
        const toast = document.createElement('div');
        toast.className = 'toast success';
        toast.textContent = 'Mensaje enviado con éxito. Te contactaremos pronto, Spartan.';
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
      } else {
        alert('Mensaje enviado con éxito.');
      }
      form.reset();
      if (typeof grecaptcha !== 'undefined') grecaptcha.reset();
    } catch (err) {
      const container = document.getElementById('toast-container');
      if (container) {
        const toast = document.createElement('div');
        toast.className = 'toast error';
        toast.textContent = 'Error al enviar. Intenta de nuevo.';
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
      }
    }

    submitBtn.disabled = false;
    submitBtn.textContent = 'Enviar Mensaje';
  });
});

function showError(fieldId, msg) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(`${fieldId}-error`);
  if (field) field.classList.add('error');
  if (error) error.textContent = msg;
}

function clearErrors() {
  document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
  document.querySelectorAll('.form-input.error, .form-textarea.error').forEach(el => el.classList.remove('error'));
}
