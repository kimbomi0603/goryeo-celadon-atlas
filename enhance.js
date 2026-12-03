/* 고려청자 아틀라스 보강 스크립트
   통합 검색 · 유물 상세 · 인용 복사 · 비취에 물들다 연결 · 긴 섹션 접기 · 섹션 이미지 자리 · 가로 연표 · 뱃길 · 첫 화면 교차 · 작은 글씨 보정
   기존 화면을 바꾸지 않고 위에 얹는다. 이 파일을 빼면 원래대로 돌아간다. */
(function(){
'use strict';
const SITE='https://www.kceladon.com';
const SHOP='https://art1987.kr';
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const today=()=>{const d=new Date();return `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`};

/* 섹션 대표 이미지 자리. src가 비어 있으면 빈칸으로 둔다. 이미지가 준비되면 src와 cap만 채운다. */
const SLOTS={
  kiln:{label:'가마터 복원도',src:'img/sec/kiln.jpg',cap:'강진 청자 가마 상상도 — AI 생성 이미지(Gemini)'},
  ctx:{label:'난파선 출토 장면',src:'img/sec/ctx.jpg',cap:'서해 난파선의 청자 더미 상상도 — AI 생성 이미지(Gemini)'},
  texts:{label:'문헌 삽화',src:'img/sec/texts.jpg',cap:'옛 기록과 청자 — AI 생성 이미지(Gemini)'},
  hist:{label:'세기별 대표 기형',src:'img/sec/hist.jpg',cap:'시기별 기형 변화 상상도 — AI 생성 이미지(Gemini)'},
  loot:{label:'도굴·유출의 기록',src:'img/sec/loot.jpg',cap:'흩어진 청자 — AI 생성 이미지(Gemini)'},
  minhwa:{label:'청자에서 민화로',src:'img/sec/minhwa.jpg',cap:'청자 모란 문양에서 민화 모란도로 — AI 생성 이미지(Gemini)'},
  emu:{label:'전국 박물관의 고려청자',src:'img/sec/emu.jpg',cap:'박물관 수장고 상상도 — AI 생성 이미지(Gemini)'},
  news:{label:'뉴스와 보도자료',src:'img/sec/news.jpg',cap:'가마터 발굴 상상도 — AI 생성 이미지(Gemini)'}
};
/* 문양 도감 19종: [이름, 주소, 이름에서 찾는 낱말] */
const MOTIF=[['국화','gukhwa','국화|국당초|국모란|국절지|국문'],['모란','moran','모란'],['당초(덩굴)','dangcho','당초'],['연꽃','yeonkkot','연화|연판|연지|연당|연꽃'],['학·운학','hak','운학|학문|학무늬'],['버드나무·물가 풍경','beodeul','양류|유로|포류|수금|버드나무|갈대'],['앵무','aengmu','앵무'],['용·봉황','yong','용문|용무늬|어룡|봉황|운봉|구룡'],['대나무·매화','juk','매죽|죽문|죽절|죽순|매화|대나무'],['풀꽃(초화)','chohwa','초화|초충|풀꽃|화훼'],['구름','gureum','운학|운문|구름'],['파도·물고기','pado','파도|파어|어문|물고기|쌍어'],['여지','yeoji','여지'],['여의두','yeouidu','여의두'],['번개무늬(뇌문)','noemun','뇌문|번개'],['포도·동자','podo','포도|동자'],['황촉규·작약','hwang','황촉규|작약'],['도철·귀면','docheol','도철|귀면'],['선·원','seon','선문|원문']];
const FORMS=['매병','주전자|주자','향로','정병','연적','대접','접시','합','항아리|호','완','병','잔','베개','기와|판'];

const toast=(()=>{let t;return m=>{if(!t){t=document.createElement('div');t.className='ex-toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2200)}})();
const copy=async txt=>{try{await navigator.clipboard.writeText(txt)}catch(e){const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(_){}a.remove()}toast('인용 문구를 복사했습니다')};

/* ── 작은 글씨 보정: 12px보다 작게 정한 규칙을 12px로 올린다 ── */
try{for(const sh of document.styleSheets){let rules;try{rules=sh.cssRules}catch(e){continue}if(!rules)continue;if(sh.href&&/leaflet/.test(sh.href))continue;
  const walk=rs=>{for(const r of rs){if(r.cssRules&&r.type!==1){walk(r.cssRules);continue}const f=r.style&&r.style.fontSize;if(f&&/px$/.test(f)&&parseFloat(f)<12)r.style.fontSize='12px'}};walk(rules)}}catch(e){}

/* ── 사진 확대 보기: 모든 페이지의 사진에 확대 단추를 달고, 휠·두 손가락·끌기로 확대·이동한다 ── */
const LB=(()=>{let box,im,s=1,x=0,y=0,pts=new Map(),d0=0,s0=1,last=null;
  const ap=()=>{im.style.transform=`translate(${x}px,${y}px) scale(${s})`};
  const zoom=(k,cx,cy)=>{const ns=Math.min(8,Math.max(1,s*k));if(cx==null){cx=innerWidth/2;cy=innerHeight/2}const r=im.getBoundingClientRect();const ox=cx-(r.left+r.width/2),oy=cy-(r.top+r.height/2);x-=ox*(ns/s-1);y-=oy*(ns/s-1);s=ns;if(s===1){x=0;y=0}ap()};
  const close=()=>{box.classList.remove('open');document.body.classList.remove('ex-lock2');if(last&&last.focus)last.focus()};
  const make=()=>{box=document.createElement('div');box.className='ex-lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','사진 확대 보기');
    box.innerHTML='<img alt="" draggable="false"><div class="ex-lbb"><button type="button" data-a="in" aria-label="확대">＋</button><button type="button" data-a="out" aria-label="축소">－</button><button type="button" data-a="fit">원래 크기</button><button type="button" data-a="x">닫기 ✕</button></div><p class="ex-lbc"></p>';
    document.body.appendChild(box);im=box.querySelector('img');
    box.querySelector('.ex-lbb').addEventListener('click',e=>{const a=(e.target.closest('button')||{dataset:{}}).dataset.a;if(a==='in')zoom(1.5);else if(a==='out')zoom(1/1.5);else if(a==='fit'){s=1;x=0;y=0;ap()}else if(a==='x')close()});
    box.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,e.clientX,e.clientY)},{passive:false});
    im.addEventListener('dblclick',e=>{if(s>1){s=1;x=0;y=0;ap()}else zoom(2.5,e.clientX,e.clientY)});
    box.addEventListener('pointerdown',e=>{if(e.target.closest('.ex-lbb'))return;if(e.target===box&&s===1&&e.pointerType==='mouse'){close();return}box.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const p=[...pts.values()];d0=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);s0=s}});
    box.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1){if(s>1){x+=e.clientX-o[0];y+=e.clientY-o[1];ap()}}else if(pts.size===2){const p=[...pts.values()];const d=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if(d0){const t=Math.min(8,Math.max(1,s0*d/d0));zoom(t/s,(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2)}}});
    const up=e=>{pts.delete(e.pointerId);d0=0};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
    addEventListener('keydown',e=>{if(!box.classList.contains('open'))return;if(e.key==='Escape'){e.stopImmediatePropagation();close()}else if(e.key==='+'||e.key==='=')zoom(1.5);else if(e.key==='-')zoom(1/1.5)},true)};
  const open=(src,cap,low)=>{if(!box)make();last=document.activeElement;s=1;x=0;y=0;ap();im.src=low||src;if(low&&low!==src){const h=new Image();h.onload=()=>{if(box.classList.contains('open'))im.src=src};h.src=src}box.querySelector('.ex-lbc').textContent=cap||'';box.classList.add('open');document.body.classList.add('ex-lock2');box.querySelector('[data-a="x"]').focus()};
  return{open}})();
