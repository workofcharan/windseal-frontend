import { BranchCustomersView } from '@/views/branches/BranchCustomersView'

export default async function BranchCustomersPage({ params }: { params: Promise<{ branch: string }> }) {
  const { branch } = await params

  return <BranchCustomersView branch={branch} />
}
