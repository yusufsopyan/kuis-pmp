// Papan tugas bersama. Satu RUANG berisi banyak papan. Setiap kartu juga papan: papan "root" adalah papan utama,
// papan lain memakai id kartunya. Kartu disimpan sekali (cards) dan ditempel di kolom lewat place, jadi satu kartu
// bisa tampil di beberapa papan dan perubahannya langsung sama di semua tempat.
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$("#app"),dlg=$("#dlg"),tst=$("#toast");
const h=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const IK={tidur:'<path d="M20 14.500A8 8 0 1 1 9.500 4 6.500 6.500 0 0 0 20 14.500z"/>',cat:'<path d="M4 6h16M4 11h16M4 16h9"/>',papan:'<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><path d="M19 4v13"/>',kal:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',dash:'<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>',cari:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',saring:'<path d="M4 6h16M7 12h10M10 18h4"/>',set:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',bagi:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 6-6 2 0 3.5.6 4.6 1.8M18 13v7M14.500 16.500h7"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',titik:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>',cek:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',list:'<path d="M4 7l1.500 1.500L8 6M4 16l1.500 1.500L8 15M12 7h8M12 16h8"/>',chat:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',jam:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>',rumah:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',taut:'<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>',kn:'<path d="M9 5l7 7-7 7"/>',kr:'<path d="M15 5l-7 7 7 7"/>',img:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 5 5 3-3 5 5"/>'};
const i=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`;
const day=(n=0,b=new Date)=>{const d=new Date(b.getFullYear(),b.getMonth(),b.getDate()+n);return ymd(d)},ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,0)}-${String(d.getDate()).padStart(2,0)}`,dt=s=>new Date(s+"T00:00:00");
const tgl=(s,o={day:"numeric",month:"short"})=>dt(s).toLocaleDateString("id-ID",o);
const LB=[["Penting",0],["Menunggu",2],["Rapat",4],["Ide",6],["Anggaran",3],["Dokumen",5]];
const DEF=[["Rencana",5,0],["Dikerjakan",1,0],["Selesai",3,1]];

let code,store,T,X,me,path=["root"],view="papan",q="",F={who:{},lab:{},due:{}},bulan,online=true,drag=null,late=false,dc=null,undoFn,lastRect={};
const bd=()=>path.at(-1);
// Hak di ruang yang sedang dibuka. own: pemilik, edit: boleh mengubah, uid: akun Google (kosong bila tanpa login).
const BEBAS={own:true,edit:true,uid:""};let P=BEBAS,AK={};
// diam: perubahan massal yang tidak dihitung sebagai aktivitas kartu (lihat jejakAktif).
const upd=(u,diam)=>!P.edit?(toast("Anda hanya bisa melihat papan ini"),Promise.resolve()):store.update(diam?u:jejakAktif(u)).catch(e=>{console.warn(e);toast(e.message=="penuh"?"Memori peramban ini penuh":"Perubahan ini gagal disimpan")});

/* ---------- data ---------- */
const OK=/^[a-z0-9]{1,24}$/;
function norm(t){const o={};for(const k of["cards","cols","place","img","com","mem","on","labs","boards","act"]){o[k]={};for(const id in t[k]||{})if(OK.test(id)&&t[k][id]!=null)o[k][id]=t[k][id]}o.meta=t.meta;
 for(const id in o.cards){const c=o.cards[id];if(typeof c.t!="string")delete o.cards[id]}
 return o}
function index(){
 X={cols:{},in:{},of:{},tidur:{},akt:{},bangun:Infinity};const now=Date.now();
 const by=(a,b)=>a.pos-b.pos||(a.id<b.id?-1:1);
 for(const id in T.cols){const c=T.cols[id];(X.cols[c.b]??=[]).push({...c,id});X.in[id]=[]}
 for(const id in T.place){const p=T.place[id];if(X.in[p.col]&&T.cards[p.k]&&!T.cards[p.k].arc){const z=tidur(T.cards[p.k]);if(z>now){(X.tidur[p.col]??=[]).push(p.k);X.bangun=Math.min(X.bangun,z);continue}X.in[p.col].push({...p,id});(X.of[p.k]??=[]).push({...p,id,b:T.cols[p.col].b})}}
 for(const k in X.cols)X.cols[k].sort(by);for(const k in X.in)X.in[k].sort(by);
}
// Tunda (snooze) dan penuaan memakai kunci di cards/<id>/lab, seperti "asal_": tidur_<waktu bangun>, aktif_<perubahan terakhir>, abadi.
// Kartu yang ditunda disembunyikan oleh index() dan muncul lagi sendiri begitu waktunya lewat, tanpa perlu ditulis ulang.
const tanda=(c,x)=>Object.keys(c.lab||{}).filter(k=>k.startsWith(x+"_")),saat=k=>parseInt(k.split("_")[1],36)||0;
const tidur=c=>Math.max(0,...tanda(c,"tidur").map(saat));
// Catat waktu perubahan terakhir pada kartu yang diubah, dikomentari, atau dipindah kolom. Tanda tunda yang sudah lewat ikut dibersihkan.
function jejakAktif(u){const ks=new Set,now=Date.now(),o={...u};for(const p in u){const[a,b,f]=p.split("/");if((a=="cards"&&f)||(a=="com"&&f&&u[p]))ks.add(b);if(a=="place"&&f=="col"&&T.place[b])ks.add(T.place[b].k);if(a=="place"&&!f&&u[p])ks.add(u[p].k)}
 for(const k of ks){const c=T.cards[k];if(!c||("cards/"+k) in u)continue;const l=tanda(c,"aktif");if(!l.some(x=>now-saat(x)<36e5)){for(const x of l)o[`cards/${k}/lab/${x}`]=null;o[`cards/${k}/lab/aktif_${now.toString(36)}`]=true}
  for(const x of tanda(c,"tidur"))if(saat(x)<=now&&!(`cards/${k}/lab/${x}` in u))o[`cards/${k}/lab/${x}`]=null}
 return o}
// Aktivitas terakhir sebuah kartu. Kegiatan di papan di dalamnya ikut dihitung.
function aktif(k){if(X.akt[k])return X.akt[k];const c=T.cards[k],now=Date.now();let m=Math.max(+c.at||0,+c.doneAt||0,...tanda(c,"aktif").map(saat),...tanda(c,"tidur").map(saat).filter(x=>x<=now),...["com","act"].flatMap(a=>Object.values(T[a][k]||{}).map(x=>+x.at||0)));X.akt[k]=m;for(const x of kids(k))m=Math.max(m,aktif(x));return X.akt[k]=m}
const hariDiam=k=>Math.max(0,Math.floor((Date.now()-aktif(k))/864e5));
// Tingkat tua seperti di Trello: 1, 2, dan 4 minggu tanpa kegiatan. Kartu selesai dan kartu "abadi" tidak menua.
const tua=k=>{const c=T.cards[k],d=c.doneAt||c.lab?.abadi?0:hariDiam(k);return d>=28?3:d>=14?2:d>=7?1:0};
const kids=b=>(X.cols[b]||[]).flatMap(c=>X.in[c.id].map(p=>p.k));
function below(b){const s=new Set,go=x=>{for(const k of kids(x))if(!s.has(k)&&k!=b){s.add(k);go(k)}};go(b);return s}
function atas(k){const s=new Set,go=x=>{for(const o of X.of[x]||[])if(!s.has(o.b)){s.add(o.b);go(o.b)}};go(k);return s}
const catat=(u,k,t)=>{u[`act/${k}/${uid(8)}`]={m:me?.id||"",t:t.slice(0,200),at:Date.now()}};
const nama=b=>b=="root"?T.meta.name:T.cards[b]?.t||"";
function jalur(b){const p=[b],s=new Set(p);while(p[0]!="root"){const o=(X.of[p[0]]||[]).find(x=>!s.has(x.b));if(!o)break;p.unshift(o.b);s.add(o.b)}return p[0]=="root"?p:["root",...p]}
const prog=b=>{const k=[...new Set([...kids(b),...(X.cols[b]||[]).flatMap(c=>X.tidur[c.id]||[])])];return[k.filter(x=>T.cards[x].doneAt).length,k.length]};
// Label milik tiap papan. Kuncinya id papan + 10 huruf urutan, isinya nomor warna + nama ("0Penting").
// labs/v2 menandai ruang yang sudah memakai susunan ini. Label pada kartu dicocokkan lewat nama, jadi
// kartu yang tampil di beberapa papan tetap menampilkan labelnya di semua papan itu.
const lid=(b,j)=>b+("0000000000"+j.toString(36)).slice(-10),lbaru=b=>b+Date.now().toString(36)+uid(2),kc=n=>n.trim().toLowerCase();
const lurai=id=>{const v=T.labs[id];return typeof v=="string"&&id.length>10&&/^[0-9]./.test(v)?{id,b:id.slice(0,-10),n:v.slice(1),c:+v[0]}:null};
const labs=(b=bd())=>Object.keys(T.labs).map(lurai).filter(l=>l&&l.b==b).sort((x,y)=>x.id<y.id?-1:1);
function labKartu(c,b=bd()){const o={},own=labs(b);for(const id of Object.keys(c.lab||{}).sort()){const l=lurai(id);if(l&&(!o[kc(l.n)]||l.b==b))o[kc(l.n)]=l}
 return Object.entries(o).map(([n,l])=>own.find(x=>kc(x.n)==n)||l).sort((x,y)=>(x.b!=b)-(y.b!=b)||(x.id<y.id?-1:1))}
const samaLab=(c,n)=>Object.keys(c.lab||{}).filter(id=>kc(lurai(id)?.n||"")==kc(n));
function salinLabel(u,b){if(!labs(b).length)labs(X.of[b]?.[0]?.b||"root").forEach((l,j)=>u["labs/"+lid(b,j)]=l.c+l.n)}
function pindahLabel(){const lama=/^l[0-5]$/,u={},v2=T.labs.v2;
 if(!v2){u["labs/v2"]="1";for(const b of new Set(["root",...Object.keys(X.cols)]))LB.forEach(([n,c],j)=>u["labs/"+lid(b,j)]=c+String(T.labs["l"+j]||n).slice(0,23));for(const id in T.labs)if(lama.test(id))u["labs/"+id]=null}
 for(const k in T.cards)for(const id in T.cards[k].lab||{})if(lama.test(id)){u[`cards/${k}/lab/${id}`]=null;const t=lid(X.of[k]?.[0]?.b||"root",+id[1]);if(!v2||T.labs[t])u[`cards/${k}/lab/${t}`]=true}
 if(Object.keys(u).length)upd(u,1)}
// Beberapa checklist per kartu, semuanya di cards/<id>/chk: judulnya di kunci h_<daftar>, butirnya di <daftar>_<butir>.
// Butir tanpa garis bawah berasal dari versi pertama dan masuk ke daftar "0".
function ceklis(c){const o={},g=l=>o[l]??={id:l,t:"Checklist",pos:0,it:[]};
 for(const k in c.chk||{}){const x=c.chk[k],[a,b]=k.split("_");if(a=="h"&&b){const l=g(b);l.t=x.t;l.pos=x.pos}else g(b?a:"0").it.push({...x,k})}
 for(const l in o)o[l].it.sort((x,y)=>x.pos-y.pos);return Object.values(o).sort((x,y)=>x.pos-y.pos||(x.id<y.id?-1:1))}
const lastPos=l=>(l.at(-1)?.pos||0)+1024;
const colBaru=(u,b)=>(salinLabel(u,b),DEF.map(([name,c,done],j)=>{const id=uid();u["cols/"+id]={b,name,c,pos:(j+1)*1024,...(done?{done:true}:{})};return{id,name,done}}));
const samaNama=(a,b)=>a.name.trim().toLowerCase()==b.name.trim().toLowerCase();

// Kolom asal sebelum selesai dicatat per tempelan di cards/<id>/lab sebagai "asal_<tempelan>_<kolom>" (bukan label sungguhan).
const asal=(c,pid)=>Object.keys(c.lab||{}).filter(x=>x.startsWith(`asal_${pid}_`));
function catatAsal(u,k,pid,dari){for(const x of asal(T.cards[k],pid))u[`cards/${k}/lab/${x}`]=null;if(dari)u[`cards/${k}/lab/asal_${pid}_${dari}`]=true}
// Pindah kolom. Kartu yang sama di papan lain ikut: ke kolom bernama sama, atau ke kolom selesai papan itu.
function pindah(pid,col,pos){
 const p=T.place[pid],to=T.cols[col];if(!p||!to)return;const from=p.col,fd=T.cols[from]?.done,k=p.k,u={["place/"+pid+"/col"]:col,["place/"+pid+"/pos"]:pos??lastPos(X.in[col])};
 if(from!=col){
  const c=T.cards[k],tetap=c.doneAt&&!fd&&!to.done;if(to.done&&!c.doneAt)u[`cards/${k}/doneAt`]=Date.now();if(!to.done&&fd&&c.doneAt)u[`cards/${k}/doneAt`]=null;
  if(to.done!=fd)catatAsal(u,k,pid,to.done&&from);
  for(const o of X.of[k])if(o.id!=pid){const cs=X.cols[o.b],now=T.cols[o.col];if(tetap&&now.done)continue;
   const t=cs.find(x=>samaNama(x,to)&&!x.done==!to.done)||(to.done?(now.done?null:cs.find(x=>x.done)):now.done?cs.find(x=>!x.done):null);
   if(t&&t.id!=o.col){u[`place/${o.id}/col`]=t.id;u[`place/${o.id}/pos`]=lastPos(X.in[t.id]);if(!t.done!=!now.done)catatAsal(u,k,o.id,t.done&&o.col)}}
  catat(u,k,`memindahkan kartu ke ${to.name}`)}
 upd(u);return to.done&&!fd&&from!=col;
}
// Centang selesai: di tiap papan kartu masuk ke kolom selesai paling kiri; tanpa kolom selesai ia tetap di tempat.
// Bila centang dilepas, kartu kembali ke kolom asalnya. Mengembalikan perubahan pembatalnya.
function selesai(k,on){const c=T.cards[k];if(!c||!!c.doneAt==on)return;const u={[`cards/${k}/doneAt`]:on?Date.now():null},b={[`cards/${k}/doneAt`]:c.doneAt??null};let ke="";
 for(const o of X.of[k]||[]){const cs=X.cols[o.b],now=T.cols[o.col],a=asal(c,o.id);let t=null;
  if(on){if(!now.done)t=cs.find(x=>x.done)}else if(now.done){const id=a[0]?.split("_")[2];t=cs.find(x=>x.id==id&&!x.done)||cs.find(x=>!x.done)}
  if(on?t:a.length||t){catatAsal(u,k,o.id,on&&o.col);for(const x of a)b[`cards/${k}/lab/${x}`]=true;if(on)b[`cards/${k}/lab/asal_${o.id}_${o.col}`]=a.includes(`asal_${o.id}_${o.col}`)||null}
  if(t){u[`place/${o.id}/col`]=t.id;u[`place/${o.id}/pos`]=lastPos(X.in[t.id]);b[`place/${o.id}/col`]=o.col;b[`place/${o.id}/pos`]=o.pos;if(o.b==bd()||!ke)ke=t.name}}
 catat(u,k,on?"menandai kartu selesai":"membatalkan tanda selesai");upd(u);
 toast(on?"Selesai"+(ke?`, dipindahkan ke ${ke}`:""):"Belum selesai"+(ke?`, kembali ke ${ke}`:""),()=>{if(T.cards[k])upd(b)})}
// Hapus tempelan; kartu yang tidak punya tempat lagi ikut terhapus beserta isi papannya. Mengembalikan perubahan pembatalnya.
function buang(pids,extra={}){
 const rp=new Set(pids),rk=new Set,rc=new Set;let go=true;
 while(go){go=false;for(const k in X.of)if(!rk.has(k)&&X.of[k].every(p=>rp.has(p.id))){rk.add(k);go=true;for(const c of X.cols[k]||[]){rc.add(c.id);for(const p of X.in[c.id])rp.add(p.id)}}}
 const u={...extra},add=(a,b)=>{if(T[a][b]!=null)u[a+"/"+b]=null};
 rp.forEach(x=>add("place",x));rc.forEach(x=>add("cols",x));rk.forEach(x=>{for(const l of labs(x))add("labs",l.id);add("labs","tua"+x)});rk.forEach(x=>["cards","img","com","boards","act"].forEach(a=>add(a,x)));
 const back={};for(const p in u){const[a,b]=p.split("/");back[p]=T[a][b]}
 upd(u);return[back,rk.size]}
