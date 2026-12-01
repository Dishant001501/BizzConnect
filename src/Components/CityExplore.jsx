
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import "../Styles/CityExplore.css";

const cities = [
  { name: "Bengaluru", state: "Karnataka" },
  { name: "Mumbai", state: "Maharashtra" },
  { name: "New Delhi", state: "Delhi" },
  { name: "Gurugram", state: "Haryana" },
  { name: "Hyderabad", state: "Telangana" },
  { name: "Pune", state: "Maharashtra" },
  { name: "Chennai", state: "Tamil Nadu" },
  { name: "Ahmedabad", state: "Gujarat" },
  { name: "Surat", state: "Gujarat" },
  { name: "Jaipur", state: "Rajasthan" },
  { name: "Kolkata", state: "West Bengal" },
  { name: "Indore", state: "Madhya Pradesh" },
  { name: "Kochi", state: "Kerala" },
  { name: "Chandigarh", state: "Chandigarh" },
  { name: "Noida", state: "Uttar Pradesh" },
];

function CityExplore() {
  const [selectedCity, setSelectedCity] = useState("");

  return (
    <section className="city-explore-section">
      <div className="city-explore-container">

        <div className="city-explore-heading">
          <div>
            <span className="city-eyebrow">
              DISCOVER BY LOCATION
            </span>

            <h2>
              Explore Startups <span>by City.</span>
            </h2>

            <p>
              Discover innovative businesses and emerging startups
              from India's leading cities.
            </p>
          </div>

          <span className="city-count">
            15 CITIES
          </span>
        </div>

        <div className="city-grid">
          {cities.map((city) => (
            <button
              type="button"
              key={city.name}
              className={`city-card ${
                selectedCity === city.name ? "active" : ""
              }`}
              onClick={() => setSelectedCity(
                selectedCity === city.name ? "" : city.name
              )}
              aria-pressed={selectedCity === city.name}
            >
              <div className="city-card-text">
                <h3>{city.name}</h3>
                <span>{city.state}</span>
              </div>

              <ArrowUpRight className="city-arrow" size={18} />
            </button>
          ))}
        </div>

        {selectedCity && (
          <p className="city-selection">
            Selected location: <strong>{selectedCity}</strong>
          </p>
        )}

      </div>
    </section>
  );
}

export default CityExplore;
