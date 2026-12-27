/* Gemeinsame Grundlage für das Hausmodell und die Einzelraum-Modelle.
   Ein Raum wird hier einmal beschrieben (Hülle + Details) und von jeder Seite genutzt,
   die ihn zeigt. Maße in mm: x ab Innenseite Wand C Richtung Wand B, y ab Innenseite
   Wand A (Fenster) Richtung Wand D (Tür), z ab Fußboden EG. Werte mit * sind Annahmen. */
(function(){
window.HausModell=function(cfg){
const S=0.001,host=cfg.el,cm=v=>(Math.round(v)/10).toFixed(1).replace('.',',');
// ---------- Maße ----------
const HE=2750,DH=2000,CP=32,BH=215,FB=88,HO=2500,ZT=HE+CP,ZO=ZT+BH,FO=ZO+FB,TE=240,TO=121,TA=240,TI=121;
const ZKR=-590,ZKT=-110,ZKD=-360,ZKB=-2460,ZGE=-525,ZAP=-325,RST=175;   // Erdreich Kriechkeller 58–60 unter Flur; Kappendecke OK/UK *; Kellerboden *; Gelände 3 Stufen à 17,5 *; Anbau geplant 20 über Gelände; Stufe *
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
const MT={fobT:M(0xb3a999,{transparent:true,opacity:0.45,depthWrite:false}),wE:M(0xd8d0c2,{transparent:true}),wO:M(0xe4ded3,{transparent:true}),kam:M(0xbdb3a3,{transparent:true}),glas:M(0x9cc3da,{transparent:true,opacity:0.4,depthWrite:false}),
 fob:M(0xb3a999),put:M(0xf0ede6,{transparent:true,opacity:0.55,depthWrite:false}),bal:M(0xb07f45),auf:M(0xc9c0b2,{transparent:true,opacity:0.75}),
 vor:M(0xe4e0d8),ker:M(0xffffff),nuss:M(0x7a5236),rin:M(0x9a8a72),rohr:M(0x9aa3a8),sch:M(0xe4e0d8,{transparent:true,opacity:0.35,depthWrite:false}),kl:M(0xa3412b,{transparent:true}),ziegel:M(0x4a100c,{transparent:true}),erde:M(0x8a7458),gk:M(0xf7f6f2,{transparent:true,opacity:0.55,depthWrite:false})};
const WALLS=[],LW=[],W3=[],AU=[],WMAT=[MT.wE,MT.wO,MT.kam,MT.kl,MT.ziegel],EM=new THREE.LineBasicMaterial({color:0x5f574c,transparent:true,opacity:0.5});
const tag=(o,t)=>{o.userData.t=t;if(o.material!==MT.glas)o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,25),EM));return o};
function boxm(g,x0,x1,y0,y1,z0,z1,m,t){const o=new THREE.Mesh(new THREE.BoxGeometry((x1-x0)*S,(z1-z0)*S,(y1-y0)*S),m);o.position.copy(V((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));g.add(o);return tag(o,t||'')}
function poly(g,pts,z0,z1,m,t){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0]*S,p[1]*S):s.moveTo(p[0]*S,p[1]*S));const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:(z1-z0)*S,bevelEnabled:false}),m);o.rotation.x=Math.PI/2;o.position.y=z1*S;g.add(o);return tag(o,t||'')}
function cyl(g,x,y,z0,z1,rx,ry,m,t,rot){const o=new THREE.Mesh(new THREE.CylinderGeometry(1,1,(z1-z0)*S,40),m);o.scale.set(rx*S,1,ry*S);o.position.copy(V(x,y,(z0+z1)/2));if(rot)o.rotation.y=-rot;g.add(o);return tag(o,t||'')}
function wall(g,a,b,th,z0,z1,ops,m,t,cen){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),u=[dx/L,dy/L];let n=[u[1],-u[0]];const c=cen||[1500,2000],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if((mx+n[0]*10-c[0])**2+(my+n[1]*10-c[1])**2<(mx-c[0])**2+(my-c[1])**2)n=[-n[0],-n[1]];
 const pcs=[];let s=-th;(ops||[]).slice().sort((p,q)=>p[0]-q[0]).forEach(([s0,s1,zb,zt,gl])=>{if(s0>s)pcs.push([s,s0,z0,z1]);if(zb>z0)pcs.push([s0,s1,z0,zb]);if(zt<z1)pcs.push([s0,s1,zt,z1]);s=s1;
  if(gl){const o=new THREE.Mesh(new THREE.BoxGeometry((s1-s0)*S,(zt-zb)*S,10*S),MT.glas),sm=(s0+s1)/2;o.position.copy(V(a[0]+u[0]*sm+n[0]*th*0.5,a[1]+u[1]*sm+n[1]*th*0.5,(zb+zt)/2));o.rotation.y=-Math.atan2(u[1],u[0]);tag(o,gl);g.add(o);WALLS.push({o,n,p:[mx,my]})}});
 pcs.push([s,L+th,z0,z1]);
 pcs.forEach(([s0,s1,za,zb])=>{if(s1-s0<1||zb-za<1)return;const o=new THREE.Mesh(new THREE.BoxGeometry((s1-s0)*S,(zb-za)*S,th*S),m),sm=(s0+s1)/2;o.position.copy(V(a[0]+u[0]*sm+n[0]*th/2,a[1]+u[1]*sm+n[1]*th/2,(za+zb)/2));o.rotation.y=-Math.atan2(u[1],u[0]);tag(o,t);g.add(o);WALLS.push({o,n,p:[mx,my]})})}
function wall2(g,a,b,z0,z1,ops,m,t,cen,air,kb){const ag=air||70;wall(g,a,b,120,z0,z1,ops,m,t+' · innere Schale Sandstein 12 (zweischalig: Sandstein 12 + Luftschicht '+ag/10+' + Klinker 12)',cen);const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),u=[dx/L,dy/L];let n=[u[1],-u[0]];const c=cen||[1500,2000],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if((mx+n[0]*10-c[0])**2+(my+n[1]*10-c[1])**2<(mx-c[0])**2+(my-c[1])**2)n=[-n[0],-n[1]];const o=120+ag,a2=[a[0]+n[0]*o-u[0]*o,a[1]+n[1]*o-u[1]*o],kE=kb===undefined?o:kb,b2=[b[0]+n[0]*o+u[0]*kE,b[1]+n[1]*o+u[1]*kE];wall(g,a2,b2,120,z0,z1,(ops||[]).map(q=>[q[0]+o,q[1]+o,q[2],q[3],null]),MT.kl,t+' · Vorsatzschale Klinker 12 vor '+ag/10+' cm Luftschicht',c)}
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
// Nische für Verteiler 2 (Bauherr 23.12.: Verteiler im Durchbruch Büro/Kinderzimmer, Büroseite bündig): [y0,y1,z0,z1]
const YTH=[[2450,3050,265,1015],[2940,3025,15,265],[2325,3175,1015,1265]];
function ytClip(r){let out=[r];YTH.forEach(([a,b,c,d])=>{const nx=[];out.forEach(([y0,y1,z0,z1])=>{if(y1<=a||y0>=b||z1<=c||z0>=d){nx.push([y0,y1,z0,z1]);return}
 if(y0<a)nx.push([y0,a,z0,z1]);if(y1>b)nx.push([b,y1,z0,z1]);const ya=Math.max(y0,a),yb=Math.min(y1,b);if(z0<c)nx.push([ya,yb,z0,c]);if(z1>d)nx.push([ya,yb,d,z1])});out=nx.filter(q=>q[1]-q[0]>0.5&&q[3]-q[2]>0.5)});return out}
function ytDraw(){if(!YTR.d)return;if(YTR.g){YTR.d.remove(YTR.g);YTR.m.remove(YTR.l)}const g=new THREE.Group(),lg=new THREE.Group();YTR.d.add(g);YTR.m.add(lg);YTR.g=g;YTR.l=lg;
 const v=YTV[YTK],P=v.P,D0=v.y0,D1=v.y1,yf=M(0xf6f4ee),yc=M(0xf0d49a),mo=M(0x9b968c),fa=M(0x7d8a96),ek=M(0x3f8f5a),xa=y=>Bx(y)+3,xb=y=>Bx(y)+118;
 boxm(g,xa(D0),xb(D0),D0,D1,0,P.KM,mo,'Kimmschicht Normalmörtel ≈ 1,5 cm unter der 1. Lage: Höhenausgleich, waagerecht abziehen');
 P.L.forEach(l=>{let pos=0;l.p.forEach((w,i)=>{const y0=D0+pos,y1=D0+pos+w-1,top=l.k===P.n,cut=w!==600;
   ytClip([y0,y1,l.z0,l.z0+l.h]).forEach(([q0,q1,r0,r1])=>boxm(g,xa(q0),xb(q0),q0,q1,r0,r1,cut||top?yc:yf,(q1-q0<y1-y0-1||r1-r0<l.h-1?'an der Nische für Verteiler 2 ausgeschnitten · ':'')+'Lage '+(l.k+1)+' ('+(l.b?'B':'A')+'), Stein '+(i+1)+' von '+l.p.length+(v.fr?' (Stein 1 = freie Kante)':'')+': '+(cut?'Passstück '+cm(w-1)+' cm lang':'ganzer Planstein 59,9 cm')+(top?', auf '+cm(l.h)+' cm Höhe geschnitten':', 24,9 hoch')+' · '+(Math.round((w-1)*115*l.h/1e9*11.5/(0.599*0.115*0.249)*10)/10).toString().replace('.',',')+' kg'));pos+=w});
   lab(lg,'Lage '+(l.k+1)+' '+(l.b?'B':'A'),Bx(D0)-60,D0+120,l.z0+l.h/2,0.4);
   if(l.b){const an=v.fr?[[D1-250,D1]]:[[D0,D0+250],[D1-250,D1]];an.forEach(([a,c])=>boxm(g,xa(a)+46,xa(a)+69,a,c,l.z0-1.5,l.z0,fa,'Flachanker Edelstahl in der Lagerfuge unter Lage '+(l.k+1)+': mit 2 Dübeln an die Leibung (Sandstein), 25 cm ins neue Mauerwerk'))}});
 if(D0<2325&&D1>3175){boxm(g,xa(2325),xb(2325),2325,3175,1015,1265,M(0xd9cbb0),'Sturz über dem Verteilerschrank, Lagenhöhe 25, 85 lang (Auflager je 12,5) * · Nische 60 × 75 und Schlitz für die Zuleitung ausgespart · Steinzahl oben ohne Abzug der Nische');lab(lg,'Nische Verteiler 2',Bx(2750)-60,2750,640,0.5)}
 boxm(g,xa(D0),xb(D0),D0,D1,P.Ho-P.TJ,P.Ho,mo,'Oberste Fuge ≈ 1,5 cm: Mauermörtel satt unter den Sturz stopfen, damit die Wand unter dem Trägerende wieder trägt und oben gehalten ist');
 if(v.fr){[xa(D0)-4,xb(D0)].forEach(x=>boxm(g,x,x+4,D0-2,D0+18,P.KM,P.Ho-P.TJ,ek,'Freie Kante: Eckschutzschiene im Putz, beidseitig'));lab(lg,'Restöffnung '+cm(D0-DB0)+' · freie Kante',Bx(DB0)-80,(DB0+D0)/2,1100,0.5)}
 lab(lg,v.n+': '+P.need+' Plansteine + '+P.res+' Reserve · eingebaut ≈ '+P.kg+' kg · gelb = Passstück',Bx(D0)-80,(D0+D1)/2,P.Ho+120,0.55)}
