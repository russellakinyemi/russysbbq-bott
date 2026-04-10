const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

// ── CONFIG ──────────────────────────────────────────────
const CONFIG = {
  OWNER: '2348168958638',
  SHEETS_URL: 'https://script.google.com/macros/s/AKfycbxsGsiOcYQJCj2krJDXJ7ISIq2khCcL19w-ZZOj5-44gACj0SpOxCBduJVQfK48nPGm/exec',
  SITE_URL: 'https://russysbbq.netlify.app',
  MENU: [
    { id: '1', name: 'Grilled Chicken', emoji: '🍗', price: 3500 },
    { id: '2', name: 'BBQ Ribs',        emoji: '🍖', price: 4500 },
    { id: '3', name: 'Mixed Platter',   emoji: '🥩', price: 6000 },
    { id: '4', name: 'Turkey',          emoji: '🦃', price: 5000 },
  ],
  SLOTS: [
    { id: '1', label: '12pm – 2pm' },
    { id: '2', label: '2pm – 4pm'  },
    { id: '3', label: '5pm – 7pm'  },
    { id: '4', label: '7pm – 9pm'  },
  ],
  QTY: [
    { id: '1', label: '1 portion'  },
    { id: '2', label: '2 portions' },
    { id: '3', label: '3 portions' },
    { id: '4', label: '4+ portions'},
  ]
};

// ── SESSIONS ─────────────────────────────────────────────
const sessions = {};
const orders   = {};

function getSession(id) {
  if (!sessions[id]) sessions[id] = { step: 'start', order: {} };
  return sessions[id];
}
function resetSession(id) {
  sessions[id] = { step: 'start', order: {} };
}
function orderId() {
  return 'RBQ-' + Math.floor(1000 + Math.random() * 9000);
}
function nowNG() {
  return new Date().toLocaleString('en-NG', { timeZone: 'Africa/Lagos' });
}

// ── GOOGLE SHEETS ─────────────────────────────────────────
async function saveOrder(data) {
  try {
    await axios.post(CONFIG.SHEETS_URL, data, {
      headers: { 'Content-Type': 'application/json' }
    });
    console.log('✅ Saved to Sheets:', data.orderId);
  } catch(e) { console.error('❌ Sheets:', e.message); }
}

// ── MESSAGES ──────────────────────────────────────────────
const MSG = {
  welcome: () =>
`👋 Welcome to *Russy's BBQ!* 🔥
_Smoke & Grill · Est. 2023 · Jos, Plateau State_

Fresh grilled BBQ made at home,
delivered hot to your door.

*What would you like to order?*

🍗 *1.* Grilled Chicken — ₦3,500
🍖 *2.* BBQ Ribs — ₦4,500
🥩 *3.* Mixed Platter — ₦6,000
🦃 *4.* Turkey — ₦5,000

_Reply with a number 1–4_`,

  askQty: (item) =>
`${item.emoji} *${item.name}* selected!

*How many portions?*

*1.* 1 portion
*2.* 2 portions
*3.* 3 portions
*4.* 4+ portions

_Reply with a number 1–4_`,

  askAddress: () =>
`✅ Got it!

📍 *What is your delivery address in Jos?*

_Type your street, area and a nearby landmark_`,

  askTime: () =>
`📍 Address saved!

⏰ *Pick your delivery time:*

*1.* 12pm – 2pm
*2.* 2pm – 4pm
*3.* 5pm – 7pm
*4.* 7pm – 9pm

_Reply with a number 1–4_`,

  askNotes: () =>
`⏰ Time saved!

📝 *Any special requests?*
_E.g. extra spice, no pepper, boneless_

Or reply *NONE* to skip`,

  summary: (o) =>
`🧾 *ORDER SUMMARY*
━━━━━━━━━━━━━━━━━━━

${o.item.emoji} *Item:* ${o.item.name}
🔢 *Quantity:* ${o.qty}
📍 *Address:* ${o.address}
⏰ *Delivery:* ${o.slot}
💰 *Total:* ₦${o.item.price.toLocaleString()}
📝 *Notes:* ${o.notes || 'None'}

━━━━━━━━━━━━━━━━━━━
Reply *YES* to confirm ✅
Reply *NO* to cancel ❌`,

  receipt: (o) =>
`✅ *ORDER CONFIRMED!*

━━━━━━━━━━━━━━━━━━━
🧾 *RUSSY'S BBQ RECEIPT*
━━━━━━━━━━━━━━━━━━━

🆔 Order: *${o.id}*
📅 ${o.time}

👤 ${o.name}
📞 ${o.phone}
📍 ${o.address}

${o.item.emoji} ${o.item.name} × ${o.qty}
⏰ Delivery: ${o.slot}
💰 Amount: ₦${o.item.price.toLocaleString()}
📝 Notes: ${o.notes || 'None'}

━━━━━━━━━━━━━━━━━━━
*Payment: Cash on Delivery* 💵

🔥 *Russy's BBQ · Smoke & Grill*
_Est. 2023 · Jos, Plateau State_
📞 08168958638
━━━━━━━━━━━━━━━━━━━

We're firing up the grill! 🔥
Delivery by *${o.slot}* 🛵

Thank you for choosing Russy's BBQ! 🙏`,

  ownerAlert: (o) =>
`🔥 *NEW ORDER — RUSSY'S BBQ*

🆔 *Order ID:* ${o.id}
👤 *Customer:* ${o.name}
📞 *Phone:* ${o.phone}
📍 *Address:* ${o.address}
${o.item.emoji} *Item:* ${o.item.name}
🔢 *Qty:* ${o.qty}
⏰ *Time:* ${o.slot}
💰 *Amount:* ₦${o.item.price.toLocaleString()}
📝 *Notes:* ${o.notes || 'None'}
🕐 *At:* ${o.time}

_When delivering, send:_
*DELIVERED ${o.id}*`,

  delivered: (id) =>
`🎉 *Your order has been delivered!*

Order *${id}* — delivered! ✅

Enjoy your Russy's BBQ! 🔥

_Send *Hi* anytime to order again_ 😊`,

  reviewAsk: () =>
`😊 *How was your Russy's BBQ?*

Rate your experience:

*1* – Poor
*2* – Okay
*3* – Good
*4* – Great
*5* – Amazing! ⭐`,

  reviewThanks: (r) =>
`${'⭐'.repeat(r)} Thank you for rating us *${r}/5!*

We appreciate your feedback! 🙏
Send *Hi* to order again 🔥

_Russy's BBQ · Smoke & Grill_`,

  cancelled: () =>
`❌ Order cancelled.

Send *Hi* anytime to start a new order 😊
_Russy's BBQ · Smoke & Grill_ 🔥`,

  unknown: () =>
`Send *Hi* to order from Russy's BBQ 🔥
Or call: *08168958638*`
};

