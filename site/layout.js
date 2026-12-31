const root = document.documentElement;
const theme = document.querySelector('#theme');
const choices = document.querySelectorAll('#languages button');
const isResume = document.querySelector('#resume-link').hasAttribute('aria-current');
const storageKey = 'kk-story-';

function read(key) {
  try {
    return localStorage.getItem(storageKey + key);
  } catch {
    return null;
  }
}
function remember(key, value) {
  try {
    localStorage.setItem(storageKey + key, value);
  } catch {}
}
export function language() {
  const requested = new URL(location.href).searchParams.get('lang');
  if (requested === 'ru' || requested === 'en') return requested;
  return read('language') === 'ru' ? 'ru' : 'en';
}

function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  const ru = root.lang === 'ru';
  theme.title = dark
    ? ru
      ? 'Включить светлую тему'
      : 'Use light theme'
    : ru
      ? 'Включить тёмную тему'
      : 'Use dark theme';
  theme.setAttribute('aria-label', theme.title);
}

export function syncHeader(lang) {
  root.lang = lang;
  remember('language', lang);
  const ru = lang === 'ru';
  const name = ru ? 'Кирилл Кашин' : 'Kirill Kashin';
  const about = ru ? 'Обо мне' : 'About me';
  const resume = ru ? 'Резюме' : 'Resume';
  document.title = (isResume ? resume : about) + ' · ' + name;
  const signature = document.querySelector('.signature');
  signature.textContent = name;
  signature.setAttribute('aria-label', name + (ru ? ', в начало' : ', back to top'));
  document.querySelector('.skip').textContent = ru ? 'К тексту' : 'Skip to content';
  document.querySelector('.top nav').setAttribute('aria-label', ru ? 'Главное меню' : 'Main');
  document.querySelector('#languages').setAttribute('aria-label', ru ? 'Язык' : 'Language');
  for (const choice of choices) choice.setAttribute('aria-pressed', String(choice.dataset.lang === lang));
  for (const link of document.querySelectorAll('#about-link, .about-link')) {
    link.textContent = about;
    if (isResume) link.href = './?lang=' + lang;
  }
  for (const link of document.querySelectorAll('.resume-link')) {
    link.textContent = resume;
    if (!isResume) link.href = './resume.html?lang=' + lang;
  }
  document.querySelector('footer a[href="#start"]').textContent = ru ? 'В начало' : 'Back to top';
  setTheme(root.dataset.theme === 'dark');
}

export function initHeader(changeLanguage) {
  theme.addEventListener('click', () => {
    setTheme(root.dataset.theme !== 'dark');
    remember('theme', root.dataset.theme);
  });
  for (const button of choices) {
    button.addEventListener('click', () => {
      const lang = button.dataset.lang;
      if (root.lang === lang) return;
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
      changeLanguage(lang);
    });
  }
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) setTheme(read('theme') === 'dark');
  });
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey + 'theme') setTheme(event.newValue === 'dark');
  });
}
