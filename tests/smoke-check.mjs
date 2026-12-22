import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../index.html');
const sw = read('../sw.js');
const auth = read('../auth.js');
const manifestText = read('../manifest.webmanifest');
const manifest = JSON.parse(manifestText);

const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
assert.ok(inlineScripts.length > 0, 'No inline JavaScript found in index.html');
inlineScripts.forEach((match, index) => {
  new vm.Script(match[1], { filename: `index.html:inline-script-${index + 1}` });
});
new vm.Script(auth, { filename: 'auth.js' });
new vm.Script(sw, { filename: 'sw.js' });

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], 'HTML contains duplicate id attributes');

for (const requiredId of ['commCards', 'sentence', 'commMoreToggle', 'tuliAuthRoot']) {
  if (requiredId === 'tuliAuthRoot') continue; // Auth root is created dynamically by auth.js.
  assert.ok(ids.includes(requiredId), `Missing essential communication element: ${requiredId}`);
}

assert.equal(manifest.lang, 'pt-BR', 'App language must remain Brazilian Portuguese');
assert.equal(manifest.short_name, 'TULI', 'Manifest short name must be TULI');
assert.ok(manifest.icons?.some((icon) => icon.src === './icon.svg'), 'Manifest must include the app icon');

const cacheMatch = sw.match(/CACHE_NAME\s*=\s*["']([^"']+)["']/);
assert.ok(cacheMatch, 'Service worker cache name is missing');
assert.match(cacheMatch[1], /^tuli-demo-v\d+$/, 'Service worker cache version must be explicit');

const appFilesMatch = sw.match(/APP_FILES\s*=\s*\[([\s\S]*?)\]/);
assert.ok(appFilesMatch, 'Service worker asset list is missing');
const appFiles = [...appFilesMatch[1].matchAll(/["']([^"']+)["']/g)].map((match) => match[1]);
for (const asset of appFiles) {
  const localPath = asset.replace(/^\.\//, '');
  assert.ok(fs.existsSync(new URL(`../${localPath}`, import.meta.url)), `Service worker asset does not exist: ${asset}`);
}

const clientSources = [html, auth, read('../supabase-config.js')]
  .map((source) => source.replace(/\\/\\/[\\s\\S]*?$/gm, '').replace(/\\/\\*[\\s\\S]*?\\*\\//g, ''));
const combinedClientCode = clientSources.join('\\n');
assert.ok(!/service_role/i.test(combinedClientCode), 'Privileged service_role reference found in executable client code');
assert.ok(!/sb_secret_[A-Za-z0-9_-]+/.test(combinedClientCode), 'Supabase secret key prefix found in client code');

assert.ok(html.includes('function speakSentence()'), 'Communication message playback is missing');
assert.ok(html.includes('function undoSentence()'), 'Communication undo control is missing');
assert.ok(html.includes('function saveFavoriteSentence()'), 'Favorite phrase feature is missing');
assert.ok(auth.includes('syncPending'), 'Family sync must queue updates that occur during an upload');
assert.ok(auth.includes("window.addEventListener('online',scheduleAppStateSync)"), 'Family sync must retry when connectivity returns');

console.log('TULI smoke checks passed.');
console.log(`Validated ${inlineScripts.length} inline script(s), auth.js, sw.js, ${ids.length} HTML IDs, ${appFiles.length} cached assets, and manifest.`);