const bestSrc=u=>String(u).replace(/([?&]s=)m\b/,'$1l');
const tagZoom=()=>{document.querySelectorAll('img:not([data-exz])').forEach(img=>{if(img.closest('.ex-lb,.leaflet-container,.ex-r,.ex-rel'))return;
  if(!(img.complete&&img.naturalWidth)){if(!img._exw){img._exw=1;img.addEventListener('load',()=>setTimeout(tagZoom,50),{once:true})}return}
  if(img.naturalWidth<200||img.clientWidth<90)return;img.dataset.exz=1;const p=img.parentElement;if(!p)return;if(getComputedStyle(p).position==='static')p.style.position='relative';
  const b=document.createElement('button');b.type='button';b.className='ex-zb';b.setAttribute('aria-label','사진 확대 보기');b.title='확대 보기';b.textContent='⤢';
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const cur=img.currentSrc||img.src;LB.open(bestSrc(cur),img.alt,cur)});p.appendChild(b)})};
let zt;const zq=()=>{clearTimeout(zt);zt=setTimeout(tagZoom,350)};
new MutationObserver(zq).observe(document.body,{childList:true,subtree:true});addEventListener('load',zq);addEventListener('scroll',zq,{passive:true});zq();

/* ── 문양 도감·파편 복원 등 다른 페이지: 인용 복사와 작품 연결만 ── */
const isIndex=!!document.getElementById('map-s');
if(!isIndex){
  const isMotif=/motif\.html/.test(location.pathname);
  const bx=document.createElement('div');bx.className='ex-pills';
  const name=()=>{const s=location.hash.slice(1);const m=MOTIF.find(x=>x[1]===s)||(window.MOTIFS||[]).map(x=>[x.k,x.s]).find(x=>x[1]===s);return m?m[0]:''};
  bx.innerHTML=`<button type="button" id="ex-cite">인용 복사</button>`+(isMotif?`<a id="ex-shop" href="${SHOP}" target="_blank" rel="noopener">비취에 물들다 작품 보기</a>`:'');
  document.body.appendChild(bx);
  $('#ex-cite').onclick=()=>{const n=name();const what=isMotif?(n?`「${n}」 문양, 문양 도감`:'문양 도감'):document.title.split('·')[0].trim();copy(`김보배·김보미, 『고려청자 아틀라스』, ${what}, ${location.href} (${today()} 접속).`)};
  if(isMotif){const up=()=>{const n=name();$('#ex-shop').textContent=n?`‘${n}’ 문양 작품 — 비취에 물들다`:'비취에 물들다 작품 보기'};up();addEventListener('hashchange',up)}
  return;
}

