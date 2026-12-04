const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_ID = process.env.PHONE_NUMBER_ID;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'rhidoh123';

app.get('/webhook', (req, res) => {
  if (req.query['hub.verify_token'] === VERIFY_TOKEN) {
    res.send(req.query['hub.challenge']);
  } else res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  try {
    const msg = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (msg) {
      const from = msg.from;
      const text = msg.text?.body?.toLowerCase() || '';
      let reply = 'Hi! Welcome to RHIDOH CLOTHES. Type Hi to start';
      if (text.includes('hi') || text.includes('hello')) reply = 'Hi! Welcome to RHIDOH\n1. Shop Shoes\n2. Shop Bags\n3. Shop Clothes\nReply with number';
      if (text === '1') reply = 'Shoes: Rhidoh Sneakers - N35,000. Want to order? Reply YES';
      if (text === '2') reply = 'Bags: Rhidoh Leather Bag - N28,000. Want to order? Reply YES';
      if (text === '3') reply = 'Clothes: Rhidoh Hoodie - N25,000. Want to order? Reply YES';
      if (text.includes('yes')) reply = 'Great! Send your name + address to complete order.';

      await axios.post(`https://graph.facebook.com/v21.0/${PHONE_ID}/messages`, {
        messaging_product: 'whatsapp',
        to: from,
        text: { body: reply }
      }, { headers: { Authorization: `Bearer ${TOKEN}` } });
    }
    res.sendStatus(200);
  } catch(e){ console.log(e.message); res.sendStatus(200); }
});

app.get('/', (req,res)=>res.send('Bot is running'));
app.listen(process.env.PORT || 3000);
