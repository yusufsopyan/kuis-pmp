/* Racikan di situs Test bareng. Isi racikan dibawa sebagai teks pendek di kode ruang (meta.quiz, maks 60 huruf, 2 disisakan untuk akhiran !1 atau !3):
   "r1:" + deretan bit nomor soal (14 bit per huruf, mulai U+4E00) + ":" + nama. Nomor soal = urutan di soal.json, jadi urutan bank TIDAK BOLEH berubah, hanya boleh ditambah di belakang.
   Halaman pribadi mengirimnya sebagai ?s=<bit base64url>&n=<nama>. */
window.RACIK=(async()=>{
 const [db,dq]=(window.KUIS_DB||"").split("?"),p=new URLSearchParams(location.search),h=location.hash.slice(1).toUpperCase(),kode=/^[A-Z2-9]{5}$/;
 const form=pesan=>{document.body.insertAdjacentHTML("beforeend",'<form id="masuk" style="position:fixed;inset:0;z-index:60;background:#0f3639;color:#fff;display:grid;place-content:center;gap:12px;padding:20px;font-size:18px"><h1 style="margin:0;font-size:34px">Test bareng</h1><label for="kd">Kode ruang</label><input id="kd" maxlength="5" autocomplete="off" autocapitalize="characters" style="font:inherit;font-size:24px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;min-height:54px;padding:8px 14px;border:0;border-radius:10px;background:#fff;color:#13282a;width:min(320px,86vw)"><p role="alert" style="margin:0;color:#ffb7ae;font-weight:700;max-width:320px"></p><button style="font:inherit;font-weight:800;min-height:54px;border:0;border-radius:10px;background:#ffe14d;color:#13282a">Masuk ruang</button></form>');
  const f=document.getElementById("masuk");f.querySelector("p").textContent=pesan;f.onsubmit=e=>{e.preventDefault();const c=f.kd.value.trim().toUpperCase();if(!kode.test(c)){f.querySelector("p").textContent="Kode terdiri dari 5 huruf atau angka.";return}location.hash=c;location.reload()};return new Promise(()=>{})};
 let bit=[],nama="",kunci="";
 if(kode.test(h)){
  let m;try{m=await (await fetch(`${db}/rooms/${h}/meta.json${dq?"?"+dq:""}`)).json()}catch(e){return form("Tidak bisa tersambung. Periksa internet lalu coba lagi.")}
  if(!m)return form("Ruang dengan kode itu tidak ditemukan.");
  m.quiz=m.quiz.replace(/![13]$/,""); // akhiran !1 / !3 = sudden death / 3 nyawa
  const o=/^pmp-kuis-([a-z0-9]+)-v\d+$/.exec(m.quiz);if(o){location.replace(`../${o[1]}/#${h}`);return new Promise(()=>{})}
  if(!m.quiz.startsWith("r1:"))return form("Kode itu untuk kuis lain.");kunci=m.quiz;
 }else if(p.get("s")){
  let b="";try{b=[...atob(p.get("s").replace(/-/g,"+").replace(/_/g,"/"))].map(c=>c.charCodeAt(0).toString(2).padStart(8,"0")).join("")}catch(e){return form("Link racikan tidak lengkap. Buka lagi dari halaman Racik kuis.")}
  b=b.replace(/0+$/,"");let t="";for(let i=0;i<b.length;i+=14)t+=String.fromCharCode(0x4E00+parseInt(b.slice(i,i+14).padEnd(14,"0"),2));
  kunci=("r1:"+t+":"+(p.get("n")||"Racikan").replace(/[^\p{L}\p{N} .,()+-]/gu,"")).slice(0,58).trim();
 }else return form("");
 const [,t,...n]=kunci.split(":");nama=n.join(":")||"Racikan";
 [...t].forEach((c,i)=>[...(c.charCodeAt(0)-0x4E00).toString(2).padStart(14,"0")].forEach((v,j)=>v==="1"&&bit.push(i*14+j)));
 let B;try{const r=await fetch("soal.json");if(!r.ok)throw 0;B=await r.json()}catch(e){return form("Soal gagal dimuat. Muat ulang halaman ini.")}
 const Q=bit.map(i=>B.soal[i]).filter(Boolean);if(!Q.length)return form("Racikan ini kosong.");
 /* urutan acak yang sama di semua peserta, dihitung dari isi racikan */
 let a=2166136261;for(const c of kunci)a=Math.imul(a^c.charCodeAt(0),16777619)>>>0;
 const acak=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 for(let i=Q.length-1;i>0;i--){const j=acak()*(i+1)|0;[Q[i],Q[j]]=[Q[j],Q[i]]}
 const sub=g=>Object.fromEntries(Object.entries(B.task[g]).filter(([k])=>Q.some(q=>q.l===k))),D={};[["1","People"],["2","Process"],["3","Business Environment"]].forEach(([k,v])=>{if(Q.some(q=>q.l[0]===k))D["D"+k]=v});
 return {Q,C:{key:kunci,mins:Math.max(1,Math.round(Q.length*4/3)),short:{id:nama,en:nama},h1:{id:nama,en:nama},intro:{id:`${Q.length} soal racikan. Progres tersimpan di browser ini.`,en:`${Q.length} questions from a custom set. Progress is saved in this browser.`},rem:{id:"Ingat:",en:"Remember:"},src:{id:"Bank soal",en:"Question bank"},L:{id:sub("id"),en:sub("en")},D:{id:D,en:D}}};
})();
