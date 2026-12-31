import translations from './about.ru.json';

const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const root = document.documentElement,
  nav = $('#chapters'),
  pages = $('#stages'),
  rail = $('.track'),
  aside = $('aside');
const mode = $('#theme'),
  order = $('#order'),
  outro = $('.aside-foot a'),
  end = $('#why-sre');
const nodes = all('[data-k]'),
  en = Object.fromEntries(nodes.map((el) => [el.dataset.k, el.innerHTML]));
const menu = document.createElement('div');
menu.id = 'subchapters';
menu.className = 'subs';
const mobile = matchMedia('(max-width:720px)'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)');
const load = (k) => {
  try {
    return localStorage.getItem('kk-story-' + k);
  } catch {
    return null;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem('kk-story-' + k, v);
  } catch {}
};
const params = new URLSearchParams(location.search);
let ru = (params.get('lang') || load('language')) === 'ru',
  asc = false,
  dark = load('theme') === 'dark';
let anchors = [],
  links = [],
  points = [],
  labels = [],
  cur = -1,
  subject = '',
  foot = false,
  pending = false,
  drag = null,
  items = [],
  rails = [],
  activeTopic = '';
const t = (a, b) => (ru ? b : a);
const relativeY = (el) => el.getBoundingClientRect().top + scrollY;
const inset = () => parseFloat(getComputedStyle(pages.firstElementChild).scrollMarginTop) || 96;
const yearText = {
  techops: ['Criteo', 'TechOps', 'TechOps', 'Jul 2026 — Present', 'Июль 2026 — настоящее время'],
  observability: [
    'Criteo',
    'Observability',
    'Observability',
    'Aug 2023 — Jun 2026',
    'Август 2023 — июнь 2026',
  ],
  sre: ['Tinkoff', 'SRE', 'SRE', 'Jul 2021 — Aug 2023', 'Июль 2021 — август 2023'],
  devops: ['Tinkoff', 'DevOps', 'DevOps', 'Jul 2019 — Jun 2021', 'Июль 2019 — июнь 2021'],
  support: ['Tinkoff', 'Technical Support', 'Техподдержка', 'May 2017 — Jul 2019', 'Май 2017 — июль 2019'],
};
const topics = {
  15: ['Observability platform', 'Платформа Observability'],
  31: ['Servers and clouds', 'Серверы и облака'],
  38: ['Kubernetes and Kustomize', 'Kubernetes и Kustomize'],
  45: ['Service migration', 'Переезд сервисов'],
  51: ['Moving to GitLab', 'Переход в GitLab'],
  56: ['Metrics, logs, traces', 'Метрики, логи, трейсы'],
  63: ['Becoming an SRE', 'Переход в SRE'],
  69: ['Postmortems', 'Постмортемы'],
  76: ['Services and SDKs', 'Сервисы и SDK'],
  87: ['Technology stack', 'Стек технологий'],
  94: ['Canary releases', 'Канареечные релизы'],
  101: ['My first incident', 'Первый инцидент'],
  113: ['Incident handling', 'Работа с инцидентами'],
  121: ['Team and training', 'Команда и обучение'],
};
function label(h) {
  return topics[h.dataset.k]?.[ru ? 1 : 0] || h.textContent;
}
function pressed(el, yes) {
  el.setAttribute('aria-pressed', String(yes));
}
function aria(el, val) {
  el.setAttribute('aria-label', val);
}
function setTheme() {
  root.dataset.theme = dark ? 'dark' : 'light';
  mode.title = dark
    ? t('Use light theme', 'Включить светлую тему')
    : t('Use dark theme', 'Включить тёмную тему');
  aria(mode, mode.title);
}
function orderLabel() {
  const txt = asc ? t('Oldest first', 'Сначала старые') : t('Newest first', 'Сначала новые');
  order.querySelector('span').textContent = txt;
  order.classList.toggle('ascending', asc);
  order.title = asc
    ? t('Read from the latest role', 'Начать с последнего места работы')
    : t('Read from the first role', 'Начать с первой работы');
  aria(order, txt + '. ' + order.title);
}
function translate() {
  root.lang = ru ? 'ru' : 'en';
  save('language', root.lang);
  const title = t('About me', 'Обо мне'),
    name = t('Kirill Kashin', 'Кирилл Кашин');
  document.title = title + ' · ' + name;
  $('.signature').lastChild.textContent = name;
  aria($('.signature'), name + t(', back to top', ', в начало'));
  $('.skip').textContent = t('Skip to story', 'К тексту');
  $('h1').textContent = title;
  $('.top nav a[aria-current]').textContent = title;
  aria($('.top nav'), t('Main', 'Главное меню'));
  aria($('#languages'), t('Language', 'Язык'));
  $('#city').textContent = t('Limassol, Cyprus', 'Лимасол, Кипр');
  for (const n of nodes) {
    const key = n.dataset.k;
    n.innerHTML = ru ? (translations[key] ?? en[key]) : en[key];
  }
  const wordCount = $('main').textContent.trim().split(/\s+/).length;
  const minutes = Math.round(wordCount / t(210, 185));
  $('#duration').textContent = t(minutes + ' min read', minutes + ' мин чтения');
  for (const a of all('.resume-link')) {
    a.textContent = t('Resume', 'Резюме');
    a.href = './resume.html?lang=' + root.lang;
  }
  $('footer a[href="#start"]').textContent = t('Back to top', 'В начало');
  aria(aside, t('Career timeline', 'Этапы карьеры'));
  aria(nav, t('Chapters', 'Главы'));
  aria(rail, t('Position in career story', 'Положение в истории'));
  rail.title = t('Drag to move through the story', 'Перетащите бегунок для прокрутки');
  outro.textContent = t('Why I like SRE', 'Почему мне нравится SRE');
  for (const b of all('[data-lang]')) pressed(b, (b.dataset.lang === 'ru') === ru);
  for (const a of all('.stage-link')) {
    const id = a.hash.substring(1),
      art = document.getElementById(id);
    const [brand, job, role, when, date] = yearText[id],
      co = ru && brand === 'Tinkoff' ? 'Тинькофф' : brand;
    a.title = co + ' · ' + t(when, date);
    a.querySelector('.job').innerHTML = '<span class="co">' + co + ' · </span>' + t(job, role);
    aria(a, art.dataset.year + ' ' + co + ' ' + t(job, role));
    art.querySelector('.chapter-info').innerHTML =
      (id === 'techops' ? '' : '<span>' + co + '</span><b>·</b>') + t(when, date);
  }
  setTheme();
  orderLabel();
}
function identify() {
  if (scrollY <= 2) return null;
  const y = inset();
  const exact = [...pages.children, end].find((n) => Math.abs(n.getBoundingClientRect().top - y) < 5);
  if (exact) return { n: exact, d: 0 };
  const n = all('main [data-k]:not([hidden]),.chapter-info,h1').find(
    (el) => el.getBoundingClientRect().bottom >= y - 1,
  );
  if (!n) return { n: end, d: 0 };
  let rect = n.getBoundingClientRect();
  return { n, d: rect.top - y };
}
function switchLanguage(lang) {
  const bookmark = identify();
  closeMenu();
  ru = lang === 'ru';
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  translate();
  if (bookmark) {
    const limit = Math.max(0, bookmark.n.getBoundingClientRect().height - 28);
    scrollTo(0, Math.max(0, relativeY(bookmark.n) - inset() - Math.max(bookmark.d, -limit)));
  } else scrollTo(0, 0);
  measure();
}
function setHash(hash, replace = false) {
  try {
    history[replace ? 'replaceState' : 'pushState'](null, '', location.pathname + location.search + hash);
  } catch {}
}
function closeMenu() {
  menu.classList.remove('open');
  const a = nav.querySelector('[aria-expanded]');
  if (a) a.setAttribute('aria-expanded', 'false');
}
function toggleMenu() {
  const on = menu.classList.toggle('open');
  links[cur].setAttribute('aria-expanded', String(on));
}
function newItem(section, text, cls) {
  const a = document.createElement('a');
  a.textContent = text;
  a.href = '#' + section.id;
  a.className = cls;
  a.title = section.querySelector('h2,h3').textContent;
  menu.append(a);
  return a;
}
function showMenu(index, atEnd) {
  cur = index;
  foot = atEnd;
  subject = '';
  activeTopic = '';
  closeMenu();
  menu.remove();
  menu.replaceChildren();
  items = [];
  links.forEach((a, i) => {
    const active = i === cur && (!foot || mobile.matches);
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
    if (mobile.matches && active) {
      a.setAttribute('aria-controls', menu.id);
      a.setAttribute('aria-expanded', 'false');
    } else {
      a.removeAttribute('aria-controls');
      a.removeAttribute('aria-expanded');
    }
  });
  if (foot) outro.setAttribute('aria-current', 'location');
  else outro.removeAttribute('aria-current');
  if (!foot || mobile.matches) {
    const art = anchors[cur];
    newItem(art, art.querySelector('h2').textContent, 'jump-top');
    items = [...art.querySelectorAll('.subject:not([hidden])')].map((sec) => {
      const h = sec.querySelector('h3');
      return { sec, a: newItem(sec, mobile.matches ? h.textContent : label(h), 'topic') };
    });
    links[cur].after(menu);
  }
  railSize();
  if (!mobile.matches && !drag) {
    const next = foot ? outro : links[cur];
    const box = next.getBoundingClientRect(),
      side = aside.getBoundingClientRect();
    if (box.top < side.top || box.bottom > side.bottom) aside.scrollTop += box.top - side.top - 30;
    if (cur === 0 && !foot) aside.scrollTop = 0;
  }
}
function railSize() {
  if (mobile.matches) {
    rails = links.map((a, i) => i / (links.length - 1));
    return;
  }
  const y0 = links[0].getBoundingClientRect().top;
  const y = links.map((a) => a.getBoundingClientRect().top - y0);
  const height = y.at(-1) || 1;
  aside.style.setProperty('--rh', height + 'px');
  rails = y.map((v) => v / height);
}
function measure() {
  rail.setAttribute('aria-orientation', mobile.matches ? 'horizontal' : 'vertical');
  anchors = [...pages.children];
  links = all('.stage-link');
  labels = links.map((a) => a.getAttribute('aria-label'));
  const max = Math.max(0, root.scrollHeight - innerHeight);
  const off = inset();
  points = anchors.map((el) => Math.min(max, relativeY(el) - off));
  cur = -1;
  paint();
}
function paint() {
  pending = false;
  const y = scrollY,
    last = points.length - 1,
    off = inset();
  let ix = 0;
  while (ix < last && y + 3 >= points[ix + 1]) ix++;
  const atEnd =
    end.getBoundingClientRect().top <= Math.max(off + 28, innerHeight * 0.32) ||
    y + innerHeight >= root.scrollHeight - 4;
  if ((!drag && (cur !== ix || atEnd !== foot)) || cur === -1) showMenu(ix, atEnd);
  const delta =
    ix === last ? 0 : Math.min(1, Math.max(0, (y - points[ix]) / (points[ix + 1] - points[ix] || 1)));
  const f = rails[ix] + (ix === last ? 0 : (rails[ix + 1] - rails[ix]) * delta);
  aside.style.setProperty('--flow', (100 * f).toFixed(3) + '%');
  rail.setAttribute('aria-valuenow', String(Math.round(((ix + delta) * 100) / last)));
  let selected = null;
  if (!atEnd)
    for (const obj of items)
      if (obj.sec.getBoundingClientRect().top <= off + Math.min(104, innerHeight * 0.12)) selected = obj;
  let key = selected?.sec.id || '';
  if (key !== subject) {
    subject = key;
    for (const item of items) {
      if (item === selected) item.a.setAttribute('aria-current', 'location');
      else item.a.removeAttribute('aria-current');
    }
    if (!mobile.matches && selected && !drag) {
      const b = selected.a.getBoundingClientRect(),
        s = aside.getBoundingClientRect();
      if (b.bottom > s.bottom - 4) aside.scrollTop += b.bottom - s.bottom + 15;
      if (b.top < s.top) aside.scrollTop += b.top - s.top - 10;
    }
  }
  const txt = atEnd ? outro.textContent : labels[ix] + (selected ? ', ' + selected.a.textContent : '');
  if (activeTopic !== txt) {
    rail.setAttribute('aria-valuetext', txt);
    activeTopic = txt;
  }
}
function schedule() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(paint);
  }
}
function navigate(id, hash = true) {
  const dest = document.getElementById(id);
  if (!dest) return;
  closeMenu();
  const target = Math.max(0, relativeY(dest) - inset());
  if (hash && location.hash !== '#' + id) setHash('#' + id);
  if (dest.hasAttribute('tabindex')) dest.focus({ preventScroll: true });
  const smooth = hash && !reduced.matches && Math.abs(scrollY - target) < innerHeight * 1.6;
  scrollTo({ top: target, behavior: smooth ? 'smooth' : 'instant' });
  schedule();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  if (mobile.matches && a === links[cur] && menu.isConnected) {
    toggleMenu();
    return;
  }
  navigate(a.hash.slice(1));
});
document.addEventListener('pointerdown', (e) => {
  if (!nav.contains(e.target)) closeMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    closeMenu();
    links[cur].focus({ preventScroll: true });
  }
});
for (const b of all('[data-lang]'))
  b.onclick = () => {
    if (b.dataset.lang !== root.lang) switchLanguage(b.dataset.lang);
  };
