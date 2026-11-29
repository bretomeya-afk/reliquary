// Project RELIQUARY site version, shown next to the title on every page.
// Change it here only; every page reads it from this file.
window.RELIQUARY_VERSION='alpha 0.1.13.2';
(function(){
  function show(){document.querySelectorAll('[data-rq-version]').forEach(function(e){e.textContent=window.RELIQUARY_VERSION;e.title='Project RELIQUARY '+window.RELIQUARY_VERSION})}
  show();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);
})();
