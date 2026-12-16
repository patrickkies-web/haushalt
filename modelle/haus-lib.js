/* Gemeinsame Grundlage für das Hausmodell und die Einzelraum-Modelle.
   Ein Raum wird hier einmal beschrieben (Hülle + Details) und von jeder Seite genutzt,
   die ihn zeigt. Maße in mm: x ab Innenseite Wand C Richtung Wand B, y ab Innenseite
   Wand A (Fenster) Richtung Wand D (Tür), z ab Fußboden EG. Werte mit * sind Annahmen. */
(function(){
window.HausModell=function(cfg){
const S=0.001,host=cfg.el,cm=v=>(Math.round(v)/10).toFixed(1).replace('.',',');
// ---------- Maße ----------
const HE=2600,DH=2000,CP=32,BH=215,FB=83,HO=2500,ZT=HE+CP,ZO=ZT+BH,FO=ZO+FB,TE=240,TO=121,TA=240,TI=121;
const LC=1210+928+1844,WD=1102+930+714+267,Bx=y=>3000+(WD-3000)*y/LC,KY=LC-310,DB0=710,DB1=KY-408;
const PO=[[0,0],[2998,0],[2998,3670],[2740,3670],[2740,3992],[0,4000]];
const JB2=[[7,82,25,86],[822,919,833,930],[1615,1714,1623,1722],[2412,2509,2413,2513],[2917,2976,2929,2990]],YM=2000,JBL=['7,5 / 6,1','9,7','9,9','9,7 / 10,0','5,9 / 6,1'];
const bfx=(i,y,k)=>{const j=JB2[i],t=y/YM;let v;if(t<=1)v=j[k]+(j[k+2]-j[k])*t;else{const c=((j[2]+j[3])-(j[0]+j[1]))/2;v=j[k+2]+c*(t-1)}return Math.max(0,Math.min(2998,v))};
// ---------- Szene ----------
host.style.position='relative';
const ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));ren.outputEncoding=THREE.sRGBEncoding;host.appendChild(ren.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,0.01,80);
scene.add(new THREE.HemisphereLight(0xffffff,0x8f877a,0.62));const dl=new THREE.DirectionalLight(0xffffff,0.62);dl.position.set(-4,7,6);scene.add(dl);const dl2=new THREE.DirectionalLight(0xffffff,0.18);dl2.position.set(5,3,-4);scene.add(dl2);
const V=(x,y,z)=>new THREE.Vector3(x*S,z*S,y*S),M=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const MT={wE:M(0xd8d0c2,{transparent:true}),wO:M(0xe4ded3,{transparent:true}),kam:M(0xbdb3a3,{transparent:true}),glas:M(0x9cc3da,{transparent:true,opacity:0.4,depthWrite:false}),
 fob:M(0xb3a999),put:M(0xf0ede6,{transparent:true,opacity:0.55,depthWrite:false}),bal:M(0xb07f45),auf:M(0xc9c0b2,{transparent:true,opacity:0.75}),
 vor:M(0xe4e0d8),ker:M(0xffffff),nuss:M(0x7a5236),rin:M(0x9a8a72),rohr:M(0x9aa3a8),sch:M(0xe4e0d8,{transparent:true,opacity:0.35,depthWrite:false}),kl:M(0x9a5038,{transparent:true}),gk:M(0xf7f6f2,{transparent:true,opacity:0.55,depthWrite:false})};
const WALLS=[],LW=[],WMAT=[MT.wE,MT.wO,MT.kam,MT.kl],EM=new THREE.LineBasicMaterial({color:0x5f574c,transparent:true,opacity:0.5});
const tag=(o,t)=>{o.userData.t=t;if(o.material!==MT.glas)o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,25),EM));return o};
function boxm(g,x0,x1,y0,y1,z0,z1,m,t){const o=new THREE.Mesh(new THREE.BoxGeometry((x1-x0)*S,(z1-z0)*S,(y1-y0)*S),m);o.position.copy(V((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));g.add(o);return tag(o,t||'')}
function poly(g,pts,z0,z1,m,t){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0]*S,p[1]*S):s.moveTo(p[0]*S,p[1]*S));const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:(z1-z0)*S,bevelEnabled:false}),m);o.rotation.x=Math.PI/2;o.position.y=z1*S;g.add(o);return tag(o,t||'')}
function cyl(g,x,y,z0,z1,rx,ry,m,t,rot){const o=new THREE.Mesh(new THREE.CylinderGeometry(1,1,(z1-z0)*S,40),m);o.scale.set(rx*S,1,ry*S);o.position.copy(V(x,y,(z0+z1)/2));if(rot)o.rotation.y=-rot;g.add(o);return tag(o,t||'')}
function wall(g,a,b,th,z0,z1,ops,m,t,cen){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),u=[dx/L,dy/L];let n=[u[1],-u[0]];const c=cen||[1500,2000],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if((mx+n[0]*10-c[0])**2+(my+n[1]*10-c[1])**2<(mx-c[0])**2+(my-c[1])**2)n=[-n[0],-n[1]];
 const pcs=[];let s=-th;(ops||[]).slice().sort((p,q)=>p[0]-q[0]).forEach(([s0,s1,zb,zt,gl])=>{if(s0>s)pcs.push([s,s0,z0,z1]);if(zb>z0)pcs.push([s0,s1,z0,zb]);if(zt<z1)pcs.push([s0,s1,zt,z1]);s=s1;
  if(gl){const o=new THREE.Mesh(new THREE.BoxGeometry((s1-s0)*S,(zt-zb)*S,10*S),MT.glas),sm=(s0+s1)/2;o.position.copy(V(a[0]+u[0]*sm+n[0]*th*0.5,a[1]+u[1]*sm+n[1]*th*0.5,(zb+zt)/2));o.rotation.y=-Math.atan2(u[1],u[0]);tag(o,gl);g.add(o)}});
 pcs.push([s,L+th,z0,z1]);
 pcs.forEach(([s0,s1,za,zb])=>{if(s1-s0<1||zb-za<1)return;const o=new THREE.Mesh(new THREE.BoxGeometry((s1-s0)*S,(zb-za)*S,th*S),m),sm=(s0+s1)/2;o.position.copy(V(a[0]+u[0]*sm+n[0]*th/2,a[1]+u[1]*sm+n[1]*th/2,(za+zb)/2));o.rotation.y=-Math.atan2(u[1],u[0]);tag(o,t);g.add(o);WALLS.push({o,n,p:[mx,my]})})}
