import { checkBotId } from 'botid/server'

import { isBotRequest } from './botCheck'

vi.mock('botid/server', () => ({
  checkBotId: vi.fn<typeof checkBotId>(),
}))

type Verdict = Awaited<ReturnType<typeof checkBotId>>

const verdict = (isBot: boolean): Verdict => ({
  isBot,
  isHuman: !isBot,
  isVerifiedBot: false,
  verifiedBotName: undefined,
  verifiedBotCategory: undefined,
  classificationReason: undefined,
  classificationCategory: undefined,
  bypassed: false,
})

describe('isBotRequest', () => {
  it('says what BotID found about the request', async () => {
    // Arrange
    vi.mocked(checkBotId)
      .mockResolvedValueOnce(verdict(true))
      .mockResolvedValueOnce(verdict(false))

    // Act
    const first = await isBotRequest()
    const second = await isBotRequest()

    // Assert
    expect(first).toBe(true)
    expect(second).toBe(false)
  })

  it('lets the form go on when the check itself fails', async () => {
    // Arrange
    vi.mocked(checkBotId).mockRejectedValueOnce(new Error('sin red'))

    // Act
    const result = await isBotRequest()

    // Assert
    expect(result).toBe(false)
  })
})
