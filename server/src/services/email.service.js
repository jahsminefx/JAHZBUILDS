import { env } from '../config/env.js';

export class EmailService {
  /**
   * Send notification to Jahz about a new client lead or waitlist applicant
   */
  static async sendAdminInquiryAlert(inquiry) {
    const isWaitlist = inquiry.serviceInterest === 'TRAINING_WAITLIST' || inquiry.notes?.includes('training-page');

    const subject = isWaitlist
      ? `🎓 New Academy Waitlist Application: ${inquiry.name} (${inquiry.businessName || 'Student/Beginner'})`
      : `🚀 New Project Inquiry: ${inquiry.name} (${inquiry.serviceInterest})`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #0F172A; background-color: #F8FAFC; margin: 0; padding: 24px; }
          .card { background: #FFFFFF; border-radius: 8px; border: 1px solid #E2E8F0; padding: 32px; max-width: 600px; margin: 0 auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
          .header { border-bottom: 2px solid ${isWaitlist ? '#F97316' : '#2563EB'}; padding-bottom: 16px; margin-bottom: 24px; }
          h2 { color: #0F172A; margin: 0; font-size: 20px; }
          .badge { display: inline-block; background: ${isWaitlist ? '#FFEDD5' : '#DBEAFE'}; color: ${isWaitlist ? '#C2410C' : '#1D4ED8'}; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; margin-top: 8px; }
          .field { margin-bottom: 16px; }
          .label { font-size: 12px; color: #64748B; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; }
          .value { font-size: 15px; color: #0F172A; margin-top: 4px; }
          .message-box { background: #F8FAFC; border-left: 4px solid ${isWaitlist ? '#F97316' : '#2563EB'}; padding: 16px; border-radius: 4px; font-size: 14px; white-space: pre-wrap; }
          .cta-btn { display: inline-block; background: #2563EB; color: #FFFFFF !important; text-decoration: none; padding: 10px 20px; border-radius: 6px; font-weight: 600; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="header">
            <h2>${isWaitlist ? 'JahzBuilds Academy Waitlist Application' : 'New Inbound Inquiry on JahzBuilds'}</h2>
            <div class="badge">${escapeHtml(inquiry.serviceInterest)}</div>
          </div>
          
          <div class="field">
            <div class="label">${isWaitlist ? 'Applicant Name' : 'Client Name'}</div>
            <div class="value"><strong>${escapeHtml(inquiry.name)}</strong> ${inquiry.businessName ? `(${escapeHtml(inquiry.businessName)})` : ''}</div>
          </div>

          <div class="field">
            <div class="label">Contact Info</div>
            <div class="value">
              Email: <a href="mailto:${escapeHtml(inquiry.email)}">${escapeHtml(inquiry.email)}</a><br>
              ${inquiry.phone ? `Phone/WhatsApp: ${escapeHtml(inquiry.phone)}<br>` : ''}
              Preferred Contact: ${escapeHtml(inquiry.preferredContactMethod || 'Email')}
            </div>
          </div>

          ${isWaitlist ? `
          <div class="field">
            <div class="label">Application Details</div>
            <div class="value">
              Schedule Choice: <strong>${escapeHtml(inquiry.desiredTimeline)}</strong><br>
              Notes: <em>${escapeHtml(inquiry.notes || 'Submitted via training-page')}</em>
            </div>
          </div>
          ` : `
          <div class="field">
            <div class="label">Budget & Timeline</div>
            <div class="value">
              Budget: <strong>${escapeHtml(inquiry.budgetRange)}</strong><br>
              Timeline: <strong>${escapeHtml(inquiry.desiredTimeline)}</strong>
            </div>
          </div>
          `}

          <div class="field">
            <div class="label">${isWaitlist ? 'What They Want to Build' : 'Project Brief'}</div>
            <div class="message-box">${escapeHtml(inquiry.message)}</div>
          </div>

          <a href="mailto:${escapeHtml(inquiry.email)}?subject=${isWaitlist ? 'Re:%20JahzBuilds%20Academy%20Waitlist%20Application' : 'Re:%20Your%20JahzBuilds%20Project%20Inquiry'}" class="cta-btn">
            Reply to ${escapeHtml(inquiry.name)}
          </a>
        </div>
      </body>
      </html>
    `;

    return this.sendViaBrevo({
      to: [{ email: env.ADMIN_NOTIFICATION_EMAIL, name: 'Jahsmine Aninta' }],
      replyTo: { email: inquiry.email, name: inquiry.name },
      subject,
      htmlContent
    });
  }

  /**
   * Send confirmation receipt to prospective client or waitlist applicant
   */
  static async sendProspectConfirmation(inquiry) {
    const isWaitlist = inquiry.serviceInterest === 'TRAINING_WAITLIST' || inquiry.notes?.includes('training-page');

    const subject = isWaitlist
      ? `You're on the waitlist for JahzBuilds Academy!`
      : `Thank you for reaching out to JahzBuilds`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #0F172A; background-color: #F8FAFC; margin: 0; padding: 24px; }
          .card { background: #FFFFFF; border-radius: 8px; border: 1px solid #E2E8F0; padding: 32px; max-width: 600px; margin: 0 auto; }
          .brand { font-size: 18px; font-weight: 700; color: #0F172A; margin-bottom: 24px; }
          .brand span { color: #2563EB; }
          .badge-orange { display: inline-block; background: #FFEDD5; color: #C2410C; padding: 3px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; margin-left: 8px; }
          h2 { color: #0F172A; margin-top: 0; font-size: 20px; }
          p { font-size: 15px; color: #334155; margin-bottom: 16px; }
          .summary { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 16px; margin: 20px 0; font-size: 14px; }
          .sign-off { margin-top: 28px; border-top: 1px solid #E2E8F0; padding-top: 20px; font-size: 14px; color: #64748B; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="brand">Jahz<span>Builds</span> ${isWaitlist ? '<span class="badge-orange">Academy</span>' : ''}</div>
          <h2>${isWaitlist ? `You're on the waitlist, ${escapeHtml(inquiry.name)}!` : `Thanks for getting in touch, ${escapeHtml(inquiry.name)}!`}</h2>
          
          ${isWaitlist ? `
          <p>Thank you for applying for the inaugural live cohort of <strong>JahzBuilds Academy</strong>. I have received your application and what you want to build.</p>
          <p>As a waitlist member, you will receive:</p>
          <ul style="font-size: 14px; color: #334155; line-height: 1.8; margin-bottom: 20px; padding-left: 20px;">
            <li>First access to confirmed cohort launch dates and schedule options</li>
            <li>Detailed curriculum breakdown and tools preparation guide</li>
            <li>Early-bird enrolment access before public release</li>
          </ul>
          <p>I am reviewing applications and will email you as soon as cohort enrolment officially opens.</p>
          ` : `
          <p>I have received your project inquiry and am reviewing the details you shared.</p>
          <p>You can expect a direct personal response from me within <strong>24 business hours</strong> to discuss your goals, scope, and potential next steps.</p>

          <div class="summary">
            <strong>Inquiry Summary:</strong><br>
            • Service: ${escapeHtml(inquiry.serviceInterest)}<br>
            • Estimated Budget: ${escapeHtml(inquiry.budgetRange)}<br>
            • Timeline: ${escapeHtml(inquiry.desiredTimeline)}
          </div>

          <p>If you have any supplementary materials (wireframes, design files, or specifications), simply reply directly to this email.</p>
          `}

          <div class="sign-off">
            <strong>Jahsmine Aninta</strong><br>
            ${isWaitlist ? 'Lead Instructor & Founder' : 'Senior Full-Stack Engineer & Product Builder'}<br>
            <a href="${escapeHtml(env.CLIENT_URL)}" style="color: #2563EB;">${escapeHtml((() => { try { return new URL(env.CLIENT_URL).hostname; } catch { return 'jahzbuilds.com'; } })())}</a>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendViaBrevo({
      to: [{ email: inquiry.email, name: inquiry.name }],
      replyTo: { email: env.ADMIN_NOTIFICATION_EMAIL, name: 'Jahsmine Aninta' },
      subject,
      htmlContent
    });
  }

  /**
   * Internal dispatcher targeting Brevo v3 REST API
   */
  static async sendViaBrevo({ to, replyTo, subject, htmlContent }) {
    if (!env.BREVO_API_KEY || env.BREVO_API_KEY.includes('your_brevo')) {
      console.log(`[Dev Email Simulation] To: ${to[0].email} | Subject: "${subject}"`);
      return { success: true, simulated: true };
    }

    try {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'api-key': env.BREVO_API_KEY,
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          sender: {
            name: env.BREVO_SENDER_NAME,
            email: env.BREVO_SENDER_EMAIL
          },
          to,
          replyTo,
          subject,
          htmlContent
        })
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Brevo HTTP ${response.status}: ${errorData}`);
      }

      const result = await response.json();
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('[EmailService] Failed to send email via Brevo:', error.message);
      throw error;
    }
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