function wall2(g,a,b,z0,z1,ops,m,t,cen,air){const ag=air||70;wall(g,a,b,120,z0,z1,ops,m,t+' · innere Schale Sandstein 12 (zweischalig: Sandstein 12 + Luftschicht '+ag/10+' + Klinker 12)',cen);const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),u=[dx/L,dy/L];let n=[u[1],-u[0]];const c=cen||[1500,2000],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if((mx+n[0]*10-c[0])**2+(my+n[1]*10-c[1])**2<(mx-c[0])**2+(my-c[1])**2)n=[-n[0],-n[1]];const o=120+ag,a2=[a[0]+n[0]*o-u[0]*o,a[1]+n[1]*o-u[1]*o],b2=[b[0]+n[0]*o+u[0]*o,b[1]+n[1]*o+u[1]*o];wall(g,a2,b2,120,z0,z1,(ops||[]).map(q=>[q[0]+o,q[1]+o,q[2],q[3],null]),MT.kl,t+' · Vorsatzschale Klinker 12 vor '+ag/10+' cm Luftschicht',c)}
function skq(g,fa,fb,y0,y1,z0,z1,m,t){const ys=[y0];if(y0<YM&&y1>YM)ys.push(YM);ys.push(y1);for(let k=0;k<ys.length-1;k++){const a=ys[k],b=ys[k+1];poly(g,[[fa(a),a],[fb(a),a],[fb(b),b],[fa(b),b]],z0,z1,m,t)}}
function lab(g,txt,x,y,z,sc){const c=document.createElement('canvas'),f=34,k=c.getContext('2d');k.font=f+'px sans-serif';const w=Math.ceil(k.measureText(txt).width)+22;c.width=w;c.height=f+16;const q=c.getContext('2d');q.fillStyle='rgba(255,255,255,0.94)';q.fillRect(0,0,w,c.height);q.strokeStyle='#888';q.strokeRect(0.5,0.5,w-1,c.height-1);q.fillStyle='#1f1f1f';q.font=f+'px sans-serif';q.textBaseline='middle';q.fillText(txt,11,c.height/2);
 const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false}));const h=(sc||1)*0.17;sp.scale.set(h*w/c.height,h,1);sp.position.copy(V(x,y,z));sp.renderOrder=9;g.add(sp);return sp}
