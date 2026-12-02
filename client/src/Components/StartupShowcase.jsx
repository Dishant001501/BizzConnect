
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

const showcaseStartups = [
    {
        id: 1,
        name: "Nexar Robotics",
        category: "AI & Robotics",
        location: "Pune, India",
        description: "Building intelligent automation for tomorrow.",
        image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=900",
    },
    {
        id: 2,
        name: "Finova",
        category: "Fintech",
        location: "Mumbai, India",
        description: "Making digital finance accessible to everyone.",
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900",
    },
    {
        id: 3,
        name: "GreenGrid",
        category: "CleanTech",
        location: "Ahmedabad, India",
        description: "Creating a cleaner and more sustainable future.",
        image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=900",
    },
    {
        id: 4,
        name: "MediCore",
        category: "HealthTech",
        location: "Bengaluru, India",
        description: "Transforming healthcare through technology.",
        image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900",
    },
    {
        id: 5,
        name: "CloudNest",
        category: "AI & SaaS",
        location: "Hyderabad, India",
        description: "Simplifying business with smarter cloud solutions.",
        image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900",
    },
    {
        id: 6,
        name: "AgroNext",
        category: "AgriTech",
        location: "Nashik, India",
        description: "Helping farmers grow with smarter technology.",
        image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900",
    },
];

function StartupShowcase() {
    const sliderRef = useRef(null);
    const groupRef = useRef(null);
    const dragRef = useRef(null);
    const hoveredCardRef = useRef(false);

    const [cursor, setCursor] = useState({ x: 0, y: 0 });
    const [cursorVisible, setCursorVisible] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [isCardHovered, setIsCardHovered] = useState(false);

    // ========================================
    // INFINITE AUTO SCROLL
    // ========================================

    useEffect(() => {
        const slider = sliderRef.current;
        const group = groupRef.current;

        if (!slider || !group) return;

        let animationFrame;
        let previousTime = 0;

        const speed = 45;

        const animate = (currentTime) => {
            if (!previousTime) previousTime = currentTime;

            const deltaTime = Math.min(currentTime - previousTime, 40);
            previousTime = currentTime;

            const groupWidth = group.offsetWidth;

            // Pause while hovering a card or dragging
            if (
                groupWidth > 0 &&
                !dragRef.current &&
                !hoveredCardRef.current
            ) {
                slider.scrollLeft += (speed * deltaTime) / 1000;

                // Seamless infinite loop
                if (slider.scrollLeft >= groupWidth) {
                    slider.scrollLeft -= groupWidth;
                }
            }

            animationFrame = requestAnimationFrame(animate);
        };

        animationFrame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrame);
    }, []);

    // ========================================
    // CARD HOVER
    // ========================================

    const handleCardEnter = () => {
        hoveredCardRef.current = true;
        setIsCardHovered(true);
    };

    const handleCardLeave = () => {
        hoveredCardRef.current = false;
        setIsCardHovered(false);
    };

    // ========================================
    // DRAG START
    // ========================================

    const handlePointerDown = (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;

        const slider = sliderRef.current;
        const group = groupRef.current;

        if (!slider || !group) return;

        const groupWidth = group.offsetWidth;

        if (!groupWidth) return;

        if (slider.scrollLeft < 1) {
            slider.scrollLeft += groupWidth;
        }

        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startScroll: slider.scrollLeft,
        };

        slider.setPointerCapture(event.pointerId);
        setIsDragging(true);
    };

    // ========================================
    // DRAG MOVE
    // ========================================

    const handlePointerMove = (event) => {
        const slider = sliderRef.current;
        const group = groupRef.current;
        const drag = dragRef.current;

        if (!slider || !group || !drag) return;

        const groupWidth = group.offsetWidth;
        const deltaX = event.clientX - drag.startX;

        let nextScroll = drag.startScroll - deltaX;

        const maxScroll = slider.scrollWidth - slider.clientWidth;

        if (nextScroll < 0) {
            nextScroll += groupWidth;
            dragRef.current.startScroll += groupWidth;
        } else if (nextScroll > maxScroll) {
            nextScroll -= groupWidth;
            dragRef.current.startScroll -= groupWidth;
        }

        slider.scrollLeft = nextScroll;
    };

    // ========================================
    // DRAG END
    // ========================================

    const handlePointerUp = (event) => {
        const slider = sliderRef.current;

        if (!dragRef.current) return;

        if (
            slider &&
            slider.hasPointerCapture(event.pointerId)
        ) {
            slider.releasePointerCapture(event.pointerId);
        }

        dragRef.current = null;
        setIsDragging(false);
    };

    // ========================================
    // CURSOR POSITION
    // ========================================

    const handleMouseMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();

        setCursor({
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        });
    };

    // ========================================
    // RENDER CARDS
    // ========================================

    const renderCards = (groupName) =>
        showcaseStartups.map((startup) => (
            <article
                className="showcase-card"
                key={`${groupName}-${startup.id}`}
                onMouseEnter={handleCardEnter}
                onMouseLeave={handleCardLeave}
            >
                <div className="showcase-image">
                    <img
                        src={startup.image}
                        alt={startup.name}
                        draggable="false"
                    />

                    <span className="showcase-category">
                        {startup.category}
                    </span>
                </div>

                <div className="showcase-card-content">
                    <div>
                        <span className="showcase-location">
                            {startup.location}
                        </span>

                        <h3>{startup.name}</h3>

                        <p>{startup.description}</p>
                    </div>

                    <a
                        href="#explore"
                        aria-label={`Explore ${startup.name}`}
                        draggable="false"
                        onClick={(event) => {
                            if (isDragging) event.preventDefault();
                        }}
                    >
                        <ArrowUpRight size={22} />
                    </a>
                </div>
            </article>
        ));

    // ========================================
    // JSX
    // ========================================

    return (
        <section
            className="startup-showcase"
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setCursorVisible(true)}
            onMouseLeave={() => {
                setCursorVisible(false);
                handleCardLeave();
            }}
        >
            <div className="showcase-heading">
                <div>
                    <span className="showcase-eyebrow">
                        THE NEXT GENERATION
                    </span>

                    <h2>
                        Startups worth <span>watching.</span>
                    </h2>
                </div>

                <p>
                    Meet the ambitious founders and innovative businesses
                    shaping India's future.
                </p>
            </div>

            <div
                className={`showcase-slider ${
                    isDragging ? "is-dragging" : ""
                } ${isCardHovered ? "is-card-hovered" : ""}`}
                ref={sliderRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onDragStart={(event) => event.preventDefault()}
            >
                <div className="showcase-track">
                    <div
                        className="showcase-group"
                        ref={groupRef}
                    >
                        {renderCards("first")}
                    </div>

                    <div
                        className="showcase-group"
                        aria-hidden="true"
                    >
                        {renderCards("second")}
                    </div>
                </div>
            </div>

            <div className="showcase-bottom">
                <span>DISCOVER WHAT'S NEXT</span>
                <span>DRAG TO EXPLORE ↗</span>
            </div>

            <div
                className={`showcase-cursor ${
                    cursorVisible ? "visible" : ""
                }`}
                style={{
                    left: `${cursor.x}px`,
                    top: `${cursor.y}px`,
                }}
            />
        </section>
    );
}

export default StartupShowcase;
