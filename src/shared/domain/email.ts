/** One @, no spaces, and a dot inside the domain; checked without a regex. */
export const isEmail = (value: string): boolean => {
  const parts = value.split('@')
  if (parts.length !== 2 || /\s/.test(value)) return false
  const [local = '', domain = ''] = parts
  const dot = domain.indexOf('.')
  return (
    local !== '' && dot > 0 && dot < domain.length - 1 && !domain.endsWith('.')
  )
}
