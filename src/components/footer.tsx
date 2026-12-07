import Link from 'next/link';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Link href="/" className="brand">
            <span className="brand-mark">S</span>
            <span>SERIES<span className="brand-red">HUB</span></span>
          </Link>
          <p>Discover your next obsession with live movie and television information, trending titles and recommendations.</p>
        </div>
        <div className="footer-links">
          <Link href="/about/">About</Link>
          <Link href="/contact/">Contact</Link>
          <Link href="/privacy/">Privacy</Link>
          <Link href="/terms/">Terms</Link>
          <Link href="/disclaimer/">Disclaimer</Link>
          <a href="https://directyp.org/4/138492b84aae95f0c72c0b9de7e77f02" target="_blank" rel="sponsored nofollow noopener noreferrer">Sponsored Offers</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} SeriesHub. All rights reserved.</span>
        <span>This product uses the TMDB API but is not endorsed or certified by TMDB. <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a></span>
      </div>
    </footer>
  );
}
