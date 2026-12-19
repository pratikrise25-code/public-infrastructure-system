/**
 * Configurable Free-Tier Email Notification Service for NagarDristi AI
 *
 * Supports Render Free Tier compatible HTTPS API providers (outbound SMTP ports
 * are often restricted on free cloud tiers, whereas HTTPS port 443 always works):
 *   1. Brevo (formerly Sendinblue) — 300 free emails/day, single verified Gmail sender supported
 *   2. Resend — 100 free emails/day (3,000/month)
 *
 * All credentials are loaded strictly from server-side environment variables.
 * Never logs or exposes API keys, and never invents success if delivery fails
 * or credentials are missing.
 */

const DEFAULT_COORDINATOR_EMAIL = 'pratikr.ise25@cmrit.ac.in';
const DEFAULT_PUBLIC_URL = 'https://public-infrastructure-system.onrender.com';
const EMAIL_TIMEOUT_MS = 8000;

let customTransportForTests = null;

function setCustomTransport(fn) {
  customTransportForTests = typeof fn === 'function' ? fn : null;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isDeliverableEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return false;

  // Skip auto-generated synthetic demo/local addresses
  if (
    trimmed.endsWith('.local') ||
    trimmed.endsWith('@nagardrishti.gov')
  ) {
    return false;
  }
  return true;
}

function resolveProviderConfig(env = process.env) {
  const requested = (env.EMAIL_PROVIDER || 'auto').trim().toLowerCase();
  const brevoKey = (env.BREVO_API_KEY || '').trim();
  const resendKey = (env.RESEND_API_KEY || '').trim();
  const fromEmail = (env.EMAIL_FROM || '').trim();
  const fromName = (env.EMAIL_FROM_NAME || 'NagarDristi AI').trim();
  const coordinatorEmail = (env.COORDINATOR_EMAIL || DEFAULT_COORDINATOR_EMAIL).trim().toLowerCase();
  const publicUrl = (env.APP_PUBLIC_URL || env.RENDER_EXTERNAL_URL || DEFAULT_PUBLIC_URL).replace(/\/+$/, '');

  if (requested === 'disabled' || requested === 'none' || requested === 'off') {
    return {
      configured: false,
      provider: 'disabled',
      apiKey: '',
      fromEmail,
      fromName,
      coordinatorEmail,
      publicUrl,
      missingVars: ['EMAIL_PROVIDER is set to disabled']
    };
  }

  let provider = 'none';
  let apiKey = '';

  if (requested === 'brevo') {
    provider = 'brevo';
    apiKey = brevoKey;
  } else if (requested === 'resend') {
    provider = 'resend';
    apiKey = resendKey;
  } else {
    // Auto-detect from configured free-tier provider credentials
    if (brevoKey) {
      provider = 'brevo';
      apiKey = brevoKey;
    } else if (resendKey) {
      provider = 'resend';
      apiKey = resendKey;
    }
  }

  const missingVars = [];
  if (provider === 'none') {
    missingVars.push('BREVO_API_KEY or RESEND_API_KEY');
  } else if (!apiKey) {
    missingVars.push(provider === 'brevo' ? 'BREVO_API_KEY' : 'RESEND_API_KEY');
  }
  if (!isDeliverableEmail(fromEmail)) {
    missingVars.push('EMAIL_FROM');
  }

  return {
    configured: missingVars.length === 0,
    provider,
    apiKey,
    fromEmail,
    fromName,
    coordinatorEmail,
    publicUrl,
    missingVars
  };
}

function getNotificationConfigStatus(env = process.env) {
  const cfg = resolveProviderConfig(env);
  return {
    configured: cfg.configured,
    provider: cfg.provider,
    fromEmailConfigured: isDeliverableEmail(cfg.fromEmail),
    coordinatorEmailConfigured: isDeliverableEmail(cfg.coordinatorEmail),
    missingVars: cfg.missingVars,
    supportedFreeTierProviders: [
      { id: 'brevo', name: 'Brevo (300 emails/day free)', envVars: ['BREVO_API_KEY', 'EMAIL_FROM'] },
      { id: 'resend', name: 'Resend (100 emails/day free)', envVars: ['RESEND_API_KEY', 'EMAIL_FROM'] }
    ]
  };
}

