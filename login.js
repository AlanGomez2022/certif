'use strict';

async function animarEntrada() {
  const pagina = document.querySelector('.login-page');
  const splash = document.querySelector('.login-splash');
  const logo = splash.querySelector('img');
  pagina.inert = true;
  try {
    // Mostrar el logo gradualmente y luego trasladarlo al formulario.
    await logo.decode().catch(() => {});
    await logo.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 1000,
      easing: 'ease-in-out',
      fill: 'forwards',
    }).finished;
    const origen = logo.getBoundingClientRect();
    const destino = document.querySelector('.login-logo').getBoundingClientRect();
    document.body.classList.add('logo-moving');
    const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fotogramas = reducirMovimiento
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
        { transform: 'translate(0, 0) scale(1)' },
        { transform: `translate(${destino.left - origen.left}px, ${destino.top - origen.top}px) scale(${destino.width / origen.width})` },
      ];
    await logo.animate(fotogramas, {
      duration: reducirMovimiento ? 150 : 1000,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    }).finished;
  } finally {
    document.body.classList.remove('login-intro', 'logo-moving');
    splash.remove();
    pagina.inert = false;
    document.getElementById('usuario').focus({ preventScroll: true });
  }
}

animarEntrada().catch(() => {});

document.getElementById('login-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const error = document.getElementById('login-error');
  error.textContent = '';
  try {
    const correcto = SucdaAuth.ingresar(document.getElementById('usuario').value,
      document.getElementById('password').value);
    if (!correcto) error.textContent = 'Usuario o contraseña incorrectos.';
  } catch {
    error.textContent = 'Habilitá el almacenamiento del navegador para iniciar sesión.';
  }
});
