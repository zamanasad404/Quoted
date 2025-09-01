
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

const root = createRoot(document.getElementById("root"));
root.render(<App />);

export const vibrate = (pattern=10) => { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch {} };

let deferredPrompt = null;
const banner = document.getElementById('a2hs-banner');
const installBtn = document.getElementById('a2hs-install');
const dismissBtn = document.getElementById('a2hs-dismiss');
const iosTip = document.querySelector('.ios-tip');

const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
if (isIOS) iosTip && (iosTip.hidden = false);

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  banner.hidden = false;
});

installBtn?.addEventListener('click', async () => {
  if (!deferredPrompt) { banner.hidden = true; return; }
  try { await deferredPrompt.prompt(); } finally { deferredPrompt = null; banner.hidden = true; }
});
dismissBtn?.addEventListener('click', () => { banner.hidden = true; });

const toast = document.getElementById('update-toast');
const refreshBtn = document.getElementById('refresh-btn');
const dismissUpdate = document.getElementById('dismiss-update');

function showUpdateToast() { toast.hidden = false; }
refreshBtn?.addEventListener('click', async () => {
  const regs = await navigator.serviceWorker.getRegistrations();
  regs.forEach(r => r.waiting && r.waiting.postMessage('SKIP_WAITING'));
  window.location.reload();
});
dismissUpdate?.addEventListener('click', () => (toast.hidden = true));

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').then((reg) => {
      if (reg.waiting) showUpdateToast();
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdateToast();
        });
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => setTimeout(() => (toast.hidden = true), 300));
    }).catch(console.error);
  });
}

console.assert(typeof window.indexedDB !== 'undefined', 'IndexedDB must exist');
console.assert('share' in (navigator || {} ) || true, 'Web Share API may not exist; links fallback provided');
