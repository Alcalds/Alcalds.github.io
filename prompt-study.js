(() => {
'use strict';
const el=id=>document.getElementById(id), labels=['Role','Objective','Context','Requirements','Constraints','Tone','Output format','Validation'], core=[0,1,2,3,6,7], fields=labels.map((_,i)=>el('p'+i)), key='jalcalde.brief.v1';
const templates={
web:['Act as an experienced front-end developer.','Design a responsive visitor booking page.','A fictional nature park needs a clear journey from activity selection to booking information.','Show service options and availability guidance.\nMake the interface responsive and keyboard accessible.\nProvide clear error and empty states.','Use HTML, CSS and JavaScript. No real payment or customer information.','Clear, concise and welcoming.','Implementation files, a short design rationale and a test checklist.','Check 320px, 768px and 1440px widths. Test keyboard navigation and invalid inputs.'],
flow:['Act as a workflow automation designer.','Plan a document intake and classification workflow.','A fictional team receives recurring reports with attachments.','Screen incoming messages.\nValidate attachments.\nPrevent duplicates and log exceptions.','Use synthetic messages only. Do not send emails or connect to accounts.','Direct and technically precise.','Process map, pseudocode and example input/output.','Test a duplicate, missing attachment and transient failure; verify safe retry.'],
data:['Act as a reporting analyst.','Develop a submission completeness dashboard.','A fictional register tracks expected and received reports across reporting periods.','Calculate completeness and on-time rates.\nSeparate KPI scope from detail filters.\nProvide a filtered CSV export.','Use synthetic data only. Do not invent source figures.','Clear and evidence-based.','Dashboard specification, formulas and validation cases.','Reconcile counts to source records and check empty filters and zero denominators.'],
doc:['Act as a technical editor.','Revise a draft for clarity and consistency.','A fictional internal memorandum contains instructions and a reporting table.','Preserve factual meaning.\nImprove sentence structure and heading hierarchy.\nFlag unsupported claims instead of adding them.','Do not invent dates, figures or authorities. Remove confidential identifiers.','Professional and concise.','Revised draft and a brief change summary.','Compare the revision against the source; check dates, figures, terminology and layout.']};
const status=msg=>{el('promptStatus').textContent=msg};
const values=()=>fields.map(f=>f.value.trim());
const steps=[el('definition'),el('delivery')];
function showStep(index){
 el('promptResult').scrollTop=index?el('promptResult').scrollHeight:0;
 steps.forEach((panel,i)=>{
   panel.hidden=i!==index;
   el('step'+i).setAttribute('aria-pressed',String(i===index));
 });
}
steps.forEach((_,i)=>el('step'+i).onclick=()=>showStep(i));
el('findGap').onclick=()=>{
 const i=core.find(i=>!fields[i].value.trim());
 if(i!==undefined){showStep(i<4?0:1);fields[i].focus();}
};
function render(){const v=values(),missing=core.filter(i=>!v[i]),filled=v.filter(Boolean).length;const text=labels.map((label,i)=>v[i]?`${label.toUpperCase()}\n${v[i]}`:core.includes(i)?`${label.toUpperCase()}\n[Specify ${label.toLowerCase()}]`:null).filter(Boolean).join('\n\n');el('promptResult').value=text;
 el('findGap').hidden=!missing.length;
 steps.forEach((_,i)=>{
   const required=core.filter(n=>Math.floor(n/4)===i);
   el('done'+i).textContent=required.filter(n=>v[n]).length+' / '+required.length;
 });
 el('briefCount').textContent=`${filled} / 8 filled`;const bar=document.querySelector('.brief-progress');bar.setAttribute('aria-valuenow',String(filled));bar.firstElementChild.style.width=`${filled/8*100}%`;el('briefMissing').textContent=missing.length?'Missing core fields: '+missing.map(i=>labels[i]).join(', ')+'.':'All six core fields present. Review the wording before use.';el('briefMissing').classList.toggle('brief-ready',!missing.length);el('briefWords').textContent=`${text.trim().split(/\s+/).filter(Boolean).length} words · ${text.length} characters`;el('copyPrompt').disabled=el('briefExport').disabled=!!missing.length;fields.forEach((f,i)=>{f.setAttribute('aria-required',String(core.includes(i)));});return !missing.length;}
function apply(v){showStep(0);fields.forEach((f,i)=>f.value=v[i]);render();}
fields.forEach(f=>f.addEventListener('input',()=>{render();status('');}));
el('briefLoad').onclick=()=>{const template=templates[el('briefTemplate').value];if(!template){status('Choose a template.');return;}apply(template);status('Template loaded. Edit the example to fit your project.');};
el('briefClear').onclick=()=>{apply(labels.map(()=>''));status('Fields cleared. Saved draft, if any, was not changed.');};
el('copyPrompt').onclick=async()=>{if(!render())return;try{await navigator.clipboard.writeText(el('promptResult').value);status('Prompt copied.');}catch{el('promptResult').focus();el('promptResult').select();status('Clipboard unavailable. The text is selected; copy it manually.');}};
el('briefExport').onclick=()=>{if(!render())return;const url=URL.createObjectURL(new Blob([el('promptResult').value+'\n'],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='project-brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Text download requested.');};
el('briefSave').onclick=()=>{try{localStorage.setItem(key,JSON.stringify({version:1,fields:fields.map(f=>f.value)}));status('Draft saved in this browser.');}catch{status('Local storage is unavailable. Download a text copy instead.');}};
el('briefRestore').onclick=()=>{try{const raw=localStorage.getItem(key);if(!raw){status('No saved draft found.');return;}const d=JSON.parse(raw);if(d.version!==1||!Array.isArray(d.fields)||d.fields.length!==8||!d.fields.every(x=>typeof x==='string'&&x.length<=4000))throw Error('Invalid draft');apply(d.fields);status('Saved draft restored.');}catch{status('Saved draft unavailable or invalid. Current fields unchanged.');}};
el('briefForget').onclick=()=>{try{localStorage.removeItem(key);status('Saved draft deleted. Current fields unchanged.');}catch{status('Local storage is unavailable.');}};
apply(templates.web);
})();
