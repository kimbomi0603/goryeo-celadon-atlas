// 고려청자 아틀라스 — 공공데이터 중계 함수
// 인증키는 Vercel 환경변수에만 두고 브라우저로 내보내지 않는다.
// 정해진 출처(s 값)만 부를 수 있어 임의 주소 중계에 쓰일 수 없다.

const KHS = 'https://www.khs.go.kr/cha';
const GO = 'https://apis.data.go.kr';

// XML을 단순 객체 배열로 바꾼다(국가유산청·공공데이터포털 XML 응답용)
function xmlItems(xml, tag = 'item') {
  const out = [];
  const re = new RegExp(`<${tag}[ >][\\s\\S]*?</${tag}>`, 'g');
  for (const block of xml.match(re) || []) {
    const o = {};
    const inner = block.replace(new RegExp(`^<${tag}[^>]*>|</${tag}>$`, 'g'), '');
    for (const m of inner.matchAll(/<([A-Za-z0-9_]+)[^>]*>([\s\S]*?)<\/\1>/g)) {
      let v = m[2].trim().replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1').trim();
      if (o[m[1]] === undefined) o[m[1]] = v;
      else (Array.isArray(o[m[1]]) ? o[m[1]] : (o[m[1]] = [o[m[1]]])).push(v);
    }
    out.push(o);
  }
  return out;
}
const tagVal = (xml, t) => (xml.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1]?.trim().replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1').trim();

