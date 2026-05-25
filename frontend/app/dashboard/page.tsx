import Navbar from "@/app/components/Navbar";
import DashboardCard from "@/app/components/DashboardCard";

export default function DashboardPage() {
  return (
    <main className="dashboard-page">
      <Navbar />

      <section className="dashboard-content">
        <h1>Dashboard</h1>
        <p className="dashboard-subtitle">Welcome to your project workspace.</p>

        <div className="card-grid">
          <DashboardCard
            title="Projects"
            value="3"
            description="Active projects"
          />
          <DashboardCard
            title="Requirements"
            value="24"
            description="Tracked requirements"
          />
          <DashboardCard
            title="Pending Changes"
            value="5"
            description="Awaiting review"
          />
        </div>
      </section>
    </main>
  );
}