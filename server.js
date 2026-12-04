<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bilal ProxyStore - Fast Residential & Datacenter Proxies</title>
  <script src="https://tailwindcss.com"></script>
  <script src="https://paystack.co"></script>
</head>
<body class="bg-slate-900 text-white font-sans">

  <!-- Header -->
  <header class="p-6 border-b border-slate-800 flex justify-between items-center max-w-5xl mx-auto">
    <h1 class="text-2xl font-bold text-emerald-400">⚡ Bilal ProxyStore</h1>
    <span class="text-sm text-slate-400">Instant M-Pesa & Card Delivery</span>
  </header>

  <!-- Main Content -->
  <main class="max-w-5xl mx-auto p-6">
    <div class="text-center my-8">
      <h2 class="text-3xl font-extrabold mb-2">High-Speed Private Proxies</h2>
      <p class="text-slate-400">Enter your email below, pick a plan, and get your proxy instantly.</p>
      
      <div class="mt-6 max-w-md mx-auto">
        <input id="userEmail" type="email" placeholder="Enter your email address..." 
          class="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-400">
      </div>
    </div>

    <!-- Instant Delivery Result Box (Hidden until purchase) -->
    <div id="deliveryBox" class="hidden max-w-2xl mx-auto mb-8 p-6 bg-emerald-950/60 border-2 border-emerald-400 rounded-xl">
      <h3 class="text-lg font-bold text-emerald-400 mb-1">✅ Payment Verified! Your Proxy is Ready:</h3>
      <p id="deliveryStatus" class="text-sm text-slate-300 mb-3"></p>
      <div class="flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-700">
        <code id="deliveredProxy" class="text-sm text-emerald-300 break-all"></code>
        <button onclick="copyDeliveredProxy()" class="ml-3 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold rounded text-xs shrink-0">Copy</button>
      </div>
      <p id="deliveredRef" class="text-xs text-slate-400 mt-2"></p>
    </div>

    <!-- Pricing Cards -->
    <div class="grid md:grid-cols-3 gap-6 my-8">
      <!-- Plan 1 -->
      <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 class="text-xl font-bold">Starter Datacenter</h3>
        <p class="text-3xl font-extrabold text-emerald-400 my-3">KES 350 <span class="text-sm text-slate-400">/mo</span></p>
        <ul class="text-sm text-slate-300 space-y-2 mb-6">
          <li>✓ 1 Dedicated IPv4 Proxy</li>
          <li>✓ Unlimited Bandwidth</li>
          <li>✓ HTTP & SOCKS5 Support</li>
        </ul>
        <button onclick="buyProxy('Starter Datacenter', 350)" class="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold rounded-lg">Buy Now</button>
      </div>
       const paystackRes = await fetch(`https://paystack.co{encodeURIComponent(reference)}`, {

      <!-- Plan 2 -->
      <div class="bg-slate-800 p-6 rounded-xl border-2 border-emerald-400">
        <span class="text-xs bg-emerald-400 text-slate-900 font-bold px-2 py-1 rounded">POPULAR</span>
        <h3 class="text-xl font-bold mt-2">Residential Proxy</h3>
        <p class="text-3xl font-extrabold text-emerald-400 my-3">KES 800 <span class="text-sm text-slate-400">/mo</span></p>
        <ul class="text-sm text-slate-300 space-y-2 mb-6">
          <li>✓ Clean Residential IP</li>
          <li>✓ High Trust Score (No Captchas)</li>
          <li>✓ Instant Automated Delivery</li>
        </ul>
        <button onclick="buyProxy('Residential Proxy', 800)" class="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold rounded-lg">Buy Now</button>
   const webshareRes = await fetch('https://webshare.io', {
   </div>

      <!-- Plan 3 -->
      <div class="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 class="text-xl font-bold">4G Mobile Proxy</h3>
        <p class="text-3xl font-extrabold text-emerald-400 my-3">KES 1,500 <span class="text-sm text-slate-400">/mo</span></p>
        <ul class="text-sm text-slate-300 space-y-2 mb-6">
          <li>✓ Real Mobile Carrier IP</li>
          <li>✓ Best for Social Media & Automation</li>
          <li>✓ 24/7 Uptime</li>
        </ul>
        <button onclick="buyProxy('4G Mobile Proxy', 1500)" class="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold rounded-lg">Buy Now</button>
      </div>
    </div>

    <!-- Secure Order Lookup Section -->
    <div class="bg-slate-800 p-6 rounded-xl border border-slate-700 mt-10">
      <h3 class="text-xl font-bold mb-2">📦 Retrieve My Purchased Proxy</h3>
      <p class="text-slate-400 text-sm mb-4">Enter your email address above and your Paystack payment reference to view your proxy.</p>
      
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <input id="lookupRef" type="text" placeholder="Paystack Reference (e.g. T123456789)" 
          class="flex-1 p-3 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-400">
        <button onclick="lookupOrder()" class="px-6 py-3 bg-slate-700 hover:bg-slate-600 font-bold rounded-lg text-sm">Find Order</button>
      </div>
      <div id="proxyList" class="text-slate-400 text-sm"></div>
    </div>
  </main>

  <script>
    async function buyProxy(plan, amountKES) {
      const email = document.getElementById('userEmail').value.trim();
      if (!email || !email.includes('@')) {
        alert('Please enter your email address first!');
        return;
      }

      try {
        const configRes = await fetch('/api/config');
        const { publicKey } = await configRes.json();

        if (!publicKey) {
          alert('Store payment key is not configured yet.');
          return;
        }

        const handler = PaystackPop.setup({
          key: publicKey,
          email: email,
          amount: amountKES * 100,
          currency: 'KES',
          metadata: { plan },
          callback: function(response) {
            verifyAndDeliver(response.reference, email, plan);
          }
        });
        handler.openIframe();
      } catch (err) {
        alert('Unable to start checkout. Please try again.');
      }
    }

    async function verifyAndDeliver(reference, email, plan) {
      const box = document.getElementById('deliveryBox');
      const status = document.getElementById('deliveryStatus');
      const proxyEl = document.getElementById('deliveredProxy');
      const refEl = document.getElementById('deliveredRef');

      box.classList.remove('hidden');
      status.textContent = 'Verifying payment and generating your proxy...';
      proxyEl.textContent = 'Please wait...';
      refEl.textContent = 'Reference: ' + reference;

      try {
        const res = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reference, email, plan })
        });
        const data = await res.json();

        if (data.success) {
          status.textContent = `Plan: ${data.plan} (Save your reference below to look up this proxy later)`;
          proxyEl.textContent = data.proxy;
          document.getElementById('lookupRef').value = reference;
        } else {
          status.textContent = 'Verification pending: ' + (data.message || 'Please check below with your reference.');
          proxyEl.textContent = 'Not ready yet';
        }
      } catch (err) {
        status.textContent = 'Network error verifying payment. Use your reference below to retrieve your order.';
      }
    }

    function copyDeliveredProxy() {
      const text = document.getElementById('deliveredProxy').textContent;
      navigator.clipboard.writeText(text);
      alert('Proxy copied to clipboard!');
    }

    async function lookupOrder() {
      const email = document.getElementById('userEmail').value.trim();
      const reference = document.getElementById('lookupRef').value.trim();
      const container = document.getElementById('proxyList');

      if (!email || !reference) {
        alert('Please enter both your email address above and your payment reference.');
        return;
      }

      container.innerHTML = '<p>Searching for your order...</p>';

      try {
        const res = await fetch('/api/my-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, reference })
        });
        const data = await res.json();

        if (!data.success || !data.order) {
          container.innerHTML = '<p class="text-amber-400">No matching order found. Check your email and reference and try again.</p>';
          return;
        }

        const o = data.order;
        container.innerHTML = `
          <div class="p-4 bg-slate-900 rounded-lg flex justify-between items-center border border-slate-700">
            <div>
              <p class="font-bold text-emerald-400">${o.Plain} <span class="text-xs text-slate-400">(${o.status})</span></p>
              <code class="text-xs text-slate-300 break-all">${o.Proxy}</code>
            </div>
            <button onclick="navigator.clipboard.writeText('${o.Proxy}'); alert('Copied!')" 
              class="ml-3 px-3 py-1.5 bg-emerald-500 text-slate-900 font-bold rounded text-xs shrink-0">Copy</button>
          </div>
        `;
      } catch (err) {
        container.innerHTML = '<p class="text-red-400">Error looking up order. Please try again.</p>';
      }
    }
  </script>
</body>
</html>
