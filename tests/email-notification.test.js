const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const tempDbPath = path.join(os.tmpdir(), `nagardristi-email-test-${Date.now()}.db`);
process.env.DB_PATH = tempDbPath;
process.env.EMAIL_PROVIDER = 'brevo';
process.env.BREVO_API_KEY = '';
process.env.EMAIL_FROM = '';
process.env.COORDINATOR_EMAIL = 'pratikr.ise25@cmrit.ac.in';

const emailService = require('../services/email-notification-service');
const app = require('../server');
const { db } = require('../db/database');

function requestJson(server, method, reqPath, body = null, headers = {}) {
  const addr = server.address();
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: '127.0.0.1',
      port: addr.port,
      path: reqPath,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...headers
      }
    }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  console.log('======================================================');
  console.log('  NAGARDRISTI AI EMAIL NOTIFICATION TEST SUITE');
  console.log('======================================================');

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    // 1. Unconfigured credentials report honest status & never expose secrets
    const status1 = await requestJson(server, 'GET', '/api/notifications/status');
    assert.strictEqual(status1.status, 200);
    assert.strictEqual(status1.body.configured, false);
    assert(status1.body.missingVars.includes('BREVO_API_KEY'));
    assert(status1.body.missingVars.includes('EMAIL_FROM'));

    const uncfgComplaint = await requestJson(server, 'POST', '/api/complaints', {
      userId: 4,
      issueType: 'Pothole',
      severity: 'HIGH',
      locationId: 1,
      citizenName: 'Test Citizen',
      citizenEmail: 'citizen.test@example.com',
      description: 'Large pothole near gate'
    });
    assert.strictEqual(uncfgComplaint.status, 201);
    assert.strictEqual(uncfgComplaint.body.success, true);
    assert.strictEqual(uncfgComplaint.body.notifications.configured, false);
    assert.strictEqual(uncfgComplaint.body.notifications.citizen.sent, false);
    assert.strictEqual(uncfgComplaint.body.notifications.coordinator.sent, false);
    console.log('  ✔ Unconfigured credentials safely skip & never fake delivery');

    // 2. Configured credentials send citizen confirmation (with ticket #) & coordinator notification
    process.env.BREVO_API_KEY = 'test-secret-brevo-key-do-not-leak';
    process.env.EMAIL_FROM = 'noreply@example.com';

    const status2 = await requestJson(server, 'GET', '/api/notifications/status');
    assert.strictEqual(status2.body.configured, true);
    assert.strictEqual(status2.body.provider, 'brevo');
    assert(!JSON.stringify(status2.body).includes('test-secret-brevo-key-do-not-leak'), 'Must never expose API key');

    const sentEmails = [];
    emailService.setCustomTransport(async (cfg, mail) => {
      sentEmails.push({ provider: cfg.provider, to: mail.toEmail, subject: mail.subject, html: mail.html, text: mail.text });
      return { messageId: `mock-${sentEmails.length}` };
    });

    // 2a. Citizen account registration sends welcome confirmation email
    const regRes = await requestJson(server, 'POST', '/api/auth/register', {
      name: 'Meera Nair',
      email: 'meera.nair@example.com',
      phone: '+91 99000 12345'
    });
    assert.strictEqual(regRes.status, 201);
    assert.strictEqual(regRes.body.notifications.citizen.sent, true);
    assert(sentEmails.some((m) => m.to === 'meera.nair@example.com' && m.subject.includes('Registered')));
    console.log('  ✔ Citizen registration sends confirmation email');
    sentEmails.length = 0;

    const beforeCount = db.prepare('SELECT COUNT(*) as c FROM complaints').get().c;
    const cfgComplaint = await requestJson(server, 'POST', '/api/complaints', {
      userId: 4,
      issueType: 'Broken streetlight',
      severity: 'HIGH',
      locationId: 2,
      citizenName: 'Asha Devi',
      citizenEmail: 'asha.devi@example.com',
      citizenPhone: '+91 98765 11111',
      description: 'Streetlight out near bus shelter'
    });

    assert.strictEqual(cfgComplaint.status, 201);
    assert.strictEqual(db.prepare('SELECT COUNT(*) as c FROM complaints').get().c, beforeCount + 1);
    assert.strictEqual(cfgComplaint.body.notifications.citizen.sent, true);
    assert.strictEqual(cfgComplaint.body.notifications.coordinator.sent, true);

    const ticket = cfgComplaint.body.complaintNumber;
    const citizenMail = sentEmails.find((m) => m.to === 'asha.devi@example.com');
    const coordMail = sentEmails.find((m) => m.to === 'pratikr.ise25@cmrit.ac.in');
    assert(citizenMail, 'Citizen confirmation email must be dispatched');
    assert(coordMail, 'Coordinator alert email must be dispatched');
    assert(citizenMail.subject.includes(ticket) && citizenMail.text.includes(ticket), 'Citizen email must include ticket number');
    assert(coordMail.subject.includes(ticket) && coordMail.text.includes('Asha Devi'), 'Coordinator email must include ticket & citizen info');
    console.log('  ✔ Complaint registration sends citizen ticket confirmation & coordinator alert');

    // 3. Status transitions (ASSIGNED -> IN_PROGRESS -> COMPLETED) dispatch citizen status updates
    sentEmails.length = 0;
    const cid = cfgComplaint.body.complaintId;

    const assignRes = await requestJson(
      server,
      'POST',
      `/api/complaints/${cid}/assign`,
      { teamName: 'Electrical Lighting Team', scheduledDate: '2026-12-20', notes: 'Check pole wiring' },
      { 'x-user-role': 'admin', 'x-user-id': '1' }
    );
    assert.strictEqual(assignRes.status, 200);
    assert.strictEqual(assignRes.body.notifications.citizen.sent, true);
    assert(sentEmails.some((m) => m.to === 'asha.devi@example.com' && m.subject.includes('ASSIGNED')));

    const inProgRes = await requestJson(server, 'POST', `/api/complaints/${cid}/status`, { status: 'IN_PROGRESS' });
    assert.strictEqual(inProgRes.status, 200);
    assert.strictEqual(inProgRes.body.notifications.citizen.sent, true);
    assert(sentEmails.some((m) => m.to === 'asha.devi@example.com' && m.subject.includes('IN_PROGRESS')));

    const completeRes = await requestJson(
      server,
      'POST',
      `/api/complaints/${cid}/complete`,
      { actionTaken: 'Replaced faulty LED driver', performedBy: 'Ward Electrical Crew' },
      { 'x-user-role': 'admin', 'x-user-id': '1' }
    );
    assert.strictEqual(completeRes.status, 200);
    assert.strictEqual(completeRes.body.notifications.citizen.sent, true);
    assert.strictEqual(completeRes.body.notifications.coordinator.sent, true);
    assert(sentEmails.some((m) => m.to === 'asha.devi@example.com' && m.subject.includes('COMPLETED')));
    assert(sentEmails.some((m) => m.to === 'pratikr.ise25@cmrit.ac.in' && m.subject.includes('Completed')));
    console.log('  ✔ Status updates (ASSIGNED / IN_PROGRESS / COMPLETED) notify citizen & coordinator');

    // 4. Failing email transport must NOT throw 500 or duplicate complaint row
    emailService.setCustomTransport(async () => {
      const err = new Error('Simulated provider 503 outage');
      err.statusCode = 503;
      throw err;
    });

    const countBeforeFail = db.prepare('SELECT COUNT(*) as c FROM complaints').get().c;
    const failRes = await requestJson(server, 'POST', '/api/complaints', {
      userId: 4,
      issueType: 'Water leakage',
      severity: 'CRITICAL',
      locationId: 3,
      citizenName: 'Ravi Kumar',
      citizenEmail: 'ravi.kumar@example.com',
      description: 'Main pipe burst'
    });
    assert.strictEqual(failRes.status, 201, 'Complaint creation must still succeed cleanly with 201');
    assert.strictEqual(failRes.body.success, true);
    assert.strictEqual(db.prepare('SELECT COUNT(*) as c FROM complaints').get().c, countBeforeFail + 1, 'Complaint must be stored exactly once');
    assert.strictEqual(failRes.body.notifications.citizen.sent, false);
    assert.strictEqual(failRes.body.notifications.coordinator.sent, false);
    assert(failRes.body.notifications.citizen.error.includes('Simulated provider 503 outage'));
    console.log('  ✔ Provider failure handled safely without failing or duplicating complaint');

    console.log('ALL EMAIL NOTIFICATION TESTS PASSED! ✅');
  } finally {
    emailService.setCustomTransport(null);
    server.close();
    try { db.close(); } catch {}
    for (const ext of ['', '-wal', '-shm']) {
      try { if (fs.existsSync(tempDbPath + ext)) fs.unlinkSync(tempDbPath + ext); } catch {}
    }
  }
}

run().catch((err) => {
  console.error('EMAIL TEST FAILED:', err);
  process.exit(1);
});
