import React from 'react';
// Original 24-unit line glyphs. Decorative icons inherit color; controls retain accessible labels.
export function StudioIcon({name}:{name:string}){const glyphs:Record<string,React.ReactNode>={
 undo:<><path d="M9 5 4 10l5 5M4 10h9a6 6 0 0 1 6 6v2"/></>,redo:<><path d="m15 5 5 5-5 5m5-5h-9a6 6 0 0 0-6 6v2"/></>,
 sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></>,moon:<path d="M20 15A8.5 8.5 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>,
 settings:<><path d="M4 6h16M4 12h16M4 18h16"/><path d="M8 3v6m8 0v6m-6 0v6"/></>,pan:<path d="M8 12V6a1.7 1.7 0 0 1 3.4 0v5-7a1.7 1.7 0 0 1 3.4 0v7-5a1.6 1.6 0 0 1 3.2 0v6-3a1.6 1.6 0 0 1 3.2 0v5c0 4-2.8 7-7 7h-1c-3 0-4.4-1.8-6-4L4 13a1.8 1.8 0 0 1 2.6-2.4Z"/>,
 plus:<path d="M12 5v14M5 12h14"/>,minus:<path d="M5 12h14"/>,expand:<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>,collapse:<path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>,
 download:<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>,upload:<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>,copy:<><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/></>,share:<><path d="M12 15V3m-4 4 4-4 4 4M7 10H4v10h16V10h-3"/></>,close:<path d="m6 6 12 12M18 6 6 18"/>,check:<path d="m5 12 4 4L19 6"/>,error:<><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/></>,warning:<><path d="M12 3 22 20H2Z"/><path d="M12 9v5m0 3h.01"/></>,info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/></>
};return <svg className="studio-icon" data-icon={name} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{glyphs[name]||glyphs.info}</svg>}