// ── SCHEDULE DELIVERY UPDATE ──────────────────────────────
function scheduleUpdates(client, phoneJid, order) {
  // 30 mins: on the way
  setTimeout(async () => {
    try {
      await client.sendMessage(phoneJid,
`🛵 *Your order is on its way!*

Order *${order.id}* has left our kitchen
and is heading to you right now! 🔥

📍 Delivering to: ${order.address}
⏰ Expected by: ${order.slot}

_Russy's BBQ · Smoke & Grill_ 🔥`
      );
    } catch(e) {}

    // 90 mins: review
    setTimeout(async () => {
      try {
        await client.sendMessage(phoneJid, MSG.reviewAsk());
        sessions[phoneJid] = { step: 'review', order: { id: order.id } };
      } catch(e) {}
    }, 60 * 60 * 1000);

  }, 30 * 60 * 1000);
}

// ── MAIN HANDLER ──────────────────────────────────────────
async function handleMessage(client, msg) {
  const from = msg.from;
  const text = msg.body.trim();
  const lower = text.toLowerCase();
  const phone = from.replace('@c.us', '');
  const session = getSession(from);

  console.log(`📨 [${phone}] Step:${session.step} | "${text}"`);

  // ── OWNER COMMANDS ──
  if (phone === CONFIG.OWNER) {
    if (lower.startsWith('delivered ')) {
      const id = text.split(' ')[1]?.toUpperCase();
      const order = orders[id];
      if (!order) { await client.sendMessage(from, `❌ Order ${id} not found.`); return; }
      const cJid = order.phone + '@c.us';
      await client.sendMessage(cJid, MSG.delivered(id));
      await client.sendMessage(from, `✅ ${id} marked delivered. Customer notified!`);
      scheduleUpdates(client, cJid, order);
      return;
    }
    if (lower === 'orders') {
      const list = Object.values(orders);
      if (!list.length) { await client.sendMessage(from, '📭 No orders yet today.'); return; }
      let txt = `📋 *TODAY'S ORDERS (${list.length})*\n━━━━━━━━━━━━━━━━━━━\n\n`;
      list.forEach(o => { txt += `🆔 ${o.id} | ${o.item.emoji}${o.item.name} | ${o.phone} | ${o.slot}\n`; });
      await client.sendMessage(from, txt);
      return;
    }
  }

  // ── TRIGGER WORDS ──
  if (['hi','hello','hey','start','order','menu','bbq'].includes(lower)) {
    resetSession(from);
    sessions[from].step = 'menu';
    sessions[from].order.name = msg.notifyName || 'Customer';
    sessions[from].order.phone = phone;
    await client.sendMessage(from, MSG.welcome());
    return;
  }

  // ── MENU ──
  if (session.step === 'menu') {
    const item = CONFIG.MENU.find(m => m.id === text);
    if (!item) { await client.sendMessage(from, `Please reply with *1, 2, 3, or 4* to choose your item. 😊`); return; }
    session.order.item = item;
    session.step = 'qty';
    await client.sendMessage(from, MSG.askQty(item));
    return;
  }

  // ── QUANTITY ──
  if (session.step === 'qty') {
    const qty = CONFIG.QTY.find(q => q.id === text);
    if (!qty) { await client.sendMessage(from, `Please reply with *1, 2, 3, or 4* for quantity.`); return; }
    session.order.qty = qty.label;
    session.step = 'address';
    await client.sendMessage(from, MSG.askAddress());
    return;
  }

  // ── ADDRESS ──
  if (session.step === 'address') {
    if (text.length < 5) { await client.sendMessage(from, `Please type your full delivery address. 📍`); return; }
    session.order.address = text;
    session.step = 'time';
    await client.sendMessage(from, MSG.askTime());
    return;
  }

  // ── TIME ──
  if (session.step === 'time') {
    const slot = CONFIG.SLOTS.find(s => s.id === text);
    if (!slot) { await client.sendMessage(from, `Please reply with *1, 2, 3, or 4* for your time slot.`); return; }
    session.order.slot = slot.label;
    session.step = 'notes';
    await client.sendMessage(from, MSG.askNotes());
    return;
  }

  // ── NOTES ──
  if (session.step === 'notes') {
    session.order.notes = lower === 'none' ? null : text;
    session.step = 'confirm';
    await client.sendMessage(from, MSG.summary(session.order));
    return;
  }

  // ── CONFIRM ──
  if (session.step === 'confirm') {
    if (['yes','y','confirm','ok'].includes(lower)) {
      const id = orderId();
      const time = nowNG();
      const finalOrder = { ...session.order, id, time };
      orders[id] = finalOrder;

      // Save to Sheets
      await saveOrder({
        timestamp: time, orderId: id,
        name: finalOrder.name, phone: finalOrder.phone,
        address: finalOrder.address, item: finalOrder.item.name,
        qty: finalOrder.qty, time: finalOrder.slot,
        notes: finalOrder.notes || 'None',
        amount: finalOrder.item.price, status: 'New Order'
      });

      // Notify owner
      await client.sendMessage(CONFIG.OWNER + '@c.us', MSG.ownerAlert(finalOrder));

      // Send receipt to customer
      await client.sendMessage(from, MSG.receipt(finalOrder));

      // Schedule delivery update (30 mins) and review (90 mins)
      scheduleUpdates(client, from, finalOrder);

      resetSession(from);
      return;
    }
    if (['no','cancel','n'].includes(lower)) {
      resetSession(from);
      await client.sendMessage(from, MSG.cancelled());
      return;
    }
    await client.sendMessage(from, `Please reply *YES* to confirm or *NO* to cancel.`);
    return;
  }

  // ── REVIEW ──
  if (session.step === 'review') {
    const r = parseInt(text);
    if (isNaN(r) || r < 1 || r > 5) {
      await client.sendMessage(from, `Please reply with a number between *1 and 5*.`);
      return;
    }
    await client.sendMessage(from, MSG.reviewThanks(r));
    resetSession(from);
    return;
  }

  // ── DEFAULT ──
  await client.sendMessage(from, MSG.unknown());
}

