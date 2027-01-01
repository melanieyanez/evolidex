// Régénère cards.json et sets.json à partir de deux bases ouvertes (licence MIT) et de extra.json.
// bun build.js <tcgdex/cards-database> <type-null/PTCG-database> <dossier de sortie avec l'ancien cards.json et extra.json> <AAAA-MM-JJ> [PokemonTCG/pokemon-tcg-data] [zsjy947/PTCG-card-data]
import fs from "fs"; import path from "path";
const [R, P, OUT, TODAY, E, CN] = process.argv.slice(2).map((x, i) => i !== 3 ? path.resolve(x) : x);
const SP = [
 [134, "Aquali", "シャワーズ", /vaporeon|aquali|シャワーズ|샤미드|水伊布|水精靈|ชาวเวอร์ส/i],
 [135, "Voltali", "サンダース", /jolteon|voltali|サンダース|쥬피썬더|雷伊布|雷精靈|ธันเดอร์ส/i],
 [136, "Pyroli", "ブースター", /flareon|pyroli|ブースター|부스터|火伊布|火精靈|บูสเตอร์/i],
 [196, "Mentali", "エーフィ", /espeon|mentali|エーフィ|에브이|太陽伊布|太阳伊布|เอฟี/i],
 [197, "Noctali", "ブラッキー", /umbreon|noctali|ブラッキー|블래키|月亮伊布|月伊布|月精靈|แบล็กกี/i],
 [470, "Phyllali", "リーフィア", /leafeon|phyllali|リーフィア|리피아|葉伊布|叶伊布|ลีเฟีย/i],
 [471, "Givrali", "グレイシア", /glaceon|givrali|グレイシア|글레이시아|冰伊布|กราเซีย/i],
 [700, "Nymphali", "ニンフィア", /sylveon|nymphali|ニンフィア|님피아|仙子伊布|仙子精靈|นิมเฟีย/i],
 [133, "Évoli", "イーブイ", /eevee|évoli|evoli|イーブイ|이브이|伊布|อีวุย/i]];
const PAIR = [[/デオキシス|테오키스|代歐奇希斯|代欧奇希斯|deoxys/i, " et Deoxys"], [/ダークライ|다크라이|達克萊伊|达克莱伊|darkrai/i, " et Darkrai"], [/カビゴン|잠만보|卡比獸|卡比兽|snorlax/i, " et Ronflex"], [/サーナイト|가디안|沙奈朵|gardevoir/i, "Gardevoir et "]];
const byName = n => SP.find(s => s[3].test(n || ""))?.[0];
const sp = id => SP.find(s => s[0] === id);
const suffix = n => (n.replace(/<[^>]*>/g, "").match(/(VMAX|VSTAR|GX|LV\.?X|EX|ex|V|☆|★|δ)\s*$/) || [""])[0].trim();
const frName = (id, any) => { let n = sp(id)[1]; const p = PAIR.find(x => x[0].test(any)); if (p) n = p[1].startsWith(" ") ? n + p[1] : p[1] + n; if (/光辉|光輝|かがやく/.test(any)) n += " Radieux"; return (n + " " + suffix(any)).trim(); };
const dates = d => typeof d === "string" ? { "*": d } : d || {};
const tree = (d, depth) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (depth ? tree(d + "/" + e.name, depth - 1) : []) : e.name.endsWith(".ts") && !depth ? [d + "/" + e.name] : []) : [];
const nn = x => String(x).replace(/^([A-Za-z]*)0+(?=\d)/, "$1").toUpperCase();
let old = null; try { old = new Map(JSON.parse(fs.readFileSync(OUT + "/cards.json", "utf8")).map(c => [c.id, c])); } catch {}
const extra = JSON.parse(fs.readFileSync(OUT + "/extra.json", "utf8"));
const cards = [], sets = new Map(), idx = new Map(); let failed = 0;
const push = (id, set, num, s, names, langs, info, fr) => {
 const any = names.en || names.ja || Object.values(names)[0] || "";
 const o = { id: id.replace(/[^\w.-]/g, "_"), set, num, sp: s, fr: fr || (names.fr || frName(s, any)).replace(/^Evoli/, "Évoli"), names, langs, ...info };
 for (const k in o) if (o[k] == null || o[k] === "" || (k === "at" && !o[k].length)) delete o[k];
 cards.push(o); const k = set + "|" + nn(num) + (/-P$/.test(set) ? "|" + langs[0] : ""); if (!idx.has(k)) idx.set(k, o); return o; };
