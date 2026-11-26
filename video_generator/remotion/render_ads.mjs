import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const outDir = path.resolve('out');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const target = process.argv[2] || 'vertical-supermarket-speed';

console.log(`🎬 [Remotion Ads Engine] Rendering target: ${target}...`);

try {
  const outputPath = path.join(outDir, `${target}.mp4`);
  const cmd = `npx remotion render src/index.ts ${target} "${outputPath}" --gl=angle --log=info`;
  console.log(`Executing: ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
  console.log(`✅ [Remotion Ads Engine] Render complete: ${outputPath}`);
} catch (err) {
  console.error(`❌ [Remotion Ads Engine] Render failed:`, err);
  process.exit(1);
}
