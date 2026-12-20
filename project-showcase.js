document.documentElement.classList.add('enhanced');

const viewer = document.querySelector('.viewer');
if (viewer) {
  const chapters = {
    park: ['Homepage', 'The homepage introduces one landscape in daylight, golden hour and after dark. The scene controls let visitors explore it at their own pace.'],
    'experiences-detail': ['Beach activities', 'The Experiences page groups four beach activities together. Visitors can compare options before choosing a service.'],
    service: ['Mangrove Kayak service', 'The service detail sits between the activity overview and the calendar. It gives guests a specific tour to review before choosing a date.'],
    calendar: ['Mangrove Kayak calendar', 'The native Wix calendar presents dates and availability for the selected service. The park coordinates resources and tidal windows.']
  };
  const full = document.querySelector('#full');
  const image = full.querySelector('img');
  const layout = document.querySelector('#layout');
  const scene = document.querySelector('#scene');
  const buttons = [...viewer.querySelectorAll('[data-view]')];
  const dialog = document.querySelector('dialog');
  let chapter = 'park';
  layout.value = matchMedia('(max-width:680px)').matches ? '390' : '1440';
  full.querySelector('source').remove();

  function render() {
    const name = chapter === 'park' ? scene.value : chapter;
    const label = chapters[chapter][0] + (chapter === 'park' ? ' · ' + scene.selectedOptions[0].text : '');
    const path = 'assets/' + name + '-' + layout.value + '.webp';
    image.src = path;
    image.alt = 'Kingfisher Park · ' + label + ' · ' + layout.selectedOptions[0].text;
    full.href = path;
    full.classList.toggle('phone', layout.value === '390');
    document.querySelector('#caption').textContent = label;
    document.querySelector('#note').textContent = chapters[chapter][1];
    document.querySelector('#scene-label').hidden = chapter !== 'park';
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === chapter)));
  }
  buttons.forEach(button => button.addEventListener('click', () => { chapter = button.dataset.view; render(); }));
  layout.addEventListener('change', render);
  scene.addEventListener('change', render);
  full.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    const large = document.querySelector('#large');
    large.src = image.src;
    large.alt = image.alt;
    document.querySelector('#dialog-title').textContent = document.querySelector('#caption').textContent;
    dialog.showModal();
  });
  document.querySelector('#close').addEventListener('click', () => dialog.close());
  render();
}
