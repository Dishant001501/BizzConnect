
import {
  Users,
  Globe2,
  Clock3,
  Tag,
  ArrowUpRight
} from "lucide-react";

import "../Styles/StartupCTA.css";

function StartupCTA() {
  const stats = [
    {
      icon: Users,
      number: "150K+",
      label: "Businesses & Partners"
    },
    {
      icon: Globe2,
      number: "28+ States",
      label: "Pan-India Network"
    },
    {
      icon: Clock3,
      number: "3 MIN",
      label: "Setup Time"
    },
    {
      icon: Tag,
      number: "ZERO",
      label: "Cost to Join"
    }
  ];

  return (
    <section className="startup-cta-section">
      <div className="startup-cta-container">

        <div className="startup-cta-content">

          <span className="startup-cta-badge">
            <span></span>
            YOUR BUSINESS. BIGGER OPPORTUNITIES.
          </span>

          <h2>
            Are you running or launching a
            <span> business in India?</span>
          </h2>

          <p>
            Get discovered by ambitious entrepreneurs, investors and
            businesses. Build connections and grow your presence
            across India's startup ecosystem.
          </p>

          <div className="startup-cta-actions">
            <a href="#list-business" className="cta-primary-btn">
              List Your Business Now
              <ArrowUpRight size={16} />
            </a>

            <a href="#contact" className="cta-secondary-btn">
              Schedule Enterprise Demo
            </a>
          </div>

        </div>

        <div className="startup-cta-stats">

          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <div className="cta-stat-card" key={index}>
                <div className="cta-stat-icon">
                  <Icon size={18} />
                </div>

                <h3>{stat.number}</h3>
                <p>{stat.label}</p>
              </div>
            );
          })}

        </div>

      </div>
    </section>
  );
}

export default StartupCTA;