const H=(window.HERITAGE||[]);
const nz=s=>String(s||'').replace(/\s/g,'');
const motifsOf=n=>{const z=nz(n);return MOTIF.filter(m=>new RegExp(m[2]).test(z))};
const formOf=n=>{const z=nz(n);return FORMS.find(f=>new RegExp('('+f+')$').test(z))||FORMS.find(f=>new RegExp(f).test(z))||''};
const dstr=d=>/^\d{8}$/.test(d||'')?`${d.slice(0,4)}년 ${+d.slice(4,6)}월 ${+d.slice(6,8)}일`:'';

/* ── 겹침 창(검색·상세 공용) ── */
const ov=document.createElement('div');ov.className='ex-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
ov.innerHTML='<button class="ex-x" type="button">닫기 ✕</button><div class="in"></div>';document.body.appendChild(ov);
const inn=$('.in',ov);let lastFocus=null;
const openOv=label=>{if(!ov.classList.contains('open'))lastFocus=document.activeElement;ov.setAttribute('aria-label',label);ov.classList.add('open');document.body.classList.add('ex-lock');ov.scrollTop=0};
const closeOv=()=>{ov.classList.remove('open');document.body.classList.remove('ex-lock');if(lastFocus&&lastFocus.focus)lastFocus.focus()};
$('.ex-x',ov).onclick=closeOv;
ov.addEventListener('click',e=>{if(e.target===ov)closeOv()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('open'))closeOv()});

