(()=>{const M=window.MOTIFS||[];const $=i=>document.getElementById(i);
const es=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f=n=>Number(n).toLocaleString('ko-KR');const by={};M.forEach(m=>by[m.s]=m);
const EM=id=>'https://www.emuseum.go.kr/detail?relicId='+encodeURIComponent(id);
// 목록
const fams=[];M.forEach(m=>{let g=fams.find(x=>x[0]===m.fam);if(!g)fams.push(g=[m.fam,[]]);g[1].push(m)});
$('idx').innerHTML=fams.map(([n,L])=>`<div class="fam"><b>${es(n)}</b><div class="chips">${L.map(m=>`<a class="chip" href="#${m.s}" data-s="${m.s}">${es(m.k)}<small>${f(m.n)}</small></a>`).join('')}</div></div>`).join('');
const bars=(L,tot)=>{const mx=Math.max(1,...L.map(a=>a[1]));return `<div class="bars">${L.map(([k,v])=>`<div class="r"><span>${es(k)}</span><div class="t"><i style="width:${(v/mx*100).toFixed(1)}%"></i></div><span class="v">${f(v)}</span></div>`).join('')}</div>`};
const exs=L=>L.map(e=>`<button data-v="${es(e[0])}" data-n="${es(e[1])}" data-m="${es(e[2])}">${es(e[1])}</button>`).join(' · ');
const other=(m,nat)=>{const o=(m.other[nat]||{}).g||[];if(!o.length)return `<p class="empty">${nat} 유물 가운데 이름에 이 문양이 적힌 다른 공예품은 e뮤지엄에서 찾지 못했습니다.</p>`;
return `<table><tr><th>${nat} · 재질</th><th style="text-align:right">건수</th><th>예시(누르면 사진)</th></tr>${o.map(([g,n,ex])=>`<tr><td>${es(g)}</td><td class="n">${f(n)}</td><td class="ex">${exs(ex)||'—'}</td></tr>`).join('')}</table>`};
const show=s=>{const m=by[s];if(!m){$('d').innerHTML='';return}
document.querySelectorAll('.chip[data-s]').forEach(c=>c.classList.toggle('on',c.dataset.s===s));
const t1=m.tech.slice().sort((a,b)=>b[1]-a[1])[0],f1=m.form[0];
const era=t1?({'상감':'상감이 성행한 12세기 후반~13세기 그릇에 많습니다.','음각':'순청자 시기(11~12세기)의 음각 그릇에 많습니다.','양각':'순청자 시기(12세기)의 양각 그릇에 많습니다.','철화':'붓으로 그린 철화청자에 많습니다.'}[t1[0]]||''):'';
document.title=m.k+' · 고려청자 문양 도감';
$('d').innerHTML=`<div class="hd"><div><p class="kick">${es(m.fam)}</p><h1>${es(m.k)}</h1><p class="mean">${es(m.mean)}</p><p style="margin:0 0 14px">${es(m.desc)} ${es(era)}</p><p class="note" style="margin-top:0">다른 이름: ${es(m.alias)}</p></div>
<div class="nums"><div><b>${f(m.n)}</b><span>이 문양이 적힌 고려 청자</span></div><div><b>${(m.frag/m.n*100).toFixed(0)}%</b><span>그 가운데 조각(편)</span></div><div><b>${t1?es(t1[0]):'—'}</b><span>가장 많은 기법${t1?' · '+f(t1[1])+'건':''}</span></div><div><b>${f1?es(f1[0]):'—'}</b><span>가장 많은 그릇${f1?' · '+f(f1[1])+'건':''}</span></div></div></div>
<div class="blk"><h2>사진으로 보기</h2><p class="s">소장처와 기법이 고르게 들어가도록 고른 ${m.pics.length}점입니다. 사진을 누르면 크게 열리고, 확대한 부분을 선 도면으로 바꿔 볼 수 있습니다.</p>
<div class="gal">${m.pics.map((p,i)=>`<button class="pc" data-p="${i}"><div class="ph"><img loading="lazy" src="/api/emu_img?id=${p.id}&s=m" alt="${es(p.n)}"></div><div class="tx">${es(p.n)}<span>${es(p.mu)}${p.te?' · '+es(p.te):''}</span></div></button>`).join('')}</div>
<p class="note"><a href="https://www.emuseum.go.kr/headerSearch?category=&rows=20&pageNum=1&radioSearchCheck=unifiedSearch&keyword=${encodeURIComponent('청자 '+m.k.split(/[·(]/)[0])}" target="_blank" rel="noopener">e뮤지엄에서 전체 ${f(m.n)}건 찾아보기</a> · <a href="index.html#motif">문양 탐색기에서 조건으로 거르기</a></p></div>
<div class="blk"><h2>숫자로 본 ${es(m.k)}</h2><p class="s">같은 이름에 함께 적힌 기법·그릇 종류와, 출토지 코드·소장처를 센 것입니다.</p>
<div class="g2"><div><h3>기법</h3>${bars(m.tech)}</div><div><h3>그릇 종류</h3>${bars(m.form)}</div><div><h3>출토지</h3>${m.place.length?bars(m.place):'<p class="empty">출토지가 적힌 것이 없습니다.</p>'}</div><div><h3>소장처</h3>${bars(m.mus)}</div></div></div>
<div class="blk"><h2>이름에 적힌 모양</h2><p class="s">소장품 이름에서 이 문양이 실제로 어떻게 적혔는지 많은 순으로 모았습니다. 같은 문양이 한자식 이름과 풀어 쓴 이름으로 나뉘어 있습니다.</p><div class="chips">${m.var.map(([k,v])=>`<span class="chip" style="cursor:default">${es(k)}<small>${f(v)}</small></span>`).join('')}</div></div>
<div class="blk"><h2>비슷한 문양</h2><div class="g2"><div><h3>같은 갈래 — ${es(m.fam)}</h3><div class="chips">${m.sim.map(([s2,k])=>`<a class="chip" href="#${s2}">${es(k)}<small>${f(by[s2].n)}</small></a>`).join('')}</div></div>
<div><h3>한 그릇에 함께 새긴 문양</h3>${m.co.length?`<div class="chips">${m.co.map(([k,s2,c])=>`<a class="chip" href="#${s2}">${es(k)}<small>함께 ${f(c)}건</small></a>`).join('')}</div>`:'<p class="empty">함께 적힌 문양이 없습니다.</p>'}</div></div></div>
<div class="blk"><h2>다른 공예품에 쓰인 기록</h2><p class="s">e뮤지엄에서 고려·조선 유물 가운데 이름에 같은 문양이 적힌 청자 밖의 것을 재질로 나누었습니다. 같은 문양이 금속 거울과 기와, 분청사기와 백자, 그림과 자수로 옮겨 간 자취입니다.</p>
<div class="g2"><div>${other(m,'고려')}</div><div>${other(m,'조선')}</div></div>
<p class="note">문양 이름으로 찾은 것이라 이름에 문양을 적지 않은 유물은 빠져 있습니다. 건수는 2026년 12월 3일 기준입니다.</p></div>
${m.mh?`<div class="blk"><h2>민화로 이어진 문양</h2><p class="s">조선 그림 가운데 같은 소재가 이름에 적힌 것은 ${f(m.mh.n)}점입니다.</p><div class="ex">${exs(m.mh.ex)}</div></div>`:''}
${m.trN?`<div class="blk"><h2>국보·보물 속의 ${es(m.k)}</h2><p class="s">국가유산청이 지정한 국보·보물 청자 가운데 ${f(m.trN)}건에 이 문양이 있습니다.${m.abN?' 국외 소장 청자(국외소재문화유산재단 아카이브)에는 '+f(m.abN)+'점이 있습니다.':''}</p>
<div class="tr">${m.tr.map((t,i)=>`<button class="pc" data-t="${i}"><div class="ph">${t.img?`<img loading="lazy" src="/api/emu_img?h=${encodeURIComponent(t.img)}" alt="${es(t.n)}">`:''}</div><div class="tx">${es(t.n)}<span>${es(t.gr)} · ${es(t.at)}${t.era?' · '+es(t.era):''}</span></div></button>`).join('')}</div></div>`:''}`;
$('d').onclick=e=>{const b=e.target.closest('[data-p],[data-t],[data-v]');if(!b)return;
if(b.dataset.p!=null){const p=m.pics[+b.dataset.p];V.open({id:p.id,name:p.n,museum:p.mu,size:p.sz,desc:p.d,glsv:p.g})}
else if(b.dataset.t!=null){const t=m.tr[+b.dataset.t];if(t.img)V.open({h:t.img,name:t.n,museum:t.gr+' · '+t.at,size:t.era,link:t.u,glsv:'1',src:'국가유산청 국가유산포털'})}
else V.open({id:b.dataset.v,name:b.dataset.n,museum:b.dataset.m})};
};
// 확대 보기 + 선 도면
const V=(()=>{const vw=$('vw'),st=$('vst'),cv=$('vc'),cx=cv.getContext('2d',{willReadFrequently:true}),msg=$('vmsg');
let img=null,it=null,sc=1,ox=0,oy=0,mode='p',n=0,tot=1,tm=0,last=null;
const size=()=>{const r=st.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d))};
const fit=()=>{if(!img)return;sc=Math.min(cv.width/img.naturalWidth,cv.height/img.naturalHeight);ox=(cv.width-img.naturalWidth*sc)/2;oy=(cv.height-img.naturalHeight*sc)/2};
const photo=()=>{cx.fillStyle=mode==='s'?'#fff':'#0b0f0d';cx.fillRect(0,0,cv.width,cv.height);if(img){cx.imageSmoothingQuality='high';cx.drawImage(img,ox,oy,img.naturalWidth*sc,img.naturalHeight*sc)}};
const box=(a,w,h,r)=>{const o=new Float32Array(a.length),t=new Float32Array(a.length);const d=2*r+1;
for(let y=0;y<h;y++){let s=0,b=y*w;for(let x=-r;x<=r;x++)s+=a[b+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[b+x]=s/d;s+=a[b+Math.min(w-1,x+r+1)]-a[b+Math.max(0,x-r)]}}
for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){o[y*w+x]=s/d;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return o};
const sketch=()=>{if(!img)return;photo();const W=cv.width,H=cv.height;let id;try{id=cx.getImageData(0,0,W,H)}catch(e){msg.textContent='이 사진은 선 도면으로 바꿀 수 없습니다.';return}
const p=id.data,g=new Float32Array(W*H);for(let i=0,j=0;i<g.length;i++,j+=4)g[i]=.299*p[j]+.587*p[j+1]+.114*p[j+2];
const fine=+$('vs2').value,r1=fine,r2=Math.max(6,fine*6);let a=box(box(g,W,H,r1),W,H,r1),b=box(box(g,W,H,r2),W,H,r2);
const d=new Float32Array(W*H);const hist=new Uint32Array(256);for(let i=0;i<d.length;i++){const v=Math.abs(a[i]-b[i]);d[i]=v;hist[Math.min(255,v|0)]++}
let acc=0,p98=255;const lim=d.length*.985;for(let i=0;i<256;i++){acc+=hist[i];if(acc>=lim){p98=Math.max(4,i);break}}
const k=+$('vs1').value/100,lo=p98*(.75-k),hi=p98*(1.15-k);
for(let i=0,j=0;i<d.length;i++,j+=4){let t=(d[i]-lo)/(hi-lo);t=t<0?0:t>1?1:t;const v=255*(1-t);p[j]=p[j+1]=p[j+2]=v;p[j+3]=255}
cx.putImageData(id,0,0)};
const draw=(final)=>{if(mode==='s'){if(final===false){photo()}else{clearTimeout(tm);tm=setTimeout(sketch,final?0:120)}}else photo()};
const zoom=(k,px,py)=>{if(!img)return;const mn=Math.min(cv.width/img.naturalWidth,cv.height/img.naturalHeight)*.5,ns=Math.min(12,Math.max(mn,sc*k));px=px??cv.width/2;py=py??cv.height/2;ox=px-(px-ox)*ns/sc;oy=py-(py-oy)*ns/sc;sc=ns;draw()};
const src=()=>it.h?'/api/emu_img?h='+encodeURIComponent(it.h):'/api/emu_img?id='+it.id+'&s=f'+(n?'&n='+n:'');
const cap=()=>{const g=it.glsv,lic=g?('공공누리 '+g+'유형'):'';$('vcap').innerHTML=`<b>${es(it.name||'')}</b><div class="m">${[it.museum,it.size,it.material,it.use].filter(Boolean).map(es).join(' · ')}</div>${it.desc?`<div style="margin-top:6px">${es(it.desc)}</div>`:''}<div class="m" style="margin-top:6px">사진 출처: ${es(it.src||'국립중앙박물관 e뮤지엄')}${lic?' · '+lic:''} · <a href="${it.link||EM(it.id)}" target="_blank" rel="noopener">원문 열기</a>${mode==='s'?' · 선 도면은 사진의 밝기 차이를 자동으로 뽑은 것이라 실측 도면이 아닙니다. 상감처럼 색 대비가 큰 문양에서 잘 나옵니다.':''}</div>`;
const no=g==='3'||g==='4';$('vsk').disabled=no;$('vsk').title=no?'이 사진은 변경 금지 조건(공공누리 '+g+'유형)이라 도면으로 바꾸지 않습니다.':'';if(no&&mode==='s')setMode('p');
$('vnav').hidden=!(tot>1);$('vno').textContent=(n+1)+' / '+tot};
const load=()=>{msg.textContent='사진을 불러오는 중…';img=null;photo();const im=new Image();im.onload=()=>{img=im;msg.textContent='';size();fit();draw(true)};im.onerror=()=>{msg.textContent='사진을 불러오지 못했습니다. 원문 열기로 확인해 주세요.'};im.src=src()};
const setMode=m=>{mode=m;$('vph').classList.toggle('on',m==='p');$('vsk').classList.toggle('on',m==='s');$('vsl').hidden=m!=='s';cap();draw(true)};
const open=o=>{it=o;n=0;tot=1;mode='p';last=document.activeElement;vw.classList.add('on');document.body.style.overflow='hidden';$('vph').classList.add('on');$('vsk').classList.remove('on');$('vsl').hidden=true;size();cap();load();$('vx').focus();
if(o.id)fetch('/api/emu_img?id='+o.id+'&meta=1').then(r=>r.json()).then(d=>{if(it!==o)return;o.size=o.size||d.size;o.desc=d.desc||o.desc;o.glsv=d.glsv||o.glsv;o.material=d.material;o.use=d.use;o.name=o.name||d.name;tot=d.images||1;cap()}).catch(()=>{})};
const close=()=>{vw.classList.remove('on');document.body.style.overflow='';img=null;if(last)last.focus()};
$('vx').onclick=close;$('vzi').onclick=()=>zoom(1.4);$('vzo').onclick=()=>zoom(1/1.4);$('vfit').onclick=()=>{fit();draw()};
$('vph').onclick=()=>setMode('p');$('vsk').onclick=()=>setMode('s');$('vs1').oninput=()=>draw();$('vs2').oninput=()=>draw();
$('vpv').onclick=()=>{n=(n-1+tot)%tot;cap();load()};$('vnx').onclick=()=>{n=(n+1)%tot;cap();load()};
$('vdl').onclick=()=>{sketch();const c=document.createElement('canvas'),pad=Math.round(cv.height*.06)+30;c.width=cv.width;c.height=cv.height+pad;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,0);x.fillStyle='#333';x.font=Math.max(13,Math.round(cv.width/70))+'px "Noto Sans KR",sans-serif';x.fillText((it.name||'')+' — '+(it.museum||'')+' · 사진 '+(it.src||'e뮤지엄')+' · 선 추출 고려청자 아틀라스',14,cv.height+pad/2+5);
const a=document.createElement('a');a.download=(it.name||'motif').replace(/[^\w가-힣]+/g,'_')+'_선도면.png';a.href=c.toDataURL('image/png');a.click()};
const pos=e=>{const r=cv.getBoundingClientRect(),d=cv.width/r.width;return[(e.clientX-r.left)*d,(e.clientY-r.top)*d]};
const pts=new Map();let pd=0;
st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);pts.set(e.pointerId,pos(e));st.classList.add('drag')});
st.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=pos(e),o=pts.get(e.pointerId);
if(pts.size===1){ox+=p[0]-o[0];oy+=p[1]-o[1];pts.set(e.pointerId,p);draw(false)}
else if(pts.size===2){pts.set(e.pointerId,p);const [a,b]=[...pts.values()],dd=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd){const k=dd/pd,cx0=(a[0]+b[0])/2,cy0=(a[1]+b[1])/2,mn=.05,ns=Math.min(12,Math.max(mn,sc*k));ox=cx0-(cx0-ox)*ns/sc;oy=cy0-(cy0-oy)*ns/sc;sc=ns;draw(false)}pd=dd}});
const up=e=>{pts.delete(e.pointerId);pd=0;if(!pts.size){st.classList.remove('drag');draw(true)}};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
st.addEventListener('wheel',e=>{e.preventDefault();const p=pos(e);zoom(e.deltaY<0?1.18:1/1.18,p[0],p[1])},{passive:false});
st.addEventListener('dblclick',e=>{const p=pos(e);zoom(2,p[0],p[1])});
addEventListener('keydown',e=>{if(!vw.classList.contains('on'))return;if(e.key==='Escape')close();else if(e.key==='+'||e.key==='=')zoom(1.4);else if(e.key==='-')zoom(1/1.4)});
addEventListener('resize',()=>{if(vw.classList.contains('on')){size();fit();draw()}});
return{open}})();
const go=()=>{const s=location.hash.slice(1);if(by[s]){show(s);$('d').scrollIntoView()}else if(!$('d').innerHTML)show(M[0]&&M[0].s)};
addEventListener('hashchange',go);go();
})();
