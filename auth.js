'use strict';

// Usuario de prueba: autenticación simulada del lado del navegador.
(() => {
  const usuarioMock = Object.freeze({ usuario: 'antoniotoro', password: '7925' });
  const claveSesion = 'sucda.sesion.mock';
  const base = new URL('.', document.currentScript.src);
  const loginUrl = new URL('login.html', base).href;
  const indexUrl = new URL('index.html', base).href;
  function tieneSesion() {
    try {
      return JSON.parse(sessionStorage.getItem(claveSesion) || 'null')?.usuario === usuarioMock.usuario;
    } catch { return false; }
  }
  window.SucdaAuth = {
    ingresar(usuario, password) {
      if (usuario.trim() !== usuarioMock.usuario || password !== usuarioMock.password) return false;
      sessionStorage.setItem(claveSesion, JSON.stringify({ usuario: usuarioMock.usuario }));
      window.location.replace(indexUrl);
      return true;
    },
    salir() {
      sessionStorage.removeItem(claveSesion);
      window.location.replace(loginUrl);
    },
  };
  const esLogin = window.location.pathname === new URL(loginUrl).pathname;
  function comprobarAcceso() {
    if (!esLogin && !tieneSesion()) {
      document.documentElement.style.visibility = 'hidden';
      window.location.replace(loginUrl);
    } else if (esLogin && tieneSesion()) window.location.replace(indexUrl);
    else document.documentElement.style.visibility = '';
  }
  comprobarAcceso();
  window.addEventListener('pageshow', comprobarAcceso);
})();
