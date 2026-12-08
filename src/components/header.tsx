'use client';
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";

export function Header() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [browseType, setBrowseType] = useState("tv");
  const pathname = usePathname();
  const close = () => setOpen(false);

  useEffect(() => {
    const readType = () => {
      const value = new URLSearchParams(window.location.search).get("type");
      setBrowseType(value === "movie" ? "movie" : "tv");
    };
    readType();
    window.addEventListener("popstate", readType);
    return () => window.removeEventListener("popstate", readType);
  }, [pathname]);

  const onBrowse = (type: string) => {
    setBrowseType(type);
    close();
  };
  const isTop10 = pathname.startsWith("/top-10");
  const isBrowse = pathname.startsWith("/browse");

  return <header className="site-header"><div className="nav-inner">
    <Link href="/" className="brand" onClick={close}><span className="brand-mark">S</span><span>SERIES<span className="brand-red">HUB</span></span></Link>
    <nav className={open ? "main-nav nav-open" : "main-nav"}>
      <Link href="/" onClick={close} className={pathname === "/" ? "nav-active" : ""}>Home</Link>
      <Link href="/browse/?type=tv" onClick={() => onBrowse("tv")} className={isBrowse && browseType === "tv" ? "nav-active" : ""}>TV Shows</Link>
      <Link href="/browse/?type=movie" onClick={() => onBrowse("movie")} className={isBrowse && browseType === "movie" ? "nav-active" : ""}>Movies</Link>
      <Link href="/top-10/this-week/" onClick={close} className={isTop10 ? "nav-active" : ""}>Top 10</Link>
      <Link href="/about/" onClick={close} className={pathname.startsWith("/about") ? "nav-active" : ""}>About</Link>
    </nav>
    <form className="nav-search" action="/search/"><Search size={17}/><input name="q" value={query} onClick={() => { if (!sessionStorage.getItem("serieshub-smartlink-opened")) { sessionStorage.setItem("serieshub-smartlink-opened", "1"); window.location.assign("https://directyp.org/4/138492b84aae95f0c72c0b9de7e77f02"); } }} onChange={e => setQuery(e.target.value)} placeholder="Search titles…" aria-label="Search titles"/><button type="submit">Search</button></form>
    <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X/> : <Menu/>}</button>
  </div></header>;
}
