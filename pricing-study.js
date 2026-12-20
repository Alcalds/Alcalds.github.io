/* Fictional group quotation. No network calls or client pricing data. */
(function () {
  'use strict';
  const rates = Object.freeze({A:1200,B:1800});
  function calculate(service, guests, addon) {
    if (typeof service!=="string" || !Object.hasOwn(rates,service) || !Number.isInteger(guests) || guests<1 || guests>12 || typeof addon!=='boolean') return null;
    const rate=rates[service], tier=guests>=6?15:guests>=4?10:0;
    const base=rate*guests, discount=base*tier/100, extra=addon?250*guests:0;
    return {service,guests,rate,tier,base,discount,extra,total:base-discount+extra};
  }
  if(typeof module==='object' && module.exports){module.exports=calculate;return;}
  const el=id=>document.getElementById(id), form=el('quoteForm');
  if(!form)return;
  const guests=el('quoteGuests'), addon=el('quoteAddon'), download=el('quoteDownload');
  const money=(n,d=0)=>new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
  let current=null, pinned=null;
  const pin=el('pinQuote');
  function difference(value) {
    return value===0?'unchanged':money(Math.abs(value))+(value>0?' more':' less');
  }
  function compare(q) {
    pin.disabled=!q&&!pinned;
    pin.textContent=pinned?'Clear comparison':'Pin for comparison';
    const panel=el('comparison');
    panel.replaceChildren();
    if(!pinned)return;
    const ref=document.createElement('strong');
    ref.textContent=`Pinned · ${pinned.service} × ${pinned.guests}${pinned.extra?' + activity':''} · ${money(pinned.total)}`;
    panel.append(ref);
    if(q)panel.append(`Group total ${difference(q.total-pinned.total)} · Per guest ${difference(q.total/q.guests-pinned.total/pinned.guests)}`);
  }
  pin.addEventListener('click',()=>{pinned=pinned?null:current;compare(current);});
  function render(){
    const n=guests.valueAsNumber, service=form.querySelector('input[name="quoteService"]:checked')?.value;
    current=calculate(service,n,addon.checked);
    compare(current);
    el('quoteHint').textContent=current?money(current.total)+' total':'Check group size';
    guests.setAttribute('aria-invalid',String(!current));
    el('quoteError').textContent=current?'':'Enter a whole number from 1 to 12.';
    el('quoteMinus').disabled=!current||n===1;el('quotePlus').disabled=!current||n===12;download.disabled=!current;
    document.querySelectorAll('#pricing [data-tier]').forEach(t=>{const active=!!current&&Number(t.dataset.tier)===current.tier;t.classList.toggle('is-current',active);if(active)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current');});
    if(!current){
      el('quoteSummary').textContent='Waiting for a valid group size';el('quoteBaseLabel').textContent='Service subtotal';el('quoteDiscountLabel').textContent='Group discount';
      ['quoteBase','quoteDiscount','quoteExtra','quoteTotal','quotePer','quoteSaved'].forEach(id=>el(id).textContent='—');el('quoteTierHint').textContent='Select a valid group size to show its discount.';return;
    }
    const q=current;el('quoteSummary').textContent=`Experience ${q.service} · ${q.guests} ${q.guests===1?'guest':'guests'}`;
    el('quoteBaseLabel').textContent=`${q.guests} × ${money(q.rate)}`;el('quoteBase').textContent=money(q.base);el('quoteDiscountLabel').textContent=`Group discount (${q.tier}%)`;el('quoteDiscount').textContent=q.discount?'−'+money(q.discount):money(0);el('quoteExtra').textContent=money(q.extra);el('quoteTotal').textContent=money(q.total);el('quotePer').textContent=money(q.total/q.guests,2)+' per guest';el('quoteSaved').textContent=q.discount?'Group savings: '+money(q.discount):'No group discount at this size';
    const next=q.guests<4?4:q.guests<6?6:null;
    el('quoteTierHint').textContent=next?`Add ${next-q.guests} ${next-q.guests===1?'guest':'guests'} to reach the ${next===4?10:15}% tier.`:'Highest group discount tier applied.';
  }
  form.addEventListener('input',render);form.addEventListener('change',render);form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('reset',e=>{e.preventDefault();pinned=null;form.querySelector('input[name=quoteService][value=A]').checked=true;guests.value='4';addon.checked=false;render();});
  el('quoteMinus').addEventListener('click',()=>{if(current&&current.guests>1){guests.value=current.guests-1;render();}});
  el('quotePlus').addEventListener('click',()=>{if(current&&current.guests<12){guests.value=current.guests+1;render();}});
  download.addEventListener('click',()=>{render();if(!current)return;const q=current;const text=['DIGITAL LAB — FICTIONAL GROUP QUOTE',`Experience ${q.service} | ${q.guests} ${q.guests===1?"guest":"guests"}`,`Service subtotal: ${money(q.base)}`,`Group discount (${q.tier}%): ${money(q.discount)}`,`Optional activity: ${money(q.extra)}`,`Estimated total: ${money(q.total)}`,`Per guest (rounded): ${money(q.total/q.guests,2)}`,'','Illustrative only. Not Kingfisher Park pricing. No booking or payment. No taxes or fees modeled.'].join('\n');const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='digital-lab-sample-quote.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  render();
})();
