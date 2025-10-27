import { supabase } from '@/lib/supabase'

export interface EmailTemplate {
  subject: string
  html: string
  text: string
}

export interface InvitationEmailData {
  familyName: string
  coupleName: string
  weddingDate: string
  venueName: string
  invitationUrl: string
  rsvpDeadline?: string
}

export interface RsvpConfirmationEmailData {
  familyName: string
  coupleName: string
  totalAttending: number
  weddingDate: string
  venueName: string
  venueAddress?: string
}

export class EmailService {
  
  /**
   * Generate invitation email template
   */
  static generateInvitationEmail(data: InvitationEmailData): EmailTemplate {
    const subject = `You're Invited! ${data.coupleName}'s Wedding`
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Georgia', serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; }
    .card { background: white; border-radius: 8px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 30px; }
    .couple-name { font-size: 32px; color: #be185d; font-weight: bold; margin: 20px 0; }
    .content { margin: 20px 0; }
    .details { background: #f9fafb; padding: 20px; border-radius: 6px; margin: 20px 0; }
    .detail-item { margin: 10px 0; }
    .label { font-weight: bold; color: #666; }
    .cta-button { 
      display: inline-block; 
      background: #be185d; 
      color: white !important; 
      padding: 15px 40px; 
      text-decoration: none; 
      border-radius: 6px; 
      font-weight: bold;
      margin: 20px 0;
    }
    .footer { text-align: center; margin-top: 30px; font-size: 14px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <h1 style="color: #be185d; font-size: 20px; margin: 0;">You're Invited!</h1>
        <div class="couple-name">${data.coupleName}</div>
        <p style="font-size: 18px; color: #666;">are getting married!</p>
      </div>
      
      <div class="content">
        <p>Dear ${data.familyName},</p>
        
        <p>We are delighted to invite you to celebrate our special day with us!</p>
        
        <div class="details">
          <div class="detail-item">
            <span class="label">Date:</span> ${data.weddingDate}
          </div>
          <div class="detail-item">
            <span class="label">Venue:</span> ${data.venueName}
          </div>
          ${data.rsvpDeadline ? `
          <div class="detail-item">
            <span class="label">Please RSVP by:</span> ${data.rsvpDeadline}
          </div>
          ` : ''}
        </div>
        
        <p style="text-align: center;">
          <a href="${data.invitationUrl}" class="cta-button">View Invitation & RSVP</a>
        </p>
        
        <p>Please click the button above to view the full invitation details and let us know if you can join us.</p>
        
        <p>We can't wait to celebrate with you!</p>
        
        <p style="margin-top: 30px;">
          With love,<br>
          <strong>${data.coupleName}</strong>
        </p>
      </div>
      
      <div class="footer">
        <p>This is your personal invitation link. Please do not share it with others.</p>
        <p>If you have any questions, please reply to this email.</p>
      </div>
    </div>
  </div>
</body>
</html>
    `.trim()
    
    const text = `
You're Invited!
${data.coupleName} are getting married!

Dear ${data.familyName},

We are delighted to invite you to celebrate our special day with us!

Wedding Details:
- Date: ${data.weddingDate}
- Venue: ${data.venueName}
${data.rsvpDeadline ? `- Please RSVP by: ${data.rsvpDeadline}` : ''}

View your invitation and RSVP here:
${data.invitationUrl}

Please click the link above to view the full invitation details and let us know if you can join us.

We can't wait to celebrate with you!

With love,
${data.coupleName}

---
This is your personal invitation link. Please do not share it with others.
If you have any questions, please reply to this email.
    `.trim()
    
    return { subject, html, text }
  }
  
  /**
   * Generate RSVP confirmation email template
   */
  static generateRsvpConfirmationEmail(data: RsvpConfirmationEmailData): EmailTemplate {
    const subject = `RSVP Confirmation - ${data.coupleName}'s Wedding`
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Georgia', serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; }
    .card { background: white; border-radius: 8px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 30px; }
    .confirmation-icon { font-size: 48px; color: #10b981; }
    .couple-name { font-size: 28px; color: #be185d; font-weight: bold; margin: 15px 0; }
    .content { margin: 20px 0; }
    .details { background: #f0fdf4; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #10b981; }
    .detail-item { margin: 10px 0; }
    .label { font-weight: bold; color: #666; }
    .footer { text-align: center; margin-top: 30px; font-size: 14px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <div class="confirmation-icon">✓</div>
        <h1 style="color: #10b981; font-size: 24px; margin: 10px 0;">RSVP Confirmed!</h1>
        <div class="couple-name">${data.coupleName}</div>
      </div>
      
      <div class="content">
        <p>Dear ${data.familyName},</p>
        
        <p>Thank you for your RSVP! We're ${data.totalAttending > 0 ? 'thrilled' : 'sorry'} to confirm that ${data.totalAttending > 0 ? `you'll be joining us` : 'you cannot attend'} for our special day.</p>
        
        ${data.totalAttending > 0 ? `
        <div class="details">
          <div class="detail-item">
            <span class="label">Number of Guests Attending:</span> ${data.totalAttending}
          </div>
          <div class="detail-item">
            <span class="label">Wedding Date:</span> ${data.weddingDate}
          </div>
          <div class="detail-item">
            <span class="label">Venue:</span> ${data.venueName}
          </div>
          ${data.venueAddress ? `
          <div class="detail-item">
            <span class="label">Address:</span> ${data.venueAddress}
          </div>
          ` : ''}
        </div>
        
        <p>We'll send you more details about the event as the date approaches.</p>
        ` : `
        <p>We'll miss you on our special day, but we understand. Thank you for letting us know.</p>
        `}
        
        <p>If you need to update your RSVP, you can do so by visiting your invitation link.</p>
        
        <p style="margin-top: 30px;">
          ${data.totalAttending > 0 ? "See you soon!" : "Thank you for your response,"}<br>
          <strong>${data.coupleName}</strong>
        </p>
      </div>
      
      <div class="footer">
        <p>This is an automated confirmation. Please save this email for your records.</p>
      </div>
    </div>
  </div>
</body>
</html>
    `.trim()
    
    const text = `
RSVP Confirmed!
${data.coupleName}

Dear ${data.familyName},

Thank you for your RSVP! We're ${data.totalAttending > 0 ? 'thrilled' : 'sorry'} to confirm that ${data.totalAttending > 0 ? `you'll be joining us` : 'you cannot attend'} for our special day.

${data.totalAttending > 0 ? `
RSVP Details:
- Number of Guests Attending: ${data.totalAttending}
- Wedding Date: ${data.weddingDate}
- Venue: ${data.venueName}
${data.venueAddress ? `- Address: ${data.venueAddress}` : ''}

We'll send you more details about the event as the date approaches.
` : `We'll miss you on our special day, but we understand. Thank you for letting us know.`}

If you need to update your RSVP, you can do so by visiting your invitation link.

${data.totalAttending > 0 ? "See you soon!" : "Thank you for your response,"}
${data.coupleName}

---
This is an automated confirmation. Please save this email for your records.
    `.trim()
    
    return { subject, html, text }
  }
  
  /**
   * Generate reminder email template
   */
  static generateReminderEmail(data: InvitationEmailData): EmailTemplate {
    const subject = `Reminder: Please RSVP for ${data.coupleName}'s Wedding`
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Georgia', serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; }
    .card { background: white; border-radius: 8px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 30px; }
    .couple-name { font-size: 28px; color: #be185d; font-weight: bold; margin: 15px 0; }
    .content { margin: 20px 0; }
    .reminder-box { background: #fef3c7; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #f59e0b; }
    .cta-button { 
      display: inline-block; 
      background: #be185d; 
      color: white !important; 
      padding: 15px 40px; 
      text-decoration: none; 
      border-radius: 6px; 
      font-weight: bold;
      margin: 20px 0;
    }
    .footer { text-align: center; margin-top: 30px; font-size: 14px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <h1 style="color: #f59e0b; font-size: 20px; margin: 0;">Friendly Reminder</h1>
        <div class="couple-name">${data.coupleName}</div>
      </div>
      
      <div class="content">
        <p>Dear ${data.familyName},</p>
        
        <p>We hope this message finds you well! We're reaching out because we haven't received your RSVP yet for our wedding.</p>
        
        <div class="reminder-box">
          ${data.rsvpDeadline ? `
          <p style="margin: 0; font-weight: bold;">Please RSVP by: ${data.rsvpDeadline}</p>
          ` : ''}
          <p style="margin: 10px 0 0 0;">We need to finalize our arrangements with the venue and caterers, so we'd really appreciate your response soon.</p>
        </div>
        
        <p>Wedding Details:</p>
        <ul>
          <li>Date: ${data.weddingDate}</li>
          <li>Venue: ${data.venueName}</li>
        </ul>
        
        <p style="text-align: center;">
          <a href="${data.invitationUrl}" class="cta-button">RSVP Now</a>
        </p>
        
        <p>If you've already responded, please disregard this reminder. If you have any questions or concerns, please don't hesitate to reach out.</p>
        
        <p style="margin-top: 30px;">
          With love,<br>
          <strong>${data.coupleName}</strong>
        </p>
      </div>
      
      <div class="footer">
        <p>If you have any questions, please reply to this email.</p>
      </div>
    </div>
  </div>
</body>
</html>
    `.trim()
    
    const text = `
Friendly Reminder
${data.coupleName}

Dear ${data.familyName},

We hope this message finds you well! We're reaching out because we haven't received your RSVP yet for our wedding.

${data.rsvpDeadline ? `Please RSVP by: ${data.rsvpDeadline}` : ''}

We need to finalize our arrangements with the venue and caterers, so we'd really appreciate your response soon.

Wedding Details:
- Date: ${data.weddingDate}
- Venue: ${data.venueName}

RSVP here: ${data.invitationUrl}

If you've already responded, please disregard this reminder. If you have any questions or concerns, please don't hesitate to reach out.

With love,
${data.coupleName}

---
If you have any questions, please reply to this email.
    `.trim()
    
    return { subject, html, text }
  }
  
  /**
   * Send email using Supabase Edge Function
   * This requires setting up a Supabase Edge Function with an email service
   */
  static async sendEmail(to: string, template: EmailTemplate): Promise<{ success: boolean; error?: string }> {
    try {
      // Call Supabase Edge Function to send email
      const { error } = await supabase.functions.invoke('send-email', {
        body: {
          to,
          subject: template.subject,
          html: template.html,
          text: template.text
        }
      })
      
      if (error) {
        console.error('Error sending email:', error)
        return { success: false, error: error.message }
      }
      
      return { success: true }
    } catch (error) {
      console.error('Error sending email:', error)
      return { success: false, error: 'Failed to send email' }
    }
  }
  
  /**
   * Send invitation email to a family
   */
  static async sendInvitationEmail(
    familyEmail: string,
    invitationData: InvitationEmailData
  ): Promise<{ success: boolean; error?: string }> {
    const template = this.generateInvitationEmail(invitationData)
    return this.sendEmail(familyEmail, template)
  }
  
  /**
   * Send RSVP confirmation email
   */
  static async sendRsvpConfirmationEmail(
    familyEmail: string,
    confirmationData: RsvpConfirmationEmailData
  ): Promise<{ success: boolean; error?: string }> {
    const template = this.generateRsvpConfirmationEmail(confirmationData)
    return this.sendEmail(familyEmail, template)
  }
  
  /**
   * Send reminder email to a family
   */
  static async sendReminderEmail(
    familyEmail: string,
    reminderData: InvitationEmailData
  ): Promise<{ success: boolean; error?: string }> {
    const template = this.generateReminderEmail(reminderData)
    return this.sendEmail(familyEmail, template)
  }
}
