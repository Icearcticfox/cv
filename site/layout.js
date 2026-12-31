const root = document.documentElement;
const key = 'kk-story-language';
const url = new URL(location.href);
const languages = document.querySelector('#languages');
const about = document.querySelector('#about-link');
const resume = document.querySelector('#resume-link');

export function initLanguage(render) {
  function selectLanguage(lang) {
    const ru = lang === 'ru';
    render(lang);
    root.lang = lang;
    about.textContent = ru ? 'Обо мне' : 'About me';
    resume.textContent = ru ? 'Резюме' : 'Resume';
    about.href = './?lang=' + lang;
    resume.href = './resume.html?lang=' + lang;
    languages.closest('nav').setAttribute('aria-label', ru ? 'Главное меню' : 'Main');
    languages.setAttribute('aria-label', ru ? 'Язык' : 'Language');
    languages.querySelectorAll('a').forEach((link) => {
      if (link.dataset.lang === lang) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    try {
      localStorage.setItem(key, lang);
    } catch {}
  }

  let lang = url.searchParams.get('lang');
  if (lang !== 'en' && lang !== 'ru') {
    try {
      lang = localStorage.getItem(key);
    } catch {}
  }
  selectLanguage(lang === 'ru' ? 'ru' : 'en');

  languages.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-lang]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    url.hash = location.hash;
    url.searchParams.set('lang', link.dataset.lang);
    history.replaceState(null, '', url);
    selectLanguage(link.dataset.lang);
  });
}
