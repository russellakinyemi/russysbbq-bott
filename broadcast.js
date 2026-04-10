const axios = require('axios');

// ── CONFIG ────────────────────────────────────────────────────────────────────
const CONFIG = {
  SHEETS_URL: 'https://script.google.com/macros/s/AKfycbxsGsiOcYQJCj2krJDXJ7ISIq2khCcL19w-ZZOj5-44gACj0SpOxCBduJVQfK48nPGm/exec',
  SITE_URL: 'https://russysbbq.netlify.app',
  BRAND: "Russy's BBQ 🔥",
  OWNER: '2348168958638',
};

// ── CUSTOMER LIST ─────────────────────────────────────────────────────────────
// This pulls from Google Sheets automatically
// Every customer who orders gets added here
let customerList = [];

async function loadCustomers() {
  try {
    const res = await axios.get(`${CONFIG.SHEETS_URL}?action=getCustomers`);
    customerList = res.data.customers || [];
    console.log(`✅ Loaded ${customerList.length} customers`);
  } catch (e) {
    console.error('❌ Could not load customers:', e.message);
    // Use manual list as fallback
    customerList = MANUAL_CUSTOMERS;
  }
}

// Add customers manually here as backup
// Format: { name: 'John', phone: '2348XXXXXXXXX', orders: 2 }
const MANUAL_CUSTOMERS = [
  // { name: 'Customer Name', phone: '234XXXXXXXXXX', orders: 1 },
];

