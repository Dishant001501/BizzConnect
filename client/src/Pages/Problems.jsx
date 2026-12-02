
import { ArrowUpRight } from "lucide-react";
import "../Styles/Problems.css";

const problems = [
  {
    category: "B2B",
    number: "01",
    title: "Verified raw material suppliers.",
    description: "Small businesses struggle to find trusted suppliers.",
    theme: "lime"
  },
  {
    category: "LOGISTICS",
    number: "02",
    title: "High COD return losses.",
    description: "Businesses lose money because of frequent cash-on-delivery returns.",
    theme: "dark"
  },
  {
    category: "HEALTHCARE",
    number: "03",
    title: "Unified clinic health records.",
    description: "Patient records are scattered across different systems.",
    theme: "green"
  },
  {
    category: "FINTECH",
    number: "04",
    title: "Delayed MSME invoice payments.",
    description: "Small companies face cash flow problems due to late payments.",
    theme: "white"
  },
  {
    category: "HOUSING",
    number: "05",
    title: "Rental deposit disputes.",
    description: "Tenants and owners struggle with unclear rental agreements.",
    theme: "lime"
  },
  {
    category: "EDTECH",
    number: "06",
    title: "Practical town mentorship.",
    description: "Students in smaller towns lack career guidance.",
    theme: "dark"
  },
  {
    category: "RETAIL",
    number: "07",
    title: "Simple shop inventory tools.",
    description: "Local shops need easier ways to manage stock.",
    theme: "white"
  },
  {
    category: "FOOD",
    number: "08",
    title: "Affordable eco-packaging.",
    description: "Food businesses need affordable sustainable packaging.",
    theme: "lime"
  },
  {
    category: "HIRING",
    number: "09",
    title: "Fast worker verification.",
    description: "Employers need reliable worker verification.",
    theme: "dark"
  },
  {
    category: "EV",
    number: "10",
    title: "Highway charger availability.",
    description: "EV drivers need better access to highway charging.",
    theme: "lime"
  }
];

function Problems() {
  return (
    <main className="problems-page">
      <section className="problems-container">

        <div className="problems-heading">
          <div>
            <h1>
              TOP 10 <span>PROBLEMS</span>
            </h1>

            <p>
              Real-world challenges waiting for innovative solutions.
              Discover problems and find opportunities to build something meaningful.
            </p>
          </div>

          <div className="problems-count">
            <strong>10</strong>
            <span>OPPORTUNITIES</span>
          </div>
        </div>

        <div className="problems-grid">
          {problems.map((problem) => (
            <article
              className={`problem-card ${problem.theme}`}
              key={problem.number}
            >
              <div className="problem-card-top">
                <span className="problem-category">
                  {problem.category}
                </span>

                <span className="problem-number">
                  {problem.number}
                </span>
              </div>

              <div className="problem-card-content">
                <span className="problem-index">
                  #{problem.number} / STARTUP OPPORTUNITY
                </span>

                <h2>{problem.title}</h2>

                <p>{problem.description}</p>
              </div>

              <div className="problem-card-bottom">
                <span>EXPLORE THE OPPORTUNITY</span>
                <ArrowUpRight size={20} />
              </div>
            </article>
          ))}
        </div>

        <div className="problems-footer">
          <span>BHARAT STARTUP / PROBLEM DIRECTORY</span>
          <span>10 CHALLENGES. ENDLESS POSSIBILITIES.</span>
        </div>

      </section>
    </main>
  );
}

export default Problems;