order.onclick = () => {
  closeMenu();
  menu.remove();
  for (const node of [pages, nav]) node.append(...[...node.children].reverse());
  asc = !asc;
  orderLabel();
  const url = new URL(location.href);
  if (asc) url.searchParams.set('order', 'asc');
  else url.searchParams.delete('order');
  url.hash = '';
  history.replaceState(null, '', url);
  scrollTo(0, 0);
  measure();
  $('#status').textContent = order.querySelector('span').textContent + '. ' + anchors[0].dataset.year;
};
mode.onclick = () => {
  dark = !dark;
  setTheme();
  save('theme', root.dataset.theme);
};
function slide(e) {
  if (!drag) return;
  const b = drag.rect,
    u = mobile.matches ? (e.clientX - b.left) / b.width : (e.clientY - b.top) / b.height;
  const f = Math.max(0, Math.min(1, u));
  let i = 0;
  while (i < rails.length - 2 && rails[i + 1] < f) i++;
  let n = (f - rails[i]) / (rails[i + 1] - rails[i] || 1);
  if (n < 0.07) n = 0;
  if (n > 0.93) n = 1;
  scrollTo(0, i === 0 && n === 0 ? 0 : points[i] + (points[i + 1] - points[i]) * n);
  paint();
}
rail.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !e.isPrimary) return;
  e.preventDefault();
  closeMenu();
  drag = { rect: rail.getBoundingClientRect() };
  setHash('', true);
  rail.setPointerCapture(e.pointerId);
  rail.focus({ preventScroll: true });
  slide(e);
});
rail.addEventListener('pointermove', (e) => {
  if (drag && rail.hasPointerCapture(e.pointerId)) slide(e);
});
rail.addEventListener('lostpointercapture', () => {
  drag = null;
  paint();
});
rail.addEventListener('keydown', (e) => {
  const ix = Math.max(
    0,
    points.findLastIndex((y) => y <= scrollY + 3),
  );
  const keys = {
    Home: 0,
    End: points.length - 1,
    PageDown: ix + 1,
    PageUp: ix - 1,
    ArrowDown: ix + 1,
    ArrowRight: ix + 1,
    ArrowUp: ix - 1,
    ArrowLeft: ix - 1,
  };
  if (Object.hasOwn(keys, e.key)) {
    e.preventDefault();
    setHash('', true);
    scrollTo(0, e.key === 'Home' ? 0 : points[Math.min(points.length - 1, Math.max(0, keys[e.key]))]);
    paint();
  }
});
if (params.get('order') === 'asc') {
  for (const node of [pages, nav]) node.append(...[...node.children].reverse());
  asc = true;
}
translate();
measure();
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', measure);
window.addEventListener('hashchange', () => {
  if (location.hash) navigate(location.hash.slice(1), false);
});

new ResizeObserver(measure).observe($('#story'));
document.fonts.ready.then(() => {
  measure();
  if (location.hash) navigate(location.hash.slice(1), false);
});
