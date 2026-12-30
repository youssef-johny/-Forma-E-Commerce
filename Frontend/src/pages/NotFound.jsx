import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
export default function NotFound() {
  return <div className="page-shell inner-page"><div className="empty-panel"><div className="eyebrow">404</div><h1>Page not found</h1>
    <p>The page you requested is unavailable.</p><Link className="button primary" to="/"><ArrowLeft size={18} /> Back to home</Link></div></div>;
}
