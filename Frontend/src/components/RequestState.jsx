import { AlertCircle, LoaderCircle, PackageOpen } from 'lucide-react';

export function RequestState({ loading, error, retry, empty, children }) {
  if (loading) return <div className="state" role="status"><LoaderCircle className="spin" size={22} /> Loading…</div>;
  if (error) return <div className="state state-error" role="alert"><AlertCircle size={22} />
    <div><strong>Unable to load the store</strong><p>{error}</p></div>
    {retry && <button className="button secondary" onClick={retry}>Try again</button>}</div>;
  if (empty) return <div className="state"><PackageOpen size={24} /><div><strong>Nothing here yet</strong>
    <p>{empty === true ? 'Try changing your filters or check back later.' : empty}</p></div></div>;
  return children;
}
