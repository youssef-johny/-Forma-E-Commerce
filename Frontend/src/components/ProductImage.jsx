import { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { catalog } from '../services/catalog';
import { imageSource } from '../utils/format';

const imageCache = new Map();
export function ProductImage({ product, className = '', eager = false }) {
  const ref = useRef(null);
  const [src, setSrc] = useState(imageSource(product.image));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let observer;
    setSrc(imageSource(product.image));
    setFailed(false);
    if (product.image) return () => { active = false; };
    const load = () => {
      if (!imageCache.has(product.id)) {
        const request = catalog.product(product.id).then(p => imageSource(p.image)).catch(() => {
          imageCache.delete(product.id);
          return '';
        });
        imageCache.set(product.id, request);
      }
      imageCache.get(product.id).then(image => { if (active) setSrc(image); });
    };
    if (eager || !('IntersectionObserver' in window)) load();
    else {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) { load(); observer.disconnect(); }
      }, { rootMargin: '150px' });
      if (ref.current) observer.observe(ref.current);
    }
    return () => { active = false; observer?.disconnect(); };
  }, [product.id, product.image, eager]);
  return <div ref={ref} className={'product-image ' + className}>
    {src && !failed ? <img src={src} alt={product.name} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
      : <div className="image-fallback"><ImageOff size={26} strokeWidth={1.4} /><span>Image unavailable</span></div>}
  </div>;
}
