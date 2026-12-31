import translations from './about.ru.json';
import { initLanguage } from './layout.js';

const items = [...document.querySelectorAll('main [data-k], main [data-ru]')].map((node) => ({
  node,
  en: node.innerHTML,
  ru: node.dataset.ru ?? translations[node.dataset.k],
}));

initLanguage((lang) => {
  for (const item of items) item.node.innerHTML = item[lang];
  document.title = lang === 'ru' ? 'Обо мне' : 'About me';
});

const chapters = document.querySelector('#stages');
const years = document.querySelector('#years');
const order = document.querySelector('#order');
const ru = document.documentElement.lang === 'ru';
const mobile = matchMedia('(max-width:960px), (max-height:300px)');
const links = [...years.children];
const articles = [...chapters.children];
let descending = false;
if (ru) years.parentElement.setAttribute('aria-label', 'Этапы карьеры');
for (const [i, link] of links.entries()) {
  const title = articles[i].querySelector('h2').textContent;
  link.title = title;
  link.setAttribute('aria-label', link.textContent + ' — ' + title);
}
function highlight() {
  const threshold = mobile.matches ? 72 : 36;
  const index = Math.max(
    0,
    articles.findLastIndex((node) => node.getBoundingClientRect().top <= threshold),
  );
  for (const [i, link] of links.entries()) {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function setOrder(reverse) {
  if (descending !== reverse) {
    chapters.append(...articles.reverse());
    years.append(...links.reverse());
  }
  descending = reverse;
  const label = descending ? (ru ? 'Сначала старые' : 'Oldest first') : ru ? 'Сначала новые' : 'Newest first';
  order.title = label;
  order.setAttribute('aria-label', label);
  order.textContent = descending ? '↓' : '↑';
  highlight();
}
order.onclick = () => {
  const url = new URL(location.href);
  if (descending) url.searchParams.delete('order');
  else url.searchParams.set('order', 'desc');
  url.hash = '';
  history.replaceState(null, '', url);
  setOrder(!descending);
  window.scrollTo(0, 0);
};
setOrder(new URLSearchParams(location.search).get('order') === 'desc');
window.addEventListener('scroll', highlight, { passive: true });
window.addEventListener('resize', highlight);
document.fonts.ready.then(highlight);