// Finition : mots séparés par des espaces (type, motif, tampons, sous-type, format), puis @langues si limitée
const fin = c => { const a = Array.isArray(c.variants) ? [...new Set(c.variants.map(v => [v.type, v.foil, ...[].concat(v.stamp || []).map(s => s.replace(/ /g, "-")), v.subtype, v.size === "jumbo" ? "jumbo" : ""].filter(Boolean).join(" ") + (v.languages ? "@" + v.languages.join(",") : "")))] : []; return a.length ? a : undefined; };
const deduce = (r, serie) => !/^(xy|sm)$/.test(serie) ? undefined : /^(Common|Uncommon|Rare)$/.test(r) ? ["normal", "reverse"] : /^(Holo Rare|Rare Holo)$/.test(r) ? ["holo", "reverse"] : /^(Ultra Rare|Secret Rare|Shiny rare|Hyper rare)$/i.test(r) ? ["holo"] : undefined;
const rar = x => { const m = String(x || "").replace(/^rare_/, "").split("_")[0].toUpperCase(); return /^(C|U|R|RR|RRR|SR|SAR|SSR|CSR|CHR|S|AR|UR|HR|K|H|SS)$/.test(m) ? m : undefined; };
const dmg = d => d == null ? "" : typeof d === "object" ? (d.amount ?? "") + (d.suffix || "") : String(d);

// 1. TCGdex
for (const root of ["data", "data-asia"]) {
 const asia = root !== "data", sid = id => asia && /^(neo\d|miscp)$/.test(id) ? id + "-ja" : id;   // mêmes codes en Europe et au Japon
 for (const f of tree(R + "/" + root, 1)) {
  if (/Pocket/.test(f)) continue;
  try { const s = (await import(f)).default; if (!s?.serie) continue; const k = sid(s.id); if (sets.has(k)) continue;
   const d = dates(s.releaseDate); sets.set(k, { id: k, tid: s.id, name: { ...s.name }, langs: Object.keys(s.name), date: d.ja || d["*"] || Object.values(d).sort()[0] || "", dates: d, serie: s.serie.id, tot: s.cardCount?.official || 0, ab: s.abbreviations?.official || s.tcgOnline || "", codes: [...new Set([...Object.values(s.abbreviations || {}), s.tcgOnline].filter(Boolean))], asia }); } catch { failed++; }
 }
 for (const f of tree(R + "/" + root, 2)) {
  if (/Pocket/.test(f)) continue;
  const t = fs.readFileSync(f, "utf8"), head = (t.match(/name:\s*{[^}]*}/) || [""])[0];
  if (!byName(head) && !/dexId:\s*\[[^\]]*\b(133|134|135|136|196|197|470|471|700)\b/.test(t)) continue;
  let c; try { c = (await import(f)).default; } catch { failed++; continue; }
  if (c.category !== "Pokemon") continue;
  const s = sets.get(sid(c.set.id)); if (!s) { failed++; continue; }
  const num = path.basename(f, ".ts"), tx = o => o?.fr || o?.en || Object.values(o || {})[0];
  const v = fin(c), vd = v || asia || /^(smp|xyp|xya)$/.test(s.id) ? undefined : deduce(c.rarity, s.serie);
  const info = { v: v || vd, vd: vd ? 1 : undefined, r: c.rarity === "None" ? "" : c.rarity, ill: c.illustrator, hp: c.hp, ty: c.types?.[0], at: [...(c.abilities || []).map(a => [tx(a.name), ""]), ...(c.attacks || []).map(a => [tx(a.name), dmg(a.damage)])].filter(a => a[0]) };
  if (asia && /-P$/.test(s.id)) {                       // promos : chaque langue a sa propre numérotation
   for (const [l, n] of Object.entries(c.name)) { const x = byName(n); if (x) push(`${s.id}-${num}-${l}`, s.id, num, x, { [l]: n }, [l], l === Object.keys(c.name)[0] ? info : {}); }
  } else { const x = Object.values(c.name).map(byName).find(Boolean) || SP.find(x => c.dexId?.includes(x[0]))?.[0];
   if (x) push(`${c.set.id}-${num}`, s.id, num, x, c.name, [...new Set([...Object.keys(c.name), ...s.langs])], info); }
 }
}
for (const [id, s] of Object.entries(extra.sets)) { const o = sets.get(id); sets.set(id, { id, tid: id, langs: [], dates: {}, serie: "", asia: !/^(BOXTOP|MCD)/.test(id), ...o, ...(s.tot ? { tot: s.tot } : {}), ...(s.ab ? { ab: s.ab, codes: s.codes } : {}), name: { ...(o?.name || {}), ...s.name }, date: s.date || o?.date || "" }); }

