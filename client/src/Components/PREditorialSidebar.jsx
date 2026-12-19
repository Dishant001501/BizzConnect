
import {
    Lightbulb,
    Rocket,
    Network,
} from "lucide-react";

const editorialItems = [
    {
        id: "01",
        category: "Innovation",
        title: "Ideas that shape tomorrow.",
        description:
            "Discover emerging ideas, breakthrough innovations and businesses building the future.",
        icon: Lightbulb,
    },
    {
        id: "02",
        category: "Entrepreneurship",
        title: "Every founder has a story.",
        description:
            "Explore the journeys, challenges and achievements behind India's growing startup ecosystem.",
        icon: Rocket,
    },
    {
        id: "03",
        category: "Connection",
        title: "Building a connected ecosystem.",
        description:
            "Bringing founders, businesses and curious minds together through meaningful stories.",
        icon: Network,
    },
];

function PREditorialSidebar() {

    return (

        <aside className="pr-editorial-sidebar">

            {/* SIDEBAR HEADER */}

            <div className="pr-wire-heading">

                <h2>Beyond the headlines.</h2>

                <span>Our Purpose</span>

            </div>

            {/* EDITORIAL ITEMS */}

            <div className="pr-purpose-list">

                {editorialItems.map((item) => {

                    const Icon = item.icon;

                    return (

                        <article
                            className="pr-purpose-item"
                            key={item.id}
                        >

                            <div className="pr-purpose-icon">

                                <Icon
                                    size={23}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />

                            </div>

                            <div className="pr-purpose-content">

                                <span className="pr-purpose-label">

                                    {item.id} / {item.category}

                                </span>

                                <h3>{item.title}</h3>

                                <p>{item.description}</p>

                            </div>

                        </article>

                    );

                })}

            </div>

            {/* EDITORIAL SIGNATURE */}

            <div className="pr-editorial-signature">

                <h3>
                    Where ideas meet opportunity.
                </h3>

                <span>
                    THE BIZZCONNECT EDITORIAL
                </span>

            </div>

        </aside>

    );

}

export default PREditorialSidebar;