// ---------- Durchbruch Büro/Kinderzimmer zumauern: Porenbeton-Planstein PP4 600 × 115 × 249 im Verband ----------
const ytPlan=W=>{const Ho=HE-685,KM=15,TJ=15,R=250,SH=249,n=Math.floor((Ho-KM-TJ)/R),ht=Ho-KM-TJ-n*R,L=[];
 const mk=f=>{const p=[f];let s=f;while(W-s>600){p.push(600);s+=600}const r=W-s;if(r<115)return r===0?p:null;p.push(r);return p},jn=p=>{let s=0;return p.slice(0,-1).map(v=>s+=v)};
 let best=null;[600,500,450,400,350,300,250,200].forEach(fa=>[300,250,350,200,400,450,150,500].forEach(fb=>{const A=mk(fa),B=mk(fb);if(!A||!B)return;let o=1e9;jn(A).forEach(i=>jn(B).forEach(j=>{o=Math.min(o,Math.abs(i-j))}));const sc=Math.min(o,300)*10-A.filter(v=>v!==600).length-B.filter(v=>v!==600).length;if(!best||sc>best.sc)best={A,B,sc}}));
 for(let k=0;k<=n;k++){const b=k%2===1,p=(b?best.B:best.A).slice(),js=jn(p);L.push({k,b,p,js,z0:KM+k*R,h:k<n?SH:ht})}
 let ov=1e9;for(let k=1;k<L.length;k++)L[k].js.forEach(j=>L[k-1].js.forEach(i=>{ov=Math.min(ov,Math.abs(i-j))}));
 let full=0,vol=0;const cut=[];L.forEach(l=>l.p.forEach(v=>{vol+=(v-1)*115*l.h/1e9;if(l.k===n)full++;else if(v===600)full++;else cut.push(v-1)}));
 const bars=[];cut.sort((a,b)=>b-a).forEach(c=>{const i=bars.findIndex(r=>r.reduce((t,v)=>t+v+2,0)+c<=601);if(i>=0)bars[i].push(c);else bars.push([c])});
 const need=full+bars.length,res=W>2000?3:2,dbm=Math.ceil(need*15/78),nm=Math.round(W*115*(KM+TJ)/1e6*10)/10,RHO=11.5/(0.599*0.115*0.249),kgS=Math.round(vol*RHO),kgM=Math.round(nm*1.8+dbm),kg=kgS+kgM;
 return{W,Ho,KM,TJ,n,ht,L,ov,need,res,bars,dbm,nm,kgS,kgM,kg,kgBuy:Math.round((need+res)*11.5),qm:Math.round(kg/(W/1000))}};
const YTV={ganz:{n:'Ganz zumauern',y0:DB0,y1:DB1,fr:0},mitte:{n:'Bis zur Mitte (Kaminseite)',y0:DB1-Math.round((DB1-DB0)/2),y1:DB1,fr:1},m120:{n:'1,20 m (Kaminseite)',y0:DB1-1200,y1:DB1,fr:1}};
Object.values(YTV).forEach(v=>{v.P=ytPlan(v.y1-v.y0)});
let YTK='ganz';const YTR={};
function ytDraw(){if(!YTR.d)return;if(YTR.g){YTR.d.remove(YTR.g);YTR.m.remove(YTR.l)}const g=new THREE.Group(),lg=new THREE.Group();YTR.d.add(g);YTR.m.add(lg);YTR.g=g;YTR.l=lg;
 const v=YTV[YTK],P=v.P,D0=v.y0,D1=v.y1,yf=M(0xf6f4ee),yc=M(0xf0d49a),mo=M(0x9b968c),fa=M(0x7d8a96),ek=M(0x3f8f5a),xa=y=>Bx(y)+3,xb=y=>Bx(y)+118;
 boxm(g,xa(D0),xb(D0),D0,D1,0,P.KM,mo,'Kimmschicht Normalmörtel ≈ 1,5 cm unter der 1. Lage: Höhenausgleich, waagerecht abziehen');
 P.L.forEach(l=>{let pos=0;l.p.forEach((w,i)=>{const y0=D0+pos,y1=D0+pos+w-1,top=l.k===P.n,cut=w!==600;
   boxm(g,xa(y0),xb(y0),y0,y1,l.z0,l.z0+l.h,cut||top?yc:yf,'Lage '+(l.k+1)+' ('+(l.b?'B':'A')+'), Stein '+(i+1)+' von '+l.p.length+(v.fr?' (Stein 1 = freie Kante)':'')+': '+(cut?'Passstück '+cm(w-1)+' cm lang':'ganzer Planstein 59,9 cm')+(top?', auf '+cm(l.h)+' cm Höhe geschnitten':', 24,9 hoch')+' · '+(Math.round((w-1)*115*l.h/1e9*11.5/(0.599*0.115*0.249)*10)/10).toString().replace('.',',')+' kg');pos+=w});
   lab(lg,'Lage '+(l.k+1)+' '+(l.b?'B':'A'),Bx(D0)-60,D0+120,l.z0+l.h/2,0.4);
   if(l.b){const an=v.fr?[[D1-250,D1]]:[[D0,D0+250],[D1-250,D1]];an.forEach(([a,c])=>boxm(g,xa(a)+46,xa(a)+69,a,c,l.z0-1.5,l.z0,fa,'Flachanker Edelstahl in der Lagerfuge unter Lage '+(l.k+1)+': mit 2 Dübeln an die Leibung (Sandstein), 25 cm ins neue Mauerwerk'))}});
 boxm(g,xa(D0),xb(D0),D0,D1,P.Ho-P.TJ,P.Ho,mo,'Oberste Fuge ≈ 1,5 cm: Mauermörtel satt unter den Sturz stopfen, damit die Wand unter dem Trägerende wieder trägt und oben gehalten ist');
 if(v.fr){[xa(D0)-4,xb(D0)].forEach(x=>boxm(g,x,x+4,D0-2,D0+18,P.KM,P.Ho-P.TJ,ek,'Freie Kante: Eckschutzschiene im Putz, beidseitig'));lab(lg,'Restöffnung '+cm(D0-DB0)+' · freie Kante',Bx(DB0)-80,(DB0+D0)/2,1100,0.5)}
 lab(lg,v.n+': '+P.need+' Plansteine + '+P.res+' Reserve · eingebaut ≈ '+P.kg+' kg · gelb = Passstück',Bx(D0)-80,(D0+D1)/2,P.Ho+120,0.55)}
