{
  const $ = (s) => document.querySelector(s);
  const en = () => document.documentElement.lang === 'en';

  // Brillo de enchant: azul +4 a +15, rojo +16 a +19, blanco +20.
  const range = $('#nivel');
  function glow() {
    if (!range) return;
    const n = +range.value;
    const [rgb, es, eng, k] = n < 4 ? ['0,0,0', 'Sin brillo', 'No glow', 0]
      : n < 16 ? ['40,150,255', 'Brillo azul', 'Blue glow', (n - 2) / 13]
      : n < 20 ? ['255,45,45', 'Brillo rojo', 'Red glow', (n - 11) / 8]
      : ['255,255,255', 'Blanco puro', 'Pure white', 1.3];
    $('#cuanto').textContent = '+' + n;
    $('#fase').textContent = en() ? eng : es;
    $('#hoja').style.filter = k ? `drop-shadow(0 0 ${3 + 5 * k}px rgb(${rgb})) drop-shadow(0 0 ${6 + 18 * k}px rgba(${rgb},${Math.min(1, .35 + k * .6)}))` : 'none';
  }
  range?.addEventListener('input', glow);

  // Horas: el servidor va con Madrid; cada visitante las ve en su hora.
  const clock = (tz) => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (k) => +p.find((x) => x.type === k).value;
    return get('hour') * 60 + get('minute');
  };
  const times = [...document.querySelectorAll('.horas time, .h')].map((el) => {
    const [h, m] = (el.dataset.h || el.textContent).split(':').map(Number);
    return { el, min: h * 60 + m, event: el.matches('time') };
  });
  function next() {
    const box = $('#proximo');
    if (!box) return;
    const now = clock('Europe/Madrid');
    const diff = (clock(undefined) - now + 1440) % 1440;
    const two = (n) => String(n).padStart(2, '0');
    times.forEach((x) => { const v = (x.min + diff) % 1440; x.el.textContent = two(Math.floor(v / 60)) + ':' + two(v % 60); });
    const all = times.filter((x) => x.event).map((x) => ({ el: x.el, wait: (x.min - now + 1440) % 1440 }));
    const min = Math.min(...all.map((x) => x.wait));
    const soon = all.filter((x) => x.wait === min);
    all.forEach((x) => x.el.classList.toggle('ya', x.wait === min));
    const names = soon.map((x) => x.el.closest('li').querySelector('h3').textContent).join(en() ? ' and ' : ' y ');
    const left = min === 0 ? (en() ? 'now' : 'ahora') : (en() ? 'in ' : 'en ') + (min >= 60 ? Math.floor(min / 60) + ' h ' : '') + (min % 60 ? (min % 60) + ' min' : '');
    const zone = diff ? (en() ? 'All times are in your local time.' : 'Todas las horas están en tu hora local.') : (en() ? 'Server time (Madrid).' : 'Hora del servidor (Madrid).');
    box.textContent = (en() ? 'Next: ' : 'Próximo: ') + names + ', ' + left.trim() + '. ' + zone;
  }

  // Idioma: el castellano es el original; el ingles viaja en data-en.
  const btn = $('#idioma');
  const texts = [...document.querySelectorAll('[data-en]')].map((el) => [el, el.textContent, el.dataset.en]);
  function language(l) {
    document.documentElement.lang = l;
    texts.forEach(([el, es, eng]) => { el.textContent = l === 'en' ? eng : es; });
    btn.textContent = l === 'en' ? 'Español' : 'English';
    btn.lang = l === 'en' ? 'es' : 'en';
    glow();
    next();
  }
  btn.hidden = false;
  btn.addEventListener('click', () => {
    const l = en() ? 'es' : 'en';
    try { localStorage.setItem('idioma', l); } catch { /* sin almacenamiento, no se recuerda */ }
    language(l);
  });
  let saved = 'es';
  try { saved = localStorage.getItem('idioma') === 'en' ? 'en' : 'es'; } catch { /* idem */ }
  language(saved);
  setInterval(next, 30000);
}
