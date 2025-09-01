
export async function renderPayPal(containerId, {
  clientId = 'PAYPAL_CLIENT_ID',
  amount = '4.99',
  currency = 'GBP',
  env = 'sandbox',
  onApprove = () => {}
} = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const present = document.querySelector('script[data-pp-sdk]');
  if (!present) {
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=${currency}&intent=capture${env==='sandbox'?'&debug=true':''}`;
      s.async = true; s.dataset.ppSdk = '1';
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  if (!window.paypal) return;

  window.paypal.Buttons({
    style: { color: 'gold', shape: 'pill', label: 'pay' },
    createOrder: (data, actions) => actions.order.create({
      purchase_units: [{ amount: { value: amount, currency_code: currency }, description: 'Quoted — Pro Unlock' }]
    }),
    onApprove: async (data, actions) => {
      try {
        const details = await actions.order.capture();
        onApprove(details);
        alert('Thanks! Pro unlocked.');
      } catch (e) {
        console.error(e);
        alert('Payment captured, but storing your license failed. Contact support if Pro is not unlocked.');
      }
    },
    onError: (err) => { console.error('PayPal error', err); alert('PayPal error. Please try again.'); }
  }).render(`#${containerId}`);
}
