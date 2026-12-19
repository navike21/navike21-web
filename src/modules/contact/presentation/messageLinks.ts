import {
  initialsOf,
  whatsappNumberOf,
  type ContactMessage,
} from '../domain/message'

const QUOTE_LENGTH = 280

const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? ''

const shorten = (text: string, length: number): string => {
  const line = text.replaceAll(/\s+/g, ' ').trim()
  return line.length > length ? `${line.slice(0, length - 1).trimEnd()}…` : line
}

/** Opens the team's mail app with the message quoted. */
export const replyByEmailHref = (message: ContactMessage): string | null => {
  if (!message.email) return null
  const quoted = message.body
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n')
  const params = new URLSearchParams({
    subject: 'Re: tu mensaje a navike21',
    body: `Hola, ${firstName(message.name)}:\n\n\n\n${quoted}`,
  })
  return `mailto:${message.email}?${params.toString().replaceAll('+', '%20')}`
}

/** Opens WhatsApp with a first line that recalls what they asked. */
export const replyByWhatsappHref = (message: ContactMessage): string | null => {
  if (!message.phone) return null
  const text = `Hola, ${firstName(message.name)}. Te escribimos de navike21 por tu mensaje: "${shorten(message.body, QUOTE_LENGTH)}"`
  return `https://wa.me/${whatsappNumberOf(message.phone)}?text=${encodeURIComponent(text)}`
}

export const contactLineOf = (message: ContactMessage): string =>
  [message.email, message.phone].filter(Boolean).join(' · ')

export { initialsOf }
