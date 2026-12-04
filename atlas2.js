// 문양 탐색기 · 기법과 시기 · 출토지 지도 · 수중발굴 · 어긋남 대장 · 데이터 공개 · 문양과 상품
(()=>{
const E=window.EMU_MOTIF;if(!E)return;
const es=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f=n=>Number(n).toLocaleString(),p=(a,b)=>(b?100*a/b:0).toFixed(1),$=id=>document.getElementById(id);
const N=E.N,dec=E.dict;

// 1) e뮤지엄 99,432건 요약
{const top=[...E.motif].sort((a,b)=>b[1]-a[1]);const crane=E.motif.find(m=>m[0].startsWith('학'));
$('en').innerHTML=[[p(E.none,N)+'%',`이름에 문양 낱말이 없는 것이 ${f(E.none)}건입니다. 고려청자의 대부분은 무늬 없는 그릇과 조각이었습니다.`],[f(dec)+'건',`문양 사전 10종에 드는 문양이 적힌 청자입니다. 그 가운데 ${es(top[0][0])} ${p(top[0][1],dec)}%, ${es(top[1][0].split('(')[0])} ${p(top[1][1],dec)}%, ${es(top[2][0].split('(')[0])} ${p(top[2][1],dec)}% 순입니다. 선문·파도문·구름문처럼 사전 밖의 문양이 적힌 것은 ${f(E.other)}건입니다.`],[p(crane[1],dec)+'%',`운학(구름과 학)은 ${f(crane[1])}건으로, 사전 문양이 적힌 청자의 ${p(crane[1],dec)}%입니다.`],[f(E.frag)+'건',`이름에 조각(편)으로 적힌 것입니다. 전체 99,432건의 소장처는 ${es(E.museum[0][0])}(${f(E.museum[0][1])}건), ${es(E.museum[1][0])}(${f(E.museum[1][1])}건), ${es(E.museum[2][0])}(${f(E.museum[2][1])}건) 순입니다.`]].map(([b,t])=>`<div><b>${b}</b>${t}</div>`).join('');
$('et1').innerHTML='<tr><th>문양</th><th style="text-align:right">건수</th><th style="text-align:right">사전 문양 중</th></tr>'+E.motif.map(([k,v])=>`<tr><td>${es(k)}</td><td class="n">${f(v)}</td><td class="n">${p(v,dec)}%</td></tr>`).join('');
$('et2').innerHTML='<tr><th>기법·기형</th><th style="text-align:right">건수</th><th style="text-align:right">전체 중</th></tr>'+[...E.tech,...E.form].map(([k,v])=>`<tr><td>${es(k)}</td><td class="n">${f(v)}</td><td class="n">${p(v,N)}%</td></tr>`).join('');}

// 2) 기법으로 본 문양의 시기
{const C=['#8aa79b','#5f8e7b','#a8865a'],T=['음각','양각','상감'];
const rows=E.x.map(([k,v])=>{const s=v[0]+v[1]+v[2];return{k,v,s,sh:s?v[2]/s:0}}).filter(r=>r.s>=50).sort((a,b)=>a.sh-b.sh);
$('xl').innerHTML=T.map((t,i)=>`<span><i style="background:${C[i]}"></i>${t}</span>`).join('');
$('xc').innerHTML=rows.map(r=>`<div class="xr"><span class="nmz">${es(r.k.split('(')[0])}</span><div class="xb">${r.v.slice(0,3).map((n,i)=>n?`<i style="width:${100*n/r.s}%;background:${C[i]}" title="${T[i]} ${f(n)}건"></i>`:'').join('')}</div><span class="xn">음각 ${f(r.v[0])} · 양각 ${f(r.v[1])} · 상감 ${f(r.v[2])}</span></div>`).join('');
const H=(window.HERITAGE||[]).filter(h=>(h.k=='국보'||h.k=='보물')&&!h.x);
const cent=e=>{const m=(e||'').match(/(\d{2})\s*세기/);if(!m)return'세기 표기 없음';const n=+m[1];return n<=11?'10~11세기':n==12?'12세기':n==13?'13세기':'14세기'};
const cs=['10~11세기','12세기','13세기','14세기','세기 표기 없음'];
$('xt').innerHTML='<tr><th>국보·보물의 시기 표기</th><th style="text-align:right">건수</th><th style="text-align:right">음각</th><th style="text-align:right">양각</th><th style="text-align:right">상감</th></tr>'+cs.map(c=>{const g=H.filter(h=>cent(h.e)==c);const q=w=>g.filter(h=>h.n.includes(w)).length;return`<tr><td>${c}</td><td class="n">${g.length}</td><td class="n">${q('음각')}</td><td class="n">${q('양각')}</td><td class="n">${q('상감')}</td></tr>`}).join('');}

// 3) 문양 탐색기
{let X=null,lim=60;const box=$('exl'),cnt=$('exc'),more=$('exm');
const sel=(id,lab,arr)=>{$(id).innerHTML=`<option value="">${lab}</option>`+arr.map((a,i)=>`<option value="${i}">${es(a)}</option>`).join('')};
const load=async()=>{cnt.textContent='99,432건 목록을 불러오는 중…';
const buf=new Uint8Array(await (await fetch('explorer.tsv.gz')).arrayBuffer());let txt;
if(buf[0]==0x1f&&buf[1]==0x8b){txt=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}else txt=new TextDecoder().decode(buf);
const nl=txt.indexOf('\n');const head=JSON.parse(txt.slice(0,nl));const rows=txt.slice(nl+1).split('\n').map(l=>{const a=l.split('\t');return[a[0],a[1],+a[2],+a[3],+a[4],+a[5],a[6]=='1',+a[7]]});
X={head,rows};sel('exM','문양 전체',head.motif);sel('exT','기법 전체',head.tech);sel('exF','기형 전체',head.form);sel('exH','소장처 전체',head.mus);
const pc={};rows.forEach(r=>pc[r[7]]=(pc[r[7]]||0)+1);const pl=head.place.map((n,i)=>[n,i,pc[i]||0]).filter(a=>a[0]).sort((a,b)=>b[2]-a[2]);
$('exP').innerHTML='<option value="">출토지 전체</option>'+pl.map(a=>`<option value="${a[1]}">${es(a[0])} (${f(a[2])})</option>`).join('');draw()};
const draw=()=>{if(!X)return;const s=$('exQ').value.trim(),m=$('exM').value,t=$('exT').value,fo=$('exF').value,h=$('exH').value,pl=$('exP').value,nf=$('exNF').checked;
const r=X.rows.filter(a=>(!s||a[1].includes(s))&&(m===''||a[3]>>+m&1)&&(t===''||a[4]>>+t&1)&&(fo===''||a[5]>>+fo&1)&&(h===''||a[2]==+h)&&(pl===''||a[7]==+pl)&&(!nf||!a[6]));
cnt.textContent=`${f(r.length)}건 (전체 ${f(X.rows.length)}건 가운데)`;
box.innerHTML=r.slice(0,lim).map(a=>`<a href="https://www.emuseum.go.kr/detail?relicId=${encodeURIComponent(a[0])}" target="_blank" rel="noopener">${es(a[1])}<span>${es(X.head.mus[a[2]])}${X.head.place[a[7]]?' · '+es(X.head.place[a[7]]):''}</span></a>`).join('')||'<p>맞는 소장품이 없습니다.</p>';more.style.display=r.length>lim?'block':'none'};
$('exGo').onclick=()=>{$('exGo').style.display='none';$('exTools').style.display='flex';load().catch(()=>{cnt.textContent='목록을 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.';$('exGo').style.display=''})};
['exQ','exM','exT','exF','exH','exP','exNF'].forEach(id=>$(id).addEventListener('input',()=>{lim=60;draw()}));more.onclick=()=>{lim+=60;draw()};}

// 4) 출토지 지도
{const mk=()=>{if(!window.L||$('fm')._leaflet_id)return;const map=L.map('fm',{scrollWheelZoom:false}).setView([35.9,127.6],7);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',{attribution:'Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap contributors',maxZoom:12}).addTo(map);
E.places.filter(a=>a[2]).forEach(a=>{L.circleMarker([a[2],a[3]],{radius:4+Math.sqrt(a[1])/5,color:'#5f8e7b',weight:1,fillColor:'#5f8e7b',fillOpacity:.45}).addTo(map).bindPopup(`<b>${es(a[0])}</b><br>${f(a[1])}건${a.slice(4).length?'<br>'+a.slice(4).map(m=>es(m[0].split('(')[0])+' '+f(m[1])).join(' · '):''}`)})};
const io=new IntersectionObserver(en=>{if(en.some(e=>e.isIntersecting)){mk();io.disconnect()}});io.observe($('fm'));
$('ft').innerHTML='<tr><th>출토지(시·군)</th><th style="text-align:right">건수</th><th>많이 나온 문양</th></tr>'+E.places.slice(0,12).map(a=>`<tr><td>${es(a[0])}</td><td class="n">${f(a[1])}</td><td>${a.slice(4).map(m=>es(m[0].split('(')[0])+' '+f(m[1])).join(' · ')}</td></tr>`).join('');
$('fn').textContent=`출토지 코드가 적힌 것은 ${f(E.placeN)}건(${p(E.placeN,N)}%), 시·군 ${E.placeKinds}곳입니다. 지도에는 많은 순으로 60곳을 시·군 중심의 대략 위치에 찍었습니다.`;}

// 5) 수중발굴
$('st').innerHTML='<tr><th>세부 구분(e뮤지엄 표기)</th><th style="text-align:right">건수</th><th>많이 나온 문양</th></tr>'+E.sea.map(a=>`<tr><td>${es(a[0])}</td><td class="n">${f(a[1])}</td><td>${a[2].map(m=>es(m[0].split('(')[0])+' '+f(m[1])).join(' · ')}</td></tr>`).join('');

// 6) 어긋남 대장
if(window.LEDGER)$('gl').innerHTML='<div style="overflow-x:auto"><table class="lg2"><tr><th>번호</th><th>유형</th><th>대상</th><th>어긋난 내용</th><th>출처 · 확인일</th></tr>'+window.LEDGER.map((r,i)=>`<tr><td>${i+1}</td><td>${es(r[0])}</td><td><b>${es(r[1])}</b></td><td>${es(r[2])}</td><td>${es(r[3])} · ${es(r[4])}</td></tr>`).join('')+'</table></div><p style="margin-top:18px"><a class="cta2" href="ledger.csv" download>어긋남 대장 내려받기(CSV)</a></p>';

// 7) 데이터 공개
{const D=[['국가·시도 지정 청자','129건','국가유산청 국가유산 검색 API','2026.12.2','korea_designated_celadon.csv'],['국외 소장 청자','305점','국외소재문화유산재단 아카이브','2026.12.2','overseas_celadon.csv'],['국내 박물관 소장 고려 청자(문양·기법·기형 분류 포함)','99,432건','국립중앙박물관 e뮤지엄 소장품 API','2026.12.3','emuseum_goryeo_celadon_99432.zip'],['국보·보물과 국외 소장 청자의 문양·기법·기형 분류','393점','위 두 자료에 문양 사전 적용','2026.12.3','motif_items.csv'],['문양 집계표(지정·국외)','','','2026.12.3','motif_counts.csv'],['문양 집계표(e뮤지엄: 문양·기법·출토지·수중발굴)','','','2026.12.3','emuseum_motif_summary.csv'],['문양 분석표(문양 19종×기법·그릇·출토지·소장처, 문양의 짝, 난파선, 조선 유물, 청자와 민화 화목, 사전)','10개 표 · 사전 2.2','e뮤지엄 99,432건 집계','2026.12.4','celadon_motif_tables.xlsx'],['조선 그림의 문양·갈래 분류(청자 문양과 견줌)','3,710점','국립중앙박물관 e뮤지엄 소장품 API','2026.12.3','emuseum_joseon_painting_motif.csv'],['문양 사전(분류에 쓴 낱말 규칙)','문양 10종 · 기법 8종','이 사이트 작성','2026.12.3','motif_dictionary.json'],['문양 사전 2.2(문양 19종, 논문 ①과 같은 규칙)','문양 19종 · 기법 8종 · 그릇 13종','이 사이트 작성','2026.12.4','motif_dictionary_19.json'],['기록 어긋남 대장',(window.LEDGER||[]).length+'건','각 출처 대조','2026.12.3','ledger.csv']];
$('dt').innerHTML='<tr><th>데이터</th><th>건수</th><th>원자료</th><th>수집·작성일</th><th>파일</th></tr>'+D.map(d=>`<tr><td>${es(d[0])}</td><td>${es(d[1])}</td><td>${es(d[2])}</td><td>${d[3]}</td><td><a href="${d[4]}" download>${d[4]}</a></td></tr>`).join('');}
})();

