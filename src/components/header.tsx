'use client';
import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, Search, X, ChevronDown } from 'lucide-react';
import { publishedSeries, genres, platforms } from '@/lib/content/data';

export function Header(){
 const [open,setOpen]=useState(false);
 const pathname=usePathname();
 const closeMenus=()=>{setOpen(false); document.querySelectorAll('.nav-dropdown[open]').forEach(node=>node.removeAttribute('open'));};
 const isActive=(href:string)=>href==='/'?pathname==='/':pathname===href||pathname.startsWith(href);
 const [query,setQuery]=useState('');
 return <header className="site-header">
  <div className="nav-inner">
   <Link href="/" className="brand"><span className="brand-mark">S</span><span>SERIES<span className="brand-red">HUB</span></span></Link>
   <nav className={open?'main-nav nav-open':'main-nav'}>
    <Link href="/" onClick={closeMenus} aria-current={isActive("/")?"page":undefined} className={isActive("/")?"nav-active":""}>Home</Link>
    <Link href="/top-10/this-week/" onClick={closeMenus} aria-current={isActive("/top-10/")?"page":undefined} className={isActive("/top-10/")?"nav-active":""}>Top 10</Link>
    <details className="nav-dropdown"><summary>Genres <ChevronDown size={13}/></summary><div className="nav-menu">{genres.map(g=><Link key={g.id} href={'/genre/'+g.id+'/'} onClick={closeMenus} aria-current={isActive('/genre/'+g.id+'/')?'page':undefined}>{g.name}</Link>)}</div></details>
    <details className="nav-dropdown"><summary>Platforms <ChevronDown size={13}/></summary><div className="nav-menu">{platforms.map(p=><Link key={p.id} href={'/platform/'+p.id+'/'} onClick={closeMenus} aria-current={isActive('/platform/'+p.id+'/')?'page':undefined}>{p.name}</Link>)}</div></details>
    <Link href="/about/" onClick={closeMenus} aria-current={isActive("/about/")?"page":undefined} className={isActive("/about/")?"nav-active":""}>About</Link>
   </nav>
   <form className="nav-search" action="/search/"><Search size={17}/><input name="q" list="series-suggestions" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search series..." aria-label="Search series"/><datalist id="series-suggestions">{publishedSeries.map(item=><option key={item.id} value={item.title}/>)}</datalist><button type="submit" aria-label="Submit search">Search</button></form>
   <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle navigation">{open?<X/>:<Menu/>}</button>
  </div>
  <style jsx>{`
   .nav-dropdown{position:relative;color:#ddd;font-size:14px}
   .nav-dropdown summary{list-style:none;display:flex;align-items:center;gap:5px;cursor:pointer}
   .nav-dropdown summary::-webkit-details-marker{display:none}
   .main-nav>a.nav-active{color:#ff6269;position:relative}
   .main-nav>a.nav-active:after{content:'';position:absolute;left:0;right:0;bottom:-7px;height:2px;background:#e50914;border-radius:2px}
   .nav-dropdown[open]>summary{color:#ff6269}
   .nav-menu a[aria-current=page]{background:#35191c;color:#ff7278}
   .nav-menu{position:absolute;top:28px;left:-12px;z-index:50;min-width:190px;max-height:360px;overflow:auto;background:#171717;border:1px solid #333;border-radius:7px;padding:7px;display:grid;box-shadow:0 12px 30px #0009}
   .nav-menu a{padding:9px 10px;border-radius:4px}
   .nav-menu a:hover,.nav-menu a[aria-current=page]{background:#292929;color:#fff}.nav-menu a[aria-current=page]{color:#ff646b}
   @media(max-width:680px){.nav-dropdown{padding:3px 0}.nav-menu{position:static;margin-top:8px;max-height:190px}}
  `}</style>
 </header>;
}
