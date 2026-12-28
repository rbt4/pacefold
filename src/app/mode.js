// Opens the simple clock for people who chose it, and lets newcomers choose. Runs before anything heavy loads.
(()=>{
  try{
    if(new URLSearchParams(location.search).has('mode'))return;
    const mode=localStorage.getItem('pacefold.mode');
    if(mode==='simple'||(!mode&&localStorage.getItem('pacefoldPrefsV15')===null))location.replace(`./simple.html${location.search}`);
  }catch{}
})();