/* ── 유물 상세 ── */
const citeOf=o=>`「${o.n}」(${[o.k,o.e,o.h?o.h+' 소장':''].filter(Boolean).join(', ')}). 국가유산청 국가유산포털 지정 정보. 김보배·김보미, 『고려청자 아틀라스』, ${SITE} (${today()} 접속).`;
const openItem=o=>{
  const ms=motifsOf(o.n), f=formOf(o.n);
  const others=H.filter(x=>x!==o&&!x.x&&x.img);
  const rel=[];const push=x=>{if(x&&!rel.includes(x)&&rel.length<8)rel.push(x)};
  if(ms.length)others.filter(x=>motifsOf(x.n).some(m=>ms.includes(m))).slice(0,4).forEach(push);
  if(f)others.filter(x=>formOf(x.n)===f).slice(0,6).forEach(push);
  others.filter(x=>x.h===o.h).slice(0,8).forEach(push);
  const rows=[['등급',o.k+(o.x?' (지정 해제·승격)':'')],['시대',o.e],['소장처',o.h],['소재지',[o.r,o.loc].filter(Boolean).join(' ')],['지정일',dstr(o.d)],['기형',f.split('|')[0]]].filter(r=>r[1]);
  inn.innerHTML=`<div class="ex-d"><div class="pic">${o.img?`<img src="${E(o.img)}" alt="${E(o.n)}">`:'<p style="padding:40px;text-align:center;color:#8d968e">사진 없음</p>'}</div><div>
  <div class="g">${E(o.k)}</div><h3>${E(o.n)}</h3>
  <dl>${rows.map(r=>`<dt>${r[0]}</dt><dd>${E(r[1])}</dd>`).join('')}</dl>
  ${ms.length?`<div class="ex-chips" aria-label="새겨진 문양">${ms.map(m=>`<a class="ex-chip gold" href="motif.html#${m[1]}">문양 도감 · ${E(m[0])}</a>`).join('')}</div>`:''}
  <div class="ex-chips"><a class="ex-chip" href="${E(o.u)}" target="_blank" rel="noopener">국가유산포털 원문</a><a class="ex-chip" href="#map-s" data-close>지도에서 소장처 보기</a><a class="ex-chip" href="${SHOP}" target="_blank" rel="noopener">비취에 물들다 작품·굿즈</a></div>
  <p class="ex-cite" id="ex-ct">${E(citeOf(o))}</p><button class="ex-chip gold" type="button" id="ex-cp">인용 문구 복사</button>
  ${rel.length?`<div class="ex-rel"><h5>함께 볼 유물</h5><div class="rg">${rel.map((x,i)=>`<button type="button" data-i="${H.indexOf(x)}"><img loading="lazy" src="${E(x.img)}" alt=""><span>${E(x.n)}</span></button>`).join('')}</div></div>`:''}
  </div></div>`;
  openOv(o.n);
  $('#ex-cp',inn).onclick=()=>copy(citeOf(o));
  const pim=$('.pic img',inn);if(pim)pim.onclick=()=>LB.open(pim.src,o.n);
  $$('.ex-rel button',inn).forEach(b=>b.onclick=()=>openItem(H[+b.dataset.i]));
  $$('[data-close]',inn).forEach(a=>a.addEventListener('click',()=>closeOv()));
  $('.ex-x',ov).focus();
};
const grid=document.getElementById('grid');
if(grid)grid.addEventListener('click',e=>{const a=e.target.closest('a.it');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;const o=H.find(x=>x.u===a.getAttribute('href'));if(!o)return;e.preventDefault();openItem(o)});

/* ── 접기 풀기(다른 기능에서도 쓴다) ── */
const unfold=sec=>{if(!sec)return;const w=$('.ex-fold',sec);if(w)w.classList.remove('ex-fold');const b=$('.ex-unfold-w',sec);if(b)b.remove()};
const goSec=(id,text)=>{closeOv();const s=document.getElementById(id);if(!s)return;unfold(s);let t=s;if(text){const el=$$('h4,b',s).find(x=>x.textContent.trim()===text);if(el)t=el.closest('article,.li')||el}
  setTimeout(()=>{t.scrollIntoView({behavior:reduce?'auto':'smooth',block:t===s?'start':'center'});if(t!==s){t.style.outline='2px solid var(--gold)';setTimeout(()=>t.style.outline='',2600)}},60)};

