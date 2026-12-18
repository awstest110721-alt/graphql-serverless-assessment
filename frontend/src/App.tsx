
import Users from "./users";
import "./App.css";

function App() {
  const services = [
    { name: "AWS Lambda", description: "Serverless Functions", status: "Pending", icon: "⚡" },
    { name: "ECS Fargate", description: "Private GraphQL Server", status: "Pending", icon: "🐳" },
    { name: "Amazon RDS", description: "PostgreSQL Database", status: "Pending", icon: "🗄️" },
    { name: "API Gateway", description: "GraphQL API Endpoint", status: "Pending", icon: "🔗" },
    { name: "CloudFront + S3", description: "Frontend Hosting", status: "Pending", icon: "🌐" },
    { name: "GitHub Actions", description: "CI/CD Pipeline", status: "Pending", icon: "🚀" },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>☁️ CloudOps</h2>
        <p className="sidebar-label">MAIN MENU</p>
        <a className="active">▦ Dashboard</a>
        <a>⚡ Lambda Functions</a>
        <a>🔗 GraphQL API</a>
        <a>🗄️ Database</a>
        <a>🐳 ECS Services</a>
        <p className="sidebar-label">MANAGEMENT</p>
        <a>🚀 Deployments</a>
        <a>📊 Monitoring</a>
        <a>🔐 Security</a>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>Serverless Dashboard</h1>
            <p>GraphQL Architecture – AWS Project Assessment</p>
          </div>
          <span className="environment">● DEVELOPMENT</span>
        </header>

        <section className="welcome">
          <h2>Welcome to cloudOps Dashboard 👋</h2>
          <p>Monitor and manage your AWS Serverless GraphQL infrastructure.</p>
        </section>

        <section className="stats">
          <div className="stat-card">
            <span>Total Services</span>
            <h2>6</h2>
          </div>
          <div className="stat-card">
            <span>Active Services</span>
            <h2>0</h2>
          </div>
          <div className="stat-card">
            <span>Deployments</span>
            <h2>0</h2>
          </div>
          <div className="stat-card">
            <span>Environment</span>
            <h2>DEV</h2>
          </div>
        </section>

        <section className="services">
          <div className="section-heading">
            <h2>AWS Infrastructure</h2>
            <span>Project services</span>
          </div>

          <div className="service-grid">
            {services.map((service) => (
              <div className="service-card" key={service.name}>
                <div className="service-icon">{service.icon}</div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <span className="pending">{service.status}</span>
              </div>
            ))}
          </div>
        </section>

        {/* PostgreSQL Users from GraphQL API */}
        <section className="users-section">
          <Users />
        </section>

        <footer>
          CloudOps GraphQL Assessment | Built with React + TypeScript
        </footer>
      </main>
    </div>
  );
}

export default App;
