'use client';
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
export function Header() {
 const [open,setOpen]=useState(false); const [query,setQuery]=useState(""); const pathname=usePathname(); const close=()=>setOpen(false);
 const active=(path:string)=>pathname===path||pathname.startsWith(path);
 return <header className="site-header"><div className="nav-inner">
  <Link href="/" className="brand" onClick={close}><span className="brand-mark">S</span><span>SERIES<span className="brand-red">HUB</span></span></Link>
  <nav className={open?"main-nav nav-open":"main-nav"}>
   <Link href="/" onClick={close} className={pathname==="/"?"nav-active":""}>Home</Link>
   <Link href="/browse/?type=tv" onClick={close} className={active("/browse")?"nav-active":""}>TV Shows</Link>
   <Link href="/browse/?type=movie" onClick={close}>Movies</Link>
   <Link href="/top-10/this-week/" onClick={close}>Top 10</Link>
   <Link href="/about/" onClick={close}>About</Link>
  </nav>
  <form className="nav-search" action="/search/"><Search size={17}/><input name="q" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search titles…" aria-label="Search titles"/><button type="submit">Search</button></form>
  <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle navigation">{open?<X/>:<Menu/>}</button>
 </div></header>;
}
