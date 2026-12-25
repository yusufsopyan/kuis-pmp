// Semua gambar digambar dengan kode: latar papan (SCENES) dan motif sampul kartu (MOTIF).
const SCENES={
 sawah:{n:"Sawah pagi",deep:"#1f4a36",ac:"#1f6b45"},
 laut:{n:"Laut dan pinisi",deep:"#0c4a5e",ac:"#0b6680"},
 kota:{n:"Kota senja",deep:"#3b2350",ac:"#7a3565"},
 malam:{n:"Malam di gunung",deep:"#14203f",ac:"#2f4f9c"}
};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const sun=(x,y,r,c,g)=>`<circle cx="${x}" cy="${y}" r="${r*2.3}" fill="${g}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r*1.55}" fill="${g}" opacity=".4"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const cloud=(x,y,s,c,o=1)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><path d="M0 40C-6 22 14 12 28 20 34-2 68-6 78 14 92 4 114 12 112 30 130 28 134 44 122 48H8C2 48-1 45 0 40z"/></g>`;
const grad=(id,...c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map((x,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${x}"/>`).join("")}</linearGradient>`;
const palm=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C4-40 0-80 14-124" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="${c}">${[-165,-130,-60,-20,15,195].map(a=>`<path transform="translate(14 -124) rotate(${a})" d="M0 0C20-18 52-16 74 6 50-2 24 2 0 0z"/>`).join("")}</g></g>`;
const wave=(y,a,l,ph=0)=>{let p=`M-100 ${y}`;for(let x=-100+ph;x<1800;x+=l)p+=`Q${x+l/4} ${y-a} ${x+l/2} ${y}T${x+l} ${y}`;return p+`V1000H-100z`};
const DRAW={
 sawah(){
  const g=["#8fc26a","#6fb157","#559c4b","#3f8743","#2f733c","#256234"];let t="";
  g.forEach((c,i)=>{const y=560+i*68,b=70+i*8;
   t+=`<path d="M-20 ${y+b*.4}C260 ${y-b*.7} 520 ${y+b} 860 ${y+b*.2}S1380 ${y-b*.6} 1620 ${y+b*.3}V1000H-20z" fill="${c}"/><path d="M-20 ${y+b*.4}C260 ${y-b*.7} 520 ${y+b} 860 ${y+b*.2}S1380 ${y-b*.6} 1620 ${y+b*.3}" fill="none" stroke="#e6f3b4" stroke-opacity=".55" stroke-width="5"/>`;
   for(let k=1;k<3;k++)t+=`<path d="M-20 ${y+b*.4+k*17}C260 ${y-b*.7+k*17} 520 ${y+b+k*17} 860 ${y+b*.2+k*17}S1380 ${y-b*.6+k*17} 1620 ${y+b*.3+k*17}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>`});
  return `<defs>${grad("a","#7cc7d8","#c9e8d8","#fdeeb8")}${grad("b","#5c8fa6","#9cc3bd")}</defs><rect width="1600" height="1000" fill="url(#a)"/>${sun(1180,300,62,"#fff6cf","#ffe48a")}
  <path d="M180 620C420 560 560 380 690 236c14-12 26 6 42 4 18-2 24-16 40-2C910 380 1040 540 1330 620z" fill="url(#b)"/><path d="M690 236c14-12 26 6 42 4 18-2 24-16 40-2 130 142 250 300 540 382H800C790 460 740 330 690 236z" fill="#3f7288" opacity=".35"/>
  ${cloud(560,330,2.1,"#fff",.9)}${cloud(140,170,1.5,"#fff",.85)}${cloud(1320,150,1.3,"#fff",.8)}
  <path d="M-20 600C180 500 380 520 560 590S1200 480 1620 560V800H-20z" fill="#7fb58c"/>${t}${palm(170,690,1.5,"#1f5a34")}${palm(250,720,1.1,"#256234")}${palm(1430,680,1.6,"#1f5a34")}`},
 laut(){
  return `<defs>${grad("a","#58b7cf","#bfe6e0","#ffe3bf")}</defs><rect width="1600" height="1000" fill="url(#a)"/>${sun(420,430,70,"#fff4da","#ffd08a")}${cloud(900,150,2,"#fff",.9)}${cloud(180,130,1.3,"#fff",.8)}${cloud(1330,260,1.4,"#fff",.75)}
  <path d="M980 560C1080 470 1180 500 1250 450 1340 400 1440 500 1620 520V600H980z" fill="#6fb0a8"/><path d="M1250 450C1340 400 1440 500 1620 520V600H1290C1300 540 1290 490 1250 450z" fill="#4f9690"/>
  <path d="${wave(560,10,220)}" fill="#3aa3b5"/><path d="M330 572h180M300 596h240M350 620h140" stroke="#fff1cf" stroke-width="7" stroke-linecap="round" opacity=".7"/>
  <g transform="translate(700 610)"><path d="M-10 0H270C262 38 226 58 190 58H60C24 58-2 34-10 0z" fill="#6b3a22"/><path d="M-10 0H270L267 12H-7z" fill="#f2e3c4"/><path d="M80 0V-230M180 0V-200" stroke="#4d2917" stroke-width="7"/><path d="M76-222C30-150 10-70 4-14H76z" fill="#fff"/><path d="M86-222C130-150 146-80 148-14H86z" fill="#f3e6d2"/><path d="M186-192C226-130 244-70 248-14H186z" fill="#fff"/><path d="M80-230l34 10-34 10z" fill="#d6413b"/><path d="M80-220l34 0-34 10z" fill="#fff"/></g>
  <path d="${wave(668,14,260,40)}" fill="#1f8ba3"/><path d="${wave(750,16,300)}" fill="#15738d"/><path d="${wave(840,18,340,70)}" fill="#0f5d77"/><path d="${wave(930,16,300,20)}" fill="#0c4a5e"/>`},
 kota(){
  const r=rnd(77);let far="",near="",w="";
  for(let x=-10;x<1610;){const b=50+r()*60,h=140+r()*230;far+=`<rect x="${x}" y="${800-h}" width="${b}" height="${h+200}"/>`;x+=b+4}
  for(let x=-10;x<1610;){const b=80+r()*80,h=90+r()*210;if(x>700&&x<900){x+=b;continue}near+=`<path d="M${x} 1000V${840-h}h${b*.5}l${b*.5} ${r()>.5?0:-22}V1000z"/>`;
   for(let yy=862-h;yy<960;yy+=30)for(let xx=x+12;xx<x+b-14;xx+=22)if(r()>.55)w+=`<rect x="${xx}" y="${yy}" width="10" height="14"/>`;x+=b+6}
  return `<defs>${grad("a","#43346e","#a34a78","#f0846a","#ffc98a")}</defs><rect width="1600" height="1000" fill="url(#a)"/>${sun(1090,560,92,"#ffe9b8","#ffb277")}${cloud(200,210,2,"#f7b0a0",.55)}${cloud(1240,170,1.7,"#f7b0a0",.5)}${cloud(620,330,1.4,"#ffd2b0",.5)}
  <g fill="#84426f">${far}</g><g fill="#5a2f5f"><path d="M784 1000V470h32V1000z"/><path d="M730 700h140l-24 34h-92zM770 470h60l-10-22h-40z"/></g><path d="M800 392c20 24 16 40 8 56h-16c-10-18-8-34 8-56z" fill="#ffd66e"/>
  <g fill="#3b2350">${near}</g><g fill="#ffd98a" opacity=".85">${w}</g><rect y="960" width="1600" height="40" fill="#2b193c"/>`},
 malam(){
  const r=rnd(31);let s="";for(let i=0;i<150;i++)s+=`<circle cx="${r()*1600|0}" cy="${r()*560|0}" r="${(1+r()*2.2).toFixed(1)}" opacity="${(.4+r()*.6).toFixed(2)}"/>`;
  let p="";for(let i=0;i<46;i++){const x=i*36-10+r()*14,h=70+r()*90,y=900+Math.sin(i/5)*24;p+=`<path d="M${x} ${y-h}l${h*.26} ${h}h-${h*.52}z"/>`}
  const tent=`<g transform="translate(980 838)"><path d="M0 0L70-92 140 0z" fill="#f08a3c"/><path d="M70-92L140 0H96z" fill="#c9622a"/><path d="M52 0L70-60 88 0z" fill="#ffe9a8"/></g>`;
  return `<defs>${grad("a","#0f1a38","#24407a","#5d7fb3")}</defs><rect width="1600" height="1000" fill="url(#a)"/><g fill="#fff">${s}</g><circle cx="1220" cy="210" r="150" fill="#cfe0ff" opacity=".12"/><circle cx="1220" cy="210" r="74" fill="#fdf6dc"/><circle cx="1196" cy="190" r="13" fill="#e8dfbd"/><circle cx="1240" cy="232" r="19" fill="#e8dfbd"/>
  <path d="M-20 760L240 430 380 580 620 300 860 610 1040 470 1300 720 1460 600 1620 740V1000H-20z" fill="#3a5a94"/><path d="M620 300L700 403 652 440 618 400 580 436 548 384zM240 430L292 486 250 506 214 494 196 486z" fill="#e8f0ff"/><path d="M620 300L860 610 1040 830H700z" fill="#1f3666" opacity=".45"/>
  <path d="M-20 800C220 700 460 760 700 800S1240 720 1620 800V1000H-20z" fill="#223a6b"/><path d="M-20 870C300 800 640 850 900 840S1400 830 1620 880V1000H-20z" fill="#182a52"/>${tent}<g fill="#0f1c3b">${p}</g><rect y="920" width="1600" height="80" fill="#0f1c3b"/>`}
};
const memo={};
const sceneURL=k=>memo[k]??=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice">${DRAW[k]()}</svg>`)}")`;

// Warna: [nama, warna penuh, warna muda, tinta di atas warna muda]. Urutan tetap, karena nomor ini yang disimpan.
const WARNA=[["Merah","#cf3a3a","#fbdedb","#8f1f1f"],["Oranye","#ef8a2e","#fde6cd","#8a4308"],["Kuning","#f4bf2a","#fdf0c0","#6d4f00"],["Hijau","#25854c","#d5f0dd","#135a30"],["Toska","#0e7f88","#cdeef0","#07565d"],["Biru","#2a6bd0","#d9e7fc","#184894"],["Ungu","#7650c4","#e8dffa","#4f2f96"],["Merah muda","#cf3c84","#fbdcea","#8d1d55"],["Cokelat","#7a5230","#efe2d6","#573617"],["Abu baja","#56657a","#e1e7ee","#33404f"]];
const GELAP="#1c2430";const onC=i=>i==1||i==2?GELAP:"#fff";
const lens=(x,y,a)=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M0-3C12-14 12-34 0-44-12-34-12-14 0-3z"/>`;
const pat=(w,h,b)=>`<defs><pattern id="p" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${b}</pattern></defs><rect width="400" height="130" fill="url(#p)"/>`;
const MOTIF={
 kawung:["Kawung",(a,b)=>pat(80,80,`<g fill="${b}">${[45,135,225,315].map(r=>lens(40,40,r)).join("")}</g><g fill="${a}">${[[40,40,45],[40,40,135],[40,40,225],[40,40,315]].map(([x,y,r])=>`<circle transform="rotate(${r} 40 40)" cx="40" cy="17" r="3.5"/>`).join("")}</g><circle cx="40" cy="40" r="4" fill="${b}"/><circle cx="0" cy="0" r="5" fill="${b}"/><circle cx="80" cy="0" r="5" fill="${b}"/><circle cx="0" cy="80" r="5" fill="${b}"/><circle cx="80" cy="80" r="5" fill="${b}"/>`)],
 parang:["Parang",(a,b)=>`<defs><pattern id="p" width="46" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M4 60C4 40 30 44 30 22 30 8 12 8 12 20 12 28 22 28 22 21" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/><path d="M42 0V60" stroke="${b}" stroke-width="3" stroke-dasharray="6 6"/></pattern></defs><rect width="400" height="130" fill="url(#p)"/>`],
 mega:["Mega mendung",(a,b)=>[[70,96,1.25],[250,70,1.5],[372,120,1.1],[160,24,.8]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${b}" stroke-width="5">${[1,.72,.45].map((k,i)=>`<path transform="scale(${k})" opacity="${1-i*.2}" d="M-62 26C-84 6-58-18-40-8-36-36 0-42 10-20 28-36 58-18 48 4 70 6 68 28 50 28z"/>`).join("")}</g>`).join("")],
 bukit:["Bukit",(a,b)=>`<circle cx="300" cy="46" r="24" fill="${b}"/><path d="M0 130V88C60 40 110 60 160 92 220 40 300 60 400 104V130z" fill="${b}" opacity=".45"/><path d="M0 130V108C90 76 170 124 250 104S360 88 400 100V130z" fill="${b}" opacity=".75"/>`],
 ombak:["Ombak",(a,b)=>[0,1,2,3].map(i=>`<path d="M${-40+i*14} ${40+i*26}${"q15-22 30 0t30 0".repeat(8)}" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round" opacity="${1-i*.17}"/>`).join("")],
 daun:["Daun",(a,b)=>pat(76,62,`<g fill="${b}"><path d="M10 50C6 22 28 8 48 8 50 32 34 52 10 50z"/><circle cx="64" cy="46" r="5"/></g><path d="M12 48L40 16" stroke="${a}" stroke-width="3"/>`)]
};
const coverSVG=v=>{const [m,c]=String(v).split("-"),w=WARNA[+c]||WARNA[5],f=MOTIF[m]||MOTIF.bukit;return `<svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="130" fill="${w[1]}"/>${f[1](w[1],w[2]).replace(/id="p"|#p\)/g,s=>s[0]=="i"?`id="p${m}${+c}"`:`#p${m}${+c})`)}</svg>`};
