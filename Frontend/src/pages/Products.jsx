import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, SlidersHorizontal, Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { RequestState } from '../components/RequestState';
import { useRequest } from '../hooks/useRequest';
import { catalog } from '../services/catalog';

const size = 12;
export default function Products() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const categoryId = params.get('categoryId') || '';
  const sort = params.get('sort') || 'id';
  const page = Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1);
  const [draft, setDraft] = useState(search);
  useEffect(() => setDraft(search), [search]);
  function change(values) {
    const next = new URLSearchParams(params);
    Object.entries(values).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key));
    setParams(next);
  }
  const categories = useRequest(signal => catalog.allCategories(signal), []);
  const products = useRequest(signal => catalog.products({
    search: search || undefined, categoryId: categoryId || undefined, sort, page, pageSize: size, isActive: true
  }, signal), [search, categoryId, sort, page]);
  return <div className="page-shell inner-page">
    <div className="breadcrumb"><Link to="/">Home</Link><span>/</span> Products</div>
    <div className="page-title"><div className="eyebrow"><span className="eyebrow-line" /> THE CATALOG</div><h1>Shop all products</h1><p>Browse the collection and find what fits your needs.</p></div>
    <div className="filter-bar">
      <form className="filter-search" onSubmit={e => { e.preventDefault(); change({ search: draft.trim(), page: '' }); }}>
        <Search size={19} /><input aria-label="Search catalog" placeholder="Search the catalog" value={draft} onChange={e => setDraft(e.target.value)} />
        <button className="small-action">Search</button>
      </form>
      <label className="select-wrap"><SlidersHorizontal size={17} /><span className="sr-only">Category</span>
        <select value={categoryId} onChange={e => change({ categoryId: e.target.value, page: '' })}>
          <option value="">All categories</option>{categories.data?.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="select-wrap"><span className="sr-only">Sort products</span>
        <select value={sort} onChange={e => change({ sort: e.target.value, page: '' })}>
          <option value="id">Default order</option><option value="name">Name A–Z</option><option value="price">Price low to high</option>
        </select>
      </label>
      {(search || categoryId || sort !== 'id') && <button className="text-action" onClick={() => setParams({})}>Clear filters</button>}
    </div>
    <RequestState loading={products.loading} error={products.error} retry={products.retry}
      empty={products.data?.length === 0 && 'No products match these filters.'}>
      <div className="product-grid">{products.data?.map(p => <ProductCard key={p.id} product={p} />)}</div>
    </RequestState>
    {!products.loading && !products.error && <div className="pagination">
      <button className="button secondary" disabled={page <= 1} onClick={() => change({ page: String(page - 1) })}><ChevronLeft size={17} /> Previous</button>
      <span>Page {page}</span>
      <button className="button secondary" disabled={(products.data?.length || 0) < size} onClick={() => change({ page: String(page + 1) })}>Next <ChevronRight size={17} /></button>
    </div>}
  </div>;
}