// ---------- Räume: Hülle (h), Details (d), Maße (m) ----------// ---------- Räume: Hülle (h), Details (d), Maße (m) ----------
const has=k=>(cfg.rooms||['eg','kind','kueche','decke','bad']).includes(k);
const ROOMS={
 eg:{name:'EG: Büro (unter dem Bad)',build(h,d,m){
  const PE=[[0,0],[3000,0],[Bx(LC),LC],[0,LC]];
  poly(h,[[0,0],[3000,0],[Bx(KY),KY],[Bx(KY)-267,KY],[Bx(LC)-267,LC],[0,LC]],ZKR-50,ZKR,MT.erde,'Erdreich im Büro: 58–60 unter Flurhöhe (Bauherr), Kriechkeller, alte Holzbalkenlage entfernt');
  wall2(h,[0,0],[3000,0],-600,ZT,[[680,2290,837,HE-290,'Fenster Büro: 161,0 breit, Brüstung 83,7, Oberkante 29,0 unter der Decke']],MT.wE,'Wand A Büro (Fensterwand): 68,0 + Fenster 161,0 + 71,0 = 300,0');
  wall(h,[0,LC],[0,0],TI,-600,ZT,[[LC-2138,LC-1210,0,HE-660,null]],MT.wE,'Wand Büro / Küche, 12,1: Büroseite 121,0 + Tür 92,8 + 184,4 = 398,2; Küchenseite 121,0 + Tür + 223,4; Türsturz 66 unter der Decke');
  wall(h,[0,LC],[Bx(LC)-267,LC],TI,has('keller')?0:-600,ZT,[[1102,2032,0,HE-680,null]],MT.wE,'Wand D Büro: 110,2 + Tür 93,0 + 71,4 bis Kamin · Dicke 12,1 * · Türsturz 68 unter der Decke *');
  wall(h,[3000,0],[Bx(LC),LC],TI,-600,ZT,[[DB0,DB1,0,HE-685,null]],MT.wE,'Wand Büro / Kinderzimmer, 12,1: 71,0 + Durchbruch ≈ '+cm(DB1-DB0)+' * + 40,8 + Kamin 31,0');
  wall(h,[Bx(LC)-267,LC],[Bx(LC),LC],TI,has('keller')?0:-600,ZT,[],MT.wE,'Wand D Büro hinter dem Kamin');
  WALLS.push({o:poly(h,[[Bx(KY)-267,KY],[Bx(KY),KY],[Bx(LC),LC],[Bx(LC)-267,LC]],has('keller')?0:-600,ZT,MT.kam,'Kamin im Büro: 26,7 breit, 31,0 tief'),n:[0,1],p:[2880,LC]});
  poly(d,[[0,0],[3000,0],[Bx(KY),KY],[Bx(KY)-267,KY],[Bx(LC)-267,LC],[0,LC]],HE-180-13,HE-180,MT.gk,'Neue Decke Büro: um den Kamin ausgeschnitten; GK 12,5 auf CD 60/27, abgehängt durch den alten Putz; Unterkante 18,0 unter dem alten Putz (aus dem Badmodell)');boxm(d,0,335,0,LC,HE-232,HE-178-13,MT.gk,'Koffer an der Wand zur Küche für die Sammelleitung DN 110: 33,5 breit, 23,2 unter dem alten Putz');lab(d,'Neue Decke 17,8 unter dem alten Putz, Koffer 23,2',1500,2000,HE-400,0.7);
  const WN={A:[[0,-1],[1500,0]],B:[[1,0],[3000,2000]],C:[[-1,0],[0,2000]],D:[[0,1],[1500,LC]]},L=(t,x,y,z,w)=>{const sp=lab(m,t,x,y,z,0.6);if(w){sp.userData.w=WN[w];LW.push(sp)}return sp};
  L('Wand A 300,0',1500,60,HE+150,'A');L('Fenster 161,0',1485,60,HE-150,'A');L('Brüstung 83,7',1485,60,700,'A');
  L('Wand C 398,2',60,LC/2+600,HE+150,'C');L('Tür 92,8, Sturz 66 unter Decke',60,LC-1674,HE-560,'C');
  L('Wand D 301,3',1300,LC-60,HE+150,'D');L('Tür 93,0, Sturz 68 unter Decke *',1567,LC-60,HE-580,'D');
  L('Durchbruch ≈ '+cm(DB1-DB0)+' * × '+cm(HE-685)+' *',2940,(DB0+DB1)/2,HE-500,'B');L('Kamin 26,7 × 31,0',Bx(KY)-140,KY-60,HE-300,'B');
  L('Raumhöhe '+cm(HE)+' (Bauherr)',300,300,HE/2);L('kein Fußboden: 58–60 bis Erdreich (Bauherr)',1500,2000,-300);
  YTR.d=d;YTR.m=m;ytDraw()}},
 kind:{name:'EG: Kinderzimmer (rechts vom Büro)',build(h,d,m){
  const LK=3980,K0=y=>Bx(y)+TI,K1=y=>K0(y)+3610,cK=[K0(2000)+1805,2000],PK=[[K0(0),0],[K1(0),0],[K1(LK),LK],[K0(LK),LK]];
  poly(h,PK,ZKR-50,ZKR,MT.erde,'Erdreich im Kinderzimmer: 58–60 unter Flurhöhe (Bauherr), Kriechkeller, alte Holzbalkenlage entfernt');
  if(!has('eg'))wall(h,[3000,0],[Bx(LC),LC],TI,-600,ZT,[[DB0,DB1,0,HE-685,null]],MT.wE,'Wand Büro / Kinderzimmer, 12,1, mit Durchbruch',[1500,2000]);
  wall2(h,[K0(0),0],[K1(0),0],-600,ZT,[],MT.wE,'Kinderzimmer Außenwand ohne Fenster, 361,0',cK);
  wall2(h,[K1(0),0],[K1(LK),LK],-600,ZT,[[710,3285,680,HE-180,'Fenster Kinderzimmer: 257,5 breit, Brüstung 68,0, Oberkante 18,0 unter der Decke']],MT.wE,'Kinderzimmer Fensterwand: 71,0 + Fenster 257,5 + 69,5 = 398,0',cK,70,TI-120);
  WALLS.push({o:boxm(h,K1(LK)+120,K1(LK)+190,LK,LK+TI,0,ZT,MT.kl,'Abschluss der Luftschicht am Hauseingang (Aufbau offen) *'),n:[1,0],p:[K1(LK)+150,LK]});
  wall(h,[K0(LK),LK],[K1(LK),LK],TI,has('keller')?0:-600,ZT,[[780,1710,0,HE-680,null]],MT.wE,'Kinderzimmer Wand mit Tür, 12,1: 78,0 + Tür 93,0 + 190,0 = 361,0 (Türsturz wie Büro *)',cK);
  poly(h,PK,HE,ZT,MT.put,'Decke Kinderzimmer (Raumhöhe EG 275,0, Bauherr)');
  lab(m,'Kinderzimmer 361,0 × 398,0',cK[0],cK[1],HE+150,0.75);lab(m,'Fenster 257,5',K1(2000)-60,1997,HE-100,0.6);lab(m,'Brüstung 68,0',K1(2000)-60,1997,500,0.6);lab(m,'Fenster 18,0 unter Decke',K1(2000)-60,1997,HE+40,0.6);lab(m,'Wand 71,0',K1(355)-60,355,1500,0.55);lab(m,'Wand 69,5',K1(3630)-60,3630,1500,0.55);
  lab(m,'Tür 93,0',K0(LK)+1245,LK-60,HE-560,0.6);lab(m,'Wand 78,0',K0(LK)+390,LK-60,1500,0.55);lab(m,'Wand 190,0',K0(LK)+2660,LK-60,1500,0.55);lab(m,'Außenwand 361,0, ohne Fenster',cK[0],60,1500,0.6);lab(m,'Außenwand 31 = Sandstein 12 + Luft 7 + Klinker 12',cK[0],60,HE-200,0.55)}},
 kueche:{name:'EG: Küche (links vom Büro)',build(h,d,m){
  const Q0=[-TI,0],Q1=[-TI-3610,0],Q2=[-TI-3610,4355],Q3=[-TI,4372],cQ=[-TI-1805,2186],PQ=[Q0,Q1,Q2,Q3];
  poly(h,PQ,ZKR-50,ZKR,MT.erde,'Erdreich im Küche: 58–60 unter Flurhöhe (Bauherr), Kriechkeller, alte Holzbalkenlage entfernt');
  if(!has('eg'))wall(h,[0,LC],[0,0],TI,-600,ZT,[[LC-2138,LC-1210,0,HE-660,null]],MT.wE,'Wand Büro / Küche, 12,1, mit Tür',[1500,2000]);
  wall(h,[-TI,4372],[-TI,LC],TI,-600,ZT,[],MT.wE,'Wand Küche, Verlängerung hinter dem Büro (12,1 *)',cQ);
  wall2(h,Q0,Q1,-600,ZT,[[877,2477,820,HE-230,'Fenster Küche: 160,0 breit, Brüstung 82,0, Oberkante 23,0 unter der Decke']],MT.wE,'Küche Wand A (Fensterwand): 113,3 + Fenster 160,0 + 87,7 = 361,0',cQ);
  wall(h,Q3,Q2,TI,-600,ZT,[[810,2910,0,HE-680,null]],MT.wE,'Wand Küche / Esszimmer, 12,1 (gemessen): aus der Küche gesehen links 81,0 + Durchbruch 210,0 + rechts 70,0 (Bauherr) = 361,0; Höhe wie Türen *',cQ);
  const ES=has('ess'),FK=[874,2474,820,HE-230,'Fenster Küche gegenüber der Bürotür: 160,0 breit, Brüstung 82,0, Oberkante 23,0 unter der Decke (gleiche Maße wie das Fenster in Wand A), mittig gegenüber der Bürotür *'];
  wall2(h,Q1,ES?[Q1[0],8476]:Q2,-600,ZT,ES?[FK,[4476+1230,4476+2870,0,HE-230,'Terrassentür Esszimmer: doppelflügelig, bodentief, 164,0 breit (Aufmaß); Oberkante wie die Fenster 23,0 unter der Decke *']]:[FK],MT.wE,ES?'Außenwand Nord, durchgehend: Küche 87,4 + Fenster 160,0 + 188,1 = 435,5 * · Küchenwand 12,1 · Esszimmer 123,0 + Terrassentür 164,0 + 113,0 = 400,0 (Aufmaß)':'Küche Außenwand gegenüber der Bürotür: 87,4 + Fenster 160,0 + 188,1 = 435,5 *',cQ,60);
  poly(h,PQ,HE,ZT,MT.put,'Decke Küche (Raumhöhe EG 275,0, Bauherr)');
  lab(m,'Küche 361,0 × 437,2 / 435,5',cQ[0],cQ[1],HE+150,0.75);lab(m,'Fenster 160,0',-TI-1677,60,HE-100,0.6);lab(m,'Brüstung 82,0',-TI-1677,60,500,0.6);lab(m,'Fenster 23,0 unter Decke',-TI-1677,60,HE+40,0.6);lab(m,'Wand 113,3',-TI-3043,60,1500,0.55);lab(m,'Wand 87,7',-TI-438,60,1500,0.55);
  lab(m,'Tür zum Büro 92,8, Sturz 66 unter Decke',-TI-60,1674,HE-560,0.6);lab(m,'Wand 121,0',-TI-60,605,1500,0.55);lab(m,'Wand 223,4',-TI-60,3255,1500,0.55);
  lab(m,'Durchbruch zum Esszimmer 210,0',-TI-1860,4300,HE-560,0.6);lab(m,'Wand 81,0',-TI-405,4310,1500,0.55);lab(m,'Wand 70,0',-TI-3260,4300,1500,0.55);lab(m,'Fenster 160,0 (gegenüber der Bürotür *)',-TI-3550,1674,HE-100,0.6);lab(m,'Brüstung 82,0',-TI-3550,1674,500,0.6);lab(m,'Wand 87,4 *',-TI-3550,437,1500,0.55);lab(m,'Wand 188,1 *',-TI-3550,3415,1200,0.55);lab(m,'Außenwand 435,5 (12 + 6 + 12)',-TI-3550,3415,1900,0.6)}},
 decke:{name:'Decke EG / Bad: Putz und Balken',build(h,d,m){
  const n0=h.children.length;
  poly(h,[[0,0],[3000,0],[Bx(KY),KY],[Bx(KY)-267,KY],[Bx(KY)-267,LC],[0,LC]],HE,ZT,MT.put,'Alte Putzdecke (bleibt): Latten 1,7 × 1,7 cm quer zu den Balken (gemessen), Putz; Dicke 3,2 (1,5 Putz unter den Latten *)');
  JB2.forEach((j,i)=>{const ye=i===4?3670:3996;skq(h,y=>bfx(i,y,0),y=>bfx(i,y,1),0,ye,ZT,ZO,MT.bal,'Holzbalken '+(i+1)+', Breite an Wand A / Mitte '+JBL[i]+' cm, Höhe 21,5 cm')});
  lab(m,'Balken 21,5 hoch',1500,600,ZO+100,0.75);h.children.slice(n0).forEach(o=>{o.userData.hodBad=1})}},
 bad:{name:'OG: Bad',build(h,d,m){
  poly(h,PO,ZO,FO,MT.auf,'Bodenaufbau Bad 8,8 cm: Latten, Dielen, Ausgleich, Heizplatte, DITRA, Fliese (wie im Badmodell)').userData.hod=1;
  wall2(h,[0,0],[2998,0],ZT,FO+HO,[[700,2290,FO+848,FO+HO-320,'Fenster Bad: 159,0 breit, Brüstung 84,8']],MT.wO,'Wand A Bad (Fensterwand)');
  wall(h,[2998,0],[2998,3992],TO,ZT,FO+HO,[],MT.wO,'Wand B Bad, Sandstein 12,1');
  wall(h,[0,4000],[0,0],TO,ZT,FO+HO,[],MT.wO,'Wand C Bad, Sandstein 12,1');
  wall(h,[0,4000],[2998,3992],TO,ZT,FO+HO,[[1225,2141,FO,FO+2066,null]],MT.wO,'Wand D Bad, Sandstein 12,1, Tür 91,6');
  WALLS.push({o:poly(h,[[2740,3670],[2998,3670],[2998,3992],[2740,3992]],ZT,FO+HO,MT.kam,'Kamin Bad: 25,8 × 32,2, Sandstein 12,1; Zug ≈ 13,7 × 20,1 *'),n:[0,1],p:[2870,3992]});
  // Details: das ganze Badmodell (bad-details.js), sonst vereinfacht (Alternative 3)
  {const bg=new THREE.Group();bg.position.y=ZO*S;d.add(bg);if(badDet(bg)){lab(m,'Bad 299,8 × 400,0',1500,2000,FO+1500,0.8);return}d.remove(bg)}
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
  lab(m,'Bad 299,8 × 400,0',1500,2000,F+1500,0.8)}},
 ess:{name:'EG: Esszimmer',build(h,d,m){
  // Grundriss RoomCalc 19.7.2026, Nordwand nach Aufmaß 23.12. (123,0 + Terrassentür 164,0 + 113,0). Eigene Maße gehen vor.
  const xi=-TI-3610,xo=402,yS=8476,yN=x=>4355+TI+(x-xi)*17/3610,cE=[(xi+xo)/2,6500],PE=[[xi,yN(xi)],[-TI,yN(-TI)],[xo,yN(xo)],[xo,yS],[xi,yS]];
  poly(h,PE,ZKR-50,ZKR,MT.erde,'Erdreich im Esszimmer: 58–60 unter Flurhöhe (Bauherr), Kriechkeller, alte Holzbalkenlage entfernt');
  if(!has('kueche'))wall2(h,[xi,yN(xi)+120],[xi,yS],-600,ZT,[[1110,2750,0,HE-230,'Terrassentür doppelflügelig, bodentief, 164,0 breit (Aufmaß); Oberkante 23,0 unter der Decke *']],MT.wE,'Außenwand Nord Esszimmer: 123,0 + Terrassentür 164,0 + 113,0 = 400,0 (Aufmaß)',cE,60);
  if(!has('kueche')){wall(h,[-TI,4372],[-TI-3610,4355],TI,-600,ZT,[[810,2910,0,HE-680,null]],MT.wE,'Wand Küche / Esszimmer, 12,1 (gemessen), Durchbruch 210,0 (Bauherr)',[-TI-1805,2186]);wall(h,[-TI,4372],[-TI,LC],TI,-600,ZT,[],MT.wE,'Wand Küche / Hohlraum, 12,1 *',[-TI-1805,2186])}
  wall(h,[405,yN(405)],[0,yN(0)],TI,-600,ZT,[],MT.wE,'Wand Esszimmer / Hohlraum, Fortsetzung der Küchenwand, 12,1 (Esszimmerseite 142,3 = 90,0 + 12,1 + 40,2)',cE);
  wall(h,[xo,LC+TI+3],[xo,yS],124,has('keller')?0:-600,ZT,[[5331-LC-TI-3,6256-LC-TI-3,0,HE-680,null]],MT.wE,'Wand Esszimmer / Flur, 12,4 (aus Plan-Innenmaßen): Esszimmerseite 84,5 + Tür 92,5 + 222,6 · Flurseite 123,0 + Tür + 221,5 (Plan); Türsturz 68 unter der Decke *',cE);
  wall2(h,[xi,yS],[xo,yS],-600,ZT,[[1331,3380,0,HE-680,null]],MT.wE,'Außenwand West am Esszimmer (zum Anbau): 133,1 + Mauerdurchbruch 204,9 (geplant, noch nicht vorhanden; Zugang zum Anbau; Höhe wie Türen *) + 75,4 (Plan) · Dicke 30 wie die anderen Außenwände *',cE,60);
  poly(h,PE,HE,ZT,MT.put,'Decke Esszimmer (Raumhöhe EG 275,0, Bauherr)');
  // Einrichtung: Esstisch 240 × 100 mittig, längs zur Terrassentür, 4 Stühle je Seite, keine Kopfplätze (Küche und Anbau bleiben frei)
  const tx=(xi+xo)/2,ty=(yN(tx)+yS)/2,TB=1000,TL=2400,HT=750,SZ=750,wd=M(0xb48a5a),stl=M(0x6f6a63),zn=(c,o)=>M(c,{transparent:true,opacity:o,depthWrite:false});
  if(!has('boden'))poly(d,PE,-30,0,M(0xd9cfbf,{transparent:true,opacity:0.5,depthWrite:false}),'geplanter Fußboden auf Flurhöhe (Einrichtung) *');
  boxm(d,tx-TB/2,tx+TB/2,ty-TL/2,ty+TL/2,HT-40,HT,wd,'Esstisch 240 × 100 für 8 Personen (4 je Längsseite, keine Kopfplätze), mittig im Esszimmer, Höhe 75 *');
  [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>boxm(d,tx+a*(TB/2-80)-30,tx+a*(TB/2-80)+30,ty+b*(TL/2-80)-30,ty+b*(TL/2-80)+30,0,HT-40,wd,'Tischbein'));
  [-900,-300,300,900].forEach(o=>[-1,1].forEach(a=>{const e=tx+a*TB/2,yc=ty+o,xf=e-a*50,xb=e+a*400,x0=Math.min(xf,xb),x1=Math.max(xf,xb);
   boxm(d,x0,x1,yc-225,yc+225,430,460,stl,'Stuhl: Sitz 45 × 45, Sitzhöhe 46, Vorderkante 5 cm unter der Tischplatte *');boxm(d,Math.min(xb,xb+a*40),Math.max(xb,xb+a*40),yc-225,yc+225,460,900,stl,'Stuhllehne');
   [[x0+20,yc-205],[x0+20,yc+175],[x1-50,yc-205],[x1-50,yc+175]].forEach(([lx,ly])=>boxm(d,lx,lx+30,ly,ly+30,0,430,stl,'Stuhlbein'))}));
  poly(d,[[tx-TB/2-SZ,ty-TL/2],[tx-TB/2,ty-TL/2],[tx-TB/2,ty+TL/2],[tx-TB/2-SZ,ty+TL/2]],1,3,zn(0xe0a060,0.35),'Sitzbereich 75 cm ab Tischkante');poly(d,[[tx+TB/2,ty-TL/2],[tx+TB/2+SZ,ty-TL/2],[tx+TB/2+SZ,ty+TL/2],[tx+TB/2,ty+TL/2]],1,3,zn(0xe0a060,0.35),'Sitzbereich 75 cm ab Tischkante');
  poly(d,[[xi,yN(xi)],[tx-TB/2-SZ,yN(tx-TB/2-SZ)],[tx-TB/2-SZ,yS],[xi,yS]],1,3,zn(0x7fb77e,0.3),'Laufweg Seite Terrassentür: 81,7 breit hinter besetzten Stühlen');poly(d,[[tx+TB/2+SZ,yN(tx+TB/2+SZ)],[xo,yN(xo)],[xo,yS],[tx+TB/2+SZ,yS]],1,3,zn(0x7fb77e,0.3),'Laufweg Seite Flurtür: 81,7 breit hinter besetzten Stühlen');
  const sec=(hy,dir)=>{const P=[[xi,hy]];for(let i=0;i<=12;i++){const w=i/12*Math.PI/2;P.push([xi+820*Math.sin(w),hy+dir*820*Math.cos(w)])}return P};
  poly(d,sec(5706,1),3,5,zn(0x5b93c4,0.3),'Schwenkbereich Terrassentür, Flügel 82 nach innen *');poly(d,sec(7346,-1),3,5,zn(0x5b93c4,0.3),'Schwenkbereich Terrassentür, Flügel 82 nach innen *');
  lab(d,'Esstisch 240 × 100, 8 Personen',tx,ty,HT+250,0.6);lab(d,'Laufweg 81,7 hinter den Stühlen',xi+410,ty,300,0.5);lab(d,'Laufweg 81,7',xo-410,ty,300,0.5);
  lab(d,'79,5 bis zur Wand',tx,ty-TL/2-400,300,0.5);lab(d,'79,5 bis zur Wand',tx,ty+TL/2+400,300,0.5);lab(d,'Flügel öffnen frei (82)',xi+420,6526,1100,0.5);lab(d,'zur Sommerterrasse (Norden)',xi+150,6526,2000,0.55);
  lab(m,'Esszimmer 413,3 × 400,0 (Plan 16,5 m²)',(xi+xo)/2,6480,HE+150,0.75);
  lab(m,'Wand 123,0',xi+60,yN(xi)+615,1500,0.55);lab(m,'Terrassentür 164,0, bodentief',xi+60,yN(xi)+2050,HE-150,0.6);lab(m,'Wand 113,0',xi+60,yN(xi)+3435,1500,0.55);
  lab(m,'Durchbruch zum Anbau 204,9 (geplant)',xi+2355,yS-60,HE-560,0.6);lab(m,'Wand 133,1',xi+665,yS-60,1500,0.55);lab(m,'Wand 75,4',xo-377,yS-60,1500,0.55);
  lab(m,'Tür zum Flur 92,5 (Plan)',xo-60,5794,HE-560,0.6);lab(m,'Wand 84,5',xo-60,4918,1500,0.55);lab(m,'Wand 222,6',xo-60,7366,1500,0.55);
  lab(m,'Durchbruch zur Küche 210,0',xi+1750,yN(xi)+140,HE-560,0.6);lab(m,'Wand 70,0',xi+350,yN(xi)+100,1500,0.55);lab(m,'Wand 133,3',xo-667,yN(xo)+100,1500,0.55);
  lab(m,'Hohlraum 40,2 × 26,9 (im Plan weiß: Kamin oder Schacht?)',203,4238,HE-300,0.5)}},
 egflur:{name:'EG: Flur',build(h,d,m){
  // Aufmaß 23.12.: 188,0 · 146,0 · Eingangswand 130,0 = Flurbreite. Rest aus dem Grundriss RoomCalc 19.7.2026 (Plan 13,9 m²).
  const LK=3980,yF=LK+TI,yB=LC+TI,xKT=Bx(LK)+TI+1710,xE=xKT+1460,BF=1300,yH=yF+BF,xW=526,xH=2603,yS=8476,xO=6744,cF=[1500,7000],cN=[4000,4700],
   PF=[[xW,yB],[Bx(LK)+TI-60,yB],[Bx(LK)+TI-60,yF],[xE,yF],[xE,yH],[xH,yH],[xH,yS],[xW,yS]];
  const PFK=[[xW,yB],[Bx(LK)+TI-60,yB],[Bx(LK)+TI-60,yF],[xE,yF],[xE,yH],[xH,yH],[xH,5747],[1526,5747],[1526,6256],[xW,6256]];
  poly(h,has('treppe')?PFK:PF,ZKT,0,has('keller')?MT.fobT:MT.fob,'Fußboden Flur EG = Bezugshöhe 0 (Bauherr): Aufbau 11 auf der Steinkappendecke, Plan 13,9 m²; über dem Keller durchsichtig gezeichnet');
  boxm(h,xE,xE+240,yF,yH,HE-230,ZT,MT.wE,'Wand über dem Haustür-Element, 24 dick *');
  boxm(h,xE+115,xE+125,yF,yH,0,HE-230,MT.glas,'Haustür-Element 130,0 breit (Plan: verglast über die ganze Flurbreite); Höhe bis 23,0 unter der Decke *');
  wall(h,[xH+121,yH],[xO,yH],TI,ZKT,ZT,[[3909-xH-121,4828-xH-121,0,HE-680,null],[5101-xH-121,5958-xH-121,0,HE-680,null]],MT.wE,'Wand Flur / HWR und Gäste-WC, 12,1 (Plan): Tür HWR 91,9, Durchgang Garderobe 85,7 (Plan); östlich der Eingangswand außen am Hauseingang',cN);
  wall(h,[xH,yS],[xH,yH+136],136,has('keller')?0:ZKT,ZT,[],MT.wE,'Wand Flur / HWR, 13,6 (Plan), Flurseite 307,1',cF);
  wall2(h,[xW,yS],[xH,yS],0,ZT,[[875-xW,1784-xW,0,ZGE+2000,null]],MT.wE,'Außenwand West am Flur (zum Anbau): 34,9 + Tür zum Anbau 90,9 + 81,9 (Plan) · Tür wird zugemauert (Bauherr 23.12.) · Dicke 30 *',cF,60);if(!has('heizung'))boxm(h,875,1784,8476,8776,ZGE,ZGE+2000,MT.wE,'Anbautür zugemauert (Bauherr 23.12.): Öffnung 90,9 × 200');
  if(!has('ess'))wall(h,[xW,yB+3],[xW,yS],124,0,ZT,[[5331-yB-3,6256-yB-3,0,HE-680,null]],MT.wE,'Wand Flur / Esszimmer, 12,4',cF);
  const yG=5747,PC=[[xW,yB],[Bx(LK)+TI-60,yB],[Bx(LK)+TI-60,yF],[xE,yF],[xE,yH],[xH,yH],[xH,yG],[xW,yG]];   // Treppenloch: ab Geländer (OG 163,0 ab Badwand) bis Westwand offen
  poly(h,PC,HE,ZT,MT.put,'Decke Flur EG, Raumhöhe EG 275,0 (Bauherr); über der Treppe offen (Treppenloch)');
  lab(m,'Flur EG (Plan 13,9 m²)',1565,6900,HE+150,0.75);lab(m,'Flur 130,0 breit',(xKT+xE)/2-600,yF+650,HE+150,0.65);lab(m,'Flur 207,6 breit (Plan)',1565,8000,HE-300,0.6);
  lab(m,'Wand 188,0 zwischen Bürotür und Kinderzimmertür (gemessen; Modell 188,2)',(2032+xKT-1710+780)/2,yF+60,1500,0.55);
  lab(m,'Wand 146,0 bis zur Eingangswand',(xKT+xE)/2,yF+60,1500,0.55);lab(m,'Wand 57,6 (Plan)',815,yB+60,1500,0.55);
  lab(m,'Eingangswand 130,0 = Flurbreite',xE-60,yF+BF/2,HE-150,0.6);lab(m,'Haustür-Element 130,0 (Plan)',xE-60,yF+BF/2,1200,0.55);
  lab(m,'Tür HWR 91,9 (Plan)',4368,yH-60,HE-560,0.6);lab(m,'Durchgang Garderobe 85,7 (Plan)',5530,yH-60,HE-560,0.6);
  lab(m,'Anbautür 90,9 (Plan), wird zugemauert',1330,yS-60,HE-560,0.6);lab(m,'Wand 307,1 (Plan)',xH-60,6940,1500,0.55);lab(m,'Treppenloch: offen bis ins OG',1565,7100,HE-150,0.6)}},
 hwr:{name:'EG: HWR',build(h,d,m){
  // Grundriss RoomCalc 19.7.2026: 218,4 × 295,0, Fenster 86,6 in der Westwand
  const x0=2739,x1=4923,y0=5522,yS=8476,c=[3831,7000],P=[[x0,y0],[x1,y0],[x1,yS],[x0,yS]];
  if(!has('keller'))poly(h,P,ZKT-60,ZKT,MT.fob,'Rohboden HWR auf der Steinkappendecke, 11 unter Flurhöhe (Bauherr)');lab(m,'Rohboden 11 unter Flurhöhe (Kappendecke)',(x0+x1)/2,7600,ZKT+150,0.55);
  wall(h,[x1,y0],[x1,yS],120,ZKT,ZT,[],MT.wE,'Wand HWR / Gäste-WC, 12,0 (Plan 11,9)',c);
  wall2(h,[x0,yS],[x1,yS],has('keller')?0:ZKT,ZT,[[3942-x0,4808-x0,1000,HE-230,'Fenster HWR: 86,6 breit (Plan); Brüstung 100,0 *, Oberkante 23,0 unter der Decke *']],MT.wE,'Außenwand West HWR: 120,3 + Fenster 86,6 + 11,5 (Plan) · Dicke 30 *',c,60);
  if(!has('egflur')){wall(h,[x0,yS],[x0,y0-121+136],136,ZKT,ZT,[],MT.wE,'Wand Flur / HWR, 13,6 (Plan)',c);wall(h,[x1-1,y0],[x0,y0],TI,ZKT,ZT,[[94,1013,0,HE-680,null]],MT.wE,'Wand Flur / HWR, 12,1 (Plan), Tür 91,9',c)}
  poly(h,P,HE,ZT,MT.put,'Decke HWR, Raumhöhe EG 275,0 (Bauherr)');
  lab(m,'HWR 218,4 × 295,4 (Plan 6,4 m²)',(x0+x1)/2,7000,HE+150,0.75);lab(m,'Fenster 86,6 (Plan)',4375,yS-60,HE-100,0.6);lab(m,'Brüstung 100,0 *',4375,yS-60,700,0.55);lab(m,'Wand 120,3',x0+602,yS-60,1500,0.55)}},
 wc:{name:'EG: Gäste-WC / Garderobe',build(h,d,m){
  // Grundriss RoomCalc 19.7.2026: 168,2 × 295,0, zwei Fenster 60 in der Südwand. Südwand im Modell in einer Flucht mit der Kinderzimmer-Innenfläche (674,4) → 170,1 breit
  const x0=5043,x1=6744,y0=5522,yH=5401,yS=8476,c=[5893,7000],P=[[x0,y0],[x1,y0],[x1,yS],[x0,yS]],
   F1=[6293,6896],F2=[6988,7589],FW=(o,t)=>[[F1[0]-o,F1[1]-o,1200,HE-230,t?'Fenster Gäste-WC 1: 60,3 breit (Plan); Brüstung 120,0 *, Oberkante 23,0 unter der Decke *':null],[F2[0]-o,F2[1]-o,1200,HE-230,t?'Fenster Gäste-WC 2: 60,0 breit (Plan); Brüstung 120,0 *, Oberkante 23,0 unter der Decke *':null]];
  if(!has('keller'))poly(h,P,ZKT-60,ZKT,MT.fob,'Rohboden Gäste-WC auf der Steinkappendecke, 11 unter Flurhöhe (Bauherr)');lab(m,'Rohboden 11 unter Flurhöhe (Kappendecke)',(x0+x1)/2,7600,ZKT+150,0.55);
  wall(h,[x1,y0],[x1,yS],120,has('keller')?0:ZKT,ZT,FW(y0,1),MT.wE,'Außenwand Süd Gäste-WC: 77,2 + Fenster 60,3 + 9,2 + Fenster 60,0 + 88,3 (Plan) · innere Schale Sandstein 12 (zweischalig wie Kinderzimmer: 12 + Luft 7 + Klinker 12 *)',c);
  wall(h,[x1+190,yH+120],[x1+190,yS+180],120,has('keller')?0:ZKT,ZT,FW(yH+120,0),MT.kl,'Außenwand Süd Gäste-WC · Vorsatzschale Klinker 12 vor 7 cm Luftschicht *',c);
  WALLS.push({o:boxm(h,x1+120,x1+190,yH,y0,has('keller')?0:ZKT,ZT,MT.kl,'Abschluss der Luftschicht am Hauseingang (Aufbau offen) *'),n:[1,0],p:[x1+150,(yH+y0)/2]});
  wall2(h,[x0,yS],[x1,yS],has('keller')?0:ZKT,ZT,[],MT.wE,'Außenwand West Gäste-WC, 168,2 (Plan) · Dicke 30 *',c,60);
  if(!has('egflur'))wall(h,[x0+1,y0],[x1,y0],TI,ZKT,ZT,[[57,914,0,HE-680,null]],MT.wE,'Wand Flur / Gäste-WC, 12,1 (Plan), Durchgang 85,7',c);
  poly(h,P,HE,ZT,MT.put,'Decke Gäste-WC, Raumhöhe EG 275,0 (Bauherr)');
  lab(m,'Gäste-WC / Garderobe 170,1 × 295,4 (Plan 168,2 × 295,0)',(x0+x1)/2,7000,HE+150,0.7);lab(m,'Fenster 60,3',x1-60,(F1[0]+F1[1])/2,HE-100,0.6);lab(m,'Fenster 60,0',x1-60,(F2[0]+F2[1])/2,HE-100,0.6);lab(m,'Brüstung 120,0 *',x1-60,7240,800,0.55);lab(m,'Wand 77,2',x1-60,5908,1500,0.55);lab(m,'Wand 88,3',x1-60,8032,1500,0.55)}},
 anbau:{name:'Anbau: Hülle nach Aufmaß',build(h,d,m){
  // Aufmaß 12.12.: innen Wand A 526,0, Wand B (Süden) 705,0, Wand C (Norden) 696,0, Wände 25, Mauerkrone 273,0; Wand A rechtwinklig zu B und C (Annahme wie im Anbaumodell).
  // Lage aus dem Grundriss: Mitte wie im Plan; Hausseite = Außenfläche der Westwand (Dicke 30 *).
  // Planung Bauherr 23.12.: Wand A mittig Dreifachfenster 350 (3 Elemente); Wand B (links beim Hineingehen) Hebeschiebetür; Zugang über den geplanten Durchbruch vom Esszimmer.
  const ys=8476+300,xc=-3327,a=Math.atan2(-90,5260),dv=[Math.sin(a),Math.cos(a)],eu=[Math.cos(a),-Math.sin(a)],P=(u,v)=>[xc+u*eu[0]+v*dv[0],ys+u*eu[1]+v*dv[1]],W=5260,LCa=6960,vB=-90,T=250,A0=ZGE,AP=ZAP,ZA=A0+2730,cA=P(2630,3500);   // heutiger Anbau-Boden = Gelände = Podest (3 Stufen unter Flur *), Mauerkrone 273,0 darüber (Aufmaß); geplanter Boden 20 über Gelände (Bauherr)
  poly(h,[P(0,0),P(W,vB),P(W,LCa),P(0,LCa)],AP-200,AP,MT.fob,'Fußboden Anbau geplant: 20 über Gelände (Bauherr) = '+cm(-AP)+' unter Flurhöhe; heute auf Gelände '+cm(-A0)+' unter Flurhöhe *');
  if(!has('keller')){boxm(h,702,875,8476,8776,A0,0,MT.wE,'Sockel der Hauswand *');boxm(h,1784,2183,8476,8776,A0,0,MT.wE,'Sockel der Hauswand *')}
  {const zt=AP/2,q0=P(930,0),q1=P(2980,0),q2=P(2980,280),q3=P(930,280);poly(h,[q0,q1,q2,q3],zt-50,zt,M(0xc9a77a),'Stufe im Anbau hinter dem Durchbruch ('+cm(-zt)+' unter Flurhöhe): 2 Steigungen vom Esszimmer zum geplanten Anbau-Boden *')}
  {const q=P(1955,400);lab(m,'2 Stufen runter in den Anbau (Durchbruch) *',q[0],q[1],AP+900,0.55)}

  wall(h,P(0,T),P(0,LCa),T,A0,ZA,[],MT.wE,'Anbau Wand C (Norden): innen 696,0, 25 dick, Mauerkrone 273,0 (Aufmaß)',cA);
  const HS=[1935,4935],ZH=2300,FA=[880,4380],ZB=900,ZOf=2300;   // Hebeschiebetür 300 breit mittig in Wand B *, Dreifachfenster 350 mittig in Wand A, Höhen *
  wall(h,P(W,vB+T),P(W,LCa),T,A0,ZA,[[HS[0]-vB-T,HS[1]-vB-T,AP,AP+ZH,'Hebeschiebetür (geplant): Breite 300,0 *, mittig in Wand B *, Höhe 230,0 *; ersetzt Fenster und Außentür aus dem Plan *']],MT.wE,'Anbau Wand B (Süden, links beim Hineingehen): innen 705,0, 25 dick (Aufmaß) · ab Hausseite 202,5 + Hebeschiebetür 300,0 + 202,5 *',cA);
  wall(h,P(0,LCa),P(W,LCa),T,A0,ZA,[[FA[0],FA[1],AP+ZB,AP+ZOf,'Dreifachfenster (geplant): 350,0 breit, drei Elemente aneinander, mittig in Wand A (je 88,0 Wand links und rechts); Brüstung 90,0 *, Oberkante 230,0 *']],MT.wE,'Anbau Wand A (Giebel, Garten): innen 526,0, 25 dick (Aufmaß) · 88,0 + Dreifachfenster 350,0 + 88,0',cA);
  const ang=-Math.atan2(eu[1],eu[0]),PF=(uc,vc,wu,wv,z0,z1,t)=>{const q=P(uc,vc),o=new THREE.Mesh(new THREE.BoxGeometry(wu*S,(z1-z0)*S,wv*S),MT.wO);o.position.set(q[0]*S,(z0+z1)/2*S,q[1]*S);o.rotation.y=ang;tag(o,t);h.add(o);return o};
  [FA[0]+1167,FA[0]+2333].forEach(uc=>WALLS.push({o:PF(uc,LCa+125,60,70,AP+ZB,AP+ZOf,'Pfosten zwischen den Fensterelementen (Kopplung) *'),n:[dv[0],dv[1]],p:P(2630,LCa)}));
  WALLS.push({o:PF(W+125,(HS[0]+HS[1])/2,70,60,AP,AP+ZH,'Hebeschiebetür: Mittelpfosten zwischen festem und beweglichem Flügel *'),n:[eu[0],eu[1]],p:P(W,3435)});
  const L=(t,u,v,z,sc)=>{const q=P(u,v);lab(m,t,q[0],q[1],z,sc)};
  L('Anbau innen 526,0 × 696,0 / 705,0 (Aufmaß)',2630,3300,ZA+250,0.8);L('Wand C 696,0',60,5200,1500,0.6);L('Wand B 705,0',W-60,800,1500,0.6);L('Wand A 526,0',2630,LCa-60,1500,0.6);
  L('Hebeschiebetür 300,0 * (geplant)',W-60,(HS[0]+HS[1])/2,AP+ZH+150,0.65);L('Dreifachfenster 350,0 mittig (geplant)',2630,LCa-60,AP+ZOf+150,0.65);L('Boden geplant 20 über Gelände',2630,4500,AP+150,0.6);L('88,0',440,LCa-60,1500,0.55);L('88,0',W-440,LCa-60,1500,0.55);
  L('Versprung Hauswand / Anbau außen ≈ 45,4 (abgeleitet)',-250,120,ZA+120,0.55)}},
 anbauinnen:{name:'Anbau: Innenwände laut Grundriss 19.7.2026 (alter Stand)',build(h,d,m){
  // Anbau 1, 2, 3 aus dem Grundriss; ob die Wände heute noch stehen, ist offen
  const ys=8476+300,xc=-3327,a=Math.atan2(-90,5260),dv=[Math.sin(a),Math.cos(a)],eu=[Math.cos(a),-Math.sin(a)],P=(u,v)=>[xc+u*eu[0]+v*dv[0],ys+u*eu[1]+v*dv[1]],W=5260,vQ=u=>3530-90*u/5260,cN=P(2630,1700),cW=P(1000,1700);
  const A0=ZGE;wall(h,P(0,vQ(0)),P(W,vQ(W)),TI,ZAP,A0+2730,[[836,1620,ZAP,ZAP+2010,null],[3452,4298,ZAP,ZAP+2010,null]],MT.wO,'Querwand Anbau 1 und 3 / Anbau 2, 12,1 (Plan): Türen 78,5 und 84,7, Höhe 201,0 *',cN);
  wall(h,P(2119,-36+204),P(2119,vQ(2119)+115-204),204,ZAP,A0+2730,[],MT.wO,'Wand Anbau 3 / Anbau 1, 20,4 (Plan)',cW);
  const L=(t,u,v,z,sc)=>{const q=P(u,v);lab(m,t,q[0],q[1],z,sc)};
  L('Anbau 3: 211,9 × 353,0 (Plan 7,5 m²)',1060,1740,2350,0.6);L('Anbau 1: 293,7 × 353,0 (Plan 10,6 m²)',3790,1740,2350,0.6);L('Anbau 2: 526,0 × 330,9 / 339,9 (Plan 531 × 336, 17,8 m²)',2630,5300,2350,0.6);
  L('Innenwände laut Grundriss 19.7. – stehen sie noch?',2630,3540,2600,0.55)}},
 dach:{name:'OG-Hülle und Dach: Giebel, Kniestock, Fußpfetten, Schrägen, Gaube (Annahme)',build(h,d,m){
  // Bauherr 23.12.: Altbau, rotes Backsteinhaus, dunkelrote Dachziegel; Gaube zur Straße (Osten) = Bad im OG; Schlafzimmer und Kinderzimmer über die ganze Haustiefe mit Schrägen auf beiden Seiten.
  // Bauherr 15:54: die Sparren treffen auf das Holz, das auf dem Mauerwerk liegt (Fußpfette); die Fußpfette sieht man von innen, wie im Treppenhaus, auf beiden Seiten → kein Dachüberstand.
  // Bauherr 18:06: Fußpfette liegt auf Höhe OG-Fußboden → Neigung aus dem OG-Flur: Decke 254,0 ab 229,0, Schräge bis auf den Boden an der Treppenhauswand 436,5 → ≈ 50,8°.
  // Annahmen *: Satteldach, First mittig über der Haustiefe, Ostseite gespiegelt; Fußpfette 12 × 8 auf der inneren Schale; Dachpaket 26 senkrecht zur Schräge;
  // Sparren mit waagerechtem Schnitt auf der Fußpfette (wie im Anbau), Ortgang 15; Gaube flach, Vorderwand in der Fassadenflucht; Decke in Schlaf- und Kinderzimmer auf 254,0 wie im OG-Flur.
  const ZF=ZO+30,HF=2540,ZC=ZF+HF,TK=20,HP=80,KN=HF/(4365-2290),AN=Math.atan(KN),yA=-311,yW=8776,yc=(yA+yW)/2,xN=-4041,xS=7054,xNi=-3731,xSi=6744,TV=Math.round(260/Math.cos(AN)),OVO=150,
   zIw=y=>ZF+(8486-y)*KN,zIe=y=>zIw(2*yc-y),rw=y=>zIw(y)+TK,re=y=>zIe(y)+TK,rr=y=>Math.min(rw(y),re(y)),PW=rw(8476),PE=re(0),
   ZG=Math.max(FO+HO,ZC+TK),yGb=Math.ceil((ZG+260-PE)/KN)+5,gx0=-310,gx1=3308,
   wan=M(0x5d5a55,{transparent:true}),gb=has('bad'),of=has('ogflur');
  WMAT.push(wan);
  const xs=(x0,x1,pts,mt,t)=>{const sh=new THREE.Shape();pts.forEach((q,i)=>i?sh.lineTo(q[0]*S,q[1]*S):sh.moveTo(q[0]*S,q[1]*S));const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:(x1-x0)*S,bevelEnabled:false}),mt);o.rotation.y=-Math.PI/2;o.position.x=x1*S;h.add(o);return tag(o,t||'')};
  const WL=(x0,x1,pts,mt,t,n)=>WALLS.push({o:xs(x0,x1,pts,mt,t),n,p:[(x0+x1)/2,pts[0][0]]}),W3D=(o,n,q)=>W3.push({o,n,p:q});
  // Kniestock Ost (Straße) und West (Garten): innere Schale 12 bis unter die Fußpfette, Luft, Klinker 12 bis unter den Sparrenfuß
  const kO=[[-120,ZT],[0,ZT],[0,PE-HP],[-120,PE-HP]],kOk=[[yA,ZT],[yA+120,ZT],[yA+120,PE],[yA,PE]],
   kW=[[8476,ZT],[8596,ZT],[8596,PW-HP],[8476,PW-HP]],kWk=[[8656,ZT],[8776,ZT],[8776,PW],[8656,PW]];
  const tO='Außenwand OG Ost (Straßenseite), innere Schale Sandstein 12 * bis unter die Fußpfette (kein Kniestock: Fußpfette auf Höhe OG-Fußboden, Bauherr)',tOk='Außenwand OG Ost, Vorsatzschale Klinker 12 vor 7 cm Luftschicht * bis unter den Sparrenfuß',
   tW='Außenwand OG West (Gartenseite), innere Schale Sandstein 12 * bis unter die Fußpfette (kein Kniestock: Fußpfette auf Höhe OG-Fußboden, Bauherr)',tWk='Außenwand OG West, Vorsatzschale Klinker 12 vor 6 cm Luftschicht * bis unter den Sparrenfuß';
  const sO=gb?[[xNi,-120],[3118,xSi]]:[[xNi,xSi]],sW=of?[[xNi,414],[2748,xSi]]:[[xNi,xSi]];   // OG-Flur: Treppenhauswand mit eigener Fußpfette (leicht verdreht, x 414 … 2748)
  sO.forEach(([a,b])=>WL(a,b,kO,MT.wO,tO,[0,-1]));(gb?[[xN+120,gx0],[gx1,xS-120]]:[[xN+120,xS-120]]).forEach(([a,b])=>WL(a,b,kOk,MT.kl,tOk,[0,-1]));
  sW.forEach(([a,b])=>WL(a,b,kW,MT.wO,tW,[0,1]));(of?[[xN+120,414],[2748,xS-120]]:[[xN+120,xS-120]]).forEach(([a,b])=>WL(a,b,kWk,MT.kl,tWk,[0,1]));
  // Fußpfetten: von innen sichtbar unter der Schräge (Bauherr)
  const tP=(o,z)=>'Fußpfette '+o+' auf der Außenwand, auf Höhe OG-Fußboden und von innen sichtbar (Bauherr); Sparren stehen mit waagerechtem Schnitt darauf, kein Dachüberstand · 12 × 8 *';
  sO.forEach(([a,b])=>boxm(h,a,b,-120,0,PE-HP,PE,MT.bal,tP('Ost (Straße)',PE)));sW.forEach(([a,b])=>boxm(h,a,b,8476,8596,PW-HP,PW,MT.bal,tP('West (Garten)',PW)));
  // Giebel Nord (über Küche / Esszimmer) und Süd (über Kinderzimmer / Hauseingang / Gäste-WC), Oberkante unter den Sparren
  const gp=(y0,y1)=>[[y0,ZT],[y1,ZT],[y1,PW],[8476,PW],[yc,rr(yc)],[0,PE],[y0,PE]];
  WALLS.push({o:xs(xNi-120,xNi,gp(-120,8596),MT.wO,'Giebel Nord, innere Schale Sandstein 12 *'),n:[-1,0],p:[xNi-60,yc]});
  WALLS.push({o:xs(xN,xN+120,gp(yA,yW),MT.kl,'Giebel Nord, Vorsatzschale Klinker 12 vor 7 cm Luftschicht *; Fenster im Giebel nicht bekannt'),n:[-1,0],p:[xN,yc]});
  WALLS.push({o:xs(xSi,xSi+120,gp(-120,8596),MT.wO,'Giebel Süd, innere Schale Sandstein 12 *'),n:[1,0],p:[xSi+60,yc]});
  WALLS.push({o:xs(xS-120,xS,gp(yA,yW),MT.kl,'Giebel Süd, Vorsatzschale Klinker 12 vor 7 cm Luftschicht *; Fenster im Giebel nicht bekannt'),n:[1,0],p:[xS,yc]});
  // Dachflächen: dunkelrote Ziegel; Sparrenfuß waagerecht auf der Fußpfette, Ziegel enden knapp vor der Fassade
  const xa=xN-OVO,xb=xS+OVO,
   tD='Dachfläche: dunkelrote Tondachziegel (Bauherr); Sparren auf der Fußpfette in Höhe OG-Fußboden, ohne Überstand (Bauherr), Ziegel stehen '+cm(TV/KN-311)+' / '+cm(8476+TV/KN-8776)+' vor die Fassade *; Neigung '+(AN*180/Math.PI).toFixed(1).replace('.',',')+'° (aus den Maßen im OG-Flur), Dachpaket 26 *, Ortgang 15 *',nE=[0,-Math.sin(AN),Math.cos(AN)],nW=[0,Math.sin(AN),Math.cos(AN)];
  const sEf=[[-TV/KN,PE],[0,PE],[yc,re(yc)],[yc,re(yc)+TV]],sEg=[[yGb,re(yGb)],[yc,re(yc)],[yc,re(yc)+TV],[yGb,re(yGb)+TV]];
  (gb?[[xa,gx0,sEf],[gx0,gx1,sEg],[gx1,xb,sEf]]:[[xa,xb,sEf]]).forEach(([a,b,pp])=>W3D(xs(a,b,pp,MT.ziegel,'Ost (Straße): '+tD),nE,[(a+b)/2,yc-1500,re(yc-1500)+TV]));
  W3D(xs(xa,xb,[[yc,rw(yc)],[8476,PW],[8476+TV/KN,PW],[yc,rw(yc)+TV]],MT.ziegel,'West (Garten): '+tD),nW,[(xa+xb)/2,yc+1500,rw(yc+1500)+TV]);
  W3D(boxm(h,xa,xb,yc-90,yc+90,rw(yc)+TV,rw(yc)+TV+90,MT.ziegel,'First mit Firstziegeln, Firsthöhe '+cm(rw(yc)+TV+90)+' über Flurhöhe *'),[0,0,1],[(xa+xb)/2,yc,rw(yc)+TV+90]);
  // Gaube über dem Bad (Straßenseite)
  if(gb){W3D(boxm(h,gx0,gx1,yA-150,yGb,ZG,ZG+260,MT.ziegel,'Gaubendach über dem Bad: flach angenommen *, 26 Aufbau *, Unterkante '+cm(ZG)+' über Flurhöhe (Baddecke '+cm(FO+HO)+'), '+cm(yGb)+' tief ab Innenseite Fensterwand'),[0,0,1],[1500,1000,ZG+260]);
   const yq=(ZG-PE)/KN,wp=[[yA+121,PE],[0,PE],[yq,ZG],[yA+121,ZG]];
   WALLS.push({o:xs(gx0,-121,wp,wan,'Gaubenwange Nord (Seite Schlafzimmer): 18,9 dick, gedämmt und verkleidet angenommen *, außen an Wand C Bad'),n:[-1,0],p:[gx0,500]});
   WALLS.push({o:xs(3119,gx1,wp,wan,'Gaubenwange Süd (Seite Kinderzimmer): 18,9 dick, gedämmt und verkleidet angenommen *, außen an Wand B Bad'),n:[1,0],p:[gx1,500]});
   lab(m,'Gaube = Bad (Straßenseite)',1500,-700,ZG+500,0.7)}
  // Schrägen und Decke in Schlafzimmer und Kinderzimmer (Verkleidung 2 cm unter den Sparren, wie im OG-Flur); unten endet die Schräge auf der Fußpfette
  const y1=(ZC-zIe(0))/KN,y2=2*yc-y1,sp=(ya)=>ya>0?[[ya,ZC],[y2,ZC],[8476,zIw(8476)],[8476,zIw(8476)+TK],[y2,ZC+TK],[ya,ZC+TK]]:[[0,zIe(0)],[y1,ZC],[y2,ZC],[8476,zIw(8476)],[8476,zIw(8476)+TK],[y2,ZC+TK],[y1,ZC+TK],[0,zIe(0)+TK]],
   lin=M(0xf0ede6,{transparent:true,opacity:0.7}),tS=(r)=>r+': Schrägen auf beiden Seiten (Bauherr) von der Fußpfette auf Fußbodenhöhe bis zur Decke '+cm(HF)+' *, Neigung '+(AN*180/Math.PI).toFixed(1).replace('.',',')+'°, flach '+cm(y2-y1)+' breit *';
  [[xNi,-121,0,'Schlafzimmer'],[-121,402,4121,'Schlafzimmer'],[3119,xSi,0,'Kinderzimmer OG'],[2735,3119,4121,'Kinderzimmer OG']].forEach(([a,b,ya,r])=>{if(!gb&&ya)return;const ax=gb?a:(r==='Schlafzimmer'?xNi:2735),bx=gb?b:(r==='Schlafzimmer'?402:xSi);W3D(xs(ax,bx,sp(gb?ya:0),lin,tS(r)),[0,0,1],[(ax+bx)/2,yc,ZC+TK])});
  lab(m,'Schlafzimmer OG',-1900,4200,ZF+1300,0.7);lab(m,'Kinderzimmer OG',4900,4200,ZF+1300,0.7);lab(m,'First '+cm(rw(yc)+TV+90)+' über Flurhöhe *',1500,yc,rw(yc)+TV+400,0.6);lab(m,'Fußpfette, von innen sichtbar',-1900,8400,PW+250,0.55);lab(m,'Fußpfette',-1900,100,PE+250,0.55)}},
 gelaende:{name:'Gelände und Hauseingang',build(h,d,m){
  // Bauherr 23.12.: zum Hauseingang 2 Stufen, dann noch 1 Stufe = Flur. Gelände daher 3 Stufen unter Flurhöhe (17,5 je Stufe *).
  const xE=6304,yF=4101,yH=5401;
  boxm(h,xE+240,7054,yF,yH,ZGE,ZGE+2*RST,MT.wE,'Podest vor der Haustür nach 2 Stufen, '+cm(-(ZGE+2*RST))+' unter Flurhöhe *');
  boxm(h,7054,7054+300,yF,yH,ZGE,ZGE+RST,MT.wE,'Stufe 1 zum Hauseingang, '+cm(RST)+' über Gelände *');
  if(!has('keller'))boxm(h,xE,xE+240,yF,yH,ZGE,0,MT.wE,'Schwelle: 3. Stufe in den Flur *');
  const sh=new THREE.Shape(),O=[[-14000,-14000],[17000,-14000],[17000,24000],[-14000,24000]],HL=[[-4041,-311],[7054,-311],[7054,4101],[7354,4101],[7354,5401],[7054,5401],[7054,8776],[2120,8776],[2120,16100],[-3720,16100],[-3720,8776],[-4041,8776]];
  O.forEach((q,i)=>i?sh.lineTo(q[0]*S,q[1]*S):sh.moveTo(q[0]*S,q[1]*S));const hp=new THREE.Path();HL.forEach((q,i)=>i?hp.lineTo(q[0]*S,q[1]*S):hp.moveTo(q[0]*S,q[1]*S));sh.holes.push(hp);
  const g=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:40*S,bevelEnabled:false}),M(0xa9b58f,{transparent:true,opacity:0.9}));g.rotation.x=Math.PI/2;g.position.y=ZGE*S;h.add(g);tag(g,'Gelände: 3 Stufen ('+cm(-ZGE)+') unter Flurhöhe *');AU.push(g);
  lab(m,'Gelände '+cm(-ZGE)+' unter Flurhöhe *',8500,2000,ZGE+200,0.6);lab(m,'2 Stufen + 1 Stufe in den Flur',7400,4750,300,0.55)}},
 wasser:{name:'Trinkwasser: Keller → Bad (Kamin 2 × 16, neben dem Kamin 2 × 20)',build(h,d,m){
  // Bauherr 23.12.: im Kamin laufen schon 2 × 16 (kalt, warm), mehr passt nicht → das sind die Waschtisch-Steigleitungen des Badmodells.
  // Bauherr 26.12.: die Hauptleitungen 20 × 2,8 durch einen Durchbruch in der Kellerwand neben dem Kamin, im Büro neben dem Kamin auf der Türseite hoch, dann unter der Baddecke (über der neuen Bürodecke) zu den Abnahmestellen.
  // 26.12. 11:00: das Hausmodell zeichnet bis zur Unterkante der neuen Bürodecke (HE−193); ab dort zeichnet das Badmodell (bad-details.js) die Steigleitungen weiter, ohne Umweg: kalt hoch → zur Sammelleitung (T-Stück Wanne kalt am Weg), warm hoch → T-Stück Wanne / Dusche.
  // Annahmen *: Speicher ≈ 2,5 m ab Kellerwand (Bauherr 22.12.), Hauswasserstation daneben; Keller in Lagen: Heizung Mitte −415, darunter warm −495, ganz unten kalt −555 (kalt nie über warm).
  const bk=M(0x2f6fd6),rt=M(0xd23a2a),zW=-560,P=(pts,r,mt,t)=>PIPE(h,pts,r,mt,t);
  boxm(h,3000,3230,6510,6610,-1300,-800,M(0x9aa3ab),'Hauswasserstation (Zähler, Filter, Druckminderer) mit Kaltverteiler – Lage angenommen *');
  cyl(h,3400,7100,ZKB,ZKB+1700,300,300,M(0xe8e4dc),'Warmwasserspeicher ≈ 2,5 m ab Kellerwand (Bauherr 22.12.), Größe angenommen *');
  P([[3215,6610,-1000],[3215,6870,-1000]],12.5,bk,'Kaltwasser zum Speicher 25 × 2,7 (DIN 1988-300: 0,32 l/s für alle Warmwasser-Stellen) *');
  P([[3080,6560,-800],[3080,6560,-555],[3080,4255,-555],[2705,4255,-555],[2705,3940,-555],[2705,3940,HE-193]],10,bk,'Trinkwasser kalt 20 × 2,8, gedämmt 13 mm: Keller (kalt ganz unten) → Kellerwand neben dem Kamin → im Büro neben dem Kamin (Türseite) hoch bis zur neuen Bürodecke; darüber im Badmodell geradeaus zur Sammelleitung, T-Stück Wanne kalt am Weg (Bauherr 26.12.) *');
  P([[3380,7060,ZKB+1700],[3380,7060,-495],[3380,4315,-495],[2635,4315,-495],[2635,3940,-495],[2635,3940,HE-193]],10,rt,'Trinkwasser warm 20 × 2,8, gedämmt: im Keller und unter dem Büroboden 100 % nach GModG Anlage 8 (Schlauch mit λ 0,040: 25 mm, an Kreuzungen die Hälfte), im Kasten 20 mm: Speicher → Keller (warm zwischen Heizung und kalt) → Kellerwand neben dem Kamin → im Büro neben dem Kamin (Türseite) hoch bis zur neuen Bürodecke; darüber im Badmodell geradeaus zum T-Stück Wanne / Dusche (Bauherr 26.12.) *');
  P([[3140,6560,-800],[3140,6560,-555],[3140,4195,-555],[2897,4195,-555],[2897,3955,-555],[2897,3955,ZO-700]],8,bk,'Waschtisch kalt 16 × 2,2: im Kamin vorhanden (Bauherr), im Keller vom Kaltverteiler *');
  P([[3460,7020,ZKB+1700],[3460,7020,-495],[3460,4135,-495],[2955,4135,-495],[2955,3955,-495],[2955,3955,ZO-700]],8,rt,'Waschtisch warm 16 × 2,2: im Kamin vorhanden (Bauherr), im Keller vom Speicher, dort 100 % gedämmt nach GModG Anlage 8 *');
  HOLE(h,m,2870,2985,3982,4103,-580,-460,'2 × 16: Kellerwand in den Kamin (vorhanden *)',2925,4040,-300);
  HOLE(h,m,2590,2735,3982,4103,-590,-455,'2 × 20: Durchbruch Kellerwand neben dem Kamin ≈ 14,5 × 13,5 cm, in den früheren Kriechkeller Büro (Glapor); kalt 7,0 cm neben warm, zwei Kernbohrungen würden sich berühren *',2662,4040,-300);
  HOLE(h,m,2590,2735,3895,3990,-270,0,'2 × 20: durch den Fußbodenaufbau im Büro neben dem Kamin (Sauberkeitsschicht, Dämmung, Estrich), Randstreifen um die Rohre; die Ecken im Kriechkeller und oben über der Bürodecke von Hand biegen statt Winkel, damit im Glapor und im Kasten kein Pressverbinder sitzt *',2662,3940,250);
  HOLE(h,m,2590,2735,3895,3990,HE-195,HE-175,'2 × 20: durch die neue Bürodecke in den Raum unter dem alten Putz (Kasten endet hier) *',2662,3940,HE+150);
  {const KF=M(0xe9e6df,{transparent:true,opacity:0.5});WMAT.push(KF);boxm(h,2560,2740,3870,3895,0,HE-193,KF,'Kasten im Büro neben dem Kamin (Türseite) um die 2 × 20, außen 18,0 × 11,2, GK 2 × 12,5 bis zur neuen Bürodecke · Rohrschellen mit chloridfreier Schallschutzeinlage am Kamin, senkrecht höchstens 1,30 m auseinander (Viega Raxofix Gebrauchsanleitung), die oberste ≈ 40 cm unter der Bürodecke *');boxm(h,2560,2585,3895,3980,0,HE-193,KF,'Kasten im Büro neben dem Kamin *');}
  lab(m,'Kamin: nur die 2 × 16 (Waschtisch)',2900,3830,1400,0.6);lab(m,'20er kalt / warm neben dem Kamin hoch',2650,3800,1700,0.5);lab(m,'ab der Bürodecke weiter im Badmodell',2670,3700,HE+250,0.5);lab(m,'Speicher *',3400,7100,ZKB+1900,0.6);lab(m,'Hauswasserstation *',3115,6560,-650,0.5);
  h.children.forEach(o=>{if(o.isMesh)o.userData.lt=1})}},
 heizung:{name:'Heizung: Verteiler 1, 2, 3 mit Zuleitungen (Heizkreise noch nicht gezeichnet)',build(h,d,m){
  // Bauherr 23.12. 21:27: (1) im Durchgang zum Anbau (Tür wird zugemauert); (2) im Durchbruch Büro/Kinderzimmer in der Mauer, Büroseite bündig;
  // (3) OG im Drempel des Kinderzimmers auf der HWR-Seite; Zuleitung im HWR hinter Trockenbau in einer Linie hoch bis hinter den Drempel.
  // Keine Heizkreise, kein Verteiler im Keller. Schächte mit 12 cm Umrandung. Annahmen *: Heizungstechnik im Keller, Zuleitungen 32 × 3,2 (Raxofix 32), gedämmt 30 im Keller, 9–13 in beheizten Räumen und im Bodenaufbau, Heizung im Keller auf z −470, Abgänge je Verteiler.
  const ZF=ZO+30,VLm=M(0xe4572e),RLm=M(0x3b7dd8),GK=M(0xe9e6df,{transparent:true}),MW=M(0xd8d2c6),YT=M(0xf6f4ee),zH=-470,FL=3060;
  WMAT.push(GK,MW);
  const P=(pts,t)=>PIPE(h,pts,16,t.startsWith('Vor')?VLm:RLm,t);
  // Heizungstechnik im Keller
  boxm(h,2745,3095,6650,7300,-1400,-800,M(0x6f7a82),'Heizungsverteilung im Keller: Pumpengruppen für die Verteiler 1, 2, 3 – Lage und Größe angenommen *');
  cyl(h,3400,7850,ZKB,ZKB+1400,250,250,M(0xdcd6ca),'Pufferspeicher, Lage und Größe angenommen *');
  lab(m,'Heizungstechnik im Keller *',2865,6900,-600,0.55);lab(m,'Wärmepumpe: Lage offen',3400,7850,ZKB+1600,0.5);
  // ---------- Verteiler 1: im Durchgang zum Anbau (Tür wird zugemauert), Podestseite bündig ----------
  [[875,1030,8476,8601,ZGE,ZGE+2000],[1630,1784,8476,8601,ZGE,ZGE+2000],[1030,1630,8476,8601,ZGE,-425],[1030,1630,8476,8601,325,ZGE+2000],[875,1784,8601,8776,ZGE,ZGE+2000]].forEach(([x0,x1,y0,y1,z0,z1],i)=>boxm(h,x0,x1,y0,y1,z0,z1,MT.wE,i<4?'Anbautür zugemauert (Bauherr 23.12.): Mauerwerk um die Nische für Verteiler 1 *':'Anbautür zugemauert: Rückwand der Nische zum Anbau, 17,5 *'));
  const V1=VERT(h,m,{name:'Verteiler 1 (im Durchgang zum Anbau)',xs:1080,n:6,yW:8601,f:-1,zR:-150,cab:[1030,1630,-425,325],dep:125});
  boxm(h,1030,1630,8444,8476,ZGE,-425,M(0xeef0f0),'Verteiler 1: Sockelblende 3,2 vor der Wand, dahinter kommt die Zuleitung aus dem Podest *').userData.lt=1;
  P([[2790,7250,-800],[2790,7250,-415],[2790,7850,-415],[2790,7850,-700],[V1.VL[0]-55,7850,-700],[V1.VL[0]-55,8380,-700],[V1.VL[0],8380,-700],[V1.VL[0],8460,-700],[V1.VL[0],8460,-490],[V1.VL[0],V1.VL[1],-490],V1.VL],'Vorlauf Verteiler 1, 32 × 3,2 (Raxofix 32), gedämmt 30 im Keller, 9–13 in beheizten Räumen und im Bodenaufbau: Keller unter der Decke → an der Kellerwand runter → unter dem Podest → von unten in die Nische *');
  P([[2890,7250,-800],[2890,7250,-415],[2890,7950,-415],[2790,7950,-415],[2790,7950,-700],[V1.RL[0]+45,7950,-700],[V1.RL[0]+45,8380,-700],[V1.RL[0],8380,-700],[V1.RL[0],8460,-700],[V1.RL[0],8460,-460],[V1.RL[0],V1.RL[1],-460],V1.RL],'Rücklauf Verteiler 1, 32 × 3,2 (Raxofix 32), gedämmt 30 im Keller, 9–13 in beheizten Räumen und im Bodenaufbau: Keller unter der Decke → an der Kellerwand runter → unter dem Podest → von unten in die Nische *');
  HOLE(h,m,2603,2739,7800,8000,-750,-650,'Zuleitung 1: Kellerwand Treppenhaus / HWR unter dem Podest, 2 Kernbohrungen ⌀ 70, Abstand 10 *',2671,7900,-560);
  HOLE(h,m,1475,1550,8445,8476,-645,-525,'Zuleitung 1: durchs Podest direkt vor der Wand, 2 × ⌀ 50 *',1512,8440,-380);
  HOLE(h,m,1475,1550,8476,8562,-505,-425,'Zuleitung 1: Schlitz im neuen Mauerwerk unter dem Schrank *',1512,8520,-380);
  // ---------- Verteiler 2: im Durchbruch Büro / Kinderzimmer, Büroseite bündig ----------
  [[710,2325,0,2065],[3175,3264,0,2065],[2325,2450,0,1015],[3050,3175,0,1015],[2450,2940,0,265],[3025,3050,0,265],[2325,3175,1265,2065]].forEach(([y0,y1,z0,z1])=>{const xm=Bx((y0+y1)/2),o=boxm(h,xm+3,xm+118,y0,y1,z0,z1,YT,'Durchbruch Büro / Kinderzimmer mit Porenbeton zugemauert (Bauherr), Nische für Verteiler 2 · Steine einzeln: Büro → Details');o.userData.hodEG=1});
  {const xm=Bx(2750),o=boxm(h,xm+3,xm+118,2325,3175,1015,1265,M(0xd9cbb0),'Sturz über dem Verteilerschrank, Lagenhöhe 25, 85 lang *');o.userData.hodEG=1}
  const V2=VERT(h,m,{name:'Verteiler 2 (Durchbruch Büro / Kinderzimmer)',ax:'y',xs:2500,n:7,yW:3130,f:-1,zR:545,cab:[2450,3050,265,1015],dep:121});
  P([[2790,6700,-800],[2790,6700,-415],[2790,4800,-415],[2300,4800,-415],[2300,3920,-415],[2300,3920,-165],[2300,V2.VL[1],-165],[2900,V2.VL[1],-165],[2985,V2.VL[1],-165],[2985,V2.VL[1],40],[V2.VL[0],V2.VL[1],40],V2.VL],'Vorlauf Verteiler 2, 32 × 3,2 (Raxofix 32), gedämmt 30 im Keller, 9–13 in beheizten Räumen und im Bodenaufbau: Keller unter der Decke → Kellerwand → im Glapor mit Schutzrohr hoch → Leitungsebene Büro → an der Wand hoch, hinter der Sockelleiste in die Wand *');
  P([[2890,6700,-800],[2890,6700,-415],[2890,4700,-415],[2400,4700,-415],[2400,3920,-415],[2400,3920,-165],[2400,3040,-165],[2940,3040,-165],[2940,V2.RL[1],-165],[2985,V2.RL[1],-165],[2985,V2.RL[1],40],[V2.RL[0],V2.RL[1],40],V2.RL],'Rücklauf Verteiler 2, 32 × 3,2 (Raxofix 32), gedämmt 30 im Keller, 9–13 in beheizten Räumen und im Bodenaufbau: Keller unter der Decke → Kellerwand → im Glapor mit Schutzrohr hoch → Leitungsebene Büro → an der Wand hoch, hinter der Sockelleiste in die Wand *');
  HOLE(h,m,2250,2450,3982,4103,-445,-375,'Zuleitung 2: Kellerwand unter der Kappendecke in den früheren Kriechkeller Büro (jetzt Glapor), 2 Kernbohrungen ⌀ 70, Abstand 10 *',2350,4040,-300);
  HOLE(h,m,3011,3126,2940,3025,15,265,'Zuleitung 2: Schlitz im neuen Porenbeton unter dem Schrank, Einlauf hinter der Sockelleiste *',3070,2980,400);
  // ---------- Verteiler 3: OG, Kinderzimmer, im Drempel auf der Gartenseite über dem HWR ----------
  const yD=7565,hD=Math.round((8486-yD)*2540/2075);
  const zI=y=>ZF+(8486-y)*2540/2075,exX=(x0,x1,pr,mt,t)=>{const sh=new THREE.Shape();pr.forEach((q,i)=>i?sh.lineTo(q[0]*S,q[1]*S):sh.moveTo(q[0]*S,q[1]*S));const ge=new THREE.ExtrudeGeometry(sh,{depth:(x1-x0)*S,bevelEnabled:false});const mx=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0),new THREE.Vector3(-1,0,0));mx.setPosition(x1*S,0,0);ge.applyMatrix4(mx);const o=new THREE.Mesh(ge,mt);h.add(o);return tag(o,t)};
  [[2747,2850,ZF],[3450,6744,ZF],[2850,3450,3827]].forEach(([x0,x1,z0])=>exX(x0,x1,[[yD,z0],[yD+75,z0],[yD+75,zI(yD+75)],[yD,zI(yD)]],GK,'Drempelwand im Kinderzimmer OG, Gartenseite (Trockenbau 7,5, Lage Annahme *): vorne '+cm(hD)+' hoch, oben an der Schräge'));
  const V3=VERT(h,m,{name:'Verteiler 3 (OG, Kinderzimmer, im Drempel)',xs:2900,n:7,yW:7705,f:-1,zR:3327,cab:[2850,3450,ZF+5,3827],dep:140});
  P([[2990,7250,-800],[2990,7250,-415],[2990,8230,-415],[2790,8230,-415],[2790,8230,FL],[3300,8230,FL],[3300,7720,FL],[V3.VL[0],7720,FL],[V3.VL[0],V3.VL[1],FL],V3.VL],'Vorlauf Verteiler 3, 32 × 3,2 (Raxofix 32), gedämmt 30 im Keller, 9–13 in beheizten Räumen und im Bodenaufbau: Keller unter der Decke → vorhandene Öffnung in der Kappendecke hinten rechts → im HWR in der Leitungswand hinter der Schrankwand gerade hoch → hinter dem Drempel *');
  P([[3090,7250,-800],[3090,7250,-415],[3090,8330,-415],[2790,8330,-415],[2790,8330,FL+40],[V3.RL[0],8330,FL+40],[V3.RL[0],V3.RL[1],FL+40],V3.RL],'Rücklauf Verteiler 3, 32 × 3,2 (Raxofix 32), gedämmt 30 im Keller, 9–13 in beheizten Räumen und im Bodenaufbau: Keller unter der Decke → vorhandene Öffnung in der Kappendecke hinten rechts → im HWR in der Leitungswand hinter der Schrankwand gerade hoch → hinter dem Drempel *');
  if(!has('waschkueche'))[[2739,2950,8316,8341,0,HE],[2925,2950,8341,8476,0,HE]].forEach(([x0,x1,y0,y1,z0,z1])=>boxm(h,x0,x1,y0,y1,z0,z1,GK,'Trockenbau-Kasten im HWR hinten rechts (Annahme *): Zuleitung Verteiler 3 senkrecht dahinter'));
  HOLE(h,m,2745,2890,8100,8440,ZKD,0,'Vorhandene Öffnung in der Steinkappendecke hinten rechts (Bauherr): gebraucht ≈ 15 × 34 für Vor- und Rücklauf Verteiler 3 (32), Trinkwasser kalt 16 / warm 16 und Abwasser DN 50 der Waschküche, Dämmung im Durchbruch halb, Größe offen *',2815,8270,150);
  HOLE(h,m,2755,2825,8200,8360,HE,ZF+20,'Zuleitung 3: Decke HWR / Boden Kinderzimmer OG, zwischen den Balken *',2790,8280,ZF+250);
  h.children.forEach(o=>{if(o.isMesh&&o.material!==GK&&o.material!==MW&&o.material!==YT&&!o.userData.hodEG)o.userData.lt=1})}},
 waschkueche:{name:'HWR als Waschküche (Vorschlag)',build(h,d,m){
  // Bauherr 24.12. 20:32: Waschmaschine und Trockner an der anderen Wand (rechte Wand zum Treppenhaus, wo vorher die Hochschränke standen),
  // dort eine lange Schrankwand, dahinter die ganze Leitungsführung, auch nach oben. Dazu 23.12.: Waschmaschine + Trockner übereinander an der
  // äußersten Stelle zur Hauswand, Becken mittig wie ein Küchentresen, Hochschränke, Entlüftung WC abkasten, nur die vorhandene Öffnung hinten rechts.
  const ZF=ZO+30,GK=M(0xe9e6df,{transparent:true}),KO=M(0xf3f1ec),AP=M(0xb9a589),WM=M(0xf7f7f5),GR=M(0x9aa0a6),ST=M(0xc3c8cc),BK=M(0x2f6fd6),RT=M(0xd23a2a),HT=M(0x8d949b),
   x0=2739,x1=4923,y0=5522,yB=8476,xF=2890,xS=xF+25,fx1=4808;
  WMAT.push(GK);
  const B=(a,b,c,d2,e,f,mt,t)=>boxm(h,a,b,c,d2,e,f,mt,'Waschküche: '+t),RM=(a2,b2,r,mt,t)=>{const o=ROD0(h,a2,b2,r,mt,t);if(o){delete o.userData.lt;delete o.userData.rod}};
  // Leitungswand über die ganze rechte Wand (295,4): 2 × GK 12,5 auf CW 50, dahinter 10 für Rohre
  B(xF,xS,y0,yB,0,HE,GK,'Leitungswand hinter der Schrankwand über die ganze Länge 295,4, 17,6 tief: 2 × GK 12,5 auf CW 50, dahinter 10 für Rohre *: Vor- und Rücklauf Verteiler 3 nach oben, Trinkwasser, Abwasser');
  HOLE(h,m,xF,xS,7254,7304,405,455,'Abwasser Becken durch die Leitungswand',xS+40,7279,455);
  // WC-Entlüftung (Bestand) hinten links in der Ecke neben dem Fenster: Kasten
  PIPE(h,[[4865,8405,ZKB-150],[4865,8405,ZF]],55,HT,'Fallleitung / Entlüftung vom Gäste-WC (Bestand, Bauherr), DN 100 *: hinten links in der Ecke neben dem Fenster; nimmt das Abwasser der Waschküche auf; im Keller weiter wie Bestand (Verlauf offen *), oben durch die Abseite übers Dach');
  HOLE(h,m,4805,4925,8345,8465,ZKD,0,'Entlüftung / Fallleitung: Kappendecke (Bestand)',4865,8405,150);HOLE(h,m,4805,4925,8345,8465,ZKB-150,ZKB,'Fallleitung vom Gäste-WC im Keller: weiter wie Bestand (Verlauf offen *)',4865,8405,ZKB+300);
  HOLE(h,m,4805,4925,8345,8465,HE,ZF,'Entlüftung: Decke HWR / OG (Bestand)',4865,8405,ZF+200);
  B(4783,x1,8323,8348,0,HE,GK,'Kasten der WC-Entlüftung, 2 × GK 12,5 *: Vorderseite');
  B(4783,4808,8348,yB,0,HE,GK,'Kasten der WC-Entlüftung: Seite zum Fenster, deckt 2,5 vom Blendrahmen ab, Flügel geht frei auf *');
  // Leitungen aus dem Keller durch die vorhandene Öffnung hinten rechts
  PIPE(h,[[3200,6560,-800],[3200,6560,-555],[3200,8150,-555],[2860,8150,-555],[2860,8150,600],[2860,7430,600]],8,BK,'Waschküche: Trinkwasser kalt 16 × 2,2 gedämmt 13, in der Leitungswand 4 (DIN 1988-200, Vorwand) (DIN 1988-300: 0,22 l/s für Waschmaschine + Becken; 16 reicht, weil dieser Weg weniger Druck braucht als der ungünstigste Weg Dusche kalt, 26.12.): Hauswasserstation → Keller → Öffnung hinten rechts → Leitungswand → T-Stück 16 am Waschmaschinenhahn *');
  PIPE(h,[[2860,7430,600],[2860,7330,600],[2860,7330,550],[2886,7330,550]],8,BK,'Waschküche: Trinkwasser kalt 16 × 2,2 vom T-Stück zum Eckventil am Becken (0,07 l/s) *');
  PIPE(h,[[2860,7430,600],[2860,7430,550],[2886,7430,550]],8,BK,'Waschküche: Abzweig kalt 16 zum Waschmaschinenhahn im Beckenschrank (0,15 l/s) *');
  PIPE(h,[[3480,7180,ZKB+1700],[3480,7180,-495],[3480,8410,-495],[2860,8410,-495],[2860,8410,650],[2860,7230,650],[2860,7230,550],[2886,7230,550]],8,RT,'Waschküche: Trinkwasser warm 16 × 2,2 gedämmt: Keller 100 % nach GModG Anlage 8 (λ 0,040: 25 mm, an Kreuzungen die Hälfte), Leitungswand 10 (0,07 l/s): Speicher → Keller → Öffnung hinten rechts → Leitungswand → Eckventil am Becken *');
  [[7230,'warm'],[7330,'kalt'],[7430,'Waschmaschinenhahn mit Rückflussverhinderer']].forEach(([y,t])=>ROD0(h,[2886,y,550],[2965,y,550],10,ST,'Eckventil '+t+' im Beckenschrank *'));
  // Abwasser: Becken und Waschmaschine über einen Siphon mit Geräteanschluss, DN 50 hinter der Schrankwand, durch die Öffnung in den Keller
  ROD0(h,[3215,7279,720],[3215,7279,690],30,ST,'Becken-Siphon mit Geräteanschluss für den Ablaufschlauch der Waschmaschine *');
  PIPE(h,[[3215,7279,690],[3215,7279,440],[2775,7279,431]],20,HT,'Waschküche: Abwasser DN 40 vom Siphon mit 2 % in die Leitungswand *');
  PIPE(h,[[3050,7279,437],[3050,7279,700]],20,HT,'Waschküche: Abwasser – Abzweig für den Rohrbelüfter *');ROD0(h,[3050,7279,700],[3050,7279,770],28,M(0x5a5f66),'Rohrbelüfter DN 50 (Belüftungsventil) im Beckenschrank: nötig, weil die Leitung über 1 m fällt *');
  PIPE(h,[[2775,7279,430],[2775,8130,413],[2775,8130,-615],[4865,8130,-657],[4865,8350,-661]],25,HT,'Waschküche: Abwasser HT DN 50: hinter der Schrankwand mit 2 % → Öffnung hinten rechts → im Keller unter den Wasserleitungen an der Außenwand mit 2 % zur WC-Fallleitung in der Ecke (kürzester Weg, 4,2 m) *');

  // Schrankwand an der rechten Wand, von vorne: 2 Hochschränke · Tresen mit Becken mittig · Waschmaschine + Trockner an der Außenwand
  const xT=xS+600;
  for(let i=0;i<2;i++){const ya=y0+600*i;B(xS,xT,ya,ya+600,0,100,GR,'Hochschrank: Sockel');B(xS,xT,ya,ya+600,100,2100,KO,'Hochschrank '+(i+1)+' von 2, 60 × 60 × 210 *: Putzmittel, Wäschekörbe, Bügelbrett, Vorräte')}
  lab(m,'2 Hochschränke',xS+300,y0+600,2250,0.55);
  const tA=y0+1200,tE=yB-640,yM=(tA+tE)/2;   // Tresen 6722..7836, Becken mittig bei 7279
  B(xS,xT-50,tA,tE,0,100,GR,'Tresen: Sockel 10 *');
  [tA,tE-18].forEach(y=>B(xS,xT,y,y+18,100,880,KO,'Tresen: Unterschrank-Seitenwand'));[tA+257,tE-257-18].forEach(y=>B(xS,xT-18,y,y+18,118,880,KO,'Tresen: Unterschrank-Zwischenwand'));
  B(xT-18,xT,tA+18,tE-18,100,880,KO,'Tresen: Fronten (Beckenschrank 60, links und rechts je ein Auszug 24 für Waschmittel) *');B(xS,xT-18,tA+18,tE-18,100,118,KO,'Tresen: Böden');
  const sx0=3015,sx1=3415,sy0=yM-250,sy1=yM+250;
  B(xS,xT+20,tA,sy0,880,920,AP,'Tresen: Arbeitsplatte 62 tief, Oberkante 92 *');B(xS,xT+20,sy1,tE,880,920,AP,'Tresen: Arbeitsplatte');B(xS,sx0,sy0,sy1,880,920,AP,'Tresen: Arbeitsplatte hinter dem Becken');B(sx1,xT+20,sy0,sy1,880,920,AP,'Tresen: Arbeitsplatte vor dem Becken');
  B(sx0,sx1,sy0,sy1,720,740,ST,'Becken 50 × 40 × 18, Edelstahl eingebaut, mittig im Tresen *: Boden');
  [[sx0,sx0+10,sy0,sy1],[sx1-10,sx1,sy0,sy1],[sx0,sx1,sy0,sy0+10],[sx0,sx1,sy1-10,sy1]].forEach(([a,b,c,d2])=>B(a,b,c,d2,740,920,ST,'Becken: Wand'));
  RM([2965,yM,920],[2965,yM,1150],18,ST,'Armatur mit Brause *');RM([2965,yM,1140],[3180,yM,1140],10,ST,'Armatur: Auslauf');
  lab(m,'Tresen mit Becken',xS+300,yM,1250,0.55);
  // Waschmaschine und Trockner übereinander im Hochschrank an der Außenwand, Front zum Raum
  const cy0=tE,cx1=xS+640;
  B(xS,cx1,cy0,cy0+18,0,2100,KO,'Hochschrank für Waschmaschine und Trockner, 64 tief × 64 breit × 210 *: Seitenwand');B(xS,cx1,yB-18,yB,0,2100,KO,'Hochschrank: Seitenwand');B(xS,cx1,cy0+18,yB-18,2082,2100,KO,'Hochschrank: Deckel');B(xS,cx1,cy0+18,yB-18,1760,1778,KO,'Hochschrank: Fachboden über dem Trockner');
  B(xS+20,xS+620,cy0+38,yB-38,0,20,GR,'Schwingungsdämpfende Matte unter der Waschmaschine');
  B(xS+20,xS+620,cy0+38,yB-38,20,870,WM,'Waschmaschine 60 × 60 × 85 * (unten)');RM([xS+620,cy0+320,640],[xS+646,cy0+320,640],150,GR,'Waschmaschine: Tür');
  B(xS+20,xS+620,cy0+38,yB-38,870,890,ST,'Verbindungssatz (Zwischenbaurahmen) des Geräteherstellers: Trockner fest auf der Waschmaschine, rutschfest *');
  B(xS+20,xS+620,cy0+38,yB-38,890,1740,WM,'Wäschetrockner 60 × 60 × 85 * (oben), Bedienblende auf ≈ 1,65 m');RM([xS+620,cy0+320,1400],[xS+646,cy0+320,1400],150,GR,'Trockner: Tür');
  lab(m,'Waschmaschine + Trockner',xS+320,cy0+320,2250,0.55);
  }},
 boden:{name:'Fußbodenaufbau EG über dem früheren Kriechkeller (Bauherr 25.12.)',build(h,d,m){
  // Bauherr 25.12.: Kriechkeller mit ≈ 32 cm GLAPOR-Schaumglasschotter auffüllen, darauf Sauberkeitsschicht (≈ 7 cm Ausgleichsestrich),
  // darauf die Leitungen (Wasser, Strom, Heizung), dann Styropor, Fußbodenheizung (Tackerplatte), Estrich 8–10 cm. Bezug: Flur-Oberkante 0.
  // Höhen: Erdreich −590 · Glapor −590…−270 · Sauberkeitsschicht −270…−200 · Leitungsebene/EPS −200…−125 · Tackerplatte −125…−95 · Estrich 8 −95…−15 · Belag −15…0 *
  const GL=M(0x93a89c),SB=M(0xb9b3a7),EP=M(0xf2f2ee,{transparent:true}),TK=M(0xe3e0ee),ES=M(0xcbc4b6),BL=M(0xd8c6a6);WMAT.push(EP);
  const L=[[ZKR,-270,GL,'GLAPOR-Schaumglasschotter 32 verdichtet (Bauherr), Verdichtung 1,3 : 1 → lose ≈ 41,6 einfüllen und abrütteln'],[-270,-200,SB,'Sauberkeitsschicht / Ausgleichsestrich 7 (Bauherr), darunter Trennvlies *'],
   [-200,-125,EP,'Leitungsebene 7,5: Leitungen auf der Sauberkeitsschicht, EPS-Ausgleichsdämmung bis Oberkante der gedämmten Rohre *'],[-125,-95,TK,'Tackerplatte EPS 30 mit Gewebefolie für die Fußbodenheizung *'],
   [-95,-15,ES,'Heizestrich CT-F4 8 (Bauherr: 8 oder 10; mit 10 bleiben für die Leitungsebene nur 5,5) *'],[-15,0,BL,'Belag 1,5 *']];
  const R=[];
  if(has('eg'))R.push(['Büro',[[0,0],[3000,0],[Bx(KY),KY],[Bx(KY)-267,KY],[Bx(LC)-267,LC],[0,LC]],[1500,600]]);
  if(has('kind')){const K0=y=>Bx(y)+TI,K1=y=>K0(y)+3610;R.push(['Kinderzimmer',[[K0(0),0],[K1(0),0],[K1(3980),3980],[K0(3980),3980]],[K0(600)+1800,600]])}
  if(has('kueche'))R.push(['Küche',[[-TI,0],[-TI-3610,0],[-TI-3610,4355],[-TI,4372]],[-TI-1000,600]]);
  if(has('ess')){const xi=-TI-3610,xo=402,yN=x=>4355+TI+(x-xi)*17/3610;R.push(['Esszimmer',[[xi,yN(xi)],[-TI,yN(-TI)],[xo,yN(xo)],[xo,8476],[xi,8476]],[-1800,7900]])}
  if(has('eg')){const HT=M(0x8d949b);PIPE(h,[[154,80,ZT-400],[154,80,-900]],55,HT,'Fallrohr Bad DN 110 im Büro (Bestand, Bauherr 25.12.): in der Ecke Straßenwand / Küchenwand runter, unter der Erde weiter als Grundleitung, nimmt den Küchenabfluss auf; Fuß und Tiefe angenommen *');
   {const KF=M(0xe9e6df,{transparent:true,opacity:0.5});WMAT.push(KF);boxm(h,260,285,0,390,0,ZT-400,KF,'Kasten um das Fallrohr im Büro, 28,5 × 39 wie im Bad, 2 × GK 12,5 *');boxm(h,0,260,365,390,0,ZT-400,KF,'Kasten um das Fallrohr im Büro *');}}
  R.forEach(([n,PG,c])=>{L.forEach(([z0,z1,mt,t])=>poly(h,PG,z0,z1,mt,'Fußbodenaufbau '+n+': '+t));
   lab(m,'Bodenaufbau '+n+' 59: Glapor 32 · Sauberkeitsschicht 7 · Leitungsebene 7,5 · Tackerplatte 3 · Estrich 8 · Belag 1,5 *',c[0],c[1],250,0.5)});
  }},
 kuecheinsel:{name:'Küche: Kochinsel mit Trinkwasser und Abwasser (Vorschlag)',build(h,d,m){
  // Bauherr 25.12.: Kochinsel ziemlich mittig in der Küche, mit Warm- und Kaltwasser; Leitungen auf der Sauberkeitsschicht, Kernbohrungen unter Fußbodenniveau.
  // Annahmen *: Insel 90 × 180 mittig, Kochfeld 60, Geschirrspüler 60, Spülenschrank 60; Zuleitung aus dem Keller durch die Kellerwand am Esszimmer;
  // Abwasser im Glapor mit 1 % zum Keller, dort Fallleitung zur Grundleitung (Lage offen).
  const KO=M(0xf3f1ec),AP=M(0x6d6a66),GR=M(0x9aa0a6),ST=M(0xc3c8cc),SW=M(0x1d1d1f),BK=M(0x2f6fd6),RT=M(0xd23a2a),HT=M(0x8d949b),KG=M(0xc8642d),
   x0=-2376,x1=-1476,y0=1286,y1=3086,xc=-1926;
  const B=(a,b,c,d2,e,f,mt,t)=>boxm(h,a,b,c,d2,e,f,mt,'Kochinsel: '+t),RM=(a2,b2,r,mt,t)=>{const o=ROD0(h,a2,b2,r,mt,t);if(o){delete o.userData.lt;delete o.userData.rod}};
  // Sockel als Rahmen, Korpus aus Platten (innen hohl für die Leitungen)
  [[x0+50,x1-50,y0+50,y0+68],[x0+50,x1-50,y1-68,y1-50],[x0+50,x0+68,y0+68,y1-68],[x1-68,x1-50,y0+68,y1-68]].forEach(([a,b,c,d2])=>B(a,b,c,d2,0,100,GR,'Sockel 10 *'));
  [y0,y1-18].forEach(y=>B(x0,x1,y,y+18,100,880,KO,'Seitenwand *'));[y0+582,y0+1182].forEach(y=>B(x0+18,x1-18,y,y+18,118,880,KO,'Zwischenwand *'));
  [[x0,x0+18],[x1-18,x1]].forEach(([a,b])=>B(a,b,y0+18,y1-18,100,880,KO,'Fronten (beidseitig) *'));
  B(x0+18,x1-18,y0+18,y0+582,100,118,KO,'Boden unter dem Kochfeld');
  B(x0-20,x1+20,y0-20,y0+1250,880,920,AP,'Arbeitsplatte 94 × 184, Oberkante 92 *');B(x0-20,x1+20,y1-50,y1+20,880,920,AP,'Arbeitsplatte');B(x0-20,xc-200,y0+1250,y1-50,880,920,AP,'Arbeitsplatte');B(xc+200,x1+20,y0+1250,y1-50,880,920,AP,'Arbeitsplatte');
  B(xc-255,xc+255,y0+10,y0+590,920,926,SW,'Kochfeld 60 (Induktion *) über Unterschrank mit Auszügen');
  B(x0+30,x1-30,y0+600,y0+1182,120,860,ST,'Geschirrspüler 60 vollintegriert *');
  const sy0=y0+1250,sy1=y1-50;   // Becken 40 × 50
  B(xc-200,xc+200,sy0,sy1,720,740,ST,'Spülbecken 40 × 50 × 18 *: Boden');[[xc-200,xc-190,sy0,sy1],[xc+190,xc+200,sy0,sy1],[xc-200,xc+200,sy0,sy0+10],[xc-200,xc+200,sy1-10,sy1]].forEach(([a,b,c,d2])=>B(a,b,c,d2,740,920,ST,'Spülbecken: Wand'));
  RM([x0+90,(sy0+sy1)/2,920],[x0+90,(sy0+sy1)/2,1150],18,ST,'Spültischarmatur *');RM([x0+90,(sy0+sy1)/2,1140],[xc-40,(sy0+sy1)/2,1140],10,ST,'Armatur: Auslauf');
  ROD0(h,[xc,2786,720],[xc,2786,690],30,ST,'Siphon mit Geräteanschluss für den Geschirrspüler *');
  ROD0(h,[-1830,2900,550],[-1830,2900,610],12,ST,'Kombi-Eckventil kalt: Spüle + Geschirrspüler *');ROD0(h,[-1770,2900,550],[-1770,2900,610],12,ST,'Eckventil warm *');
  lab(m,'Kochinsel 90 × 180 *',xc,2186,1300,0.6);
  // Trinkwasser: Hauswasserstation / Speicher → Keller (z −680) → Kellerwand unter der Kappendecke (z −420) → im Glapor hoch → Leitungsebene (z −170) → Insel
  PIPE(h,[[3020,6560,-800],[3020,6560,-555],[3020,4650,-555],[300,4650,-555],[300,4650,-170],[-1830,4650,-170],[-1830,2900,-170],[-1830,2900,550]],8,BK,'Küche: Trinkwasser kalt 16 × 2,2, gedämmt 13 (DIN 1988-300: 0,14 l/s Spüle + Geschirrspüler; 16 reicht, weil dieser Weg weniger Druck braucht als der ungünstigste Weg Dusche kalt, 26.12.): Hauswasserstation → Keller → Kellerwand → im Glapor mit Schutzrohr hoch → Leitungsebene Esszimmer und Küche → Insel · DIN 1988-200: Kaltleitungen im Fußbodenaufbau mit Fußbodenheizung möglichst vermeiden – hier 3,8 m unter der Fußbodenheizung, Entscheidung offen *');
  PIPE(h,[[3300,7100,ZKB+1700],[3300,7100,-495],[3300,4590,-495],[300,4590,-495],[300,4590,-170],[-1770,4590,-170],[-1770,2900,-170],[-1770,2900,550]],8,RT,'Küche: Trinkwasser warm 16 × 2,2, gedämmt: Keller 100 % nach GModG Anlage 8 (λ 0,040: 25 mm, an Kreuzungen die Hälfte), Bodenaufbau 20 (0,07 l/s; Inhalt ab Speicher ≈ 1,1 l < 3 l, keine Zirkulation): Speicher → Keller → Kellerwand → im Glapor hoch → Leitungsebene → Insel *');
  HOLE(h,m,402,526,4620,4680,-580,-530,'Küche kalt: Kernbohrung Kellerwand ⌀ 60 unter der Kappendecke *',464,4650,-300);
  HOLE(h,m,402,526,4560,4620,-525,-465,'Küche warm: Kernbohrung Kellerwand ⌀ 60 unter der Kappendecke *',464,4590,-300);
  HOLE(h,m,-1865,-1735,4345,4505,-205,-135,'Küche kalt/warm: Kernbohrung Fundament Wand Küche / Esszimmer in der Leitungsebene, 7 bis 13 unter Estrich-Unterkante, ⌀ 70 *',-1800,4425,-60);
  // Abwasser: Siphon → DN 50 senkrecht → KG DN 100 im Glapor mit 1 % → Wand Küche/Esszimmer → Esszimmer → Kellerwand → Fallleitung im Keller → Grundleitung
  PIPE(h,[[xc,2786,690],[xc,2786,-645]],25,HT,'Küche: Abwasser HT DN 50 vom Siphon senkrecht durch Bodenaufbau und Glapor ins Erdreich *');
  PIPE(h,[[xc,2786,600],[xc,2696,600],[xc,2696,700]],20,HT,'Küche: Abwasser – Abzweig für den Rohrbelüfter *');ROD0(h,[xc,2696,700],[xc,2696,770],28,M(0x5a5f66),'Rohrbelüfter DN 50 (Belüftungsventil) im Spülenschrank der Insel: nötig, weil die Leitung über 1 m fällt *');
  PIPE(h,[[xc,2786,-700],[154,706,-744],[154,135,-753]],55,KG,'Küche: Abwasser KG DN 100 unter der Erde (unter dem Glapor) mit 1,5 % schräg zum Fallrohr im Büro (Bauherr 25.12.), 2 × 45°, 3,5 m *');

  HOLE(h,m,-121,0,780,1060,-815,-675,'Küche Abwasser: unter dem Fundament der Wand Küche / Büro durch oder Kernbohrung ⌀ 150, Fundamenttiefe offen *',-60,920,-560);

  HOLE(h,m,99,209,25,135,-900,-760,'Küche Abwasser: Abzweig 45° am Fallrohr unter der Erde, über dem Fallrohrbogen *',154,80,-560);
  }},
 keller:{name:'Keller (teilunterkellert, Beschreibung 23.12.)',build(h,d,m){
  // Bauherr 23.12.: ein durchgehender Kellerraum, so lang wie der ganze Flur im EG; unterkellert sind auch Garderobe/Gäste-WC und HWR.
  // Grenzen: Flurwand Kinderzimmer-/Büroseite geht durch, Wand HWR/Treppenhaus geht durch, Außenwand links vom Eingang; Kellertreppe = Fortsetzung der Wendeltreppe.
  const ZD=ZKD,ZB=ZKB,xW=526,xT=2603,xT1=2739,yN=LC+TI,yH=5401,yH1=5522,yS=8476,xE=6304,xO=6744,cK=[3600,6500],
   PK=[[xW,yN],[xE,yN],[xE,yH1],[xO,yH1],[xO,yS],[xW,yS]],LO=[[xW,6488],[1526,6488],[1526,6982],[xT,6982],[xT,yS],[xW,yS]];
  poly(h,PK,ZB-60,ZB,MT.fob,'Kellerboden, durchgehend, '+cm(-ZB)+' unter Flurhöhe *');
  poly(h,[[xW,yN],[xE,yN],[xE,yH1],[xO,yH1],[xO,yS],[xT,yS],[xT,5747],[1526,5747],[1526,6256],[xW,6256]],ZD,ZKT,MT.put,'Steinkappendecke Keller / EG (Bauherr): Oberkante 11 unter Flurhöhe, Unterkante '+cm(-ZD)+' *; offen über Abgang, Podest und Kellertreppe');
  wall(h,[xW,yN],[xE,yN],TI,ZB,0,[],MT.wE,'Kellerwand unter der Flurwand Büro-/Kinderzimmerseite, geht nach unten durch (Bauherr); 12,1 wie oben *',cK);
  wall(h,[xW,yN-TI+124],[xW,yS],124,ZB,0,[],MT.wE,'Kellerwand unter der Wand Esszimmer / Flur: Ende des Flurs = Ende des Kellers (Bauherr); 12,4 wie oben *',cK);
  wall(h,[xT1,yH+136],[xT1,yS],136,ZB,0,[],MT.wE,'Kellerwand unter der Wand HWR / Treppenhaus, geht nach unten durch (Bauherr); 13,6 wie oben *',[4800,7000]);
  wall(h,[xE,yN+240-TI],[xE,yH1-240],240,ZB,0,[],MT.wE,'Kellerwand unter der Eingangswand *',cK);
  wall(h,[xE+240+TI,yH1],[xO,yH1],TI,ZB,0,[],MT.wE,'Kellerwand unter dem Hauseingang (Gäste-WC-Seite) *',cK);
  wall(h,[xW-124+420,yS],[xO,yS],300,ZB,ZGE,[],MT.wE,'Kelleraußenwand West, 30 *, im Erdreich',cK);
  wall(h,[xO,yH1+300-TI],[xO,yS],300,ZB,ZGE,[],MT.wE,'Kelleraußenwand Süd unter dem Gäste-WC, links vom Eingang (Bauherr), 30 *, im Erdreich',cK);
  {const SK=(x0,x1,y0,y1,mt,t,n)=>WALLS.push({o:boxm(h,x0,x1,y0,y1,ZGE,0,mt,t),n,p:[(x0+x1)/2,(y0+y1)/2]});   // über Gelände: Mauer 18 + Klinker 12 wie die Fassade *
   SK(522,875,yS,yS+180,MT.wE,'Kelleraußenwand West über Gelände (Sockel) *',[0,1]);SK(1784,xO,yS,yS+180,MT.wE,'Kelleraußenwand West über Gelände (Sockel) *',[0,1]);
   SK(702,875,yS+180,yS+300,MT.kl,'Sockel West: Klinker wie die Fassade *',[0,1]);SK(1784,xO+300,yS+180,yS+300,MT.kl,'Sockel West: Klinker wie die Fassade *',[0,1]);
   SK(xO,xO+180,yH,yS+180,MT.wE,'Kelleraußenwand Süd über Gelände (Sockel) *',[1,0]);SK(xO+180,xO+300,yH,yS+180,MT.kl,'Sockel Süd: Klinker wie die Fassade *',[1,0])}
  WALLS.push({o:poly(h,[[Bx(KY)-267,KY],[Bx(KY),KY],[Bx(LC),LC],[Bx(LC)-267,LC]],ZB,0,MT.kam,'Kamin bis in den Keller (Verlängerung, Annahme): hier treten die Rohre vom Bad durch die Kellerwand in den Keller *'),n:[0,1],p:[2880,LC]});
  lab(m,'Kellerraum durchgehend: 577,8 lang wie der Flur im EG, 437,4 bis zur Außenwand',3400,4750,ZB+900,0.65);lab(m,'unter HWR und Gäste-WC',4740,7000,ZB+900,0.6);
  lab(m,'Wand zum Treppenhaus geht durch',xT1+60,7300,ZB+1500,0.55);lab(m,'Flurwand Büro-/Kinderzimmerseite geht durch',3400,yN+60,ZB+1500,0.55);
  lab(m,'Kellerboden '+cm(-ZB)+' unter Flurhöhe *',4740,7900,ZB+200,0.55);lab(m,'Kamin: Rohre vom Bad kommen hier an *',2870,yN+60,ZD-350,0.55);
  lab(m,'Kellertreppe vom Podest (3 Stufen unter Flurhöhe) *',2100,6500,ZB+1400,0.6);
  lab(m,'nicht unterkellert: Büro, Kinderzimmer, Küche, Esszimmer, Anbau',1300,2000,ZB+1000,0.55)}},
 treppe:{name:'Treppen: EG ↔ OG, Abgang zum Anbau, Keller (Annahme nach Beschreibung)',build(h,d,m){
  // Bauherr: OG-Abgang auf 1 Uhr, wendelt einmal links herum ins EG. EG: am Ende des Flurs vor dem Esszimmer links, 3 Stufen runter, geradeaus zur Tür in den Anbau;
  // dort geht es auch Richtung Keller, die Treppe wendelt weiter nach unten. Lage und Stufenmaße angenommen (*).
  const ZF=ZO+30,R=ZF/16,xa=526,xm0=1526,xm1=1603,xb=2603,yG=5747,T=247,TH=50,hz=M(0xb48a5a),pd=M(0xc9a77a),
   yC=yG+4*T,C=[(xm0+xm1)/2,yC],yE=yC+1000,yS=8476,yD=6256,ZP=-3*RST;
  const st=(pts,z,t)=>poly(h,pts,z-TH,z,hz,t),rect=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const ray=(th,c0,yB)=>{const c=Math.cos(th),sn=Math.sin(th);let t=1e9;if(c>1e-9)t=Math.min(t,(xb-c0[0])/c);if(c<-1e-9)t=Math.min(t,(xa-c0[0])/c);if(sn>1e-9)t=Math.min(t,(yB-c0[1])/sn);return [c0[0]+c*t,c0[1]+sn*t]};
  const sec=(a0,a1,c0,yB)=>{const P=[c0,ray(a0,c0,yB)];[[Math.atan2(yB-c0[1],xb-c0[0]),[xb,yB]],[Math.atan2(yB-c0[1],xa-c0[0]),[xa,yB]]].forEach(([a,q])=>{if(a>a0&&a<a1)P.push(q)});P.push(ray(a1,c0,yB));return P};
  // Haupttreppe EG → OG: Antritt auf der HWR-Seite am Treppenhausbeginn, 4 Stufen Richtung Westen, 7 Wendelstufen, 4 Stufen zurück zum OG (Austritt 1 Uhr); 16 Steigungen, Schrittmaß 2 × 18,9 + 24,7 = 62,5 *
  for(let k=1;k<=4;k++)st(rect(xm1,xb,yG+(k-1)*T,yG+k*T),k*R,'Stufe '+k+' (Treppe ins OG, unterer Lauf), Oberkante '+cm(k*R)+' *');
  for(let i=0;i<7;i++){const k=5+i;st(sec(i*Math.PI/7,(i+1)*Math.PI/7,C,yE),k*R,'Stufe '+k+' (Treppe ins OG, Wendelung), Oberkante '+cm(k*R)+' *')}
  for(let k=12;k<=15;k++)st(rect(xa,xm0,yC-(k-11)*T,yC-(k-12)*T),k*R,'Stufe '+k+' (Treppe ins OG, oberer Lauf), Oberkante '+cm(k*R)+' *');
  // Abgang zum Anbau: hinter der Esszimmertür 3 Stufen runter, Podest geradeaus bis zur Tür in den Anbau
  for(let k=1;k<=2;k++)st(rect(xa,xm0,yD+(k-1)*T,yD+k*T),-k*RST,'Stufe '+k+' runter zum Anbau, '+cm(k*RST)+' unter Flurhöhe *');
  poly(h,[[xa,yD+2*T],[xm0,yD+2*T],[xm0,yE],[xb,yE],[xb,yS],[xa,yS]],ZP-120,ZP,pd,'Podest nach 3 Stufen ('+cm(-ZP)+' unter Flurhöhe = Gelände *): geradeaus die zugemauerte Anbautür mit Verteiler 1 in der Nische, links die Kellertreppe');
  // Kellertreppe: vom Podest weiter nach unten, unter der Treppe ins OG, Richtung Osten bis in den Keller
  if(has('keller')){const NK=11,RK=(ZP-ZKB)/NK;for(let j=1;j<=NK-1;j++)st(rect(xm1,xb,yE-j*T,yE-(j-1)*T),ZP-j*RK,'Kellerstufe '+j+', '+cm(-(ZP-j*RK))+' unter Flurhöhe *');
   lab(m,'Kellertreppe: vom Podest '+NK+' Steigungen à '+cm(RK)+' *',(xm1+xb)/2,6600,-1300,0.55);lab(m,'Ankunft im Keller',(xm1+xb)/2,yE-NK*T-150,-2100,0.55)}
  lab(m,'Treppe ins OG: 16 Steigungen à '+cm(R)+', Auftritt 24,7 *',C[0],6900,2000,0.6);lab(m,'Antritt ins OG',(xm1+xb)/2,yG-150,350,0.55);lab(m,'Austritt OG am Geländer (1 Uhr)',(xa+xm0)/2,yG+150,ZF+300,0.55);
  lab(m,'3 Stufen runter',(xa+xm0)/2,yD+250,300,0.55);lab(m,'Podest → Kellertreppe',(xa+xm0)/2,8000,ZP+300,0.6)}},
 ogflur:{name:'OG: Flur und Treppenhaus',build(h,d,m){
  // Bezug: Flurseite der Badwand D (Wand D 12,1 dick). s = entlang Wand D ab Innenecke Bad C/D, f = vom Flur aus geradeaus (12 Uhr), z ab Fußboden EG.
  const FLD=30,ZF=ZO+FLD,HF=2540,ZC=ZF+HF,TK=20;   // Flurboden 3,0 über Balkenoberkante *, Decke 254,0 gemessen
  const DL=Math.hypot(2998,-8),u=[2998/DL,-8/DL],n=[8/DL,2998/DL],Q=(s,f)=>[u[0]*s+n[0]*(TO+f),4000+u[1]*s+n[1]*(TO+f)];
  const SL=1225-702,SK=2141+473,TW=TI,DS=[505,505+910],DK=[220,220+920],HS=HF-415,HK=HF-427;
  const FE=4365,FS=DS[1]+875,FSK=DK[1]+1000,FG=1630,AL=Math.atan(HF/(FE-FS)),HKN=0,   // Bauherr 23.12. 18:06: Fußpfette auf Höhe OG-Fußboden → Schräge von der Decke (FS) bis auf den Boden an der Treppenhauswand (FE)
  SM=(SL+SK)/2;   // 436,5 ab Badwand: 141,5 (= 50,5 + Tür 91,0) + 114,0 + 181,0; Schräge endet auf der Treppenhauswand, Neigung 45° *
  const nW=new THREE.Vector3(n[0],0,n[1]),zW=new THREE.Vector3(-u[0],0,-u[1]),yW=new THREE.Vector3(0,1,0);
  // Platte im Flur-Raster: Umriss pts in (f, z), Dicke von s1 aus Richtung kleinerer s
  function ext(g,s1,dep,pts,holes,mt,t){const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0]*S,p[1]*S):sh.moveTo(p[0]*S,p[1]*S));
   (holes||[]).forEach(([f0,f1,z0,z1])=>{const hp=new THREE.Path();hp.moveTo(f0*S,z0*S);hp.lineTo(f0*S,z1*S);hp.lineTo(f1*S,z1*S);hp.lineTo(f1*S,z0*S);hp.lineTo(f0*S,z0*S);sh.holes.push(hp)});
   const ge=new THREE.ExtrudeGeometry(sh,{depth:dep*S,bevelEnabled:false}),q=Q(s1,0),mx=new THREE.Matrix4().makeBasis(nW,yW,zW);mx.setPosition(q[0]*S,0,q[1]*S);ge.applyMatrix4(mx);
   const o=new THREE.Mesh(ge,mt);g.add(o);return tag(o,t||'')}
  WALLS.forEach(W=>{if((W.o.userData.t||'').startsWith('Wand D Bad'))W.keep=true});   // Badwand trennt zwei Räume: nie ausblenden
  const rot=M(0xc8372d),gel=M(0xc8372d,{transparent:true,opacity:0.22,depthWrite:false});
  // Boden bis zum Geländer, dahinter Treppenloch
  ext(h,SK,SK-SL,[[0,ZT],[FG,ZT],[FG,ZF],[0,ZF]],[],MT.fob,'Flurboden bis zum Geländer (163,0 ab Badwand). Höhe 3,0 über Balkenoberkante Bad *; Aufbau und Balkenlage im Flur nicht aufgemessen');
  ext(h,SK,SK-SL,[[FG-30,ZF],[FG,ZF],[FG,ZF+3],[FG-30,ZF+3]],[],rot,'Hier beginnt das Geländer: 163,0 ab Badwand (Flurseite *). Länge, Höhe und Form folgen');
  ext(h,SK,SK-1565,[[FG,ZF+880],[FG+40,ZF+880],[FG+40,ZF+920],[FG,ZF+920]],[],gel,'Geländer als Platzhalter: Lage 163,0 gemessen, Höhe 90 *; nur über dem unteren Lauf (Kinderzimmerseite), auf der Schlafzimmerseite (1 Uhr) bleibt der Treppenaustritt frei *');
  // Seitenwände: rechts Schlafzimmer (Richtung Wand C), links Kinderzimmer (Richtung Wand B)
  const pw=[[0,ZT],[FE,ZT],[FE,ZF+HKN],[FS,ZC],[0,ZC]];
  const wS=ext(h,SL,TW,pw,[[DS[0],DS[1],ZF,ZF+HS]],MT.wO,'Wand zum Schlafzimmer, 12,1 *: 70,2 ab Badtür bis Ecke · 50,5 · Tür 91,0 · weiter bis 436,5 ab Badwand (141,5 = 50,5 + Tür 91,0, dann 114,0 + 181,0) zur Treppenhauswand · Türsturz 41,5 unter der Decke (Tür '+cm(HS)+' hoch)');
  WALLS.push({o:wS,n:[-u[0],-u[1]],p:Q(SL-TW,2000)});
  const wK=ext(h,SK+TW,TW,pw,[[DK[0],DK[1],ZF,ZF+HK]],MT.wO,'Wand zum Kinderzimmer, 12,1 *: 47,3 ab Badtür bis Ecke · 22,0 · Tür 92,0 · weiter bis zur Treppenhauswand * · Türsturz 42,7 unter der Decke (Tür '+cm(HK)+' hoch)');
  WALLS.push({o:wK,n:[u[0],u[1]],p:Q(SK+TW,2000)});
  // Treppenhauswand West: Innenmauerwerk über der EG-Außenwand zum Anbau, darauf endet die Schräge
  ext(h,SK+TW,SK-SL+2*TW,[[FE,ZT],[FE+120,ZT],[FE+120,ZF+HKN+TK-80],[FE,ZF+HKN+TK-80]],[],MT.wE,'Treppenhauswand West, Innenmauerwerk (Sandstein 12): Fortsetzung der inneren Schale der EG-Außenwand zum Anbau; darauf liegt die Fußpfette, auf der die Schräge endet. Innenseite 436,5 ab Badwand (gemessen), im EG 435,9 (Plan); Oberkante '+cm(HKN+TK-80)+' über OG-Fußbodenniveau *');
  ext(h,SK+TW,SK-SL+2*TW,[[FE,ZF+HKN+TK-80],[FE+120,ZF+HKN+TK-80],[FE+120,ZF+HKN+TK],[FE,ZF+HKN+TK]],[],MT.bal,'Fußpfette auf der Treppenhauswand, auf Höhe OG-Fußboden und von innen sichtbar (Bauherr); Sparren stehen darauf · 12 × 8 *');
  ext(h,SK+TW,SK-SL+2*TW,[[FE+180,ZT],[FE+300,ZT],[FE+300,ZF+HKN+TK],[FE+180,ZF+HKN+TK]],[],MT.kl,'Treppenhauswand West, Vorsatzschale Klinker 12 vor 6 cm Luftschicht, wie im EG *');
  // Decke und Schräge
  const dk=ext(h,SK,SK-SL,[[0,ZC],[FS,ZC],[FS,ZC+TK],[0,ZC+TK]],[],MT.put,'Flurdecke 254,0 über dem Boden (gemessen); flach bis 87,5 hinter der Schlafzimmertür');
  W3.push({o:dk,n:[0,0,1],p:[...Q(SM,FS/2),ZC+TK]});
  const sr=ext(h,SK,SK-SL,[[FS,ZC],[FE,ZF+HKN],[FE,ZF+HKN+TK],[FS,ZC+TK]],[],MT.put,'Dachschräge: beginnt 229,0 ab Badwand (87,5 hinter der Schlafzimmertür, gemessen), endet auf der Fußpfette über der Treppenhauswand 436,5 ab Badwand; Neigung '+(AL*180/Math.PI).toFixed(1).replace('.',',')+'° aus Decke 254,0 und Schrägenbeginn (gemessen) mit Fußpfette auf Fußbodenhöhe (Bauherr)');
  W3.push({o:sr,n:[n[0]*Math.sin(AL),n[1]*Math.sin(AL),Math.cos(AL)],p:[...Q(SM,(FS+FE)/2),(ZC+ZF+HKN)/2+TK]});
  // links gemessen: Schräge 100,0 hinter der Kinderzimmertür (Abweichung zum rechten Maß)
  ext(h,SK,6,[[FSK-12,ZC-350],[FSK+12,ZC-350],[FSK+12,ZC],[FSK-12,ZC]],[],rot,'Links gemessen: Schräge beginnt 100,0 hinter der Kinderzimmertür = '+cm(FSK)+' ab Badwand. Rechts: '+cm(FS)+'. Unterschied '+cm(FS-FSK)+' – Kontrollmaß offen');
  // Maße
  const L=(t,s,f,z,sc)=>{const q=Q(s,f);return lab(m,t,q[0],q[1],z,sc||0.55)};
  L('47,3',(2141+SK)/2,70,ZF+1500);L('22,0',SK-70,DK[0]/2,ZF+1500,0.5);L('Tür Kinderzimmer 92,0',SK-70,(DK[0]+DK[1])/2,ZF+HK+150);L('Sturz 42,7 unter Decke',SK-70,(DK[0]+DK[1])/2,ZF+HK-150,0.5);
  L('70,2',(SL+1225)/2,70,ZF+1500);L('50,5',SL+70,DS[0]/2,ZF+1500,0.5);L('Tür Schlafzimmer 91,0',SL+70,(DS[0]+DS[1])/2,ZF+HS+150);L('Sturz 41,5 unter Decke',SL+70,(DS[0]+DS[1])/2,ZF+HS-150,0.5);
  L('436,5 ab Badwand bis Treppenhauswand (141,5 + 114,0 + 181,0)',SL+70,2900,ZF+700);L('Schräge endet auf der Fußpfette, '+cm(HKN)+' *',SM,FE-60,ZF+HKN-150,0.55);L('Decke 254,0',SM,700,ZC-200,0.6);
  L('87,5 flach, dann Schräge',SL+70,DS[1]+437,ZC-140,0.5);L('links: 100,0 → '+cm(FSK)+' / rechts '+cm(FS),SK-70,FSK,ZC-480,0.5);
  L('Geländer ab 163,0',SM,FG,ZF+1050,0.6);L('Treppenloch mit Treppe (angenommen)',SM,(FG+FE)/2,ZF+150,0.55);L('Schräge '+(AL*180/Math.PI).toFixed(1).replace('.',',')+'° *',SM,(FS+FE)/2,(ZC+ZF+HKN)/2+250,0.55);
  L('Badtür 91,6',(1225+2141)/2,-60,ZF+2250,0.5)}}
};
// ---------- Leitungen: Rohrzug, Markierung für Wanddurchbrüche ----------
const PIPES=[];
function PIPE(g,pts,r,mt,t){for(let i=1;i<pts.length;i++){const A=V(...pts[i-1]),B=V(...pts[i]),L=A.distanceTo(B);if(L<1e-6)continue;const o=new THREE.Mesh(new THREE.CylinderGeometry(r*S,r*S,L,12),mt);o.position.copy(A).add(B).multiplyScalar(0.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());g.add(o);tag(o,t);o.userData.lt=1}
 for(let i=1;i<pts.length-1;i++){const k=new THREE.Mesh(new THREE.SphereGeometry(r*S,12,8),mt);k.position.copy(V(...pts[i]));g.add(k);tag(k,t)}PIPES.push({p:pts.map(q=>q.slice()),r,t})}
