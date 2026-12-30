import { Link } from 'react-router-dom';

export function Brand({ light = false }) {
  return <Link to="/" className={'brand ' + (light ? 'brand-light' : '')} aria-label="Forma home">
    <svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor">
      <path d="M19 2C10 2 3 9 3 18h16z" /><path d="M22 2v16h16C38 9 31 2 22 2z" />
      <path d="M3 21c0 9 7 16 16 16V21z" /><path d="M22 21v16c9 0 16-7 16-16z" />
    </g></svg><span>forma<span className="brand-dot">.</span></span>
  </Link>;
}