// ---------- Räume: Hülle (h), Details (d), Maße (m) ----------// ---------- Räume: Hülle (h), Details (d), Maße (m) ----------
const has=k=>(cfg.rooms||['eg','kind','kueche','decke','bad']).includes(k);
const ROOMS={
 eg:{name:'EG: Büro (unter dem Bad)',build(h,d,m){
  const PE=[[0,0],[3000,0],[Bx(LC),LC],[0,LC]];
  poly(h,PE,-60,0,MT.fob,'Fußboden Büro (Aufbau nicht aufgemessen)');
  wall2(h,[0,0],[3000,0],0,ZT,[[680,2290,837,HE-290,'Fenster Büro: 161,0 breit, Brüstung 83,7, Oberkante 29,0 unter der Decke']],MT.wE,'Wand A Büro (Fensterwand): 68,0 + Fenster 161,0 + 71,0 = 300,0');
  wall(h,[0,LC],[0,0],TI,0,ZT,[[LC-2138,LC-1210,0,HE-660,null]],MT.wE,'Wand Büro / Küche, 12,1: Büroseite 121,0 + Tür 92,8 + 184,4 = 398,2; Küchenseite 121,0 + Tür + 223,4; Türsturz 66 unter der Decke');
  wall(h,[0,LC],[Bx(LC)-267,LC],TI,0,ZT,[[1102,2032,0,HE-680,null]],MT.wE,'Wand D Büro: 110,2 + Tür 93,0 + 71,4 bis Kamin · Dicke 12,1 * · Türsturz 68 unter der Decke *');
  wall(h,[3000,0],[Bx(LC),LC],TI,0,ZT,[[DB0,DB1,0,HE-685,null]],MT.wE,'Wand Büro / Kinderzimmer, 12,1: 71,0 + Durchbruch ≈ '+cm(DB1-DB0)+' * + 40,8 + Kamin 31,0');
  wall(h,[Bx(LC)-267,LC],[Bx(LC),LC],TI,0,ZT,[],MT.wE,'Wand D Büro hinter dem Kamin');
  poly(h,[[Bx(KY)-267,KY],[Bx(KY),KY],[Bx(LC),LC],[Bx(LC)-267,LC]],0,ZT,MT.kam,'Kamin im Büro: 26,7 breit, 31,0 tief');
  poly(d,PE,HE-180-13,HE-180,MT.gk,'Neue Decke Büro: GK 12,5 auf CD 60/27, abgehängt durch den alten Putz; Unterkante 18,0 unter dem alten Putz (aus dem Badmodell)');boxm(d,0,335,0,LC,HE-232,HE-178-13,MT.gk,'Koffer an der Wand zur Küche für die Sammelleitung DN 110: 33,5 breit, 23,2 unter dem alten Putz');lab(d,'Neue Decke 17,8 unter dem alten Putz, Koffer 23,2',1500,2000,HE-400,0.7);
  const WN={A:[[0,-1],[1500,0]],B:[[1,0],[3000,2000]],C:[[-1,0],[0,2000]],D:[[0,1],[1500,LC]]},L=(t,x,y,z,w)=>{const sp=lab(m,t,x,y,z,0.6);if(w){sp.userData.w=WN[w];LW.push(sp)}return sp};
  L('Wand A 300,0',1500,60,HE+150,'A');L('Fenster 161,0',1485,60,HE-150,'A');L('Brüstung 83,7',1485,60,700,'A');
  L('Wand C 398,2',60,LC/2+600,HE+150,'C');L('Tür 92,8, Sturz 66 unter Decke',60,LC-1674,HE-560,'C');
  L('Wand D 301,3',1300,LC-60,HE+150,'D');L('Tür 93,0, Sturz 68 unter Decke *',1567,LC-60,HE-580,'D');
  L('Durchbruch ≈ '+cm(DB1-DB0)+' * × '+cm(HE-685)+' *',2940,(DB0+DB1)/2,HE-500,'B');L('Kamin 26,7 × 31,0',Bx(KY)-140,KY-60,HE-300,'B');
  L('Raumhöhe '+cm(HE)+' *',300,300,HE/2);
  YTR.d=d;YTR.m=m;ytDraw()}},
 kind:{name:'EG: Kinderzimmer (rechts vom Büro)',build(h,d,m){
  const LK=3980,K0=y=>Bx(y)+TI,K1=y=>K0(y)+3610,cK=[K0(2000)+1805,2000],PK=[[K0(0),0],[K1(0),0],[K1(LK),LK],[K0(LK),LK]];
  poly(h,PK,-60,0,MT.fob,'Fußboden Kinderzimmer (Höhe wie Büro angenommen)');
  if(!has('eg'))wall(h,[3000,0],[Bx(LC),LC],TI,0,ZT,[[DB0,DB1,0,HE-685,null]],MT.wE,'Wand Büro / Kinderzimmer, 12,1, mit Durchbruch',[1500,2000]);
  wall2(h,[K0(0),0],[K1(0),0],0,ZT,[],MT.wE,'Kinderzimmer Außenwand ohne Fenster, 361,0',cK);
  wall2(h,[K1(0),0],[K1(LK),LK],0,ZT,[[710,3285,680,HE-180,'Fenster Kinderzimmer: 257,5 breit, Brüstung 68,0, Oberkante 18,0 unter der Decke']],MT.wE,'Kinderzimmer Fensterwand: 71,0 + Fenster 257,5 + 69,5 = 398,0',cK);
  wall(h,[K0(LK),LK],[K1(LK),LK],TI,0,ZT,[[780,1710,0,HE-680,null]],MT.wE,'Kinderzimmer Wand mit Tür, 12,1: 78,0 + Tür 93,0 + 190,0 = 361,0 (Türsturz wie Büro *)',cK);
  poly(h,PK,HE,ZT,MT.put,'Decke Kinderzimmer (Höhe wie Büro angenommen)');
  lab(m,'Kinderzimmer 361,0 × 398,0',cK[0],cK[1],HE+150,0.75);lab(m,'Fenster 257,5',K1(2000)-60,1997,HE-100,0.6);lab(m,'Brüstung 68,0',K1(2000)-60,1997,500,0.6);lab(m,'Fenster 18,0 unter Decke',K1(2000)-60,1997,HE+40,0.6);lab(m,'Wand 71,0',K1(355)-60,355,1500,0.55);lab(m,'Wand 69,5',K1(3630)-60,3630,1500,0.55);
  lab(m,'Tür 93,0',K0(LK)+1245,LK-60,HE-560,0.6);lab(m,'Wand 78,0',K0(LK)+390,LK-60,1500,0.55);lab(m,'Wand 190,0',K0(LK)+2660,LK-60,1500,0.55);lab(m,'Außenwand 361,0, ohne Fenster',cK[0],60,1500,0.6);lab(m,'Außenwand 31 = Sandstein 12 + Luft 7 + Klinker 12',cK[0],60,HE-200,0.55)}},
 kueche:{name:'EG: Küche (links vom Büro)',build(h,d,m){
  const Q0=[-TI,0],Q1=[-TI-3610,0],Q2=[-TI-3610,4355],Q3=[-TI,4372],cQ=[-TI-1805,2186],PQ=[Q0,Q1,Q2,Q3];
  poly(h,PQ,-60,0,MT.fob,'Fußboden Küche (Höhe wie Büro angenommen)');
  if(!has('eg'))wall(h,[0,LC],[0,0],TI,0,ZT,[[LC-2138,LC-1210,0,HE-660,null]],MT.wE,'Wand Büro / Küche, 12,1, mit Tür',[1500,2000]);
  wall(h,[-TI,4372],[-TI,LC],TI,0,ZT,[],MT.wE,'Wand Küche, Verlängerung hinter dem Büro (12,1 *)',cQ);
  wall2(h,Q0,Q1,0,ZT,[[877,2477,820,HE-230,'Fenster Küche: 160,0 breit, Brüstung 82,0, Oberkante 23,0 unter der Decke']],MT.wE,'Küche Wand A (Fensterwand): 113,3 + Fenster 160,0 + 87,7 = 361,0',cQ);
  wall(h,Q3,Q2,TI,0,ZT,[[900,1830,0,HE-680,null]],MT.wE,'Küche Wand gegenüber dem Fenster, 12,1 *: 90,0 + Tür 93,0 + 179,0 = 362,0 (Fensterwand 361,0); Türsturz 68 unter der Decke',cQ);
  wall2(h,Q1,Q2,0,ZT,[],MT.wE,'Küche Außenwand gegenüber der Bürotür, 435,5',cQ,60);
  poly(h,PQ,HE,ZT,MT.put,'Decke Küche (Höhe wie Büro angenommen)');
  lab(m,'Küche 361,0 × 437,2 / 435,5',cQ[0],cQ[1],HE+150,0.75);lab(m,'Fenster 160,0',-TI-1677,60,HE-100,0.6);lab(m,'Brüstung 82,0',-TI-1677,60,500,0.6);lab(m,'Fenster 23,0 unter Decke',-TI-1677,60,HE+40,0.6);lab(m,'Wand 113,3',-TI-3043,60,1500,0.55);lab(m,'Wand 87,7',-TI-438,60,1500,0.55);
  lab(m,'Tür zum Büro 92,8, Sturz 66 unter Decke',-TI-60,1674,HE-560,0.6);lab(m,'Wand 121,0',-TI-60,605,1500,0.55);lab(m,'Wand 223,4',-TI-60,3255,1500,0.55);
  lab(m,'Tür 93,0, Sturz 68 unter Decke',-TI-1365,4300,HE-560,0.6);lab(m,'Wand 90,0',-TI-450,4310,1500,0.55);lab(m,'Wand 179,0',-TI-2720,4300,1500,0.55);lab(m,'Außenwand 435,5 (12 + 6 + 12)',-TI-3550,2180,1500,0.6)}},
 decke:{name:'Decke EG / Bad: Putz und Balken',build(h,d,m){
  poly(h,[[0,0],[3000,0],[Bx(KY),KY],[Bx(KY)-267,KY],[Bx(KY)-267,LC],[0,LC]],HE,ZT,MT.put,'Alte Putzdecke (bleibt): Latten 1,7 × 1,7 cm quer zu den Balken (gemessen), Putz; Dicke 3,2 (1,5 Putz unter den Latten *)');
  JB2.forEach((j,i)=>{const ye=i===4?3670:3996;skq(h,y=>bfx(i,y,0),y=>bfx(i,y,1),0,ye,ZT,ZO,MT.bal,'Holzbalken '+(i+1)+', Breite an Wand A / Mitte '+JBL[i]+' cm, Höhe 21,5 cm')});
  lab(m,'Balken 21,5 hoch',1500,600,ZO+100,0.75)}},
 bad:{name:'OG: Bad',build(h,d,m){
  poly(h,PO,ZO,FO,MT.auf,'Bodenaufbau Bad 8,3 cm: Latten, Dielen, Ausgleich, Heizplatte, DITRA, Fliese');
  wall2(h,[0,0],[2998,0],ZT,FO+HO,[[700,2290,FO+848,FO+HO-320,'Fenster Bad: 159,0 breit, Brüstung 84,8']],MT.wO,'Wand A Bad (Fensterwand)');
  wall(h,[2998,0],[2998,3992],TO,ZT,FO+HO,[],MT.wO,'Wand B Bad, Sandstein 12,1');
  wall(h,[0,4000],[0,0],TO,ZT,FO+HO,[],MT.wO,'Wand C Bad, Sandstein 12,1');
  wall(h,[0,4000],[2998,3992],TO,ZT,FO+HO,[[1225,2141,FO,FO+2066,null]],MT.wO,'Wand D Bad, Sandstein 12,1, Tür 91,6');
  poly(h,[[2740,3670],[2998,3670],[2998,3992],[2740,3992]],ZT,FO+HO,MT.kam,'Kamin Bad: 25,8 × 32,2, Sandstein 12,1; Zug ≈ 13,7 × 20,1 *');
  // Details (vereinfacht aus dem Badmodell, Alternative 3)
  const F=FO,yw=1474,FWC=231,VX=216,GX=1206,WB=2810,SH=2300,TW0=2150;
  boxm(d,0,FWC,yw-450,TW0,F,F+1200,MT.vor,'WC-Vorwand 23,1 tief, 1,20 hoch, mit Geberit Duofix');
  boxm(d,0,GX+10,TW0,SH,F,F+HO,MT.vor,'Trennwand WC / Dusche 15 cm');
  boxm(d,0,VX,SH,3992,F,F+HO,MT.vor,'Duschvorwand 21,6 mit Nische und iBox');
  boxm(d,WB,2998,0,3670,F,F+HO,MT.vor,'Wand B: Vorwand 18,8, raumhoch');
  boxm(d,FWC,FWC+540,yw-180,yw+180,F+300,F+430,MT.ker,'Wand-WC');
  cyl(d,1749,569,F,F+450,850,400,MT.ker,'Wanne BetteLux Oval Silhouette 170 × 75 × 45',3*Math.PI/180);
  boxm(d,WB-450,WB,1985-690,1985+690,F+370,F+818,MT.nuss,'Waschtisch-Unterschrank Nussbaum');
  cyl(d,WB-225,1635,F+818,F+953,240,162,MT.ker,'Aufsatzwaschtisch V&B Artis oval 48 × 32,5');
  boxm(d,GX,GX+10,SH+24,3985,F,F+2000,MT.glas,'Duschglas, Dusche 99 × 167,3');
  boxm(d,VX+4,VX+76,2348,3948,F-2,F+1,MT.rin,'Duschrinne Schlüter KERDI-LINE-V');
  boxm(d,0,285,0,390,F,F+HO,MT.sch,'Schacht Fallleitung 28,5 × 39');
  cyl(d,154,80,ZT-400,F+HO+300,55,55,MT.rohr,'Fallleitung DN 110 (SKOLANsafe); Weiterführung im EG offen');
  lab(m,'Bad 299,8 × 400,0',1500,2000,F+1500,0.8)}}
};
// ---------- Aufbau ----------
const G={};(cfg.rooms||Object.keys(ROOMS)).forEach(k=>{const R=ROOMS[k],h=new THREE.Group(),d=new THREE.Group(),m=new THREE.Group();scene.add(h,d,m);R.build(h,d,m);G[k]={R,h,d,m,on:!(cfg.off||[]).includes(k),det:!!(cfg.details||{})[k]&&d.children.length>0,dim:!!cfg.dims}});
// ---------- Bedienung ----------
const st={wT:false,az:-0.75,el:0.55,rad:cfg.rad||9.5,tg:(cfg.tg||[1.5,2.4,2.0]).slice()};
function vis(){Object.values(G).forEach(r=>{r.h.visible=r.on;r.d.visible=r.on&&r.det;r.m.visible=r.on&&r.dim});menu();draw()}
const VIEWS=cfg.views||{'Übersicht':[-0.75,0.55,9.5,[1.5,2.4,2.0]],'Von oben':[-0.02,1.45,9,[1.5,1.2,2.0]]};
function setV(k){const v=VIEWS[k];st.az=v[0];st.el=v[1];st.rad=v[2];st.tg=v[3].slice();draw()}
let rq=false;function draw(){if(rq)return;rq=true;requestAnimationFrame(()=>{rq=false;const w=host.clientWidth||360,h=host.clientHeight||480;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();
 const ce=Math.cos(st.el),rr=st.rad*Math.max(1,0.85/cam.aspect);cam.position.set(st.tg[0]+rr*ce*Math.sin(st.az),st.tg[1]+rr*Math.sin(st.el),st.tg[2]+rr*ce*Math.cos(st.az));cam.lookAt(st.tg[0],st.tg[1],st.tg[2]);
 const cx=cam.position.x/S,cy=cam.position.z/S;WMAT.forEach(m=>{m.opacity=st.wT?0.25:1;m.depthWrite=!st.wT});
 WALLS.forEach(W=>{const out=(cx-W.p[0])*W.n[0]+(cy-W.p[1])*W.n[1]>60;W.o.visible=st.wT||!out});LW.forEach(sp=>{const [n,p]=sp.userData.w;sp.visible=st.wT||!((cx-p[0])*n[0]+(cy-p[1])*n[1]>60)});ren.render(scene,cam)})}
