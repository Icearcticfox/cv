// Keep existing Russian deep links working without a language picker.
export function initLanguage(render) {
  const ru = new URLSearchParams(location.search).get('lang') === 'ru';
  const lang = ru ? 'ru' : 'en';
  render(lang);
  document.documentElement.lang = lang;
  if (!ru) return;
  document.querySelector('header nav').setAttribute('aria-label', 'Главное меню');
  const about = document.querySelector('#about-link');
  const resume = document.querySelector('#resume-link');
  about.textContent = 'Обо мне';
  resume.textContent = 'Резюме';
  about.href = './?lang=ru';
  resume.href = './resume.html?lang=ru';
}