// 8) 문양과 상품(비취에 물들다) — 문양 줄을 누를 때 함께 보여 준다
window.MOTIF_PROD={'국화':[['고려청자 자석 책갈피(국화문)','https://art1987.kr/products.html']],'모란':[['청자 모란 시리즈 생활식기(반상기·찬기·접시·머그·다기)','https://art1987.kr/tableware.html'],['청자 상감 모란문 매병·주병(작품)','https://art1987.kr/works.html']],'당초(덩굴)':[['청자 당초문 코스터','https://art1987.kr/tableware.html'],['청자 상감 모란당초문 매병(작품)','https://art1987.kr/works.html']],'연꽃(연화·연판·연지)':[['청자 연꽃 디저트볼','https://art1987.kr/tableware.html'],['연잎형 청자 반상기 세트·다기','https://art1987.kr/products.html']],'학·운학':[['상감 운학문 매병·주병','https://art1987.kr/products.html'],['청자 와인잔 「운학잔」','https://art1987.kr/products.html'],['운학문 실크 넥타이·트윌리 스카프','https://art1987.kr/products.html'],['고려청자 자석 책갈피(운학문)','https://art1987.kr/products.html']],'버드나무·물가 풍경':[['청자 유문 매병 · 청자 상감 포류수금문 정병(작품)','https://art1987.kr/works.html']],'앵무':[],'용·봉황':[['청자 운룡문 매병(작품)','https://art1987.kr/works.html']],'대나무·매화':[['청자 매화꽃 커트러리 받침대','https://art1987.kr/tableware.html']],'초화·화문(꽃·풀 일반)':[['청자 상감 초화문 매병(작품)','https://art1987.kr/works.html']]};
window.motifShow&&window.motifShow(0);