// Menü (klein, oben links im Bild)
const mb=document.createElement('button'),pn=document.createElement('div');mb.textContent='☰ Räume';
mb.style.cssText='position:absolute;left:8px;top:8px;z-index:6;font:13px sans-serif;background:rgba(251,250,247,0.95);border:1px solid #cfc8bc;border-radius:999px;padding:5px 11px';
pn.style.cssText='position:absolute;left:8px;top:42px;z-index:6;display:none;background:rgba(251,250,247,0.97);border:1px solid #cfc8bc;border-radius:12px;padding:8px 10px;font:13px/1.3 sans-serif;max-width:88%;box-shadow:0 2px 10px rgba(0,0,0,0.15)';
host.appendChild(mb);host.appendChild(pn);mb.onclick=()=>{pn.style.display=pn.style.display==='none'?'block':'none'};
const B=(txt,on,f)=>{const b=document.createElement('button');b.textContent=txt;b.style.cssText='font:12px sans-serif;margin:2px 4px 2px 0;padding:3px 9px;border-radius:999px;border:1px solid '+(on?'#33574A':'#cfc8bc')+';background:'+(on?'#E6EBE6':'#fff')+';color:'+(on?'#33574A':'#16130F');b.onclick=e=>{e.stopPropagation();f();vis()};return b};
function menu(){pn.innerHTML='';Object.values(G).forEach(r=>{const row=document.createElement('div');row.style.cssText='margin:3px 0 6px';const t=document.createElement('div');t.textContent=r.R.name;t.style.cssText='font-weight:600;margin-bottom:2px';row.appendChild(t);
  row.appendChild(B(r.on?'sichtbar':'ausgeblendet',r.on,()=>{r.on=!r.on}));if(r.d.children.length)row.appendChild(B('Details',r.det,()=>{r.det=!r.det}));if(r.m.children.length)row.appendChild(B('Maße',r.dim,()=>{r.dim=!r.dim}));pn.appendChild(row)});
 const g=document.createElement('div');g.style.cssText='border-top:1px solid #e2dcd1;padding-top:6px';g.appendChild(B('Wände durchsichtig',st.wT,()=>{st.wT=!st.wT}));Object.keys(VIEWS).forEach(k=>g.appendChild(B(k,false,()=>setV(k))));
 g.appendChild(B('Vollbild',!!document.fullscreenElement,()=>{if(document.fullscreenElement)document.exitFullscreen();else if(host.requestFullscreen)host.requestFullscreen()}));pn.appendChild(g)}