const MKM=M(0xff8a00,{transparent:true,opacity:0.45,depthWrite:false});
function HOLE(g,m,x0,x1,y0,y1,z0,z1,t,lx,ly,lz){const o=boxm(g,x0,x1,y0,y1,z0,z1,MKM,'Durchbruch: '+t+' · Mitte x '+Math.round((x0+x1)/2)+' · y '+Math.round((y0+y1)/2)+' · z '+Math.round((z0+z1)/2)+' mm');o.userData.hole=1;o.userData.lt=1;lab(m,'⌀ '+t.split(':')[0],lx??(x0+x1)/2,ly??(y0+y1)/2,lz??z1+120,0.42);return o}
// ---------- Badmodell im Hausmodell (bad-details.js) ----------
function ROD0(g,a,b,r,mt,t){const A=V(...a),B=V(...b),L=A.distanceTo(B);if(L<1e-6)return;const o=new THREE.Mesh(new THREE.CylinderGeometry(r*S,r*S,L,16),mt);o.position.copy(A).add(B).multiplyScalar(0.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());g.add(o);tag(o,t);o.userData.lt=1;o.userData.rod=1;return o}
// Heizkreisverteiler zum Erkennen: Vorlauf oben (rot, Durchflussmesser), Rücklauf unten (blau, Ventile mit Stellantrieben), Abgänge 50 mm nach unten, Kugelhähne an der Zuleitung, Entlüfter und KFE-Hahn am Ende, Wandhalter, offener Schrank
function VERT(g0,m,o){const AY=o.ax==='y',mp=q=>AY?[q[1],q[0],q[2]]:q,g={add:x=>g0.add(x)};const ROD=(G,a,b,r,mt,t)=>ROD0(g0,mp(a),mp(b),r,mt,t);const f=o.f,yR=o.yW+f*55,yV=o.yW+f*100,zR=o.zR,zV=zR+210,n=o.n,xs=o.xs,xe=xs+110+50*(n-1),N=o.name,T=t=>N+': '+t;
 const ST=M(0xc3c8cc),MS=M(0xc9a24a),RD=M(0xd23a2a),BL=M(0x2f6fd6),WH=M(0xf4f4f2),GL=M(0xbfe3f5,{transparent:true,opacity:0.6}),CB=M(0xdfe3e6,{transparent:true,opacity:0.35,depthWrite:false});
 const B=(x0,x1,y0,y1,z0,z1,mt,t)=>{const a0=Math.min(x0,x1),a1=Math.max(x0,x1),d0=Math.min(y0,y1),d1=Math.max(y0,y1);const q=AY?boxm(g0,d0,d1,a0,a1,z0,z1,mt,t):boxm(g0,a0,a1,d0,d1,z0,z1,mt,t);q.userData.lt=1;return q};
 ROD(g,[xs,yV,zV],[xe,yV,zV],17,ST,T('Vorlaufbalken Edelstahl, Anschluss 1″ (rot = Vorlauf)'));ROD(g,[xs,yR,zR],[xe+45,yR,zR],17,ST,T('Rücklaufbalken Edelstahl, Anschluss 1″ (blau = Rücklauf)'));
 for(let k=0;k<n;k++){const x=xs+55+50*k,h='Abgang '+(k+1)+' von '+n;
  ROD(g,[x,yV,zV-17],[x,yV,zV-62],11,MS,T(h+' Vorlauf: Eurokonus ¾″ nach unten, Heizkreis noch nicht angeschlossen'));ROD(g,[x,yV,zV-62],[x,yV,zV-72],12,RD,T(h+' Vorlauf: Schutzkappe'));
  ROD(g,[x,yR,zR-17],[x,yR,zR-62],11,MS,T(h+' Rücklauf: Eurokonus ¾″ nach unten'));ROD(g,[x,yR,zR-62],[x,yR,zR-72],12,BL,T(h+' Rücklauf: Schutzkappe'));
  ROD(g,[x,yV,zV+17],[x,yV,zV+30],10,MS,T(h+': Durchflussmesser (Unterteil)'));ROD(g,[x,yV,zV+30],[x,yV,zV+95],12,GL,T(h+': Durchflussmesser, Schauglas l/min'));ROD(g,[x,yV,zV+95],[x,yV,zV+110],13,RD,T(h+': Durchflussmesser, Einstellkappe'));
  ROD(g,[x,yR,zR+17],[x,yR,zR+40],10,MS,T(h+': Ventileinsatz im Rücklauf'));ROD(g,[x,yR,zR+40],[x,yR,zR+95],21,WH,T(h+': Stellantrieb 230 V (Raumregelung)'))}
 // Kugelhähne mit Winkel nach unten an der Zuleitungsseite (rechts in Balkenrichtung)
 ROD(g,[xe,yV,zV],[xe+40,yV,zV],18,MS,T('Kugelhahn 1″ Vorlauf'));B(xe-5,xe+45,yV-6,yV+6,zV+18,zV+26,RD,T('Kugelhahn Vorlauf: Hebel rot, längs = offen'));ROD(g,[xe+40,yV,zV],[xe+50,yV,zV],16,MS,T('Winkel 1″ Vorlauf'));ROD(g,[xe+50,yV,zV+16],[xe+50,yV,zV-70],16,MS,T('Winkel 1″ Vorlauf nach unten: hier kommt die Zuleitung an'));
 ROD(g,[xe+45,yR,zR],[xe+85,yR,zR],18,MS,T('Kugelhahn 1″ Rücklauf'));B(xe+40,xe+90,yR-6,yR+6,zR+18,zR+26,BL,T('Kugelhahn Rücklauf: Hebel blau, längs = offen'));ROD(g,[xe+85,yR,zR],[xe+95,yR,zR],16,MS,T('Winkel 1″ Rücklauf'));ROD(g,[xe+95,yR,zR+16],[xe+95,yR,zR-70],16,MS,T('Winkel 1″ Rücklauf nach unten: hier kommt die Zuleitung an'));
 // Endstücke mit Entlüfter und Füll-/Entleerhahn
 [[yV,zV,'Vorlauf'],[yR,zR,'Rücklauf']].forEach(([y,z,w])=>{ROD(g,[xs-28,y,z],[xs,y,z],17,MS,T('Endstück '+w));ROD(g,[xs-14,y,z+17],[xs-14,y,z+48],7,MS,T('Schnellentlüfter '+w));ROD(g,[xs-14,y,z+48],[xs-14,y,z+56],9,WH,T('Schnellentlüfter '+w+': Kappe'));ROD(g,[xs-14,y,z-17],[xs-14,y,z-52],7,MS,T('Füll- und Entleerhahn (KFE) '+w));ROD(g,[xs-14,y,z-52],[xs-14,y,z-60],9,w==='Vorlauf'?RD:BL,T('KFE-Hahn '+w+': Kappe'))});
 // Wandhalter
 [xs+18,xe-18].forEach(x=>{B(x-15,x+15,o.yW,o.yW+f*6,zR-60,zV+60,ST,T('Wandhalter, Schellen schallgedämmt'));B(x-6,x+6,o.yW,yR,zR-6,zR+6,ST,T('Wandhalter Arm'));B(x-6,x+6,o.yW,yV,zV-6,zV+6,ST,T('Wandhalter Arm'))});
 // Schrank (Tür weggelassen)
 const [c0,c1,d0,d1]=o.cab,yb=o.yW,yf=o.yW+f*o.dep;
 B(c0,c1,yb,yb+f*2,d0,d1,CB,T('Verteilerschrank Rückwand'));B(c0,c1,yb,yf,d0,d0+2,CB,T('Verteilerschrank Boden'));B(c0,c1,yb,yf,d1-2,d1,CB,T('Verteilerschrank Deckel'));B(c0,c0+2,yb,yf,d0,d1,CB,T('Verteilerschrank Seitenwand'));B(c1-2,c1,yb,yf,d0,d1,CB,T('Verteilerschrank Seitenwand'));
 B(c0,c1,yf-f*12,yf,d0,d0+40,CB,T('Verteilerschrank Rahmen unten (Tür im Modell weggelassen)'));
 lab(m,N,...mp([(c0+c1)/2,yf+f*40,d1+150]),0.6);
 return {VL:mp([xe+50,yV,zV-70]),RL:mp([xe+95,yR,zR-70])}}
