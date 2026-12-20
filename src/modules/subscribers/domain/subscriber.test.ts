import { parseSubscriberEmail } from './subscriber'

describe('subscriber email', () => {
  it.each([
    ['  Ana@Gmail.com ', { email: 'ana@gmail.com' }],
    ['', { problem: 'empty' }],
    ['ana@gmail', { problem: 'missing_domain' }],
    ['ana gmail.com', { problem: 'invalid' }],
    ['@gmail.com', { problem: 'invalid' }],
  ])('reads %j', (value, expected) => {
    // Arrange
    const input = value

    // Act
    const result = parseSubscriberEmail(input)

    // Assert
    expect(result).toEqual(expected)
  })
})