document.addEventListener('fullscreenchange',()=>{menu();draw()});
// Antippen
const tip=document.createElement('div');tip.style.cssText='position:absolute;display:none;pointer-events:none;z-index:5;max-width:78%;background:rgba(255,255,255,0.97);color:#1f1f1f;border:1px solid #888;border-radius:8px;padding:6px 9px;font:13px/1.35 sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.25)';host.appendChild(tip);let SEL=null;
function tapInfo(e){const r=ren.domElement.getBoundingClientRect(),mm=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),rc=new THREE.Raycaster();rc.setFromCamera(mm,cam);let f=null;
 for(const hh of rc.intersectObjects(scene.children,true)){const o=hh.object;if(!o.isMesh||!o.userData.t)continue;let v=true,p=o;while(p){if(!p.visible){v=false;break}p=p.parent}if(!v)continue;f=o;break}
 if(SEL){scene.remove(SEL);SEL=null}if(!f){tip.style.display='none';draw();return}SEL=new THREE.BoxHelper(f,0xff3b30);SEL.material.depthTest=false;SEL.renderOrder=20;scene.add(SEL);
 tip.textContent=f.userData.t;tip.style.display='block';const W=host.clientWidth,tw=tip.offsetWidth,th=tip.offsetHeight;let x=e.clientX-r.left-tw/2,y=e.clientY-r.top-th-28;x=Math.max(4,Math.min(W-tw-4,x));if(y<4)y=e.clientY-r.top+28;tip.style.left=x+'px';tip.style.top=y+'px';draw()}