const LTRX=/Trinkwasser|Raxofix|Vorlauf|Rücklauf|Heizkreis|Fallleitung|HTsafe|SKOLAN|Abwasser|Leerrohr|NYM|KNX|Kleinspannung|Pressverbinder|Übergangsstück|Wandscheibe|Armatur|Bodenablauf|Ablauf|Siphon|Heizplatte|Heizmatte|Spülkasten|Geräteverbind|Abzweigdose|Schelle T/;
function badDet(g){const D=window.BAD_DET;if(!D)return false;
 const bin=atob(D.B),n=bin.length>>1,BI=new Int16Array(n);for(let i=0;i<n;i++){let v=bin.charCodeAt(2*i)|(bin.charCodeAt(2*i+1)<<8);if(v>32767)v-=65536;BI[i]=v}
 const mats=D.MT.map(([c,op,ds])=>new THREE.MeshLambertMaterial({color:c,transparent:op<1,opacity:op,side:ds?THREE.DoubleSide:THREE.FrontSide,depthWrite:op>=0.5}));
 const shp=i=>{const [p,hs]=D.SH[i],sh=new THREE.Shape();for(let k=0;k<p.length;k+=2)k?sh.lineTo(p[k],p[k+1]):sh.moveTo(p[k],p[k+1]);hs.forEach(h=>{const H=new THREE.Path();for(let k=0;k<h.length;k+=2)k?H.lineTo(h[k],h[k+1]):H.moveTo(h[k],h[k+1]);sh.holes.push(H)});return sh};
 const GR=new Map(),M4=new THREE.Matrix4(),P3=new THREE.Vector3(),Q4=new THREE.Quaternion(),SC=new THREE.Vector3();
 D.O.forEach(o=>{const [ty,a,mi,ti,c,px,py,pz,qx,qy,qz,qw,sx,sy,sz]=o;let geo;
  if(ty==='b')geo=new THREE.BoxGeometry(a[0],a[1],a[2]);else if(ty==='c')geo=new THREE.CylinderGeometry(a[0],a[1],a[2],a[3],1,!!a[4],a[5],a[6]);
  else if(ty==='s')geo=new THREE.SphereGeometry(a[0],a[1],a[2],a[3],a[4],a[5],a[6]);else if(ty==='p')geo=new THREE.PlaneGeometry(a[0],a[1]);
  else if(ty==='e')geo=new THREE.ExtrudeGeometry(a[0].map(shp),{depth:a[1],steps:a[2]||1,bevelEnabled:false});else if(ty==='h')geo=new THREE.ShapeGeometry(a[0].map(shp));
  else{geo=new THREE.BufferGeometry();const f=new Float32Array(a[1]*3);for(let i=0;i<f.length;i++)f[i]=BI[a[0]+i]/5000;geo.setAttribute('position',new THREE.BufferAttribute(f,3));geo.computeVertexNormals()}
  if(geo.index)geo=geo.toNonIndexed();if(!geo.attributes.normal)geo.computeVertexNormals();
  P3.set(px,py,pz);Q4.set(qx,qy,qz,qw);SC.set(sx??1,sy??1,sz??1);M4.compose(P3,Q4,SC);geo.applyMatrix4(M4);
  const tt=D.L[ti]||'Bad: Bauteil aus dem Badmodell',gk=mi+'|'+(c==='A'||LTRX.test(tt)?1:0);if(!GR.has(gk))GR.set(gk,[]);GR.get(gk).push([geo,tt])});
 GR.forEach((list,gk)=>{const mi=+gk.split('|')[0];let n=0;list.forEach(([q])=>n+=q.attributes.position.count);const pos=new Float32Array(n*3),nor=new Float32Array(n*3),parts=[];let off=0;
  list.forEach(([q,t])=>{const c=q.attributes.position.count;pos.set(q.attributes.position.array,off*3);nor.set(q.attributes.normal.array,off*3);q.computeBoundingBox();parts.push([off/3,(off+c)/3,t,q.boundingBox.clone()]);off+=c;q.dispose()});
  const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(pos,3));ng.setAttribute('normal',new THREE.BufferAttribute(nor,3));ng.computeBoundingSphere();
  const mm=new THREE.Mesh(ng,mats[mi]);mm.userData.parts=parts;mm.userData.t='Bad: Bauteil aus dem Badmodell';if(gk.endsWith('|1'))mm.userData.lt=1;g.add(mm)});
 return true}
