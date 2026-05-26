import Navbar from "@/app/components/Navbar";
import DashboardCard from "@/app/components/DashboardCard";
import ArtifactTable from "@/app/components/ArtifactTable";

type ProjectDashboardPageProps = {
  params: {
    projectId: string;
  };
};

export default function ProjectDashboardPage({
  params,
}: ProjectDashboardPageProps) {
  return (
    <main className="dashboard-page">
      <Navbar />

      <section className="dashboard-content">
        <h1>Project Dashboard</h1>
        <p className="dashboard-subtitle">
          Viewing artifacts for project: {params.projectId}
        </p>

        <div className="card-grid">
          <DashboardCard title="Artifacts" value="24" description="Total artifacts" />
          <DashboardCard title="Artifact Types" value="5" description="Defined templates" />
          <DashboardCard title="High Priority" value="7" description="Need attention" />
          <DashboardCard title="Recently Changed" value="9" description="Updated this week" />
        </div>

        <ArtifactTable />
      </section>
    </main>
  );
}