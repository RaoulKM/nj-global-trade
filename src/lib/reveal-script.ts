/**
 * Scripts intégrés directement dans le HTML (aucune dépendance à React).
 * Ils s'exécutent pendant le chargement de la page, même sur une connexion lente.
 */

// Dans <head> : signale que le JS est actif (sinon tout reste visible)
// + mode léger (.lite) si connexion lente (2G/3G) ou "économie de données" activée
export const JS_FLAG_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var c=navigator.connection;if(c&&(c.saveData||/2g|3g/.test(c.effectiveType||'')))d.classList.add('lite')}catch(e){}})()`;

// En fin de <body> : révèle les blocs [data-reveal] quand ils entrent à l'écran
export const REVEAL_SCRIPT = `(function(){
  var d=document, root=d.documentElement;
  function show(e){ e.setAttribute('data-in',''); }
  if(!('IntersectionObserver' in window)){
    d.querySelectorAll('[data-reveal]').forEach(show); root.classList.add('reveal-ready'); return;
  }
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ show(en.target); io.unobserve(en.target); } });
  },{ rootMargin:'0px 0px -8% 0px', threshold:0 });
  function scan(node){
    if(node.nodeType!==1) return;
    if(node.matches('[data-reveal]:not([data-in])')) io.observe(node);
    node.querySelectorAll('[data-reveal]:not([data-in])').forEach(function(e){ io.observe(e); });
  }
  scan(d.body);
  // Pages ouvertes ensuite (navigation sans rechargement)
  new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(scan); }); })
    .observe(d.body,{ childList:true, subtree:true });
  root.classList.add('reveal-ready');
})();`;
