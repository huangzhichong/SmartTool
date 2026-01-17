// 邮件发送工具
// 这里可以根据实际需求集成邮件服务提供商
// 例如: SendGrid, Mailgun, AWS SES, 或 SMTP

export interface EmailOptions {
  to: string
  subject: string
  template: string
  data?: Record<string, any>
}

export async function sendEmail(options: EmailOptions) {
  // TODO: 集成实际的邮件发送服务
  // 示例代码使用 SendGrid:
  /*
  import sgMail from '@sendgrid/mail'
  sgMail.setApiKey(process.env.SENDGRID_API_KEY!)
  
  const msg = {
    to: options.to,
    from: process.env.SMTP_FROM!,
    subject: options.subject,
    templateId: getTemplateId(options.template),
    dynamicTemplateData: options.data,
  }
  
  await sgMail.send(msg)
  */
  
  console.log(`Sending email to ${options.to} with template ${options.template}`)
  
  // 模拟发送成功
  return {
    success: true,
    messageId: `msg_${Date.now()}`,
  }
}

function getTemplateId(template: string): string {
  const templates: Record<string, string> = {
    welcome: process.env.SENDGRID_WELCOME_TEMPLATE_ID!,
    reset: process.env.SENDGRID_RESET_TEMPLATE_ID!,
    notification: process.env.SENDGRID_NOTIFICATION_TEMPLATE_ID!,
  }
  
  return templates[template] || template
}