// ---------- Aufbau ----------
const G={};(cfg.rooms||Object.keys(ROOMS)).forEach(k=>{const R=ROOMS[k],h=new THREE.Group(),d=new THREE.Group(),m=new THREE.Group();scene.add(h,d,m);R.build(h,d,m);G[k]={R,h,d,m,on:!(cfg.off||[]).includes(k),det:!!(cfg.details||{})[k]&&d.children.length>0,dim:!!cfg.dims}});
// ---------- Bedienung ----------
const AX=new THREE.Group();AX.visible=false;scene.add(AX);
{const ln=(pts,c,o)=>{const g=new THREE.BufferGeometry().setFromPoints(pts.map(q=>V(q[0],q[1],q[2])));AX.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:c,transparent:o<1,opacity:o})))},R=[];
 for(let x=-5000;x<=8000;x+=1000)R.push([x,-1000,0],[x,17000,0]);for(let y=-1000;y<=17000;y+=1000)R.push([-5000,y,0],[8000,y,0]);ln(R,0x8a8a8a,0.35);
 const T=(k,c,n0,n1)=>{const P=[],at=v=>[k===0?v:0,k===1?v:0,k===2?v:0];P.push(at(n0),at(n1));for(let v=Math.ceil(n0/500)*500;v<=n1;v+=500){const s=v%1000?60:120,b=at(v);if(k===2)P.push([b[0]-s,b[1],b[2]],[b[0]+s,b[1],b[2]]);else P.push([b[0],b[1],b[2]-s],[b[0],b[1],b[2]+s]);if(v&&!(v%1000))lab(AX,'xyz'[k]+' '+v,b[0],b[1],b[2]+(k===2?0:200),0.42)}ln(P,c,1)};
 T(0,0xd23a2a,-5000,8000);T(1,0x2a9d3a,-1000,17000);T(2,0x2f6fd6,-2500,9000);lab(AX,'0 = Innenecke Büro an Straßen- und Küchenwand, Flurhöhe',0,0,400,0.45);lab(AX,'x → Süden',8300,0,0,0.5);lab(AX,'y → Westen (Garten)',0,17300,0,0.5);lab(AX,'z ↑ (mm)',0,0,9300,0.5)}
