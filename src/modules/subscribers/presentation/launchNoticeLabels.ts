import type { LaunchNoticeReport } from '../application/launchNoticeUseCases'

const people = (total: number): string =>
  `${total} ${total === 1 ? 'persona' : 'personas'}`

export const launchNoticeProgress = (total: number, sent: number): string =>
  total === 0
    ? 'Nadie se anotó en la lista de espera.'
    : `Aviso enviado a ${sent} de ${people(total)}.`

/** What the admin reads after a run. */
export const launchNoticeMessage = ({
  sent,
  failed,
  remaining,
}: LaunchNoticeReport): string => {
  const parts = [
    sent === 0
      ? 'No salió ningún aviso.'
      : `Enviamos el aviso a ${people(sent)}.`,
  ]
  if (failed > 0) {
    parts.push(
      `${failed} no ${failed === 1 ? 'salió' : 'salieron'}: revisa el SMTP y vuelve a intentarlo.`,
    )
  }
  if (remaining > 0) {
    parts.push(
      `${remaining === 1 ? 'Falta' : 'Faltan'} ${people(remaining)}; vuelve a pulsar para enviar el siguiente grupo.`,
    )
  }
  return parts.join(' ')
}
