import { getCurrentUser } from '@/lib/auth'
import DashboardContent from './DashboardContent'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  return <DashboardContent user={user}>{children}</DashboardContent>
}