const adaDiPapan=(k,b)=>(X.of[k]||[]).find(p=>p.b==b);
function tempel(k,b){if(k==b||below(k).has(b)||adaDiPapan(k,b))return;const u={},cur=T.cols[X.of[k]?.[0]?.col];let cs=X.cols[b];if(!cs?.length)cs=colBaru(u,b);
 const c=T.cards[k],D=!!c.doneAt,t=(cur&&cs.find(x=>samaNama(x,cur)&&!!x.done==D))||cs.find(x=>!!x.done==D)||cs[0];
 if(t.done&&!D)u[`cards/${k}/doneAt`]=Date.now();
 u["place/"+uid()]={k,col:t.id,pos:lastPos(X.in[t.id]||[])};catat(u,k,`menautkan kartu ke ${nama(b)}`);upd(u)}
function pulihkan(k){const u={[`cards/${k}/arc`]:null};if(!Object.values(T.place).some(p=>p.k==k&&T.cols[p.col])){const c=X.cols.root?.[0];if(!c)return;u["place/"+uid()]={k,col:c.id,pos:lastPos(X.in[c.id])}}upd(u)}
function kartuBaru(col,t,x={}){const k=uid(),c=T.cols[col],u={};catat(u,k,"membuat kartu");upd({...u,["cards/"+k]:{t,at:Date.now(),by:me?.id||"",...(c.done?{doneAt:Date.now()}:{}),...x},["place/"+uid()]:{k,col,pos:lastPos(X.in[col])}});return k}

