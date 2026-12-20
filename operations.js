document.documentElement.classList.add('enhanced');

const pages = document.querySelectorAll('.doc-pages figure');
if (pages.length) {
  const picker = document.querySelector('.page-picker');
  const buttons = picker.querySelectorAll('button');
  function displayPage(index) {
    pages.forEach((page, i) => { page.hidden = i !== index; });
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => displayPage(i)));
  displayPage(0);
  picker.hidden = false;
}

const register = document.getElementById('r-rows');
if (register) {
  function summarize() {
    const rows = [...register.rows];
    const headers = document.querySelectorAll('#samples th');
    for (const row of rows) {
      [...row.cells].forEach((cell, index) => { cell.dataset.label = headers[index].textContent; });
    }
    const flagged = rows.filter(row => row.cells[5].textContent !== 'Complete');
    flagged.forEach(row => row.cells[5].classList.add('flag'));
    document.getElementById('issues').textContent =
      flagged.length + ' of ' + rows.length + ' visible records need follow-up.';
  }
  new MutationObserver(summarize).observe(register, { childList: true });
  summarize();
  document.getElementById('followup').addEventListener('click', () => {
    const status = document.getElementById('report-status');
    status.value = 'Outstanding';
    status.dispatchEvent(new Event('change'));
    document.getElementById('samples').scrollIntoView({ block: 'nearest' });
  });
}

const log = document.getElementById('auto-log');
if (log) {
  const messages = document.querySelectorAll('.sys-message');
  function showDecisions() {
    messages.forEach((message, index) => {
      message.querySelector('output')?.remove();
      if (log.children.length !== messages.length) return;
      const decision = document.createElement('output');
      decision.textContent = log.children[index].textContent.slice(6);
      message.append(decision);
    });
  }
  new MutationObserver(showDecisions).observe(log, { childList: true });
  showDecisions();
}
