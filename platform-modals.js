/* Registers dynamic modal surfaces without changing their actions or event bindings. */
(() => {
  const confirmations=new Set(['deleteConfirmModal','removeItemModal','removeActivityConfirmModal']);
  function register(root){
    const surfaces=[...(root.matches?.('.modal,dialog,.slide-modal-overlay')?[root]:[]),...root.querySelectorAll('.modal,dialog,.slide-modal-overlay')];
    surfaces.forEach(modal=>{
      if(modal.dataset.platformModal)return;
      modal.dataset.platformModal='true';
      if(confirmations.has(modal.id))modal.classList.add('platform-confirmation');
      const title=modal.querySelector('.modal-title,h2,h3,h4,h5,h6');
      if(title&&!document.getElementById(modal.getAttribute('aria-labelledby'))){title.id ||= `${modal.id||'platform-modal'}-title`;modal.setAttribute('aria-labelledby',title.id);}
      modal.querySelectorAll('.btn-close').forEach(button=>{if(!button.hasAttribute('aria-label'))button.setAttribute('aria-label','Close');});
      const card=modal.querySelector('.slide-modal-card');
      if(card){
        const header=card.firstElementChild;
        if(header?.querySelector('h2,h3,h4,h5,h6'))header.classList.add('platform-modal-header');
        const last=card.lastElementChild;
        if(last?.matches('button.btn')){const footer=document.createElement('div');footer.className='platform-modal-footer';card.append(footer);footer.append(last);last.classList.remove('w-100');}
        if(last?.matches('div')&&last.querySelector('.btn')&&!last.querySelector('input,select,textarea,p,table'))last.classList.add('platform-modal-footer');
      }
    });
  }
  document.addEventListener('DOMContentLoaded',()=>{
    register(document);
    new MutationObserver(changes=>changes.forEach(change=>change.addedNodes.forEach(node=>{if(node.nodeType===1)register(node);}))).observe(document.body,{childList:true,subtree:true});
  });
})();
