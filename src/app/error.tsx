'use client';
export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){return <main className="page-shell"><div className="empty-state"><h1>Something went wrong</h1><p>We could not load this page. Please try again.</p><button className="primary-btn" onClick={()=>reset()}>Try again</button></div></main>}