// ── BROADCAST MESSAGES ────────────────────────────────────────────────────────
const BROADCASTS = {

  // ── DAILY MESSAGES ──────────────────────────────────────────────────────────

  morningDrop: (name) =>
`☀️ Good morning ${name || 'friend'}!

🔥 *Russy's BBQ is open today!*

Fresh charcoal. Fresh meat.
Made from scratch just for you.

📍 Delivering anywhere in Jos today

*What are you eating tonight?* 👇
${CONFIG.SITE_URL}

_Reply *MENU* to see what's grilling_ 🍖`,

  lunchRush: (name) =>
`🕛 It's lunch time ${name || 'friend'}!

Don't settle for ordinary food today.

🔥 *Russy's BBQ — Fresh off the grill*

🍗 Grilled Chicken
🍖 BBQ Ribs
🥩 Mixed Platter
🦃 Turkey

Order now and eat good today 👇
${CONFIG.SITE_URL}

_Fast delivery anywhere in Jos_ 🛵`,

  eveningPush: (name) =>
`🌆 Evening ${name || 'friend'}!

Still deciding what to eat tonight?

*Let us make it easy.* 🔥

Fresh grilled BBQ delivered hot
to your door in Jos.

No stress. No cooking.
Just real fire. Real flavour. 🔥

Order before 7pm 👇
${CONFIG.SITE_URL}

_Last orders at 9pm tonight_ ⏰`,

  // ── WEEKLY MESSAGES ─────────────────────────────────────────────────────────

  mondayMotivation: (name) =>
`💪 New week, new grill ${name || 'friend'}!

Start your week right with
*Russy's BBQ* 🔥

_Because a good week starts
with good food._

📦 Order your box today 👇
${CONFIG.SITE_URL}

Jos delivery · Cash on delivery
Est. 2023 · Smoke & Grill 🔥`,

  fridayVibes: (name) =>
`🎉 It's Friday ${name || 'friend'}!

You made it through the week.
You deserve good food tonight. 🔥

*Russy's BBQ — Weekend Special*

🍗 Grilled Chicken
🍖 BBQ Ribs  
🥩 Mixed Platter
🦃 Turkey

Treat yourself tonight 👇
${CONFIG.SITE_URL}

_Order before 8pm for same day delivery_ 🛵`,

  sundayFamily: (name) =>
`🙏 Happy Sunday ${name || 'friend'}!

Feed the whole family today
with *Russy's BBQ* 🔥

Our *Family Box* feeds everyone —
ribs, chicken, sides and more.

Perfect for Sunday lunch
or dinner with the family. 🍖

Order now 👇
${CONFIG.SITE_URL}

_Delivering all of Jos today_ 📍`,

  // ── SPECIAL MESSAGES ────────────────────────────────────────────────────────

  loyaltyReward: (name, orderCount) =>
`🎁 *Special Message for ${name || 'you'}!*

You've ordered from Russy's BBQ
*${orderCount} times* now! 🔥

As a thank you —
your next order comes with
a *FREE side dish* on us! 🎉

Just place your order as normal
and we'll add the side for free.

Order now 👇
${CONFIG.SITE_URL}

_You're a Russy's BBQ legend_ 👑`,

  birthdayMessage: (name) =>
`🎂 *Happy Birthday ${name || 'friend'}!*

From all of us at Russy's BBQ 🔥

To celebrate YOUR day —
your next order gets a
*FREE side dish!* 🎁

Because you deserve to
eat good on your birthday! 🎉

Order your birthday BBQ 👇
${CONFIG.SITE_URL}

_Russy's BBQ · Smoke & Grill · Est. 2023_`,

  winBackMessage: (name) =>
`Hey ${name || 'friend'}! 👋

We noticed you haven't ordered
from *Russy's BBQ* in a while.

We miss you! 🔥

Come back today and get
*₦500 off your next order* 🎁

Just mention *COMEBACK*
when you order.

Order now 👇
${CONFIG.SITE_URL}

_We'll have your grill ready_ 🔥`,

  newItemAlert: (name, item, desc) =>
`🚨 *NEW ON THE MENU* ${name || 'friend'}!

Introducing *${item}* 🔥

${desc}

Be one of the first to try it!

Order now 👇
${CONFIG.SITE_URL}

_Available today in Jos_ 📍`,

  flashDeal: (name, deal) =>
`⚡ *FLASH DEAL — TODAY ONLY!*

Hey ${name || 'friend'}! 👋

${deal}

*This deal expires tonight at 9pm* ⏰

Grab it now 👇
${CONFIG.SITE_URL}

_Limited orders available_ 🔥`,

  weekendCountdown: (name) =>
`🔥 *Weekend is here ${name || 'friend'}!*

Russy's BBQ is fully stocked
and ready to grill! 

Fresh meat. Hot coals.
Your favourite BBQ — made fresh.

🍗 Grilled Chicken
🍖 BBQ Ribs
🥩 Mixed Platter
🦃 Turkey

Don't miss out this weekend 👇
${CONFIG.SITE_URL}

_Jos delivery · All weekend_ 🛵`,

  reviewRequest: (name) =>
`😊 Hey ${name || 'friend'}!

How was your last Russy's BBQ order?

Your feedback means everything
to us and helps us serve you better.

*Drop us a Google review* ⭐
It takes 30 seconds and helps
other Jos people find us!

Thank you for choosing
*Russy's BBQ* 🔥🙏

_Smoke & Grill · Est. 2023_`,

};

// ── BROADCAST SCHEDULER ───────────────────────────────────────────────────────
// This runs automatically at set times every day

const SCHEDULE = [
  {
    name: 'Morning Drop',
    hour: 8, minute: 0,         // 8:00 AM every day
    message: BROADCASTS.morningDrop,
    days: [1,2,3,4,5,6,0],     // every day
  },
  {
    name: 'Lunch Rush',
    hour: 12, minute: 0,        // 12:00 PM every day
    message: BROADCASTS.lunchRush,
    days: [1,2,3,4,5,6,0],
  },
  {
    name: 'Evening Push',
    hour: 18, minute: 0,        // 6:00 PM every day
    message: BROADCASTS.eveningPush,
    days: [1,2,3,4,5,6,0],
  },
  {
    name: 'Monday Motivation',
    hour: 9, minute: 0,         // 9:00 AM Mondays only
    message: BROADCASTS.mondayMotivation,
    days: [1],                  // Monday only
  },
  {
    name: 'Friday Vibes',
    hour: 15, minute: 0,        // 3:00 PM Fridays
    message: BROADCASTS.fridayVibes,
    days: [5],                  // Friday only
  },
  {
    name: 'Sunday Family',
    hour: 10, minute: 0,        // 10:00 AM Sundays
    message: BROADCASTS.sundayFamily,
    days: [0],                  // Sunday only
  },
];

