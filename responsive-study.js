(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const preview = el('responsivePreview'), canvas = el('rsCanvas'), fitBox = el('rsFitBox');
  if (!preview) return;
  const compact = matchMedia('(max-width:600px)');
  const defaults = {width:1024,height:600,space:24,type:40,columns:'auto',fit:true};
  let state = {...defaults}, pending = false;
  const css = el('rsSampleStyles').textContent.trim();
  const supportsZoom = CSS.supports('zoom','0.5');
  function updateSize() {
    const fields = [['rsWidth','width',280,1200],['rsHeight','height',360,900]];
    let invalid = false;
    fields.forEach(([id,key,min,max]) => {
      const field=el(id), n=field.valueAsNumber;
      const ok=Number.isInteger(n)&&n>=min&&n<=max;
      field.setAttribute('aria-invalid',String(!ok));
      if(ok)state[key]=n;else invalid=true;
    });
    el('rsSizeError').textContent=invalid?'Enter whole numbers within the allowed ranges. Invalid dimensions retain their last valid value.':'Width 280–1200 · height 360–900.';
    el('rsDownload').disabled=el('rsCopy').disabled=invalid;
    render();
  }
  function render() {
    state.space=Number(el('rsSpace').value);state.type=Number(el('rsType').value);
    state.columns=el('rsColumns').value;state.fit=el('rsFit').checked;
    el('rsSweep').value=state.width;
    el('rsExportStatus').textContent='';
    preview.style.width=state.width+'px';preview.style.height=state.height+'px';
    preview.style.setProperty('--rdp-space',state.space+'px');preview.style.setProperty('--rdp-type',state.type+'px');
    preview.dataset.columns=state.columns;
    el('rsSpaceValue').textContent=state.space+'px';el('rsTypeValue').textContent=state.type+'px';
    el('rsDimensions').textContent=`${state.width} × ${state.height} px`;
    el('rsPresets').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===`${state.width},${state.height}`)));
    el('rsCode').value=css+'\n\n/* Current configuration. Set data-columns="'+state.columns+'" on .rdp-preview. */\n.rdp-preview {\n  width: '+state.width+'px;\n  height: '+state.height+'px;\n  --rdp-space: '+state.space+'px;\n  --rdp-type: '+state.type+'px;\n}\n';
    // Include the override in the export even without a data attribute.
    if(state.columns!=='auto')el('rsCode').value+='\n.rdp-preview .rdp-cards { grid-template-columns:repeat('+state.columns+',minmax(160px,1fr)); }\n';
    schedule();
  }
  function inspect() {
    pending=false;
    const style=getComputedStyle(canvas);
    const available=Math.max(1,canvas.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
    const scale=state.fit&&supportsZoom?Math.min(1,available/state.width):1;
    preview.style.zoom=String(scale);
    fitBox.style.width=(state.width*scale)+'px';
    el('rsScale').textContent=state.fit&&!supportsZoom?'Fit unsupported · 100%':`${Math.round(scale*100)}% display scale`;
    const width=preview.clientWidth, overflow=Math.max(0,preview.scrollWidth-width);
    const columns=getComputedStyle(preview.querySelector('.rdp-cards')).gridTemplateColumns.trim().split(/\s+/).length;
    const breakpoint=width>=760?'Wide':width>=480?'Medium':'Narrow';
    el('rsRepair').hidden=overflow<=1||state.columns==='auto';
    el('rsLive').textContent=breakpoint+' · '+columns+(columns===1?' column':' columns')+(overflow>1?' · Overflow':'');
    el('rsMeasured').textContent=width+' px';
    el('rsGrid').textContent=`${columns} ${columns===1?'column':'columns'} / ${breakpoint}`;
    el('rsOverflow').textContent=overflow>1?`${overflow} px`:'None';
    el('rsOverflow').classList.toggle('rs-warning',overflow>1);
    el('rsMarker').style.left=Math.max(0,Math.min(100,(width-280)/920*100))+'%';
    const vertical=preview.scrollHeight>preview.clientHeight+1;
    el('rsAdvice').textContent=(overflow>1?'Horizontal overflow detected. Try adaptive columns, less spacing or a wider viewport.':'No horizontal overflow detected.')+(vertical?' Vertical scrolling is expected for this height.':' Content fits vertically.');
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(inspect);}}
  function reset(){Object.assign(state,defaults,compact.matches?{width:390,height:740}:{});
    el('rsWidth').value=state.width;el('rsHeight').value=state.height;el('rsSpace').value=state.space;el('rsType').value=state.type;el('rsColumns').value=state.columns;el('rsFit').checked=state.fit;el('rsExportStatus').textContent='';preview.scrollTop=preview.scrollLeft=0;canvas.scrollTop=canvas.scrollLeft=0;updateSize();}
  function resizeTo(value){
    el('rsWidth').value=value;
    updateSize();
  }
  el('rsSweep').oninput=e=>resizeTo(e.target.value);
  document.querySelectorAll('[data-width]').forEach(b=>b.onclick=()=>resizeTo(b.dataset.width));
  el('rsRepair').onclick=()=>{
    el('rsColumns').value='auto';
    preview.scrollLeft=0;
    render();
    el('rsSweep').focus();
  };
  el('rsPresets').addEventListener('click',e=>{const b=e.target.closest('button[data-size]');if(!b)return;const [w,h]=b.dataset.size.split(',');el('rsWidth').value=w;el('rsHeight').value=h;updateSize();});
  ['rsWidth','rsHeight'].forEach(id=>el(id).addEventListener('input',updateSize));
  ['rsSpace','rsType'].forEach(id=>el(id).addEventListener('input',render));
  ['rsColumns','rsFit'].forEach(id=>el(id).addEventListener('change',render));
  el('rsReset').addEventListener('click',reset);
  el('rsCopy').addEventListener('click',async()=>{const code=el('rsCode');try{await navigator.clipboard.writeText(code.value);el('rsExportStatus').textContent='CSS copied.';}catch{code.focus();code.select();el('rsExportStatus').textContent='Clipboard unavailable. CSS selected; copy manually.';}});
  el('rsDownload').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([el('rsCode').value],{type:'text/css;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='layout-study.css';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);el('rsExportStatus').textContent='CSS download requested.';});
  if('ResizeObserver' in window){const observer=new ResizeObserver(schedule);observer.observe(canvas);observer.observe(preview);}else window.addEventListener('resize',schedule);
  reset();
})();
