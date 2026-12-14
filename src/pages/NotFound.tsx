import { Link } from 'react-router-dom'
import PageShell from '../components/PageShell'
export default function NotFound() {
  return (
    <PageShell pill="404" pre="This look" em="doesn’t fit" meta="Page not found | Brix Try-On" intro="The page you are after does not exist."
      actions={<Link className="pt-btn" to="/">Back to home</Link>} />
  )
}
