// e뮤지엄·국가유산청 사진 중계. 인증키를 브라우저에 내보내지 않고, 같은 출처로 내려보내 확대·선 추출(캔버스)에 쓸 수 있게 한다.
// 호출 예: /api/emu_img?id=PS0100100100100019500000&s=m  (s: m 작은 그림, l 큰 그림, f 원본)   /api/emu_img?id=...&meta=1
//          /api/emu_img?h=https://www.khs.go.kr/unisearch/images/national_treasure/1611463.jpg
module.exports = async (req, res) => {
  const key = process.env.DATA_GO_KR_API_KEY;
  const u = new URL(req.url, 'http://x');
  const send = async (url, cache) => {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (goryeo-celadon-atlas)' } });
    if (!r.ok) return null;
    const b = Buffer.from(await r.arrayBuffer());
    const ct = r.headers.get('content-type') || '';
    if (b.length < 500 || /text|xml|json/.test(ct)) return null;
    return { b, ct: /^image\//.test(ct) ? ct : 'image/jpeg' };
  };
  const out = (o) => {
    res.setHeader('Content-Type', o.ct);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).send(o.b);
  };
  try {
    const h = u.searchParams.get('h');
    if (h) {
      if (!/^https:\/\/www\.(khs|heritage)\.go\.kr\/[\w\-./%]+\.(jpg|jpeg|png)$/i.test(h)) { res.status(400).send('bad url'); return; }
      const o = await send(h); if (!o) { res.status(404).send('no image'); return; }
      if (o.b.length > 4200000) { res.status(413).send('too large'); return; }
      out(o); return;
    }
    const id = u.searchParams.get('id') || '';
    if (!key) { res.status(500).send('no key'); return; }
    if (!/^PS\d{22}$/.test(id)) { res.status(400).send('bad id'); return; }
    const api = 'https://apis.data.go.kr/1371027/openapi/detail?serviceKey=' + encodeURIComponent(key) + '&id=' + id;
    const x = await (await fetch(api, { headers: { accept: 'application/xml' } })).text();
    const parse = (block) => { const o = {}; for (const m of block.matchAll(/<item key="([^"]+)" value="([^"]*)"\/>/g)) o[m[1]] = m[2].replace(/&amp;/g, '&'); return o; };
    const parts = x.split('<imageList>');
    const main = parse((parts[0].split('<data>')[1] || ''));
    const imgs = parts[1] ? parts[1].split('<data>').slice(1).map(parse).filter(o => o.imgUri) : [];
    if (!imgs.length && main.imgUri) imgs.push(main);
    if (u.searchParams.get('meta')) {
      const txt = (s) => String(s || '').replace(/&#10;/g, ' ').replace(/&lt;[^&]*&gt;/g, ' ').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
      res.setHeader('Cache-Control', 'public, s-maxage=604800');
      res.status(200).json({ id, name: main.nameKr || main.name || '', museum: main.museumName2 || '', size: main.sizeInfo || '', glsv: main.glsv || '', desc: txt(main.desc).slice(0, 1500), material: main.materialName2 || '', use: [main.purposeName2, main.purposeName3, main.purposeName4].filter(Boolean).join(' › '), images: imgs.length });
      return;
    }
    const n = Math.max(0, Math.min(imgs.length - 1, parseInt(u.searchParams.get('n') || '0', 10) || 0));
    const im = imgs[n]; if (!im) { res.status(404).send('no image'); return; }
    const s = u.searchParams.get('s') || 'm';
    const pick = s === 'f' ? [im.imgUri, im.imgThumUriL] : s === 'l' ? [im.imgThumUriL, im.imgUri] : [im.imgThumUriM, im.imgThumUriL];
    for (const p of pick) {
      if (!p) continue;
      const o = await send(p.replace('http://', 'https://'));
      if (o && o.b.length <= 4200000) { out(o); return; }
    }
    res.status(404).send('no image');
  } catch (e) { res.status(502).send('upstream'); }
};
