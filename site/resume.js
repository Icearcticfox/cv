import { initHeader, syncHeader, language } from './layout.js';

const sections = document.querySelector('#resume-sections');
const outline = document.querySelector('#outline');
const printName = document.querySelector('.print-title');
const originalName = printName.textContent;
const pdf = document.querySelector('.pdf-link');
let currentLang = 'en';
let links = [];
let entries = [];
let tracked;
let pending = false;

function swap(node, templateId) {
  const template = document.getElementById(templateId).content;
  const previous = [...node.childNodes];
  node.replaceChildren(template);
  template.append(...previous);
}
function readBlocks() {
  return [...sections.querySelectorAll('li,.school,.skills p,.chapter-info,h2:not(.sr),h3')];
}

function marker() {
  const offset = parseFloat(getComputedStyle(sections.firstElementChild).scrollMarginTop);
  const items = readBlocks();
  const index = items.findIndex((el) => el.getBoundingClientRect().bottom >= offset);
  if (index < 0) return null;
  return { index, offset: items[index].getBoundingClientRect().top };
}

function selectLanguage(lang) {
  const ru = lang === 'ru';
  const position = scrollY > 0 ? marker() : null;
  if (lang !== currentLang) {
    swap(sections, 'resume-translation');
    swap(outline, 'outline-translation');
    currentLang = lang;
  }
  syncHeader(lang);
  document.querySelector('.screen-title').textContent = ru ? 'Резюме' : 'Resume';
  printName.textContent = ru ? printName.dataset.ru : originalName;
  outline.setAttribute('aria-label', ru ? 'Разделы резюме' : 'Resume sections');
  pdf.href = ru ? './resume-ru.pdf' : './resume.pdf';
  pdf.textContent = ru ? 'Скачать PDF' : 'Download PDF';
  if (position) {
    const next = readBlocks()[position.index];
    if (next) scrollBy(0, next.getBoundingClientRect().top - position.offset);
  }
  links = [...outline.querySelectorAll('a')];
  entries = links.map((a) => document.getElementById(a.hash.slice(1)));
  tracked = null;
  highlight();
}

function highlight() {
  pending = false;
  const start = parseFloat(getComputedStyle(entries[0]).scrollMarginTop) + 32;
  let index = entries.findLastIndex((section) => section.getBoundingClientRect().top <= start);
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  if (bottom) {
    const hashIndex = links.findIndex((a) => a.hash === location.hash);
    index =
      hashIndex > 0 && entries[hashIndex].getBoundingClientRect().top >= start - 34
        ? hashIndex
        : links.length - 1;
  }
  index = Math.max(index, 0);
  if (tracked === index) return;
  tracked = index;
  for (const [i, link] of links.entries()) {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(highlight);
}

initHeader(selectLanguage);
selectLanguage(language());
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
window.addEventListener('hashchange', schedule);
document.fonts.ready.then(() => {
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  highlight();
});