// 9) 길상의 문양 — 청자에서 민화로
(()=>{const M=window.MINHWA,E=window.EMU_MOTIF;if(!M||!E)return;
const es=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const f=n=>Number(n).toLocaleString(),$=id=>document.getElementById(id);
const G={'국화':['장수, 숨어 사는 선비의 절개','국화도'],'모란':['부귀영화','모란도, 모란병풍'],'연꽃(연화·연판·연지)':['청자에서는 불교의 청정, 민화에서는 자손 번창과 화목','연화도'],'학·운학':['장수, 고고함','송학도, 군학도'],'버드나무·물가 풍경':['물가의 평화로움. 민화의 노안도(갈대와 기러기)는 편안한 노후를 뜻함','노안도'],'용·봉황':['권위, 태평성대, 나쁜 기운을 막음','운룡도, 봉황도'],'대나무·매화':['절개, 맑음','묵죽도, 매화도'],'초화·화문(꽃·풀 일반)':['풀과 벌레는 다산과 번성','초충도, 화훼도'],'앵무':['금실 좋은 부부. 고려 초기 청자에 많고 조선 그림에서는 드묾',''],'당초(덩굴)':['끊이지 않고 이어짐. 그림의 소재라기보다 그릇의 무늬',''] };
$('mhN').textContent=f(M.N);
$('mht').innerHTML='<tr><th>문양</th><th>길상의 뜻</th><th style="text-align:right">고려 청자</th><th style="text-align:right">조선 그림</th><th>민화에서의 이름</th></tr>'+E.motif.map(([k,v])=>{const m=M.m[k]||{n:0},g=G[k]||['',''];return`<tr><td><b>${es(k.split('(')[0])}</b></td><td>${es(g[0])}</td><td class="n" style="text-align:right;white-space:nowrap">${f(v)}건</td><td class="n" style="text-align:right;white-space:nowrap">${m.n?f(m.n)+'점':'—'}</td><td>${es(g[1])}</td></tr>`}).join('');
$('mhx').innerHTML=M.x.map(a=>`<div><b>${f(a[1])}점</b>${es(a[0])}</div>`).join('');
$('mhm').textContent=M.mus.slice(0,4).map(a=>a[0]+' '+f(a[1])+'점').join(', ');
const add=()=>{const mp=$('mp');if(!mp)return;const h=mp.querySelector('h3');if(!h)return;const k=h.textContent,m=M.m[k];const old=mp.querySelector('.mhadd');if(old)old.remove();if(!m||!m.n)return;
mp.insertAdjacentHTML('beforeend',`<div class="mhadd"><h4 class="sub" style="margin:34px 0 8px;font-size:19px">민화로 이어진 문양 — 조선 그림 ${f(m.n)}점</h4><p class="mt" style="margin:0 0 6px">${es((G[k]||[''])[0])}</p><div class="ol" style="margin-top:0">${m.ex.map(e=>`<a href="https://www.emuseum.go.kr/detail?relicId=${encodeURIComponent(e[0])}" target="_blank" rel="noopener">${es(e[1])}<span>${es(e[2])}</span></a>`).join('')}</div></div>`)};
$('mc').addEventListener('click',()=>setTimeout(add,0));add();
})();
