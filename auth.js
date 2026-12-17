'use strict';

// Usuario de prueba: autenticación simulada del lado del navegador.
// También guarda el nivel (institución) elegido después del login.
(() => {
  const usuarioMock = Object.freeze({ usuario: 'antoniotoro', password: '7925' });
  const claveSesion = 'sucda.sesion.mock';
  const claveNivel = 'sucda.nivel';
  const NIVELES = Object.freeze({
    jardin: Object.freeze({ label: 'Nivel Inicial', sub: 'Jardín', logo: 'images/logoJard.png' }),
    primaria: Object.freeze({ label: 'Nivel Primario', sub: 'Primaria', logo: 'images/logoPrim.png' }),
    secundaria: Object.freeze({ label: 'Nivel Secundario', sub: 'Secundaria', logo: 'images/logoSecu.png' }),
  });
  const script = document.currentScript;
  const base = new URL('.', script.src);
  const loginUrl = new URL('login.html', base).href;
  const indexUrl = new URL('index.html', base).href;
  const seleccionUrl = new URL('pages/seleccion.html', base).href;
  // Páginas restringidas a ciertos niveles: <script src="auth.js" data-niveles="secundaria">
  const nivelesPermitidos = (script.dataset.niveles || '').split(/[\s,]+/).filter(Boolean);

  function tieneSesion() {
    try {
      return JSON.parse(sessionStorage.getItem(claveSesion) || 'null')?.usuario === usuarioMock.usuario;
    } catch { return false; }
  }
  function nivelActual() {
    try {
      const nivel = sessionStorage.getItem(claveNivel);
      return Object.hasOwn(NIVELES, nivel) ? nivel : null;
    } catch { return null; }
  }

  window.SucdaAuth = {
    NIVELES,
    ingresar(usuario, password) {
      if (usuario.trim() !== usuarioMock.usuario || password !== usuarioMock.password) return false;
      sessionStorage.setItem(claveSesion, JSON.stringify({ usuario: usuarioMock.usuario }));
      sessionStorage.removeItem(claveNivel);
      window.location.replace(seleccionUrl);
      return true;
    },
    salir() {
      sessionStorage.removeItem(claveSesion);
      sessionStorage.removeItem(claveNivel);
      window.location.replace(loginUrl);
    },
    nivel: nivelActual,
    elegirNivel(nivel) {
      if (!Object.hasOwn(NIVELES, nivel)) return;
      sessionStorage.setItem(claveNivel, nivel);
      window.location.href = indexUrl;
    },
    // Ruta del logo del nivel, relativa a la página actual.
    logoNivel(nivel = nivelActual()) {
      return nivel ? new URL(NIVELES[nivel].logo, base).href : '';
    },
  };

  const ruta = window.location.pathname;
  const esLogin = ruta === new URL(loginUrl).pathname;
  const esSeleccion = ruta === new URL(seleccionUrl).pathname;
  function redirigir(url) {
    document.documentElement.style.visibility = 'hidden';
    window.location.replace(url);
  }
  function comprobarAcceso() {
    const nivel = nivelActual();
    if (!esLogin && !tieneSesion()) redirigir(loginUrl);
    else if (esLogin && tieneSesion()) redirigir(nivel ? indexUrl : seleccionUrl);
    else if (!esLogin && !esSeleccion && !nivel) redirigir(seleccionUrl);
    else if (nivelesPermitidos.length && !nivelesPermitidos.includes(nivel)) redirigir(indexUrl);
    else document.documentElement.style.visibility = '';
  }
  comprobarAcceso();
  window.addEventListener('pageshow', comprobarAcceso);
})();