const LAST = { text: '', status: 0 };
async function get(url, opt = {}) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), opt.timeout || 15000);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': opt.ua || 'Mozilla/5.0 celadon-atlas', Accept: opt.accept || '*/*' } });
    const text = await r.text();
    LAST.text = text; LAST.status = r.status;
    return { status: r.status, text };
  } finally { clearTimeout(timer); }
}
// data.go.kr 응답을 JSON이든 XML이든 목록으로 정리
function goParse(text) {
  const t = text.trim();
  if (t.startsWith('{')) {
    const j = JSON.parse(t);
    const body = j.response?.body || j.body || j;
    let items = body.items?.item ?? body.items ?? body.list ?? body.data ?? [];
    if (!Array.isArray(items)) items = [items];
    // e뮤지엄처럼 list[].data[] 구조
    if (items.length && items[0] && Array.isArray(items[0].data)) items = items.flatMap(x => x.data);
    const head = j.response?.header || j.header || j;
    return { code: head.resultCode, msg: head.resultMsg, total: Number(body.totalCount ?? j.totalCount ?? items.length), items };
  }
  // e뮤지엄: <data><item key=".." value=".."/></data>
  if (/<item key="/.test(t)) {
    const unesc = v => v.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const items = t.split('<data>').slice(1).map(b => { const o = {}; for (const m of b.matchAll(/<item key="([^"]+)" value="([^"]*)"\/>/g)) o[m[1]] = unesc(m[2]); return o; });
    return { code: tagVal(t, 'resultCode'), msg: tagVal(t, 'resultMsg'), total: Number(tagVal(t, 'totalCount') || items.length), items };
  }
  return { code: tagVal(t, 'resultCode') || tagVal(t, 'returnReasonCode'), msg: tagVal(t, 'resultMsg') || tagVal(t, 'returnAuthMsg'), total: Number(tagVal(t, 'totalCount') || 0), items: (() => { const a = xmlItems(t); return a.length ? a : xmlItems(t, 'Item'); })() };
}
const qs = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
function decKey(k) { k = String(k || '').trim(); try { if (/%[0-9A-Fa-f]{2}/.test(k)) k = decodeURIComponent(k); } catch (e) {} return k; }
const goKey = () => encodeURIComponent(decKey(process.env.DATA_GO_KR_API_KEY));
const goUrl = (path, p) => `${GO}${path}?serviceKey=${goKey()}&${qs(p)}`; // 저장 형태(인코딩/디코딩)와 상관없이 한 번만 인코딩

const S = {
  // 국가유산청 국가유산 검색(키 없음): 국보(11)·보물(12) 청자 목록
  async heritage(q) {
    const kd = q.kind || '11';
    const r = await get(`${KHS}/SearchKindOpenapiList.do?${qs({ ccbaKdcd: kd, ccbaMnm1: q.q || '청자', pageUnit: Math.min(+q.n || 100, 300), pageIndex: q.page || 1, ccbaCncl: 'N' })}`);
    return { total: Number(tagVal(r.text, 'totalCnt') || 0), items: xmlItems(r.text) };
  },
  // 국가유산 상세 + 이미지
  async heritageDetail(q) {
    const p = qs({ ccbaKdcd: q.kd, ccbaAsno: q.asno, ccbaCtcd: q.ctcd });
    const [d, im] = await Promise.all([get(`${KHS}/SearchKindOpenapiDt.do?${p}`), get(`${KHS}/SearchImageOpenapi.do?${p}`)]);
    const it = xmlItems(d.text)[0] || {};
    const imgs = xmlItems(im.text)[0] || {};
    const arr = v => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
    return { item: it, images: arr(imgs.imageUrl).map((u, i) => ({ url: u, text: arr(imgs.ccimDesc)[i] || '' })) };
  },
  // 국가유산 활용 행사(키 없음)
  async events(q) {
    const now = new Date(Date.now() + 9 * 3600e3);
    const r = await get(`${KHS}/openapi/selectEventListOpenapi.do?${qs({ searchYear: q.y || now.getUTCFullYear(), searchMonth: q.m || String(now.getUTCMonth() + 1).padStart(2, '0') })}`);
    const all = xmlItems(r.text);
    const want = q.all ? null : new RegExp(q.q || '청자|도자|도예|공예|가마|강진|부안|해남', 'i');
    const items = want ? all.filter(x => want.test([x.subTitle, x.subContent, x.groupName, x.subDesc].join(' '))) : all;
    return { totalMonth: all.length, total: items.length, items };
  },
  // e뮤지엄 박물관 소장품(공공데이터포털, 국립중앙박물관 등 400여 관)
  async emuseum(q) {
    const r = await get(goUrl('/1371027/openapi/list', { numOfRows: Math.min(+q.n || 24, 100), pageNo: q.page || 1, name: q.q || '청자', museumCode: q.museum }));
    return goParse(r.text);
  },
  async emuseumDetail(q) {
    const r = await get(goUrl('/1371027/openapi/detail', { id: q.id }));
    return goParse(r.text);
  },
  // 국립해양유산연구소 학술조사연구 출판물 / 수중발굴 영상
  async seaPub(q) {
    const r = await get(goUrl('/1550197/getPublication/getPublicationList', { pageNo: q.page || 1, numOfRows: Math.min(+q.n || 50, 100), smpblcnNm: q.q || '' }));
    return goParse(r.text);
  },
  async seaVideo(q) {
    const r = await get(goUrl('/1550197/getVideo/getVideoView', { pageNo: 1, numOfRows: Math.min(+q.n || 30, 100), smvideoNm: q.q || '청자' }));
    return goParse(r.text);
  },
  // 국립무형유산원 공예품·공방
  async craft(q) {
    // 종목(nttCn)에 '사기'·'도자' 등이 든 것만 골라 낸다(전체 3천여 건을 1천 건씩 3쪽까지)
    const want = new RegExp(q.q || '사기|도자|청자|옹기|분청', 'i');
    const out = [];
    for (let p = 1; p <= 4; p++) {
      const g = goParse((await get(goUrl('/1550246/apldrtFdView/apldrtFdList', { pageNo: p, numOfRows: 1000 }), { timeout: 20000 })).text);
      out.push(...g.items.filter(x => want.test((x.nttCn || '') + (x.ntcrSj || ''))));
      if (g.items.length < 1000) break;
    }
    return { total: out.length, items: out };
  },
  async workshop(q) {
    const r = await get(goUrl('/1550246/wshopFdView/wshopFdList', { pageNo: 1, numOfRows: 200 }));
    const g = goParse(r.text);
    const want = q.all ? null : new RegExp(q.q || '사기|도자|청자|옹기', 'i');
    g.items = want ? g.items.filter(x => want.test((x.nttCn || '') + (x.ntcrSj || ''))) : g.items;
    g.total = g.items.length;
    return g;
  },
  // 전남 박물관 정보(남도여행길잡이)
  async jnMuseum(q) {
    const r = await get(goUrl('/6460000/jnMuseumInfo/getMuseumInfoList', { startPage: 1, pageSize: 200, museumNm: q.q || '' }));
    return goParse(r.text);
  },
  // 국립중앙도서관 소장 자료 검색
  async library(q) {
    const key = process.env.NL_API_KEY || '';
    if (!key) return { total: 0, items: [], note: 'NL_API_KEY 없음' };
    const r = await get(`https://www.nl.go.kr/NL/search/openApi/search.do?${qs({ key, apiType: 'json', srchTarget: 'total', kwd: q.q || '고려청자', pageNum: q.page || 1, pageSize: Math.min(+q.n || 20, 50) })}`);
    const t = r.text.trim();
    if (t.startsWith('{')) { const j = JSON.parse(t); return { total: Number(j.total || 0), items: j.result || [] }; }
    return { total: Number(tagVal(t, 'total') || 0), items: xmlItems(t, 'item') };
  },
  // 국립국어원 우리말샘·표준국어대사전: 청자 관련 낱말 풀이
  async dict(q) {
    const w = (q.q || '청자').slice(0, 30);
    const n = Math.min(+q.n || 100, 100);
    const out = { total: 0, items: [], std: { total: 0, items: [] } };
    const tasks = [];
    if (process.env.OPENDICT_API_KEY) tasks.push(get(`https://opendict.korean.go.kr/api/search?${qs({ key: process.env.OPENDICT_API_KEY, q: w, req_type: 'json', num: n, start: q.page || 1, advanced: 'y', method: 'include' })}`, { ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', accept: 'application/json' }).then(r => {
      const c = JSON.parse(r.text).channel || {};
      out.total = Number(c.total || 0);
      out.items = (c.item || []).flatMap(it => (it.sense || []).map(s => ({ word: it.word, def: s.definition, pos: s.pos, cat: s.cat, origin: s.origin, type: s.type, link: s.link })));
    }).catch(e => { out.err = '우리말샘 응답 오류'; }));
    if (process.env.STDICT_API_KEY) tasks.push(get(`https://stdict.korean.go.kr/api/search.do?${qs({ key: process.env.STDICT_API_KEY, q: w, req_type: 'json', num: n, advanced: 'y', method: 'include' })}`, { ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', accept: 'application/json' }).then(r => {
      const t = r.text.trim();
      if (!t.startsWith('{')) { out.std.note = t.slice(0, 80); return; }
      const c = JSON.parse(t).channel || {};
      out.std.total = Number(c.total || 0);
      out.std.items = (c.item || []).map(it => ({ word: it.word, def: it.sense?.definition, pos: it.pos, link: it.sense?.link }));
    }).catch(e => { out.std.note = '표준국어대사전 응답 오류'; }));
    await Promise.all(tasks);
    return out;
  },
  // 메트로폴리탄미술관(키 없음)
  async met(q) {
    const s = await get(`https://collectionapi.metmuseum.org/public/collection/v1/search?${qs({ q: q.q || 'celadon', geoLocation: 'Korea', hasImages: 'true' })}`);
    const ids = (JSON.parse(s.text).objectIDs || []).slice(0, Math.min(+q.n || 12, 24));
    const objs = await Promise.all(ids.map(id => get(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`).then(r => JSON.parse(r.text)).catch(() => null)));
    return { total: ids.length, items: objs.filter(Boolean).map(o => ({ title: o.title, date: o.objectDate, culture: o.culture || o.period, img: o.primaryImageSmall, url: o.objectURL, medium: o.medium, credit: o.creditLine })) };
  },
  // 클리블랜드미술관(키 없음)
  async cleveland(q) {
    const r = await get(`https://openaccess-api.clevelandart.org/api/artworks/?${qs({ q: q.q || 'celadon', culture: 'Korea', has_image: 1, limit: Math.min(+q.n || 12, 30) })}`);
    const j = JSON.parse(r.text);
    return { total: j.info?.total || 0, items: (j.data || []).map(o => ({ title: o.title, date: o.creation_date, culture: (o.culture || []).join(', '), img: o.images?.web?.url, url: o.url, medium: o.technique, credit: o.creditline })) };
  },
};

module.exports = async (req, res) => {
  const q = req.query || {};
  const fn = S[q.s];
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!fn) { res.status(400).end(JSON.stringify({ error: '알 수 없는 출처', sources: Object.keys(S) })); return; }
  try {
    const data = await fn(q);
    // 점검용: raw=1이면 원 응답 앞부분을 함께 돌려준다(인증키는 가림)
    if (q.raw === '1') data.raw = { status: LAST.status, head: LAST.text.slice(0, 900).replace(/serviceKey=[^&"'\s]+/g, 'serviceKey=***') };
    // 빈 결과·오류는 오래 담아 두지 않는다
    const empty = data.err || (Array.isArray(data.items) && !data.items.length);
    res.setHeader('Cache-Control', empty ? 's-maxage=60' : 's-maxage=21600, stale-while-revalidate=86400');
    res.status(200).end(JSON.stringify({ ok: true, source: q.s, ...data }));
  } catch (e) {
    // 오류 메시지에 인증키가 섞이지 않도록 원인만 짧게 남긴다
    res.status(502).end(JSON.stringify({ ok: false, source: q.s, error: String(e.name === 'AbortError' ? '응답 시간 초과' : e.message).replace(/serviceKey=[^&\s]+/g, 'serviceKey=***').slice(0, 200) }));
  }
};
