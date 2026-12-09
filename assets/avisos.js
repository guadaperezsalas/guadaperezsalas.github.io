// Avisos al celular (ntfy): una notificación por cada visita nueva y cada vez que alguien abre "Descargar PDF" del CV.
// No se envía nada personal del visitante: solo la página, de dónde llegó, el tipo de dispositivo y el idioma del navegador.
// Para que tus propias visitas no avisen, abrí una vez cualquier página con ?soyyo al final (por ejemplo .../?soyyo) en cada dispositivo tuyo.
// Para volver a recibir avisos desde ese dispositivo: ?soyyo=no
(() => {
  const TOPIC = 'gm-ck2hvmednbw5ur8h';
  const q = new URLSearchParams(location.search);
  try {
    if (q.has('soyyo')) {
      if (q.get('soyyo') === 'no') localStorage.removeItem('gm-no-avisar');
      else localStorage.setItem('gm-no-avisar', '1');
    }
    if (localStorage.getItem('gm-no-avisar')) return;
  } catch (e) {}
  if (!/github\.io$/.test(location.hostname)) return;             // pruebas locales: no avisan
  if (/bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp/i.test(navigator.userAgent) || navigator.webdriver) return;

  const PAGES = { '/': 'Inicio', '/index.html': 'Inicio', '/gm-studio.html': 'GM. Studio', '/cv.html': 'CV', '/dry-meat.html': 'Caso Dry Meat' };
  const page = PAGES[location.pathname] || location.pathname;
  const from = (() => {
    let h = '';
    try { h = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    if (!h) return 'directo o WhatsApp';
    if (h === location.hostname) return 'otra página del portfolio';
    const map = [[/instagram/, 'Instagram'], [/linkedin|lnkd/, 'LinkedIn'], [/google/, 'Google'], [/facebook|fb\./, 'Facebook'], [/bing/, 'Bing'], [/t\.co$|twitter|x\.com/, 'X'], [/tiktok/, 'TikTok']];
    for (const [re, name] of map) if (re.test(h)) return name;
    return h;
  })();
  const device = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'celular' : /iPad|Tablet/i.test(navigator.userAgent) ? 'tablet' : 'computadora';

  const send = (title, tags, extra) => {
    const message = [extra, 'Página: ' + page, 'Llegó desde: ' + from, 'Dispositivo: ' + device, 'Idioma: ' + (navigator.language || '?')].filter(Boolean).join('\n');
    try {
      fetch('https://ntfy.sh/', { method: 'POST', keepalive: true, body: JSON.stringify({ topic: TOPIC, title, message, tags, click: location.href.split('?')[0] }) }).catch(() => {});
    } catch (e) {}
  };

  // Una visita = la primera página que se abre en esa pestaña (recargar o pasar a otra página no vuelve a avisar)
  try {
    if (!sessionStorage.getItem('gm-avisado')) { sessionStorage.setItem('gm-avisado', '1'); send('Nueva visita al portfolio', ['eyes']); }
  } catch (e) { send('Nueva visita al portfolio', ['eyes']); }

  // Descarga del CV: el botón "Descargar PDF" abre la ventana de guardar/imprimir (también cuenta Ctrl+P)
  if (page === 'CV') {
    let last = 0;
    addEventListener('beforeprint', () => { const t = Date.now(); if (t - last < 5000) return; last = t; send('Descargaron tu CV', ['page_facing_up'], 'Abrieron "Descargar PDF" del CV'); });
  }
})();