async function sendViaProvider(cfg, mail) {
  if (customTransportForTests) {
    return customTransportForTests(cfg, mail);
  }

  if (cfg.provider === 'brevo') {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': cfg.apiKey,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: cfg.fromName, email: cfg.fromEmail },
        to: [{ email: mail.toEmail, name: mail.toName || mail.toEmail }],
        subject: mail.subject,
        htmlContent: mail.html,
        textContent: mail.text
      }),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS)
    });

    const rawBody = await response.text();
    let parsed = {};
    try { parsed = rawBody ? JSON.parse(rawBody) : {}; } catch {}

    if (!response.ok) {
      const errMsg = parsed.message || parsed.code || `Brevo HTTP ${response.status}`;
      const err = new Error(errMsg);
      err.statusCode = response.status;
      throw err;
    }

    return { messageId: parsed.messageId || null };
  }

  if (cfg.provider === 'resend') {
    const fromHeader = cfg.fromName ? `${cfg.fromName} <${cfg.fromEmail}>` : cfg.fromEmail;
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromHeader,
        to: [mail.toEmail],
        subject: mail.subject,
        html: mail.html,
        text: mail.text
      }),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS)
    });

    const rawBody = await response.text();
    let parsed = {};
    try { parsed = rawBody ? JSON.parse(rawBody) : {}; } catch {}

    if (!response.ok) {
      const errMsg = parsed.message || parsed.name || `Resend HTTP ${response.status}`;
      const err = new Error(errMsg);
      err.statusCode = response.status;
      throw err;
    }

    return { messageId: parsed.id || null };
  }

  throw new Error(`Unsupported email provider: ${cfg.provider}`);
}

async function sendEmailSafely({ toEmail, toName, subject, html, text }, env = process.env) {
  const cfg = resolveProviderConfig(env);

  if (!isDeliverableEmail(toEmail)) {
    return {
      configured: cfg.configured,
      provider: cfg.provider,
      sent: false,
      skipped: true,
      reason: 'Recipient email missing or synthetic/placeholder address.'
    };
  }

  if (!cfg.configured) {
    return {
      configured: false,
      provider: cfg.provider,
      sent: false,
      skipped: true,
      reason: `Email provider not configured. Missing server env vars: ${cfg.missingVars.join(', ')}`
    };
  }

  try {
    const res = await sendViaProvider(cfg, {
      toEmail: toEmail.trim(),
      toName,
      subject,
      html,
      text
    });
    return {
      configured: true,
      provider: cfg.provider,
      sent: true,
      skipped: false,
      messageId: res?.messageId || null
    };
  } catch (err) {
    console.error(`[EmailNotification] Delivery failed via ${cfg.provider} to ${toEmail}: ${err.message}`);
    return {
      configured: true,
      provider: cfg.provider,
      sent: false,
      skipped: false,
      statusCode: err.statusCode || null,
      error: err.message
    };
  }
}