// 2. Catalogues officiels japonais, coréen et chinois traditionnel (PTCG-database)
const MAP = { "bw4-b": "BW4", "bw8-brf": "BW8a", "bw8-brn": "BW8b", bw8s: "BW8a", bw8v: "BW8b", bwp: "BW-P", dpp: "DP-P", lp: "L-P", xyp: "XY-P", smp: "SM-P", "dpt2-b": "Pt2", "l2-b": "L2", "xy10-b": "XY10", "xy7-b": "XY7", "xy9-b": "XY9", wcp: "PCG10", bgr: "BKR", bgz: "BKZ", sm1plus: "SM1p", sm4plus: "SM4p", smxy: "XY", as6dout: "AS6D" };
let lower = new Map([...sets.values()].filter(s => s.asia).map(s => [s.id.toLowerCase(), s.id]));
for (const [dir, l] of [["jp", "ja"], ["ko", "ko"], ["tc", "zh-tw"]]) for (const d of fs.readdirSync(`${P}/data_${dir}`).sort()) for (const f of fs.readdirSync(`${P}/data_${dir}/${d}`).filter(f => f.endsWith(".json")).sort()) {
 const t = fs.readFileSync(`${P}/data_${dir}/${d}/${f}`, "utf8"); if (!SP.some(s => s[3].test(t))) continue;
 let j; try { j = JSON.parse(t); } catch { failed++; continue; }
 if (!/^Pok/.test(j.card_type || "")) continue; const name = (j.name || "").replace(/<[^>]*>/g, ""), x = byName(name); if (!x) continue;
 let code = d.replace(/ F$/, "").toLowerCase(), tot = String(j.set_total ?? ""), set;
 const pro = (tot.match(/^[A-Z]+-P$/) || [])[0]; set = pro || (code === "dppromo" ? "DP-P" : MAP[code] || lower.get(code));
 if (!set) { set = `${d.replace(/ F$/, "")}-${l}`; if (!sets.has(set)) { sets.set(set, { id: set, tid: "", name: { [l]: j.set_full_name || d }, langs: [l], date: "", dates: {}, serie: "", asia: true }); } }
 if (!sets.has(set)) sets.set(set, { id: set, tid: "", name: { fr: "Promos " + set }, langs: [], date: "", dates: {}, serie: "", asia: true });
 const S = sets.get(set); if (!S.name[l] && j.set_full_name && !pro && code !== "dppromo" && set !== "SMI" && set !== "SMM" && set !== "SD") S.name[l] = j.set_full_name;
 if (!S.tot && /^\d+$/.test(tot)) S.tot = +tot;
 const num = j.number ? String(j.number).replace(/\s/g, "") : "Niv. X", P_ = /-P$/.test(set), k = set + "|" + nn(num) + (P_ ? "|" + l : ""), e = idx.get(k);
 if (e && e.sp === x) { if (!e.r && rar(j.rarity)) e.r = rar(j.rarity); if (/^https:/.test(j.img || "")) (e.o ??= {})[l] ??= j.img; if (!e.names[l]) e.names[l] = name; if (!e.langs.includes(l)) e.langs.push(l); if (l === "ja" && !e.u) e.u = j.url; continue; }
 const info = { r: rar(j.rarity), u: j.url, o: /^https:/.test(j.img || "") ? { [l]: j.img } : undefined, ill: [].concat(j.author || []).join(", "), hp: +j.hp || undefined, ty: j.types?.[0], at: [...(j.abilities || []).map(a => [a.name, ""]), ...(j.attacks || []).map(a => [a.name, dmg(a.damage)])].filter(a => a[0]) };
 push(j.number ? `${set}-${num}${P_ || e ? "-" + l : ""}` : `${set}-${l}-${x}`, set, num, x, { [l]: name }, [l], info).b = "p";
}
// Chinois simplifié (PTCG-card-data, CC0) : il remplace les cartes « zh-cn » que TCGdex range dans les collections taïwanaises
for (const c of cards) if (c.langs.includes("zh-cn") && c.langs.length > 1) { c.langs = c.langs.filter(l => l !== "zh-cn"); delete c.names["zh-cn"]; }
if (CN && fs.existsSync(CN + "/data/sets_index.json")) {
 const ix = new Map(JSON.parse(fs.readFileSync(CN + "/data/sets_index.json", "utf8")).map(s => [s.id, s]));
 for (const f of fs.readdirSync(CN + "/data/cards").filter(f => f.endsWith(".json") && !/^151C-/.test(f)).sort()) { const k = f.slice(0, -5), nom = ix.get(k)?.name || (k === "151C" ? "收集啦151" : k);
  for (const c of JSON.parse(fs.readFileSync(`${CN}/data/cards/${f}`, "utf8"))) { const x = c.cardType === "Pokemon" && byName(c.cardName); if (!x) continue;
   if (!sets.has(k)) sets.set(k, { id: k, tid: k, name: {}, langs: ["zh-cn"], date: "", dates: {}, serie: "", tot: k === "151C" ? 151 : 0, asia: true }); const S = sets.get(k); S.name["zh-cn"] = nom;
   const o = `https://tcg.mik.moe/static/img/${encodeURIComponent(c.setCode)}/${encodeURIComponent(c.cardIndex)}.png`, r = c.rarity === "无标记" ? "" : c.rarity, e = idx.get(k + "|" + nn(c.cardIndex)); if (e && e.sp === x) { if (r && !e.r) e.r = r; (e.o ??= {})["zh-cn"] ??= o; continue; }
   push(`${k}-${c.cardIndex}`, k, c.cardIndex, x, { "zh-cn": c.cardName }, ["zh-cn"], { r, o: { "zh-cn": o } }).b = "c"; } } }
