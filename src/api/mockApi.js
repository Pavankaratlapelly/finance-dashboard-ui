function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function jitter(min = 250, max = 650) {
  return Math.floor(min + Math.random() * (max - min + 1))
}

export async function mockFetch(fn) {
  await delay(jitter())
  return fn()
}

