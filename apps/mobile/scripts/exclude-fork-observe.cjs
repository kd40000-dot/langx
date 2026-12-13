// Preview-only change to the CI checkout, after frozen dependency installation.
// Keep upstream package.json and the lockfile unchanged in Git.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

assert.equal(process.env.LANGX_FORK_ANDROID, '1')
const root = path.resolve(__dirname, '..')
const manifestPath = path.join(root, 'package.json')
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
manifest.expo ??= {}
manifest.expo.autolinking ??= {}
manifest.expo.autolinking.android ??= {}
const android = manifest.expo.autolinking.android
android.exclude = [...new Set([...(android.exclude ?? []), 'expo-observe'])]
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')

// Confirm actual native dependency resolution, not merely the config value.
const output = execFileSync(
  'pnpm',
  ['exec', 'expo-modules-autolinking', 'resolve', '--platform', 'android', '--json'],
  { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
)
const result = JSON.parse(output)
assert.ok(Array.isArray(result.modules) && result.modules.length > 0, 'No native modules resolved')
assert.ok(result.modules.some((m) => m.packageName === 'expo-font'), 'Expected native Expo Font module')
assert.ok(!result.modules.some((m) => m.packageName === 'expo-observe'), 'Expo Observe still autolinked')
assert.ok(!JSON.stringify(result).includes('expo.modules.observe'), 'Observe native classes still resolved')
console.log('Native Expo Observe excluded; ' + result.modules.length + ' other Expo modules resolved')
