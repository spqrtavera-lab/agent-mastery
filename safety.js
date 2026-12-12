/* Shared safety + accessibility helpers (all study apps). No personal data. */
(function(){
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});}catch(e){}
  function mark(root){
    (root||document).querySelectorAll('[onclick]:not(button):not(a):not(input):not(select):not(textarea)').forEach(function(el){
      if(!el.hasAttribute('role'))el.setAttribute('role','button');
      if(!el.hasAttribute('tabindex'))el.tabIndex=0;
    });
    document.querySelectorAll('button:not([aria-label])').forEach(function(b){
      if(!b.textContent.trim()&&b.title)b.setAttribute('aria-label',b.title);
    });
  }
  document.addEventListener('keydown',function(e){
    var t=e.target;
    if((e.key==='Enter'||e.key===' ')&&t&&t.getAttribute&&t.getAttribute('role')==='button'&&t.tagName!=='BUTTON'){e.preventDefault();t.click();}
  });
  new MutationObserver(function(){mark();}).observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('DOMContentLoaded',function(){
    var t=document.getElementById('toast');if(t){t.setAttribute('role','status');t.setAttribute('aria-live','polite');}
    var n=document.querySelector('nav');if(n&&!n.getAttribute('aria-label'))n.setAttribute('aria-label','Main');
    mark();
  });
})();
