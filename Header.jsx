
import React, { useEffect } from "react";

export default function Header({ proUnlocked, onPurchaseSuccess }){
  useEffect(() => {
    const el = document.getElementById('paypal-container');
    if (!el || proUnlocked) return;
    import('/payments/paypal.js').then(({ renderPayPal }) => {
      renderPayPal('paypal-container', {
        clientId: 'PAYPAL_CLIENT_ID',
        amount: '4.99',
        currency: 'GBP',
        env: 'sandbox',
        onApprove: onPurchaseSuccess
      });
    });
  }, [proUnlocked, onPurchaseSuccess]);

  return (
    <header className="header" role="banner">
      <div className="brand" aria-label="App brand">
        <div className="brand-logo" aria-hidden="true"></div>
        <span className="brand-name">Quoted</span>
        <span className="badge" title="Installable PWA">PWA</span>
      </div>
      <nav className="actions" aria-label="Top actions">
        <a href="/offline.html" className="kbd" title="Offline page">Offline</a>
        <span className="kbd" title="Theme">Theme</span>
        <span className="kbd" title="Status">{proUnlocked ? 'Pro' : 'Free'}</span>
      </nav>
    </header>
  );
}
