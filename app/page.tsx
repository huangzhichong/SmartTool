import { getCurrentUser } from '@/lib/auth'

export default async function Home() {
  const user = await getCurrentUser()

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
              欢迎使用 Next.js 全栈应用
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              企业级全栈开发环境，包含 PostgreSQL、Redis 和异步任务队列
            </p>
          </div>

          {user ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                欢迎, {user.name || user.email}!
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="text-gray-600 dark:text-gray-300">邮箱</span>
                  <span className="font-medium text-gray-900 dark:text-white">{user.email}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="text-gray-600 dark:text-gray-300">角色</span>
                  <span className="font-medium text-gray-900 dark:text-white">{user.role}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                请登录以继续
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                登录后可以访问更多功能
              </p>
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors">
                登录
              </button>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="text-4xl mb-4">🗄️</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                PostgreSQL
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                企业级关系型数据库，支持复杂查询和事务
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Redis
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                高性能内存数据库，用于缓存和消息队列
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                异步队列
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                基于 Bull 的任务队列，支持后台任务处理
              </p>
            </div>
          </div>

          <div className="mt-12 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
              🚀 快速开始
            </h3>
            <ul className="space-y-2 text-blue-800 dark:text-blue-200">
              <li>• 运行 <code className="bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">npm run docker:dev</code> 启动开发环境</li>
              <li>• 访问 <code className="bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">http://localhost:3000</code> 查看应用</li>
              <li>• 运行 <code className="bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">npm run prisma:studio</code> 管理数据库</li>
              <li>• 查看 README.md 了解更多详细信息</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  )
}
