document.documentElement.classList.add('enhanced');

const device = document.querySelector('#device');
const chapterImage = document.querySelector('#chapter-image');
const routeImage = document.querySelector('#route-image');
const chapters = [...document.querySelectorAll('.chapter')];
const routes = [...document.querySelectorAll('.route-list button')];
const narrow = matchMedia('(max-width:680px)');
let chapter = chapters[0];
let route = routes.find(button => button.getAttribute('aria-pressed') === 'true');
let automaticDevice = true;

function showCapture(link, stem, label, width) {
  const image = link.querySelector('img');
  const url = 'assets/' + stem + '-' + width + '.webp';
  link.querySelector('source')?.remove();
  image.src = url;
  image.alt = label + (width === '390' ? ' · phone capture' : ' · desktop capture');
  link.href = url;
  link.classList.toggle('phone', width === '390');
}
function showChapter() {
  chapters.forEach(item => {
    if (item === chapter) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });
  showCapture(chapterImage, chapter.dataset.stem, chapter.dataset.label, device.value);
  document.querySelector('#caption').textContent = chapter.querySelector('small').textContent + ' / 04 · ' + chapter.dataset.label;
}
function showRoute() {
  routes.forEach(item => item.setAttribute('aria-pressed', String(item === route)));
  const {stem, label, copy, url} = route.dataset;
  showCapture(routeImage, stem, label, narrow.matches ? '390' : '1440');
  document.querySelector('#route-title').textContent = label;
  document.querySelector('#route-copy').textContent = copy;
  const live = document.querySelector('#route-live');
  live.href = url;
  live.textContent = 'Visit ' + label + ' ↗';
}
function adapt() {
  if (automaticDevice) device.value = narrow.matches ? '390' : '1440';
  showChapter();
  showRoute();
}
chapters.forEach(item => item.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  chapter = item;
  showChapter();
}));
routes.forEach(item => item.addEventListener('click', () => { route = item; showRoute(); }));
device.addEventListener('change', () => { automaticDevice = false; showChapter(); });
narrow.addEventListener('change', adapt);
adapt();
const dialog = document.querySelector('dialog');
for (const link of [chapterImage, routeImage]) {
  link.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    const image = document.querySelector('#zoom-image');
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    document.querySelector('#zoom-title').textContent = image.alt;
    dialog.showModal();
  });
}
document.querySelector('#zoom-close').addEventListener('click', () => dialog.close());
