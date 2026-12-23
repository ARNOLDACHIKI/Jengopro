import { ProfessionalProfilePage } from '@/components/platform-pages'

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <ProfessionalProfilePage professionalId={id} />
}
