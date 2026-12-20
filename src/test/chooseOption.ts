import { screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'

/** Opens a library Select by its label and picks the option with that text. */
export const chooseOption = async (
  user: UserEvent,
  label: string,
  option: string,
): Promise<void> => {
  await user.click(screen.getByRole('combobox', { name: label }))
  await user.click(screen.getByRole('option', { name: option }))
}
