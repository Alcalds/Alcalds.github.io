(() => {
'use strict';
const root=document.getElementById('analytics'); if(!root)return;
const el=id=>document.getElementById(id), months=['2026-10','2026-11'], statuses=['On time','Late','Missing'];
const rows=Array.from({length:36},(_,i)=>{const status=i%7===0?'Missing':i%5===0?'Late':'On time';return {unit:'Unit '+String(i%18+1).padStart(2,'0'),month:months[Math.floor(i/18)],category:['Operations','Finance','Quality'][i%3],status,validation:status==='Missing'?'Not received':i%8===0?'Attachment review':i%11===0?'Period review':'Complete'};});
const stats=data=>{const on=data.filter(r=>r.status==='On time').length,late=data.filter(r=>r.status==='Late').length,n=data.length,received=on+late,flagged=data.filter(r=>!['Complete','Not received'].includes(r.validation)).length;return {n,on,late,missing:n-received,received,flagged,rate:n?received/n*100:null};};
const pct=n=>n===null?'—':n.toFixed(1)+'%';const node=(tag,text,cls)=>{const d=document.createElement(tag);if(text!==undefined)d.textContent=text;if(cls)d.className=cls;return d;};
let qualityOnly=false, visible=[];
function render(){
 for(const id of ['month','category','biStatus','trendMetric']){
   if(el(id).selectedIndex<0)el(id).value='all';
 }
 const categoryRows=rows.filter(r=>el('category').value==='all'||r.category===el('category').value),scope=categoryRows.filter(r=>el('month').value==='all'||r.month===el('month').value),s=stats(scope);
 el('analyticsKpi').replaceChildren(...[['Expected',s.n,'Scheduled submissions'],['Received',s.received,'On time + late'],['Completeness',pct(s.rate),`${s.received} of ${s.n} received`],['On-time rate',pct(s.n?s.on/s.n*100:null),`${s.on} of ${s.n} expected`]].map(([label,value,caption])=>{const d=node('div');d.append(node('small',label),node('strong',value),node('span',caption));return d;}));
 el('biScope').textContent=`KPI scope: ${el('month').selectedOptions[0].text} · ${el('category').selectedOptions[0].text}.`;
 const counts=[s.on,s.late,s.missing];el('biDistribution').replaceChildren(...counts.map((n,i)=>{const d=node('span',n?String(n):'',`bi-segment bi-s${i}`);d.style.flexGrow=n;d.hidden=n===0;d.title=`${statuses[i]}: ${n}`;return d;}));
 el('analyticsBars').replaceChildren(...counts.map((n,i)=>{const b=node('button',undefined,'bi-status-btn');b.type='button';b.setAttribute('aria-pressed',String(el('biStatus').value===statuses[i]));b.append(node('i',undefined,`bi-s${i}`),node('span',statuses[i]),node('strong',`${n} / ${s.n}`));b.onclick=()=>{el('biStatus').value=el('biStatus').value===statuses[i]?'all':statuses[i];render();el('analyticsBars').children[i].focus();};return b;}));
 const flags=el('trendMetric').value==='flags';
 const periods=months.map(m=>stats(categoryRows.filter(r=>r.month===m)));
 el('biTrend').replaceChildren(...periods.map((v,i)=>{const d=node('div',undefined,'bi-period');const b=node('button',undefined,'bi-period-label');b.type='button';b.setAttribute('aria-pressed',String(el('month').value===months[i]));b.append(node('span',i?'November':'October'),node('strong',flags?String(v.flagged):pct(v.rate)));b.onclick=()=>{el('month').value=el('month').value===months[i]?'all':months[i];render();el('biTrend').children[i].firstChild.focus();};const track=node('div',undefined,'bi-track');const bar=node('span');bar.style.width=(flags?100*v.flagged/(v.received||1):v.rate??0)+'%';track.append(bar);d.append(b,track,node('small',flags?`${v.flagged} of ${v.received} received need review`:`${v.received} of ${v.n} received`));return d;}));
 const change=periods[1].flagged-periods[0].flagged;
 const delta=periods[1].rate-periods[0].rate;
 el('biDelta').textContent=flags?(change===0?'Same number flagged in both months.':Math.abs(change)+(change>0?' more':' fewer')+' flagged in November.'):`November vs October: ${delta>0?'+':''}${delta.toFixed(1)} percentage points.`;
 el('biQuality').textContent=`${s.flagged} of ${s.received} received need review`;el('biQualityNote').textContent='Fictional attachment and period checks. Missing submissions are tracked separately.';el('biReview').setAttribute('aria-pressed',String(qualityOnly));
 const missing=scope.filter(r=>r.status==='Missing');
 const units=[...new Set(missing.map(r=>r.unit.slice(-2)))].sort();
 el('priority').textContent=missing.length
   ? 'Follow up on '+missing.length+' missing '+(missing.length===1?'report':'reports')+' · '+(units.length===1?'Unit ':'Units ')+units.join(', ')
   : 'All expected reports received';
 el('biReview').textContent=qualityOnly?'Show all checks':'Inspect flagged records';
 el('biQualityNote').textContent='Check attachments or reporting periods. Missing files are counted separately.';
 const q=el('searchRows').value.trim().toLowerCase(),status=el('biStatus').value;
 visible=scope.filter(r=>(status==='all'||status===r.status)&&(!qualityOnly||!['Complete','Not received'].includes(r.validation))&&Object.values(r).join(' ').toLowerCase().includes(q));
 el('analyticsRows').replaceChildren(...(visible.length?visible.map(r=>{const tr=node('tr');Object.values(r).forEach((v,i)=>{const td=node('td');td.append(i===3?node('span',v,`bi-pill bi-s${statuses.indexOf(v)}`):node('span',v));tr.append(td);});return tr;}):[(()=>{const tr=node('tr'),td=node('td','No matching records. Change or clear detail filters.','bi-empty');td.colSpan=5;tr.append(td);return tr;})()]));
 el('biSelection').textContent=[qualityOnly?'Flagged only':'',status==='all'?'':status,q?'Search applied':''].filter(Boolean).join(' · ')||'All records in scope';
 el('biCount').textContent=`${visible.length} of ${s.n} records`;el('biExportNote').textContent=visible.length?'CSV includes only the visible rows.':'Clear detail filters to see records.';el('exportCsv').disabled=!visible.length;
}
function clearDetail(){el('biStatus').value='all';el('searchRows').value='';qualityOnly=false;}
['month','category','biStatus','searchRows'].forEach(id=>el(id).addEventListener('input',render));el('biReview').onclick=()=>{qualityOnly=!qualityOnly;render();};el('biClearDetail').onclick=()=>{clearDetail();render();};el('trendMetric').onchange=render;el('biReset').onclick=()=>{el('trendMetric').value='all';el('month').value=el('category').value='all';clearDetail();render();};
el('exportCsv').onclick=()=>{if(!visible.length)return;const cell=v=>'"'+String(v).replace(/"/g,'""')+'"';const csv=[['Unit','Period','Category','Submission','Validation'],...visible.map(r=>Object.values(r))].map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n';const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='digital-lab-fictional-report.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};render();
})();
