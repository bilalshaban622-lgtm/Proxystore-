require('dotenv').config();
const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Simple in-memory storage for testing (resets if server restarts)
const userProxies = {};

// Give frontend the Paystack Public Key safely
app.get('/api/config', (req, res) => {
  res.json({ publicKey: process.env.PAYSTACK_PUBLIC_KEY });
});

// Start a Paystack payment in KES
app.post('/api/pay', async (req, res) => {
  const { email, plan, amountKES } = req.body;
  try {
    const response = await axios.post(
      'https://paystack.co',
      {
        email,
        amount: amountKES * 100, // Paystack uses cents/kobo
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

// Paystack Webhook: Automatically delivers proxy when payment succeeds
app.post('/webhook/paystack', (req, res) => {
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
    .update(JSON.stringify(req.body))
    .digest('hex');

  if (hash === req.headers['x-paystack-signature']) {
    const event = req.body;
    if (event.event === 'charge.success') {
      const email = event.data.customer.email.toLowerCase();
      const plan = event.data.metadata?.plan || 'Standard Proxy';

      if (!userProxies[email]) userProxies[email] = [];
      // Sample proxy assigned automatically after payment
      userProxies[email].push({
        plan,
        proxy: '192.168.10.45:8080:user_' + Math.floor(1000 + Math.random() * 9000) + ':pass9921',
        date: new Date().toLocaleDateString()
      });
    }
  }
  res.sendStatus(200);
});

// Get proxies for a customer's email
app.get('/api/proxies/:email', (req, res) => {
  const email = req.params.email.toLowerCase();
  res.json(userProxies[email] || []);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy store running on port ${PORT}`));
