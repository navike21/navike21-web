import 'server-only'
import { countNewMessages } from '../application/contactUseCases'
import { getContactDeps } from '../composition'

/** New messages for the menu badge; zero if the inbox cannot be read. */
export const readNewMessagesCount = async (): Promise<number> => {
  try {
    return await countNewMessages(getContactDeps())
  } catch {
    return 0
  }
}