const cv=ren.domElement,pts=new Map();let moved=false,dXY=[0,0],dT=0,lastTap=0;
cv.addEventListener('pointerdown',e=>{tip.style.display='none';pn.style.display='none';cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1){moved=false;dXY=[e.clientX,e.clientY];dT=performance.now()}else moved=true});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId),dx=e.clientX-p[0],dy=e.clientY-p[1];if(Math.abs(dx)+Math.abs(dy)>3)moved=true;
 if(pts.size===1){st.az-=dx*0.01;st.el=Math.max(-0.3,Math.min(1.5,st.el+dy*0.01))}else{const o=[...pts.entries()].find(q=>q[0]!==e.pointerId);if(o){const d0=Math.hypot(p[0]-o[1][0],p[1]-o[1][1]),d1=Math.hypot(e.clientX-o[1][0],e.clientY-o[1][1]);if(d0>10&&d1>10)st.rad=Math.max(0.6,Math.min(25,st.rad*d0/d1));const k=st.rad*0.0012;st.tg[0]-=(dx/2)*k*Math.cos(st.az);st.tg[2]+=(dx/2)*k*Math.sin(st.az);st.tg[1]+=(dy/2)*k}}
 pts.set(e.pointerId,[e.clientX,e.clientY]);draw()});
const up=e=>{if(pts.size===1&&e.type!=='pointercancel'){const now=performance.now();if(!moved||(Math.hypot(e.clientX-dXY[0],e.clientY-dXY[1])<10&&now-dT<400)){if(now-lastTap<320){lastTap=0;setV(Object.keys(VIEWS)[0])}else{lastTap=now;tapInfo(e)}}}pts.delete(e.pointerId)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
['touchstart','touchmove','touchend'].forEach(t=>cv.addEventListener(t,e=>{if(e.cancelable)e.preventDefault()},{passive:false}));
cv.addEventListener('wheel',e=>{e.preventDefault();st.rad=Math.max(0.6,Math.min(25,st.rad*(e.deltaY>0?1.1:0.9)));draw()},{passive:false});
window.addEventListener('resize',draw);
setV(Object.keys(VIEWS)[0]);vis();
return {HE,DH,LC,WD,DB:DB1-DB0,cm,TI,YTV,ytKey:()=>YTK,ytSet:k=>{if(!YTV[k])return;YTK=k;ytDraw();vis()}};
};
})();
