const root = document.documentElement;
const key = 'kk-story-language';
const url = new URL(location.href);
const languages = document.querySelector('#languages');
const heading = document.querySelector('.resume-header h1');
const name = heading.textContent;
const sections = document.querySelector('#resume-sections');
const translation = document.querySelector('#resume-translation').content;
const about = document.querySelector('#about-link');
const resume = document.querySelector('#resume-link');
const pdf = document.querySelector('.resume-footer a');

function selectLanguage(lang) {
  const ru = lang === 'ru';
  if (root.lang !== lang) {
    // Swap the two locales without duplicating live headings or contact links.
    const previous = [...sections.childNodes];
    sections.replaceChildren(translation);
    translation.append(...previous);
    root.lang = lang;
  }
  heading.textContent = ru ? heading.dataset.ru : name;
  about.textContent = ru ? 'Обо мне' : 'About me';
  resume.textContent = ru ? 'Резюме' : 'Resume';
  about.href = './?lang=' + lang;
  resume.href = './resume.html?lang=' + lang;
  document.title = heading.textContent + ' — ' + resume.textContent;
  pdf.href = ru ? './resume-ru.pdf' : './resume.pdf';
  pdf.textContent = ru ? 'Скачать PDF' : 'Download PDF';
  languages.closest('nav').setAttribute('aria-label', ru ? 'Главное меню' : 'Main');
  languages.setAttribute('aria-label', ru ? 'Язык' : 'Language');
  languages.querySelectorAll('a').forEach(link => {
    if (link.dataset.lang === lang) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  try { localStorage.setItem(key, lang); } catch {}
}

let lang = url.searchParams.get('lang');
if (lang !== 'en' && lang !== 'ru') {
  try { lang = localStorage.getItem(key); } catch {}
}
selectLanguage(lang === 'ru' ? 'ru' : 'en');

languages.addEventListener('click', event => {
  const link = event.target.closest('a[data-lang]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  url.searchParams.set('lang', link.dataset.lang);
  history.replaceState(null, '', url);
  selectLanguage(link.dataset.lang);
});
