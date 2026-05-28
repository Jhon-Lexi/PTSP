/* ==========================================================
   AUTH-FORMS.JS - Manejo de formularios de autenticación
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Login Form
  const loginForm = document.getElementById('login-form');
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const btn = loginForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Ingresando...';

    try {
      await Auth.login(email, password);
      const toast = document.getElementById('toast-container');
      if (toast) {
        toast.innerHTML = `<div class="toast success">Bienvenido, Spartan. Inicio de sesión exitoso.</div>`;
      }
      setTimeout(() => {
        window.location.href = Auth.isAdmin ? '../admin/dashboard.html' : '../index.html';
      }, 500);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Ingresar';
      const toast = document.getElementById('toast-container');
      if (toast) {
        toast.innerHTML = `<div class="toast error">Error: ${err.message}</div>`;
        setTimeout(() => toast.innerHTML = '', 4000);
      }
    }
  });

  // Register Form
  const registerForm = document.getElementById('register-form');
  registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    const btn = registerForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Registrando...';

    if (password !== confirm) {
      btn.disabled = false;
      btn.textContent = 'Crear Cuenta';
      const toast = document.getElementById('toast-container');
      if (toast) {
        toast.innerHTML = `<div class="toast error">Las contraseñas no coinciden.</div>`;
        setTimeout(() => toast.innerHTML = '', 4000);
      }
      return;
    }

    if (password.length < 6) {
      btn.disabled = false;
      btn.textContent = 'Crear Cuenta';
      const toast = document.getElementById('toast-container');
      if (toast) {
        toast.innerHTML = `<div class="toast error">La contraseña debe tener al menos 6 caracteres.</div>`;
        setTimeout(() => toast.innerHTML = '', 4000);
      }
      return;
    }

    try {
      await Auth.register(email, password, { full_name: name });
      window.location.href = 'verify.html';
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Crear Cuenta';
      const toast = document.getElementById('toast-container');
      if (toast) {
        toast.innerHTML = `<div class="toast error">Error: ${err.message}</div>`;
        setTimeout(() => toast.innerHTML = '', 4000);
      }
    }
  });

  // Recovery Form
  const recoveryForm = document.getElementById('recovery-form');
  recoveryForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('recovery-email').value.trim();
    const btn = recoveryForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Enviando...';

    try {
      await Auth.sendPasswordReset(email);
      const toast = document.getElementById('toast-container');
      if (toast) {
        toast.innerHTML = `<div class="toast success">Revisa tu correo para restablecer tu contraseña.</div>`;
      }
      btn.textContent = 'Enlace Enviado';
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Enviar Enlace';
      const toast = document.getElementById('toast-container');
      if (toast) {
        toast.innerHTML = `<div class="toast error">Error: ${err.message}</div>`;
        setTimeout(() => toast.innerHTML = '', 4000);
      }
    }
  });
});
