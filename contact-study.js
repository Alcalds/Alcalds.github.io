// Stage 12: inquiry intent and message feedback; no external requests.
(() => {
 const form = document.getElementById('contactForm'); if (!form) return;
 const type = document.getElementById('inquiryType'), message = document.getElementById('contactMessage'), count = document.getElementById('ctCount');
 const update = () => { count.textContent = `${message.value.length} / 3000 characters`; };
 message.addEventListener('input', update); update();
 const intents = {job:'Job opportunity', project:'Website or digital project', cv:'Request detailed CV'};
 const key = new URLSearchParams(location.search).get('inquiry');
 if (Object.hasOwn(intents,key) && !type.value) { type.value=intents[key]; type.dispatchEvent(new Event('change')); }
})();
