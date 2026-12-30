// === 換頁、逐步顯示 ===
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const stage=$('.deck-stage'),S=$$('.slide'),court=$('#court'),OPT=S.findIndex(s=>s.dataset.opt!==undefined);
const LED=['#1746FF','#4B3CF5','#7A2EE8','#A628CF','#D022A4','#F03A5C','#FF4A22','#FF6A00'];
let i=0,step=0;const t0=Date.now();
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(${(innerWidth-1920*k)/2}px,${(innerHeight-1080*k)/2}px) scale(${k})`}
const steps=s=>Math.max(0,...$$('[data-step]',s).map(e=>+e.dataset.step));
function paint(){$$('[data-step]',S[i]).forEach(e=>e.classList.toggle('on',+e.dataset.step<=step));S[i].dispatchEvent(new CustomEvent('step',{detail:step}))}
function go(n,all){n=Math.max(0,Math.min(S.length-1,n));S[i].classList.remove('active');i=n;S[i].classList.add('active');step=all?steps(S[i]):0;
  history.replaceState(null,'','#'+(i+1));court.style.transform=`translate(${(i*53)%7*70-210}px,${(i*37)%5*70-140}px) rotate(${(i*47)%90-45}deg)`;court.style.opacity=S[i].dataset.court||.2;
  const inOpt=i>=OPT,a=inOpt?OPT:0,z=inOpt?S.length:OPT,lit=Math.max(1,Math.round((i-a+1)/(z-a)*8));
  $$('#bar i').forEach((b,k)=>{const on=k<lit;b.style.background=on?LED[k]:'';b.style.boxShadow=on?`0 0 16px ${LED[k]}88`:''});
  $$('video').forEach(v=>S[i].contains(v)?v.play().catch(()=>{}):v.pause());
  note();scene(S[i].dataset.gl||'');paint()}
const next=()=>step<steps(S[i])?(step++,paint()):i<S.length-1&&go(i+1);
const prev=()=>step>0?(step--,paint()):i&&go(i-1,true);
function note(){const m=Math.floor((Date.now()-t0)/60000);$('#note').innerHTML=`<b>${i+1}／${S.length}　已過 ${m} 分</b>`;$('#note').append(S[i].dataset.note||'')}
const toc=$('#toc');S.forEach((s,k)=>{if(k===0||k===OPT)toc.insertAdjacentHTML('beforeend',`<h3>${k?'有時間才上：AI＋Scratch':'主課程'}</h3>`);const b=document.createElement('button');b.textContent=`${k+1}　${s.dataset.t}`;b.onclick=()=>{toc.classList.remove('show');go(k)};toc.append(b)});
addEventListener('keydown',e=>{if(e.target.matches('input')){if(e.key==='Enter')$('#add').click();return}
  if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;
  if(k===' '&&S[i].id==='sim'){e.preventDefault();if(!e.repeat)jump();return}
  if(k===' '&&e.target.matches('button'))return;
  if(['ArrowRight','ArrowDown','PageDown',' '].includes(k)){e.preventDefault();next()}
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(k)){e.preventDefault();prev()}
  else if(k==='Home')go(0);else if(k==='End')go(OPT-1);
  else if(k==='n'||k==='N'){note();$('#note').classList.toggle('show')}
  else if(k==='o'||k==='O')toc.classList.toggle('show');else if(k==='Escape')toc.classList.remove('show');
  else if(k==='f'||k==='F')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()});
$('.deck-viewport').addEventListener('click',e=>{if(e.target.closest('a,button,input'))return;e.clientX<innerWidth*.2?prev():next()});
let tx=null;addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
addEventListener('touchend',e=>{if(tx===null)return;const d=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(d)>60)d<0?next():prev()});
addEventListener('resize',fit);addEventListener('hashchange',()=>go((parseInt(location.hash.slice(1))||1)-1));
// === 倒數計時 ===
$$('[data-timer]').forEach(b=>{let h,left;const full=b.textContent;b.onclick=()=>{if(h){clearInterval(h);h=null;b.textContent=full;return}left=+b.dataset.timer;const show=()=>b.textContent=left>0?`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`:'時間到！';show();h=setInterval(()=>{left--;show();if(left<=0){clearInterval(h);h=null}},1000)}});
// === 圖表小工具 ===
const NS='http://www.w3.org/2000/svg';
function el(p,t,a,txt){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;p.append(e);return e}
// 體重適中人數（由原統計長條圖判讀）
{const v=$('#wt'),A=[['二',68,61],['三',75,72],['四',63,56],['五',51,45],['六',42,39]],y=n=>600-n*7;
 el(v,'line',{x1:0,x2:980,y1:600,y2:600,stroke:'#0E1538','stroke-width':5});
 A.forEach(([g,a,b],k)=>{const x=k*196+10;[[a,'#1746FF',0],[b,'#FF5A00',84]].forEach(([n,c,dx],j)=>{const r=el(v,'rect',{x:x+dx,y:y(n),width:78,height:600-y(n),fill:c,class:'grow'});r.style.transitionDelay=k*.09+j*.35+'s';el(v,'text',{x:x+dx+39,y:y(n)-14,'text-anchor':'middle','font-size':34,'font-weight':900,fill:c},n)});el(v,'text',{x:x+81,y:650,'text-anchor':'middle','font-size':32,'font-weight':700,fill:'#0E1538'},g+'年級')})}
// 三班實測原始資料：[實際, 測得]，每列依序為器材 1～6 的 A、B 組
const RAW={跳繩:[[[50,41],[51,47],[50,119],[50,47],[50,49],[50,53],[58,53],[50,89],[51,44],[49,56],[50,20],[50,12]],[[50,27],[50,67],[50,21],[50,24],[50,65],[50,62],[50,80],[50,75],[50,46],[50,52],[50,48],[50,50]],[[50,16],[50,21],[50,45],[50,69],[50,53],[50,91],[50,12],[50,46],[58,72],[50,35],[50,23],[50,33]]],
 跑步:[[[50,35],[50,36],[50,46],[50,48],[50,26],[50,35],[50,61],[50,44],[50,52],[50,36],[50,9],[50,5]],[[50,28],[50,37],[50,32],[50,38],[46,37],[50,60],[50,47],[50,65],[50,33],[50,47],[56,48],[50,47]],[[50,4],[50,6],[50,15],[50,40],[46,24],[50,44],[50,34],[50,33],[50,43],[50,41],[56,16],[50,16]]],
 仰臥起坐:[[],[[10,5],[10,11],[10,5],[10,20],[10,9],[10,15],[11,37],[10,37],[10,11],[10,10],[10,31],[10,11]],[[10,5],[10,7],[10,29],[10,9],[10,2],[10,15],[11,0],[10,3],[10,10],[10,21],[10,14],[10,13]]]};
function plot(k){const v=$('#dots'),rows=RAW[k],max=k==='仰臥起坐'?4:2.5,x=r=>40+r/max*1560;v.replaceChildren();
 el(v,'rect',{x:x(.9),y:20,width:x(1.1)-x(.9),height:430,fill:'#00775C',opacity:.18});
 for(let t=0;t<=max;t+=.5){el(v,'line',{x1:x(t),x2:x(t),y1:20,y2:450,stroke:'#0E1538','stroke-width':t===1?7:2,opacity:t===1?1:.16});el(v,'text',{x:x(t),y:500,'text-anchor':'middle','font-size':28,'font-weight':t===1?900:500,fill:'#0E1538'},t===1?'剛好':t+' 倍')}
 let hit=0,all=0;rows.forEach((row,j)=>row.forEach(([a,m],q)=>{const e=Math.abs(m-a)/a,ok=e<=.1+1e-9;all++;hit+=ok;
  const c=el(v,'circle',{cx:x(m/a),cy:70+j*150+(q%4)*26,r:17,fill:ok?'#00775C':'#FF5A00','fill-opacity':.88,stroke:'#F3F5F2','stroke-width':3,class:'drop'});c.style.animationDelay=q*.03+j*.15+'s';el(c,'title',{},`實際 ${a}，測得 ${m}`)}));
 $('#hit').textContent=hit;$('#all').textContent=all;$$('.tab').forEach(t=>t.setAttribute('aria-pressed',t.dataset.k===k))}
$$('.tab').forEach(t=>t.onclick=()=>plot(t.dataset.k));plot('跳繩');
// === 現場數據 ===
const live=[];function drawLive(){const v=$('#live'),x=n=>60+Math.min(n,60)/60*1500;v.replaceChildren();
 el(v,'line',{x1:60,x2:1560,y1:180,y2:180,stroke:'#0E1538','stroke-width':5});[0,10,20,30,40,50,60].forEach(n=>{el(v,'text',{x:x(n),y:235,'text-anchor':'middle','font-size':n===20?44:28,'font-weight':n===20?900:500,fill:'#0E1538'},n===60?'60＋':n)});
 el(v,'line',{x1:x(20),x2:x(20),y1:10,y2:195,stroke:'#0E1538','stroke-width':8});
 const cnt={};live.forEach(n=>{const k=Math.min(n,60);cnt[k]=(cnt[k]||0)+1;el(v,'circle',{cx:x(n),cy:158-(cnt[k]-1)*38,r:18,fill:Math.abs(n-20)<=2?'#00775C':'#FF5A00',class:'drop'})});
 if(live.length){const w=live.reduce((a,b)=>Math.abs(b-20)>Math.abs(a-20)?b:a);$('#worst').textContent=`${live.length} 支手機，差最多的測到 ${w}，誤差 ${Math.round(Math.abs(w-20)/20*100)}%`}}
$('#add').onclick=()=>{const f=$('#val'),n=parseInt(f.value);if(n>=0&&n<1000){live.push(n);drawLive()}f.value='';f.focus()};drawLive();
// === 機台模擬：每跳 +1，每 0.5 秒 −1 ===
let lv=0,useMax=true,useMin=true;const simS=$('#sim');
function simDraw(){$('#lv').textContent=lv;const h=$('#hint');
 h.textContent=lv>8?`燈早就滿了，數字還在漲。現在停下來，要等 ${((lv-7)/2).toFixed(1).replace('.0','')} 秒燈才會開始掉。`:lv<0?`沒在動也一直扣。要先跳 ${-lv} 下，才輪得到第一顆燈。`:lv===8?'滿了！停下來看看。':'一停下來，它就往下掉。'}
function jump(){if(!useMax||lv<8)lv++;simDraw();kick();const b=$('#jumpBtn');b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),90)}
$('#jumpBtn').onclick=e=>{jump();e.currentTarget.blur()};
setInterval(()=>{if(!simS.classList.contains('active'))return;if(!useMin||lv>0)lv--;simDraw()},500);
[['#swMax',v=>{useMax=v;if(v)lv=Math.min(lv,8)}],['#swMin',v=>{useMin=v;if(v)lv=Math.max(lv,0)}]].forEach(([q,f])=>$(q).onclick=e=>{const b=e.currentTarget,v=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',v);f(v);simDraw();b.blur()});
// === three.js：LED 方塊組字、3D 燈塔 ===
let scene=()=>{},kick=()=>{};
try{(function(){
 const R=new THREE.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(1920,1080,false);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1920/1080,10,6000);cam.position.z=540/Math.tan(17.5*Math.PI/180); // 1 單位＝1 px
 sc.add(new THREE.HemisphereLight(0xffffff,0xd8dcef,.95));const dl=new THREE.DirectionalLight(0xffffff,.55);dl.position.set(-500,900,1200);sc.add(dl);
 const N=1800,g=new THREE.Group();sc.add(g);const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial(),N);im.frustumCulled=false;g.add(im);
 const P=[],o=new THREE.Object3D(),col=new THREE.Color(),rnd=(a,b)=>a+Math.random()*(b-a);
 for(let k=0;k<N;k++)P.push({x:rnd(-1200,1200),y:rnd(-800,800),z:rnd(-600,900),s:0,rx:rnd(0,6),ry:rnd(0,6),tx:0,ty:0,tz:0,ts:0,w:0});
 const ramp=t=>{const f=Math.max(0,Math.min(.999,t))*7,k=Math.floor(f);return new THREE.Color(LED[k]).lerp(new THREE.Color(LED[k+1]),f-k)};
 for(let k=0;k<N;k++)im.setColorAt(k,col.set('#FF5A00'));
 function word(txt,cx,cy,wpx,rows){const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),f=`900 ${rows}px "Noto Sans TC","PingFang TC",sans-serif`;x.font=f;const W=Math.ceil(x.measureText(txt).width)+4,H=Math.ceil(rows*1.3);c.width=W;c.height=H;x.font=f;x.textBaseline='middle';x.fillText(txt,2,H/2);
  const d=x.getImageData(0,0,W,H).data,cell=wpx/W,a=[];for(let r=0;r<H;r++)for(let q=0;q<W;q++)if(d[(r*W+q)*4+3]>120)a.push([cx+(q-W/2)*cell,cy-(r-H/2)*cell,q/W,cell]);return a}
 let mode='',alive=0,raf=0,mx=0,my=0;
 // 3D 燈塔
 const T=new THREE.Group(),L=[];sc.add(T);T.visible=false;T.position.set(470,-440,0);
 const base=new THREE.Mesh(new THREE.BoxGeometry(420,70,300),new THREE.MeshLambertMaterial({color:0x0E1538}));base.position.y=0;T.add(base);
 for(let k=0;k<8;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(210,76,190),new THREE.MeshPhongMaterial({color:0xffffff,shininess:80}));m.position.y=82+k*86;T.add(m);L.push({m,v:0})}
 const tip=new THREE.Mesh(new THREE.ConeGeometry(210,150,4),new THREE.MeshPhongMaterial({color:0xffffff}));tip.position.y=82+8*86+36;tip.rotation.y=Math.PI/4;T.add(tip);
 const off=new THREE.Color('#A9B2C6'),ledc=LED.map(c=>new THREE.Color(c));let bounce=0,ptr=0;
 kick=()=>{if(mode!=='tower')return;bounce=1;const n=Math.max(0,Math.min(8,lv));for(let k=0;k<26;k++){const p=P[ptr++%N];p.x=470+rnd(-110,110);p.y=-360+n*86;p.z=rnd(60,200);p.s=rnd(14,34);p.vx=rnd(-15,15);p.vy=rnd(8,26);p.vz=rnd(-6,12);p.life=1;im.setColorAt((ptr-1)%N,ledc[Math.max(0,n-1)])}im.instanceColor.needsUpdate=true};
 scene=m=>{mode=m;alive=performance.now()+3500;T.visible=m==='tower';
  P.forEach(p=>{p.life=0;p.vx=0});
  if(m&&m!=='tower'){const [txt,x,y,w,r]=m.split('|'),a=word(txt,+x,+y,+w,+r);
   P.forEach((p,k)=>{const q=a[k];p.w=rnd(0,.55);if(q){[p.tx,p.ty]=q;p.tz=0;p.ts=q[3]*.9;im.setColorAt(k,ramp(q[2]))}else p.ts=0});if(a.length>N)console.warn('方塊不夠',txt,a.length);im.instanceColor.needsUpdate=true;
   P.forEach(p=>{if(p.s<1){p.x=p.tx+rnd(-900,900);p.y=p.ty+rnd(-700,700);p.z=rnd(200,1300);p.s=6}p.t=performance.now()+p.w*1000})}
  else P.forEach(p=>{p.ts=0;p.tx=p.x+rnd(-500,500);p.ty=p.y+rnd(-300,600);p.tz=rnd(200,1200);p.t=0});
  if(!raf)raf=requestAnimationFrame(tick)};
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 function tick(now){raf=0;const word=mode&&mode!=='tower';
  g.rotation.y+=((word?mx*.35+Math.sin(now/2600)*.05:0)-g.rotation.y)*.06;g.rotation.x+=((word?my*.2:0)-g.rotation.x)*.06;
  P.forEach((p,k)=>{if(mode==='tower'){if(p.life>0){p.x+=p.vx;p.y+=p.vy;p.z+=p.vz;p.vy-=1.1;p.life-=.016;p.s*=.985;p.rx+=.12;p.ry+=.1}else p.s*=.85}
   else if(now>p.t){const e=.11;p.x+=(p.tx-p.x)*e;p.y+=(p.ty-p.y)*e;p.z+=(p.tz-p.z)*e;p.s+=(p.ts-p.s)*e;p.rx*=.9;p.ry*=.9}
   o.position.set(p.x,p.y,p.z+(word?Math.sin(now/500+p.x*.012)*7:0));o.rotation.set(p.rx,p.ry,0);o.scale.setScalar(p.s<.6?.0001:p.s);o.updateMatrix();im.setMatrixAt(k,o.matrix)});im.instanceMatrix.needsUpdate=true;
  if(mode==='tower'){bounce*=.86;T.scale.set(1+bounce*.05,1-bounce*.06,1);T.rotation.y=-.42+mx*.4+Math.sin(now/1900)*.06;T.rotation.x=.1;
   L.forEach((l,k)=>{l.v+=((k<lv?1:0)-l.v)*.3;l.m.material.color.copy(off).lerp(ledc[k],l.v);l.m.material.emissive.copy(ledc[k]).multiplyScalar(l.v*.55)});const f=lv>=8?1:0;tip.material.color.copy(off).lerp(ledc[7],f);tip.material.emissive.copy(ledc[7]).multiplyScalar(f*.5)}
  R.render(sc,cam);if(mode||now<alive)raf=requestAnimationFrame(tick)}
})()}catch(e){document.body.classList.add('nogl');console.warn('WebGL 不可用，改用文字',e)}
fit();simDraw();document.fonts.load('900 40px "Noto Sans TC"','跳剛好玩').catch(()=>{}).finally(()=>go((parseInt(location.hash.slice(1))||1)-1));
