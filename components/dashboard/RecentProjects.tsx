import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { formatAmountWithSymbol } from '@/lib/utils'

interface RecentProject {
  id: string
  projectNumber: string
  name: string
  managerName: string
  status: string
  budget: number
  actualCost: number
  createdAt: Date
}

interface RecentProjectsProps {
  projects: RecentProject[]
}

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'info'> = {
  '未审批': 'warning',
  '立项通过': 'info',
  '建设中': 'success',
  '完成': 'default',
}

export default function RecentProjects({ projects }: RecentProjectsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>最近项目</CardTitle>
      </CardHeader>
      <CardContent>
        {projects.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-center">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                暂无项目数据
              </p>
            </div>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>项目编号</TableHead>
                <TableHead>项目名称</TableHead>
                <TableHead>项目经理</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>立项预算</TableHead>
                <TableHead>实际成本</TableHead>
                <TableHead>创建时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.projectNumber}</TableCell>
                  <TableCell>{project.name}</TableCell>
                  <TableCell>{project.managerName}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[project.status] || 'default'}>
                      {project.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {formatAmountWithSymbol(project.budget)}
                  </TableCell>
                  <TableCell>
                    {formatAmountWithSymbol(project.actualCost)}
                  </TableCell>
                  <TableCell>
                    {new Date(project.createdAt).toLocaleDateString('zh-CN')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
