/* Fictional, deterministic local workflow; no external services. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const root = byId('automation'); if (!root) return;
  const records = [
    ['M001','Monthly report','report.pdf','incoming',true,'a1',false],
    ['M002','Invoice submission','invoice.pdf','incoming',true,'a2',false],
    ['M003','Resent report','report.pdf','incoming',true,'a1',false],
    ['M004','Sent acknowledgement','notes.txt','outgoing',true,'a4',false],
    ['M005','Incomplete report',null,'incoming',true,'a5',false],
    ['M006','Photo submission','photo.jpg','incoming',true,'a6',false],
    ['M007','Inventory submission','inventory.pdf','incoming',true,'a7',true],
    ['M008','Community newsletter','news.pdf','incoming',false,'a8',false]
  ].map(([id,subject,attachment,direction,relevant,key,transient])=>({id,subject,attachment,direction,relevant,key,transient}));
  let states, committed, events, cursor, active, selected, lastNode, lastMessage;
  const play=byId('playFlow');
  let timer=null;
  function pause(){
    clearInterval(timer);
    timer=null;
    play.textContent='Play steps';
  }
  play.addEventListener('click',()=>{
    if(timer!==null){pause();return;}
    play.textContent='Pause';
    timer=setInterval(()=>{advance();render();},850);
    advance(); render();
  });
  window.addEventListener('hashchange',()=>{if(location.hash!=='#automation')pause();});
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  root.addEventListener('click',e=>{if(e.target.closest('button') && e.target!==play)pause();},true);
  function reset() {
    pause();
    states = records.map(()=>({status:'Queued',attempts:0,path:null,reason:null,trace:[]}));
    committed=new Set(); events=[];cursor=0;active=null;selected=0;lastNode=null;lastMessage='Ready to process M001'; render();
  }
  function event(i,node,detail) { const e={id:records[i].id,node,detail};events.push(e);states[i].trace.push({node,detail});lastNode=node;lastMessage=`${e.id} · ${detail}`; }
  function finish(i,status,reason,path=null) { Object.assign(states[i],{status,reason,path});if(!active.retry)cursor++;active=null; }
  function advance() {
    if (!active) {
      if(cursor>=records.length)return false;
      active={i:cursor,node:'intake',retry:false};
    }
    const {i,node}=active, m=records[i], r=states[i];selected=i;
    switch(node) {
      case 'intake': r.status='Processing';r.attempts++;r.reason=null;event(i,node,`Read message (attempt ${r.attempts})`);active.node='screen';break;
      case 'screen': event(i,node,m.direction==='outgoing'?'Outgoing message':!m.relevant?'Unrelated message':'Incoming and relevant');active.node=m.direction==='outgoing'||!m.relevant?'skip':'validate';break;
      case 'skip': {const reason=m.direction==='outgoing'?'Outgoing message':'Unrelated message';event(i,node,reason);finish(i,'Skipped',reason);break;}
      case 'validate': event(i,node,m.attachment?'Attachment present':'No attachment');active.node=m.attachment?'dedupe':'review';break;
      case 'review': event(i,node,'Manual review required');finish(i,'Review','No attachment');break;
      case 'dedupe': event(i,node,committed.has(m.key)?'Key already committed':'New attachment key');active.node=committed.has(m.key)?'duplicate':'save';break;
      case 'duplicate': event(i,node,'Duplicate skipped');finish(i,'Duplicate','Key already committed');break;
      case 'save': {
        if(m.transient&&r.attempts===1){event(i,node,'Simulated save failure; no key committed');active.node='failed';break;}
        const path=`${m.attachment.endsWith('.pdf')?'Documents':'Media'}/${m.attachment}`;
        committed.add(m.key);event(i,node,`Filed ${path}`);finish(i,'Filed','Saved and registered',path);break;
      }
      case 'failed': event(i,node,'Added to retry queue');finish(i,'Failed','Transient save error');break;
    }
    return true;
  }
  function nextMessage(){if(!advance())return;while(active)advance();}
  function runBatch(){while(active||cursor<records.length)nextMessage();}
  function retry(){if(active||cursor<records.length)return;const failed=states.map((r,i)=>r.status==='Failed'?i:-1).filter(i=>i>=0);for(const i of failed){active={i,node:'intake',retry:true};nextMessage();}}
  function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
  function highlight(){
    byId('flowActive').textContent=lastMessage;
    root.querySelectorAll('[data-node]').forEach(n=>{
      n.classList.toggle('is-active',n.dataset.node===lastNode);
      n.classList.toggle('is-visited',states[selected].trace.some(t=>t.node===n.dataset.node));
    });
  }
  function selectRecord(i){
    selected=i;
    const r=states[i];
    lastNode=r.trace.at(-1)?.node||null;
    lastMessage=records[i].id+' · '+(r.path||r.reason||r.trace.at(-1)?.detail||r.status);
    highlight(); inspect();
  }
  const queue=records.map((m,i)=>{
    const button=element('button');
    button.type='button';
    button.append(element('strong',m.id),element('span'));
    button.addEventListener('click',()=>selectRecord(i));
    byId('queue').append(button);
    return button;
  });
  function inspect(){
    queue.forEach((button,i)=>{
      button.lastChild.textContent=states[i].status;
      button.className='result-'+states[i].status.toLowerCase();
      button.setAttribute('aria-pressed',String(i===selected));
    });
    const m=records[selected], r=states[selected];const match=records.find((other,i)=>other.key===m.key&&states[i].status==='Filed');
    const info={Queued:'Waiting for intake',Processing:r.trace.at(-1)?.detail,Filed:r.path,Duplicate:'Already filed as '+match?.id,Review:'Missing attachment · request a file',Failed:'Save failed · retry after the batch',Skipped:r.reason};
    byId('decision').textContent=m.id+' · '+info[r.status];
    byId('flowSelected').textContent=m.id;byId('flowInput').textContent=JSON.stringify({id:m.id,subject:m.subject,attachment:m.attachment,direction:m.direction,relevant:m.relevant,attachmentKey:m.key,simulateFailure:m.transient},null,2);byId('flowOutput').textContent=JSON.stringify({status:r.status,attempts:r.attempts,path:r.path,reason:r.reason,keyCommitted:r.status==='Filed'},null,2);root.querySelectorAll('.flow-record').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));}
  function render(){
    const count=status=>states.filter(s=>s.status===status).length;
    byId('batchProgress').value=cursor;
    byId('flowProcessed').textContent=`${cursor} / ${records.length}`;byId('flowFiled').textContent=count('Filed');byId('flowSkipped').textContent=count('Skipped')+count('Duplicate');byId('flowIssues').textContent=count('Review')+count('Failed');
    byId('autoCount').textContent=`${cursor} / ${records.length} processed · ${committed.size} filed · ${count('Failed')} retryable`;
    highlight();
    // Keep focused record buttons mounted while the batch advances.
    const rows=records.map((m,i)=>{const row=byId('autoRows').rows[i];
      if(row){
        const result=row.cells[1].firstChild;
        result.className='flow-result result-'+states[i].status.toLowerCase();
        result.textContent=states[i].status;
        return row;
      }
      const tr=element('tr');const td=element('td');const b=element('button',undefined,'flow-record');b.type='button';b.append(element('strong',`${m.id} · ${m.subject}`),element('small',m.attachment||'No attachment'));b.addEventListener('click',()=>selectRecord(i));td.append(b);const status=element('td');status.append(element('span',states[i].status,`flow-result result-${states[i].status.toLowerCase()}`));tr.append(td,status);return tr;});
    if(!byId('autoRows').rows.length)byId('autoRows').replaceChildren(...rows);
    inspect();
    const log=byId('autoLog');log.replaceChildren(...(events.length?events.map((e,i)=>{const li=element('li');li.append(element('span',String(i+1).padStart(2,'0')),element('b',e.id),element('span',`${e.node} — ${e.detail}`));return li;}):[element('li','No events yet. Select Step node or Run batch.') ]));byId('flowEvents').textContent=`${events.length} events`;log.scrollTop=log.scrollHeight;
    const done=!active&&cursor===records.length;
    if(done)pause();
    const finishedWithFocus=done&&['playFlow','flowStep','processNext','processAll','flowRetry'].includes(document.activeElement?.id);
    ['playFlow','flowStep','processNext','processAll'].forEach(id=>byId(id).disabled=done);byId('flowRetry').disabled=!done||!count('Failed');
    if(finishedWithFocus)byId(count('Failed')?'flowRetry':'flowReset').focus({preventScroll:true});
  }
  byId('flowStep').addEventListener('click',()=>{advance();render();});byId('processNext').addEventListener('click',()=>{nextMessage();render();});byId('processAll').addEventListener('click',()=>{runBatch();render();});byId('flowRetry').addEventListener('click',()=>{retry();render();});byId('flowReset').addEventListener('click',reset);reset();
})();
