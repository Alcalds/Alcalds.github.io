const byId = id => document.getElementById(id);
const view = byId('mobile-shot');
const layout = byId('mobile-width');
const capture = byId('capture');
const stage = document.querySelector('.stage');
const work = byId('work');
const notes = [...document.querySelectorAll('.note')];
const dialog = document.querySelector('dialog');
const follow = byId('follow');
const staticMode = matchMedia('(prefers-reduced-motion: reduce), (max-height: 540px)');
const narrow = matchMedia('(max-width: 700px)');
let manual = false;
let pending = false;
let displayed = '';
let lastState = '';
layout.value = narrow.matches ? '390' : '1440';

function render(announce = false) {
  const path = 'assets/' + view.value + '-' + layout.value + '.webp';
  const label = view.selectedOptions[0].text + ' · ' + layout.selectedOptions[0].text;
  const state = [path, manual, staticMode.matches].join('|');
  if (state === lastState && !announce) return;
  lastState = state;
  if (displayed !== path) {
    capture.src = path;
    byId('park-initial').querySelector('source')?.remove();
    capture.alt = 'Kingfisher Park — ' + label;
    capture.closest('.screen').classList.toggle('mobile', layout.value === '390');
    const crops = {park:'20%', golden:'20%', night:'20%', 'experiences-detail':'21%', booking:'94%'};
    stage.style.setProperty('--crop', crops[view.value]);
    if (displayed && !staticMode.matches) {
      capture.animate([{opacity: .72}, {opacity: 1}], {duration: 190});
    }
    displayed = path;
  }
  byId('label').textContent = label;
  for (const note of notes) note.classList.toggle('current', note.dataset.view === view.value);
  if (announce) byId('status').textContent = label;
  follow.hidden = !manual || staticMode.matches;
  byId('mode-label').textContent = staticMode.matches ? 'Choose a preview above' :
    manual ? 'Selected preview' : 'Preview follows scroll';
}

function position() {
  pending = false;
  const top = work.getBoundingClientRect().top;
  const entry = staticMode.matches ? 0 : Math.min(1, Math.max(0, top / innerHeight));
  work.style.setProperty('--edge', entry * Math.min(innerWidth * .025, 25) + 'px');
  work.style.setProperty('--corner', entry * 34 + 'px');
  stage.style.setProperty('--tilt', entry * 5 + 'deg');
  if (!manual && !staticMode.matches && !dialog.open) {
    const threshold = narrow.matches ? stage.offsetHeight + innerHeight * .18 : innerHeight * .50;
    const atEnd = work.getBoundingClientRect().bottom <= innerHeight + 2;
    const current = atEnd ? notes[notes.length - 1] :
      notes.filter(note => note.getBoundingClientRect().top <= threshold).pop() || notes[0];
    view.value = current.dataset.view;
  }
  render();
}

function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(position);
}

view.addEventListener('change', () => { manual = true; render(true); });
layout.addEventListener('change', () => render(true));
follow.addEventListener('click', () => {
  manual = false;
  view.focus({preventScroll: true});
  position();
  byId('status').textContent = 'Following scroll. ' + capture.alt;
});
byId('expand').addEventListener('click', () => {
  byId('large').src = capture.src;
  byId('large').alt = capture.alt;
  dialog.showModal();
  byId('close').focus();
});
byId('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', schedule);
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
addEventListener('scroll', schedule, {passive: true});
addEventListener('resize', schedule);
staticMode.addEventListener('change', schedule);
position();
document.fonts.ready.then(schedule);

const foundationPages = {
  foundation: ['Home', 'The opening chapter introduces biodiversity enhancement.'],
  programs: ['Our Work', 'Programs are grouped by the work the foundation does.'],
  places: ['Places & Stories', 'Visitors can explore the communities and landscapes behind the programs.']
};

function selectFoundationPage(event) {
  const page = event.target.value;
  const [title, description] = foundationPages[page];
  for (const [id, width, device] of [
    ['foundation-wide', 1440, 'desktop'],
    ['foundation-phone', 390, 'mobile']
  ]) {
    const image = byId(id);
    const path = 'assets/' + page + '-' + width + '.webp';
    image.src = path;
    image.alt = 'Regalo ng Kilit Foundation, ' + title + ' on ' + device;
  }
  byId('foundation-caption').textContent = title + ' · ' + description;
}
document.querySelector('.page-picker').addEventListener('change', selectFoundationPage);

const proofDialog = byId('foundation-lightbox');
for (const button of document.querySelectorAll('.proof-button')) {
  button.disabled = false;
  button.addEventListener('click', () => {
    const picture = byId(button.dataset.picture);
    byId('full-proof').src = picture.src;
    byId('full-proof').alt = picture.alt;
    byId('proof-title').textContent = picture.alt;
    proofDialog.showModal();
    byId('close-proof').focus();
  });
}
byId('close-proof').addEventListener('click', () => proofDialog.close());
proofDialog.addEventListener('click', event => {
  if (event.target === proofDialog) proofDialog.close();
});

// Keep the run control within reach on a phone. Visitors can inspect all six inputs.
byId('sample-messages').open = !matchMedia('(max-width: 760px)').matches;
