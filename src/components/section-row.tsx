import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { SeriesCard } from '@/components/series-card';
import type { Series } from '@/types';
export function SectionRow({ title, items, href, ranked = false }: { title: string; items: Series[]; href?: string; ranked?: boolean }) {
 return <section className="content-section"><div className="section-heading"><h2>{title}</h2>{href && <Link href={href} className="view-all">View all <ChevronRight size={16}/></Link>}</div><div className="poster-grid">{items.map((item,index)=><SeriesCard key={item.id} item={item} rank={ranked ? index+1 : undefined}/>)}</div></section>
}
