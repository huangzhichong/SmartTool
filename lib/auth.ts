import { compare, hash } from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { prisma } from './prisma'

const secretKey = process.env.JWT_SECRET!
const key = new TextEncoder().encode(secretKey)

export async function encrypt(payload: any) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key)
}

export async function decrypt(input: string): Promise<any> {
  const { payload } = await jwtVerify(input, key, {
    algorithms: ['HS256'],
  })
  return payload
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user || !(await compare(password, user.password))) {
    throw new Error('Invalid credentials')
  }

  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const session = await encrypt({ userId: user.id, expires })

  // 存储session到数据库
  await prisma.session.create({
    data: {
      userId: user.id,
      token: session,
      expiresAt: expires,
    },
  })

  return session
}

export async function logout() {
  const cookieStore = cookies()
  const session = cookieStore.get('session')?.value

  if (session) {
    await prisma.session.deleteMany({
      where: { token: session },
    })
  }

  cookieStore.delete('session')
}

export async function getCurrentUser() {
  const cookieStore = cookies()
  const session = cookieStore.get('session')?.value

  if (!session) return null

  try {
    const payload = await decrypt(session)
    
    // 验证session是否有效
    const validSession = await prisma.session.findFirst({
      where: {
        token: session,
        userId: payload.userId,
        expiresAt: { gt: new Date() },
      },
      include: { user: true },
    })

    if (!validSession) return null

    // 移除密码字段，并将realName映射为name
    const { password, realName, ...rest } = validSession.user
    return {
      ...rest,
      name: realName
    }
  } catch (error) {
    console.error('Failed to verify session:', error)
    return null
  }
}
