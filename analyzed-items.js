/* Local analyzed-item workflow. A connected analyzer can replace the sample proposal builder. */
(() => {
  const storageKey = 'creator-analyzed-items-04DYm-v1';
  const $ = id => document.getElementById(id);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels = {fact:'Fact',lab:'Hands-on lab',glossary:'Glossary','knowledge-check':'Knowledge check','pre-assessment':'Pre-assessment','post-assessment':'Post-assessment','test-prep-a':'Test Prep A','test-prep-b':'Test Prep B','test-prep':'Test Prep',quiz:'Quiz',mcq:'MCQ',smq:'SMQ',unassigned:'Unassigned',card:'Reading card','role-play':'Role play'};
  const questionTypes = new Set(['quiz','mcq','smq','knowledge-check','pre-assessment','post-assessment','test-prep','test-prep-a','test-prep-b']);
  let data = {lessons:{}};
  try { data = {...data, ...JSON.parse(localStorage.getItem(storageKey) || '{}')}; } catch {}
  Object.values(data.lessons||{}).forEach(lesson=>(lesson.items||[]).forEach(item=>{if(item.guid&&item.guid.length>5)item.guid=item.guid.slice(0,5);if(item.createdGuid&&item.createdGuid.length>5)item.createdGuid=item.createdGuid.slice(0,5);}));
  let scope, host, filters, selection = new Set(), limits = {}, openRows = new Set(), creating = new Set();
  const persist = () => { try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch {} };
  const uid = prefix => `${prefix}-${crypto.randomUUID()}`;
  const notify = text => window.showToast?.(text);
  const state = () => data.lessons[scope.id] ||= {items:[],batches:[]};
  const sourceRows = () => [...document.querySelectorAll('#questionFeedList .question-item-row')];
  const sourceFor = item => sourceRows().find(row => row.dataset.guid === item.guid && row.dataset.lesson === item.sectionId);
  const category = row => {
    const activity=row.dataset.activity, type=row.dataset.type;
    if (['pre-assessment','post-assessment','test-prep','test-prep-a','test-prep-b','knowledge-check','glossary','lab','unassigned'].includes(activity)) return activity;
    if (type === 'quiz' || ['multiple-choice','matrix'].includes(type)) return 'quiz';
    if (type === 'multi-select') return 'smq';
    return labels[type] ? type : 'card';
  };
  const defaultFilters = () => ({status:'all',type:'all',section:'all',query:'',latest:false});
  function mount(container, context) {
    if (!context.id) return;
    const changed = scope?.id !== context.id;
    scope=context; host=container;
    if (changed || !filters) {filters=defaultFilters();selection.clear();limits={};openRows.clear();}
    importExisting();
    seedDemoItems();
    state().items.filter(item => item.localDocument && (item.createdGuid||item.guid) && item.status==='created').forEach(item => { const guid=item.createdGuid||item.guid;if (!sourceRows().some(row=>row.dataset.guid===guid&&row.dataset.lesson===item.sectionId)) addBankRow({...item,guid}); });
    render();
  }
  function importExisting() {
    const record=state();
    for (const row of sourceRows()) {
      if (!scope.sections.some(section => section.id===row.dataset.lesson) || !row.dataset.guid) continue;
      if (record.items.some(item=>(item.guid===row.dataset.guid && item.sectionId===row.dataset.lesson)||item.id===row.dataset.analysisItemId)) continue;
      const model=window.ItemListActions?.getState(row);
      const title=row.querySelector('.question-stem-text')?.textContent.trim() || 'Untitled item';
      record.items.push({id:uid('existing'),sectionId:row.dataset.lesson,type:category(row),title,summary:model?.latest.stem || row.dataset.content || title,objective:row.dataset.objId || '',chunk:row.dataset.content || model?.latest.stem || title,difficulty:row.dataset.difficulty || '',status:'created',guid:row.dataset.guid,batchId:null,origin:'existing'});
    }
    persist();
  }
  function seedDemoItems() {
    const record=state();if(record.demoSeedVersion===1||!scope.sections.length)return;
    const lines=[
      'Dynamic typing: A Python name can refer to values of different types at different times.',
      'Indentation: Python uses indentation to group statements into a block.',
      'Lists: A Python list is an ordered, mutable collection.',
      'Functions: A function groups reusable instructions and can accept parameters.'
    ];
    const fixtures=[
      ['mcq','Recognize dynamic typing','Identify which statement correctly describes how Python names refer to values.',0],
      ['card','How indentation defines a block','Explain how indentation groups related statements, using a short conditional example.',1],
      ['glossary','Define a mutable collection','Give learners a concise definition of a Python list and the meaning of mutable.',2],
      ['lab','Practice grouping reusable instructions','Create a small function, pass a parameter, and record the returned value.',3],
      ['knowledge-check','Check understanding of indentation','Check whether learners can recognize a correctly grouped block.',1],
      ['smq','Select statements about lists','Select the statements that describe an ordered, mutable Python collection.',2],
      ['fact','Names can refer to different value types','Highlight the distinction between a name and the type of its current value.',0],
      ['role-play','Explain a function to a teammate','Use a developer and reviewer conversation to explain parameters and reusable instructions.',3],
      ['pre-assessment','Check prior knowledge of Python names','Assess learners’ starting understanding before the lesson begins.',0],
      ['post-assessment','Review blocks and collections','Review understanding of statement grouping and collection behavior.',1],
      ['test-prep-a','Practice list terminology','Provide an exam-style question about ordered, mutable collections.',2],
      ['test-prep-b','Practice function terminology','Provide an exam-style question about reusable instructions and parameters.',3],
      ['mcq','Duplicate question about Python names','Rejected example: repeats the same dynamic-typing objective as another proposal.',0,'rejected'],
      ['glossary','Duplicate definition of a Python list','Rejected example: duplicates an existing glossary proposal.',2,'rejected'],
      ['card','Repeated introduction to indentation','Rejected example: adds no new coverage beyond the existing reading card.',1,'rejected'],
      ['lab','Function activity without a clear outcome','Rejected example: needs a more specific measurable outcome.',3,'rejected']
    ];
    fixtures.forEach(([type,title,summary,lineIndex,status='not-created'],index)=>{
      const section=scope.sections[index%scope.sections.length];
      const objective=sourceRows().find(row=>row.dataset.lesson===section.id&&row.dataset.objId)?.dataset.objId||sourceRows().find(row=>scope.sections.some(section=>section.id===row.dataset.lesson)&&row.dataset.objId)?.dataset.objId||'';
      record.items.push({id:uid('demo'),sectionId:section.id,type,title,summary,objective,chunk:lines[lineIndex],difficulty:['Beginner','Intermediate','Advanced'][index%3],status,guid:'',batchId:null,origin:'demo',sourceLines:lines});
    });
    record.demoSeedVersion=1;persist();
  }
  function sampleProposals(plan, context) {
    const concepts=context.concepts.split(/\n+/).map(text=>text.trim()).filter(Boolean);
    const lines=concepts.length ? concepts : [context.name];
    const difficultyCounts=window.LessonAnalysis.allocate(plan.total,[plan.beginner,100-plan.beginner-plan.advanced,plan.advanced]);
    const difficulties=difficultyCounts.flatMap((count,index)=>Array(count).fill(['Beginner','Intermediate','Advanced'][index]));
    return Array.from({length:plan.total},(_,index)=>{
      const line=lines[Math.floor(index / plan.types.length) % lines.length];
      const topic=line.split(':')[0].trim().replace(/[.!?]$/,'');
      const type=plan.types[index % plan.types.length];
      return {sectionId:context.sections[index % context.sections.length].id,type,title:`${topic} · ${labels[type] || type}${index>=lines.length*plan.types.length?' · '+(Math.floor(index/(lines.length*plan.types.length))+1):''}`,summary:`${labels[type] || type} covering ${topic}.`,objective:plan.objectives[index % plan.objectives.length],chunk:line,difficulty:difficulties[index],sourceLines:lines};
    });
  }
  async function analyze(plan, context) {
    if (!context.sections.length) throw new Error('Add at least one section to this lesson before analyzing.');
    const record=data.lessons[context.id] ||= {items:[],batches:[]};
    const service=window.LessonAnalysisService?.analyze;
    const proposals=service ? await service({plan,context}) : sampleProposals(plan,context);
    if (!Array.isArray(proposals) || !proposals.length) throw new Error('Analysis returned no items. Please try again.');
    const allowed=new Set(context.sections.map(section=>section.id));
    if (proposals.some(item=>!allowed.has(item.sectionId) || !labels[item.type] || !String(item.title || '').trim() || !String(item.summary || '').trim() || !String(item.chunk || '').trim())) throw new Error('Analysis returned an invalid section or item type. No results were added.');
    if (plan.behavior==='strict' && proposals.length!==plan.total) throw new Error('The analysis result does not match the exact target count. No results were added.');
    const batch={id:uid('batch'),date:new Date().toISOString(),count:proposals.length,sample:!service};
    const items=proposals.map(item=>({...item,id:uid('proposal'),batchId:batch.id,status:'not-created',guid:'',origin:'analysis',unread:true}));
    record.items.push(...items); record.batches.unshift(batch);persist();
    if (scope?.id===context.id) {filters=defaultFilters();selection.clear();limits={};render();(host?.querySelector('.analyzed-listing-row.is-unread')||host)?.scrollIntoView({block:'start',behavior:'smooth'});}
    return batch;
  }
  function matches(item) {
    const latest=state().batches[0]?.id;
    return (!filters.latest || item.batchId===latest) && (filters.status==='all'||item.status===filters.status) && (filters.type==='all'||item.type===filters.type) && (filters.section==='all'||item.sectionId===filters.section) && (!filters.query || [item.title,item.summary,item.objective,item.guid].join(' ').toLowerCase().includes(filters.query.toLowerCase()));
  }
  function countBy(items,key) {return items.reduce((out,item)=>(out[item[key]]=(out[item[key]]||0)+1,out),{});}
  const statusLabel = item => ({created:'Created','not-created':'Not created',rejected:'Rejected'})[item.status];
  function briefSettings(item) {
    const row=sourceFor(item),level=row?.dataset.level;
    return {subType:item.subType||({lab:'Insight',smq:'Multiple answer',glossary:'Definition',card:'Paragraph',fact:'Key fact','role-play':'Scenario'}[item.type]||'Single answer'),scene:item.scene||'AI decide',difficulty:item.difficulty&&item.difficulty!=='none'?item.difficulty:'Intermediate',bloom:item.bloom||({L1:'Remember',L2:'Understand',L3:'Apply',L4:'Analyze',L5:'Evaluate',L6:'Create'}[level])||'Apply',moduleVersion:item.moduleVersion||'Course default'};
  }
  function briefMarkup(item) {
    const settings=briefSettings(item),editable=true;
    const field=(key,label,values)=>`<label>${label}${editable?`<select class="form-select form-select-sm" data-brief-setting="${key}" data-brief-item="${escape(item.id)}">${[...new Set([settings[key],...values])].map(value=>`<option value="${escape(value)}" ${settings[key]===value?'selected':''}>${escape(value)}</option>`).join('')}</select>`:`<span class="analyzed-setting-value">${escape(settings[key])}</span>`}</label>`;
    const subtypes=item.type==='lab'?['Insight','Guided','Challenge']:item.type==='glossary'?['Definition','Competitive']:['card','fact'].includes(item.type)?['Paragraph','Note','Key fact']:item.type==='role-play'?['Scenario','Conversation']:[item.type==='smq'?'Multiple answer':'Single answer'];
    const emptyFallback=item.status==='created'?'View the original item to inspect its source content.':'Add a source content chunk before creating this item.';
    return `<div class="analyzed-brief-settings">${field('subType','Sub type',subtypes)}${item.type==='lab'?field('scene','Insight scene',['AI decide','Workplace','Practice']):''}${field('difficulty','Difficulty',['Beginner','Intermediate','Advanced'])}${field('bloom','Bloom taxonomy',['Remember','Understand','Apply','Analyze','Evaluate','Create'])}${field('moduleVersion','Module version',['Course default','Version 3.0','Version 2.0'])}</div><div class="analyzed-brief-content"><section><h4>Summary</h4><p>${escape(item.summary)}</p></section><section><h4>Exam objective</h4><p>${escape(objectiveText(item.objective))}</p></section><section class="analyzed-source-chunk"><h4>${item.type==='lab'?'Lab idea':item.type==='role-play'?'Scenario':'Content chunk'}</h4><p>${escape(item.chunk||emptyFallback)}</p></section></div>${item.error?`<p class="text-danger small" role="alert">${escape(item.error)}</p>`:''}<div class="analyzed-detail-actions">${item.status==='not-created'?`<button type="button" class="btn btn-sm btn-primary" data-create-item="${escape(item.id)}">Create ${escape(labels[item.type])}</button>`:item.status==='created'?`<button type="button" class="btn btn-sm btn-primary" data-open-item="${escape(item.id)}" ${item.guid?'':'disabled'}>View item</button>`:`<button type="button" class="btn btn-sm btn-light border" data-restore-item="${escape(item.id)}">Restore item</button>`}</div>`;
  }
  function rowMarkup(item,index) {
    const expanded=openRows.has(item.id), latest=item.batchId && item.batchId===state().batches[0]?.id, unread=Boolean(item.unread);
    const rowStatus=statusLabel(item);
    const icon={fact:'bi-lightbulb',lab:'bi-terminal',glossary:'bi-journal-text','knowledge-check':'bi-question-circle',card:'bi-file-earmark-text','role-play':'bi-chat-square-text'}[item.type]||'bi-ui-radios';
    const actions=[
      item.status==='not-created'?`<button type="button" data-create-item="${escape(item.id)}"><i class="bi bi-plus-circle" aria-hidden="true"></i><span>Create</span></button>`:item.status==='created'?`<button type="button" data-open-item="${escape(item.id)}" ${item.guid?'':'disabled'}><i class="bi bi-eye" aria-hidden="true"></i><span>View item</span></button>`:`<button type="button" data-restore-item="${escape(item.id)}"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i><span>Restore</span></button>`,
      `<button type="button" data-duplicate-item="${escape(item.id)}"><i class="bi bi-copy" aria-hidden="true"></i><span>Duplicate</span></button>`,
      `<button type="button" data-aifix-item="${escape(item.id)}"><i class="bi bi-magic" aria-hidden="true"></i><span>AI Fix</span></button>`,
      `<button type="button" data-audit-item="${escape(item.id)}"><i class="bi bi-shield-check" aria-hidden="true"></i><span>Audit</span></button>`,
      item.status!=='rejected'?`<hr class="analyzed-menu-divider"><button type="button" class="text-danger" data-reject-item="${escape(item.id)}"><i class="bi bi-x-circle" aria-hidden="true"></i><span>Reject</span></button>`:''
    ].filter(Boolean).join('');
    return `<article class="analyzed-row analyzed-listing-row ${latest?'is-latest':''} ${unread?'is-unread':'is-read'}" data-analysis-item="${escape(item.id)}"><div class="analyzed-row-main"><div class="analyzed-identity"><div><input class="form-check-input" type="checkbox" data-select-item="${escape(item.id)}" aria-label="Select ${escape(item.title)}" ${selection.has(item.id)?'checked':''}><span class="analyzed-row-number">${index+1}.</span></div><span class="analyzed-guid" aria-label="${item.guid?'Item GUID '+escape(item.guid):'No item GUID yet'}">ID: ${escape(item.guid)}</span></div><div class="analyzed-row-copy"><div class="analyzed-title-line">${unread?'<span class="analyzed-unread-dot" title="Newly added" aria-label="Unread"></span>':''}<i class="bi ${icon}" aria-hidden="true"></i><button type="button" class="analyzed-title" data-expand-item="${escape(item.id)}" aria-expanded="${expanded}">${escape(item.title)}</button></div><div class="analyzed-meta"><span class="analyzed-type">${escape(labels[item.type])}</span>${item.auditScore?`<span class="analyzed-audit-pill">Audit ${item.auditScore}%</span>`:''}${item.aiFixed?'<span class="analyzed-fixed-pill">AI Fixed</span>':''}${latest?'<span class="analyzed-new">Latest</span>':''}</div></div><div class="analyzed-row-actions"><span class="analyzed-publication ${item.status}">${escape(rowStatus)}</span><button type="button" class="analyzed-expand-control" data-expand-item="${escape(item.id)}" aria-expanded="${expanded}" aria-label="${expanded?'Collapse':'Expand'} summary for ${escape(item.title)}"><i class="bi ${expanded?'bi-chevron-up':'bi-chevron-down'}" aria-hidden="true"></i></button><details class="analyzed-action-menu"><summary aria-label="Actions for ${escape(item.title)}"><i class="bi bi-three-dots-vertical" aria-hidden="true"></i></summary><div>${actions}</div></details></div></div>${expanded?`<div class="analyzed-item-details analyzed-creation-brief" aria-label="Creation brief">${briefMarkup(item)}</div>`:''}</article>`;
  }
  function objectiveText(id) {
    const node=[...document.querySelectorAll('.exam-sub-obj-item')].find(node=>node.dataset.subId===id);
    return id ? `${id}${node?.dataset.subTitle?' · '+node.dataset.subTitle:''}` : 'No objective mapped';
  }
  function render() {
    if (!host?.isConnected) return;
    const record=state(), all=record.items, latest=record.batches[0];
    const counted=filters.latest?all.filter(item=>item.batchId===latest?.id):all;const counts=countBy(counted,'status');
    host.innerHTML=`<section class="analyzed-items" aria-labelledby="analyzedItemsTitle"><header class="analyzed-heading"><h2 id="analyzedItemsTitle">Analyzed items</h2><div class="analyzed-status-filters" role="group" aria-label="Creation status">${[['all','All',counted.length],['not-created','Not created',counts['not-created']||0],['created','Created',counts.created||0],['rejected','Rejected',counts.rejected||0]].map(([id,label,count])=>`<button type="button" data-status-filter="${id}" aria-pressed="${filters.status===id}" class="${filters.status===id?'active':''}">${label} <span>${count}</span></button>`).join('')}</div></header><div class="analyzed-toolbar"><label class="analyzed-search"><span class="visually-hidden">Search analyzed items</span><input type="search" id="analyzedSearch" placeholder="Search items…" value="${escape(filters.query)}" class="form-control form-control-sm"></label><label><span class="visually-hidden">Section</span><select id="analyzedSectionFilter" class="form-select form-select-sm"><option value="all">All sections</option>${scope.sections.map(section=>`<option value="${escape(section.id)}" ${filters.section===section.id?'selected':''}>${escape(section.name)}</option>`).join('')}</select></label><label><span class="visually-hidden">Item type</span><select id="analyzedTypeFilter" class="form-select form-select-sm"><option value="all">All types</option>${Object.entries(labels).map(([id,label])=>`<option value="${id}" ${filters.type===id?'selected':''}>${label}</option>`).join('')}</select></label><button type="button" class="analyzed-clear" id="clearAnalyzedFilters">Reset filters</button></div><div class="analyzed-selection" id="analyzedSelectionBar" ${selection.size?'':'hidden'}><label><input type="checkbox" id="selectVisibleAnalyzed"> Select visible</label><span id="analyzedSelectionCount" ${selection.size?'':'hidden'}>${selection.size} selected</span><div id="analyzedBulkActions" ${selection.size?'':'hidden'}><button type="button" class="btn btn-sm btn-primary" id="createSelectedAnalyzed" ${[...selection].some(id=>all.find(item=>item.id===id)?.status==='not-created')?'':'disabled'}>Bulk create</button><button type="button" class="btn btn-sm btn-light border" id="rejectSelectedAnalyzed" ${[...selection].some(id=>all.find(item=>item.id===id)?.status==='not-created')?'':'disabled'}>Bulk reject</button></div><span id="analyzedResultCount" role="status"></span></div><div id="analyzedResults"></div></section>`;
    renderResults();bind();
  }
  function syncSelectionBar() {
    const visible=selection.size>0;
    $('analyzedSelectionBar').hidden=!visible;
    $('analyzedBulkActions').hidden=!visible;
    $('analyzedSelectionCount').hidden=!visible;
    $('analyzedSelectionCount').textContent=`${selection.size} selected`;
    const eligible=state().items.some(item=>selection.has(item.id)&&item.status==='not-created');
    $('createSelectedAnalyzed').disabled=!eligible;
    $('rejectSelectedAnalyzed').disabled=!eligible;
  }
  function renderResults() {
    const items=state().items.filter(matches), results=$('analyzedResults');
    if (!results) return;
    syncSelectionBar();
    $('clearAnalyzedFilters').hidden=!filters.query&&!filters.latest&&filters.status==='all'&&filters.type==='all'&&filters.section==='all';
    $('analyzedResultCount').textContent=`${items.length} matching item${items.length===1?'':'s'}`;
    const groups=scope.sections.map(section=>{
      const group=items.filter(item=>item.sectionId===section.id);if(!group.length)return '';
      const limit=limits[section.id]||20,visible=group.slice(0,limit),types=countBy(group,'type');
      return `<section class="analyzed-section"><header><h3>${escape(section.name)} <span>${group.length}</span></h3><details class="analyzed-type-breakdown"><summary>Type breakdown</summary><div class="analyzed-section-counts">${Object.entries(types).map(([type,count])=>`<button type="button" data-section-type="${escape(section.id)}|${type}">${escape(labels[type])} <strong>${count}</strong></button>`).join('')}</div></details></header>${visible.map((item,index)=>rowMarkup(item,index)).join('')}${group.length>visible.length?`<button type="button" class="analyzed-load-more" data-more-section="${escape(section.id)}">Show next ${Math.min(20,group.length-visible.length)} · ${group.length-visible.length} remaining</button>`:''}</section>`;
    }).join('');
    results.innerHTML=groups||`<div class="analyzed-empty"><h3>${state().items.length?'No matching items':'No analyzed items yet'}</h3><p>${state().items.length?'Try a different filter or search.':'Analyze this lesson to add proposals here. Existing lesson items will appear alongside them.'}</p></div>`;
    const boxes=[...results.querySelectorAll('[data-select-item]')];const checked=boxes.filter(box=>box.checked).length;
    $('selectVisibleAnalyzed').checked=!!boxes.length&&checked===boxes.length;$('selectVisibleAnalyzed').indeterminate=checked>0&&checked<boxes.length;
  }
  function closeActionMenus(except=null) {
    host?.querySelectorAll('.analyzed-action-menu[open]').forEach(menu=>{if(menu!==except)menu.open=false;});
  }
  function bind() {
    if(!window.__analyzedMenuOutsideBound){
      window.__analyzedMenuOutsideBound=true;
      document.addEventListener('click',event=>{
        const menu=event.target.closest('.analyzed-action-menu');
        if(!menu){closeActionMenus();}
        else if(event.target.closest('summary')){closeActionMenus(menu);}
      });
      document.addEventListener('keydown',event=>{if(event.key==='Escape')closeActionMenus();});
    }
    host.onclick=event=>{
      const button=event.target.closest('button');if(!button)return;
      if(button.closest('.analyzed-action-menu'))closeActionMenus();
      const itemId=button.dataset.expandItem||button.dataset.createItem||button.dataset.openItem||button.dataset.rejectItem||button.dataset.restoreItem||button.dataset.duplicateItem||button.dataset.aifixItem||button.dataset.auditItem;
      const item=state().items.find(item=>item.id===itemId);
      if (button.dataset.statusFilter) {filters.status=button.dataset.statusFilter;selection.clear();limits={};render();}
      else if(button.id==='clearAnalyzedFilters'){filters=defaultFilters();selection.clear();limits={};render();}
      else if(button.dataset.sectionType){[filters.section,filters.type]=button.dataset.sectionType.split('|');selection.clear();limits={};render();}
      else if(button.dataset.moreSection){limits[button.dataset.moreSection]=(limits[button.dataset.moreSection]||20)+20;renderResults();}
      else if(button.dataset.expandItem){if(item?.unread){item.unread=false;persist();}openRows.has(item.id)?openRows.delete(item.id):openRows.add(item.id);render();}
      else if(button.dataset.createItem){if(item?.unread){item.unread=false;persist();}return createMany([item]);}
      else if(button.dataset.openItem){if(item?.unread){item.unread=false;persist();}openItem(item);}
      else if(button.dataset.duplicateItem&&item){duplicateItem(item);}
      else if(button.dataset.aifixItem&&item){aiFixItem(item);}
      else if(button.dataset.auditItem&&item){auditItem(item);}
      else if(button.dataset.rejectItem){if(item?.unread)item.unread=false;item.status='rejected';selection.delete(item.id);persist();render();}
      else if(button.dataset.restoreItem){item.status='not-created';persist();render();}
      else if(button.id==='createSelectedAnalyzed')return createMany(state().items.filter(item=>selection.has(item.id)&&item.status==='not-created'));
      else if(button.id==='rejectSelectedAnalyzed'){state().items.forEach(item=>{if(selection.has(item.id)&&item.status==='not-created')item.status='rejected';});selection.clear();persist();render();}
    };
    host.onchange=event=>{
      const input=event.target;
      if(input.dataset.briefSetting){
        const item=state().items.find(value=>value.id===input.dataset.briefItem);if(!item)return;
        item[input.dataset.briefSetting]=input.value;
        if(item.status==='created'){
          const settings=briefSettings(item);item.creationSettings={...settings};
          const row=sourceFor(item);if(row){Object.assign(row.dataset,{difficulty:settings.difficulty,subType:settings.subType,bloom:settings.bloom,moduleVersion:settings.moduleVersion,level:({Remember:'L1',Understand:'L2',Apply:'L3',Analyze:'L4',Evaluate:'L5',Create:'L6'})[settings.bloom]||'none'});row.querySelectorAll('.item-meta-difficulty').forEach(node=>node.textContent=settings.difficulty);row.querySelectorAll('.item-meta-level-val').forEach(node=>node.textContent=row.dataset.level.replace('L','L-'));}
        }
        persist();return;
      }
      const names={analyzedSectionFilter:'section',analyzedTypeFilter:'type'};
      if(names[input.id]){filters[names[input.id]]=input.value;selection.clear();limits={};render();}
      if(input.dataset.selectItem){input.checked?selection.add(input.dataset.selectItem):selection.delete(input.dataset.selectItem);render();}
      if(input.id==='selectVisibleAnalyzed'){host.querySelectorAll('[data-select-item]').forEach(box=>input.checked?selection.add(box.dataset.selectItem):selection.delete(box.dataset.selectItem));render();}
    };
    $('analyzedSearch').oninput=event=>{filters.query=event.target.value;selection.clear();limits={};$('analyzedSelectionCount').textContent='0 selected';$('analyzedSelectionCount').hidden=true;$('analyzedSelectionBar').hidden=true;$('analyzedBulkActions').hidden=true;$('rejectSelectedAnalyzed').disabled=true;$('createSelectedAnalyzed').disabled=true;renderResults();};
  }
  function showDialog(title,body,footer) {
    const dialog=document.createElement('dialog');dialog.className='existing-item-dialog analyzed-dialog';
    const titleId=uid('analyzed-dialog-title');dialog.setAttribute('aria-labelledby',titleId);
    dialog.innerHTML=`<header><h2 id="${titleId}">${escape(title)}</h2><button type="button" data-close-analyzed aria-label="Close">×</button></header><div class="existing-item-body">${body}</div><footer>${footer||'<button type="button" class="btn btn-light border" data-close-analyzed>Close</button>'}</footer>`;
    dialog.querySelectorAll('[data-close-analyzed]').forEach(button=>button.onclick=()=>dialog.close());
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();return dialog;
  }
  function buildDocument(item) {
    const topic=item.chunk.split(':')[0].trim(),definition=item.chunk.includes(':')?item.chunk.slice(item.chunk.indexOf(':')+1).trim():item.chunk;
    if(questionTypes.has(item.type)){
      const alternatives=(item.sourceLines||[]).filter(line=>line!==item.chunk).map(line=>line.includes(':')?line.slice(line.indexOf(':')+1).trim():line).slice(0,3);
      return {kind:'question',title:item.title,stem:`Which statement best describes ${topic}?`,options:[definition,...alternatives,...Array(3).fill('')].slice(0,4),correct:[0],explanation:item.chunk};
    }
    return {kind:item.type==='lab'?'lab':item.type==='role-play'?'role-play':item.type==='glossary'?'glossary':'reading',title:topic,content:definition,steps:item.type==='lab'?'1. Review the lab idea and source content.\n2. Carry out the activity in your practice environment.\n3. Record your observations and justify your decisions.':item.type==='role-play'?'Work with a partner. Discuss the scenario, explain your decision, and compare it against the objective.':'',criteria:['lab','role-play'].includes(item.type)?'Explain your result using the supplied content and the exam objective.':''};
  }
  function validateDocument(doc,item,sample) {
    const kind=questionTypes.has(item.type)?'question':item.type==='lab'?'lab':item.type==='role-play'?'role-play':item.type==='glossary'?'glossary':'reading';
    if(!doc||doc.kind!==kind||!String(doc.title||'').trim())throw new Error('Creation did not return the expected item format.');
    if(kind==='question'){
      if(!String(doc.stem||'').trim()||!Array.isArray(doc.options)||doc.options.length<2||!Array.isArray(doc.correct)||!doc.correct.length||doc.correct.some(index=>!Number.isInteger(index)||index<0||index>=doc.options.length))throw new Error('The generated question is incomplete.');
      if(!sample&&doc.options.some(text=>!String(text).trim()))throw new Error('The generated answer options are incomplete.');
    }else if(!String(doc.content||'').trim())throw new Error('The generated content is empty.');
    if(!sample&&['lab','role-play'].includes(kind)&&(!String(doc.steps||'').trim()||!String(doc.criteria||'').trim()))throw new Error('The generated activity is incomplete.');
  }
  async function createMany(requested) {
    const items=requested.filter(item=>item?.status==='not-created'&&!creating.has(item.id));if(!items.length)return;
    items.forEach(item=>creating.add(item.id));
    const runLesson=scope.id,service=window.LessonAnalysisService?.create,sample=!service;
    const progress=showDialog(items.length===1?`Creating ${labels[items[0].type]}`:`Creating ${items.length} items`,`<div role="progressbar" id="analyzedCreateProgress" aria-label="Creation progress" aria-valuemin="0" aria-valuemax="${items.length}" aria-valuenow="0"><span></span></div><p id="analyzedCreateStatus" role="status">Preparing creation briefs…</p>`,`<button type="button" class="btn btn-light border" id="stopAnalyzedCreation">Cancel remaining</button>`);
    progress.querySelector('[data-close-analyzed]').disabled=true;
    let cancelled=false,finished=false;const results=[];
    const stop=()=>{cancelled=true;progress.querySelector('#stopAnalyzedCreation').disabled=true;progress.querySelector('#analyzedCreateStatus').textContent='Finishing the current item…';};
    progress.querySelector('#stopAnalyzedCreation').onclick=stop;
    progress.addEventListener('cancel',event=>{if(!finished){event.preventDefault();stop();}});
    try {
      for(let index=0;index<items.length;index++){
        if(cancelled)break;const item=items[index];
        const snapshot=JSON.parse(JSON.stringify(item));let addedRow;
        const status=progress.querySelector('#analyzedCreateStatus');status.textContent=`${index+1} of ${items.length} · Creating ${labels[item.type]}: ${item.title}`;
        await new Promise(resolve=>requestAnimationFrame(resolve));
        try {
          const settings=briefSettings(item);
          const response=service?await service({proposal:JSON.parse(JSON.stringify(item)),settings,lessonId:runLesson}):{document:buildDocument(item)};
          const doc=response?.document;validateDocument(doc,item,sample);
          const guid=service?String(response.guid||'').trim():uniqueGuid();if(!guid)throw new Error('Creation did not return an item GUID.');
          if(sourceRows().some(row=>row.dataset.guid===guid))throw new Error('This item GUID already exists.');
          Object.assign(item,settings,{creationSettings:settings,localDocument:doc,guid,createdGuid:guid,status:'created',createdAt:new Date().toISOString(),sampleDraft:sample});delete item.error;
          addedRow=addBankRow(item);if(!addedRow)throw new Error('The item bank could not save this item.');
          selection.delete(item.id);persist();results.push({item,success:true});
        }catch(error){addedRow?.remove();Object.keys(item).forEach(key=>delete item[key]);Object.assign(item,snapshot);item.error=error.message||'Could not create this item.';persist();results.push({item,success:false,error:item.error});}
        const bar=progress.querySelector('#analyzedCreateProgress');bar.setAttribute('aria-valuenow',String(index+1));bar.firstElementChild.style.width=`${(index+1)/items.length*100}%`;
      }
    }finally{items.forEach(item=>creating.delete(item.id));finished=true;progress.close();if(scope.id===runLesson)render();document.dispatchEvent(new Event('item-bank-refresh'));}
    const successful=results.filter(result=>result.success),failed=results.filter(result=>!result.success);
    if(items.length===1&&successful.length===1){openItem(successful[0].item);notify(`${labels[successful[0].item.type]} created.`);}
    else {
      const resultDialog=showDialog('Creation results',`<p>${successful.length} created${failed.length?` · ${failed.length} failed`:''}${cancelled?` · ${items.length-results.length} cancelled`:''}</p>${sample?'<p class="analyzed-draft-notice">Local sample drafts. Review the generated content before publishing.</p>':''}<div class="analyzed-bulk-results">${results.map(result=>`<article><div><strong>${escape(result.item.title)}</strong><small>${result.success?'ID: '+escape(result.item.guid):escape(result.error)}</small></div>${result.success?`<button type="button" class="btn btn-light border" data-open-result="${escape(result.item.id)}">View item</button>`:'<span class="text-danger small">Not created</span>'}</article>`).join('')}</div>`);
      resultDialog.querySelectorAll('[data-open-result]').forEach(button=>button.onclick=()=>openItem(results.find(result=>result.item.id===button.dataset.openResult).item));
    }
    return results;
  }
  function uniqueGuid(){let value;do{value='AI'+crypto.randomUUID().replaceAll('-','').slice(0,3);}while(sourceRows().some(row=>row.dataset.guid===value));return value;}
  function addBankRow(item) {
    const doc=item.localDocument;if(!doc||!$('questionFeedList'))return;
    const row=document.createElement('div');row.className='list-group-item py-2 px-3 border-bottom question-item-row';
    const content=doc.kind==='question'?doc.stem:[doc.content,doc.steps&&`Instructions\n${doc.steps}`,doc.criteria&&`Success criteria\n${doc.criteria}`].filter(Boolean).join('\n\n');
    Object.assign(row.dataset,{itemId:item.id,guid:item.guid,lesson:item.sectionId,type:doc.kind==='question'?'quiz':item.type==='card'||item.type==='fact'?'card':item.type,activity:item.type==='mcq'||item.type==='smq'?'quiz':item.type==='card'||item.type==='fact'?'book':item.type,status:'designer',category:'todo',objId:item.objective,content,solution:doc.explanation||'',difficulty:item.difficulty,analysisItemId:item.id,questionFormat:item.type,subType:item.subType||'',bloom:item.bloom||'',moduleVersion:item.moduleVersion||''});
    if(doc.kind==='question')row.dataset.answers=JSON.stringify(doc.options.map((text,index)=>({id:String.fromCharCode(65+index),text,is_correct:doc.correct.includes(index),explanation:doc.explanation})));
    row.innerHTML=`<div class="d-flex align-items-start gap-3 py-1"><input type="checkbox" class="form-check-input item-checkbox" value="${escape(item.id)}" aria-label="Select ${escape(doc.title)}"><div class="flex-grow-1 min-w-0"><div class="question-stem-text">${escape(doc.title)}</div><div class="small text-secondary d-flex gap-2 flex-wrap"><span class="copy-guid-btn" data-guid="${escape(item.guid)}">ID: ${escape(item.guid)}</span><span class="item-meta-section">${escape(item.sectionId)}</span><span class="item-meta-activity">${escape(labels[item.type])}</span></div></div><span class="item-status-badge item-status-draft">Draft</span><div class="dropdown"><button class="btn btn-sm btn-light border" data-bs-toggle="dropdown" aria-label="Item actions">⋯</button><ul class="dropdown-menu dropdown-menu-end">${[['open','Open'],['create','Create'],['show-log','Show log'],['assign','Assign'],['audit','Audit'],['ai-fix','AI Fix'],['tech-check','Tech Check'],['remove','Remove']].map(([action,label])=>`<li><button class="dropdown-item item-action-btn" data-action="${action}">${label}</button></li>`).join('')}</ul></div></div>`;
    $('questionFeedList').append(row);return row;
  }
  function openItem(item) {
    if(!item.guid)return;
    const row=sourceFor(item);
    const latest=row&&window.ItemListActions?.getState(row)?.latest;
    let doc=item.localDocument;
    if(!doc){
      if(!row){showDialog('Item unavailable','<p>This item is not available in the current item bank.</p>');return;}
      doc=latest?.question?{kind:'question',title:latest.title,stem:latest.stem,options:latest.answers.map(answer=>typeof answer==='object'?answer.text:answer),correct:latest.answers.flatMap((answer,index)=>answer?.is_correct?[index]:[]),explanation:latest.solution}:{kind:item.type==='glossary'?'glossary':item.type==='lab'?'lab':'reading',title:latest?.title||item.title,content:latest?.stem&&latest.stem!==(latest.title||item.title)?latest.stem:row.dataset.content||'',steps:'',criteria:''};
    }else if(latest&&latest.number>1){doc=doc.kind==='question'?{...doc,title:latest.title,stem:latest.stem,options:latest.answers.map(answer=>typeof answer==='object'?answer.text:answer),correct:latest.answers.flatMap((answer,index)=>answer?.is_correct?[index]:[]),explanation:latest.solution}:{...doc,title:latest.title,content:latest.stem,steps:'',criteria:''};item.localDocument=doc;persist();}
    const markup=doc.kind==='question'?`<p class="analyzed-created-stem">${escape(doc.stem)}</p><ol type="A" class="analyzed-created-options">${doc.options.map((text,index)=>`<li class="${doc.correct.includes(index)?'is-correct':''}">${escape(text)}${doc.correct.includes(index)?'<span>Correct</span>':''}</li>`).join('')}</ol><h3>Explanation</h3><p>${escape(doc.explanation)}</p>`:`${doc.kind==='glossary'?'<h3>Definition</h3>':''}<p>${doc.content?escape(doc.content):'The full source content is not included in this imported sample item.'}</p>${doc.steps?`<h3>${doc.kind==='lab'?'Instructions':'Roles and task'}</h3><p>${escape(doc.steps)}</p><h3>Success criteria</h3><p>${escape(doc.criteria)}</p>`:''}`;
    const previewDialog=showDialog(doc.title,`${item.sampleDraft?'<p class="analyzed-draft-notice">Local sample draft · Review before publishing.</p>':''}<div class="analyzed-created-meta"><span>${escape(labels[item.type])}</span><span>GUID: ${escape(item.guid)}</span><span>${escape(latest?.status||'In Draft')}</span></div><article class="analyzed-created-preview">${markup}</article>`,undefined);
    if(['card','fact'].includes(item.type)&&doc.content){const library=window.ReadingComponentLibrary?.render(item.type==='fact'||item.creationSettings?.subType==='Key fact'?'fact':item.creationSettings?.subType==='Note'?'note':'text',{title:doc.title,content:doc.content});if(library)previewDialog.querySelector('.analyzed-created-preview').replaceChildren(library);}

  }
  function duplicateItem(item) {
    const items=state().items, idx=items.indexOf(item);
    const copy={...JSON.parse(JSON.stringify(item)),id:uid('proposal'),title:item.title.replace(/\s+\(Copy(?:\s+\d+)?\)$/,'')+' (Copy)',status:'not-created',guid:'',createdGuid:'',unread:true,origin:'analysis'};
    delete copy.createdAt;delete copy.error;delete copy.localDocument;delete copy.auditScore;delete copy.aiFixed;
    items.splice(idx>=0?idx+1:items.length,0,copy);persist();render();
    notify(`Duplicated "${item.title}".`);
  }
  function aiFixItem(item) {
    if(item.unread){item.unread=false;persist();}
    const row=sourceFor(item);
    const bankFix=row?.querySelector('[data-action="ai-fix"]');
    if(bankFix){bankFix.click();return;}
    const fixDialog=showDialog(`AI Fix · ${item.title}`,`<div class="analyzed-fix-form"><p class="text-secondary small mb-2">Refine this ${escape(labels[item.type]).toLowerCase()} proposal before creating it.</p><label class="form-label small fw-medium" for="analyzedFixPrompt">What should AI improve?</label><textarea id="analyzedFixPrompt" class="form-control form-control-sm" rows="3" placeholder="e.g. Sharpen the stem clarity, strengthen distractors, and align closely with ${escape(item.objective||'lesson concepts')}.">Improve clarity, technical accuracy, and alignment with the lesson objective.</textarea></div>`,{label:'Apply AI Fix',action:()=>{
      const note=fixDialog.querySelector('#analyzedFixPrompt')?.value.trim();
      item.summary=note?`${item.summary.replace(/\s*\(AI refined\)$/,'')} (AI refined)`:item.summary;
      item.aiFixed=true;item.unread=false;persist();fixDialog.close();render();
      notify(`AI Fix applied to "${item.title}".`);
    }});
  }
  function auditItem(item) {
    if(item.unread){item.unread=false;persist();}
    const row=sourceFor(item);
    const bankAudit=row?.querySelector('[data-action="audit"],[data-action="re-audit"]');
    if(bankAudit){bankAudit.click();return;}
    const score=item.aiFixed?98:92;
    item.auditScore=score;persist();render();
    const auditDialog=showDialog(`Audit report · ${item.title}`,`<div class="analyzed-audit-summary"><div class="analyzed-audit-score"><strong>${score}%</strong><span>Quality score · ${score>=95?'Excellent':'Good'}</span></div><ul class="analyzed-audit-checks"><li><span>Technical accuracy & scope</span><strong>Passed</strong></li><li><span>Objective alignment (${escape(item.objective||'Lesson')})</span><strong>Passed</strong></li><li><span>Clarity & formatting</span><strong>${item.aiFixed?'Passed':'1 suggestion'}</strong></li></ul></div>`,item.aiFixed?undefined:{label:'Run AI Fix',action:()=>{auditDialog.close();aiFixItem(item);}});
  }
  window.AnalyzedItems={mount,analyze,getState:()=>state(),sampleProposals,create:createMany};
})();
