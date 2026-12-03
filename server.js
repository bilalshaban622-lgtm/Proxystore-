require('dotenv').config();
const express = require('express');
const axios = require('axios');
const crypto = require('crypto');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const userProxies = {};
const assignedProxyIds = new Set();

const PAYSTACK_INIT_URL = 'https://' + 'api.paystack.co/transaction/initialize';
const WEBSHARE_LIST_URL = 'https://' + 'proxy.webshare.io/api/v2/proxy/list/?mode=direct&page=1&page_size=100';

app.get('/api/config', (req, res) => {
  res.json({ publicKey: process.env.PAYSTACK_PUBLIC_KEY });
});

app.post('/api/pay', async (req, res) => {
  const { email, plan, amountKES } = req.body;
  try {
    const response = await axios.post(
      PAYSTACK_INIT_URL,
      {
        email,
        amount: amountKES * 100,
        currency: 'KES',
        metadata: { email, plan }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.response?.data || error.message });
  }
});

async function getRealWebshareProxy() {
  const response = await axios.get(WEBSHARE_LIST_URL, {
    headers: { Authorization: `Token ${process.env.WEBSHARE_API_KEY}` }
  });
  const proxies = response.data.results || [];
  const available = proxies.find(p => p.valid && !assignedProxyIds.has(p.id)) || proxies[0];
  if (!available) throw new Error('No proxies available in Webshare');

  assignedProxyIds.add(available.id);
  return `${available.proxy_address}:${available.port}:${available.username}:${available.password}`;
}

app.post('/webhook/paystack', async (req, res) => {
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
    .update(JSON.stringify(req.body))
    .digest('hex');

  if (hash === req.headers['x-paystack-signature']) {
    const event = req.body;
    if (event.event === 'charge.success') {
      const email = event.data.customer.email.toLowerCase();
      const plan = event.data.metadata?.plan || 'Standard Proxy';

      try {
        const realProxy = await getRealWebshareProxy();
        if (!userProxies[email]) userProxies[email] = [];
        userProxies[email].push({
          plan,
          proxy: realProxy,
          date: new Date().toLocaleDateString()
        });
      } catch (err) {
        console.error('Webshare fetch failed:', err.message);
      }
    }
  }
  res.sendStatus(200);
});

app.get('/api/proxies/:email', (req, res) => {
  const email = req.params.email.toLowerCase();
  res.json(userProxies[email] || []);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy store running on port ${PORT}`));
