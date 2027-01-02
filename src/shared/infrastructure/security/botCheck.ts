import { checkBotId } from 'botid/server'

/**
 * Asks Vercel BotID whether the request that reached this server action
 * comes from a bot. Only the public forms call it, and the browser side
 * (instrumentation-client.ts) adds the headers it reads. If the check
 * itself fails, the form goes on: the honeypot, the minimum fill time and
 * the limit per connection still stand in front of it.
 */
export const isBotRequest = async (): Promise<boolean> => {
  try {
    const { isBot } = await checkBotId()
    return isBot
  } catch {
    return false
  }
}