function buildCivicEmailShell(title, intro, rows, footerUrl, footerNote) {
  const rowsHtml = rows
    .filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== '')
    .map(([label, val]) => `
      <tr>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #475569; font-weight: 600; width: 38%;">${escapeHtml(label)}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 500;">${escapeHtml(val)}</td>
      </tr>
    `).join('');

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background: #f8fafc; padding: 20px; color: #0f172a;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; border-top: 4px solid #1e3a8a; border-radius: 6px; overflow: hidden;">
        <div style="background: #0f2942; color: #ffffff; padding: 16px 20px;">
          <div style="font-size: 12px; color: #cbd5e1; letter-spacing: 0.04em; text-transform: uppercase;">NagarDristi AI — Public Infrastructure Monitoring</div>
          <h2 style="margin: 4px 0 0; font-size: 18px; color: #ffffff;">${escapeHtml(title)}</h2>
        </div>
        <div style="padding: 20px;">
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #334155;">${escapeHtml(intro)}</p>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px; border: 1px solid #e2e8f0;">
            ${rowsHtml}
          </table>
          <div style="margin-top: 18px;">
            <a href="${escapeHtml(footerUrl)}" style="display: inline-block; background: #1e3a8a; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 10px 18px; border-radius: 4px;">Track Status on NagarDristi AI</a>
          </div>
          <p style="margin: 16px 0 0; font-size: 12px; color: #64748b;">${escapeHtml(footerNote)}</p>
        </div>
      </div>
    </div>
  `.trim();
}

function buildTextSummary(heading, intro, rows, footerUrl) {
  const lines = [
    `NagarDristi AI — ${heading}`,
    '',
    intro,
    '',
    ...rows
      .filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== '')
      .map(([label, val]) => `${label}: ${val}`),
    '',
    `Track / Portal: ${footerUrl}`
  ];
  return lines.join('\n');
}

async function sendComplaintCreatedNotifications(complaint, env = process.env) {
  const cfg = resolveProviderConfig(env);
  const ticket = complaint.complaintNumber || complaint.complaint_number;
  const issueType = complaint.issueType || complaint.issue_type || 'Infrastructure Issue';
  const severity = complaint.severity || 'MEDIUM';
  const priorityLevel = complaint.priorityLevel || complaint.priority_level || severity;
  const priorityScore = complaint.priorityScore !== undefined ? `${Math.round(complaint.priorityScore)}/100` : null;
  const department = complaint.department || 'Municipal Maintenance';
  const locationText = complaint.locationName || complaint.location_name || complaint.address || 'Reported Sector';
  const description = complaint.description || '';
  const citizenName = complaint.citizenName || complaint.citizen_name || 'Public Citizen';
  const citizenEmail = complaint.citizenEmail || complaint.citizen_email || '';
  const citizenPhone = complaint.citizenPhone || complaint.citizen_phone || '';

  const citizenRows = [
    ['Complaint Ticket', `#${ticket}`],
    ['Status', 'REPORTED'],
    ['Issue Type', issueType],
    ['Severity', severity],
    ['Priority (AI-Assisted)', priorityScore ? `${priorityLevel} (${priorityScore})` : priorityLevel],
    ['Department', department],
    ['Location', locationText],
    ['Description', description]
  ];

  const citizenPromise = sendEmailSafely({
    toEmail: citizenEmail,
    toName: citizenName,
    subject: `[NagarDristi AI] Complaint Registered — Ticket #${ticket}`,
    html: buildCivicEmailShell(
      `Complaint Confirmation — #${ticket}`,
      `Hello ${citizenName}, thank you for reporting this public infrastructure issue. Your complaint has been registered and assigned ticket number #${ticket}.`,
      citizenRows,
      cfg.publicUrl,
      'You will receive email updates when a maintenance team is assigned or when the status changes.'
    ),
    text: buildTextSummary(
      `Complaint Confirmation — #${ticket}`,
      `Hello ${citizenName}, your complaint has been registered with ticket #${ticket}.`,
      citizenRows,
      cfg.publicUrl
    )
  }, env);

  const coordinatorRows = [
    ['Complaint Ticket', `#${ticket}`],
    ['Issue Type', issueType],
    ['Severity / Priority', priorityScore ? `${severity} / ${priorityLevel} (${priorityScore})` : `${severity} / ${priorityLevel}`],
    ['Department', department],
    ['Location', locationText],
    ['Reported By', citizenName],
    ['Citizen Phone', citizenPhone || 'Not provided'],
    ['Citizen Email', isDeliverableEmail(citizenEmail) ? citizenEmail : 'Not provided'],
    ['Description', description]
  ];

  const coordinatorPromise = sendEmailSafely({
    toEmail: cfg.coordinatorEmail,
    toName: 'NagarDristi AI Coordinator',
    subject: `[NagarDristi AI Coordinator] New ${priorityLevel} Complaint #${ticket} — ${issueType}`,
    html: buildCivicEmailShell(
      `New Complaint Logged — #${ticket}`,
      `A new civic infrastructure complaint (#${ticket}) has been registered and requires NagarDristi AI Coordinator review.`,
      coordinatorRows,
      cfg.publicUrl,
      'Log in to the NagarDristi AI Coordinator Dashboard to review priority, assign a crew, or inspect the hotspot map.'
    ),
    text: buildTextSummary(
      `New Complaint Logged — #${ticket}`,
      `A new complaint (#${ticket}) has been submitted for Coordinator review.`,
      coordinatorRows,
      cfg.publicUrl
    )
  }, env);

  const [citizenResult, coordinatorResult] = await Promise.all([citizenPromise, coordinatorPromise]);

  return {
    configured: cfg.configured,
    provider: cfg.provider,
    missingVars: cfg.missingVars,
    citizen: citizenResult,
    coordinator: coordinatorResult
  };
}

