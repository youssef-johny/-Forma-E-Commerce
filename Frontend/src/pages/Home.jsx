import { Link } from 'react-router-dom';
import { ArrowRight, MoveUpRight } from 'lucide-react';
import { OrbitArt } from '../components/OrbitArt';
import { CategoryLinks, SectionHeading } from '../components/Categories';
import { ProductCard } from '../components/ProductCard';
import { RequestState } from '../components/RequestState';
import { useRequest } from '../hooks/useRequest';
import { catalog } from '../services/catalog';

export default function Home() {
  const categories = useRequest(signal => catalog.categories({ pageSize: 50 }, signal), []);
  const products = useRequest(signal => catalog.products({ pageSize: 8, isActive: true }, signal), []);
  return <div className="page-shell home-page">
    <section className="hero">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-copy">
        <div className="hero-kicker"><span className="kicker-dot" /> THE FORMA COLLECTION</div>
        <h1>Discover your<br />next <em>favorite.</em></h1>
        <p>Explore the collection, find your essentials, and make them yours.</p>
        <Link className="button primary" to="/products">Explore products <ArrowRight size={19} /></Link>
      </div>
      <div className="hero-art"><div className="art-halo" /><OrbitArt />
        <div className="art-caption"><span>FORMA OBJECTS</span><MoveUpRight size={14} /></div>
      </div>
      <div className="hero-index"><span className="index-line" /> 01 / 01</div>
    </section>
    <section className="home-categories">
      <SectionHeading eyebrow="EXPLORE THE STORE" title="Shop by category" to="/categories" action="All categories" />
      <RequestState loading={categories.loading} error={categories.error} retry={categories.retry}>
        <CategoryLinks categories={categories.data || []} />
      </RequestState>
    </section>
    <section className="home-products">
      <SectionHeading eyebrow="THE CATALOG" title="Explore the collection" to="/products" action="View all products" />
      <RequestState loading={products.loading} error={products.error} retry={products.retry} empty={products.data?.length === 0 && 'No active products are available right now.'}>
        <div className="product-grid">{products.data?.map(product => <ProductCard key={product.id} product={product} />)}</div>
      </RequestState>
    </section>
  </div>;
}
