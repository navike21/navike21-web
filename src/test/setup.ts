import '@testing-library/jest-dom/vitest'
import { gsap } from 'gsap'
import { afterAll } from 'vitest'

// GSAP's ticker schedules frames on its own. If one is still pending when the
// test environment closes, it calls requestAnimationFrame after happy-dom has
// removed it and Vitest reports an unhandled error. Stop it before teardown.
afterAll(() => {
  gsap.ticker.sleep()
})
