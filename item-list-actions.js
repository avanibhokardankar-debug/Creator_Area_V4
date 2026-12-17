/* Local prototype workflows. Replace processDemo() with service calls when an AI backend is connected. */
(() => {
  const byId = id => document.getElementById(id);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const makeOption = (text, value) => { const option = document.createElement('option'); option.textContent = text; option.value = value; return option; };
  const author = 'Prashant Chaudhary';
  const records = new WeakMap();
  let context = null;
  let work = null;
  let timers = [];
  const categories = [
    ['Technical Accuracy','technical_0013dO.png','bi-display'],
    ['Psychometric Design','psycometric_0013do.png','bi-book'],
    ['Punctuation Perfect','punctuation_0013dn.png','bi-pencil'],
    ['Grammar & Syntax','grammar_0013dN.png','bi-type'],
    ['Formatting & Styling','formating_0013dl.png','bi-text-paragraph'],
    ['Conventions & Standards','convension_0013dm.png','bi-file-earmark-check'],
    ['Duplicate Prevention','duplicate_0013dW.png','bi-files'],
    ['Explanation Clarity','explanation_0013dv.png','bi-lightbulb'],
    ['Ambiguity Resolution','ambiguity_0013dw.png','bi-signpost-split'],
    ['Unclassified / Other','others_0013dM.png','bi-three-dots']
  ];
  function timestamp(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date);
    const value = key => parts.find(p => p.type === key)?.value;
    return `${value('day')}-${value('month')}-${value('year')} ${value('hour')}:${value('minute')}:${value('second')}`;
  }
  const questionDemo = {
    guid:'04lPM',
    original:{stem:'Which  statement correctly describes Python ?',options:[
      {id:'A',text:'Python is dynamically typed.',is_correct:true,explanation:'Python checks the type of a value at runtime.'},
      {id:'B',text:'Python requires  variable types to be declared before use.',is_correct:false,explanation:''},
      {id:'C',text:'Python can only be used for desktop applications.',is_correct:false,explanation:'Python is also used for web development, automation and data analysis.'},
      {id:'D',text:'Python source code must always be compiled manually before it can run.',is_correct:false,explanation:'The Python interpreter handles compilation to bytecode automatically.'}
    ]},
    corrected:{stem:'Which statement correctly describes Python?',options:[
      {id:'A',text:'Python is dynamically typed.',is_correct:true,explanation:'Python checks the type of a value at runtime.'},
      {id:'B',text:'Python requires variable types to be declared before use.',is_correct:false,explanation:'Python does not require variable type declarations. A name can be bound to values of different types at runtime.'},
      {id:'C',text:'Python can only be used for desktop applications.',is_correct:false,explanation:'Python supports web development, automation, and data analysis in addition to desktop applications.'},
      {id:'D',text:'Python source code must always be compiled manually before it can run.',is_correct:false,explanation:'The Python interpreter handles compilation to bytecode automatically.'}
    ]}
  };
  function item(row) {
    if (records.has(row)) return records.get(row);
    const title = row.querySelector('.question-stem-text')?.textContent.trim() || 'Untitled item';
    let answers=[];try { answers=JSON.parse(row.dataset.answers||'[]');if(!Array.isArray(answers))answers=[]; } catch {}
    const model = {row,guid:row.dataset.guid || row.dataset.itemId,type:row.dataset.type || 'card',history:[],versions:[],sources:[],latest:null};
    model.latest = {number:Number(row.dataset.version || 1),title,stem:row.dataset.content || title,solution:row.dataset.solution || '',remediation:'',answers,correct:String.fromCharCode(65+Math.max(0,answers.findIndex(answer=>answer?.is_correct))),status:row.dataset.status === 'published' ? 'Published' : 'In Draft',fixed:false,discarded:false};
    model.latest.question = model.type === 'quiz';
    if (model.type === 'quiz') {
      let corrected;
      if (model.guid === questionDemo.guid && !row.dataset.content && !answers.length) {
        model.latest.stem = questionDemo.original.stem;
        model.latest.answers = JSON.parse(JSON.stringify(questionDemo.original.options));
        model.latest.correct = 'A';
        corrected = questionDemo.corrected;
      }
      if (row.dataset.aiFixedQuestion) { try { corrected = JSON.parse(row.dataset.aiFixedQuestion); } catch {} }
      if (corrected) model.questionProposal = {sourceVersion:Number(row.dataset.aiFixSourceVersion || model.latest.number),value:corrected};
    }
    model.versions.push(model.latest);
    model.history.push({author,status:'In Draft',updated:'12-Oct-2026 15:35:14',action:'Draft updated',version:model.latest.number});
    records.set(row,model); return model;
  }
  function addLog(model, action, changes = [], details = []) {
    model.history.unshift({author,status:model.latest.status,updated:timestamp(),action,version:model.latest.number,changes:[...changes],details:JSON.parse(JSON.stringify(details))});
  }
  function updateRow(model) {
    const row=model.row, version=model.latest;
    row.dataset.version=String(version.number);row.dataset.content=version.stem;row.dataset.solution=version.solution;row.dataset.answers=JSON.stringify(version.answers||[]);
    row.dataset.status=version.status === 'Published' ? 'published' : 'designer';
    const stem=row.querySelector('.question-stem-text');if(stem)stem.textContent=version.title || version.stem;
    const badge=row.querySelector('.item-status-badge');
    if(badge){badge.textContent=version.status==='Published'?'Published':'Draft';badge.className=`item-status-badge ${version.status==='Published'?'item-status-published':'item-status-draft'}`;badge.setAttribute('data-bs-title',`Status: ${version.status}`);}
    const pill=row.querySelector('.audit-score-pill');
    const currentReport=version.audit;
    row.dataset.audited=String(Boolean(currentReport));
    if(pill){pill.classList.toggle('d-none',!currentReport);if(currentReport){pill.innerHTML=`<i class="bi bi-shield-check me-1"></i>Audit: ${currentReport.score}%`;pill.setAttribute('data-bs-title',`Latest version v${version.number}: ${currentReport.score}%`);}}
    row.querySelector('.audit-score-sep')?.classList.toggle('d-none',!currentReport);
    context?.refresh?.();
  }
  function inlineRevision(before, after) {
    before=String(before??''); after=String(after??'');
    if(before===after)return escape(after);
    const a=before.match(/\s+|[^\s]+/g)||[], b=after.match(/\s+|[^\s]+/g)||[];
    let prefix=0;while(prefix<a.length&&prefix<b.length&&a[prefix]===b[prefix])prefix++;
    let suffix=0;while(suffix<a.length-prefix&&suffix<b.length-prefix&&a[a.length-1-suffix]===b[b.length-1-suffix])suffix++;
    const old=a.slice(prefix,a.length-suffix), next=b.slice(prefix,b.length-suffix);
    let middle='';
    if(old.length*next.length<=200000){
      const dp=Array.from({length:old.length+1},()=>new Uint16Array(next.length+1));
      for(let i=old.length-1;i>=0;i--)for(let j=next.length-1;j>=0;j--)dp[i][j]=old[i]===next[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);
      let i=0,j=0,kind='',chunk='';
      const flush=()=>{if(chunk)middle+=kind?`<${kind}>${escape(chunk)}</${kind}>`:escape(chunk);chunk='';};
      const add=(type,text)=>{if(type!==kind){flush();kind=type;}chunk+=text;};
      while(i<old.length||j<next.length){if(i<old.length&&j<next.length&&old[i]===next[j]){add('',old[i++]);j++;}else if(j<next.length&&(i===old.length||dp[i][j+1]>dp[i+1][j]))add('ins',next[j++]);else add('del',old[i++]);}flush();
    }else middle=(old.length?`<del>${escape(old.join(''))}</del>`:'')+(next.length?`<ins>${escape(next.join(''))}</ins>`:'');
    return escape(a.slice(0,prefix).join(''))+middle+escape(suffix?a.slice(-suffix).join(''):'');
  }
  function questionDocument(version, original=version, revised=false, annotated=false) {
    const changed = (before, after) => revised && JSON.stringify(before) !== JSON.stringify(after);
    const text = (old,value) => annotated ? inlineRevision(old,value) : escape(value);
    const highlight = yes => yes ? ' is-revised' : '';
    const options = version.answers || [];
    return `<section class="item-question-stem item-document-field${highlight(changed(original.stem,version.stem))}" data-field="stem" data-changed="${changed(original.stem,version.stem)}"><h3>Question</h3><p>${text(original.stem,version.stem)}</p></section><section class="item-question-options"><h3>Answer options</h3>${options.length?options.map((value,index)=>{
      const option=typeof value==='string'?{text:value,is_correct:String.fromCharCode(65+index)===version.correct}:value;
      const oldValue=original.answers?.[index];
      const old=typeof oldValue==='string'?{text:oldValue,is_correct:String.fromCharCode(65+index)===original.correct}:oldValue||{};
      const letter=option.id||String.fromCharCode(65+index);
      return `<article class="item-question-option"><header><strong>Option ${escape(letter)}</strong><span class="item-answer-state ${option.is_correct?'is-correct':''}${highlight(changed(old.is_correct,option.is_correct))}">${annotated?inlineRevision(old.is_correct?'Correct':'Incorrect',option.is_correct?'Correct':'Incorrect'):(option.is_correct?'Correct':'Incorrect')}</span></header><div class="item-question-option-text${highlight(changed(old.text,option.text))}" data-field="answers.${index}.text">${text(old.text,option.text)}</div><div class="item-question-option-explanation${highlight(changed(old.explanation,option.explanation))}" data-field="answers.${index}.explanation"><h4>Explanation</h4>${(option.explanation||(annotated&&old.explanation))?`<p>${text(old.explanation,option.explanation)}</p>`:'<span class="item-compare-empty">Not provided</span>'}</div></article>`;
    }).join(''):'<p class="item-compare-empty">No answer options provided.</p>'}</section>${(version.solution||(annotated&&original.solution))?`<section class="item-document-field${highlight(changed(original.solution,version.solution))}"><h3>Overall explanation</h3><p>${text(original.solution,version.solution)}</p></section>`:''}`;
  }
  function preview(version) {
    if (version.question) return `<article class="item-result-preview item-question-preview">${questionDocument(version)}</article>`;
    return `<article class="item-result-preview"><h3>${escape(version.title)}</h3><p>${escape(version.stem)}</p>${version.answers?.some(Boolean)?`<h4>Answer options</h4><ol type="A">${version.answers.map((answer,index)=>`<li>${escape(typeof answer==='object'?answer.text:answer)}${String.fromCharCode(65+index)===version.correct?' <strong>(Correct)</strong>':''}</li>`).join('')}</ol>`:''}${version.solution?`<h4>Explanation</h4><p>${escape(version.solution)}</p>`:''}${version.remediation?`<h4>Further practice</h4><p>${escape(version.remediation)}</p>`:''}</article>`;
  }
  function subjectCard(model) {
    return `<div class="item-subject-card"><i class="bi bi-file-earmark-text" aria-hidden="true"></i><div><strong>${escape(model.latest.title)}</strong><span>${escape({card:'Reading content',quiz:'Assessment item',lab:'Lab',glossary:'Glossary'}[model.type]||model.type)} <span aria-hidden="true">·</span> ${escape(model.latest.status)}</span></div></div>`;
  }
  function ensureWorkflow() {
    if(byId('itemWorkflowModal'))return byId('itemWorkflowModal');
    const div=document.createElement('dialog');div.id='itemWorkflowModal';div.className='item-workflow-modal ib-modal';div.tabIndex=-1;
    div.setAttribute('aria-labelledby','itemWorkflowTitle');
    div.innerHTML='<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable"><div class="modal-content"><div class="modal-header"><div class="item-heading-main"><div><h2 id="itemWorkflowTitle" class="modal-title fs-6 fw-bold"></h2><div id="itemWorkflowContext" class="item-workflow-context"></div></div></div><button type="button" class="btn-close" data-workflow-close aria-label="Close"></button></div><div id="itemWorkflowBody" class="modal-body p-3"></div><div id="itemWorkflowFooter" class="modal-footer"></div></div></div>';
    document.body.append(div);
    div.addEventListener('close',()=>{timers.forEach(clearTimeout);timers=[];work=null;});
    div.addEventListener('cancel',event=>{if(work)event.preventDefault();});
    div.addEventListener('click',event=>{if(event.target.closest('[data-workflow-close]')&&!work)div.close();});
    return div;
  }
  function showWorkflow(model,title,body,footer='',report=false) {
    const modal=ensureWorkflow();modal.classList.toggle('item-report-mode',report);
    modal.classList.toggle('item-comparison-mode', title === 'Review AI Fix');
    modal.classList.toggle('item-confirm-mode', title === 'Create a new version');
    modal.classList.toggle('ib-modal-confirm', title === 'Create a new version');
    modal.classList.toggle('item-process-mode', ['Creating new version','Auditing latest version','AI Fix · latest version'].includes(title));
    byId('itemWorkflowTitle').textContent=title;
    byId('itemWorkflowContext').innerHTML=`<span>Item ${escape(model.guid)} · v${model.latest.number}</span><span class="item-demo-tag">Demo</span>`;
    byId('itemWorkflowBody').innerHTML=body;
    byId('itemWorkflowFooter').innerHTML=footer || '<button type="button" class="btn btn-outline-secondary" data-workflow-close>Close</button>';
    modal.querySelector('.btn-close').classList.remove('d-none');
    if(!modal.open)modal.showModal();
  }
  function prepareItemModal(id, title, model) {
    const modal = byId(id);
    modal.classList.add('item-standard-modal');
    const titleId = modal.querySelector('.modal-title').id;
    const contextId = {itemAuthoringModal:'authoringModalGuid',itemLogModal:'logModalItemSubtitle',assignItemModal:'assignModalSubtitle',removeItemModal:'removeModalContext'}[id];
    modal.querySelector('.modal-header').innerHTML = `<div class="item-heading-main"><div><h2 id="${titleId}" class="modal-title">${escape(title)}</h2><div id="${contextId}" class="item-modal-context">Item ${escape(model.guid)} · v${model.latest.number}</div></div></div><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>`;
    modal.querySelectorAll('.modal-footer [data-bs-dismiss]').forEach(button => { button.className = 'btn btn-light border'; });
    const save = modal.querySelector('#confirmSaveAuthoringBtn, #confirmSaveAssignmentBtn');
    if (save) { save.className = 'btn btn-primary'; save.textContent = id === 'assignItemModal' ? 'Save assignment' : 'Save changes'; }
    const remove = modal.querySelector('#confirmRemoveItemBtn');
    if (remove) { remove.className = 'btn btn-danger'; remove.textContent = 'Remove item'; }
    return modal;
  }
  function showRemove(model) {
    const modal = prepareItemModal('removeItemModal', 'Remove item', model);
    modal.querySelector('.modal-body').innerHTML = `${subjectCard(model).replace('<strong>', '<strong id="removeModalStemPreview">')}<p class="item-confirm-copy">Remove this item from the item bank? It will also be removed from its assigned activities.</p>`;
    bootstrap.Modal.getOrCreateInstance(modal).show();
  }
  function open(model) {
    const v = model.latest || {};
    const guid = model.guid || model.row?.dataset?.guid || '0AZ65';
    const payload = {
      guid,
      title: v.title || model.row?.querySelector('.question-stem-text')?.textContent.trim() || 'Untitled item',
      stem: v.stem || v.title || '',
      type: model.type || model.row?.dataset?.type || 'card',
      activity: model.row?.dataset?.activity || 'book',
      status: model.row?.dataset?.status || (v.status === 'Published' ? 'published' : 'designer'),
      version: `V${Number(v.number || 1).toFixed(1)}`,
      section: model.row?.dataset?.lesson || '1.1',
      difficulty: model.row?.dataset?.difficulty || 'none',
      level: model.row?.dataset?.level || 'none',
      answers: Array.isArray(v.answers) ? v.answers : [],
      correct: v.correct || 'A',
      solution: v.solution || '',
      remediation: v.remediation || ''
    };
    try {
      localStorage.setItem(`ib_editor_item_${guid}`, JSON.stringify(payload));
    } catch {}
    window.open(`item-editor.html?guid=${encodeURIComponent(guid)}`, '_blank');
  }
  function saveAuthoring(row) {
    const model=item(row),stem=byId('authoringItemStem');
    if(!stem?.value.trim()){stem?.reportValidity();return false;}
    const version={...model.latest,number:model.latest.number+1,title:byId('authoringItemTitle').value.trim()||stem.value.trim(),stem:stem.value.trim(),solution:byId('authoringItemSolution').value.trim(),remediation:byId('authoringItemRemediation').value.trim(),answers:['A','B','C','D'].map((letter,index)=>{const text=byId('authoringOption'+letter)?.value.trim()||'';const previous=model.latest.answers[index];return model.type==='quiz'?{...(previous&&typeof previous==='object'?previous:{}),id:letter,text,explanation:byId('authoringExplanation'+letter)?.value.trim()||'',is_correct:Boolean(byId('authoringRadio'+letter)?.checked)}:text;}),correct:document.querySelector('[name="authoringCorrectRadio"]:checked')?.value||'A',status:'In Draft',audit:undefined,fixed:false,discarded:false};
    model.latest=version;model.versions.push(version);addLog(model,'Item edited');updateRow(model);return true;
  }
  function create(model) {
    showWorkflow(model,'Create a new version',`${subjectCard(model)}<p class="item-confirm-copy">Create a replacement draft for this item? The current version will be discarded once the new draft is ready.</p>`,`<button type="button" class="btn btn-light border" data-workflow-close>Cancel</button><button type="button" class="btn btn-primary" id="confirmCreateVersion">Create new version</button>`);
    byId('confirmCreateVersion').addEventListener('click',()=>processDemo(model,'create'));
  }
  function processDemo(model,kind) {
    if(work)return;
    const source=model.latest;
    const steps=kind==='create'?['Load the current item and curriculum context','Prepare the replacement structure','Create the new draft content','Check the draft and assemble the preview','Save the new version and discard the older version']:kind==='audit'?['Load the latest item version','Check technical accuracy and reference coverage','Review psychometric design and clarity','Check language, formatting, conventions, and duplication','Calculate the quality score and assemble the report']:['Load the latest item and its audit issues','Review the suggested corrections','Generate the proposed corrections','Check the updated explanation and formatting','Highlight the changes for review'];
    const title=kind==='create'?'Creating new version':kind==='audit'?'Auditing latest version':'AI Fix · latest version';
    showWorkflow(model,title,`<div class="item-process-progress" role="progressbar" aria-label="${escape(title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div style="width:0%"></div></div><div class="item-process-status" aria-live="polite"><span id="itemProcessStatus">Starting…</span><strong id="itemProcessPercent">0%</strong></div><ol class="item-process-list">${steps.map((step,index)=>`<li data-process-step="${index}"><i class="bi bi-circle"></i><span>${escape(step)}</span></li>`).join('')}</ol>`,'<span class="small text-secondary">Please wait for processing to finish.</span>');
    byId('itemWorkflowModal').querySelector('.btn-close').classList.add('d-none');
    const token={model,kind,source};work=token;
    steps.forEach((step,index)=>{
      timers.push(setTimeout(()=>{
        if(work!==token)return;
        const progress=Math.round(index/steps.length*100);
        byId('itemProcessStatus').textContent=step;byId('itemProcessPercent').textContent=`${progress}%`;
        const bar=byId('itemWorkflowBody').querySelector('[role="progressbar"]');bar.setAttribute('aria-valuenow',progress);bar.firstElementChild.style.width=`${progress}%`;
        byId('itemWorkflowBody').querySelectorAll('[data-process-step]').forEach((li,i)=>{li.classList.toggle('is-done',i<index);li.classList.toggle('is-current',i===index);li.querySelector('i').className=`bi ${i<index?'bi-check-circle-fill':i===index?'bi-arrow-repeat':'bi-circle'}`;});
      },index*450));
    });
    timers.push(setTimeout(()=>{
      if(work!==token)return;
      if(model.latest!==source){work=null;showWorkflow(model,'Item changed','<p>The latest version changed during processing. Run the action again to use the current version.</p>');return;}
      const bar=byId('itemWorkflowBody').querySelector('[role="progressbar"]');bar.setAttribute('aria-valuenow','100');bar.firstElementChild.style.width='100%';byId('itemProcessPercent').textContent='100%';byId('itemProcessStatus').textContent='Complete';
      timers.push(setTimeout(()=>{if(work!==token)return;work=null;complete(model,kind,source);},250));
    },steps.length*450));
  }
  function proposeQuestionFixes(model, source, candidate) {
    const known = model.questionProposal?.sourceVersion === source.number ? model.questionProposal.value : null;
    const clean = text => String(text||'').replace(/[ \t]{2,}/g,' ').replace(/ +([,.?!])/g,'$1').trim();
    candidate.stem = known?.stem ?? clean(source.stem);
    candidate.answers = JSON.parse(JSON.stringify(known?.options || known?.answers || source.answers || []));
    if (!known) candidate.answers = candidate.answers.map((value,index)=>{
      const option=typeof value==='string'?{id:String.fromCharCode(65+index),text:value,is_correct:String.fromCharCode(65+index)===source.correct}:{...value};
      option.text=clean(option.text);if(option.explanation)option.explanation=clean(option.explanation);return option;
    });
    if (known?.solution !== undefined) candidate.solution = known.solution;
    const details=[];
    const record=(path,location,before,after)=>{if(JSON.stringify(before??'')!==JSON.stringify(after??''))details.push({path,location,before:String(before??''),after:String(after??''),reason:path.endsWith('is_correct')?'Corrected answer marking.':path.endsWith('explanation')?'Clarified the option-specific rationale.':'Improved wording, punctuation, or spacing.'});};
    record('stem','Question text',source.stem,candidate.stem);
    candidate.answers.forEach((option,index)=>{
      const original=source.answers?.[index];const old=typeof original==='string'?{text:original,is_correct:String.fromCharCode(65+index)===source.correct}:original||{};
      const label=`Option ${option.id||String.fromCharCode(65+index)}`;
      record(`answers.${index}.text`,`${label} · Answer text`,old.text,option.text);
      record(`answers.${index}.is_correct`,`${label} · Correct answer`,old.is_correct,option.is_correct);
      record(`answers.${index}.explanation`,`${label} · Explanation`,old.explanation,option.explanation);
    });
    record('solution','Overall explanation',source.solution,candidate.solution);
    const correct=candidate.answers.findIndex(option=>option.is_correct);candidate.correct=correct>=0?String.fromCharCode(65+correct):'';
    candidate.fixed=true;candidate.question=true;candidate.fixDetails=details;candidate.fixChanges=details.map(detail=>detail.location);
  }
  function complete(model,kind,source) {
    if(kind==='audit'){
      const report={version:source.number,score:source.fixed?100:99,critical:0,medium:0,suggestion:source.fixed?0:1,updated:timestamp(),issue:source.fixed?'':'Add a short learner-facing summary at the end of the explanation.'};
      source.audit=report;addLog(model,'Latest version audited');updateRow(model);showReport(model,report);return;
    }
    const version={...source,number:source.number+1,status:'In Draft',audit:undefined,discarded:false,answers:JSON.parse(JSON.stringify(source.answers||[]))};
    if (kind === 'fix' && model.type === 'quiz') {
      proposeQuestionFixes(model,source,version);
      if (!version.fixDetails.length) { showWorkflow(model,'AI Fix review','<p class="item-confirm-copy">No corrections are available for this question in the local demo. The question is unchanged.</p>'); return; }
      reviewFix(model,source,version);return;
    }
    if(kind==='create'){
      source.discarded=true;
      version.fixed=false;
      const topic=source.title.replace(/[?!.]+$/,'');
      version.stem=model.type==='quiz'?`${source.stem}\n\nChoose the answer that best demonstrates the concept.`:source.stem;
      version.solution=`${topic}\n\nThis draft explains the key concept, provides context, and asks the learner to verify the result.\n\n${source.solution||'Review the concept, apply it to a practical example, and explain your reasoning.'}`;
      version.remediation='Review the relevant lesson, then practise with another example.';
    }else{
      const fixes = [];
      const fixDetails = [];
      const noteFix = (location,reason,before,after,path) => { fixDetails.push({location,reason,before:before||'',after:after||'',path}); };
      version.solution = source.solution || 'Review the concept and explain the result using a practical example.';
      if (!/^Summary:/m.test(version.solution)) {
        version.solution += `\n\nSummary: ${source.title.replace(/[?!.]+$/,'')}. Verify your result and explain the reasoning in your own words.`;
        fixes.push('Added a learner-facing summary');
        noteFix('Explanation · Summary','The explanation needs a concise conclusion.',source.solution,version.solution,'solution');
      }
      if (!/^Example:/m.test(version.solution)) {
        version.solution += '\n\nExample: Apply the concept to a small input, predict the result, and compare it with the observed result.';
        fixes.push('Added a practical example');
        noteFix('Explanation · Example','A practical example is missing.',source.solution,version.solution,'solution');
      }
      if (!/^Practice:/m.test(source.remediation || '')) {
        version.remediation = `${source.remediation ? source.remediation + '\n\n' : ''}Practice: Try a different example and explain why the result is correct.`;
        fixes.push('Added a follow-up practice prompt');
        noteFix('Further practice','A follow-up practice prompt is missing.',source.remediation,version.remediation,'remediation');
      }
      const cleanText = text => String(text || '').replace(/[ \t]{2,}/g,' ').replace(/ +([,.?!])/g,'$1').trim();
      const cleanedStem = cleanText(source.stem);
      if (cleanedStem !== source.stem) {
        version.stem = cleanedStem;
        fixes.push('Corrected question spacing');
        noteFix(model.type==='quiz'?'Question text':'Content','Remove repeated spaces and spaces before punctuation.',source.stem,cleanedStem,'stem');
      }
      version.answers = version.answers.map((answer,index)=>{
        const previous = typeof answer === 'string' ? {text:answer,is_correct:String.fromCharCode(65+index)===source.correct} : {...answer};
        const option = {...previous};
        const label = `Option ${String.fromCharCode(65+index)}`;
        const cleaned = cleanText(previous.text);
        if (cleaned !== previous.text) {
          option.text = cleaned;
          fixes.push(`${label}: corrected answer text spacing`);
          noteFix(`${label} · Answer text`,'Remove repeated spaces and spaces before punctuation.',previous.text,cleaned,`answers.${index}.text`);
        }
        if (previous.text && !previous.explanation) {
          option.explanation = `Add a rationale explaining why this option is ${previous.is_correct?'correct':'incorrect'} for the question.`;
          fixes.push(`${label}: added an explanation prompt`);
          noteFix(`${label} · Explanation`,'An option-level explanation is missing. Complete this suggested rationale before publishing.','',option.explanation,`answers.${index}.explanation`);
        } else if (previous.explanation && cleanText(previous.explanation) !== previous.explanation) {
          option.explanation = cleanText(previous.explanation);
          fixes.push(`${label}: corrected explanation spacing`);
          noteFix(`${label} · Explanation`,'Remove repeated spaces and spaces before punctuation.',previous.explanation,option.explanation,`answers.${index}.explanation`);
        }
        return option;
      });
      version.fixed = true;
      version.fixChanges = fixes;
      version.fixDetails = fixDetails;
      if (!fixes.length) {
        showWorkflow(model,'AI Fix review','<p class="item-confirm-copy">No additional fixes were suggested for this version. You can edit the item and run AI Fix again.</p>');
        return;
      }
    }
    if (kind === 'fix') { reviewFix(model, source, version); return; }
    model.latest=version;model.versions.push(version);addLog(model,kind==='create'?`New version created; v${source.number} discarded`:'AI Fix completed');updateRow(model);
    showWorkflow(model,kind==='create'?'New version created':'AI Fix completed',`<div class="item-result-success"><i class="bi bi-check-circle-fill"></i><span>${kind==='create'?`Version v${version.number} is ready. Version v${source.number} is discarded.`:`Corrections saved as the latest version, v${version.number}.`}</span></div>${preview(version)}`,`<button type="button" class="btn btn-light border" data-workflow-close>Close</button><button type="button" class="btn btn-primary" id="openLatestCreatedItem">Open latest item</button>`);
    byId('openLatestCreatedItem').addEventListener('click',()=>{
      const modal=byId('itemWorkflowModal');modal.close();open(model);
    });
  }
  function fieldValue(version, path) {
    const keys = path.split('.');
    let value = version;
    for (const key of keys) {
      if (typeof value === 'string' && key === 'text') return value;
      value = value?.[key];
    }
    return value || '';
  }
  function compareValue(field, version) {
    if (field === 'answers') {
      if (!version.answers?.some(Boolean)) return '<span class="item-compare-empty">No answer options</span>';
      return `<ol class="item-compare-options" type="A">${version.answers.map((answer,index)=>{
        const text = typeof answer === 'string' ? answer : answer.text || '';
        const correct = typeof answer === 'object' ? answer.is_correct : String.fromCharCode(65+index) === version.correct;
        return `<li><span>${escape(text)}</span>${correct?'<span class="item-answer-key">Correct</span>':''}${answer.explanation?`<p>${escape(answer.explanation)}</p>`:''}</li>`;
      }).join('')}</ol>`;
    }
    return fieldValue(version,field) ? `<p>${escape(fieldValue(version,field))}</p>` : '<span class="item-compare-empty">Not provided</span>';
  }
  function reviewFix(model, source, candidate) {
    const fields = [['stem',model.type==='quiz'?'Question':'Content']];
    if (source.title !== source.stem || candidate.title !== candidate.stem) fields.unshift(['title','Title']);
    if (source.answers?.some(Boolean) || candidate.answers?.some(Boolean)) {
      const count = Math.max(source.answers?.length||0,candidate.answers?.length||0);
      for(let index=0;index<count;index++){
        const label=`Option ${String.fromCharCode(65+index)}`;
        fields.push([`answers.${index}.text`,`${label} · Answer text`]);
        if(fieldValue(source,`answers.${index}.explanation`)||fieldValue(candidate,`answers.${index}.explanation`)) fields.push([`answers.${index}.explanation`,`${label} · Explanation`]);
      }
    }
    fields.push(['solution','Explanation']);
    if (source.remediation || candidate.remediation) fields.push(['remediation','Further practice']);
    const changedCount = candidate.fixChanges?.length || fields.filter(([field])=>JSON.stringify(fieldValue(source,field))!==JSON.stringify(fieldValue(candidate,field))).length;
    const documentBody = model.type === 'quiz' ? questionDocument(candidate,source,true,true) : fields.map(([field,label])=>`<section class="item-document-field ${JSON.stringify(fieldValue(source,field))!==JSON.stringify(fieldValue(candidate,field))?'is-revised':''}" data-field="${field}" data-changed="${JSON.stringify(fieldValue(source,field))!==JSON.stringify(fieldValue(candidate,field))}"><h3>${label}</h3><p>${inlineRevision(fieldValue(source,field),fieldValue(candidate,field))}</p></section>`).join('');
    showWorkflow(model,'Review AI Fix',`<div class="item-review-toolbar"><span>${escape(source.title)}</span><span class="item-review-count">${changedCount} proposed change${changedCount===1?'':'s'}</span></div><div class="item-revision-legend"><span><del>Removed text</del></span><span><ins>Suggested text</ins></span><span>Changes are highlighted within the question.</span></div><article class="item-annotated-question">${documentBody}</article>`,`<span class="item-footer-note">Not applied yet</span><button type="button" class="btn btn-light border" data-workflow-close>Discard</button><button type="button" class="btn btn-primary" id="applyItemAiFix">Apply changes</button>`,true);
    let applied = false;
    byId('applyItemAiFix').addEventListener('click',()=>{
      if (applied) return;
      if (model.latest !== source || !model.row.isConnected) {
        showWorkflow(model,'Item changed','<p class="item-confirm-copy">The item has changed since this preview was prepared. Run AI Fix again to review the latest content.</p>');
        return;
      }
      applied = true;
      candidate.number = source.number + 1;
      model.latest = candidate;
      model.versions.push(candidate);
      addLog(model,'AI Fix applied',candidate.fixChanges || [],candidate.fixDetails || []);
      updateRow(model);
      showWorkflow(model,'AI Fix applied',`<div class="item-result-success"><i class="bi bi-check-circle"></i><span>Changes saved as the latest version, v${candidate.number}.</span></div>${preview(candidate)}`);
    });
  }
  function showReport(model,report) {
    const counts=`<div class="item-severity-counts"><div class="item-severity-critical">Critical<strong>${report.critical}</strong></div><div class="item-severity-medium">Medium<strong>${report.medium}</strong></div><div class="item-severity-suggestion">Suggestion<strong>${report.suggestion}</strong></div></div>`;
    const rows=categories.map(([name,image,icon],index)=>{
      const issue=index===9&&report.suggestion>0;
      return `<details class="item-audit-category" ${issue?'open':''}><summary><img src="https://s3.amazonaws.com/jigyaasa_content_static/${image}" alt=""><span>${escape(name)}</span><span class="item-audit-result ${issue?'has-issue':''}">${issue?'1 ISSUE':'PASSED'}</span></summary><p>${issue?escape(report.issue):'No issues found in this check.'}</p></details>`;
    }).join('');
    showWorkflow(model,'Audit report',`<div class="item-report-grid"><section class="item-report-pane"><h3>Item preview · v${report.version}</h3>${preview(model.latest)}</section><section class="item-report-pane"><h3>AI Audit Report</h3><p class="item-workflow-note">${escape(report.updated)}</p><div class="item-quality-score"><strong>${report.score}%</strong><div><span>AI Quality Score</span><b>Excellent</b><span>Quality Grade</span></div></div><div class="item-deduction"><h4><i class="bi bi-info-circle me-1"></i>Deduction Reasoning</h4>${report.suggestion?'Quality score deduced by: 1 Suggestion(s) (-1%).':'No deductions. All checks passed.'}</div>${counts}<div class="item-audit-toolbar"><span>Audit Issues View</span><button type="button" class="btn btn-sm btn-light border" id="toggleRawAudit" aria-expanded="false">Show All Raw</button></div>${rows}<pre class="item-raw-report d-none" id="rawAuditReport">${escape(JSON.stringify(report,null,2))}</pre></section></div>`,undefined,true);
    byId('toggleRawAudit').addEventListener('click',event=>{const raw=byId('rawAuditReport');const opening=raw.classList.contains('d-none');raw.classList.toggle('d-none',!opening);event.target.textContent=opening?'Hide Raw':'Show All Raw';event.target.setAttribute('aria-expanded',String(opening));});
    byId('itemWorkflowBody').querySelectorAll('img').forEach(image=>image.addEventListener('error',()=>{const fallback=document.createElement('i');fallback.className='bi '+categories.find(c=>image.src.endsWith(c[1]))[2];fallback.setAttribute('aria-hidden','true');image.replaceWith(fallback);},{once:true}));
  }
  function showLog(model) {
    prepareItemModal('itemLogModal', 'Show log', model);
    byId('itemLogModal').querySelector('.modal-body').innerHTML=model.history.map(log=>`<article class="item-log-entry"><strong><i class="bi bi-person-circle me-2"></i>${escape(log.author)}</strong><dl><dt>Status:</dt><dd>${escape(log.status)}</dd><dt>Updated On:</dt><dd>${escape(log.updated)}</dd><dt>Version:</dt><dd>v${log.version}</dd><dt>Action:</dt><dd>${escape(log.action)}</dd></dl>${log.details?.length?`<div class="item-log-fix-details">${log.details.map(detail=>`<details><summary>${escape(detail.location)}</summary><p>${escape(detail.reason)}</p><dl><dt>Before</dt><dd>${escape(detail.before)||'Not provided'}</dd><dt>After</dt><dd>${escape(detail.after)}</dd></dl></details>`).join('')}</div>`:''}${!log.details?.length&&log.changes?.length?`<ul class="item-log-changes">${log.changes.map(change=>`<li>${escape(change)}</li>`).join('')}</ul>`:''}</article>`).join('');
    bootstrap.Modal.getOrCreateInstance(byId('itemLogModal')).show();
  }
  function assign(model) {
    const modal=prepareItemModal('assignItemModal', 'Assign item', model);
    modal.querySelector('.modal-body').innerHTML=`<form id="assignItemForm"><div class="item-assign-grid"><div class="item-assign-label">Snippet:</div><div class="item-assign-value item-assign-snippet">${escape(model.latest.stem)} (${escape(model.guid)})</div><div class="item-assign-label">Item Type:</div><div class="item-assign-value">${escape({card:'Reading Card',quiz:'Question',lab:'Virtual Lab',glossary:'Glossary'}[model.type]||model.type)}</div><label for="assignLessonSelect">Lesson:</label><select id="assignLessonSelect" class="form-select form-select-sm" required></select><label for="assignSectionSelect">Section:</label><select id="assignSectionSelect" class="form-select form-select-sm"></select><label for="assignActivityType">Type:</label><select id="assignActivityType" class="form-select form-select-sm"><option value="quiz">Quiz</option><option value="lab">Labs</option><option value="book">Reading</option><option value="test-prep">Test Prep</option><option value="knowledge-check">Knowledge Check</option><option value="glossary">Glossary</option></select><label for="assignPreAssessment">Pre Assessment:</label><div class="form-check form-switch mt-1"><input type="checkbox" role="switch" class="form-check-input" id="assignPreAssessment" aria-label="Pre Assessment"></div><label for="assignExamObjSelect">Exam Objective:</label><select id="assignExamObjSelect" class="form-select form-select-sm"><option value="">Select an option</option></select></div></form>`;
    const lessons=byId('assignLessonSelect');
    document.querySelectorAll('#curriculumSidebarAccordion .chapter-accordion-item').forEach((chapter,index)=>{const id=chapter.dataset.chapterNum||String(index+1);lessons.add(makeOption(chapter.querySelector('.chapter-title')?.textContent.trim()||`Lesson ${id}`,id));});
    if(!lessons.options.length)lessons.add(makeOption('1. Introduction','1'));
    const current=model.row.dataset.lesson||'1.1';lessons.value=current.split('.')[0];if(!lessons.value)lessons.selectedIndex=0;
    const updateSections=()=>{
      const sections=byId('assignSectionSelect');sections.replaceChildren(makeOption('No section',''));
      const chapter=[...document.querySelectorAll('.chapter-accordion-item')].find((node,index)=>(node.dataset.chapterNum||String(index+1))===lessons.value);
      chapter?.querySelectorAll('.sidebar-lesson-item').forEach(section=>sections.add(makeOption(section.querySelector('.subtopic-text')?.textContent.trim()||section.querySelector('.lesson-title')?.textContent.trim()||section.dataset.lessonId,section.dataset.lessonId)));
    };
    updateSections();byId('assignSectionSelect').value=current;lessons.addEventListener('change',updateSections);
    byId('assignActivityType').value=model.row.dataset.activity||'quiz';if(!byId('assignActivityType').value)byId('assignActivityType').value='quiz';
    byId('assignPreAssessment').checked=model.row.dataset.preAssessment==='true';
    const objectives=byId('assignExamObjSelect'),seen=new Set();
    document.querySelectorAll('.exam-sub-obj-item').forEach(node=>{const id=node.dataset.subId||node.dataset.subObjId||node.dataset.objId||node.dataset.subObjectiveId||node.getAttribute('data-objective-id');if(id&&!seen.has(id)){seen.add(id);objectives.add(makeOption(`${id} ${node.dataset.subTitle||node.querySelector('.lesson-title')?.textContent.trim()||'Exam objective'}`,id));}});
    if(!seen.has(model.row.dataset.objId)&&model.row.dataset.objId)objectives.add(makeOption(`Objective ${model.row.dataset.objId}`,model.row.dataset.objId));
    objectives.value=model.row.dataset.objId||'';
    bootstrap.Modal.getOrCreateInstance(modal).show();
  }
  function saveAssignment(row) {
    if(!byId('assignActivityType'))return false;
    const model=item(row),form=byId('assignItemForm');if(!form.reportValidity())return true;
    row.dataset.lesson=byId('assignSectionSelect').value||byId('assignLessonSelect').value;
    row.dataset.activity=byId('assignActivityType').value;row.dataset.preAssessment=String(byId('assignPreAssessment').checked);row.dataset.objId=byId('assignExamObjSelect').value;
    const objectiveNode=[...document.querySelectorAll('.exam-sub-obj-item')].find(node=>node.dataset.subId===row.dataset.objId);
    row.dataset.objCategory=objectiveNode?.dataset.parentCat||row.dataset.objId.split('.')[0]||'';
    const sectionLabel=row.querySelector('.item-meta-section');if(sectionLabel){sectionLabel.textContent=row.dataset.lesson;sectionLabel.setAttribute('data-bs-title',`Curriculum Section: ${row.dataset.lesson}`);}
    const objectiveContainer=row.querySelector('.item-objectives-inline');
    if(objectiveContainer){
      objectiveContainer.querySelectorAll('.objective-chip-eo').forEach(chip=>chip.remove());
      if(row.dataset.objId){const chip=document.createElement('span');chip.className='badge objective-chip objective-chip-eo rounded-pill py-0.5 px-2 d-inline-flex align-items-center';chip.innerHTML=`<span class="fw-bold me-1">EO ${escape(row.dataset.objId)}</span><span class="objective-chip-text text-truncate">${escape(objectiveNode?.dataset.subTitle||'Exam objective')}</span>`;objectiveContainer.prepend(chip);}
    }
    const badge=row.querySelector('.badge.bg-secondary-subtle');if(badge)badge.innerHTML=`<i class="bi bi-tag text-secondary"></i> ${escape(row.dataset.lesson)}`;
    const activity=row.querySelector('.item-meta-activity');if(activity)activity.textContent=byId('assignActivityType').selectedOptions[0].textContent;
    addLog(model,'Assignment updated');bootstrap.Modal.getInstance(byId('assignItemModal'))?.hide();context?.refresh?.();context?.notify?.(`Assignment saved for item ${model.guid}.`);return true;
  }
  function techCheck(model) {
    if(!model.sources.length){
      const dns=/dns|domain name|zone/i.test(model.latest.stem);
      const sources=dns?[
        ['IBM Think · DNS zones','Explains DNS zones and authoritative zone records.','https://www.ibm.com/think/topics/dns-zone'],
        ['Microsoft Learn · DNS zone types','Reference for primary zones and writable DNS records.','https://learn.microsoft.com/en-us/windows-server/networking/dns/zone-types']
      ]:[
        ['Python documentation · Tutorial','Reference material for reviewing Python concepts and examples.','https://docs.python.org/3/tutorial/'],
        ['Python documentation · Standard types','Reference material for checking data types and their behavior.','https://docs.python.org/3/library/stdtypes.html']
      ];
      model.sources=sources.map(([title,description,url],index)=>({title,description,url,author,updated:index?'12-Oct-2026 22:54:00':'12-Oct-2026 14:36:00',verifiedVersion:null}));
    }
    showWorkflow(model,'Tech Check Details',`<p class="small text-secondary">Suggested references for editor verification.</p>${model.sources.map((source,index)=>`<article class="item-tech-source"><strong><i class="bi bi-person-circle me-2"></i>${escape(source.author)}</strong><small>${escape(source.updated)}</small><p>${index+1}. <strong>${escape(source.title)}</strong> — ${escape(source.description)}</p><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.url)}</a><label class="item-tech-verify"><input type="checkbox" class="form-check-input" data-verify-source="${index}" ${source.verifiedVersion===model.latest.number?'checked':''}>Verified against v${model.latest.number}</label></article>`).join('')}`);
    byId('itemWorkflowBody').querySelectorAll('[data-verify-source]').forEach(input=>input.addEventListener('change',()=>{const source=model.sources[Number(input.dataset.verifySource)];source.verifiedVersion=input.checked?model.latest.number:null;source.updated=timestamp();input.closest('.item-tech-source').querySelector('small').textContent=source.updated;addLog(model,input.checked?'Source reference verified':'Source verification cleared');}));
  }
  function normalizeMenu(row) {
    row.querySelectorAll('.item-action-btn').forEach(button=>{
      const action=button.dataset.action;if(['todo','set-level'].includes(action)){button.closest('li')?.remove();return;}
      if(['audit','re-audit'].includes(action)){button.dataset.action='audit';const text=button.querySelector('.audit-action-text');if(text)text.textContent='Audit';}
    });
  }
  window.ItemListActions={
    handle(action,row,services){
      context=services;normalizeMenu(row);const model=item(row);
      switch(action){
        case 'open':open(model);break;
        case 'create':create(model);break;
        case 'show-log':showLog(model);break;
        case 'assign':assign(model);break;
        case 'audit':case 're-audit':processDemo(model,'audit');break;
        case 'ai-fix':processDemo(model,'fix');break;
        case 'tech-check':techCheck(model);break;
        case 'remove':showRemove(model);break;
        default:return false;
      }
      return true;
    },saveAuthoring,saveAssignment,getState:row=>item(row)
  };
  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('.question-item-row').forEach(normalizeMenu);
    const feed=byId('questionFeedList');if(feed)new MutationObserver(mutations=>mutations.forEach(mutation=>mutation.addedNodes.forEach(node=>{if(node.nodeType!==1)return;if(node.matches('.question-item-row'))normalizeMenu(node);node.querySelectorAll('.question-item-row').forEach(normalizeMenu);}))).observe(feed,{childList:true,subtree:true});
  });
  window.addEventListener('storage', (e) => {
    if (e.key !== 'ib_editor_last_saved' || !e.newValue) return;
    try {
      const info = JSON.parse(e.newValue);
      const raw = localStorage.getItem(`ib_editor_item_${info.guid}`);
      if (!raw) return;
      const saved = JSON.parse(raw);
      const row = Array.from(document.querySelectorAll('#questionFeedList .question-item-row')).find(
        r => (r.dataset.guid || r.querySelector('.copy-guid-btn')?.dataset?.guid) === saved.guid
      );
      if (!row) return;
      const titleEl = row.querySelector('.question-stem-text');
      if (titleEl && saved.title) titleEl.textContent = saved.title;
      if (saved.stem) row.dataset.content = saved.stem;
      if (saved.solution !== undefined) row.dataset.solution = saved.solution;
      if (saved.difficulty) row.dataset.difficulty = saved.difficulty;
      if (saved.level) row.dataset.level = saved.level;
      if (saved.status) row.dataset.status = saved.status;
      if (saved.version) row.dataset.version = String(saved.version).replace(/[^0-9.]/g, '');
      const statusBadge = row.querySelector('.item-status-badge');
      if (statusBadge && saved.status) {
        const statusMap = {
          'published': ['item-status-published', 'Published'],
          'ready-to-publish': ['item-status-ready', 'Ready to publish'],
          'designer': ['item-status-draft', 'Draft'],
          'sme': ['item-status-sme', 'SME'],
          'proposed': ['item-status-proposed', 'Proposed']
        };
        const next = statusMap[saved.status] || statusMap.designer;
        statusBadge.className = `item-status-badge ${next[0]}`;
        statusBadge.textContent = next[1];
      }
      const model = item(row);
      model.latest.title = saved.title || model.latest.title;
      model.latest.stem = saved.stem || model.latest.stem;
      model.latest.solution = saved.solution ?? model.latest.solution;
    } catch {}
  });
})();
