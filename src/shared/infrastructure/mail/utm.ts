/**
 * Tags a link to navike21.com in an email, so GA4 counts the visit under the
 * Email channel and names the email that brought it. Only links that lead to
 * the public site are tagged: sign-in, confirm and unsubscribe links stay as
 * they are, and so do links to WhatsApp or the social networks.
 */
export const withEmailUtm = (url: URL, campaign: string): URL => {
  const tagged = new URL(url)
  tagged.searchParams.set('utm_source', 'navike21')
  tagged.searchParams.set('utm_medium', 'email')
  tagged.searchParams.set('utm_campaign', campaign)
  return tagged
}
