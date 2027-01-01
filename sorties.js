// Prochaines sorties : calendrier de Bill's Archive (CC BY 4.0) -> news.json
// usage : bun sorties.js <dossier du site> <AAAA-MM-JJ> [fichier local]
import fs from "fs";
const [OUT, TODAY, FILE] = process.argv.slice(2), out = OUT + "/news.json", U = "https://billsarchive.com/data/releases.json";
try {
  const j = FILE ? JSON.parse(fs.readFileSync(FILE, "utf8")) : await (async () => { const r = await fetch(U, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw Error("HTTP " + r.status); return r.json(); })();
  const fr = JSON.parse(fs.readFileSync(OUT + "/extra.json", "utf8")).sorties || {}, sets = JSON.parse(fs.readFileSync(OUT + "/sets.json", "utf8"));
  const key = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!Array.isArray(j.english) || !Array.isArray(j.japanese) || !j.english.length || !j.japanese.length) throw Error("format inattendu");
  const a = [{ maj: TODAY }];
  for (const [k, zone] of [["english", "International"], ["japanese", "Japon"], ["chinese", "Chine"]]) for (const x of j[k] || []) {
    if (!x?.name || x.kind || !/^\d{4}-\d{2}-\d{2}$/.test(x.date || "") || x.date <= TODAY) continue;
    const f = k === "english" ? fr[x.name] : null, s = k === "english" ? sets.find(s => !s.asia && s.name.fr && key(s.name.en || "") === key(x.name)) : null;
    const flou = /not (been )?(officially )?(announced|confirmed)|unconfirmed|reported|expected|rumou?r|TBA/i.test(`${x.note || ""} ${x.name}`);
    const e = { id: k.slice(0, 2) + "-" + key(x.name), nom: String(f?.nom || s?.name.fr || x.name.replace(/\s*\(name TBA\)/i, "")).slice(0, 120), date: x.date, zone, statut: flou ? "à confirmer" : "annoncé" };
    if (f?.avant) e.avant = f.avant;
    a.push(e);
  }
  a.sort((x, y) => x.maj ? -1 : y.maj ? 1 : x.date.localeCompare(y.date));
  fs.writeFileSync(out, "[\n" + a.map(x => JSON.stringify(x)).join(",\n") + "\n]\n");
  console.log("sorties à venir :", a.length - 1);
} catch (e) { console.log("sorties non mises à jour :", e.message); }   // on garde l'ancienne liste