const st={lt:false,wT:false,au:false,az:-0.75,el:0.55,rad:cfg.rad||9.5,tg:(cfg.tg||[1.5,2.4,2.0]).slice()};
const GH=new THREE.MeshLambertMaterial({color:0xb9b2a6,transparent:true,opacity:0.07,depthWrite:false});
function xray(on){scene.traverse(o=>{if(!o.isMesh||o.userData.lt||/^Fallleitung/.test(o.userData.t||''))return;if(on){if(!o.userData.om){o.userData.om=o.material;o.material=GH}}else if(o.userData.om){o.material=o.userData.om;delete o.userData.om}})}
function vis(){Object.values(G).forEach(r=>{r.h.visible=r.on;r.d.visible=r.on&&r.det;r.m.visible=r.on&&r.dim});const bd=!!(G.bad&&G.bad.on&&G.bad.det&&window.BAD_DET);Object.values(G).forEach(r=>r.h.children.forEach(o=>{if(o.userData.hod)o.visible=!(r.det&&r===G.bad&&bd);if(o.userData.hodBad)o.visible=!bd;if(o.userData.hodEG)o.visible=!(G.eg&&G.eg.on&&G.eg.det)}));xray(st.lt);menu();draw()}
const VIEWS=cfg.views||{'Übersicht':[-0.75,0.55,9.5,[1.5,2.4,2.0]],'Von oben':[-0.02,1.45,9,[1.5,1.2,2.0]]};
function setV(k){const v=VIEWS[k];st.az=v[0];st.el=v[1];st.rad=v[2];st.tg=v[3].slice();st.au=v[4]===true;menu();draw()}
let rq=false;function draw(){if(rq)return;rq=true;requestAnimationFrame(()=>{rq=false;const w=host.clientWidth||360,h=host.clientHeight||480;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();
 const ce=Math.cos(st.el),rr=st.rad*Math.max(1,0.85/cam.aspect);cam.position.set(st.tg[0]+rr*ce*Math.sin(st.az),st.tg[1]+rr*Math.sin(st.el),st.tg[2]+rr*ce*Math.cos(st.az));cam.lookAt(st.tg[0],st.tg[1],st.tg[2]);
 const cx=cam.position.x/S,cy=cam.position.z/S;WMAT.forEach(m=>{m.opacity=st.wT?0.25:1;m.depthWrite=!st.wT});
 WALLS.forEach(W=>{const out=(cx-W.p[0])*W.n[0]+(cy-W.p[1])*W.n[1]>60;W.o.visible=st.wT||st.au||!!W.keep||!out});AU.forEach(o=>{o.visible=st.au});const cz=cam.position.y/S;W3.forEach(W=>{const out=(cx-W.p[0])*W.n[0]+(cy-W.p[1])*W.n[1]+(cz-W.p[2])*W.n[2]>60;W.o.visible=st.wT||st.au||!out});LW.forEach(sp=>{const [n,p]=sp.userData.w;sp.visible=st.wT||st.au||!((cx-p[0])*n[0]+(cy-p[1])*n[1]>60)});ren.render(scene,cam)})}
