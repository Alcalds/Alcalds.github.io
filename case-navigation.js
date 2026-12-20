const caseMenu = document.querySelector('.switch');
document.addEventListener('click', event => {
  if (!caseMenu.contains(event.target)) caseMenu.open = false;
});
caseMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && caseMenu.open) {
    event.stopPropagation();
    caseMenu.open = false;
    caseMenu.querySelector('summary').focus();
  }
});
caseMenu.addEventListener('focusout', event => {
  if (!caseMenu.contains(event.relatedTarget)) caseMenu.open = false;
});
