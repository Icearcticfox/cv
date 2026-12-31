import { initLanguage } from './layout.js';
const root = document.documentElement;
const heading = document.querySelector('.resume-header h1');
const name = heading.textContent;
const sections = document.querySelector('#resume-sections');
const translation = document.querySelector('#resume-translation').content;
const pdf = document.querySelector('.resume-footer a');

function selectLanguage(lang) {
  const ru = lang === 'ru';
  if (root.lang !== lang) {
    // Swap the two locales without duplicating live headings or contact links.
    const previous = [...sections.childNodes];
    sections.replaceChildren(translation);
    translation.append(...previous);
  }
  heading.textContent = ru ? heading.dataset.ru : name;
  document.title = heading.textContent + ' — ' + (ru ? 'Резюме' : 'Resume');
  pdf.href = ru ? './resume-ru.pdf' : './resume.pdf';
  pdf.textContent = ru ? 'Скачать PDF' : 'Download PDF';
}
initLanguage(selectLanguage);