// Images françaises existant chez TCGdex
for (const d of fs.readdirSync(`${P}/data_fr`)) for (const f of fs.readdirSync(`${P}/data_fr/${d}`)) { const t = fs.readFileSync(`${P}/data_fr/${d}/${f}`, "utf8"); if (!SP.some(s => s[3].test(t))) continue;
 try { const j = JSON.parse(t), e = idx.get(d + "|" + nn(j.number)); if (e && /^https:\/\/assets\.tcgdex\.net\//.test(j.img || "")) e.im = j.img; } catch {} }
// 3. Compléments manuels
for (const [set, num, x, fr, ll, v, ra] of extra.cartes) { const nm = ll && typeof ll === "object" && !Array.isArray(ll) ? ll : null, la = nm ? Object.keys(nm) : [].concat(ll), l = la[0]; if (!sets.has(set)) { failed++; continue; } if (idx.has(set + "|" + nn(num) + (/-P$/.test(set) ? "|" + l : ""))) continue; push(`${set}-${num}${/-P$/.test(set) ? "-" + l : ""}${num === "s.n." ? "-" + x : ""}`.replace(/É/g, "E"), set, num, x, nm ? nm : l === "ja" ? { ja: "" } : la.length > 1 ? { fr } : {}, la, { v: v || undefined, r: ra }, fr); }
const used0 = new Set(cards.map(c => c.set));
for (const c of cards) for (const l in c.names) if (!c.names[l]) delete c.names[l];
{ const c = cards.find(c => c.id === "cel25cc-CC015"); if (c) c.pn = "17/17"; }   // numéro imprimé différent de celui de la base
// 4. Images anglaises de la base Pokémon TCG (facultatif : repris de l'ancien catalogue si elle n'est plus là)
if (E && fs.existsSync(E + "/sets/en.json")) { const nm = s => s.toLowerCase().replace(/^hs—/, "").replace(/[^a-z0-9]/g, ""), es = JSON.parse(fs.readFileSync(E + "/sets/en.json", "utf8")), by = new Map(es.map(s => [nm(s.name), s.id]));
 const FIX = { smp: "smp", swshp: "swshp", bwp: "bwp", xyp: "xyp", svp: "svp", basep: "basep", mep: "mep", fut2020: "fut20", cel25cc: "cel25c", "swsh12.5gg": "swsh12pt5gg", swsh9tg: "swsh9tg", sma: "sma", "tk-xy-sy": "tk2b" };
 for (const s of sets.values()) { if (s.asia || !used0.has(s.id)) continue; const id = es.some(x => x.id === FIX[s.id]) ? FIX[s.id] : by.get(nm(s.name.en || "")); if (!id || !fs.existsSync(`${E}/cards/en/${id}.json`)) continue;
  const pc = es.find(x => x.id === id)?.ptcgoCode; if (pc) { s.codes = [...new Set([...(s.codes || []), pc])]; s.ab ||= pc; }
  const m = new Map(JSON.parse(fs.readFileSync(`${E}/cards/en/${id}.json`, "utf8")).map(c => [nn(c.number), c])); for (const c of cards) if (c.set === s.id) { const y = m.get(nn((c.pn || c.num).split("/")[0])); if (y && byName(y.name) === c.sp && y.images?.small) c.e = y.images.small.replace("https://images.pokemontcg.io/", "").replace(/\.png$/, ""); } } }
else if (old) for (const o of JSON.parse(fs.readFileSync(OUT + "/sets.json", "utf8"))) { const s = sets.get(o.id); if (s && o.codes) { s.codes = [...new Set([...(s.codes || []), ...o.codes])]; s.ab ||= o.ab; } }
if (old) for (const c of cards) if (!c.e) { const e = old.get(c.id)?.e; if (e) c.e = e; }

if (old) for (const c of cards) { const p = old.get(c.id), a = p ? p.add : TODAY; if (a) c.add = a; }
for (const c of cards) if (!c.r && /-P$|^(svp|mep|smp|swshp|xyp|bwp|basep|PLAY|T|P|PROMO-JA)$/.test(c.set)) c.r = "Promo";
if (new Set(cards.map(c => c.id)).size !== cards.length) throw Error("identifiants en double : " + cards.map(c => c.id).filter((x, i, a) => a.indexOf(x) !== i));
const gone = old ? [...old.keys()].filter(i => !cards.some(c => c.id === i) && !(extra.retirer || []).includes(i)) : [];
for (const i of gone) cards.push(old.get(i));           // ne jamais perdre une carte déjà cochée
const cut = new Date(Date.parse(TODAY) - 150 * 864e5).toISOString().slice(0, 10), used = new Set(cards.map(c => c.set));
const keep = [...sets.values()].filter(s => used.has(s.id) || Object.values(s.dates).some(d => d >= cut)).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
for (const s of used) if (!keep.some(k => k.id === s)) { const p = JSON.parse(fs.readFileSync(OUT + "/sets.json", "utf8")).find(k => k.id === s); if (p) keep.push(p); }
for (const s of keep) s.langs = [...new Set(cards.filter(c => c.set === s.id).flatMap(c => c.langs))].concat(used.has(s.id) ? [] : s.langs);
const w = (n, a) => fs.writeFileSync(OUT + "/" + n, "[\n" + a.map(x => JSON.stringify(x)).join(",\n") + "\n]\n");
w("cards.json", cards); w("sets.json", keep);
const parL = {}; for (const c of cards) for (const l of c.langs) parL[l] = (parL[l] || 0) + 1;
console.log(JSON.stringify({ cartes: cards.length, parLangue: parL, erreurs: failed, disparues: gone,
 nouvelles: old ? cards.filter(c => c.add === TODAY).length : 0, exemples: old ? cards.filter(c => c.add === TODAY).slice(0, 40).map(c => `${c.fr} — ${keep.find(s => s.id === c.set)?.name.fr || c.set} ${c.num}`) : [],
 sorties: keep.filter(s => Object.values(s.dates).some(d => d >= cut)).map(s => `${s.id} ${Object.values(s.name)[0]} ${s.date}`) }, null, 1));