// ── START BOT ─────────────────────────────────────────────
async function start() {
  console.log('\n🔥 Starting Russy\'s BBQ WhatsApp Bot...\n');

  const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'russysbbq' }),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    }
  });

  client.on('qr', (qr) => {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📱  SCAN THIS QR CODE WITH YOUR WHATSAPP');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    qrcode.generate(qr, { small: true });
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('WhatsApp ➜ Settings ➜ Linked Devices ➜ Link a Device');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  });

  client.on('ready', () => {
    console.log('\n✅ Russy\'s BBQ Bot is LIVE! 🔥');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Owner commands (message yourself):');
    console.log('  ORDERS          → see all orders today');
    console.log('  DELIVERED RBQ-XXXX → mark order delivered');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  });

  client.on('auth_failure', () => {
    console.error('❌ Auth failed. Delete .wwebjs_auth folder and restart.');
  });

  client.on('disconnected', (reason) => {
    console.log('❌ Disconnected:', reason);
    console.log('Restarting in 5 seconds...');
    setTimeout(start, 5000);
  });

  client.on('message', async (msg) => {
    if (msg.fromMe) return;
    if (msg.from.endsWith('@g.us')) return;
    try {
      await handleMessage(client, msg);
    } catch(e) {
      console.error('❌ Handler error:', e.message);
    }
  });

  await client.initialize();
}

start();
