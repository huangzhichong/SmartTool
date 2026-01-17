import Queue from 'bull'
import Redis from 'ioredis'
import { prisma } from '@/lib/prisma'

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
}

// 创建Redis连接
const redis = new Redis(redisConfig)

// 定义队列
export enum QueueName {
  EMAIL = 'email',
  PROCESSING = 'processing',
  NOTIFICATION = 'notification',
}

// 创建队列实例
const createQueue = (name: QueueName) => {
  return new Queue(name, {
    redis: redisConfig,
    defaultJobOptions: {
      removeOnComplete: 100, // 保留最近100个完成的任务
      removeOnFail: 1000,    // 保留最近1000个失败的任务
      attempts: 3,           // 最大重试次数
      backoff: {
        type: 'exponential', // 指数退避
        delay: 1000,         // 初始延迟
      },
    },
  })
}

// 初始化队列
export const emailQueue = createQueue(QueueName.EMAIL)
export const processingQueue = createQueue(QueueName.PROCESSING)
export const notificationQueue = createQueue(QueueName.NOTIFICATION)

// 队列事件监听器
const setupQueueListeners = (queue: Queue.Queue) => {
  queue.on('completed', async (job, result) => {
    console.log(`Job ${job.id} completed with result:`, result)
    
    // 更新数据库任务状态
    await prisma.task.updateMany({
      where: { id: job.id },
      data: {
        status: 'COMPLETED',
        result: result as any,
        completedAt: new Date(),
      },
    })
  })

  queue.on('failed', async (job, error) => {
    console.error(`Job ${job.id} failed with error:`, error)
    
    // 更新数据库任务状态
    await prisma.task.updateMany({
      where: { id: job.id },
      data: {
        status: 'FAILED',
        error: error.message,
        attempts: job?.attemptsMade || 0,
      },
    })
  })

  queue.on('active', async (job) => {
    console.log(`Job ${job.id} is now active`)
    
    await prisma.task.updateMany({
      where: { id: job.id },
      data: {
        status: 'PROCESSING',
        startedAt: new Date(),
        attempts: job.attemptsMade,
      },
    })
  })
}

// 设置所有队列的监听器
[emailQueue, processingQueue, notificationQueue].forEach(setupQueueListeners)

// 添加任务到队列
export async function addJobToQueue<T>(
  queue: QueueName,
  jobName: string,
  data: T,
  options?: Queue.JobOptions
): Promise<Queue.Job> {
  const queueMap = {
    [QueueName.EMAIL]: emailQueue,
    [QueueName.PROCESSING]: processingQueue,
    [QueueName.NOTIFICATION]: notificationQueue,
  }

  const selectedQueue = queueMap[queue]
  
  // 创建数据库记录
  const task = await prisma.task.create({
    data: {
      name: jobName,
      data: data as any,
      status: 'PENDING',
      runAt: options?.delay ? new Date(Date.now() + options.delay) : new Date(),
    },
  })

  // 添加到队列
  const job = await selectedQueue.add(jobName, data, {
    ...options,
    jobId: task.id,
  })

  return job
}

// 关闭队列连接
export async function closeQueues() {
  await Promise.all([
    emailQueue.close(),
    processingQueue.close(),
    notificationQueue.close(),
    redis.quit(),
  ])
}
