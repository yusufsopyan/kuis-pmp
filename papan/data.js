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
let fdb,auth;
// Pengaturan login (window.PAPAN_AUTH) ada di config.js. Bila null, papan memakai cara lama tanpa login.
function sambung(){if(fdb)return fdb;const A=window.PAPAN_AUTH,a=firebase.initializeApp({databaseURL:window.PAPAN_DB,...(A||{})});fdb=a.database();if(A)auth=a.auth();
 if(window.PAPAN_EMU){fdb.useEmulator("127.0.0.1",window.PAPAN_EMU);auth?.useEmulator("http://127.0.0.1:"+window.PAPAN_EMU_AUTH,{disableWarnings:true})}
 fdb.ref(".info/serverTimeOffset").on("value",x=>selisih=x.val()||0);return fdb}
let selisih=0;
const baca=async p=>(await sambung().ref(p).once("value")).val();
const tolak=e=>/permission/i.test((e?.code||"")+(e?.message||""));
const Akun={
 pakai:()=>!!window.PAPAN_AUTH,get u(){return auth?.currentUser||null},
 siap(){sambung();return this._s??=new Promise(ok=>{const off=auth.onAuthStateChanged(u=>{off();ok(u)})})},
 async masuk(){sambung();const p=new firebase.auth.GoogleAuthProvider;p.setCustomParameters({prompt:"select_account"});await auth.signInWithPopup(p);return auth.currentUser},
 keluar(){return auth.signOut()},kunci:e=>String(e).trim().toLowerCase().replace(/\./g,",")
};
// Papan belajar milik akun: tiap akun punya satu ruang kecil (kodenya dihitung dari uid) yang hanya menyimpan kode papan belajarnya,
// supaya tautan #belajar langsung terbuka di perangkat atau peramban mana pun. Memakai aturan Firebase yang sudah ada.
const Penunjuk={
 async kode(){const b=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("papan-belajar:"+Akun.u.uid)));return[...b.slice(0,20)].map(x=>"abcdefghijkmnpqrstuvwxyz23456789"[x%32]).join("")},
 async ambil(){if(!Akun.pakai())return"";await Akun.siap();if(!Akun.u)return"";
  try{const c=await baca(`ruang/${await this.kode()}/labs/belajar`);return/^[a-z0-9]{20}$/.test(c)?c:""}catch(e){if(tolak(e))return"";throw e}},
 async simpan(c){const u=Akun.u;if(!u||await this.ambil()==c)return false;const k=await this.kode(),r=p=>sambung().ref(p);
  if(!await baca(`akses/${k}/pemilik/u`))await r(`akses/${k}/pemilik`).set({u:u.uid,n:(u.displayName||u.email||"").slice(0,60),em:u.email||""});
  await r(`ruang/${k}/meta`).set({name:"Penunjuk papan belajar",bg:"sawah",at:Date.now()});await r(`ruang/${k}/labs/belajar`).set(c);return true}
};
// Peran di sebuah ruang: "lama" (aturan lama, tanpa login), "login", "kosong" (belum ada pemilik), "tolak", atau o/e/v.
async function izin(c){
 if(!Akun.pakai())return"lama";await Akun.siap();const u=Akun.u;
 if(!u){try{await baca(`ruang/${c}/meta`);return"lama"}catch(e){if(tolak(e))return"login";throw e}}
 let p;try{p=await baca(`akses/${c}/pemilik/u`)}catch(e){if(tolak(e))return"lama";throw e}
 if(p==u.uid)return"o";const o=await baca(`akses/${c}/orang/${u.uid}/r`);if(o)return o;if(!p)return"kosong";
 const k=Akun.kunci(u.email);if(/[#$\/\[\]]/.test(k))return"tolak";const v=await baca(`akses/${c}/undang/${k}`);
 if(v){await sambung().ref(`akses/${c}/orang/${u.uid}`).set({r:v,n:(u.displayName||u.email).slice(0,60),em:u.email});await sambung().ref(`akses/${c}/undang/${k}`).remove();return v}
 return"tolak"}
function Bersama(code){
 sambung();const ref=fdb.ref("ruang/"+code),ak=fdb.ref("akses/"+code),cd=fdb.ref("cadangan/"+code),info=fdb.ref(".info/connected"),L=[];let on,mine;
 const dengar=(r,f,g)=>{r.on("value",f,g);L.push(()=>r.off("value",f))};
 return{open(f,err,st){ref.on("value",s=>f(s.val()),err);on=info.on("value",s=>{st(s.val());if(s.val()&&mine)masuk()})},
  close(){ref.off();info.off("value",on);L.forEach(f=>f());mine?.remove().catch(()=>{});mine=null},
  update:u=>ref.update(u),
  hadir(id){mine?.remove().catch(()=>{});mine=ref.child("on/"+id+"/"+uid(8));masuk()},
  peran(id,f){dengar(ak.child("orang/"+id+"/r"),s=>f(s.val()),()=>f(null))},akses(f){dengar(ak,s=>f(s.val()||{}),()=>{})},ubahAkses:u=>ak.update(u),
  cad:{hari:()=>"h"+Math.floor((Date.now()+selisih)/864e5),info:async k=>(await cd.child("info"+(k?"/"+k:"")).once("value")).val(),isi:async k=>(await cd.child("isi/"+k).once("value")).val(),
   ada:async x=>(await cd.child("foto/"+x+"/a").once("value")).val(),foto:async x=>(await cd.child("foto/"+x+"/d").once("value")).val(),simpanFoto:(x,d)=>cd.child("foto/"+x).set({a:true,d}),
   tulis:(k,n,isi)=>cd.update({["info/"+k]:{at:firebase.database.ServerValue.TIMESTAMP,n},["isi/"+k]:isi}),hapus:ks=>cd.update(Object.fromEntries(ks.flatMap(k=>[["info/"+k,null],["isi/"+k,null]])))}};
 function masuk(){mine.onDisconnect().remove().catch(()=>{});mine.set(true).catch(()=>{})}
}
