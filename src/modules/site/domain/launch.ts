/** Monday, March 1, 2027 at midnight in Lima (UTC-5): the full site opens. */
export const LAUNCH_AT = new Date('2027-03-01T05:00:00Z')

export type TimeLeft = {
  readonly days: number
  readonly hours: number
  readonly minutes: number
  readonly seconds: number
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** Whole units left until the target; all zeros once it has passed. */
export const timeLeftUntil = (target: Date, now: Date): TimeLeft => {
  const left = Math.max(0, target.getTime() - now.getTime())
  return {
    days: Math.floor(left / DAY),
    hours: Math.floor((left % DAY) / HOUR),
    minutes: Math.floor((left % HOUR) / MINUTE),
    seconds: Math.floor((left % MINUTE) / SECOND),
  }
}
