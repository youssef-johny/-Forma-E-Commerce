import { Link } from 'react-router-dom';
import { ArrowUpRight, Layers3 } from 'lucide-react';
import { useRequest } from '../hooks/useRequest';
import { catalog } from '../services/catalog';
import { RequestState } from '../components/RequestState';
import { useState } from 'react';

export default function Categories() {
  const [page, setPage] = useState(1);
  const data = useRequest(signal => catalog.categories({ page, pageSize: 24 }, signal), [page]);
  return <div className="page-shell inner-page">
    <div className="breadcrumb"><Link to="/">Home</Link><span>/</span> Categories</div>
    <div className="page-title"><div className="eyebrow"><span className="eyebrow-line" /> COLLECTIONS</div>
      <h1>Shop by category</h1><p>Explore the catalog one category at a time.</p></div>
    <RequestState loading={data.loading} error={data.error} retry={data.retry} empty={data.data?.length === 0 && 'No categories are available.'}>
      <div className="category-grid">{data.data?.map((cat, i) => <Link className="category-card" key={cat.id} to={'/products?categoryId=' + cat.id}>
        <div className="category-card-icon"><Layers3 size={28} strokeWidth={1.5} /></div>
        <span className="card-eyebrow">CATEGORY {String((page - 1) * 24 + i + 1).padStart(2, '0')}</span>
        <h2>{cat.name}</h2>{cat.notes && <p>{cat.notes}</p>}<span className="category-go"><ArrowUpRight size={19} /></span>
      </Link>)}</div>
    </RequestState>
    <div className="pagination"><button className="button secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page}</span><button className="button secondary" disabled={data.loading || (data.data?.length || 0) < 24} onClick={() => setPage(page + 1)}>Next</button></div>
  </div>;
}
