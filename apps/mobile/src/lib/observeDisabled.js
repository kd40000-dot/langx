// Standalone fork builds have no EAS project and must not initialize or
// dispatch Expo Observe telemetry. Metro substitutes this module only when
// LANGX_FORK_ANDROID=1. The real package is never evaluated by these bundles.
const noop = () => undefined
const hookValue = Object.freeze({ markInteractive: noop })

module.exports = {
  Observe: Object.freeze({ configure: noop }),
  ObserveRoot: Object.freeze({ wrap: (Component) => Component }),
  useObserve: () => hookValue,
}
