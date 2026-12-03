// e뮤지엄(국립중앙박물관) 소장품 목록 중계 — 공공데이터포털 인증키는 서버(Vercel 환경변수 DATA_GO_KR_API_KEY)에만 둔다.
// 호출 예: /api/emuseum?q=청자&nat=PS06001016&page=1&rows=24
module.exports = async (req, res) => {
  const key = process.env.DATA_GO_KR_API_KEY;
  if (!key) { res.status(500).json({ error: 'no key' }); return; }
  const u = new URL(req.url, 'http://x');
  const q = (u.searchParams.get('q') || '청자').slice(0, 40);
  const nat = /^PS06\d{6}$/.test(u.searchParams.get('nat') || '') ? u.searchParams.get('nat') : 'PS06001016';
  const page = Math.max(1, Math.min(500, parseInt(u.searchParams.get('page') || '1', 10) || 1));
  const rows = Math.max(1, Math.min(60, parseInt(u.searchParams.get('rows') || '24', 10) || 24));
  const api = 'https://apis.data.go.kr/1371027/openapi/list?serviceKey=' + encodeURIComponent(key) +
    '&name=' + encodeURIComponent(q) + '&nationalityCode=' + nat + '&numOfRows=' + rows + '&pageNo=' + page;
  try {
    const r = await fetch(api, { headers: { accept: 'application/xml' } });
    const x = await r.text();
    const total = +((x.match(/<totalCount>(\d+)<\/totalCount>/) || [])[1] || 0);
    const items = [];
    for (const block of x.split('<data>').slice(1)) {
      const o = {};
      for (const m of block.matchAll(/<item key="([^"]+)" value="([^"]*)"\/>/g)) o[m[1]] = m[2].replace(/&amp;/g, '&');
      items.push({
        id: o.id, name: o.nameKr || o.name || '', museum: o.museumName2 || '',
        // 사진 주소에 인증키가 들어 있으므로 그대로 내보내지 않고 /api/emu_img 로 돌려 준다
        thumb: o.imgThumUriM ? '/api/emu_img?id=' + o.id + '&s=m' : '',
        img: o.imgUri ? '/api/emu_img?id=' + o.id + '&s=f' : ''
      });
    }
    if (!items.length && !total) { res.status(502).json({ error: 'upstream', detail: x.slice(0, 200) }); return; }
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json({ total, page, rows, items });
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
};
