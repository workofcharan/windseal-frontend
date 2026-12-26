import { BranchInventoryView } from '@/views/branches/BranchInventoryView'

export default async function BranchInventoryPage({ params }: { params: Promise<{ branch: string }> }) {
  const { branch } = await params

  return <BranchInventoryView branch={branch} />
}
