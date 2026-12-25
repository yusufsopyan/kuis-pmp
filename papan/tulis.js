// Format tulisan seperti di Trello (Markdown): tulis(teks) -> HTML aman, dan alat bantu untuk kotak ketik.
// Teks selalu di-escape; hanya tag buatan sendiri yang keluar, dan tautan hanya http(s).
const tulis=(()=>{
 const e=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
 function baris(s){const H=[],simpan=x=>`\u0001${H.push(x)-1}\u0001`,A=u=>simpan(`<a href="${e(u)}" target="_blank" rel="noopener noreferrer">`),Z=()=>simpan("</a>");
  s=s.replace(/`([^`]+)`/g,(_,x)=>simpan(`<code>${e(x)}</code>`)).replace(/\\([\\*_~`#\[\]()>+.\-])/g,(_,x)=>simpan(e(x)))
   .replace(/\[([^\[\]]+)\]\((https?:\/\/[^\s()]+(?:\([^\s()]*\)[^\s()]*)*)\)/gi,(_,t,u)=>u.includes("\u0001")?_:A(u)+t+Z())
   .replace(/https?:\/\/[^\s<>\u0001]+/gi,u=>{const x=u.match(/[.,;:!?)*_~'"\]]*$/)[0];u=u.slice(0,u.length-x.length);return A(u)+simpan(e(u))+Z()+x});
  return e(s).replace(/\*\*(?=\S)(.*?\S)\*\*(?!\*)/g,"<strong>$1</strong>").replace(/(^|[^\w])__(?=\S)(.*?\S)__(?!\w)/g,"$1<strong>$2</strong>")
   .replace(/~~(?=\S)(.*?\S)~~/g,"<s>$1</s>").replace(/\*(?=[^\s*])(.*?[^\s*])\*(?!\*)|\*([^\s*])\*/g,(_,a,b)=>`<em>${a??b}</em>`).replace(/(^|[^\w])_(?=[^\s_])(.*?[^\s_]|)_(?!\w)/g,"$1<em>$2</em>")
   .replace(/\u0001(\d+)\u0001/g,(_,n)=>H[n]??"")}
 const LI=/^(\s*)([-*+•]|\d{1,4}[.)])\s+(.*)$/,HR=/^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
 const dalam=s=>s.replace(/\t/g,"  ").match(/^\s*/)[0].length;
 function daftar(L,i){const d=dalam(L[i]),ol=/^\s*\d/.test(L[i]);let o="",n=parseInt(L[i].trim());
  while(i<L.length&&!HR.test(L[i])){const m=L[i].match(LI);if(!m||dalam(L[i])<d||/^\d/.test(m[2])!=ol&&dalam(L[i])<d+2)break;
   if(dalam(L[i])>=d+2){const[x,j]=daftar(L,i);o=o.replace(/<\/li>$/,"")+x+"</li>";i=j;continue}
   const t=m[3].match(/^\[([ xX])\]\s+(.*)$/);o+=t?`<li class="tk"><input type="checkbox" disabled${t[1]!=" "?" checked":""} aria-label="${t[1]!=" "?"Selesai":"Belum"}">${baris(t[2])}</li>`:`<li>${baris(m[3])}</li>`;i++}
  return[ol?`<ol start="${n}">${o}</ol>`:`<ul>${o}</ul>`,i]}
 return function blok(s,lv=0){const L=String(s??"").replace(/\u0001/g,"").split(/\r?\n/);let o="",p=[],i=0;const tutup=()=>{if(p.length)o+=`<p>${p.map(baris).join("<br>")}</p>`;p=[]};
  while(i<L.length){const x=L[i];let m;
   if(m=x.match(/^\s*```/)){tutup();const c=[];for(i++;i<L.length&&!/^\s*```/.test(L[i]);)c.push(L[i++]);i++;o+=`<pre>${e(c.join("\n"))}</pre>`}
   else if(m=x.match(/^\s{0,3}(#{1,6})\s+(.*?)\s*#*$/)){tutup();const n=m[1].length;o+=`<h${Math.min(6,n+2)} class="h${n}">${baris(m[2])}</h${Math.min(6,n+2)}>`;i++}
   else if(HR.test(x)){tutup();o+="<hr>";i++}
   else if(/^\s{0,3}>/.test(x)&&lv<4){tutup();const c=[];while(i<L.length&&/^\s{0,3}>/.test(L[i]))c.push(L[i++].replace(/^\s{0,3}>\s?/,""));o+=`<blockquote>${blok(c.join("\n"),lv+1)}</blockquote>`}
   else if(LI.test(x)){tutup();const[y,j]=daftar(L,i);o+=y;i=j}
   else{if(x.trim())p.push(x);else tutup();i++}}
  tutup();return o}
})();
const ALAT=[["b","Tebal","<b>B</b>","Ctrl+B"],["i","Miring","<i>I</i>","Ctrl+I"],["s","Coret","<s>S</s>","Ctrl+Shift+S"],["h","Judul, tekan lagi untuk ukuran lain","H"],["ul","Daftar berpoin","•&thinsp;–"],["ol","Daftar bernomor","1."],["q","Kutipan","”"],["c","Kode","&lt;/&gt;"],["a","Tautan","Tautan","Ctrl+K"]];
// Mengganti teks lewat execCommand supaya Ctrl+Z tetap jalan.
function ganti(t,a,b,s,x,y){t.focus();t.setSelectionRange(a,b);if(!(s?document.execCommand("insertText",false,s):a==b||document.execCommand("delete"))){t.setRangeText(s,a,b,"end");t.dispatchEvent(new Event("input",{bubbles:true}))}t.setSelectionRange(x,y??x)}
function format(t,k){const v=t.value;let a=t.selectionStart,b=t.selectionEnd;const w={b:"**",i:"*",s:"~~",c:"`"}[k];
 if(w){while(b>a&&/\s/.test(v[b-1]))b--;while(a<b&&/\s/.test(v[a]))a++;const s=v.slice(a,b),n=w.length,luar=v.slice(a-n,a)==w&&v.slice(b,b+n)==w&&!(k=="i"&&v[a-2]=="*"&&v[a-3]!="*");
  if(k=="c"&&s.includes("\n"))return ganti(t,a,b,"```\n"+s+"\n```",a+4,a+4+s.length);
  if(luar)return ganti(t,a-n,b+n,s,a-n,b-n);
  const z=s.split("\n").map(x=>{const m=x.match(/^(\s*(?:[-*+]\s+|\d+[.)]\s+|#+\s+|>\s*)?)(.*?)(\s*)$/);return m[2]?m[1]+w+m[2]+w+m[3]:x}).join("\n");
  return s?s.includes("\n")?ganti(t,a,b,z,a,a+z.length):ganti(t,a,b,w+s+w,a+n,b+n):ganti(t,a,b,w+w,a+n)}
 if(k=="a"){const s=v.slice(a,b);if(/^https?:\/\/\S+$/.test(s))return ganti(t,a,b,`[tautan](${s})`,a+1,a+7);const x=s||"teks tautan";return ganti(t,a,b,`[${x}](https://)`,a+x.length+3,a+x.length+11)}
 const p=v.lastIndexOf("\n",a-1)+1;let q=v.indexOf("\n",b>a&&v[b-1]=="\n"?b-1:b);if(q<0)q=v.length;const L=v.slice(p,q).split("\n"),kosong=/^(\s*)(?:[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+|>\s?|#{1,6}\s+)/;let o;
 if(k=="h"){const n=(L[0].match(/^(#{1,6})\s/)||["",""])[1].length,m=n>=3?0:n+1;o=L.map(x=>(m?"#".repeat(m)+" ":"")+x.replace(kosong,"$1").trimStart())}
 else{const r={ul:/^\s*[-*+]\s+/,ol:/^\s*\d+[.)]\s+/,q:/^\s*>/}[k],on=L.every(x=>r.test(x));o=L.map((x,j)=>on?x.replace(kosong,"$1"):x.replace(kosong,"$1").replace(/^\s*/,z=>z+{ul:"- ",ol:j+1+". ",q:"> "}[k]))}
 const s=o.join("\n");ganti(t,p,q,s,L.length>1?p:p+s.length,p+s.length)}
// Enter di dalam daftar meneruskan daftarnya; Enter di butir kosong mengakhirinya.
function terusDaftar(t){const a=t.selectionStart,v=t.value;if(a!=t.selectionEnd)return false;const p=v.lastIndexOf("\n",a-1)+1,m=v.slice(p,a).match(/^(\s*)([-*+]|(\d+)([.)])|>)(\s+)(\[[ xX]\]\s+)?(.*)$/);if(!m)return false;
 if(!m[7].trim()){ganti(t,p,a,"",p);return true}
 const s="\n"+m[1]+(m[3]?+m[3]+1+m[4]:m[2])+m[5]+(m[6]?"[ ] ":"");ganti(t,a,a,s,a+s.length);return true}