/* ---------- tampilan bersama ---------- */
const WM=m=>WARNA[m.c%8]||WARNA[5],inis=n=>n.trim().split(/\s+/).slice(0,2).map(x=>[...x][0]).join("").toUpperCase();
const av=(id,on)=>{const m=T.mem[id];return m?`<span class="av${on?" on":""}" style="background:${WM(m)[1]};color:${onC(m.c%8)}" title="${h(m.name)}${on?", sedang membuka":""}">${h(inis(m.name))}</span>`:""};
const due=c=>{if(!c.due)return"";const n=day(),d=c.due,s=c.doneAt?"ok":d<n?"late":d<=day(2)?"soon":"";return`<span class="due ${s}">${i("jam")}${s=="late"?"Lewat ":""}${d==n?"Hari ini":d==day(1)?"Besok":tgl(d)}</span>`};
const cover=(id,c)=>{const g=T.img[id];return typeof g=="string"&&g.startsWith("data:image/")?`<img src="${h(g)}" alt="">`:c.cov?coverSVG(c.cov):""};
// Saringan tenggat. Kartu selesai tidak pernah dianggap lewat atau jatuh tempo.
const TGT={lewat:["Lewat tenggat",c=>c.due&&c.due<day()],ini:["Hari ini",c=>c.due==day()],besok:["Besok",c=>c.due==day(1)],minggu:["7 hari ke depan",c=>c.due>day()&&c.due<=day(7)],tanpa:["Tanpa tenggat",c=>!c.due]};
const kena=(c,x)=>!c.doneAt&&!!TGT[x][1](c),adaF=()=>Object.values(F).reduce((n,o)=>n+Object.keys(o).length,0);
function cocok(id){const d=Object.keys(F.due);if(d.length&&!d.some(x=>kena(T.cards[id],x)))return false;return cocok1(id)}
function cocok1(id){const c=T.cards[id],w=Object.keys(F.who),l=Object.keys(F.lab);if(q&&!(c.t+" "+(c.d||"")).toLowerCase().includes(q.toLowerCase()))return false;return(!w.length||w.some(x=>c.who?.[x]))&&(!l.length||l.some(x=>samaLab(c,x).length))}
const centang=(k,c)=>`<button class="tick" data-a="tick" data-id="${k}" aria-pressed="${!!c.doneAt}" aria-label="${c.doneAt?"Selesai":"Tandai selesai"}: ${h(c.t)}" title="${c.doneAt?"Selesai. Tekan untuk membatalkan":"Tandai selesai"}">${i("cek")}</button>`;
const MODE=[["biasa","Memudar"],["bajak","Bajak laut"],["mati","Mati"]];
function modeTua(){for(let j=path.length;j--;){const m=T.labs["tua"+path[j]];if(MODE.some(x=>x[0]==m))return m}return"biasa"}
const lama=d=>d<1?"hari ini":d<14?d+" hari lalu":d<60?Math.floor(d/7)+" minggu lalu":Math.floor(d/30)+" bulan lalu";
const jamT=x=>new Date(x).toLocaleString("id-ID",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
function cardHTML(p){const id=p.k,c=T.cards[id],mt=modeTua(),tu=mt=="mati"?0:tua(id),bgn=tidur(c),cv=cover(id,c),ck=ceklis(c).flatMap(l=>l.it),cd=ck.filter(x=>x.ok).length,cm=Object.keys(T.com[id]||{}).length,ls=labKartu(c),wh=Object.keys(c.who||{}).filter(x=>T.mem[x]),[a,b]=prog(id),n=X.of[id].length,is=X.cols[id];
 const f=(bgn?`<span class="due soon" title="Ditunda sampai ${h(jamT(bgn))}">${i("tidur")}Kembali dari tunda</span>`:"")+(tu?`<span title="Terakhir ada kegiatan ${lama(hariDiam(id))}">${i("jam")}Diam ${hariDiam(id)} hari</span>`:"")+(c.d?`<span title="Ada catatan">${i("cat")}</span>`:"")+(c.start&&!c.doneAt&&c.start>day()?`<span title="Tanggal mulai">Mulai ${tgl(c.start)}</span>`:"")+due(c)+(ck.length?`<span title="Checklist">${i("list")}${cd}/${ck.length}</span>`:"")+(c.lnk?`<span title="Lampiran">${i("img")}${Object.keys(c.lnk).length}</span>`:"")+(c.vote?`<span title="Dukungan">${i("cek")}${Object.keys(c.vote).length}</span>`:"")+(cm?`<span title="Komentar">${i("chat")}${cm}</span>`:"")+(n>1?`<span title="Kartu ini tampil di ${n} papan">${i("taut")}${n} papan</span>`:"");
 return`<article class="card${tu?` tua ${mt} t${tu}`:""}" data-k="${p.id}" data-id="${id}" tabindex="0" role="button" aria-label="${h(c.t)}">${cv?`<div class="cv">${cv}</div>`:""}<div class="cb">${ls.length?`<div class="lbs">${ls.map(l=>`<span class="lb" style="background:${WARNA[l.c][2]};color:${WARNA[l.c][3]}">${h(l.n)}</span>`).join("")}</div>`:""}<div class="jd">${centang(id,c)}<h3>${h(c.t)}</h3></div>${is&&b?`<div class="bar" title="${a} dari ${b} kartu di dalamnya selesai"><i style="width:${a/b*100}%"></i></div>`:""}${f?`<div class="ft">${f}</div>`:""}<div class="ft"><button class="sub${is?" is":""}" data-a="masuk" data-id="${id}">${i("papan")}${is?(b?`${a} dari ${b} selesai`:"Papan kosong"):"Buka papan"}</button>${wh.length?`<span class="avs">${wh.map(x=>av(x)).join("")}</span>`:""}</div></div></article>`}
const el=s=>{const t=document.createElement("template");t.innerHTML=s.trim();return t.content.firstElementChild};
// Perbarui hanya yang berubah, supaya posisi gulir dan ketikan tidak hilang.
function patch(par,items,keep){const old=new Map([...par.children].filter(e=>e.dataset.k).map(e=>[e.dataset.k,e]));let at=par.firstElementChild;
 for(const it of items){let e=old.get(it.k);old.delete(it.k);if(!e||(!keep&&e._h!==it.h)){const n=el(it.h);n._h=it.h;if(e){if(at===e)at=n;const foc=document.activeElement===e;e.replaceWith(n);if(foc)n.focus()}e=n}
  if(e!==at)par.insertBefore(e,at);else at=at.nextElementSibling}
 old.forEach(e=>e.remove())}
function setH(e,s,force){if(!e||e._h===s)return;const a=document.activeElement,inn=e.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.type!="checkbox";if(inn&&!force){e._late=s;return}const id=inn&&a.id,v=$$("form input[id]",e).filter(x=>x.value).map(x=>[x.id,x.value]);e.innerHTML=s;for(const[n,y]of v){const x=document.getElementById(n);if(x)x.value=y}e._h=s;e._late=null;if(id)document.getElementById(id)?.focus()}

/* ---------- kerangka ---------- */
function shell(){app.innerHTML=`<header class="nc"><button class="ic" data-a="home" aria-label="Semua papan utama" title="Semua papan utama">${i("rumah")}</button><div class="rem" id="rem"></div><nav aria-label="Tampilan">${[["papan","Papan","papan"],["kal","Kalender","kal"],["dash","Dashboard","dash"]].map(([k,n,c])=>`<button data-a="view" data-v="${k}">${i(c)}${n}</button>`).join("")}</nav><label class="cari">${i("cari")}<input id="cari" type="search" placeholder="Cari kartu" aria-label="Cari kartu"></label><button class="ic onlym" data-a="cari" aria-label="Cari kartu">${i("cari")}</button><button class="tel" id="tel" data-a="telat" hidden></button><button class="ic" data-a="filter" id="flt" aria-label="Saring kartu" title="Saring kartu"></button><div class="avs" id="avs"></div><button class="ic" data-a="share" id="shr" aria-label="Ajak orang lain" title="Ajak orang lain"></button><button class="ic" data-a="board" aria-label="Pengaturan papan" title="Pengaturan papan">${i("set")}</button></header><div id="ban"></div><main id="main"></main>`;$("#cari").value=q}
function bgOf(){for(let j=path.length;j--;){const b=path[j]=="root"?T.meta.bg:T.boards[path[j]]?.bg;if(SCENES[b])return b}return"sawah"}
function tema(k){const s=SCENES[k]||SCENES.sawah,r=document.documentElement.style;r.setProperty("--deep",s.deep);r.setProperty("--ac",s.ac);$("meta[name=theme-color]").content=s.deep;if(app._bg!=k){app.style.backgroundImage=sceneURL(k);app._bg=k}}
function gembok(){document.body.classList.toggle("ro",!P.edit);if(!P.edit&&dc)$$("#dlg :is(input,textarea,select)").forEach(e=>e.disabled=true)}
function render(){
 if(drag){late=true;return}late=false;if(!T||!X)return;
 while(path.length>1&&!T.cards[bd()])path.pop();
 if(!$("#main"))shell();tema(bgOf());document.title=nama(bd())+" | Papan tugas";
 setH($("#rem"),(path.length>1?`<button class="onlym" data-a="naik" data-n="${path.length-2}" aria-label="Kembali ke ${h(nama(path.at(-2)))}">${i("kr")}</button>`:"")+path.slice(0,-1).map((b,j)=>`<button data-a="naik" data-n="${j}" title="${h(nama(b))}">${h(nama(b))}</button>${i("kn")}`).join("")+`<h1 title="${h(nama(bd()))}">${h(nama(bd()))}</h1>`);
 $$("nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.v==view));
 const nf=adaF(),sm=[...below(bd())],lt=sm.filter(k=>kena(T.cards[k],"lewat")).length,tl=$("#tel");tl.hidden=!lt&&!F.due.lewat;tl.setAttribute("aria-pressed",!!F.due.lewat);tl.title=`${lt} kartu lewat tenggat, termasuk di papan di dalamnya. Tekan untuk ${F.due.lewat?"menampilkan semua kartu":"menyaring"}`;tl.setAttribute("aria-label",tl.title);setH(tl,i("jam")+lt);setH($("#flt"),i("saring")+(nf?`<span class="n">${nf}</span>`:""));
 const mn=P.own?Object.keys(AK.minta||{}).filter(u=>!AK.orang?.[u]).length:0;setH($("#shr"),i("bagi")+(mn?`<span class="n" title="${mn} orang meminta izin">${mn}</span>`:""));
 const on=Object.keys(T.on).filter(x=>T.mem[x]);setH($("#avs"),on.slice(0,5).map(x=>av(x,1)).join(""));
 setH($("#ban"),store.lokal?`<div class="ban"><span>Mode coba dengan data contoh. Perubahan hanya tersimpan di perangkat ini.</span><button data-a="reset">Ulang dari awal</button></div>`:online?"":`<div class="ban off">Sambungan terputus. Jangan tutup halaman ini; perubahan dikirim saat tersambung lagi.</div>`);
 const qq=q.toLowerCase(),di=new Set(kids(bd())),lain=view!="papan"?[]:q.length>1?Object.keys(X.of).filter(k=>!di.has(k)&&T.cards[k].t.toLowerCase().includes(qq)&&(!nf||cocok(k))).slice(0,8):nf?sm.filter(k=>!di.has(k)&&cocok(k)).sort((a,b)=>(T.cards[a].due||"9")<(T.cards[b].due||"9")?-1:1).slice(0,20):[];
 const nl=Object.keys(F.lab).map(n=>Object.keys(T.labs).map(lurai).find(l=>l&&kc(l.n)==n)?.n||n),sr=[...Object.keys(F.due).map(x=>TGT[x][0]),...Object.keys(F.who).map(x=>T.mem[x]?.name||"Orang"),...nl];
 if(!$("#temu"))$("#ban").after(el('<div id="temu"></div>'));setH($("#temu"),nf||lain.length?`<div class="temu">${nf?`<span>Saringan: <b>${h(sr.join(", "))}</b></span><button class="sub" data-a="fx">${i("x")}Hapus saringan</button>${view=="papan"?`<span class="mut">${[...di].filter(cocok).length} kartu di papan ini</span>`:""}`:""}${lain.length?`<b>${nf&&q.length<2?"Di papan di dalamnya:":"Di papan lain:"}</b>${lain.map(k=>`<button class="sub" data-a="open" data-id="${k}">${h(T.cards[k].t)}</button>`).join("")}`:""}</div>`:"");
 const m=$("#main");if(m._v!=view+bd()){m.innerHTML="";m._v=view+bd();m._h=null}
 view=="papan"?papan(m):view=="kal"?kalender(m):dashboard(m);
 if(dc)kartuIsi();gembok();
}
function papan(m){
 let w=$(".cols",m);const baru=!w;if(baru){m.innerHTML=`<div class="cols"><button class="newcol" data-a="newcol">${i("plus")}Kolom baru</button></div>`;w=$(".cols",m)}
 const r0=baru?null:new Map($$(".card",w).map(e=>[e.dataset.k,e.getBoundingClientRect()]));Object.entries(lastRect).forEach(([k,r])=>r0?.set(k,r));lastRect={};
 const cs=X.cols[bd()]||[];
 patch(w,cs.map(c=>({k:c.id,h:`<section class="col" data-k="${c.id}"><div class="ch"></div><div class="lim"></div><div class="list"></div><div class="add"></div></section>`})),1);
 if(w.lastElementChild.dataset.a!="newcol")w.append($(".newcol",w));
 for(const c of cs){const e=$(`.col[data-k="${c.id}"]`,w),all=X.in[c.id],l=all.filter(p=>cocok(p.k)),W=WARNA[c.c]||WARNA[5],ov=c.wip&&all.length>c.wip,hd=$(".ch",e);
  hd.style.cssText=`background:${W[1]};color:${onC(c.c)}`;
  setH(hd,`<h2>${h(c.name)}</h2><span class="c${ov?" over":""}" title="${c.wip?"Jumlah kartu dan batasnya":"Jumlah kartu"}">${l.length!=all.length?l.length+" dari ":""}${all.length}${c.wip?" / "+(+c.wip):""}</span><button class="ic" data-a="col" data-id="${c.id}" aria-label="Atur kolom ${h(c.name)}">${i("titik")}</button>`);
  const td=X.tidur[c.id]?.length;setH($(".lim",e),(ov?`<div class="wip">Melewati batas ${+c.wip} kartu. Selesaikan dulu sebelum menambah.</div>`:"")+(td?`<button class="tdr" data-a="tundaan">${i("tidur")}${td} kartu ditunda</button>`:""));
  const L=$(".list",e);patch(L,l.map(p=>({k:p.id,h:cardHTML(p)})));
  let z=$(".kosong",L);if(l.length)z?.remove();else{if(!z)L.append(z=el('<div class="kosong"></div>'));z.textContent=all.length?"Tidak ada kartu yang cocok":"Seret kartu ke sini"}
  const A=$(".add",e);if(!A.firstChild)A.innerHTML=`<button data-a="add">${i("plus")}Tambah kartu</button>`;
 }
 if(r0&&!matchMedia("(prefers-reduced-motion:reduce)").matches)for(const e of $$(".card",w)){const a=r0.get(e.dataset.k);if(!a)continue;const b=e.getBoundingClientRect(),x=a.left-b.left,y=a.top-b.top;if(Math.abs(x)+Math.abs(y)>3)e.animate([{transform:`translate(${x}px,${y}px)`},{transform:"none"}],{duration:230,easing:"cubic-bezier(.2,.8,.3,1)"})}
}
const evHTML=k=>{const c=T.cards[k],l=labKartu(c)[0],late=!c.doneAt&&c.due<day(),W=late?WARNA[0]:l?WARNA[l.c]:["","","#e6eae9","#1c2430"];return`<button class="ev${c.doneAt?" dn1":""}" data-a="open" data-id="${k}" title="${h(c.t)}" style="background:${late?W[1]:W[2]};color:${late?"#fff":W[3]}">${late?"Lewat: ":""}${h(c.t)}</button>`};
function kalender(m){
 bulan??=day().slice(0,7);const[y,mo]=bulan.split("-").map(Number),first=new Date(y,mo-1,1),off=(first.getDay()+6)%7,n=new Date(y,mo,0).getDate(),D={},all=[...below(bd())].filter(cocok),now=day();
 all.forEach(k=>{const d=T.cards[k].due;if(d)(D[d]??=[]).push(k)});const tanpa=all.filter(k=>!T.cards[k].due&&!T.cards[k].doneAt).length;
 let g="";for(let j=0;j<Math.ceil((off+n)/7)*7;j++){const d=ymd(new Date(y,mo-1,1-off+j));g+=`<div class="day${d.slice(0,7)!=bulan?" o":""}${d==now?" now":""}"><button class="dn" data-a="dayadd" data-d="${d}" title="Tambah kartu di tanggal ini" aria-label="Tambah kartu ${tgl(d)}">${+d.slice(8)}</button>${(D[d]||[]).map(evHTML).join("")}</div>`}
 const ag=Object.keys(D).filter(d=>d.slice(0,7)==bulan).sort();
 const sc=$(".pg",m)?.scrollTop||0;setH(m,`<div class="pg"><div class="sheet"><div class="calh"><h2>${first.toLocaleDateString("id-ID",{month:"long",year:"numeric"})}</h2><button class="btn" data-a="bln" data-n="0">Bulan ini</button><button class="btn" data-a="bln" data-n="-1" aria-label="Bulan sebelumnya">${i("kr")}</button><button class="btn" data-a="bln" data-n="1" aria-label="Bulan berikutnya">${i("kn")}</button></div><div class="cal">${["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"].map(x=>`<b>${x}</b>`).join("")}${g}</div><div class="agenda">${ag.map(d=>`<div class="ag${d==now?" now":""}"><div class="t"><b>${+d.slice(8)}</b>${tgl(d,{weekday:"short"})}</div><div>${D[d].map(evHTML).join("")}</div></div>`).join("")||`<p class="mut">Belum ada kartu dengan tenggat di bulan ini.</p>`}<button class="btn" style="margin-top:12px" data-a="dayadd" data-d="${bulan==now.slice(0,7)?now:bulan+"-01"}">${i("plus")}Tambah kartu bertanggal</button></div><p class="mut sm" style="margin-top:12px">Termasuk kartu dari papan di dalamnya.${tanpa?` ${tanpa} kartu belum punya tenggat.`:""}</p></div></div>`);if(sc)$(".pg",m).scrollTop=sc}
// Hitung mundur ke tenggat kartu "Hari ujian PMP" (hanya di papan belajar).
function hitungMundur(){const c=papanBelajar()&&T.cards.ujianpmp;if(!c||!c.due||c.doneAt)return"";const n=Math.round((dt(c.due)-dt(day()))/864e5);return n<0?"":`<button class="k" data-a="open" data-id="ujianpmp" title="${h(c.t)}, ${tgl(c.due)}"><b>${n||"Hari ini"}</b><u>${n?"hari lagi ke ujian":"hari ujian"}</u></button>`}
function dashboard(m){
 const all=[...below(bd())].filter(cocok).map(k=>({k,...T.cards[k]})),dn=all.filter(c=>c.doneAt),op=all.filter(c=>!c.doneAt),now=day(),late=op.filter(c=>c.due&&c.due<now),soon=op.filter(c=>c.due>=now&&c.due<=day(7)),pct=all.length?Math.round(dn.length/all.length*100):0;
 const hb=(r,emp)=>{const mx=Math.max(1,...r.map(x=>x[1]));return r.length?r.map(([n,v])=>`<div class="hb" title="${v} kartu"><span>${n}</span><span class="trk"><i style="width:${v/mx*82}%"></i><b>${v}</b></span></div>`).join(""):`<p class="mut">${emp}</p>`};
 const mon=day(-((new Date().getDay()+6)%7)),wk=[...Array(8)].map((_,j)=>{const a=day((j-7)*7,dt(mon)),b=day(7,dt(a));return[a,dn.filter(c=>{const d=ymd(new Date(c.doneAt));return d>=a&&d<b}).length]}),mw=Math.max(1,...wk.map(x=>x[1]));
 const per=Object.keys(T.mem).map(id=>[av(id)+h(T.mem[id].name),op.filter(c=>c.who?.[id]).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),nob=op.filter(c=>!Object.keys(c.who||{}).some(x=>T.mem[x])).length;if(nob)per.push(["Belum ada",nob]);
 const subs=[...new Set(kids(bd()))].filter(k=>kids(k).length),at=[...late,...soon].sort((a,b)=>a.due<b.due?-1:1).slice(0,8);
 const sc=$(".pg",m)?.scrollTop||0;setH(m,`<div class="pg"><div class="dash"><section class="hero"><div><div class="big">${pct}%</div><p>${dn.length} dari ${all.length} kartu selesai, termasuk isi papan di dalamnya</p><div class="bar"><i style="width:${pct}%"></i></div></div>${late.length?`<button class="k" data-a="telat" title="Tampilkan kartunya di papan"><b>${late.length}</b><u>lewat tenggat</u></button>`:`<div class="k"><b>0</b>lewat tenggat</div>`}<div class="k"><b>${soon.length}</b>jatuh tempo 7 hari ini</div><div class="k"><b>${op.length}</b>belum selesai</div>${hitungMundur()}</section>
 <section><h2>Perlu perhatian</h2>${at.map(c=>`<button class="att" data-a="open" data-id="${c.k}"><span>${h(c.t)}</span><span class="ft">${due(c)}</span></button>`).join("")||`<p class="mut">Tidak ada yang lewat tenggat atau jatuh tempo minggu ini.</p>`}</section>
 <section><h2>Kemajuan papan di dalamnya</h2>${subs.map(k=>{const s=[...below(k)],a=s.filter(x=>T.cards[x].doneAt).length;return`<button class="att" data-a="masuk" data-id="${k}"><span>${h(T.cards[k].t)}<span class="bar" style="display:block;margin-top:6px"><i style="width:${a/s.length*100}%"></i></span></span><b>${a}/${s.length}</b></button>`}).join("")||`<p class="mut">Belum ada kartu yang punya isi. Tekan “Buka papan” pada sebuah kartu untuk mengisinya.</p>`}</section>
 <section><h2>Tugas yang belum selesai per orang</h2>${hb(per,"Belum ada tugas yang terbuka.")}</section>
 <section><h2>Kartu di papan ini per kolom</h2>${hb((X.cols[bd()]||[]).map(c=>[h(c.name),X.in[c.id].filter(p=>cocok(p.k)).length]),"Papan ini belum punya kolom.")}</section>
 <section style="grid-column:1/-1"><h2>Kartu selesai per minggu, 8 minggu terakhir</h2><div class="wk">${wk.map(([a,v])=>`<div title="Mulai ${tgl(a)}: ${v} kartu selesai">${v||""}<i style="height:${v/mw*82}%"></i></div>`).join("")}</div><div class="wkl">${wk.map(([a])=>`<span>${tgl(a)}</span>`).join("")}</div></section></div></div>`);if(sc)$(".pg",m).scrollTop=sc}

/* ---------- dialog ---------- */
function buka(s,html){dc=null;dlg.className=s;dlg.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
const kepala=t=>`<div class="dh"><h2>${t}</h2><button class="ic" data-a="tutup" aria-label="Tutup">${i("x")}</button></div>`;
const tutup=()=>{if(document.activeElement&&dlg.contains(document.activeElement))document.activeElement.blur();dc=null;dlg.close()};
dlg.addEventListener("close",()=>{dc=null;dlg.innerHTML=""});dlg.addEventListener("mousedown",e=>{if(e.target===dlg)tutup()});
function kartu(k,pid){if(!T.cards[k])return;const at=pid||adaDiPapan(k,bd())?.id||X.of[k]?.[0]?.id;buka("",`<div id="k-cov"></div><div class="db"><div class="jd"><span id="k-tk"></span><textarea class="ttl" id="k-t" rows="1" maxlength="300" aria-label="Judul kartu"></textarea></div><div id="k-umur"></div><div id="k-isi"></div><div id="k-sub"></div><div class="tri"><div id="k-col"></div><div><label class="l" for="k-st">Mulai</label><input class="fld" type="date" id="k-st"></div><div><label class="l" for="k-due">Tenggat</label><input class="fld" type="date" id="k-due"></div></div><div id="k-who"></div><div id="k-lab"></div><div><div class="row" style="justify-content:space-between;margin-bottom:6px"><b class="sm">Catatan</b><button class="btn" data-a="catat" id="k-db">Ubah</button></div><div id="k-dv" class="md" data-a="catatv"></div><div id="k-de" hidden><div class="alat" role="toolbar" aria-label="Format tulisan">${ALAT.map(([k,n,t,s])=>`<button type="button" data-a="fmt" data-v="${k}" aria-label="${n}" title="${n}${s?` (${s})`:""}">${t}</button>`).join("")}</div><textarea class="fld" id="k-d" rows="6" maxlength="6000" aria-label="Catatan" placeholder="Tulis rincian, tautan, atau hasil yang diharapkan"></textarea><p class="mut sm" style="margin-top:6px">Bisa juga diketik langsung: **tebal**, *miring*, ~~coret~~, # judul, - daftar, 1. nomor, > kutipan.</p></div></div><div id="k-chk"></div><div id="k-lnk"></div><div id="k-pl"></div><div class="row" id="k-ak"></div><div id="k-com"></div></div>`);dc={k,pid:at};$("#k-t").focus({preventScroll:true});$("#k-t").blur();kartuIsi();gembok()}
function kartuIsi(force){
 const{k}=dc,c=T.cards[k];if(!c){tutup();toast("Kartu ini sudah dihapus");return}
 if(!T.place[dc.pid])dc.pid=X.of[k]?.[0]?.id;const p=T.place[dc.pid];if(!p||!X.of[k])return c.arc||tidur(c)>Date.now()?tutup():0;
 for(const[s,v]of[["#k-t",c.t],["#k-d",c.d||""],["#k-due",c.due||""],["#k-st",c.start||""]]){const e=$(s);if(document.activeElement!==e&&e.value!==v)e.value=v}
 setH($("#k-tk"),centang(k,c));
 setH($("#k-umur"),`<div class="umr"><span class="mut sm">Terakhir ada kegiatan ${lama(hariDiam(k))}</span>${modeTua()=="mati"||c.doneAt?"":`<button class="chip" data-a="abadi" aria-pressed="${!!c.lab?.abadi}" title="Kartu ini tidak akan tampak menua">Jangan menua</button>`}</div>`);
 setH($("#k-dv"),c.d?tulis(c.d):'<p class="mut">Belum ada catatan. Tekan untuk menulis.</p>');
 const cv=cover(k,c),b=T.cols[p.col].b,[a,n]=prog(k),cm=Object.entries(T.com[k]||{}).sort((x,y)=>x[1].at-y[1].at);
 setH($("#k-cov"),`<div class="dcv${cv?"":" none"}">${cv}<button class="btn ub" data-a="cov">${i("img")}${cv?"Ganti sampul":"Pasang sampul"}</button><button class="x" data-a="tutup" aria-label="Tutup">${i("x")}</button></div>`);
 setH($("#k-isi"),`<div class="isi"><div><b>${n?`${a} dari ${n} subtugas selesai`:"Kartu ini juga sebuah papan"}</b>${n?`<div class="bar"><i style="width:${a/n*100}%"></i></div>`:`<p class="sm">Isi papannya dengan kartu lain sebagai subtugas.</p>`}</div><button class="btn" data-a="masuk" data-id="${k}">${i("papan")}Buka papan</button></div>`);
 setH($("#k-sub"),`<label class="l" for="k-sa">Subtugas</label>${[...new Set(kids(k))].map(x=>`<div class="ck${T.cards[x].doneAt?" y":""}"><input type="checkbox" id="s-${x}" data-sub="${x}"${T.cards[x].doneAt?" checked":""} aria-label="Selesai: ${h(T.cards[x].t)}"><button class="nm" data-a="open" data-id="${x}"><span>${h(T.cards[x].t)}</span></button><span class="ft">${due(T.cards[x])}</span><button class="x" data-a="lepas" data-id="${adaDiPapan(x,k).id}" aria-label="Lepas subtugas" title="Lepas subtugas">${i("x")}</button></div>`).join("")}<form class="row" data-f="sub" style="flex-wrap:nowrap;margin-top:4px"><input class="fld" id="k-sa" maxlength="300" placeholder="Subtugas baru, lalu Enter" autocomplete="off"><button class="btn">Tambah</button></form><button class="btn" data-a="anak" style="margin-top:8px">${i("taut")}Tautkan kartu yang sudah ada</button>`,force);
 setH($("#k-col"),`<label class="l" for="k-mv">Kolom di ${h(nama(b))}</label><select class="fld" id="k-mv">${X.cols[b].map(x=>`<option value="${x.id}"${x.id==p.col?" selected":""}>${h(x.name)}</option>`).join("")}</select>`,1);
 setH($("#k-who"),`<span class="l" style="display:block;font-weight:650;font-size:14px;margin-bottom:6px">Penanggung jawab</span><div class="chips">${Object.keys(T.mem).map(x=>`<button class="chip" data-a="who" data-id="${x}" aria-pressed="${!!c.who?.[x]}">${av(x)}${h(T.mem[x].name)}</button>`).join("")||'<span class="mut">Belum ada anggota.</span>'}</div>`);
 const lk=labKartu(c,b),lm=labs(b);setH($("#k-lab"),`<b class="sm">Label</b><div class="chips" style="margin-top:6px">${[...lm,...lk.filter(l=>l.b!=b)].map(l=>`<button class="chip lbc" data-a="lab" data-id="${l.id}" aria-pressed="${lk.some(x=>x.id==l.id)}"${l.b!=b?` title="Label dari papan ${h(nama(l.b))}"`:""} style="background:${WARNA[l.c][2]};color:${WARNA[l.c][3]}">${h(l.n)}</button>`).join("")}<button class="chip lbc" data-a="labatur">${i("plus")}Ubah atau tambah label</button></div>`);
 setH($("#k-chk"),`${ceklis(c).map(l=>{const z=l.it.length,dn=l.it.filter(x=>x.ok).length;return`<section class="cl"><div class="row" style="flex-wrap:nowrap"><input class="clt" id="ct-${h(l.id)}" data-ct="${h(l.id)}" maxlength="100" aria-label="Judul checklist" title="Tekan untuk mengubah judul" value="${h(l.t)}"><span class="mut sm">${dn}/${z}</span><button class="x" data-a="clx" data-id="${h(l.id)}" aria-label="Hapus checklist ${h(l.t)}" title="Hapus checklist">${i("x")}</button></div><div class="bar"><i style="width:${z?dn/z*100:0}%"></i></div>${l.it.map(x=>`<div class="ck${x.ok?" y":""}"><input type="checkbox" id="c-${h(x.k)}" data-ck="${h(x.k)}"${x.ok?" checked":""} aria-label="${h(x.t)}"><button class="nm" data-a="cke" data-id="${h(x.k)}" title="Tekan untuk mengubah">${h(x.t)}</button><button class="x" data-a="ckx" data-id="${h(x.k)}" aria-label="Hapus butir ${h(x.t)}">${i("x")}</button></div>`).join("")}<form class="row" data-f="ck" data-l="${h(l.id)}" style="margin-top:6px;flex-wrap:nowrap"><input class="fld" id="ci-${h(l.id)}" maxlength="300" placeholder="Tambah butir, lalu Enter" aria-label="Butir baru untuk ${h(l.t)}" autocomplete="off"><button class="btn">Tambah</button></form></section>`}).join("")}<button class="btn" data-a="clbaru">${i("list")}Tambah checklist</button>`,force);
 const ln=Object.entries(c.lnk||{});setH($("#k-lnk"),`<label class="l" for="k-la">Lampiran tautan</label>${ln.map(([id,x])=>`<div class="pl"><a href="${/^https?:\/\//i.test(x.u)?h(x.u):"#"}" target="_blank" rel="noopener noreferrer">${h(x.u)}</a><button class="x" data-a="lnx" data-id="${id}" aria-label="Hapus tautan">${i("x")}</button></div>`).join("")}<form class="row" data-f="ln" style="flex-wrap:nowrap"><input class="fld" id="k-la" maxlength="1000" inputmode="url" placeholder="Tempel tautan Google Drive, dokumen, atau situs" autocomplete="off"><button class="btn">Lampirkan</button></form>`,force);
 setH($("#k-pl"),`<b class="sm">Induk dan papan</b><p class="mut sm">Kartu ini tampil di sini. Kartunya satu, jadi isi dan statusnya selalu ikut berubah di semua tempat.</p>${X.of[k].map(o=>`<div class="pl"><button data-a="${o.b=="root"?"pergi":"open"}" data-id="${o.b}">${h(nama(o.b))}<small>${o.b=="root"?"Papan utama":"Kartu induk"}, kolom ${h(T.cols[o.col].name)}</small></button>${o.b=="root"?"":`<button class="sub" data-a="pergi" data-id="${o.b}">${i("papan")}Buka</button>`}${X.of[k].length>1?`<button class="x" data-a="lepas" data-id="${o.id}" aria-label="Lepas dari ${h(nama(o.b))}" title="Lepas dari sini">${i("x")}</button>`:""}</div>`).join("")}<button class="btn" data-a="tempel" style="margin-top:6px">${i("taut")}Tambah induk atau papan</button>`);
 const vt=Object.keys(c.vote||{}).filter(x=>T.mem[x]);setH($("#k-ak"),`<button class="btn" data-a="vote" aria-pressed="${!!c.vote?.[me?.id]}">${i("cek")}${c.vote?.[me?.id]?"Anda mendukung":"Dukung"}${vt.length?` (${vt.length})`:""}</button><button class="btn" data-a="tunda">${i("tidur")}Tunda</button><button class="btn" data-a="salinK">Gandakan</button><button class="btn" data-a="arsip">Arsipkan</button>${X.of[k].length>1||P.own?`<button class="btn d" data-a="hapus">${X.of[k].length>1?"Lepas dari papan ini":"Hapus kartu"}</button>`:""}`);
 cm.push(...Object.entries(T.act[k]||{}).map(([z,x])=>[z,{...x,a:1}]));cm.sort((x,y)=>x[1].at-y[1].at);
 setH($("#k-com"),`<label class="l" for="k-cm">Komentar dan aktivitas</label><form class="row" data-f="cm" style="flex-wrap:nowrap"><input class="fld" id="k-cm" maxlength="2000" placeholder="Tulis komentar" autocomplete="off"><button class="btn">Kirim</button></form>${cm.map(([,x])=>x.a?`<p class="mut sm" style="margin-top:10px">${h(T.mem[x.m]?.name||"Anggota lama")} ${h(x.t)}, ${new Date(+x.at).toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</p>`:`<div class="cm">${av(x.m)||'<span class="av" style="background:#e4e8ea">?</span>'}<div><b>${h(T.mem[x.m]?.name||"Anggota lama")}</b> <span class="mut sm">${new Date(+x.at).toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</span><div class="md">${tulis(x.t)}</div></div></div>`).reverse().join("")}`,force);
}
function sampul(){const{k,pid}=dc,c=T.cards[k],[m,w]=(c.cov||"bukit-5").split("-");buka("s",`${kepala("Sampul kartu")}<div class="db"><div><b class="sm">Motif</b><div class="mot" style="margin-top:6px">${Object.keys(MOTIF).map(x=>`<button data-a="cv" data-v="${x}-${+w}" aria-pressed="${c.cov&&x==m}" aria-label="${MOTIF[x][0]}" title="${MOTIF[x][0]}">${coverSVG(x+"-"+w)}</button>`).join("")}</div></div><div><b class="sm">Warna</b><div class="sw" style="margin-top:6px">${WARNA.map((x,j)=>`<button data-a="cv" data-v="${h(MOTIF[m]?m:"bukit")}-${j}" aria-pressed="${c.cov&&j==w}" aria-label="${x[0]}" style="background:${x[1]}"></button>`).join("")}</div></div><div class="row"><button class="btn" data-a="foto">${i("img")}Pakai foto sendiri</button>${c.cov||T.img[k]?'<button class="btn d" data-a="cvx">Tanpa sampul</button>':""}<input type="file" id="foto" accept="image/*" hidden></div><button class="btn p" data-a="balik">Selesai</button></div>`);dlg._k=[k,pid]}
function pilih(anak){const{k,pid}=dc,no=anak?atas(k):below(k);buka("s",`${kepala(anak?"Tautkan sebagai subtugas":"Tambah induk atau papan")}<div class="db"><p class="mut sm">${anak?"Kartu yang dipilih akan tampil juga di dalam papan kartu ini.":"Kartu ini akan tampil juga di papan yang dipilih, sebagai subtugasnya."}</p><input class="fld" id="pc" type="search" placeholder="Cari kartu" aria-label="Cari kartu"><div class="pil" id="pil"></div><button class="btn" data-a="balik">Batal</button></div>`);dlg._k=[k,pid,anak];
 const L=[...(anak?[]:["root"]),...Object.keys(T.cards)].filter(b=>b!=k&&!no.has(b)&&!(anak?adaDiPapan(b,k):adaDiPapan(k,b))&&(b=="root"||X.of[b])).sort((a,b)=>(b=="root")-(a=="root")||nama(a).localeCompare(nama(b)));
 const f=()=>{const s=$("#pc").value.toLowerCase(),r=L.filter(b=>nama(b).toLowerCase().includes(s)).slice(0,60);$("#pil").innerHTML=r.map(b=>`<div class="pl"><button data-a="tempelke" data-id="${b}">${h(nama(b))}<small>${b=="root"?"Papan utama":h(jalur(b).slice(0,-1).map(nama).join(" › "))}</small></button></div>`).join("")||'<p class="mut" style="padding:14px 0">Tidak ada kartu yang cocok.</p>'};$("#pc").oninput=f;f()}
function atur(){const b=bd(),bg=bgOf();buka("s",`${kepala("Pengaturan papan")}<div class="db"><div><label class="l" for="b-n">Nama papan</label><input class="fld" id="b-n" maxlength="300" value="${h(nama(b))}"></div><div><b class="sm">Latar</b><div class="sc" style="margin-top:6px">${Object.keys(SCENES).map(x=>`<button data-a="bg" data-v="${x}" aria-pressed="${x==bg}"><i style='background-image:${sceneURL(x)}'></i>${SCENES[x].n}</button>`).join("")}</div></div><div><b class="sm">Label di papan ini</b><div class="lbs" style="margin:8px 0 10px">${labs().map(l=>`<span class="lb" style="background:${WARNA[l.c][2]};color:${WARNA[l.c][3]}">${h(l.n)}</span>`).join("")||"Belum ada label"}</div><button class="btn" data-a="labatur">Ubah atau tambah label</button></div><div><b class="sm">Kartu yang lama didiamkan</b><p class="mut sm">Kartu tampak makin tua setelah 1, 2, dan 4 minggu tanpa kegiatan.</p><div class="chips" style="margin-top:6px">${MODE.map(([k,n])=>`<button class="chip" data-a="mtua" data-v="${k}" aria-pressed="${modeTua()==k}">${n}</button>`).join("")}</div></div><div class="row"><button class="btn" data-a="tundaan">Kartu yang ditunda</button><button class="btn" data-a="arsipan">Lihat arsip</button>${P.uid&&P.own?'<button class="btn" data-a="cadList">Cadangan harian</button>':""}<button class="btn" data-a="cadang">Unduh cadangan</button><button class="btn p" data-a="tutup">Selesai</button></div>${P.uid?`<p class="mut sm">Masuk sebagai ${h(Akun.u?.email||"")}. <button data-a="keluar" style="text-decoration:underline;min-height:32px">Keluar</button></p>`:""}</div>`)}
// Pilihan waktu sama dengan Card Snooze di Trello, ditambah tanggal dan jam bebas.
function pilihTunda(){const{k,pid}=dc,n=new Date,g=(d,j)=>+new Date(n.getFullYear(),n.getMonth(),n.getDate()+d,j),W=[["1 jam",+n+36e5],["2 jam",+n+72e5],["4 jam",+n+144e5],["Besok pagi",g(1,8)],["Besok malam",g(1,18)],["2 hari",g(2,8)],["4 hari",g(4,8)],["1 minggu",g(7,8)],["2 minggu",g(14,8)],["1 bulan",g(30,8)]];
 buka("s",`${kepala("Tunda kartu")}<div class="db"><p class="mut sm"><b>${h(T.cards[k].t)}</b> disembunyikan dari semua papan, lalu kembali sendiri ke kolomnya.</p><div class="tnd">${W.map(([t,x])=>`<button class="btn" data-a="tundake" data-v="${x}"><b>${t}</b><small>${h(jamT(x))}</small></button>`).join("")}</div><form data-f="tunda"><label class="l" for="t-w">Atau pilih sendiri</label><div class="row" style="flex-wrap:nowrap"><input class="fld" type="datetime-local" id="t-w" required min="${day()}T00:00"><button class="btn p">Tunda</button></div></form><button class="btn" data-a="balik">Batal</button></div>`);dlg._k=[k,pid]}
function tunda(x){const[k]=dlg._k,c=T.cards[k];if(!(x>Date.now()))return toast("Pilih waktu yang belum lewat");const u={},b={[`cards/${k}/lab/tidur_${x.toString(36)}`]:null};for(const y of tanda(c,"tidur"))u[`cards/${k}/lab/${y}`]=null;u[`cards/${k}/lab/tidur_${x.toString(36)}`]=true;catat(u,k,"menunda kartu sampai "+jamT(x));tutup();upd(u);toast("Ditunda sampai "+jamT(x),()=>upd(b))}
function daftarTunda(){const l=Object.keys(T.cards).filter(k=>!T.cards[k].arc&&tidur(T.cards[k])>Date.now()).sort((a,b)=>tidur(T.cards[a])-tidur(T.cards[b]));buka("s",`${kepala("Kartu yang ditunda")}<div class="db"><div>${l.map(k=>`<div class="pl"><span style="flex:1"><b>${h(T.cards[k].t)}</b><small>Kembali ${h(jamT(tidur(T.cards[k])))}</small></span>${P.edit?`<button class="sub" data-a="bangun" data-id="${k}">Kembalikan sekarang</button>`:""}</div>`).join("")||'<p class="mut">Tidak ada kartu yang ditunda.</p>'}</div></div>`)}
function aturLabel(buka1){const{b,k,w}=dlg._l,L=labs(b);buka("s",`${kepala("Label papan")}<div class="db"><p class="mut sm">Hanya untuk papan <b>${h(nama(b))}</b>. Papan lain punya label sendiri.</p><div>${L.map(l=>`<div class="lr"><button class="lw" data-a="lwb" data-id="${l.id}" aria-expanded="${w==l.id}" aria-label="Ganti warna ${h(l.n)}" title="Ganti warna" style="background:${WARNA[l.c][1]}"></button><input class="fld" id="n-${l.id}" data-lb="${l.id}" maxlength="23" aria-label="Nama label" value="${h(l.n)}" style="background:${WARNA[l.c][2]};color:${WARNA[l.c][3]};font-weight:700"><button class="x" data-a="lbx" data-id="${l.id}" aria-label="Hapus label ${h(l.n)}">${i("x")}</button></div>${w==l.id?`<div class="sw" style="margin:4px 0 12px">${WARNA.map((x,j)=>`<button data-a="lbw" data-id="${l.id}" data-v="${j}" aria-pressed="${j==l.c}" aria-label="${x[0]}" style="background:${x[1]}"></button>`).join("")}</div>`:""}`).join("")||'<p class="mut">Papan ini belum punya label.</p>'}</div><form data-f="lb"><label class="l" for="lb-b">Label baru</label><div class="row" style="flex-wrap:nowrap"><input class="fld" id="lb-b" maxlength="23" placeholder="Nama label" autocomplete="off"><button class="btn p">Tambah</button></div></form><button class="btn" data-a="labbalik">${k?"Kembali ke kartu":"Selesai"}</button></div>`);if(buka1)$("#lb-b").focus()}
function aturKolom(id){const c=T.cols[id],cs=X.cols[c.b],n=cs.findIndex(x=>x.id==id);buka("s",`${kepala("Atur kolom")}<div class="db" data-col="${id}"><div><label class="l" for="c-n">Nama kolom</label><input class="fld" id="c-n" maxlength="60" value="${h(c.name)}"></div><div><b class="sm">Warna</b><div class="sw" style="margin-top:6px">${WARNA.map((w,j)=>`<button data-a="cw" data-v="${j}" aria-pressed="${j==c.c}" aria-label="${w[0]}" style="background:${w[1]}"></button>`).join("")}</div></div><div><label class="l" for="c-w">Batas jumlah kartu (WIP)</label><input class="fld" id="c-w" type="number" min="0" max="99" inputmode="numeric" placeholder="Tanpa batas" value="${+c.wip||""}"></div><label class="ck"><input type="checkbox" id="c-d"${c.done?" checked":""}><span>Kartu di kolom ini dihitung selesai</span></label><div class="row"><button class="btn" data-a="cg" data-n="-1"${n?"":" disabled"}>${i("kr")}Geser kiri</button><button class="btn" data-a="cg" data-n="1"${n<cs.length-1?"":" disabled"}>Geser kanan${i("kn")}</button></div><div class="row"><button class="btn" data-a="arsipKol">Arsipkan semua kartu</button>${P.own?`<button class="btn d" data-a="cx">Hapus kolom</button>`:`<span class="mut sm">Menghapus kolom hanya bisa oleh pemilik.</span>`}<button class="btn p" data-a="tutup">Selesai</button></div></div>`)}
function saring(){buka("s",`${kepala("Saring kartu")}<div class="db"><div><b class="sm">Tenggat</b><div class="chips" style="margin-top:6px">${Object.keys(TGT).map(x=>`<button class="chip" data-a="fd" data-id="${x}" aria-pressed="${!!F.due[x]}">${TGT[x][0]} (${[...below(bd())].filter(k=>kena(T.cards[k],x)).length})</button>`).join("")}</div></div><div><b class="sm">Orang</b><div class="chips" style="margin-top:6px">${Object.keys(T.mem).map(x=>`<button class="chip" data-a="fw" data-id="${x}" aria-pressed="${!!F.who[x]}">${av(x)}${h(T.mem[x].name)}</button>`).join("")}</div></div><div><b class="sm">Label</b><div class="chips" style="margin-top:6px">${labs().map(l=>`<button class="chip lbc" data-a="fl" data-id="${h(kc(l.n))}" aria-pressed="${!!F.lab[kc(l.n)]}" style="background:${WARNA[l.c][2]};color:${WARNA[l.c][3]}">${h(l.n)}</button>`).join("")||"Belum ada label"}</div></div><div class="row"><button class="btn" data-a="fx">Hapus saringan</button><button class="btn p" data-a="tutup">Selesai</button></div></div>`)}
const link=()=>location.href.split("#")[0]+"#"+code;
function bagi(){if(store.lokal)return buka("s",`${kepala("Ajak orang lain")}<div class="db"><p>Ini mode coba, jadi datanya hanya ada di perangkat ini. Buat papan baru dari beranda untuk mendapat tautan yang bisa dibagikan.</p><button class="btn p" data-a="home">Ke beranda</button></div>`);
 if(P.uid)return aksesDlg();
 buka("s",`${kepala("Ajak orang lain")}<div class="db"><p>Siapa pun yang punya tautan ini bisa melihat dan mengubah <b>${h(T.meta.name)}</b> beserta semua papan di dalamnya, tanpa login. Bagikan hanya ke orang yang Anda percaya.</p>${tautan()}</div>`)}
function tautan(){const Q=window.qrcode&&(()=>{const z=qrcode(0,"M");z.addData(link());z.make();const n=z.getModuleCount();let p="";for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(z.isDark(r,c))p+=`M${c} ${r}h1v1h-1z`;return`<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Kode QR tautan papan"><path d="${p}"/></svg>`})();
 return`<input class="fld" id="lnk" readonly value="${h(link())}" aria-label="Tautan papan"><button class="btn p" data-a="salin">Salin tautan</button>${Q?`<div class="qr">${Q}</div>`:""}`}
const PERAN={e:"Editor",v:"Hanya lihat"},pilihP=(a,v="e")=>`<select class="fld" ${a} style="width:auto" aria-label="Peran">${Object.entries(PERAN).map(([k,n])=>`<option value="${k}"${k==v?" selected":""}>${n}</option>`).join("")}</select>`;
function aksesDlg(){buka("s",`${kepala("Orang di papan ini")}<div class="db"><div id="ak"></div>${P.own?`<form data-f="undang"><label class="l" for="u-e">Undang lewat email Google</label><div class="row"><input class="fld" id="u-e" type="email" required maxlength="120" placeholder="nama@gmail.com" autocomplete="off" style="flex:1 1 180px;width:auto">${pilihP('id="u-r"')}<button class="btn p">Undang</button></div><p class="mut sm" style="margin-top:6px">Undangan tidak dikirim lewat email. Setelah mengundang, kirim sendiri tautan di bawah.</p></form>`:""}<div><b class="sm">Tautan papan</b><p class="mut sm">Orang yang belum diundang bisa membuka tautan ini, tetapi harus meminta izin pemilik dulu.</p></div>${tautan()}</div>`);dlg._ak=1;aksesIsi()}
function aksesIsi(){const e=$("#ak");if(!e)return;const O=Object.entries;if(!P.own)return setH(e,`<p>Peran Anda: <b>${P.edit?"Editor":"Hanya lihat"}</b>. ${P.edit?"Anda bisa mengubah dan mengarsipkan kartu.":"Anda bisa melihat papan, tetapi tidak mengubahnya."} Anggota diatur oleh pemilik papan.</p>`);
 const mt=O(AK.minta||{}).filter(([u])=>!AK.orang?.[u]),or=O(AK.orang||{}),un=O(AK.undang||{}),nm=x=>`<span style="flex:1"><b>${h(x.n)}</b><small>${h(x.em)}</small></span>`;
 setH(e,`${mt.length?`<b class="sm">Meminta izin</b><p class="mut sm">Setujui hanya bila Anda memang mengenal dan menunggu orang ini.</p>${mt.map(([u,x])=>`<div class="pl org">${nm(x)}<span class="row"><button class="sub" data-a="izinkan" data-id="${h(u)}" data-v="e">Jadikan editor</button><button class="sub" data-a="izinkan" data-id="${h(u)}" data-v="v">Hanya lihat</button><button class="sub" data-a="izinkan" data-id="${h(u)}" data-v="">Tolak</button></span></div>`).join("")}<br>`:""}<b class="sm">Anggota</b><div class="pl org">${nm(AK.pemilik||{n:"",em:""})}<b class="sm">Pemilik</b></div>${or.map(([u,x])=>`<div class="pl org">${nm(x)}${pilihP(`data-pr="${h(u)}"`,x.r)}<button class="x" data-a="keluarkan" data-id="${h(u)}" aria-label="Keluarkan ${h(x.n)}" title="Keluarkan">${i("x")}</button></div>`).join("")}${un.map(([k,v])=>`<div class="pl org"><span style="flex:1"><b>${h(k.replace(/,/g,"."))}</b><small>Diundang sebagai ${h(PERAN[v]||"")}, belum masuk</small></span><button class="x" data-a="batalUndang" data-id="${h(k)}" aria-label="Batalkan undangan" title="Batalkan undangan">${i("x")}</button></div>`).join("")}`)}

/* ---------- cadangan harian ---------- */
const KOL=["cols","cards","place","labs","com","act","boards"];
async function sidik(d){const b=await crypto.subtle.digest("SHA-1",new TextEncoder().encode(d));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,0)).join("").slice(0,24)}
async function simpanCad(st,key,t){const{on,img,...o}=t,foto={};for(const k in img||{}){const x=await sidik(img[k]);if(!await st.cad.ada(x))await st.cad.simpanFoto(x,img[k]);foto[k]=x}await st.cad.tulis(key,Object.keys(o.cards||{}).length,JSON.stringify({...o,foto}))}
// Dijalankan saat papan dibuka: keadaan pertama tiap hari disimpan sebelum ada perubahan hari itu. Yang disimpan 30 hari papan dibuka.
async function harian(st,t){try{const k=st.cad.hari();if(!await st.cad.info(k))await simpanCad(st,k,t);
  if(P.own){const a=Object.entries(await st.cad.info()||{}).sort((x,y)=>y[1].at-x[1].at),b=[...a.filter(x=>x[0][0]=="h").slice(30),...a.filter(x=>x[0][0]!="h").slice(10)].map(x=>x[0]);if(b.length)await st.cad.hapus(b)}}catch(e){console.warn("cadangan",e)}}
const waktu=x=>new Date(x).toLocaleString("id-ID",{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
async function cadList(){buka("s",`${kepala("Cadangan harian")}<div class="db"><p class="mut sm">Disimpan otomatis saat papan pertama kali dibuka setiap hari, sebelum ada perubahan. Pemulihan mengembalikan seluruh isi papan utama ini beserta papan di dalamnya. Keadaan sekarang disimpan dulu, jadi pemulihan bisa dibatalkan dari daftar ini.</p><div id="cd"><p>Memuat…</p></div><button class="btn" data-a="cadKini">Cadangkan sekarang</button></div>`);
 try{const l=Object.entries(await store.cad.info()||{}).sort((a,b)=>b[1].at-a[1].at);setH($("#cd"),l.map(([k,x])=>`<div class="pl"><span style="flex:1"><b>${waktu(x.at)}</b><small>${+x.n} kartu${k[0]=="p"?", sebelum pemulihan":k[0]=="m"?", dibuat manual":""}</small></span><button class="sub" data-a="cadPulih" data-id="${h(k)}">Pulihkan</button></div>`).join("")||"<p>Belum ada cadangan.</p>")}catch(e){console.warn(e);setH($("#cd"),"<p>Daftar cadangan tidak bisa dimuat.</p>")}}
async function pulihkanCad(k){const st=store,B=JSON.parse(await st.cad.isi(k)),raw=mentah,u={};await simpanCad(st,"p"+Date.now(),raw);
 for(const c of KOL){for(const id in raw[c]||{})if(B[c]?.[id]===undefined)u[c+"/"+id]=null;for(const id in B[c]||{})u[c+"/"+id]=B[c][id]}
 for(const id in B.mem||{})if(!raw.mem?.[id])u["mem/"+id]=B.mem[id];u.meta=B.meta;
 if(B.foto)for(const id in raw.img||{})if(!B.foto[id])u["img/"+id]=null;await st.update(u);
 for(const id in B.foto||{}){const d=await st.cad.foto(B.foto[id]);if(d&&d!==raw.img?.[id])await st.update({["img/"+id]:d})}}
function toast(t,fn){const e=tst;e.innerHTML=`<span></span>${fn?'<button data-a="undo">Batalkan</button>':""}`;e.firstChild.textContent=t;undoFn=fn;(dlg.open?dlg:document.body).append(e);e.classList.add("v");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("v"),fn?8000:3200)}
dlg.addEventListener("close",()=>document.body.append(tst));
function pesta(x,y){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;for(let j=0;j<22;j++){const e=el(`<i class="cf" style="left:${x}px;top:${y}px;background:${WARNA[j%8][1]}"></i>`);document.body.append(e);const a=Math.random()*6.3,r=60+Math.random()*110;e.animate([{transform:"none"},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-50}px) rotate(${r*3}deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r*1.1}px,${Math.sin(a)*r+90}px) rotate(${r*5}deg)`,opacity:0}],{duration:950,easing:"ease-out"}).onfinish=()=>e.remove()}}

/* ---------- aksi ---------- */
const setC=(f,v)=>upd({[`cards/${dc.k}/${f}`]:v});
function keHash(p){location.hash=[code,...p.slice(1)].join(".")}
function tambahForm(A){A.innerHTML=`<form data-f="add"><textarea class="fld" rows="2" maxlength="300" id="add-${A.parentElement.dataset.k}" placeholder="Judul kartu, lalu Enter" aria-label="Judul kartu baru"></textarea><div class="row"><button class="btn p">Tambah</button><button type="button" class="btn t" data-a="addx">Batal</button></div></form>`;$("textarea",A).focus();$(".list",A.parentElement).scrollTop=1e6}
const A={
 view(e){view=e.dataset.v;LS.set("papan.view",view);render()},home(){tutup();location.hash=""},naik(e){keHash(path.slice(0,+e.dataset.n+1))},
 masuk(e){const k=e.dataset.id;if(!T.cards[k])return;const p=adaDiPapan(k,bd())?[...path,k]:jalur(k);if(!X.cols[k]&&P.edit){const u={};colBaru(u,k);upd(u)}view="papan";if(dlg.open)tutup();keHash(p)},
 pergi(e){const p=jalur(e.dataset.id);tutup();view="papan";keHash(p);render()},
 open(e){kartu(e.dataset.id)},tutup,cari(){const x=$("header");x.classList.toggle("nc");if(!x.classList.contains("nc"))$("#cari").focus();else{q=$("#cari").value="";render()}},
 filter:saring,share:bagi,board:atur,col(e){aturKolom(e.dataset.id)},add(e){tambahForm(e.parentElement)},addx(e){const a=e.closest(".add");a.innerHTML="";render()},
 newcol(){const id=uid(),cs=X.cols[bd()]||[];upd({["cols/"+id]:{b:bd(),name:"Kolom baru",c:cs.length%8,pos:lastPos(cs)}});aturKolom(id);$("#c-n").select()},
 bln(e){const n=+e.dataset.n,[y,m]=bulan.split("-").map(Number);bulan=n?ymd(new Date(y,m-1+n,1)).slice(0,7):day().slice(0,7);render()},
 dayadd(e){const d=e.dataset.d;buka("s",`${kepala("Kartu baru")}<form class="db" data-f="day"><div><label class="l" for="d-t">Judul</label><input class="fld" id="d-t" maxlength="300" required autocomplete="off"></div><div><label class="l" for="d-d">Tenggat</label><input class="fld" type="date" id="d-d" value="${d}" required></div><button class="btn p">Tambah ke ${h(nama(bd()))}</button></form>`);$("#d-t").focus()},
 who(e){const x=e.dataset.id;setC("who/"+x,T.cards[dc.k].who?.[x]?null:true)},lab(e){const x=e.dataset.id,on=samaLab(T.cards[dc.k],lurai(x).n);upd(Object.fromEntries((on.length?on:[x]).map(id=>[`cards/${dc.k}/lab/${id}`,on.length?null:true])))},
 catat(){const e=$("#k-de"),t=$("#k-d");e.hidden=!e.hidden;$("#k-dv").hidden=!e.hidden;$("#k-db").textContent=e.hidden?"Ubah":"Selesai";if(e.hidden){clearTimeout(tm);simpan(t)}else{t.focus();t.setSelectionRange(t.value.length,t.value.length)}},
 catatv(){if(P.edit&&!String(getSelection()))A.catat()},fmt(e){format($("#k-d"),e.dataset.v)},
 tick(e){const k=e.dataset.id,c=T.cards[k];if(!c||!P.edit||e._t)return;if(c.doneAt)return selesai(k,false);
  const r=e.getBoundingClientRect();e._t=1;e.setAttribute("aria-pressed","true");pesta(r.left+r.width/2,r.top+r.height/2);setTimeout(()=>{e._t=0;if(store&&T?.cards[k]&&!T.cards[k].doneAt)selesai(k,true)},matchMedia("(prefers-reduced-motion:reduce)").matches?0:450)},
 labatur(){dlg._l=dc?{b:T.cols[T.place[dc.pid].col].b,k:dc.k,pid:dc.pid}:{b:bd()};aturLabel()},labbalik(){const{k,pid}=dlg._l;k?kartu(k,pid):tutup()},
 lwb(e){const x=e.dataset.id;dlg._l.w=dlg._l.w==x?null:x;aturLabel()},lbw(e){const l=lurai(e.dataset.id);if(l)upd({["labs/"+l.id]:e.dataset.v+l.n});dlg._l.w=null;aturLabel()},
 lbx(e){const l=lurai(e.dataset.id);if(!l)return;const u={["labs/"+l.id]:null},bk={["labs/"+l.id]:l.c+l.n};let n=0;for(const k in T.cards)if(T.cards[k].lab?.[l.id]){u[`cards/${k}/lab/${l.id}`]=null;bk[`cards/${k}/lab/${l.id}`]=true;n++}upd(u,1);aturLabel();toast(`Label ${l.n} dihapus${n?` dari ${n} kartu`:""}`,()=>{upd(bk,1);if($("#lb-b"))aturLabel()})},ckx(e){const k=dc.k,p=`cards/${k}/chk/${e.dataset.id}`,x=T.cards[k].chk[e.dataset.id];upd({[p]:null});toast("Butir dihapus",()=>upd({[p]:x}))},
 cke(e){const k=e.dataset.id,x=el('<input class="fld" maxlength="300" aria-label="Ubah butir">');x.dataset.ce=k;x.id="ce-"+k;x.value=T.cards[dc.k].chk[k].t;$("#k-chk")._h=null;e.replaceWith(x);x.focus()},
 clbaru(){const L=ceklis(T.cards[dc.k]),l=uid(6);let n=1,t="Checklist";while(L.some(x=>x.t==t))t="Checklist "+ ++n;setC("chk/h_"+l,{t,pos:Math.max(0,...L.map(x=>x.pos))+1});kartuIsi(1);$("#ct-"+l)?.select()},
 clx(e){const k=dc.k,l=ceklis(T.cards[k]).find(x=>x.id==e.dataset.id),c=T.cards[k].chk,u={},b={};if(!l)return;for(const x of["h_"+l.id,...l.it.map(y=>y.k)])if(c[x]){u[`cards/${k}/chk/${x}`]=null;b[`cards/${k}/chk/${x}`]=c[x]}upd(u);toast(`${l.t} dihapus`,()=>upd(b))},
 cov:sampul,tempel(){pilih(0)},anak(){pilih(1)},balik(){const[k,p]=dlg._k;kartu(k,p)},tempelke(e){const[k,p,anak]=dlg._k,b=e.dataset.id;anak?tempel(b,k):tempel(k,b);kartu(k,p);toast(anak?`${nama(b)} menjadi subtugas`:"Kartu sekarang juga tampil di "+nama(b))},
 lnx(e){setC("lnk/"+e.dataset.id,null)},vote(){if(me)setC("vote/"+me.id,T.cards[dc.k].vote?.[me.id]?null:true)},
 arsip(){const k=dc.k,u={[`cards/${k}/arc`]:true};catat(u,k,"mengarsipkan kartu");tutup();upd(u);toast("Kartu diarsipkan. Lihat arsip di Pengaturan papan.",()=>pulihkan(k))},
 arsipKol(){const id=$("[data-col]").dataset.col,ks=X.in[id].map(p=>p.k);tutup();if(ks.length)upd(Object.fromEntries(ks.map(k=>[`cards/${k}/arc`,true])));toast(ks.length+" kartu diarsipkan",ks.length?()=>ks.forEach(pulihkan):0)},
 arsipan(){const l=Object.keys(T.cards).filter(k=>T.cards[k].arc||(!X.of[k]&&!(tidur(T.cards[k])>Date.now())));buka("s",`${kepala("Arsip")}<div class="db"><div>${l.map(k=>`<div class="pl"><b style="flex:1">${h(T.cards[k].t)}</b><button class="sub" data-a="pulihk" data-id="${k}">Kembalikan</button>${P.own?`<button class="x" data-a="musnah" data-id="${k}" aria-label="Hapus permanen ${h(T.cards[k].t)}" title="Hapus permanen">${i("x")}</button>`:""}</div>`).join("")||'<p class="mut">Belum ada kartu yang diarsipkan.</p>'}</div></div>`)},
 tunda:pilihTunda,tundake(e){tunda(+e.dataset.v)},tundaan:daftarTunda,bangun(e){const k=e.dataset.id;upd(Object.fromEntries(tanda(T.cards[k],"tidur").map(x=>[`cards/${k}/lab/${x}`,null])));daftarTunda();toast("Kartu kembali ke papan")},
 abadi(){upd({[`cards/${dc.k}/lab/abadi`]:T.cards[dc.k].lab?.abadi?null:true},1)},mtua(e){upd({["labs/tua"+bd()]:e.dataset.v});atur()},
 musnah(e){const k=e.dataset.id,u={},b={},add=p=>{const[x,y]=p.split("/");if(T[x][y]!=null){u[p]=null;b[p]=T[x][y]}};for(const p in T.place)if(T.place[p].k==k)add("place/"+p);for(const c in T.cols)if(T.cols[c].b==k)add("cols/"+c);for(const x of["cards","img","com","act","boards"])add(x+"/"+k);upd(u);A.arsipan();toast("Kartu dihapus permanen",()=>upd(b))},
 pulihk(e){pulihkan(e.dataset.id);A.arsipan()},
 salinK(){const{k,pid}=dc,c=T.cards[k],n=uid(),{doneAt,vote,...o}=c,p=T.place[pid],_=o.lab=Object.fromEntries(Object.entries(c.lab||{}).filter(([x])=>!/^(aktif|tidur|asal)_/.test(x))),u={["cards/"+n]:{...o,t:(c.t+" (salinan)").slice(0,300),at:Date.now(),by:me?.id||"",...(doneAt?{doneAt}:{})},["place/"+uid()]:{k:n,col:p.col,pos:p.pos+.5}};if(T.img[k])u["img/"+n]=T.img[k];catat(u,n,"menggandakan kartu");upd(u);kartu(n);toast("Kartu digandakan")},
 lepas(e){const o=T.place[e.dataset.id];if(X.of[o.k].length==1&&T.cols[o.col].b!="root"){const cs=(X.cols.root||[]),c=T.cards[o.k],t=cs.find(x=>!x.done==!c.doneAt)||cs[0];if(t){upd({[`place/${e.dataset.id}/col`]:t.id,[`place/${e.dataset.id}/pos`]:lastPos(X.in[t.id])});toast("Dilepas, sekarang ada di "+nama("root"),()=>upd({["place/"+e.dataset.id]:o}));return}}const[back]=buang([e.dataset.id]);toast("Kartu dilepas dari papan itu",()=>upd(back))},
 keluar(){tutup();Akun.keluar().then(()=>{location.hash="";location.reload()})},
 salinTuju(e){navigator.clipboard.writeText(e.dataset.u).then(()=>toast("Tautan disalin. Tempel di Chrome biasa."),()=>prompt("Salin tautan ini",e.dataset.u))},
 cariLagi(e){e.disabled=true;mulai(1)},
 async masukG(e){e.disabled=true;try{await Akun.masuk();mulai(1)}catch(x){e.disabled=false;gagalMasuk(x)}},
 async minta(e){e.disabled=true;const u=Akun.u;try{await store.ubahAkses({["minta/"+u.uid]:{n:(u.displayName||u.email).slice(0,60),em:u.email,at:Date.now()}});layarIzin("tunggu")}catch(x){console.warn(x);e.disabled=false;toast("Permintaan gagal dikirim. Coba lagi.")}},
 async ambil(e){e.disabled=true;const u=Akun.u;try{await store.ubahAkses({pemilik:{u:u.uid,n:(u.displayName||u.email).slice(0,60),em:u.email}});mulai(1)}catch(x){e.disabled=false;toast(tolak(x)?"Akun ini tidak bisa mengambil papan ini":"Belum tersambung. Coba lagi.")}},
 izinkan(e){const u=e.dataset.id,v=e.dataset.v,x=AK.minta?.[u];if(x)akses({["minta/"+u]:null,...(v?{["orang/"+u]:{r:v,n:x.n,em:x.em}}:{})},v?`${x.n} sekarang ${PERAN[v].toLowerCase()}`:"Permintaan ditolak")},
 keluarkan(e){const u=e.dataset.id,x=AK.orang?.[u];if(x)akses({["orang/"+u]:null,["undang/"+Akun.kunci(x.em)]:null},x.n+" dikeluarkan",{["orang/"+u]:x})},batalUndang(e){akses({["undang/"+e.dataset.id]:null},"Undangan dibatalkan")},
 cadList,async cadKini(e){e.disabled=true;try{await simpanCad(store,"m"+Date.now(),mentah);cadList();toast("Cadangan dibuat")}catch(x){console.warn(x);e.disabled=false;toast("Cadangan gagal dibuat")}},
 cadPulih(e){if(!e._y){e._y=1;e.textContent="Tekan lagi untuk memulihkan";setTimeout(()=>{e._y=0;e.textContent="Pulihkan"},5000);return}e.disabled=true;e.textContent="Memulihkan…";pulihkanCad(e.dataset.id).then(()=>{tutup();toast("Papan dipulihkan")},x=>{console.warn(x);e.disabled=false;toast("Pemulihan gagal, coba lagi")})},
 hapus(){const n=X.of[dc.k].length,b=T.cols[T.place[dc.pid].col].b,pid=dc.pid;tutup();const[back,x]=buang([pid]);toast(n>1?`Dilepas dari ${nama(b)}, tetap ada di papan lain`:x>1?`Kartu dan ${x-1} kartu di dalamnya dihapus`:"Kartu dihapus",()=>upd(back))},
 cv(e){const[k]=dlg._k;upd({[`cards/${k}/cov`]:e.dataset.v,...(T.img[k]?{["img/"+k]:null}:{})});dc={k,pid:dlg._k[1]};sampul()},cvx(){const[k]=dlg._k;upd({[`cards/${k}/cov`]:null,["img/"+k]:null});A.balik()},foto(){$("#foto").click()},
 bg(e){upd({[bd()=="root"?"meta/bg":`boards/${bd()}/bg`]:e.dataset.v});atur()},
 cw(e){const id=$("[data-col]").dataset.col;upd({[`cols/${id}/c`]:+e.dataset.v});aturKolom(id)},
 cg(e){const id=$("[data-col]").dataset.col,cs=X.cols[T.cols[id].b],n=cs.findIndex(x=>x.id==id),o=cs[n+ +e.dataset.n];if(o)upd({[`cols/${id}/pos`]:o.pos,[`cols/${o.id}/pos`]:cs[n].pos==o.pos?o.pos+1:cs[n].pos});aturKolom(id)},
 cx(){const id=$("[data-col]").dataset.col,n=T.cols[id].name;tutup();const[back,x]=buang(X.in[id].map(p=>p.id),{["cols/"+id]:null});toast(`Kolom ${n} dihapus${x?` bersama ${x} kartu`:""}`,()=>upd(back))},
 fw(e){const x=e.dataset.id;F.who[x]?delete F.who[x]:F.who[x]=1;render();saring()},fl(e){const x=e.dataset.id;F.lab[x]?delete F.lab[x]:F.lab[x]=1;render();saring()},fd(e){const x=e.dataset.id;F.due[x]?delete F.due[x]:F.due[x]=1;render();saring()},telat(){F.due.lewat?delete F.due.lewat:F.due={lewat:1};if(view=="dash"&&F.due.lewat)A.view({dataset:{v:"papan"}});else render()},fx(){F={who:{},lab:{},due:{}};render();if(dlg.open)tutup()},
 async salin(){const e=$("#lnk");try{await navigator.clipboard.writeText(e.value);toast("Tautan disalin")}catch{e.select();toast("Tekan lama tautannya, lalu pilih Salin")}},
 undo(){tst.classList.remove("v");undoFn?.()},reset(){localStorage.removeItem("papan.data.demo");path=["root"];if(location.hash=="#demo")mulai();else location.hash="demo"},
 cadang(){const{on,...t}=T,a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({papan:1,...t})],{type:"application/json"}));a.download=`cadangan-${nama("root").replace(/[^\w-]+/g,"-").slice(0,40)}-${day()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)},
 ruang(e){location.hash=e.dataset.id},lupa(e){const id=e.dataset.id,l=LS.get("papan.ruang",[]),it=l.find(x=>x.id==id);LS.set("papan.ruang",l.filter(x=>x.id!=id));if(LS.get("papan.belajar","")==id)LS.set("papan.belajar","");beranda();toast("Dihapus dari daftar ini. Papannya tetap ada bagi yang punya tautan.",()=>{LS.set("papan.ruang",[it,...LS.get("papan.ruang",[])]);beranda()})},
 demo(){location.hash="demo"},pulih(){$("#pulih").click()},saya(e){if(P.uid)upd({[`mem/${e.dataset.id}/u`]:P.uid});jadi(e.dataset.id)},hsc(e){$$(".sc button").forEach(b=>b.setAttribute("aria-pressed",b==e))}
};
document.addEventListener("click",e=>{if(e.target.closest(".md a"))return;const b=e.target.closest("[data-a]");if(b){if(!b.disabled)A[b.dataset.a]?.(b);return}const c=e.target.closest(".card");if(c&&!c._drag)kartu(c.dataset.id,c.dataset.k)});
document.addEventListener("keydown",e=>{const c=document.activeElement?.closest?.(".card");
 if(e.target.matches?.(".add textarea")){if(e.key=="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();e.target.form.requestSubmit()}if(e.key=="Escape")A.addx(e.target);return}
 if(e.target.id=="k-t"&&e.key=="Enter"){e.preventDefault();e.target.blur();return}
 if(!c||e.target!==c)return;if(e.key=="Enter"||e.key==" "){e.preventDefault();kartu(c.dataset.id,c.dataset.k)}
 if(e.shiftKey&&/ArrowLeft|ArrowRight/.test(e.key)){e.preventDefault();const cs=X.cols[bd()],n=cs.findIndex(x=>x.id==T.place[c.dataset.k].col)+(e.key=="ArrowRight"?1:-1);if(cs[n]){const k=c.dataset.k;pindah(k,cs[n].id);$(`.card[data-k="${k}"]`)?.focus()}}});
document.addEventListener("keydown",e=>{const t=e.target;if(e.isComposing||!t.dataset)return;if(t.dataset.ct&&e.key=="Enter"){e.preventDefault();const l=t.dataset.ct;t.blur();setTimeout(()=>document.getElementById("ci-"+l)?.focus(),60)}
 if(t.dataset.ce&&(e.key=="Enter"||e.key=="Escape")){e.preventDefault();if(e.key=="Escape")t.value="";t.blur()}});
document.addEventListener("focusout",e=>{if(e.target.dataset?.ce)setTimeout(()=>{if(dc)kartuIsi()},30)});
document.addEventListener("mousedown",e=>{if(e.target.closest(".alat"))e.preventDefault()});
document.addEventListener("keydown",e=>{if(e.target.id!="k-d"||e.isComposing)return;const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;
 const f=c&&!e.altKey?(e.shiftKey?{s:"s",x:"s"}:{b:"b",i:"i",k:"a"})[k]:0;if(f){e.preventDefault();format(e.target,f)}
 else if(k=="escape"||(c&&k=="enter")){e.preventDefault();A.catat()}
 else if(k=="enter"&&!e.shiftKey&&terusDaftar(e.target))e.preventDefault()});
document.addEventListener("submit",e=>{e.preventDefault();const f=e.target,t=f.dataset.f;
 if(t=="add"){const x=$("textarea",f),v=x.value.trim();if(v){x.value="";kartuBaru(f.closest(".col").dataset.k,v);const L=$(".list",f.closest(".col"));L.scrollTop=1e6}x.focus()}
 if(t=="ck"){const l=f.dataset.l,x=$("input",f),v=x.value.trim();if(v){x.value="";const o=ceklis(T.cards[dc.k]).find(y=>y.id==l)?.it||[];setC(`chk/${l}_${uid(6)}`,{t:v,pos:Math.max(0,...o.map(y=>y.pos))+1});kartuIsi(1)}}
 if(t=="sub"){const x=$("#k-sa"),v=x.value.trim(),k=dc.k;if(v){x.value="";let c=(X.cols[k]||[])[0]?.id;if(!c){const u={};c=colBaru(u,k)[0].id;upd(u);if(!T.cols[c])return}kartuBaru(c,v);kartuIsi(1)}}
 if(t=="ln"){const x=$("#k-la");let v=x.value.trim();if(v){if(!/^https?:\/\//i.test(v))v="https://"+v;x.value="";setC("lnk/"+uid(6),{u:v});kartuIsi(1)}}
 if(t=="cm"){const x=$("#k-cm"),v=x.value.trim();if(v){x.value="";upd({[`com/${dc.k}/${uid(8)}`]:{m:me?.id||"",t:v,at:Date.now()}});kartuIsi(1)}}
 if(t=="lb"){const v=$("#lb-b").value.trim(),{b}=dlg._l,L=labs(b);if(!v)return;if(L.some(x=>kc(x.n)==kc(v)))return toast("Nama label itu sudah ada di papan ini");const pk=WARNA.map((_,j)=>[L.filter(x=>x.c==j).length,j]).sort((x,y)=>x[0]-y[0])[0][1];upd({["labs/"+lbaru(b)]:pk+v});aturLabel(1)}
 if(t=="day"){const v=$("#d-t").value.trim(),d=$("#d-d").value;if(!v||!d)return;let cs=X.cols[bd()];if(!cs?.length){const u={};colBaru(u,bd());upd(u);cs=X.cols[bd()]}if(!cs)return;kartuBaru((cs.find(c=>!c.done)||cs[0]).id,v,{due:d});bulan=d.slice(0,7);tutup();render()}
 if(t=="join"){const v=$("#j-n").value.trim();if(v){const id=uid(8);anggota(id,v);jadi(id,v)}}
 if(t=="tunda")tunda(+new Date($("#t-w").value));
 if(t=="undang"){const m=$("#u-e").value.trim().toLowerCase(),k=Akun.kunci(m);if(/[#$\/\[\]]/.test(k))return toast("Email ini tidak bisa dipakai");$("#u-e").value="";akses({["undang/"+k]:$("#u-r").value},m+" diundang. Kirim tautannya, ya.")}
 if(t=="buat")buat($("#h-n").value.trim(),$("#h-t").value,$(".sc [aria-pressed=true]").dataset.v,$("#h-me").value.trim());
 if(t=="punya"){const m=$("#h-l").value.match(/#?([a-z0-9]{20})\b/);if(m)location.hash=m[1];else toast("Tautannya belum lengkap")}
});
let tm;const simpan=e=>{const id=e.id,v=e.value;if(id=="k-t"&&dc&&v.trim()&&v.trim()!=T.cards[dc.k]?.t)setC("t",v.replace(/\s*\n\s*/g," ").trim());if(id=="k-d"&&dc&&v!=(T.cards[dc.k]?.d||""))setC("d",v||null)};
document.addEventListener("input",e=>{const t=e.target;if(t.id=="cari"){q=t.value.trim();render()}if(t.id=="k-t"||t.id=="k-d"){clearTimeout(tm);tm=setTimeout(()=>simpan(t),600)}});
document.addEventListener("focusout",e=>{const t=e.target;if(t.id=="k-t"||t.id=="k-d"){clearTimeout(tm);simpan(t)}setTimeout(()=>{for(const x of $$("#dlg [id^=k-]"))if(x._late)setH(x,x._late)},50)});
document.addEventListener("change",async e=>{const t=e.target,col=t.closest("[data-col]")?.dataset.col;
 if(t.dataset.pr)akses({[`orang/${t.dataset.pr}/r`]:t.value},"Peran diubah");
 if(t.id=="k-due"&&dc)setC("due",t.value||null);if(t.id=="k-st"&&dc)setC("start",t.value||null);if(t.dataset.sub)selesai(t.dataset.sub,t.checked);if(t.id=="k-mv"){const r=t.getBoundingClientRect();if(pindah(dc.pid,t.value))pesta(r.left+r.width/2,r.top)}
 if(t.dataset.ct&&dc){const l=ceklis(T.cards[dc.k]).find(x=>x.id==t.dataset.ct),v=t.value.trim();if(l){if(v)setC("chk/h_"+l.id,{t:v,pos:l.pos});else t.value=l.t}}
 if(t.dataset.ce&&dc){const v=t.value.trim();if(v&&T.cards[dc.k].chk?.[t.dataset.ce])setC(`chk/${t.dataset.ce}/t`,v)}
 if(t.dataset.ck)setC(`chk/${t.dataset.ck}/ok`,t.checked||null);if(t.dataset.lb){const l=lurai(t.dataset.lb),v=t.value.trim();if(l&&v!=l.n){const dup=labs(l.b).some(x=>x.id!=l.id&&kc(x.n)==kc(v));if(!v||dup){t.value=l.n;toast(v?"Nama label itu sudah ada di papan ini":"Nama label tidak boleh kosong")}else upd({["labs/"+l.id]:l.c+v})}}
 if(t.id=="b-n"&&t.value.trim())upd({[bd()=="root"?"meta/name":`cards/${bd()}/t`]:t.value.trim()});
 if(col){if(t.id=="c-n"&&t.value.trim())upd({[`cols/${col}/name`]:t.value.trim()});if(t.id=="c-w")upd({[`cols/${col}/wip`]:Math.max(0,Math.min(99,t.value|0))||null});
  if(t.id=="c-d"){const u={[`cols/${col}/done`]:t.checked||null};for(const p of X.in[col])u[`cards/${p.k}/doneAt`]=t.checked?T.cards[p.k].doneAt||Date.now():null;upd(u)}}
 if(t.id=="foto"&&t.files[0]){const[k]=dlg._k;try{const d=await kecil(t.files[0]);await store.update({["img/"+k]:d,[`cards/${k}/cov`]:null});A.balik()}catch(x){console.warn(x);toast("Foto ini tidak bisa dipakai. Coba JPG atau PNG.")}}
 if(t.id=="pulih"&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!j.papan||!j.meta?.name)throw 0;delete j.papan;await baru(j)}catch(x){console.warn(x);toast("Berkas cadangan ini tidak bisa dibaca atau disimpan")}}
});
async function kecil(f){const b=await createImageBitmap(f),c=document.createElement("canvas");for(let w=640;w>=240;w*=.75){const s=Math.min(1,w/b.width);c.width=b.width*s;c.height=b.height*s;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);for(const ql of[.78,.6]){const d=c.toDataURL("image/jpeg",ql);if(d.length<110000)return d}}throw Error("besar")}

/* ---------- seret ---------- */
let pd=null;const batal=()=>{clearTimeout(pd?.t);pd=null};
document.addEventListener("pointerdown",e=>{const c=e.target.closest(".card");if(!c||e.button||drag||!P.edit||e.target.closest("[data-a]"))return;c._drag=0;pd={c,x:e.clientX,y:e.clientY,touch:e.pointerType!="mouse",id:e.pointerId};if(pd.touch)pd.t=setTimeout(()=>{if(pd){angkat(pd.x,pd.y);navigator.vibrate?.(12)}},260)});
document.addEventListener("pointermove",e=>{if(pd&&!drag&&e.pointerId==pd.id){const d=Math.hypot(e.clientX-pd.x,e.clientY-pd.y);if(pd.touch){if(d>9)batal()}else if(d>5)angkat(e.clientX,e.clientY)}if(drag&&e.pointerId==drag.id){drag.x=e.clientX;drag.y=e.clientY}});
document.addEventListener("pointerup",e=>{if(drag&&e.pointerId==drag.id)taruh(true);batal()});document.addEventListener("pointercancel",e=>{if(drag&&e.pointerId==drag.id)taruh(false);batal()});
document.addEventListener("touchmove",e=>{if(drag)e.preventDefault()},{passive:false});document.addEventListener("contextmenu",e=>{if(drag||(pd?.touch))e.preventDefault()});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&drag)taruh(false)});
function angkat(x,y){const c=pd.c;if(!c.isConnected)return batal();const r=c.getBoundingClientRect(),g=c.cloneNode(true),ph=el('<div class="ph"></div>');g.classList.add("ghost");g.style.width=r.width+"px";ph.style.height=r.height+"px";document.body.append(g);c.before(ph);c.style.display="none";c._drag=1;$(".cols").classList.add("drag");drag={c,g,ph,x,y,dx:pd.x-r.left,dy:pd.y-r.top,id:pd.id};clearTimeout(pd.t);jalan()}
function jalan(){if(!drag)return;const{g,ph,x,y,dx,dy}=drag,w=$(".cols"),W=w.getBoundingClientRect();g.style.transform=`translate(${x-dx}px,${y-dy}px) rotate(2.5deg)`;
 if(x<W.left+56)w.scrollLeft-=12;if(x>W.right-56)w.scrollLeft+=12;
 const col=$$(".col",w).find(c=>{const r=c.getBoundingClientRect();return x>=r.left-7&&x<=r.right+7});
 if(col){const L=$(".list",col),r=L.getBoundingClientRect();if(y<r.top+36)L.scrollTop-=9;if(y>r.bottom-36)L.scrollTop+=9;
  const n=[...L.children].find(e=>e.matches(".card")&&e!==drag.c&&y<(b=>b.top+b.height/2)(e.getBoundingClientRect()))||null;if(ph.parentElement!==L||nextCard(ph)!==n)L.insertBefore(ph,n)}
 requestAnimationFrame(jalan)}
function nextCard(e){do e=e.nextElementSibling;while(e&&(!e.matches(".card")||e===drag.c));return e}
function prevCard(e){do e=e.previousElementSibling;while(e&&(!e.matches(".card")||e===drag.c));return e}
function taruh(ok){const{c,g,ph}=drag,L=ph.closest(".col"),a=prevCard(ph)?.dataset.k,b=nextCard(ph)?.dataset.k,pid=c.dataset.k,r=g.getBoundingClientRect();let col=L.dataset.k;
 const pa=T.place[a]?.pos,pb=T.place[b]?.pos,np=pa==null?(pb==null?1024:pb-1024):pb==null?pa+1024:(pa+pb)/2;
 g.remove();ph.remove();c.style.display="";$(".cols").classList.remove("drag");drag=null;setTimeout(()=>c._drag=0,60);
 if(ok&&T.place[pid]&&T.cols[col]){lastRect={[pid]:r};if(pindah(pid,col,np))pesta(r.left+r.width/2,r.top+20)}lastRect={};render()}

/* ---------- ruang baru, beranda, gabung ---------- */
const N=n=>day(n);
const TPL={
 kerja:["Proyek tim",()=>({cols:[["Ide",2,0,[]],["Siap dikerjakan",5,0,[{t:"Tentukan tujuan dan ukuran keberhasilan",lab:[5]},{t:"Persiapan proyek",cov:"bukit-5",sub:{cols:[["Rencana",5,0,[{t:"Daftar pemangku kepentingan"},{t:"Jadwal awal"}]],["Dikerjakan",1,0,[]],["Selesai",3,1,[]]]}}]],["Dikerjakan",1,0,[],3],["Ditinjau",6,0,[]],["Selesai",3,1,[]]]})],
 belajar:["Belajar PMP bareng",()=>({cols:[["Akan dipelajari",5,0,[["People","kawung-7"],["Process","parang-4"],["Business Environment","mega-3"]].map(([t,cov])=>({t,cov,sub:{cols:[["Belum",5,0,[{t:"Baca materi"},{t:"Kerjakan kuis"}]],["Diulang",2,0,[]],["Paham",3,1,[]]]}}))],["Sedang dipelajari",1,0,[],2],["Perlu diulang",2,0,[]],["Paham",3,1,[]]]})],
 kosong:["Papan kosong",()=>({cols:DEF.map(([n,c,d])=>[n,c,d,[]])})]
};
function rakit(name,bg,spec,mem){const t={meta:{name,bg,at:Date.now()},labs:{v2:"1"},cols:{},cards:{},place:{},com:{},boards:{}},ref={};if(mem)t.mem=mem;
 (function go(b,s){LB.forEach(([n,c],j)=>t.labs[lid(b,j)]=c+n);if(s.bg&&b!="root")t.boards[b]={bg:s.bg};s.cols.forEach(([n,c,d,cs,wip],j)=>{const col=uid();t.cols[col]={b,name:n,c,pos:(j+1)*1024,...(d?{done:true}:{}),...(wip?{wip}:{})};
  cs.forEach((x,m)=>{let k=x.ref&&ref[x.ref];if(!k){k=uid();if(x.ref)ref[x.ref]=k;const o=t.cards[k]={t:x.t,at:Date.now()-(x.old||0)*864e5,by:""};for(const f of["d","due","cov"])if(x[f])o[f]=x[f];if(d)o.doneAt=Date.now()-(x.ago||0)*864e5;
    if(x.lab)o.lab=Object.fromEntries(x.lab.map(l=>[lid(b,l),true]));if(x.who)o.who=Object.fromEntries(x.who.map(l=>[l,true]));if(x.chk)o.chk=Object.fromEntries(x.chk.map((l,z)=>["c"+z,{t:l.replace(/^\*/,""),pos:z,...(l[0]=="*"?{ok:true}:{})}]));if(x.cl)o.chk.h_0={t:x.cl,pos:0};if(x.cl2){o.chk.h_b={t:x.cl2[0],pos:1};x.cl2[1].forEach((l,z)=>o.chk["b_"+z]={t:l,pos:z})}if(x.com)t.com[k]=Object.fromEntries(x.com.map(([m,tx],z)=>["m"+z,{m,t:tx,at:Date.now()-(9-z)*36e5}]));if(x.sub)go(k,x.sub)}
   t.place[uid()]={k,col,pos:(m+1)*1024}})})})("root",spec);
 for(const k of["com","boards"])if(!Object.keys(t[k]).length)delete t[k];return t}
const CONTOH=()=>rakit("Program kerja 2027","sawah",{cols:[
 ["Ide",2,0,[{t:"Kunjungan belajar ke tim lain",lab:[3],who:["sari"],old:9},{t:"Ganti sistem absensi",old:31,lab:[3,4],cov:"ombak-4"}]],
 ["Siap dikerjakan",5,0,[{t:"Pelatihan tim baru",cov:"kawung-7",who:["sari","bagas"],due:N(16),sub:{bg:"kota",cols:[["Rencana",5,0,[{t:"Susun materi hari pertama",who:["sari"],due:N(9)},{t:"Pesan ruangan dan konsumsi",who:["bagas"],due:N(11),lab:[2]}]],["Dikerjakan",1,0,[{t:"Kumpulkan daftar peserta",who:["bagas"],due:N(3)}]],["Selesai",3,1,[{t:"Persetujuan anggaran pelatihan",lab:[4],ago:3}]]]}}]],
 ["Dikerjakan",1,0,[{t:"Renovasi kantor cabang",d:"## Tujuan\nKantor buka kembali **awal kuartal kedua**.\n\n- Lantai 1 untuk pelayanan\n- Lantai 2 untuk ruang kerja\n- ~~Kantin~~ ditunda ke tahap berikutnya\n\n> Semua perubahan denah harus lewat *Rina*.",cov:"parang-1",lab:[0],who:["rina","bagas"],due:N(40),com:[["rina","Denah final sudah disetujui."],["bagas","Siap, saya lanjut ke vendor listrik."]],sub:{bg:"laut",cols:[["Rencana",5,0,[{t:"Belanja furnitur",lab:[4],who:["rina"],due:N(21)},{t:"Uji jaringan dan listrik",due:N(30)}]],["Dikerjakan",1,0,[{ref:"v",t:"Pilih vendor listrik",cov:"bukit-2",lab:[1,4],who:["bagas"],due:N(1),chk:["*Minta tiga penawaran","*Cek referensi","Negosiasi harga"],cl:"Memilih vendor",cl2:["Sebelum tanda tangan",["Periksa kontrak","Minta persetujuan Rina"]]}]],["Selesai",3,1,[{t:"Denah final",who:["rina"],ago:6},{t:"Izin bangunan",lab:[5],ago:13}]]]}},{t:"Pengadaan",cov:"mega-5",who:["bagas"],sub:{bg:"malam",cols:[["Antrean",5,0,[{t:"Perpanjang langganan perangkat lunak",due:N(12),lab:[4]}]],["Dikerjakan",1,0,[{ref:"v"},{t:"Seragam panitia",due:N(-2),who:["sari"]}]],["Selesai",3,1,[{t:"Laptop untuk tim baru",ago:20}]]]}}],3],
 ["Ditinjau",6,0,[{t:"Laporan akhir tahun",old:16,lab:[5,0],who:["rina"],due:N(0),chk:["*Data keuangan","*Capaian tim","Ringkasan satu halaman"]}]],
 ["Selesai",3,1,[{t:"Rapat evaluasi tahunan",cov:"daun-3",lab:[2],who:["rina","sari"],ago:8}]]]},
 {rina:{name:"Rina",c:7,at:1},bagas:{name:"Bagas",c:4,at:2},sari:{name:"Sari",c:6,at:3}});
async function baru(t,nm){const id=uid(20),s=Bersama(id),u={},g=Akun.u;let my;delete t.on;for(const m in t.mem||{})delete t.mem[m].u;
 const batas=p=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(Error("lama")),12000))]);let punya=false;
 if(g)try{await batas(s.ubahAkses({pemilik:{u:g.uid,n:(g.displayName||g.email).slice(0,60),em:g.email}}));punya=true}catch(e){if(!tolak(e))throw e}
 if(nm){my=uid(8);(t.mem??={})[my]={name:nm,c:0,at:Date.now(),...(punya?{u:g.uid}:{})}}
 t.meta={name:String(t.meta.name).slice(0,80),bg:t.meta.bg||"sawah",at:Date.now()};
 for(const k in t)if(k=="meta")u.meta=t.meta;else for(const j in t[k])u[k+"/"+j]=t[k][j];
 await batas(s.update(u));if(my){const m=LS.get("papan.saya",{});m[id]=my;LS.set("papan.saya",m)}location.hash=id}
async function buat(n,t,bg,nm){if(!n||!nm)return;LS.set("papan.nama",nm);const b=$("#h-b");b.disabled=true;b.textContent="Membuat papan…";const balik=()=>{b.disabled=false;b.textContent="Buat papan"};
 if(Akun.pakai()&&!Akun.u)try{await Akun.masuk()}catch(e){balik();return gagalMasuk(e)}
 try{await baru(rakit(n,bg,TPL[t][1]()),nm)}catch(e){console.warn(e);balik();toast(tolak(e)?"Papan ini tidak boleh disimpan. Coba keluar lalu masuk lagi.":"Belum tersambung. Periksa internet, lalu coba lagi.")}}
function gagalMasuk(e){console.warn(e);const c=e?.code||"";if(/closed-by-user|cancelled/.test(c))return;toast(/popup-blocked/.test(c)?"Izinkan pop-up untuk situs ini, lalu coba lagi":/unauthorized-domain/.test(c)?"Alamat situs ini belum didaftarkan di Firebase":/operation-not-allowed|configuration/.test(c)?"Login Google belum diaktifkan di Firebase":"Belum berhasil masuk. Coba buka di Chrome atau Safari.")}
const akses=(u,t,b)=>store.ubahAkses(u).then(()=>toast(t,b&&(()=>akses(b,"Dikembalikan"))),e=>{console.warn(e);toast("Perubahan akses gagal disimpan")});
const anggota=(id,v)=>upd({["mem/"+id]:{name:v,c:Object.keys(T.mem).length%8,at:Date.now(),...(P.uid?{u:P.uid}:{})}});
const TG=`<button class="btn p" data-a="masukG">Masuk dengan Google</button>`,WV=/FBAN|FBAV|Instagram|Line\/|; wv\)/.test(navigator.userAgent)?`<p class="mut sm">Google tidak mengizinkan masuk dari dalam aplikasi chat. Buka tautan ini di Chrome atau Safari.</p>`:"";
// Android: jendela di dalam aplikasi lain (misalnya yang dibuka widget Claude) bisa tidak menyimpan login. Tombol ini memindahkan halaman ke Chrome,
// yang menyimpannya. Tujuan dibawa lewat ?ke= karena bagian # dipakai oleh tautan intent.
const keChrome=()=>{if(!/Android/.test(navigator.userAgent))return"";const u=location.host+location.pathname+"?ke="+encodeURIComponent(location.hash.slice(1));
 return`<div class="kc"><p><b>Dibuka dari widget?</b> Widget membuka jendela samaran (Incognito), jadi login terhapus setiap kali ditutup. Pindah ke Chrome biasa dan masuk sekali saja di sana.</p><a class="btn p" href="intent://${h(u)}#Intent;scheme=https;package=com.android.chrome;end">Buka di Chrome biasa</a><p class="mut sm">Kalau tidak berpindah atau tetap samaran, salin tautannya lalu tempel di Chrome biasa.</p><button class="btn" data-a="salinTuju" data-u="${h("https://"+u)}">Salin tautan</button></div>`};
function layarIzin(z){const e=h(Akun.u?.email||""),ganti=`<p class="mut sm">Masuk sebagai ${e}. <button data-a="masukG" style="text-decoration:underline;min-height:32px">Ganti akun</button></p>`;
 z=="login"?pesan("Masuk untuk membuka papan","Papan ini hanya untuk orang yang diizinkan pemiliknya.",TG+WV+keChrome()):
 z=="tunggu"?pesan("Menunggu izin pemilik","Permintaan Anda sudah terkirim. Halaman ini terbuka sendiri begitu disetujui.",ganti):
 z=="kosong"?pesan("Papan ini belum punya pemilik","Kalau ini papan Anda, ambil sekarang supaya orang lain tidak bisa mengubahnya tanpa izin. Isinya tetap sama. Kalau bukan, periksa lagi tautannya.",`<button class="btn p" data-a="ambil">Jadikan saya pemilik</button>`+ganti):
 pesan("Anda belum punya izin","Minta izin ke pemilik papan ini. Pemilik akan memilih apakah Anda bisa mengubah atau hanya melihat.",`<button class="btn p" data-a="minta">Minta izin</button>`+ganti)}
function beranda(){tema("sawah");document.title="Papan tugas";const l=LS.get("papan.ruang",[]);app.innerHTML=`<div class="home"><div><h1>Papan tugas</h1><p style="margin-top:10px;max-width:56ch">Atur pekerjaan bersama di papan yang enak dilihat. Setiap kartu bisa dibuka menjadi papan sendiri, dan satu kartu bisa tampil di banyak papan.</p>
 ${l.length?`<h2>Papan Anda</h2><div class="bl">${l.map(x=>`<div class="bk"><button data-a="ruang" data-id="${h(x.id)}" style='background-image:${sceneURL(SCENES[x.bg]?x.bg:"sawah")};--d:${(SCENES[x.bg]||SCENES.sawah).deep}'><span>${h(x.name)}</span></button><button class="x" data-a="lupa" data-id="${h(x.id)}" aria-label="Hapus ${h(x.name)} dari daftar">${i("x")}</button></div>`).join("")}</div>`:""}
 <h2>Buat papan baru</h2><form data-f="buat" style="display:grid;gap:16px"><div class="two"><div><label class="l" for="h-n">Nama papan</label><input class="fld" id="h-n" required maxlength="80" autocomplete="off" placeholder="Misalnya Proyek kantor"></div><div><label class="l" for="h-me">Nama Anda</label><input class="fld" id="h-me" required maxlength="30" value="${h(LS.get("papan.nama",""))}"></div></div><div><label class="l" for="h-t">Mulai dari</label><select class="fld" id="h-t">${Object.entries(TPL).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join("")}</select></div><div class="sc">${Object.keys(SCENES).map((x,j)=>`<button type="button" data-a="hsc" data-v="${x}" aria-pressed="${!j}"><i style='background-image:${sceneURL(x)}'></i>${SCENES[x].n}</button>`).join("")}</div><div class="row"><button class="btn p lg" id="h-b">Buat papan</button><button type="button" class="btn lg" data-a="demo">Lihat contoh dulu</button></div></form>
 ${Akun.pakai()?`<p class="mut sm" id="akn" style="margin-top:12px"></p>`:""}<h2>Sudah punya tautan?</h2><form class="row" data-f="punya" style="flex-wrap:nowrap"><input class="fld" id="h-l" placeholder="Tempel tautan papan" aria-label="Tautan papan" autocomplete="off"><button class="btn">Buka</button></form><p style="margin-top:14px"><button class="btn t" style="padding-left:0" data-a="pulih">Pulihkan dari berkas cadangan</button><input type="file" id="pulih" accept=".json,application/json" hidden></p></div></div>`;
 if(Akun.pakai())Akun.siap().then(()=>{const e=$("#akn"),u=Akun.u;if(e)e.innerHTML=u?`Masuk sebagai ${h(u.email)}. <button data-a="keluar" style="text-decoration:underline;min-height:32px">Keluar</button>`:`Membuat papan perlu akun Google. <button data-a="masukG" style="text-decoration:underline;min-height:32px">Masuk sekarang</button>`;const m=$("#h-me");if(u&&m&&!m.value)m.value=(u.displayName||"").slice(0,30)},()=>{})}
const pesan=(t,p,b="")=>{app.innerHTML=`<div class="mid"><div><h2>${t}</h2><p>${p}</p>${b}<button class="btn" data-a="home">Ke beranda</button></div></div>`};
function gabung(){const m=Object.keys(T.mem).filter(x=>!P.uid||!T.mem[x].u);if(P.uid&&!m.length){const id=uid(8),v=(Akun.u.displayName||Akun.u.email).slice(0,30);anggota(id,v);return jadi(id,v)}tema(bgOf());app.innerHTML=`<div class="mid"><div><h2>${h(T.meta.name)}</h2><form data-f="join" style="display:grid;gap:10px"><label class="l" for="j-n" style="margin:0">Siapa nama Anda?</label><input class="fld" id="j-n" required maxlength="30" value="${h(LS.get("papan.nama",Akun.u?.displayName||"").slice(0,30))}"><button class="btn p">Masuk ke papan</button></form>${m.length?`<div><b class="sm">Sudah pernah masuk? Pilih nama Anda</b><div class="chips" style="margin-top:8px">${m.map(x=>`<button class="chip" data-a="saya" data-id="${x}">${av(x)}${h(T.mem[x].name)}</button>`).join("")}</div></div>`:""}</div></div>`}
function jadi(id,nm){const m=LS.get("papan.saya",{});m[code]=id;LS.set("papan.saya",m);if(nm)LS.set("papan.nama",nm);me={id};store.hadir(id);app.innerHTML="";render()}
let wt,mentah;
// Pintu dari halaman Belajar PMP: #belajar[.kartu...][~kode-kode] membuka papan belajar milik akun yang masuk, atau yang diingat peramban ini.
// Papan belajar dikenali dari kartunya (petapmp dan ujianpmp). Kode setelah ~ adalah kartu yang sudah dicentang di halaman itu atau di widget HP.
// Kartu peta dan hari ujian tidak ikut: hitungan mundur bergantung pada kartu hari ujian.
let kirim=null;const papanBelajar=()=>!!(T?.cards.petapmp&&T.cards.ujianpmp);
let tunggu;
function belajarBaru(){beranda();clearInterval(tunggu);const e=el(`<section class="bljr"><h2>Papan Belajar PMP</h2><div id="bl-a"></div></section>`);$(".home>div").prepend(e);
 const file=`<p>Pilih berkas <b>Papan Belajar PMP.json</b>. Papannya langsung dibuat dan hanya bisa dibuka oleh Anda.</p><button class="btn" data-a="pulih">Pilih berkas</button>`;
 const isi=u=>{const a=$("#bl-a");if(!a)return;if(!u){a.innerHTML=`<p>Masuk dengan akun Google yang Anda pakai di papan.</p>${TG}${WV}${keChrome()}`;return}
  a.innerHTML=`<p>Anda sudah masuk sebagai <b>${h(u.email)}</b>, tetapi akun ini belum punya Papan Belajar PMP yang tercatat. Daftar di widget adalah salinan jadwal belajar, jadi tetap tampil walaupun papannya belum ada.</p>
<h3>Papannya sudah ada di perangkat lain</h3><ol><li>Di perangkat itu, buka papannya dengan akun <b>${h(u.email)}</b>.</li><li>Tunggu pesan “Papan ini tercatat di akun Anda”. Kalau tidak muncul, muat ulang halamannya.</li><li>Papan terbuka sendiri di sini.</li></ol><button class="btn p" data-a="cariLagi">Cari lagi sekarang</button>
<h3>Papannya belum pernah dibuat</h3>${file}`;
  let n=0;tunggu=setInterval(async()=>{if(!$("#bl-a")||++n>120)return clearInterval(tunggu);if(document.hidden)return;try{if(await Penunjuk.ambil()&&$("#bl-a")){clearInterval(tunggu);mulai(1)}}catch{}},5000)};
 if(!Akun.pakai()){$("#bl-a").innerHTML=file;return}Akun.siap().then(()=>isi(Akun.u),()=>isi(0))}
// Papan belajar yang dituju #belajar: yang tercatat di akun, lalu yang diingat peramban ini.
const belajarDiSini=()=>LS.get("papan.belajar","")||LS.get("papan.ruang",[]).find(x=>x.name=="Perjalanan ke lulus PMP")?.id||"";
async function papanDituju(){const l=belajarDiSini();try{return await Promise.race([Penunjuk.ambil(),new Promise((_,g)=>setTimeout(()=>g(Error("lama")),6000))])||l}catch(e){console.warn(e);return l}}
// diam: jangan menimpa pesan centang yang punya tombol Batalkan.
const catatPapan=(c,diam)=>Penunjuk.simpan(c).then(x=>{if(x&&!diam)toast("Papan ini tercatat di akun Anda. Tautan di widget dan di Belajar PMP kini langsung membukanya.")}).catch(e=>console.warn(e));
// Papan belajar yang sudah lama dikenal peramban ini dicatat begitu halaman mana pun di sini dibuka, asal akunnya memang punya akses.
async function catatLama(){const l=belajarDiSini();if(!Akun.pakai()||!/^[a-z0-9]{20}$/.test(l))return;try{await Akun.siap();if(Akun.u&&!await Penunjuk.ambil()&&/^[oev]$/.test(await izin(l)))await catatPapan(l)}catch(e){console.warn(e)}}
function terimaCentang(){const l=kirim;kirim=null;if(!l||!papanBelajar()||!P.edit)return;const u={},b={};let n=0,ada=0;
 for(const k of new Set(l)){const c=T.cards[k];if(!c||k=="petapmp"||k=="ujianpmp")continue;ada++;if(c.doneAt)continue;n++;u[`cards/${k}/doneAt`]=Date.now();b[`cards/${k}/doneAt`]=null;
  for(const o of X.of[k]||[]){const t=X.cols[o.b].find(x=>x.done);if(!t||T.cols[o.col].done)continue;catatAsal(u,k,o.id,o.col);b[`cards/${k}/lab/asal_${o.id}_${o.col}`]=null;u[`place/${o.id}/col`]=t.id;u[`place/${o.id}/pos`]=lastPos(X.in[t.id])+n;b[`place/${o.id}/col`]=o.col;b[`place/${o.id}/pos`]=o.pos}}
 if(n){upd(u);toast(`${n} langkah dari Belajar PMP ditandai selesai`,()=>upd(b))}else toast(ada?"Semua centang dari Belajar PMP sudah ada di papan":"Belum ada centang yang bisa disalin")}
async function mulai(paksa){
 const B=location.hash.match(/^#belajar((?:\.[a-z0-9]{1,24})*)(?:~([a-z0-9-]*))?$/);if(B){if(B[2]!=null)kirim=B[2].split("-");const dari=location.hash;if(!T)app.innerHTML='<div class="mid" style="justify-items:center"><span class="spin" role="status" aria-label="Mencari papan"></span></div>';
  const id=await papanDituju();if(location.hash!=dari)return;if(/^[a-z0-9]{20}$/.test(id))return location.replace("#"+id+B[1])}
 const[c,...p]=location.hash.slice(1).split(".");batal();
 if(!paksa&&store&&c==code&&T&&me){path=["root",...p.filter(x=>T.cards[x])];render();if(kirim)terimaCentang();return}
 clearTimeout(wt);store?.close();store=T=X=me=null;P=BEBAS;AK={};document.body.classList.remove("ro");code=c;path=["root"];q="";F={who:{},lab:{},due:{}};app.innerHTML="";if(dlg.open)dlg.close();
 if(c!="demo"&&!/^[a-z0-9]{20}$/.test(c)){code=null;return B?belajarBaru():beranda()}
 view=LS.get("papan.view","papan");if(!["papan","kal","dash"].includes(view))view="papan";
 if(c=="demo"&&!LS.get("papan.data.demo"))LS.set("papan.data.demo",CONTOH());
 const s=store=c=="demo"?Lokal(c):Bersama(c);let first=true,baruBuka=true;
 app.innerHTML='<div class="mid" style="justify-items:center"><span class="spin" role="status" aria-label="Memuat papan"></span></div>';wt=setTimeout(()=>{if(!T)pesan("Belum tersambung","Papan belum bisa dimuat. Periksa internet Anda; halaman ini terus mencoba.")},12000);
 if(c!="demo"){let z;try{z=await izin(c)}catch(e){console.warn(e);return}if(store!==s)return;
  const id=Akun.u?.uid;if(/^[oev]$/.test(z)){P={own:z=="o",edit:z!="v",uid:id};if(z=="o")s.akses(x=>{if(store!==s)return;AK=x;aksesIsi();if(me)render()});else s.peran(id,x=>{if(store===s&&x!=z)mulai(1)})}
  else if(z!="lama"){clearTimeout(wt);tema("sawah");if(z=="tolak"){s.peran(id,x=>{if(store===s&&x)mulai(1)});let m;try{m=await baca(`akses/${c}/minta/${id}`)}catch{}if(store!==s)return;if(m)z="tunggu"}return layarIzin(z)}}
 s.open(t=>{if(store!==s)return;clearTimeout(wt);
  if(!t?.meta){if(!first)return;return pesan("Papan tidak ditemukan","Periksa lagi tautannya. Mungkin ada huruf yang terpotong saat disalin.")}
  mentah=t;T=norm(t);index();
  if(first){first=false;path=["root",...p.filter(x=>T.cards[x])];app.innerHTML="";if(P.uid&&P.edit)harian(s,t);
   const id=c=="demo"?"rina":P.uid?Object.keys(T.mem).find(x=>T.mem[x].u==P.uid):LS.get("papan.saya",{})[c];if(!P.edit)me={id:""};else if(id&&T.mem[id]){me={id};s.hadir(id)}else gabung()}
  if(c!="demo"){const l=LS.get("papan.ruang",[]),o=l.find(x=>x.id==c);if(!o||o.name!=T.meta.name||o.bg!=T.meta.bg)LS.set("papan.ruang",[{id:c,name:T.meta.name,bg:T.meta.bg},...l.filter(x=>x.id!=c)])}
  if(me){if(baruBuka){baruBuka=false;if(P.edit)pindahLabel();if(c!="demo"&&papanBelajar()){LS.set("papan.belajar",c);if(P.uid)catatPapan(c,!!kirim)}render();if(kirim)terimaCentang()}else render()}
 },e=>{console.warn(e);clearTimeout(wt);if(store!==s)return;if(P.uid||Akun.pakai())return mulai(1);pesan("Papan belum bisa dibuka","Aturan penyimpanan menolak halaman ini. Muat ulang halamannya, atau periksa tautannya.",'<button class="btn p" data-a="demo">Buka mode coba</button>')},v=>{online=v;if(T&&me)setTimeout(()=>{if(store===s)render()},v?0:2500)});
}
let kemarin=day();setInterval(()=>{if(day()!=kemarin){kemarin=day();render()}},60000);
// Kartu yang waktu tundanya habis muncul lagi tanpa memuat ulang.
setInterval(()=>{if(!T||!me||!X||X.bangun>Date.now())return;const l=Object.values(X.tidur).flat();index();render();const b=[...new Set(l)].filter(k=>X.of[k]);if(b.length)toast(b.length>1?`${b.length} kartu kembali dari tunda`:`${T.cards[b[0]].t} kembali dari tunda`)},5000);
addEventListener("hashchange",()=>{if(dlg.open)dlg.close();if(drag)taruh(false);mulai()});
// ?ke=tujuan (dari tombol Buka di Chrome) dan ?ke=awal (dari ikon di layar utama) diubah menjadi # biasa.
{const k=new URLSearchParams(location.search).get("ke");if(k!=null)history.replaceState(null,"",location.pathname+(k=="awal"?belajarDiSini()?"#belajar":"":/^[a-z0-9.~-]{1,1500}$/.test(k)?"#"+k:""))}
mulai();setTimeout(catatLama,3000);
}
