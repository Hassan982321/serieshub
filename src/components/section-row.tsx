import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { SeriesCard } from '@/components/series-card';
import type { Series } from '@/types';

export function SectionRow({ title, items, href, ranked = false }: { title: string; items: Series[]; href?: string; ranked?: boolean }) {
 if (!items.length) return null;
 return <section className="content-section">
  <div className="section-heading">
   <div className="section-title-wrap">{href ? <Link href={href} className="section-title-link"><h2>{title}</h2><ChevronRight size={19}/></Link> : <h2>{title}</h2>}</div>
   {href && <Link href={href} className="view-all">Explore all <ChevronRight size={16}/></Link>}
  </div>
  <div className="poster-rail" aria-label={title}>
   {items.map((item,index)=><SeriesCard key={item.id} item={item} rank={ranked ? index+1 : undefined}/>)}
  </div>
 </section>;
}
