// The Reindeer skin now has original, committed artwork, just like the other skins.
// Keep the existing prebuild hook, but never regenerate or overwrite the artwork.
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');

const dir = path.resolve(__dirname, '../src/assets/kenny/skins');
const W = 541, H = 727, N = 4;
async function validate(kind) {
  const file = path.join(dir, 'kenny-reindeer-' + kind + '-strip.png');
  const meta = await sharp(file).metadata();
  assert.equal(meta.width, W * N, kind + ' atlas width');
  assert.equal(meta.height, H, kind + ' atlas height');
  assert(meta.hasAlpha, kind + ' needs transparency');
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.equal(info.channels, 4);
  for (let frame = 0; frame < N; frame++) {
    let opaque = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const alpha = data[(y * info.width + frame * W + x) * 4 + 3];
        if (alpha > 32) opaque++;
        if (x < 3 || x >= W - 3) assert.equal(alpha, 0, kind + ' transparent frame gutter');
      }
    }
    assert(opaque > 10000, kind + ' frame ' + frame + ' must contain artwork');
  }
  console.log('PASS: committed ' + kind + ' — 4 complete Reindeer poses, ' + W * N + ' × ' + H + ' PNG');
}
(async () => {
  await validate('idle');
  await validate('feed');
})().catch(error => { console.error(error); process.exitCode = 1; });
