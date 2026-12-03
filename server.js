require('dotenv').config();
const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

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

// Pick a Webshare proxy that hasn't been sold in Supabase yet
async function getUnusedWebshareProxy() {
  const response = await axios.get(WEBSHARE_LIST_URL, {
    headers: { Authorization: `Token ${process.env.WEBSHARE_API_KEY}` }
  });
  const proxies = response.data.results || [];

  const { data: existingOrders } = await supabase.from('Orders').select('Proxy');
  const usedStrings = new Set((existingOrders || []).map(o => o.Proxy));

  for (const p of proxies) {
    if (!p.valid) continue;
    const formatted = `${p.proxy_address}:${p.port}:${p.username}:${p.password}`;
    if (!usedStrings.has(formatted)) {
      return formatted;
    }
  }
  throw new Error('No unused proxies left in Webshare');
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
        const realProxy = await getUnusedWebshareProxy();
        await supabase.from('Orders').insert([{
          Email: email,
          Plain: plan,
          Proxy: realProxy
        }]);
      } catch (err) {
        console.error('Order fulfillment error:', err.message);
      }
    }
  }
  res.sendStatus(200);
});

app.get('/api/proxies/:email', async (req, res) => {
  const email = req.params.email.toLowerCase();
  const { data, error } = await supabase
    .from('Orders')
    .select('*')
    .eq('Email', email)
    .order('id', { ascending: false });

  if (error) return res.status(500).json([]);
  res.json((data || []).map(row => ({
    plan: row.Plain,
    proxy: row.Proxy
  })));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy store running on port ${PORT}`));
