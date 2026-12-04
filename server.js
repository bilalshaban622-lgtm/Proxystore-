const express = require('express');
const crypto = require('crypto');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();

// 1. Connect to Supabase securely using Render Environment Variables
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// 2. Paystack Webhook (Must read raw body to verify Paystack signature)
app.post('/webhook/paystack', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const hash = crypto
      .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
      .update(req.body)
      .digest('hex');

    if (hash !== req.headers['x-paystack-signature']) {
      return res.status(401).send('Invalid Paystack signature');
    }

    const event = JSON.parse(req.body.toString());

    if (event.event === 'charge.success') {
      const reference = event.data.reference;
      const email = event.data.customer.email;
      const plan = event.data.metadata?.plan || 'Standard Proxy';

      await fulfillOrder(reference, email, plan);
    }

    res.sendStatus(200);
  } catch (err) {
    console.error('Webhook error:', err);
    res.sendStatus(500);
  }
});

// Parse JSON for all other routes
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// 3. Helper function to verify & deliver proxy without duplicates
async function fulfillOrder(reference, email, plan) {
  // Check if order already exists in Supabase
  const { data: existingOrder } = await supabase
    .from('Orders')
    .select('*')
    .eq('reference', reference)
    .maybeSingle();

  // If already fulfilled, return the saved proxy so we never deliver twice
  if (existingOrder && existingOrder.status === 'delivered' && existingOrder.Proxy) {
    return existingOrder;
  }

  // Verify transaction directly with Paystack API
  const paystackRes = await fetch(`https://paystack.co{encodeURIComponent(reference)}`, {
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
    }
  });
  const paystackData = await paystackRes.json();

  if (!paystackData.status || paystackData.data.status !== 'success') {
    throw new Error('Payment not verified by Paystack');
  }

  // Fetch a proxy from Webshare API
  const webshareRes = await fetch('https://webshare.io', {
    headers: {
      Authorization: `Token ${process.env.WEBSHARE_API_KEY}`
    }
  });
  const webshareData = await webshareRes.json();

  let proxyDetails = 'Pending manual assignment - contact support';
  if (webshareData.results && webshareData.results.length > 0) {
    const p = webshareData.results[0];
    proxyDetails = `${p.proxy_address}:${p.port}:${p.username}:${p.password}`;
  }

  // Save or update the order in Supabase 'Orders' table
  if (existingOrder) {
    const { data: updated } = await supabase
      .from('Orders')
      .update({
        Proxy: proxyDetails,
        status: 'delivered'
      })
      .eq('reference', reference)
      .select()
      .single();
    return updated;
  } else {
    const { data: inserted } = await supabase
      .from('Orders')
      .insert([{
        Email: email,
        Plain: plan,
        Proxy: proxyDetails,
        reference: reference,
        status: 'delivered'
      }])
      .select()
      .single();
    return inserted;
  }
}

// 4. Endpoint called by index.html right after customer pays
app.post('/api/verify-payment', async (req, res) => {
  try {
    const { reference, email, plan } = req.body;
    if (!reference) {
      return res.status(400).json({ success: false, message: 'Missing payment reference' });
    }

    const order = await fulfillOrder(reference, email, plan);
    res.json({
      success: true,
      proxy: order.Proxy,
      plan: order.Plain
    });
  } catch (err) {
    console.error('Verification error:', err);
    res.status(400).json({ success: false, message: err.message });
  }
});

// 5. Endpoint for customers to look up their past orders by email & reference
app.post('/api/my-order', async (req, res) => {
  try {
    const { email, reference } = req.body;
    if (!email || !reference) {
      return res.status(400).json({ success: false, message: 'Email and payment reference required' });
    }

    const { data: order, error } = await supabase
      .from('Orders')
      .select('Email, Plain, Proxy, status, created_at')
      .eq('Email', email.trim())
      .eq('reference', reference.trim())
      .maybeSingle();

    if (error || !order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Bilal ProxyStore running on port ${PORT}`));
