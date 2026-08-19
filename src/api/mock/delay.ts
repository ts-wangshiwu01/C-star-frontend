/**
 * Simulated network latency so loading states are visible and the UI feels
 * real. Wraps a thunk so validation errors also arrive after the delay
 * (matching real network round-trip timing), not synchronously.
 *
 * Default 120–260ms jitter.
 */
export function mockDelayFn<T>(
  fn: () => T,
  min = 120,
  max = 260,
): Promise<T> {
  const ms = min + Math.floor(Math.random() * (max - min))
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(fn())
      } catch (e) {
        reject(e)
      }
    }, ms)
  })
}
