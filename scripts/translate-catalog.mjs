import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/Users/natha/.gemini/antigravity/scratch/toolcatch-mcp-skills-ptbr';
const CATALOG_PATH = path.join(ROOT, 'data/catalog.json');
const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SEP = '\n[[[SPLIT]]]\n';

async function translateBatch(texts) {
  const clean = texts.map((t) => String(t || '').replace(/\n/g, ' ').replace(/\u2014/g, ', ').trim());
  const joined = clean.join(SEP);
  const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=' + encodeURIComponent(joined);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) { await sleep(500 * (attempt + 1)); continue; }
      const json = await res.json();
      const full = (json[0] || []).map((x) => x[0]).join('');
      const parts = full.split(/\s*\[\[\[SPLIT\]\]\]\s*/);
      if (parts.length === texts.length) {
        return parts.map((p) => p.replace(/\u2014/g, ', ').trim());
      }
      // Fallback: translate individually if delimiter drifted
      const out = [];
      for (const item of clean) {
        if (!item) { out.push(''); continue; }
        const r2 = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=' + encodeURIComponent(item));
        const j2 = await r2.json();
        out.push(((j2[0] || []).map((x) => x[0]).join('') || item).replace(/\u2014/g, ', ').trim());
        await sleep(60);
      }
      return out;
    } catch {
      await sleep(600 * (attempt + 1));
    }
  }
  return clean;
}

const engRe = /\b(the|and|for|with|that|this|your|from|into|using|without|allows|build|create|turn|lets|makes|helps|based|provides|gives|runs|supports|billed|monthly|annual|free plan|no free|per month|pay as you go|not shown|none found|not stated|required|requires|limits|limit|available|accounts?|credits?|repository|weights)\b/i;

// 1) Translate all 217 featured tools cleanly where English remains
const featJobs = [];
for (const item of catalog.featured) {
  for (const field of ['descPt', 'catchPt', 'priceDetail', 'paidOption']) {
    const val = String(item[field] || '').trim();
    if (val && engRe.test(val)) {
      // Use descEn for descPt when available so we don't translate Portuglish!
      const sourceText = field === 'descPt' && item.descEn ? item.descEn : val;
      featJobs.push({ item, field, text: sourceText });
    }
  }
}

console.log(`Translating ${featJobs.length} featured fields...`);
for (let i = 0; i < featJobs.length; i += 15) {
  const chunk = featJobs.slice(i, i + 15);
  const translated = await translateBatch(chunk.map((j) => j.text));
  for (let k = 0; k < chunk.length; k++) {
    chunk[k].item[chunk[k].field] = translated[k];
  }
  await sleep(140);
}

// 2) Clean up ALL repos: restore clean original English where not manually translated
for (const r of catalog.repos) {
  if (!r.isTranslated && r.descEn) {
    r.descPt = r.descEn;
  }
}

// 3) Translate top 250 most-starred repos that aren't translated yet
const topUntranslated = catalog.repos
  .filter((r) => !r.isTranslated && r.descEn && r.descEn.length > 5)
  .sort((a, b) => (b.stars || 0) - (a.stars || 0))
  .slice(0, 250);

console.log(`Translating top ${topUntranslated.length} open-source repos...`);
for (let i = 0; i < topUntranslated.length; i += 15) {
  const chunk = topUntranslated.slice(i, i + 15);
  const translated = await translateBatch(chunk.map((r) => r.descEn));
  for (let k = 0; k < chunk.length; k++) {
    if (translated[k]) {
      chunk[k].descPt = translated[k];
      chunk[k].isTranslated = true;
    }
  }
  await sleep(140);
}

// Quick spot check
const totalTranslatedRepos = catalog.repos.filter((r) => r.isTranslated).length;
catalog.meta.totalTranslatedRepos = totalTranslatedRepos;
fs.writeFileSync(CATALOG_PATH, JSON.stringify(catalog));
console.log('Done! Featured fields translated:', featJobs.length, '| Repos in real PT-BR:', totalTranslatedRepos);
console.log('Sample check:');
for (const name of ['SkillSpector', 'OpenSandbox', 'casdoor', 'InsForge', 'AiSOC', 'trailofbits/skills']) {
  const found = catalog.repos.find((r) => r.name === name);
  if (found) console.log(`- ${found.name} [${found.isTranslated ? 'PT-BR' : 'EN'}]: ${found.descPt}`);
}
