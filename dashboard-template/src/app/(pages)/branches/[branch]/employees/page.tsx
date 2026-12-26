import { BranchEmployeesView } from '@/views/branches/BranchEmployeesView'

export default async function BranchEmployeesPage({ params }: { params: Promise<{ branch: string }> }) {
  const { branch } = await params

  return <BranchEmployeesView branch={branch} />
}
