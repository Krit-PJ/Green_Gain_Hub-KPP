/* 2.5.0–2.7.0 front page for farmers and buyers: markup, old links to ABM, privacy of the public map. */
const fs = require('fs'), path = require('path'), vm = require('vm');
function assert(v, m) { if (!v) throw new Error(m); }
const front = path.join(__dirname, '..', 'frontend');
const html = fs.readFileSync(path.join(front, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(front, 'assets', 'market.js'), 'utf8');
const css = fs.readFileSync(path.join(front, 'assets', 'market.css'), 'utf8');
new vm.Script(js, { filename: 'frontend/assets/market.js' });

assert(html.includes('assets/market.js?v=4.4.1') && html.includes('assets/market.css?v=4.4.1') && !html.includes('dashboard.js'), 'market assets 4.4.1, no dashboard.js');
assert(html.includes("document.getElementById('marketPage')?.classList.add('hidden');"), 'signing in hides the market page');
assert(['mkMats', 'mkSide', 'mkDistrict', 'mkNear', 'mkMap', 'mkList', 'mkStats', 'mkView', 'mkDistWrap', 'mkDistTable'].every((id) => html.includes(`id="${id}"`)), 'board controls');

assert(js.includes("endpoint: 'market'") && !/ABM_API|endpoint=residue|state\.results/.test(js), '2.7.0: market data only — no officer numbers (managed area) on this page');
// 2.7.0 dashboard: key numbers, material cards (status, timing, price as given by buyers), districts
// 3.0.0: พื้นที่รวม xx ไร่ · จำนวน xx ราย · ประมาณการชีวมวล xx ตัน (same tiles as before)
assert(["'พื้นที่รวม'", "'จำนวนเกษตรกรผู้ขาย'", "'ประมาณการชีวมวล'"].every((t) => js.includes(t)) && js.includes('t.farmers') && !js.includes('อำเภอที่มีการซื้อขาย'), 'three key numbers: area, sellers, biomass');
assert(!js.includes('ggh-mk-mat is-all') && !js.includes('allCard') && js.includes("state.mat === b.dataset.mat ? 'all'") && html.includes('id="mkAllMats"'), '3.0.0: no "ทุกวัสดุ" card — tap again or "ดูทุกวัสดุ"');
assert(js.includes("endpoint: 'market', province: code") && js.includes('PROV.onChange((p) => switchProvince(p))') && js.includes('state.data.byDistrict') && js.includes('PROV.province(code)'), '3.0.0: market, outlines and district table follow the province');
assert(['พื้นที่รวม<small>ไร่</small>', 'จำนวน<small>ราย</small>', 'ชีวมวล<small>ตัน (ประมาณ)</small>', '<tfoot>'].every((t) => js.includes(t)), '3.0.0: district table uses the same numbers as the tiles, with a total row');
assert(['มีผู้รับซื้อรอ — ประกาศขายได้เลย', 'มีวัสดุแต่ยังไม่มีผู้รับซื้อ', 'ยังไม่มีประกาศ'].every((t) => js.includes(t)) && js.includes('ตามที่ผู้รับซื้อระบุ'), 'material status and price note');
assert(js.includes("['now', 'ตอนนี้'], ['d30', 'ใน 30 วัน'], ['d90', '31–90 วัน']") && js.includes('sell.timing'), 'harvest timing buckets');
assert(js.includes('data-mat="${g.key}"') && js.includes('data-district=') && !js.includes("$('mkDistWrap').open = false"), 'cards and district rows filter the map; 3.3.0: district summary (with the tiles) stays open on phones');
assert(css.includes('.ggh-mk-mat { flex: 0 0 78%') && css.includes('scroll-snap-type: x'), 'cards scroll sideways on phones');
assert(js.includes("const MOVED = { performance: '', overview: '', crops: '#crops', market: '#market' }") && js.includes('location.replace(ABM_URL + MOVED[h])'), 'old results links open the same view in ABM');
assert(js.includes("const STAFF = { staff: 'admin.html#login', 'staff-register': 'admin.html#register' }"), '4.0.0: #staff links open the GGH officers page');
assert(!/\.phone\b|fname|lname|\.owner|\b(c|v|it|item|cell)\.name\b/.test(js), 'public page never reads names or phone numbers (only place names)');
assert(js.includes("data-door=\"login\" data-role=\"farmer\"") && js.includes("data-door=\"login\" data-role=\"buyer\""), 'cards lead to the right sign-in');
assert(/is-sell/.test(css) && /is-buy/.test(css) && css.includes('var(--ggh-straw)') && css.includes('var(--ggh-green)'), 'two sides, two colours');
assert(css.includes('@media (max-width: 899px)') && css.includes('[data-view="list"]'), 'map / list toggle on phones');

console.log('PASS: 3.0.0 market front page — per province; — key numbers, material cards, timing, districts');

// 4.4.0: material cards and list items show the declared area (ไร่); the tonnage estimate stays in the estimate tile, district table and reports
assert(js.includes("const sellBig = s.plots ? `${fmt(s.areaRai, 0)} <small>ไร่</small>` : '–';") && !/sellBig[^\n]*ตัน/.test(js), '4.4.0 card shows ไร่, not ตัน');
assert(!/'ประมาณ ' \+ fmt\(v\.ton/.test(js), '4.4.0 list items carry no tonnage estimate');
assert(css.includes('.ggh-mk-board { grid-template-columns: minmax(0, 1fr); }'), '4.4.0 board stays inside the phone width');
console.log('PASS 4.4.0 market card checks');
// 4.4.0: wheel zoom after a click, labelled own / "you are here" pins, real-pin notice in legend and consent
assert(js.includes("state.map.on('click', wheelOn)") && js.includes("addEventListener('mouseleave', wheelOff)") && js.includes('คลิกที่แผนที่เพื่อซูมด้วยล้อเมาส์'), '4.4.0 wheel zoom after a click');
assert(js.includes('ggh-mk-me') && !js.includes("bindTooltip('ตำแหน่งของคุณ')") && js.includes('v.crops'), '4.4.0 me pin + crop and area');
assert(html.includes('ggh-mine') && html.includes('ใช้วัดระยะ') && !html.includes("bindPopup('ตำแหน่งที่เลือก')"), '4.4.0 own point uses the role icon');
assert(html.includes('แสดงบนแผนที่ตลาดหน้าแรกซึ่งบุคคลทั่วไปเปิดดูได้') && !html.includes('ตำแหน่งบนแผนที่เป็นพื้นที่โดยประมาณ'), '4.4.0 consent and legend say pins are real');
console.log('PASS 4.4.0 map checks');
// 4.4.1: footer visit counter is called again (hit once per session, then visits) and shown
assert(js.includes('function visitCounter()') && js.includes("counted ? 'visits' : 'hit'") && js.includes('load(); visitCounter();') && html.includes('id="visitCounter"'), '4.4.1 footer visit counter wired');
console.log('PASS 4.4.1 visit counter checks');