// Menü (klein, oben links im Bild)
const mb=document.createElement('button'),pn=document.createElement('div');mb.textContent='☰ Räume';
mb.style.cssText='position:absolute;left:8px;top:8px;z-index:6;white-space:nowrap;font:13px sans-serif;background:rgba(251,250,247,0.95);border:1px solid #cfc8bc;border-radius:999px;padding:5px 11px';
pn.style.cssText='position:absolute;left:8px;top:42px;z-index:6;display:none;background:rgba(251,250,247,0.97);border:1px solid #cfc8bc;border-radius:12px;padding:8px 10px;font:13px/1.3 sans-serif;max-width:88%;max-height:calc(100% - 52px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-shadow:0 2px 10px rgba(0,0,0,0.15)';
host.appendChild(mb);host.appendChild(pn);mb.onclick=()=>{pn.style.display=pn.style.display==='none'?'block':'none'};
const LTon=!!(G.heizung||G.wasser),ltT=()=>{st.lt=!st.lt;Object.entries(G).forEach(([k,r])=>{if(r.d.children.length)r.det=st.lt?true:!!(cfg.details||{})[k];if(k==='bad'||k==='wasser'||k==='heizung')r.on=st.lt?true:!(cfg.off||[]).includes(k)});st.wT=st.lt};
const lb=document.createElement('button');lb.textContent='Leitungen + Details';if(LTon){host.appendChild(lb);lb.onclick=e=>{e.stopPropagation();ltT();vis()}}
const lbS=()=>{lb.style.cssText='position:absolute;top:8px;left:'+(16+(mb.offsetWidth||90))+'px;z-index:6;white-space:nowrap;font:13px sans-serif;border-radius:999px;padding:5px 11px;border:1px solid '+(st.lt?'#33574A':'#cfc8bc')+';background:'+(st.lt?'#E6EBE6':'rgba(251,250,247,0.95)')+';color:'+(st.lt?'#33574A':'#16130F')};
const B=(txt,on,f)=>{const b=document.createElement('button');b.textContent=txt;b.style.cssText='font:12px sans-serif;margin:2px 4px 2px 0;padding:3px 9px;border-radius:999px;border:1px solid '+(on?'#33574A':'#cfc8bc')+';background:'+(on?'#E6EBE6':'#fff')+';color:'+(on?'#33574A':'#16130F');b.onclick=e=>{e.stopPropagation();f();vis()};return b};
function menu(){pn.innerHTML='';Object.values(G).forEach(r=>{const row=document.createElement('div');row.style.cssText='margin:3px 0 6px';const t=document.createElement('div');t.textContent=r.R.name;t.style.cssText='font-weight:600;margin-bottom:2px';row.appendChild(t);
  row.appendChild(B(r.on?'sichtbar':'ausgeblendet',r.on,()=>{r.on=!r.on}));if(r.d.children.length)row.appendChild(B('Details',r.det,()=>{r.det=!r.det}));if(r.m.children.length)row.appendChild(B('Maße',r.dim,()=>{r.dim=!r.dim}));pn.appendChild(row)});
 const g=document.createElement('div');g.style.cssText='border-bottom:1px solid #e2dcd1;padding-bottom:6px;margin-bottom:6px';g.appendChild(B('Wände durchsichtig',st.wT,()=>{st.wT=!st.wT}));g.appendChild(B('Geschlossen (von außen)',st.au,()=>{st.au=!st.au}));g.appendChild(B('Koordinaten (mm)',AX.visible,()=>{AX.visible=!AX.visible}));if(LTon)g.appendChild(B('Alle Leitungen + alle Details',st.lt,ltT));Object.keys(VIEWS).forEach(k=>g.appendChild(B(k,false,()=>setV(k))));
 g.appendChild(B('Vollbild',!!document.fullscreenElement,()=>{if(document.fullscreenElement)document.exitFullscreen();else if(host.requestFullscreen)host.requestFullscreen()}));pn.insertBefore(g,pn.firstChild);lbS()}