async function sendComplaintStatusChangeNotifications({ complaint, previousStatus, newStatus, details = {} }, env = process.env) {
  const cfg = resolveProviderConfig(env);

  if (!complaint || previousStatus === newStatus) {
    return {
      configured: cfg.configured,
      provider: cfg.provider,
      missingVars: cfg.missingVars,
      citizen: { configured: cfg.configured, provider: cfg.provider, sent: false, skipped: true, reason: 'Status unchanged.' },
      coordinator: null
    };
  }

  const ticket = complaint.complaint_number || complaint.complaintNumber;
  const issueType = complaint.issue_type || complaint.issueType || 'Infrastructure Issue';
  const locationText = complaint.location_name || complaint.address || 'Reported Sector';
  const citizenName = complaint.citizen_name || 'Public Citizen';
  const citizenEmail = complaint.citizen_email || '';

  const rows = [
    ['Complaint Ticket', `#${ticket}`],
    ['Issue Type', issueType],
    ['Previous Status', previousStatus || 'REPORTED'],
    ['Updated Status', newStatus],
    ['Location', locationText],
    ['Assigned Team', details.teamName || complaint.team_name],
    ['Scheduled Date', details.scheduledDate || complaint.scheduled_date],
    ['Action Taken', details.actionTaken],
    ['Performed By', details.performedBy],
    ['Notes', details.notes]
  ];

  const introByStatus = {
    ASSIGNED: `Hello ${citizenName}, a maintenance team has been assigned to your complaint #${ticket}.`,
    IN_PROGRESS: `Hello ${citizenName}, repair work is now in progress on your complaint #${ticket}.`,
    COMPLETED: `Hello ${citizenName}, repair work for your complaint #${ticket} has been marked as COMPLETED.`,
    REPORTED: `Hello ${citizenName}, the status of your complaint #${ticket} has been updated to REPORTED.`
  };

  const citizenResult = await sendEmailSafely({
    toEmail: citizenEmail,
    toName: citizenName,
    subject: `[NagarDristi AI] Status Update (${newStatus}) — Ticket #${ticket}`,
    html: buildCivicEmailShell(
      `Complaint Status Updated — #${ticket}`,
      introByStatus[newStatus] || `Hello ${citizenName}, the status of complaint #${ticket} is now ${newStatus}.`,
      rows,
      cfg.publicUrl,
      'Track full timeline and maintenance details anytime on NagarDristi AI.'
    ),
    text: buildTextSummary(
      `Complaint Status Updated — #${ticket}`,
      introByStatus[newStatus] || `Complaint #${ticket} status changed from ${previousStatus} to ${newStatus}.`,
      rows,
      cfg.publicUrl
    )
  }, env);

  let coordinatorResult = null;
  if (newStatus === 'COMPLETED') {
    coordinatorResult = await sendEmailSafely({
      toEmail: cfg.coordinatorEmail,
      toName: 'NagarDristi AI Coordinator',
      subject: `[NagarDristi AI Coordinator] Complaint #${ticket} Completed`,
      html: buildCivicEmailShell(
        `Complaint Completed — #${ticket}`,
        `Complaint #${ticket} (${issueType}) has been marked COMPLETED and recorded in maintenance history.`,
        rows,
        cfg.publicUrl,
        'Automated coordinator audit notification from NagarDristi AI.'
      ),
      text: buildTextSummary(
        `Complaint Completed — #${ticket}`,
        `Complaint #${ticket} has been marked COMPLETED.`,
        rows,
        cfg.publicUrl
      )
    }, env);
  }

  return {
    configured: cfg.configured,
    provider: cfg.provider,
    missingVars: cfg.missingVars,
    citizen: citizenResult,
    coordinator: coordinatorResult
  };
}

async function sendCitizenRegistrationEmail(user, env = process.env) {
  const cfg = resolveProviderConfig(env);
  const name = user?.name || 'Public Citizen';
  const email = user?.email || '';
  const phone = user?.phone || 'Not provided';

  const rows = [
    ['Account Name', name],
    ['Registered Email', isDeliverableEmail(email) ? email : 'Not provided'],
    ['Phone Number', phone],
    ['Account Role', 'Registered Citizen'],
    ['Portal Access', cfg.publicUrl]
  ];

  const citizenResult = await sendEmailSafely({
    toEmail: email,
    toName: name,
    subject: '[NagarDristi AI] Citizen Account Registered Successfully',
    html: buildCivicEmailShell(
      'Welcome to NagarDristi AI',
      `Hello ${name}, your Citizen Account on NagarDristi AI has been registered successfully. You can now report public infrastructure issues, receive complaint ticket confirmations, and track repairs.`,
      rows,
      cfg.publicUrl,
      'This confirmation was sent automatically by NagarDristi AI — Public Infrastructure Asset Monitoring & Maintenance.'
    ),
    text: buildTextSummary(
      'Citizen Account Registration Confirmation',
      `Hello ${name}, your Citizen Account on NagarDristi AI has been registered successfully.`,
      rows,
      cfg.publicUrl
    )
  }, env);

  return {
    configured: cfg.configured,
    provider: cfg.provider,
    missingVars: cfg.missingVars,
    citizen: citizenResult
  };
}

module.exports = {
  DEFAULT_COORDINATOR_EMAIL,
  escapeHtml,
  isDeliverableEmail,
  resolveProviderConfig,
  getNotificationConfigStatus,
  sendEmailSafely,
  sendCitizenRegistrationEmail,
  sendComplaintCreatedNotifications,
  sendComplaintStatusChangeNotifications,
  setCustomTransport
};
