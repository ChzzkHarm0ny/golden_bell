const cfg=window.GOLDENBELL_CONFIG||{};
export const configured=!!(cfg.apiKey&&cfg.databaseURL&&cfg.projectId&&cfg.appId);
const clone=x=>x==null?null:JSON.parse(JSON.stringify(x));
const pathParts=p=>p.split('/').filter(Boolean);
function getAt(root,path){return pathParts(path).reduce((a,k)=>a?.[k],root)??null}
function setAt(root,path,value){const p=pathParts(path);let o=root;for(const k of p.slice(0,-1))o=o[k]??={};if(value===null)delete o[p.at(-1)];else o[p.at(-1)]=clone(value);}
export async function connect(role,demo){
 if(demo){
  const key='goldenbell-demo-v1'; const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
  const callbacks=new Set();const uidKey='gb-demo-'+role;const identity=role==='host'?localStorage:sessionStorage;let uid=identity.getItem(uidKey);
  if(!uid&&role==='host'){
   uid=sessionStorage.getItem(uidKey);
   if(!uid){const rooms=read().rooms||{},requested=new URLSearchParams(location.search).get('room')?.toUpperCase(),candidates=Object.entries(rooms).filter(([c,r])=>r?.owner&&localStorage.getItem('gb-last-demo-'+r.owner)===c);const match=candidates.find(([c])=>c===requested)||(candidates.length===1?candidates[0]:null);if(match)uid=match[1].owner;}
  }
  if(!uid)uid=crypto.randomUUID();identity.setItem(uidKey,uid);
  function notify(){for(const fn of callbacks)fn()}
  window.addEventListener('storage',e=>{if(e.key===key)notify()});
  function write(mut){const data=read();mut(data);localStorage.setItem(key,JSON.stringify(data));notify()}
  return {uid,demo:true,listRooms:async()=>clone(read().rooms||{}),now:()=>Date.now(),connected:()=>true, onConnection:cb=>{cb(true);return()=>{}},get:async p=>clone(getAt(read(),p)),set:async(p,v)=>write(d=>setAt(d,p,v)),update:async(p,obj)=>write(d=>{for(const [k,v] of Object.entries(obj))setAt(d,p+'/'+k,v)}),watch:(p,cb)=>{let last;const fn=()=>{const v=getAt(read(),p),s=JSON.stringify(v);if(last!==s){last=s;cb(clone(v))}};callbacks.add(fn);fn();return()=>callbacks.delete(fn)},tx:async(p,fn)=>{let committed=false;write(d=>{const v=fn(clone(getAt(d,p)));if(v!==undefined){setAt(d,p,v);committed=true}});return committed},logout:async()=>{if(role!=='host')sessionStorage.removeItem(uidKey)}};
 }
 if(!configured)throw Error('firebase-config.js 설정이 필요합니다. 또는 로컬 데모를 이용하세요.');
 const base='https://www.gstatic.com/firebasejs/10.14.1/';
 const [a,u,d]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]);
 const app=a.initializeApp(cfg,'goldenbell-'+role);const auth=u.getAuth(app);await u.setPersistence(auth,u.browserLocalPersistence);await auth.authStateReady();
 if(role==='host'){
  if(auth.currentUser?.providerData?.some(p=>p.providerId==='google.com')!==true){return {needsLogin:true,login:async()=>{await u.signInWithPopup(auth,new u.GoogleAuthProvider());location.reload()}}}
 }else if(!auth.currentUser){await u.signInAnonymously(auth)}
 const db=d.getDatabase(app);let offset=0,online=false;d.onValue(d.ref(db,'.info/serverTimeOffset'),s=>{offset=s.val()||0});d.onValue(d.ref(db,'.info/connected'),s=>{online=s.val()===true});
 const ref=p=>d.ref(db,p);return {uid:auth.currentUser.uid,demo:false,listRooms:async()=>{const q=d.query(ref('rooms'),d.orderByChild('owner'),d.equalTo(auth.currentUser.uid));return (await d.get(q)).val()||{}},now:()=>Date.now()+offset,connected:()=>online,onConnection:cb=>d.onValue(ref('.info/connected'),s=>cb(s.val()===true)),get:async p=>(await d.get(ref(p))).val(),set:(p,v)=>d.set(ref(p),v),update:(p,v)=>d.update(ref(p),v),watch:(p,cb,err)=>d.onValue(ref(p),s=>cb(s.val()),err),tx:async(p,fn)=>(await d.runTransaction(ref(p),fn,{applyLocally:false})).committed,logout:()=>u.signOut(auth)};
}
