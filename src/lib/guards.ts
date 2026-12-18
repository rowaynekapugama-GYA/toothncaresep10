/**
 * v2.12.11: two small scripts written into the page by the layouts, so that a
 * page is never left blank or stuck when something outside the page goes wrong.
 * Both are plain scripts with no dependencies, and both do nothing at all on a
 * normal visit.
 */

/** What a browser says when a piece of the site's code could not be loaded. */
export const CHUNK_ERROR =
  /ChunkLoadError|Loading (CSS )?chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i

const RELOAD_KEY = 'tnc-reloaded'
/** One reload at most, then nothing for this long: a reload can never loop. */
const RELOAD_QUIET_MS = 30000

/**
 * For the error screens (client components): reload the page once if the
 * failure was a missing piece of code. Returns true when a reload was started.
 */
export function reloadOnceForChunkError(error: unknown): boolean {
  const text = `${(error as { name?: string } | null)?.name ?? ''} ${(error as { message?: string } | null)?.message ?? ''}`
  if (!CHUNK_ERROR.test(text)) return false
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || 0)
    if (Date.now() - last < RELOAD_QUIET_MS) return false
    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}

/**
 * A build changed while the page was open, so a script or style sheet of the
 * old build is gone: load the page again, once. Without this the page keeps
 * its words and pictures but its menus and buttons stop responding.
 */
export const RELOAD_GUARD = `(function(){
  var KEY='${RELOAD_KEY}',RE=${CHUNK_ERROR.toString()};
  function reload(){
    try{var last=+sessionStorage.getItem(KEY)||0;if(Date.now()-last<${RELOAD_QUIET_MS})return;sessionStorage.setItem(KEY,String(Date.now()))}catch(e){return}
    location.reload();
  }
  window.addEventListener('error',function(e){
    var t=e&&e.target;
    if(t&&t!==window){
      var u=(t.tagName==='SCRIPT'&&t.src)||(t.tagName==='LINK'&&t.rel==='stylesheet'&&t.href)||'';
      if(u&&u.indexOf(location.origin+'/_next/static/')===0)reload();
      return;
    }
    if(RE.test(String((e&&e.message)||'')))reload();
  },true);
  window.addEventListener('unhandledrejection',function(e){
    var r=e&&e.reason;
    if(RE.test(String(r&&((r.name||'')+' '+(r.message||''))||r||'')))reload();
  });
})();`

/**
 * The pages fade their sections in as they scroll into view, which leaves them
 * invisible until the site's own script has run. If that script has not shown
 * anything a few seconds after the page loaded (it failed, or an in-app browser
 * blocked it) while a section is plainly on screen, show everything, without
 * the fade. "Plainly on screen" is stricter than the site script's own rule, so
 * this never fires on a visit where that script is working.
 */
export const REVEAL_GUARD = `(function(){
  function check(){
    if(document.hidden)return;
    var els=document.querySelectorAll('.rv');
    if(!els.length||document.querySelector('.rv.in'))return;
    var h=(window.innerHeight||0)*0.94;
    for(var i=0;i<els.length;i++){
      var r=els[i].getBoundingClientRect();
      if(r.height<=0)continue;
      var seen=Math.min(r.bottom,h)-Math.max(r.top,0),part=seen/r.height;
      if(part>=0.5||(part>=0.2&&seen>=h*0.4)){
        var s=document.createElement('style');
        s.textContent='.rv{opacity:1!important;transform:none!important}';
        document.head.appendChild(s);
        return;
      }
    }
  }
  function arm(){setTimeout(check,2500);setTimeout(check,6000)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arm);else arm();
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(check,2500)});
  var t=0;window.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(check,700)},{passive:true});
})();`

/** With scripts switched off: everything visible, and every FAQ answer open. */
export const NOSCRIPT_CSS =
  '.rv{opacity:1!important;transform:none!important}.acc-body{max-height:none!important;opacity:1!important}'
