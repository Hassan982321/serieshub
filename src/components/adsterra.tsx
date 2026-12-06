import { advertisements } from '@/lib/content/data';
export function Adsterra({ placement }: { placement: string }) { const config=advertisements.placements[placement]; if(!advertisements.enabled || !config?.enabled || !config.code?.trim()) return null; return <div className="ad-slot" aria-label="Advertisement"><div dangerouslySetInnerHTML={{__html:config.code}} /></div>; }
export function AdsterraSocialBar(){const ad=advertisements.socialBar;if(!advertisements.enabled||!ad.enabled||!ad.code?.trim())return null;return <div dangerouslySetInnerHTML={{__html:ad.code}}/>;}

export function AdsterraBanner(){return <Adsterra placement="homepage"/>;}
export function AdsterraNative(){return <Adsterra placement="betweenCards"/>;}
