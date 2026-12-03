/* 명품관 마감 스크립트: 목차, 진행선, 맨 위로, 총취합 현황, 전 세계 소장 갤러리 */
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=n=>Number(n).toLocaleString('ko-KR');

/* 진행선 · 맨 위로 */
const pg=document.createElement('div');pg.id='lx-prog';document.body.appendChild(pg);
const tp=document.createElement('button');tp.id='lx-top';tp.type='button';tp.setAttribute('aria-label','맨 위로');tp.textContent='↑';document.body.appendChild(tp);
tp.onclick=()=>scrollTo({top:0,behavior:'smooth'});
const onS=()=>{const h=document.documentElement;const p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight);pg.style.width=(p*100).toFixed(2)+'%';tp.classList.toggle('on',h.scrollTop>900)};
addEventListener('scroll',onS,{passive:true});onS();

/* 목차 */
const bar=document.getElementById('bar');
if(bar){
  const right=document.createElement('div');right.className='lx-right';
  right.innerHTML='<a class="en-link" href="en.html" lang="en">English</a><button id="lx-menu-btn" type="button" aria-expanded="false" aria-controls="lx-menu"><i></i>목차</button>';
  bar.appendChild(right);
  const secs=[...document.querySelectorAll('main section[id], body > section[id]')].filter(s=>s.querySelector('h2'));
  const m=document.createElement('div');m.id='lx-menu';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','전체 목차');
  m.innerHTML='<div class="top"><span class="mark">GORYEO CELADON ATLAS</span><button class="close" type="button">닫기 ✕</button></div><ol>'+
    secs.map((s,i)=>{const k=s.querySelector('.kick');const kt=k?k.childNodes[k.childNodes.length-1].textContent.trim():'';return `<li><a href="#${s.id}"><span class="no">${String(i+1).padStart(2,'0')}</span><span><span class="t">${E(s.querySelector('h2').textContent)}</span>${kt?`<span class="k">${E(kt)}</span>`:''}</span></a></li>`}).join('')+
    '</ol><div class="pages"><a href="motif.html">문양 도감 <i>Motif encyclopedia</i></a><a href="restore.html">파편에서 그릇으로 <i>From shard to vessel</i></a></div><div class="foot"><span>김보배 · 김보미 연구자</span><span><a href="https://art1987.kr" target="_blank" rel="noopener">비취에 물들다 · 강진청자 국보 art1987.kr</a></span></div>';
  document.body.appendChild(m);
  const btn=document.getElementById('lx-menu-btn');
  const open=v=>{m.classList.toggle('open',v);document.body.classList.toggle('lx-lock',v);btn.setAttribute('aria-expanded',v);if(v)m.querySelector('.close').focus();else btn.focus()};
  btn.onclick=()=>open(true);m.querySelector('.close').onclick=()=>open(false);
  m.addEventListener('click',e=>{if(e.target.closest('ol a'))open(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('open'))open(false)});
}

