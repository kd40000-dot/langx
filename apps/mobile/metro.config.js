// Learn more: https://docs.expo.dev/guides/monorepos/
const { getDefaultConfig } = require('expo/metro-config')
const path = require('path')

const projectRoot = __dirname
const workspaceRoot = path.resolve(projectRoot, '../..')

const config = getDefaultConfig(projectRoot)

// @langx/shared is consumed as TypeScript source, so Metro has to watch the
// whole workspace, not just this app.
config.watchFolders = [workspaceRoot]

// NOTE: do NOT set `disableHierarchicalLookup` or override `nodeModulesPaths`
// here. That advice belongs to flat npm/Yarn monorepos; pnpm stores packages
// under `.pnpm/<name>/node_modules`, so Metro must be allowed to walk up the
// tree or transitive deps like `expo-modules-core` stop resolving.

// Metro spawns one transformer worker per core, and on a many-core machine the
// release bundle step (`:app:createBundleReleaseJsAndAssets`) dies with
// `Cannot read properties of undefined (reading 'transformFile')` — the pool
// hands back a worker that never finished starting. Capping it trades a little
// bundling speed for a build that finishes.
config.maxWorkers = 2

// The real expo-observe package initializes native metrics on import, before
// configure() can disable dispatching. Our independent Android build has no
// EAS project ID. Substitute all its JS imports, including the root wrapper
// and per-screen hook, rather than inventing or reusing an upstream ID.
if (process.env.LANGX_FORK_ANDROID === '1') {
  const previousResolver = config.resolver.resolveRequest
  config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (moduleName === 'expo-observe') {
      return {
        type: 'sourceFile',
        filePath: path.join(projectRoot, 'src/lib/observeDisabled.js'),
      }
    }
    return previousResolver
      ? previousResolver(context, moduleName, platform)
      : context.resolveRequest(context, moduleName, platform)
  }
}

module.exports = config
