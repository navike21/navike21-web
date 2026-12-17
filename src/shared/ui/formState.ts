export type FormState = {
  readonly status: 'idle' | 'error' | 'success'
  readonly message?: string
  readonly fieldErrors?: Readonly<Record<string, string>>
}

export const IDLE_FORM_STATE: FormState = { status: 'idle' }