// ── SEND BROADCAST ────────────────────────────────────────────────────────────
async function sendBroadcast(sock, messageFn, targetCustomers) {
  const customers = targetCustomers || customerList;
  let sent = 0;
  let failed = 0;

  console.log(`📢 Sending broadcast to ${customers.length} customers...`);

  for (const customer of customers) {
    try {
      const jid = customer.phone + '@s.whatsapp.net';
      const message = messageFn(customer.name);

      await sock.sendMessage(jid, { text: message });
      sent++;

      // Wait 3 seconds between each message
      // This prevents WhatsApp from flagging as spam
      await new Promise(r => setTimeout(r, 3000));

      console.log(`✅ Sent to ${customer.name} (${customer.phone})`);
    } catch (e) {
      failed++;
      console.error(`❌ Failed to send to ${customer.phone}:`, e.message);
    }
  }

  console.log(`\n📊 Broadcast complete: ${sent} sent, ${failed} failed`);

  // Notify owner of broadcast results
  await sock.sendMessage(CONFIG.OWNER + '@s.whatsapp.net', {
    text:
`📊 *Broadcast Complete*

✅ Sent: ${sent}
❌ Failed: ${failed}
👥 Total customers: ${customers.length}
🕐 Time: ${new Date().toLocaleString('en-NG', { timeZone: 'Africa/Lagos' })}`
  });
}

// ── RUN SCHEDULED BROADCASTS ──────────────────────────────────────────────────
function startScheduler(sock) {
  console.log('⏰ Broadcast scheduler started...');

  // Check every minute if a broadcast should fire
  setInterval(async () => {
    const now = new Date();
    const nigeriaTime = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
    const currentHour = nigeriaTime.getHours();
    const currentMinute = nigeriaTime.getMinutes();
    const currentDay = nigeriaTime.getDay();

    for (const schedule of SCHEDULE) {
      if (
        schedule.hour === currentHour &&
        schedule.minute === currentMinute &&
        schedule.days.includes(currentDay)
      ) {
        console.log(`\n⏰ Firing scheduled broadcast: ${schedule.name}`);
        await loadCustomers();
        await sendBroadcast(sock, schedule.message);
      }
    }
  }, 60 * 1000); // check every 60 seconds
}

// ── LOYALTY CHECKER ───────────────────────────────────────────────────────────
// Checks who has ordered 5+ times and sends them loyalty reward
async function checkLoyalty(sock) {
  const loyalCustomers = customerList.filter(c => c.orders >= 5);
  if (loyalCustomers.length === 0) return;

  console.log(`🎁 Sending loyalty rewards to ${loyalCustomers.length} customers...`);

  for (const customer of loyalCustomers) {
    const jid = customer.phone + '@s.whatsapp.net';
    await sock.sendMessage(jid, {
      text: BROADCASTS.loyaltyReward(customer.name, customer.orders)
    });
    await new Promise(r => setTimeout(r, 3000));
  }
}

// ── WIN BACK INACTIVE CUSTOMERS ───────────────────────────────────────────────
// Sends win-back message to customers who haven't ordered in 14+ days
async function winBackCampaign(sock) {
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  const inactiveCustomers = customerList.filter(c => {
    if (!c.lastOrder) return false;
    return new Date(c.lastOrder) < twoWeeksAgo;
  });

  if (inactiveCustomers.length === 0) {
    console.log('No inactive customers to win back today.');
    return;
  }

  console.log(`💌 Sending win-back to ${inactiveCustomers.length} customers...`);

  for (const customer of inactiveCustomers) {
    const jid = customer.phone + '@s.whatsapp.net';
    await sock.sendMessage(jid, {
      text: BROADCASTS.winBackMessage(customer.name)
    });
    await new Promise(r => setTimeout(r, 3000));
  }
}

