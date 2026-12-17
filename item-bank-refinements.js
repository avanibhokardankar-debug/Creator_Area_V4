/* Item bank interactions shared by initial and newly added rows. */
(() => {
  const byId=id=>document.getElementById(id);
  const option=(label,value)=>{const node=document.createElement('option');node.textContent=label;node.value=value;return node;};
  const notify=message=>window.showToast?.(message);
  let activeBadge=null;
  const menu=document.createElement('div');
  menu.className='item-badge-menu'; menu.hidden=true; menu.setAttribute('role','dialog');menu.setAttribute('aria-label','Assignment options');
  const description=document.createElement('p');
  const remove=document.createElement('button');remove.type='button';remove.textContent='Unassign';remove.className='item-badge-unassign';
  menu.append(description,remove);
  function closeBadge(restore=false){const badge=activeBadge;activeBadge=null;menu.hidden=true;badge?.setAttribute('aria-expanded','false');if(restore)badge?.focus();}
  function badgeMenu(badge){
    if(activeBadge===badge){closeBadge();return;}
    closeBadge();activeBadge=badge;badge.setAttribute('aria-expanded','true');
    bootstrap.Tooltip.getInstance(badge)?.hide();
    description.textContent=badge.getAttribute('data-bs-title')||badge.textContent.replace('×','').trim();
    menu.hidden=false;const rect=badge.getBoundingClientRect();
    menu.style.left=`${Math.max(8,Math.min(rect.left,innerWidth-280))}px`;menu.style.top=`${Math.max(8,Math.min(rect.bottom+6,innerHeight-menu.offsetHeight-8))}px`;
    remove.focus();
  }
  function enhanceBadgeTooltips(root){
    root.querySelectorAll('.question-item-row :is(.objective-chip,.activity-chip,.activity-badge,.difficulty-chip,.level-hover-display,.item-meta-level-btn,.audit-score-pill)').forEach(badge=>{
      let title=badge.getAttribute('data-bs-title')||badge.getAttribute('title')||'';
      if(badge.matches('.objective-chip,.activity-chip,.activity-badge')){
        title=title.replace(/\s*\(Hover to remove\)/gi,'').replace(/\s*(?:·\s*)?Click for assignment options\.?/gi,'').trim();
        if(!title)title=`Assigned activity: ${badge.textContent.replace(/[×⋯]/g,'').trim()}`;
        title+=' · Click for assignment options';
      }else if(!title){
        const label=badge.matches('.difficulty-chip')?'Difficulty':badge.matches('.audit-score-pill')?'Quality audit':'Cognitive level';
        title=`${label}: ${badge.textContent.trim()}`;
      }
      badge.setAttribute('data-bs-title',title);
      if(!badge.hasAttribute('tabindex'))badge.tabIndex=0;
      if(bootstrap.Tooltip.getOrCreateInstance){
        const instance=bootstrap.Tooltip.getOrCreateInstance(badge,{title:()=>badge.getAttribute('data-bs-title'),trigger:'hover focus',container:'body',placement:'top'});
        // Existing instances may have been initialized by the main page.
        if(badge.dataset.badgeTooltip!==title){instance.setContent?.({'.tooltip-inner':title});badge.dataset.badgeTooltip=title;}
      }else badge.setAttribute('title',title);
    });
  }
  function enhanceBadges(root){
    root.querySelectorAll('.question-item-row .objective-chip,.question-item-row .activity-chip,.question-item-row .activity-badge').forEach(badge=>{
      if(badge.dataset.assignmentControl)return;
      badge.dataset.assignmentControl='true';badge.tabIndex=0;badge.setAttribute('role','button');badge.setAttribute('aria-haspopup','dialog');badge.setAttribute('aria-expanded','false');
      badge.setAttribute('aria-label',`${badge.textContent.replace('×','').trim()}. Click for assignment options`);
      badge.querySelectorAll('.objective-chip-close,.remove-activity-btn').forEach(button=>{button.tabIndex=-1;button.setAttribute('aria-hidden','true');});
      if(badge.classList.contains('objective-chip')){
        badge.querySelector('span:first-child')?.classList.add('assignment-code');
        const copy=badge.querySelector('.objective-chip-text');
        const full=badge.getAttribute('data-bs-title')?.replace(/^(?:Exam|Learning) Objective:\s*(?:EO|LO)\s*[\d.]+:\s*/i,'');
        if(copy&&full)copy.textContent=full;
      }
      const arrow=document.createElement('span');arrow.className='assignment-chevron';arrow.setAttribute('aria-hidden','true');arrow.textContent='⋯';badge.append(arrow);
    });
    enhanceBadgeTooltips(root);
  }
  remove.addEventListener('click',()=>{
    const badge=activeBadge;if(!badge)return;const row=badge.closest('.question-item-row');
    const control=badge.querySelector('.objective-chip-close,.remove-activity-btn');closeBadge();
    if(control)control.click();else{badge.remove();document.dispatchEvent(new Event('item-bank-refresh'));notify('Assignment removed.');}
    if(badge.classList.contains('objective-chip-eo')&&row){row.dataset.objId='';row.dataset.objCategory='';}
  });
  document.addEventListener('click',event=>{
    if(event.target.closest('.objective-chip-close,.remove-activity-btn'))return;
    const badge=event.target.closest('[data-assignment-control]');
    if(badge){event.preventDefault();event.stopPropagation();badgeMenu(badge);}else if(!menu.contains(event.target))closeBadge();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){closeBadge(true);return;}
    if(['Enter',' '].includes(event.key)&&event.target.matches('[data-assignment-control]')){event.preventDefault();badgeMenu(event.target);}
  });
  window.addEventListener('scroll',()=>closeBadge(),true);window.addEventListener('resize',()=>closeBadge());
  document.addEventListener('DOMContentLoaded',()=>{
    document.body.append(menu);enhanceBadges(document);
    new MutationObserver(()=>enhanceBadges(document)).observe(byId('questionFeedList'),{childList:true,subtree:true});
    const dialog=document.createElement('dialog');dialog.className='existing-item-dialog';dialog.setAttribute('aria-labelledby','existingItemTitle');
    dialog.innerHTML=`<form id="existingItemForm"><header><h2 id="existingItemTitle">Add existing item</h2><button type="button" aria-label="Close" data-existing-close>×</button></header><div class="existing-item-body"><label for="existingLesson">Lesson</label><select class="form-select form-select-sm" id="existingLesson" required></select><label for="existingSection">Section</label><select class="form-select form-select-sm" id="existingSection" required></select><label for="existingGuid">Item GUID</label><input class="form-control form-control-sm" id="existingGuid" list="existingGuidOptions" placeholder="Paste a copied item GUID" required autocomplete="off"><datalist id="existingGuidOptions"></datalist><p class="small text-secondary">Choose an existing item or paste its GUID.</p><div id="existingItemPreview" class="existing-item-preview" hidden></div><p id="existingItemError" role="alert" class="text-danger small" hidden></p></div><footer><button type="button" class="btn btn-light border" data-existing-close>Cancel</button><button type="submit" class="btn btn-primary">Add to section</button></footer></form>`;
    document.body.append(dialog);
    const lessons=byId('existingLesson'),sections=byId('existingSection'),guid=byId('existingGuid'),error=byId('existingItemError'),preview=byId('existingItemPreview');
    const chapters=()=>[...document.querySelectorAll('#curriculumSidebarAccordion .chapter-accordion-item')];
    function updateSections(){sections.replaceChildren();const chapter=chapters().find((node,index)=>(node.dataset.chapterNum||String(index+1))===lessons.value);chapter?.querySelectorAll('.sidebar-lesson-item').forEach(row=>sections.add(option(row.querySelector('.lesson-title')?.textContent.trim()||row.dataset.lessonId,row.dataset.lessonId)));}
    function findItem(){return [...document.querySelectorAll('#questionFeedList .question-item-row')].find(row=>row.dataset.guid?.toLowerCase()===guid.value.trim().toLowerCase());}
    lessons.addEventListener('change',updateSections);
    guid.addEventListener('input',()=>{error.hidden=true;const row=findItem();preview.hidden=!row;preview.textContent=row?.querySelector('.question-stem-text')?.textContent.trim()||'';});
    byId('openExistingItem')?.addEventListener('click',()=>{
      lessons.replaceChildren();chapters().forEach((chapter,index)=>lessons.add(option(chapter.querySelector('.chapter-title')?.textContent.trim()||`Lesson ${index+1}`,chapter.dataset.chapterNum||String(index+1))));
      const current=document.querySelector('.sidebar-lesson-item.active')?.dataset.lessonId;lessons.value=current?.split('.')[0]||lessons.options[0]?.value;updateSections();if(current)sections.value=current;
      const seen=new Set();byId('existingGuidOptions').replaceChildren();document.querySelectorAll('#questionFeedList .question-item-row').forEach(row=>{if(seen.has(row.dataset.guid))return;seen.add(row.dataset.guid);byId('existingGuidOptions').append(option(row.querySelector('.question-stem-text')?.textContent.trim()||row.dataset.guid,row.dataset.guid));});
      guid.value='';preview.hidden=true;error.hidden=true;dialog.showModal();guid.focus();
    });
    dialog.querySelectorAll('[data-existing-close]').forEach(button=>button.addEventListener('click',()=>dialog.close()));
    byId('existingItemForm').addEventListener('submit',event=>{
      event.preventDefault();if(!event.target.reportValidity())return;
      const source=findItem(),section=sections.value;
      const fail=message=>{error.textContent=message;error.hidden=false;};
      if(!source){fail('This GUID is not available in the current item bank. Cross-course lookup needs a connected item service. No item has been added.');return;}
      const rows=[...byId('questionFeedList').querySelectorAll('.question-item-row')];
      if(rows.some(row=>row.dataset.guid===source.dataset.guid&&row.dataset.lesson===section)){fail('This item is already assigned to the selected section.');return;}
      const clone=source.cloneNode(true),unique=`existing-${Date.now()}`;
      clone.dataset.itemId=unique;clone.dataset.lesson=section;clone.hidden=false;clone.style.display='';clone.classList.remove('d-none');
      clone.querySelectorAll('[id]').forEach(node=>{const old=node.id;node.id=`${unique}-${old}`;clone.querySelectorAll('[for]').forEach(label=>{if(label.htmlFor===old)label.htmlFor=node.id;});});
      clone.querySelectorAll('[data-item-id]').forEach(node=>node.dataset.itemId=unique);
      clone.querySelectorAll('.item-checkbox').forEach(input=>{input.checked=false;input.value=unique;});
      clone.querySelectorAll('.dropdown-menu.show').forEach(node=>node.classList.remove('show'));
      clone.querySelectorAll('[aria-expanded="true"]').forEach(node=>node.setAttribute('aria-expanded','false'));
      const sectionLabel=clone.querySelector('.item-meta-section');if(sectionLabel){sectionLabel.textContent=section;sectionLabel.setAttribute('data-bs-title',`Curriculum Section: ${section}`);}
      const last=rows.filter(row=>row.dataset.lesson===section).at(-1);if(last)last.after(clone);else byId('questionFeedList').append(clone);
      dialog.close();document.querySelectorAll('.sidebar-lesson-item').forEach(node=>{if(node.dataset.lessonId===section)node.click();});document.dispatchEvent(new Event('item-bank-refresh'));clone.scrollIntoView({block:'center'});notify(`Item ${source.dataset.guid} added to section ${section}.`);
    });
  });
})();
