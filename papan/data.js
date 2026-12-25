// Penyimpanan. Dua jenis dengan cara pakai yang sama: Firebase (bersama) dan Lokal (mode coba).
// open(cb, err) -> cb(tree|null); update({"jalur/ke/data": nilai|null}) -> Promise; close()
const uid=(n=10)=>{const a="abcdefghijkmnpqrstuvwxyz23456789",r=crypto.getRandomValues(new Uint8Array(n));return[...r].map(x=>a[x%32]).join("")};
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
function Lokal(code){
 const K="papan.data."+code;let cb;
 const fire=()=>cb&&cb(LS.get(K,null)),st=e=>{if(e.key===K)fire()};
 return{lokal:true,open(f){cb=f;addEventListener("storage",st);fire()},close(){cb=null;removeEventListener("storage",st)},
  async update(u){const t=LS.get(K,null)||{};
   for(const p in u){const k=p.split("/");if(["cards","cols","place"].includes(k[0])&&k.length>2&&!t[k[0]]?.[k[1]])continue;
    let o=t;for(const x of k.slice(0,-1))o=o[x]??={};if(u[p]===null)delete o[k.at(-1)];else o[k.at(-1)]=u[p]}
   if(!LS.set(K,t))throw Error("penuh");fire()},hadir(){}}
}
let fdb;
function Bersama(code){
 fdb??=firebase.initializeApp({databaseURL:window.PAPAN_DB}).database();
 if(window.PAPAN_EMU&&!fdb._emu){fdb.useEmulator("127.0.0.1",window.PAPAN_EMU);fdb._emu=1}
 const ref=fdb.ref("ruang/"+code),info=fdb.ref(".info/connected");let on,mine;
 return{open(f,err,st){ref.on("value",s=>f(s.val()),err);on=info.on("value",s=>{st(s.val());if(s.val()&&mine)masuk()})},
  close(){ref.off();info.off("value",on);mine?.remove();mine=null},
  update:u=>ref.update(u),
  hadir(id){mine?.remove();mine=ref.child("on/"+id+"/"+uid(8));masuk()}};
 function masuk(){mine.onDisconnect().remove();mine.set(true).catch(()=>{})}
}
