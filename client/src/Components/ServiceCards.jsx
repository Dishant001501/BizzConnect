
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { useScroll, useTransform, motion } from "framer-motion";

const services = [
  {
    id: 1,
    title: "Discover Startups",
    description: "Explore innovative startups and their latest ideas.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=700",
    theme: "light",
  },
  {
    id: 2,
    title: "Business Growth",
    description: "Find businesses creating new opportunities.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=700",
    theme: "dark",
  },
  {
    id: 3,
    title: "Startup Stories",
    description: "Get inspired by founders and their journeys.",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=700",
    theme: "dark",
  },
  {
    id: 4,
    title: "Explore Innovation",
    description: "Discover new technologies and creative solutions.",
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=700",
    theme: "light",
  },
];

function ServiceCards() {
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-45%"]);

  return (
    <section className="services-section" ref={sectionRef}>
      <div className="services-heading">
        <h2>
          <span>Explore</span> Opportunities
        </h2>
        <p>
          Discover innovative businesses, inspiring ideas and
          opportunities from India's startup ecosystem.
        </p>
      </div>

      <div className="services-sticky">
        <motion.div className="services-grid" style={{ x }}>
          {services.map((service) => (
            <motion.article
              className={`service-card ${service.theme}`}
              key={service.id}
              whileHover={{ y: -10, scale: 1.02 }}
              transition={{ duration: 0.35 }}
            >
              <div className="service-card-image">
                <img src={service.image} alt={service.title} />
              </div>

              <div className="service-card-content">
                <h3>{service.title}</h3>
                <p>{service.description}</p>

                <div className="service-learn-more">
                  <span>
                    <ArrowUpRight size={21} />
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default ServiceCards;
