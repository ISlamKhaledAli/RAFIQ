import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const outDir = path.resolve('out');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const CAMPAIGNS = [
  'sm-barcode-speed',
  'sm-hold-offline',
  'rs-floor-tables',
  'rs-modifiers-delivery',
  'ph-alternatives',
  'ph-interactions',
  'ph-expiry-batches',
  'cl-size-matrix',
  'cl-barcode-labels',
  'mg-zreport-closing',
];

const mode = process.argv[2] || 'vertical'; // 'vertical' | 'horizontal' | 'both'
const filter = process.argv[3] || ''; // optional filter e.g. 'ph-' or 'sm-'

const filters = filter ? filter.split(',').map((s) => s.trim()).filter(Boolean) : [];
const selected = filters.length > 0 ? CAMPAIGNS.filter((c) => filters.some((f) => c.includes(f))) : CAMPAIGNS;

let nextPort = 3100 + (Math.floor(Date.now() / 1000) % 1500);
function renderComp(compId, outFile) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const port = nextPort++;
    try {
      execSync(
        `npx remotion render src/index.ts ${compId} "${outFile}" --gl=angle --port=${port} --concurrency=2 --timeout=60000`,
        { stdio: 'inherit' }
      );
      return;
    } catch (err) {
      if (attempt === 2) throw err;
      console.warn(`⚠️ Retry ${compId} on port ${nextPort} after transient render error...`);
    }
  }
}

console.log(`\n🚀 ==========================================`);
console.log(`🎬 RAFIQ POS — Automated Remotion Ads Engine`);
console.log(`🎯 Mode: ${mode} | Ads: ${selected.length}`);
console.log(`==========================================\n`);

for (const campaign of selected) {
  if (mode === 'vertical' || mode === 'both') {
    const compId = `vertical-${campaign}`;
    const outFile = path.join(outDir, `${compId}.mp4`);
    console.log(`▶️ Rendering Vertical 9:16: ${compId}...`);
    renderComp(compId, outFile);
    console.log(`✅ Saved: ${outFile}\n`);
  }

  if (mode === 'horizontal' || mode === 'both') {
    const compId = `horizontal-${campaign}`;
    const outFile = path.join(outDir, `${compId}.mp4`);
    console.log(`▶️ Rendering Horizontal 16:9: ${compId}...`);
    execSync(`npx remotion render src/index.ts ${compId} "${outFile}" --gl=angle`, { stdio: 'inherit' });
    console.log(`✅ Saved: ${outFile}\n`);
  }
}

console.log(`\n✨ ==========================================`);
console.log(`🎉 Rendered ${selected.length} Commercial Ad Videos!`);
console.log(`📁 Output folder: ${outDir}`);
console.log(`==========================================\n`);
