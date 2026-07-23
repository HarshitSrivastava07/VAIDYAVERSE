import { AdminWorkspace } from '../../../components/AdminWorkspace';

interface DashboardSectionPageProps {
  params: { section?: string[] };
}

export default function DashboardSectionPage({ params }: DashboardSectionPageProps) {
  return <AdminWorkspace section={params.section?.join('/') ?? ''} />;
}
