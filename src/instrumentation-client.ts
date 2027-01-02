import { initBotId } from 'botid/client/core'

/**
 * Vercel BotID: the browser proves it is a person on every form post, with
 * nothing to tick. Server actions post to the page they live on, and the
 * Conversemos form is on every page, so every POST carries the check. Only
 * the public forms read it (contact and waitlist), through isBotRequest.
 */
initBotId({
  protect: [{ path: '/*', method: 'POST' }],
})
