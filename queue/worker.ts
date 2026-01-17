import { emailQueue, processingQueue, notificationQueue } from './queue'
import { QueueName, addJobToQueue } from './queue'
import { sendEmail } from '@/lib/email'
import { processData } from '@/lib/processing'

// 邮件队列处理器
emailQueue.process(async (job) => {
  const { to, subject, template, data } = job.data
  
  console.log(`Processing email job ${job.id} to ${to}`)
  
  try {
    const result = await sendEmail({
      to,
      subject,
      template,
      data,
    })
    
    return { success: true, messageId: result.messageId }
  } catch (error) {
    throw new Error(`Failed to send email: ${error.message}`)
  }
})

// 数据处理队列处理器
processingQueue.process(5, async (job) => { // 5个并发
  const { task, data } = job.data
  
  console.log(`Processing data job ${job.id}: ${task}`)
  
  try {
    const result = await processData(task, data)
    return { success: true, result }
  } catch (error) {
    throw new Error(`Failed to process data: ${error.message}`)
  }
})

// 通知队列处理器
notificationQueue.process(async (job) => {
  const { userId, type, message } = job.data
  
  console.log(`Processing notification job ${job.id} for user ${userId}`)
  
  // 这里可以实现WebSocket推送或数据库存储
  return { success: true, delivered: true }
})

// 示例：添加任务到队列
export async function sendWelcomeEmail(email: string, name: string) {
  return addJobToQueue(QueueName.EMAIL, 'welcome-email', {
    to: email,
    subject: 'Welcome to Our Platform',
    template: 'welcome',
    data: { name },
  })
}

export async function processUserUpload(userId: string, fileData: any) {
  return addJobToQueue(QueueName.PROCESSING, 'user-upload', {
    task: 'process_upload',
    data: { userId, ...fileData },
  }, {
    priority: 1, // 高优先级
  })
}

// 启动worker
console.log('Queue worker started...')
console.log(`Environment: ${process.env.NODE_ENV}`)
