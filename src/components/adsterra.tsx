'use client';

import { useEffect, useRef } from 'react';
import { advertisements } from '@/lib/content/data';

function PublisherMarkup({ code, label }: { code: string; label: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = host.current;
    if (!container) return;

    // Adsterra publisher snippets are trusted third-party code supplied by
    // the site owner. Recreate script elements so browser execution works;
    // assigning a script string through innerHTML alone does not execute it.
    const template = document.createElement('template');
    template.innerHTML = code;
    const nodes = Array.from(template.content.childNodes);

    for (const node of nodes) {
      if (node instanceof HTMLScriptElement) {
        const script = document.createElement('script');
        for (const attribute of Array.from(node.attributes)) {
          script.setAttribute(attribute.name, attribute.value);
        }
        script.textContent = node.textContent;
        container.appendChild(script);
      } else {
        container.appendChild(node.cloneNode(true));
      }
    }

    return () => {
      container.replaceChildren();
    };
  }, [code]);

  return <div ref={host} aria-label={label} />;
}

export function Adsterra({ placement }: { placement: string }) {
  const config = advertisements.placements[placement];
  if (!advertisements.enabled || !config?.enabled || !config.code?.trim()) return null;
  return (
    <div className={`ad-slot ad-slot-${placement}`} aria-label="Advertisement">
      <PublisherMarkup code={config.code} label="Advertisement" />
    </div>
  );
}

export function AdsterraSocialBar() {
  const ad = advertisements.socialBar;
  if (!advertisements.enabled || !ad.enabled || !ad.code?.trim()) return null;
  return <PublisherMarkup code={ad.code} label="Adsterra Social Bar" />;
}

export function AdsterraBanner() {
  return <Adsterra placement="homepage" />;
}

export function AdsterraSidebar() {
  return <Adsterra placement="sidebar" />;
}

export function AdsterraNative() {
  return <Adsterra placement="betweenCards" />;
}
