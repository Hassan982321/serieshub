'use client';

import { useState } from 'react';
import { Play, X } from 'lucide-react';

function youtubeId(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) return parsed.pathname.slice(1);
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname === '/watch') return parsed.searchParams.get('v');
      const parts = parsed.pathname.split('/');
      if (['embed', 'shorts', 'live'].includes(parts[1])) return parts[2] || null;
    }
  } catch {}
  return null;
}

export function TrailerPlayer({ url, title }: { url: string; title: string }) {
  const [open, setOpen] = useState(false);
  const id = youtubeId(url);
  if (!id) {
    return <a className="primary-btn" href={url} target="_blank" rel="noopener noreferrer"><Play size={16} fill="currentColor"/> Watch trailer</a>;
  }

  return <>
    <button className="primary-btn" type="button" onClick={() => setOpen(true)}><Play size={16} fill="currentColor"/> Play trailer</button>
    {open && <div role="dialog" aria-modal="true" aria-label={title + ' trailer'} onClick={() => setOpen(false)} style={{position:'fixed',inset:0,zIndex:100,background:'rgba(0,0,0,.9)',display:'grid',placeItems:'center',padding:20}}>
      <div onClick={e => e.stopPropagation()} style={{width:'min(100%,1000px)',position:'relative'}}>
        <button type="button" aria-label="Close trailer" onClick={() => setOpen(false)} style={{position:'absolute',right:0,top:-45,background:'#222',color:'#fff',border:0,borderRadius:6,padding:10,cursor:'pointer'}}><X size={22}/></button>
        <div style={{position:'relative',aspectRatio:'16/9',background:'#000'}}>
          <iframe title={title + ' official trailer'} src={'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen style={{position:'absolute',inset:0,width:'100%',height:'100%',border:0}}/>
        </div>
      </div>
    </div>}
  </>;
}