// ── OWNER BROADCAST COMMANDS ──────────────────────────────────────────────────
// You can trigger any broadcast manually by messaging yourself
async function handleBroadcastCommand(sock, command) {
  const cmd = command.toLowerCase().trim();

  // BROADCAST NOW commands
  if (cmd === 'broadcast morning') {
    await loadCustomers();
    await sendBroadcast(sock, BROADCASTS.morningDrop);
    return true;
  }
  if (cmd === 'broadcast lunch') {
    await loadCustomers();
    await sendBroadcast(sock, BROADCASTS.lunchRush);
    return true;
  }
  if (cmd === 'broadcast evening') {
    await loadCustomers();
    await sendBroadcast(sock, BROADCASTS.eveningPush);
    return true;
  }
  if (cmd === 'broadcast friday') {
    await loadCustomers();
    await sendBroadcast(sock, BROADCASTS.fridayVibes);
    return true;
  }
  if (cmd === 'broadcast sunday') {
    await loadCustomers();
    await sendBroadcast(sock, BROADCASTS.sundayFamily);
    return true;
  }
  if (cmd === 'broadcast winback') {
    await loadCustomers();
    await winBackCampaign(sock);
    return true;
  }
  if (cmd === 'broadcast loyalty') {
    await loadCustomers();
    await checkLoyalty(sock);
    return true;
  }

  // FLASH DEAL — format: FLASH your deal text here
  if (cmd.startsWith('flash ')) {
    const deal = command.substring(6);
    await loadCustomers();
    await sendBroadcast(sock, (name) => BROADCASTS.flashDeal(name, deal));
    return true;
  }

  // NEW ITEM — format: NEWITEM ItemName | Item description
  if (cmd.startsWith('newitem ')) {
    const parts = command.substring(8).split('|');
    const itemName = parts[0]?.trim();
    const itemDesc = parts[1]?.trim() || 'Try it today!';
    await loadCustomers();
    await sendBroadcast(sock, (name) => BROADCASTS.newItemAlert(name, itemName, itemDesc));
    return true;
  }

  // CUSTOMERS — show total count
  if (cmd === 'customers') {
    await loadCustomers();
    await sock.sendMessage(CONFIG.OWNER + '@s.whatsapp.net', {
      text: `👥 *Customer List*\n\nTotal customers: *${customerList.length}*\n\nReady to broadcast to all of them anytime.`
    });
    return true;
  }

  // HELP — show all commands
  if (cmd === 'broadcast help') {
    await sock.sendMessage(CONFIG.OWNER + '@s.whatsapp.net', {
      text:
`📢 *BROADCAST COMMANDS*
━━━━━━━━━━━━━━━━━━━

*Instant Broadcasts:*
BROADCAST MORNING
BROADCAST LUNCH
BROADCAST EVENING
BROADCAST FRIDAY
BROADCAST SUNDAY
BROADCAST WINBACK
BROADCAST LOYALTY

*Custom Broadcasts:*
FLASH [your deal text]
NEWITEM [name] | [description]

*Info:*
CUSTOMERS

*Order Commands:*
DELIVERED RBQ-XXXX
ORDERS
STATUS RBQ-XXXX

━━━━━━━━━━━━━━━━━━━
_Russy's BBQ Bot_ 🔥`
    });
    return true;
  }

  return false; // not a broadcast command
}

module.exports = {
  startScheduler,
  sendBroadcast,
  handleBroadcastCommand,
  loadCustomers,
  checkLoyalty,
  winBackCampaign,
  BROADCASTS,
};
