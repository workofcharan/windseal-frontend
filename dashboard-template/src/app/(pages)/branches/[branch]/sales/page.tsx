import { BranchSalesView } from '@/views/branches/BranchSalesView'

export default async function BranchSalesPage({ params }: { params: Promise<{ branch: string }> }) {
  const { branch } = await params

  return <BranchSalesView branch={branch} />
}
