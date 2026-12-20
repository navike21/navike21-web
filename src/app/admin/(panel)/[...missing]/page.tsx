import { notFound } from 'next/navigation'

/** Any unknown admin address shows the admin's own not found page. */
export default function MissingAdminPage() {
  notFound()
}
