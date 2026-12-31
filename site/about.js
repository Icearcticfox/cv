import translations from './about.ru.json';
import { initLanguage } from './layout.js';

const items = [...document.querySelectorAll('main [data-k], main [data-ru]')].map((node) => ({
  node,
  en: node.innerHTML,
  ru: node.dataset.ru ?? translations[node.dataset.k],
}));

initLanguage((lang) => {
  for (const item of items) item.node.innerHTML = item[lang];
  document.title =
    document.querySelector('h1').textContent + ' — ' + (lang === 'ru' ? 'Обо мне' : 'About me');
});