/* ── 통합 검색 ── */
const srcs=()=>{const W=window.WORLD||{sources:[]},O=(window.OVERSEAS||{}).items||[];return[
  ['지정 청자','국보·보물·시도 지정',H.filter(o=>!o.x).map(o=>({t:o.n,s:[o.k,o.e,o.h,o.r].filter(Boolean).join(' · '),img:o.img,k:o.n+o.h+o.r+o.e+o.k,go:()=>openItem(o)}))],
  ['문양 도감','19종',MOTIF.map(m=>({t:m[0],s:'문양 도감에서 사진·도면·출토지 보기',k:m[0]+m[2],href:'motif.html#'+m[1]}))],
  ['가마터','지정·비지정·북한',(window.KL||[]).map(k=>({t:k[0],s:[k[1],k[2],k[3]].filter(Boolean).join(' · '),k:k.join(' '),go:()=>goSec('kiln',k[0])}))],
  ['출토지','바다·무덤·절터',(window.CTX||[]).map(c=>({t:c[0],s:c[1]+' · '+String(c[2]).slice(0,60),k:c.slice(0,4).join(' '),go:()=>goSec('ctx',c[0])}))],
  ['문헌','옛 기록',(window.TX||[]).map(t=>({t:t[1],s:t[0]+' · '+String(t[3]).slice(0,60),k:t.join(' '),go:()=>goSec('texts',t[1])}))],
  ['도굴·유출','사건 기록',(window.LT||[]).map(t=>({t:t[1],s:t[0]+' · '+String(t[2]).slice(0,60),k:t.join(' '),go:()=>goSec('loot',t[1])}))],
  ['국외 소장','국외소재문화유산재단',O.map(o=>({t:o.n,s:[o.h,o.c].filter(Boolean).join(' · '),k:o.n+o.h+o.c,href:o.u,ext:1}))],
  ['세계 박물관','공개 API',W.sources.flatMap(s=>s.items.map(i=>({t:i.t,s:[s.n,i.d].filter(Boolean).join(' · '),img:i.img,k:(i.t+' '+s.n+' '+(i.d||'')).toLowerCase(),href:i.u,ext:1})))]
]};
let SRC=null;
const openSearch=()=>{
  SRC=SRC||srcs();
  inn.innerHTML=`<input class="ex-q" type="search" placeholder="유물 · 문양 · 가마터 · 소장처를 한 번에 찾기" aria-label="통합 검색" autocomplete="off"><p class="ex-hint">예: 매병, 모란, 강진, 리움, 태안선, maebyeong</p><div id="ex-res"></div>`;
  openOv('통합 검색');const q=$('.ex-q',inn),res=$('#ex-res',inn);q.focus();
  let h;q.oninput=()=>{clearTimeout(h);h=setTimeout(()=>{
    const v=q.value.trim().toLowerCase();if(!v){res.innerHTML='';return}
    const ws=v.split(/\s+/);let total=0;const store=[];
    res.innerHTML=SRC.map(g=>{const hit=g[2].filter(x=>{const k=String(x.k).toLowerCase();return ws.every(w=>k.includes(w))});if(!hit.length)return'';total+=hit.length;
      return `<div class="ex-grp"><h5>${g[0]}<span>${g[1]} · ${hit.length}건</span></h5>${hit.slice(0,8).map(x=>{const body=`${x.img?`<img loading="lazy" src="${E(x.img)}" alt="">`:''}<div><b>${E(x.t)}</b><span>${E(x.s)}</span></div>`;if(x.href)return`<a class="ex-r" href="${E(x.href)}"${x.ext?' target="_blank" rel="noopener"':''}>${body}</a>`;store.push(x);return`<button class="ex-r" type="button" data-g="${store.length-1}">${body}</button>`}).join('')}${hit.length>8?`<p class="ex-hint">외 ${hit.length-8}건 — 낱말을 더 넣어 좁혀 보세요.</p>`:''}</div>`}).join('')||'<p class="ex-hint" style="margin-top:30px">맞는 항목이 없습니다.</p>';
    $$('button.ex-r',res).forEach(b=>b.onclick=()=>store[+b.dataset.g].go());
  },140)};
};
/* 문헌·서적 메뉴 */
(function(){const nv=document.querySelector('nav.m');if(!nv||nv.querySelector('a[href="books.html"]'))return;const a=document.createElement('a');a.href='books.html';a.textContent='문헌·서적';const ref=nv.querySelector('a[href="motif.html"]');if(ref)ref.after(a);else nv.appendChild(a);})();
const right=$('#bar .lx-right')||$('#bar');
if(right){const b=document.createElement('button');b.type='button';b.className='ex-sbtn';b.setAttribute('aria-label','통합 검색 열기');b.innerHTML='<span aria-hidden="true">⌕</span> 검색';b.onclick=openSearch;right.insertBefore(b,right.firstChild)}
addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')&&!ov.classList.contains('open')){e.preventDefault();openSearch()}});