/* 총취합 현황 */
const W=window.WORLD||{sources:[],lit:[]};
const box=document.getElementById('srcBox');
if(box){
  const g=(n,d)=>{try{return n()}catch(e){return d}};
  const her=g(()=>HERITAGE.filter(h=>h.k==='국보'||h.k==='보물').length,0);
  const emu=g(()=>EMU_MOTIF.N,99432);
  const ov=g(()=>OVERSEAS.items.length,0);
  const kl=g(()=>KL.length,0), ctx=g(()=>CTX.length,0), tx=g(()=>TX.length,0), lt=g(()=>LT.length,0), ld=g(()=>LEDGER.length,0);
  const worldN=W.sources.reduce((a,s)=>a+s.items.length,0);
  const dom=[
    ['e뮤지엄 전국 박물관 소장품','국립중앙박물관 e뮤지엄 API · 시대 고려, 이름에 청자',emu,'on','#emu'],
    ['국가지정 국보·보물 청자','국가유산청 국가유산 검색 API',her,'on','#coll'],
    ['국외소재문화유산재단 국외 소장 청자','국외 소장 문화유산 목록',ov,'on','#abroad'],
    ['가마터 (지정·비지정·북한)','국가유산청 · 각 지자체·발굴보고서',kl,'on','#kiln'],
    ['청자가 나온 자리 (바다·무덤·절터·해외)','국립해양유산연구소 수중발굴 목록 · 발굴보고서',ctx,'on','#ctx'],
    ['문헌 기록','고려사 · 고려도경 · 동국이상국집 · 세종실록지리지',tx,'on','#texts'],
    ['도굴·유출 기록','보도·수사 기록',lt,'on','#loot'],
    ['기록 어긋남 대장','공공데이터 사이 불일치 점검',ld,'on','#data'],
  ];
  const ovs=W.sources.map(s=>[s.n,s.c+' · '+s.api,s.items.length,'on','#world']);
  ovs.push(['스미스소니언 도서관 청자 문헌','Smithsonian Open Access API',W.lit.length,'on','#world']);
  const links=[
    ['하버드미술관','Harvard Art Museums API · 인증키 신청 중','—','w','https://harvardartmuseums.org/collections?q=goryeo+celadon'],
    ['영국박물관','공개 API 없음 · 소장품 검색으로 연결','—','x','https://www.britishmuseum.org/collection/search?keyword=goryeo&keyword=celadon'],
    ['보스턴미술관','공개 API 없음 · 소장품 검색으로 연결','—','x','https://collections.mfa.org/search/objects/*/Goryeo%20celadon'],
    ['필라델피아미술관','공개 API 없음 · 소장품 검색으로 연결','—','x','https://philamuseum.org/collection/search?searchQuery=goryeo%20celadon'],
    ['일본 국립박물관 통합 검색 ColBase','도쿄·교토·나라·규슈 국립박물관 · 검색어 高麗青磁','—','x','https://colbase.nich.go.jp/'],
    ['오사카시립동양도자미술관','아타카 컬렉션 고려청자','—','x','https://www.moco.or.jp/en/collection/'],
    ['브루클린미술관','API 계정 필요','—','x','https://www.brooklynmuseum.org/ko-KR/collection'],
  ];
  const tag={on:'<span class="st">연결</span>',w:'<span class="st w">신청 중</span>',x:'<span class="st x">바로가기</span>'};
  const row=r=>`<div class="row"><b>${r[4].startsWith('#')?`<a href="${r[4]}">${E(r[0])}</a>`:`<a href="${E(r[4])}" target="_blank" rel="noopener">${E(r[0])}</a>`}${tag[r[3]]}</b><span class="n">${typeof r[2]==='number'?N(r[2]):r[2]}</span><small>${E(r[1])}</small></div>`;
  const tot=emu+her+ov+worldN;
  box.innerHTML=`<div class="tot"><div><b>${N(tot)}</b><span>모은 청자 소장품 기록(출처 간 중복 포함)</span></div><div><b>${N(dom.length+ovs.length)}</b><span>연결한 데이터 출처</span></div><div><b>${N(W.sources.length)}</b><span>국외 박물관·기관 API</span></div><div><b>${N(kl+ctx)}</b><span>가마터와 출토지</span></div></div>
  <div class="cols"><div><h3>국내</h3>${dom.map(row).join('')}</div><div><h3>국외 · API 연결</h3>${ovs.map(row).join('')}</div><div><h3>국외 · 신청 중과 바로가기</h3>${links.map(row).join('')}</div></div>`;
  const s=document.getElementById('srcDate');if(s)s.textContent=W.date.replace(/-/g,'.');
}

/* 전 세계 소장 갤러리 */
const wg=document.getElementById('wg');
if(wg&&W.sources.length){
  const all=[];W.sources.forEach(s=>s.items.forEach(o=>all.push({...o,m:s.n,c:s.c})));
  let cur='전체',q='',lim=24;
  const wf=document.getElementById('wf'),wq=document.getElementById('wq2'),wm=document.getElementById('wmore2'),wn=document.getElementById('wn');
  const names=['전체',...W.sources.map(s=>s.n)];
  const draw=()=>{
    wf.innerHTML=names.map(n=>`<button class="chip" type="button" aria-pressed="${n===cur}" data-n="${E(n)}">${E(n)} ${n==='전체'?all.length:W.sources.find(s=>s.n===n).items.length}</button>`).join('');
    const r=all.filter(o=>(cur==='전체'||o.m===cur)&&(!q||(o.t+o.d+o.m+(o.p||'')).toLowerCase().includes(q)));
    const sorted=cur==='전체'?[...r.filter(o=>o.img),...r.filter(o=>!o.img)]:r;
    wn.textContent=`${N(r.length)}점`;
    wg.innerHTML=sorted.slice(0,lim).map(o=>`<a class="wc" href="${E(o.u)}" target="_blank" rel="noopener"><div class="pl">${o.img?`<img loading="lazy" referrerpolicy="no-referrer" src="${E(o.img)}" alt="${E(o.t)}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'ni',textContent:'이미지는 소장처 누리집에서'}))">`:'<span class="ni">이미지는 소장처 누리집에서</span>'}</div><div class="cap"><em>${E(o.m)}</em><b>${E(o.t)}</b><span>${E(o.d)}${o.p?' · '+E(o.p):''}</span></div></a>`).join('')||'<p style="color:#a3ab9f">맞는 소장품이 없습니다.</p>';
    wm.style.display=sorted.length>lim?'block':'none';
  };
  wf.addEventListener('click',e=>{const b=e.target.closest('button');if(b){cur=b.dataset.n;lim=24;draw()}});
  wq.addEventListener('input',()=>{q=wq.value.trim().toLowerCase();lim=24;draw()});
  wm.onclick=()=>{lim+=24;draw()};
  draw();
  const lit=document.getElementById('wlit');
  if(lit)lit.innerHTML=W.lit.map(o=>`<div class="li"><b><a href="${E(o.u)}" target="_blank" rel="noopener">${E(o.t)}</a></b><div>${E(o.d)}</div><span>Smithsonian Libraries</span></div>`).join('');
}
})();
