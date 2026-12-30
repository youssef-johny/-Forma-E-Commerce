import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Layers3, Boxes, Shapes, LayoutGrid, CircleDashed } from 'lucide-react';
const icons = [Layers3, Boxes, Shapes, LayoutGrid, CircleDashed];
export function CategoryLinks({ categories }) {
  return <div className="category-strip">
    <Link className="category-pill all-pill" to="/products"><LayoutGrid size={18} /> All products <ArrowUpRight size={15} /></Link>
    {categories.map((cat, index) => {
      const Icon = icons[index % icons.length];
      return <Link className="category-pill" key={cat.id} to={'/products?categoryId=' + cat.id}>
        <Icon size={18} strokeWidth={1.7} /> {cat.name} <ArrowUpRight size={15} />
      </Link>;
    })}
  </div>;
}
export function SectionHeading({ eyebrow, title, action, to }) {
  return <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" />{eyebrow}</div><h2>{title}</h2></div>
    {to && <Link className="text-action" to={to}>{action} <ArrowRight size={17} /></Link>}</div>;
}