/* ── 섹션 대표 이미지 자리 ── */
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'}):null;
Object.entries(SLOTS).forEach(([id,s])=>{const sec=document.getElementById(id);if(!sec)return;const lead=$('.lead',sec);if(!lead)return;
  const f=document.createElement('figure');f.className='ex-slot';f.dataset.slot=id;
  if(s.src){f.classList.add('has');f.innerHTML=`<img loading="lazy" src="${E(s.src)}" alt="${E(s.cap||s.label)}">${s.cap?`<figcaption>${E(s.cap)}</figcaption>`:''}`;if(io)io.observe(f);else f.classList.add('in')}
  else f.innerHTML=`<div><b>${E(s.label)}</b>이미지 준비 중</div>`;
  const host=lead.parentElement;host.insertBefore(f,lead.nextSibling)});

/* ── 가로 연표 ── */
(()=>{const tl=document.getElementById('tl'),sec=document.getElementById('hist');if(!tl||!sec)return;const w=$('.wrap',sec);if(w){w.classList.remove('split');w.classList.add('ex-hw')}
  tl.classList.add('ex-h');tl.setAttribute('tabindex','0');tl.setAttribute('aria-label','연표, 좌우로 넘겨 봅니다');
  const nav=document.createElement('div');nav.className='ex-tlnav';nav.innerHTML='<button type="button" aria-label="앞 시기">←</button><button type="button" aria-label="다음 시기">→</button>';tl.parentElement.insertBefore(nav,tl);
  const step=d=>tl.scrollBy({left:d*Math.max(300,tl.clientWidth*.8),behavior:reduce?'auto':'smooth'});
  nav.children[0].onclick=()=>step(-1);nav.children[1].onclick=()=>step(1);
  if('IntersectionObserver' in window){const o=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{root:tl,threshold:.55});$$('li',tl).forEach(li=>o.observe(li))}else $$('li',tl).forEach(li=>li.classList.add('in'));
})();

