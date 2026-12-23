// What Angular 22.3.4's server platform wrote for PressCounter when this lesson was built.
// server-html.spec.ts renders it again and compares: after an upgrade, paste the new output.

/** With provideClientHydration(). */
export const REPLAY_HTML =
  '<!--nghm--><script id="ng-event-dispatch-contract">(()=>{function p(t,n,r,o,e,i,f,m){return{eventType:t,event:n,targetElement:r,eic:o,timeStamp:e,eia:i,eirp:f,eiack:m}}function u(t){let n=[],r=e=>{n.push(e)};return{c:t,q:n,et:[],etc:[],d:r,h:e=>{r(p(e.type,e,e.target,t,Date.now()))}}}function s(t,n,r){for(let o=0;o<n.length;o++){let e=n[o];(r?t.etc:t.et).push(e),t.c.addEventListener(e,t.h,r)}}function c(t,n,r,o,e=window){let i=u(t);e._ejsas||(e._ejsas={}),e._ejsas[n]=i,s(i,r),s(i,o,!0)}window.__jsaction_bootstrap=c;})();\n</script><script>window.__jsaction_bootstrap(document.body,"press-counter",["click"],[]);</script><app-press-counter ng-version="22.3.4" ngh="0" ng-server-context="other"><p> Presses counted: <output>0</output></p><button type="button" class="btn" jsaction="click:;">Press me</button></app-press-counter><script id="press-counter-state" type="application/json">{"__nghData__":[{}]}</script>';

/** With withNoIncrementalHydration(): no event replay. */
export const NO_REPLAY_HTML =
  '<!--nghm--><app-press-counter ng-version="22.3.4" ngh="0" ng-server-context="other"><p> Presses counted: <output>0</output></p><button type="button" class="btn">Press me</button></app-press-counter><script id="press-counter-state" type="application/json">{"__nghData__":[{}]}</script>';
