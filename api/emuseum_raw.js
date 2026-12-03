// e뮤지엄 API 원문 중계(코드표·상세 조회 확인용). 인증키는 서버에만 둔다.
// 호출 예: /api/emuseum_raw?op=code&parentCode=GL05  /api/emuseum_raw?op=detail&id=PS...
module.exports = async (req, res) => {
  const key = process.env.DATA_GO_KR_API_KEY;
  if (!key) { res.status(500).json({ error: 'no key' }); return; }
  const u = new URL(req.url, 'http://x');
  const op = ['code', 'detail', 'list'].includes(u.searchParams.get('op')) ? u.searchParams.get('op') : 'code';
  const p = new URLSearchParams();
  for (const k of ['id', 'parentCode', 'code', 'name', 'nationalityCode', 'placeLandCode', 'museumCode', 'numOfRows', 'pageNo']) {
    const v = u.searchParams.get(k); if (v && v.length < 80) p.set(k, v);
  }
  const api = 'https://apis.data.go.kr/1371027/openapi/' + op + '?serviceKey=' + encodeURIComponent(key) + '&' + p.toString();
  try {
    const r = await fetch(api, { headers: { accept: 'application/xml' } });
    const x = (await r.text()).replace(/serviceKey=[^&"<]*/g, 'serviceKey=');
    res.setHeader('Cache-Control', 's-maxage=86400');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.status(200).send(x.slice(0, 400000));
  } catch (e) { res.status(502).send(String(e)); }
};