/* ── 지도: 가마터에서 개경까지 뱃길(개략 경로) ── */
(()=>{const map=window.ATLAS_MAP,L=window.L;if(!map||!L)return;
  const main=[[34.52,126.82],[34.40,126.72],[34.29,126.52],[34.42,126.30],[34.58,126.28],[34.80,126.12],[35.02,126.08],[35.35,126.22],[35.60,126.36],[35.83,126.28],[36.12,126.38],[36.37,126.36],[36.68,126.10],[36.95,126.16],[37.25,126.42],[37.60,126.40],[37.78,126.42],[37.93,126.47],[37.97,126.57]];
  const buan=[[35.62,126.62],[35.63,126.48],[35.60,126.36]];
  const g=L.layerGroup();const st={color:'#a8865a',weight:2.4,opacity:.95,className:'ex-route',interactive:false};
  L.polyline(main,st).addTo(g);L.polyline(buan,st).addTo(g);
  const lab=(p,t,dir)=>L.circleMarker(p,{radius:4,color:'#7a5a2e',weight:1.5,fillColor:'#fff',fillOpacity:1}).bindTooltip(t,{permanent:true,direction:dir||'right',className:'ex-rlabel',offset:[6,0]}).addTo(g);
  lab([34.52,126.82],'강진 가마');lab([35.62,126.62],'부안 가마');lab([36.68,126.10],'태안 마도 — 난파 해역','left');lab([37.97,126.57],'개경');
  g.addTo(map);
  const C=L.Control.extend({options:{position:'topright'},onAdd(){const b=L.DomUtil.create('button','ex-rtoggle');b.type='button';b.innerHTML='<i></i>뱃길 숨기기';b.title='강진·부안 가마에서 서해 연안을 따라 개경으로 가던 뱃길의 개략 경로입니다. 난파선 위치를 이은 선으로, 실제 항로와 다를 수 있습니다.';let on=true;L.DomEvent.disableClickPropagation(b);b.onclick=()=>{on=!on;on?g.addTo(map):map.removeLayer(g);b.innerHTML='<i></i>'+(on?'뱃길 숨기기':'뱃길 보기 — 가마에서 개경까지')};return b}});
  map.addControl(new C());
})();

/* ── 첫 화면: 국보를 천천히 교차 ── */
(()=>{const im=document.getElementById('heroimg'),cap=$('.hero .cap');if(!im||!cap||reduce)return;
  const list=H.filter(o=>o.k==='국보'&&o.img&&!o.x);if(list.length<2)return;
  const start=list.findIndex(o=>o.img===im.getAttribute('src'));const pick=[];for(let i=0;i<Math.min(8,list.length);i++)pick.push(list[((start<0?0:start)+i*Math.max(1,Math.floor(list.length/8)))%list.length]);
  let i=0,busy=false;
  const next=()=>{if(busy||document.hidden||ov.classList.contains('open'))return;const r=im.getBoundingClientRect();if(r.bottom<0)return;busy=true;const o=pick[(i+1)%pick.length];const pre=new Image();
    pre.onload=()=>{im.classList.add('out');setTimeout(()=>{im.src=o.img;im.alt=o.n;cap.innerHTML=`<b>${E(o.n)}</b>${E(['국보',o.e,o.h,'사진 국가유산청'].filter(Boolean).join(' · '))}`;im.classList.remove('out');i=(i+1)%pick.length;busy=false},1100)};
    pre.onerror=()=>{i=(i+1)%pick.length;busy=false};pre.src=o.img};
  setInterval(next,7000);
})();

/* ── 긴 섹션 접기 ── */
const fold=()=>{$$('section[id]').forEach(sec=>{if(['map-s','hist','sources','live-data'].includes(sec.id))return;if($('.ex-unfold-w',sec)||sec.dataset.exOpen)return;const w=$('.wrap',sec);if(!w||w.scrollHeight<1750)return;
  w.classList.add('ex-fold');const d=document.createElement('div');d.className='ex-unfold-w';const t=(($('h2',sec)||{}).textContent||'').split('—')[0].trim().slice(0,24);
  d.innerHTML=`<button class="ex-unfold" type="button" aria-expanded="false">${E(t)} 전체 펼치기 ↓</button>`;sec.appendChild(d);$('button',d).onclick=()=>{sec.dataset.exOpen=1;unfold(sec)}})};
const hashOpen=()=>{const id=location.hash.slice(1);if(!id)return;const el=document.getElementById(id);if(!el)return;const sec=el.closest('section');if(sec&&el!==sec){sec.dataset.exOpen=1;unfold(sec)}};
if(document.readyState==='complete')setTimeout(fold,400);else addEventListener('load',()=>setTimeout(fold,400));
setTimeout(fold,3500);addEventListener('hashchange',hashOpen);hashOpen();
})();
