import Link from "next/link";
import Navbar from "@/app/components/Navbar";

const projects = [
  {
    id: "requirement-management-system",
    name: "Requirement Management System",
  },
  {
    id: "ai-verification-prototype",
    name: "AI Verification Prototype",
  },
  {
    id: "authentication-service",
    name: "Authentication Service",
  },
  {
    id: "artifact-tracking-demo",
    name: "Artifact Tracking Demo",
  },
];

export default function ProjectsPage() {
  return (
    <main className="dashboard-page">
      <Navbar />

      <section className="dashboard-content">
        <div className="page-header">
          <h1>Projects</h1>
          <p className="dashboard-subtitle">
            Select a project to open its artifact dashboard.
          </p>
        </div>

        <div className="project-panel">
          <h2>Your Projects</h2>

          <ul className="project-list">
            {projects.map((project) => (
              <li key={project.id}>
                <Link href={`/dashboard`} className="project-link">
                  {project.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}