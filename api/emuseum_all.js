// e뮤지엄 고려 청자 전체 목록 내려받기용 — 원자료 항목을 그대로 돌려준다(한 번에 최대 1000건).
// 호출 예: /api/emuseum_all?q=청자&page=1&rows=1000
module.exports = async (req, res) => {
  const key = process.env.DATA_GO_KR_API_KEY;
  if (!key) { res.status(500).json({ error: 'no key' }); return; }
  const u = new URL(req.url, 'http://x');
  const q = (u.searchParams.get('q') || '청자').slice(0, 40);
  const nat = /^PS06\d{6}$/.test(u.searchParams.get('nat') || '') ? u.searchParams.get('nat') : 'PS06001016';
  const page = Math.max(1, Math.min(100000, parseInt(u.searchParams.get('page') || '1', 10) || 1));
  const rows = Math.max(1, Math.min(1000, parseInt(u.searchParams.get('rows') || '1000', 10) || 1000));
  const api = 'https://apis.data.go.kr/1371027/openapi/list?serviceKey=' + encodeURIComponent(key) +
    '&name=' + encodeURIComponent(q) + '&nationalityCode=' + nat + '&numOfRows=' + rows + '&pageNo=' + page;
  try {
    const r = await fetch(api, { headers: { accept: 'application/xml' } });
    const x = await r.text();
    const total = +((x.match(/<totalCount>(\d+)<\/totalCount>/) || [])[1] || 0);
    const items = [];
    for (const block of x.split('<data>').slice(1)) {
      const o = {};
      for (const m of block.matchAll(/<item key="([^"]+)" value="([^"]*)"\/>/g)) {
        if (/^img|Uri|serviceKey/i.test(m[1])) continue;
        o[m[1]] = m[2].replace(/&amp;/g, '&').replace(/&#10;/g, ' ');
      }
      items.push(o);
    }
    if (!items.length && !total) { res.status(502).json({ error: 'upstream', detail: x.slice(0, 300) }); return; }
    res.setHeader('Cache-Control', 's-maxage=86400');
    res.status(200).json({ total, page, rows, n: items.length, items });
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
};
