'use client';

import { useEffect, useRef } from 'react';
import { advertisements } from '@/lib/content/data';

// Adsterra's legacy snippets share the global `atOptions` variable.
// Serialize their execution so a 160x600 sidebar cannot overwrite the
// 468x60 banner settings while another ad script is still loading.
let publisherQueue: Promise<void> = Promise.resolve();

function PublisherMarkup({ code, label }: { code: string; label: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let cancelled = false;

    const task = async () => {
      const template = document.createElement('template');
      template.innerHTML = code;
      const nodes = Array.from(template.content.childNodes);

      for (const node of nodes) {
        if (cancelled) return;
        if (node instanceof HTMLScriptElement) {
          const script = document.createElement('script');
          for (const attribute of Array.from(node.attributes)) {
            script.setAttribute(attribute.name, attribute.value);
          }
          script.textContent = node.textContent;

          if (script.src) {
            await new Promise<void>(resolve => {
              script.onload = () => resolve();
              script.onerror = () => resolve();
              container.appendChild(script);
            });
          } else {
            container.appendChild(script);
          }
        } else {
          container.appendChild(node.cloneNode(true));
        }
      }
    };

    publisherQueue = publisherQueue.then(task, task);
    return () => {
      cancelled = true;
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
