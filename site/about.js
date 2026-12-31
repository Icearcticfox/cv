const timeline = document.querySelector('.timeline');
const track = timeline.querySelector('.track');
const dates = document.querySelector('#dates');
const order = document.querySelector('#order');
const stages = document.querySelector('#stages');
const groups = [...stages.children].map((section) => {
  const link = document.createElement('a');
  link.href = '#' + section.id;
  link.textContent = section.dataset.year;
  link.title = section.querySelector('h2,h3').textContent;
  link.setAttribute('aria-label', link.textContent + ' — ' + link.title);
  return { section, link };
});
const last = groups.length - 1;
let reverse = false;

function positions() {
  const offset = parseFloat(
    getComputedStyle(groups[0].section).scrollMarginTop,
  );
  const end = document.documentElement.scrollHeight - innerHeight;
  return groups.map(({ section }) =>
    Math.min(end, section.getBoundingClientRect().top + scrollY - offset),
  );
}
function update() {
  const points = positions();
  const current = Math.max(
    0,
    points.findLastIndex((y) => y <= scrollY + 2),
  );
  groups.forEach(({ link }, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const fraction =
    current === last
      ? 0
      : Math.max(
          0,
          (scrollY - points[current]) / (points[current + 1] - points[current]),
        );
  const percent = (100 * (current + fraction)) / last;
  track.style.setProperty('--progress', percent + '%');
  track.setAttribute('aria-valuenow', Math.round(percent));
  track.setAttribute('aria-valuetext', groups[current].link.textContent);
}
function sort(descending) {
  reverse = descending;
  groups.sort(
    (a, b) =>
      (reverse ? -1 : 1) *
      (Number(a.link.textContent) - Number(b.link.textContent)),
  );
  stages.append(...groups.map((g) => g.section));
  dates.append(...groups.map((g) => g.link));
  order.dataset.direction = reverse ? 'desc' : 'asc';
  order.title = reverse ? 'Oldest first' : 'Newest first';
  order.setAttribute('aria-label', order.title);
  order.textContent = '';
  update();
}
order.onclick = () => {
  const url = new URL(location.href);
  if (reverse) url.searchParams.delete('order');
  else url.searchParams.set('order', 'desc');
  url.hash = '';
  history.replaceState(null, '', url);
  // Keep the intro still, but restart at the top when sorting mid-story.
  const top = stages.getBoundingClientRect().top > 0 ? window.scrollY : 0;
  sort(!reverse);
  window.scrollTo(0, top);
};
function scrub(event) {
  const box = track.getBoundingClientRect();
  const value = Math.min(
    last,
    Math.max(0, (last * (event.clientY - box.top)) / box.height),
  );
  const i = Math.min(last - 1, Math.floor(value));
  const points = positions();
  window.scrollTo(0, points[i] + (points[i + 1] - points[i]) * (value - i));
}
track.onpointerdown = (event) => {
  if (event.button !== 0) return;
  track.setPointerCapture(event.pointerId);
  scrub(event);
};
track.onpointermove = (event) => {
  if (track.hasPointerCapture(event.pointerId)) scrub(event);
};
track.onkeydown = (event) => {
  const i = groups.findIndex((g) => g.link.hasAttribute('aria-current'));
  const keys = { Home: 0, End: last, ArrowUp: i - 1, ArrowDown: i + 1 };
  if (!Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  groups[Math.max(0, Math.min(last, keys[event.key]))].section.scrollIntoView();
};
timeline.hidden = false;
sort(new URL(location.href).searchParams.get('order') === 'desc');
window.addEventListener('scroll', update, { passive: true });
window.addEventListener('resize', update);
document.fonts.ready.then(update);
