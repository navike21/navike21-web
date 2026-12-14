import { Fira_Code, Inter, Poppins } from 'next/font/google'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '600'],
  display: 'swap',
  variable: '--font-poppins',
})

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const firaCode = Fira_Code({
  subsets: ['latin'],
  weight: ['500'],
  display: 'swap',
  variable: '--font-fira-code',
})

export const fontVariables = [
  poppins.variable,
  inter.variable,
  firaCode.variable,
].join(' ')