document.addEventListener('fullscreenchange',()=>{menu();draw()});
// Antippen
const tip=document.createElement('div');tip.style.cssText='position:absolute;display:none;pointer-events:none;z-index:5;max-width:78%;background:rgba(255,255,255,0.97);color:#1f1f1f;border:1px solid #888;border-radius:8px;padding:6px 9px;font:13px/1.35 sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.25);white-space:pre-line';host.appendChild(tip);let SEL=null;
function tapInfo(e){const r=ren.domElement.getBoundingClientRect(),mm=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),rc=new THREE.Raycaster();rc.setFromCamera(mm,cam);let f=null,hp=null,ft='',fb=null;
 for(const hh of rc.intersectObjects(scene.children,true)){const o=hh.object;if(!o.isMesh||!o.userData.t)continue;let v=true,p=o;while(p){if(!p.visible){v=false;break}p=p.parent}if(!v)continue;const mt=o.material;if(mt&&mt.transparent&&mt.opacity<0.2&&!o.userData.hole)continue;f=o;hp=hh.point;ft=o.userData.t;if(o.userData.parts&&hh.faceIndex!=null){const pp=o.userData.parts.find(q=>hh.faceIndex>=q[0]&&hh.faceIndex<q[1]);if(pp){ft=pp[2]||ft;fb=pp[3].clone().applyMatrix4(o.matrixWorld)}}break}
 if(SEL){scene.remove(SEL);SEL=null}if(!f){tip.style.display='none';draw();return}SEL=fb?new THREE.Box3Helper(fb,0xff3b30):new THREE.BoxHelper(f,0xff3b30);SEL.material.depthTest=false;SEL.renderOrder=20;scene.add(SEL);
 {const q=v=>Math.round(v/S),bx=fb||new THREE.Box3().setFromObject(f);tip.textContent=ft+'\nPunkt: x '+q(hp.x)+' · y '+q(hp.z)+' · z '+q(hp.y)+' mm\nBauteil: x '+q(bx.min.x)+' … '+q(bx.max.x)+' · y '+q(bx.min.z)+' … '+q(bx.max.z)+' · z '+q(bx.min.y)+' … '+q(bx.max.y)}tip.style.display='block';const W=host.clientWidth,tw=tip.offsetWidth,th=tip.offsetHeight;let x=e.clientX-r.left-tw/2,y=e.clientY-r.top-th-28;x=Math.max(4,Math.min(W-tw-4,x));if(y<4)y=e.clientY-r.top+28;tip.style.left=x+'px';tip.style.top=y+'px';draw()}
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
