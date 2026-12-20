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

// V14.4.1: normal browser POST to Apps Script; no cross-origin fetch or false success.
(() => {
 const form=document.getElementById('contactForm'); if(!form) return;
 const button=form.querySelector('.ct-send'), status=document.getElementById('contactDeliveryStatus');
 const endpoint=String(window.PORTFOLIO_CONTACT_ENDPOINT||'').trim();
 const valid=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint);
 const original=button.innerHTML;
 function ready(){
   button.disabled=!valid; button.innerHTML=original;
   status.textContent=valid?'Your inquiry will be recorded in a private Google Sheet. A reference number appears after successful recording.':'Online inquiries are not configured yet. Please use the direct email link.';
   if(valid) form.action=endpoint;
 }
 ready(); window.addEventListener('pageshow',ready);
 form.addEventListener('submit',e=>{
   if(!valid){e.preventDefault();ready();return;}
   if(button.disabled){e.preventDefault();return;}
   button.disabled=true;button.textContent='Submitting…';status.textContent='Submitting your inquiry. Please wait for the confirmation page.';
 });
})();
