
import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

const TEXT_OPTIONS = [
    { value: "small", label: "Small" },
    { value: "standard", label: "Standard" },
    { value: "large", label: "Large" },
];

const WIDTH_OPTIONS = [
    { value: "standard", label: "Standard" },
    { value: "wide", label: "Wide" },
];

function BlogAppearance({
    textSize,
    width,
    onTextSizeChange,
    onWidthChange,
}) {
    const [isOpen, setIsOpen] = useState(false);

    const appearanceRef = useRef(null);
    const toggleRef = useRef(null);

    const panelId = useId();
    const textGroupId = useId();
    const widthGroupId = useId();

    // Close panel

    const closePanel = () => {
        setIsOpen(false);
        toggleRef.current?.focus();
    };

    // Outside click and Escape key

    useEffect(() => {
        if (!isOpen) return;

        const handleOutsideClick = (event) => {
            if (
                appearanceRef.current &&
                !appearanceRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleEscapeKey = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
                toggleRef.current?.focus();
            }
        };

        document.addEventListener(
            "pointerdown",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleEscapeKey
        );

        return () => {
            document.removeEventListener(
                "pointerdown",
                handleOutsideClick
            );

            document.removeEventListener(
                "keydown",
                handleEscapeKey
            );
        };
    }, [isOpen]);

    return (
        <div
            className="bd-appearance"
            ref={appearanceRef}
        >

            {/* APPEARANCE ICON */}

            <button
                ref={toggleRef}
                type="button"
                className={`bd-appearance-toggle ${
                    isOpen
                        ? "bd-appearance-toggle-active"
                        : ""
                }`}
                title={
                    isOpen
                        ? "Hide appearance"
                        : "Appearance"
                }
                aria-label={
                    isOpen
                        ? "Hide appearance settings"
                        : "Show appearance settings"
                }
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() =>
                    setIsOpen((previous) => !previous)
                }
            >

                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <circle cx="6" cy="17" r="4" />
                    <circle cx="18" cy="17" r="4" />
                    <path d="M10 17h4" />
                    <path d="M2 17V6c0-4 5-4 5 0" />
                    <path d="M22 17V6c0-4-5-4-5 0" />
                </svg>

            </button>

            {/* APPEARANCE DROPDOWN */}

            <div
                id={panelId}
                className="bd-appearance-panel"
                role="region"
                aria-label="Reading appearance settings"
                hidden={!isOpen}
            >

                {/* HEADER */}

                <div className="bd-appearance-header">

                    <h3>Appearance</h3>

                    <button
                        type="button"
                        className="bd-appearance-close"
                        onClick={closePanel}
                        aria-label="Hide appearance settings"
                    >
                        Hide
                    </button>

                </div>

                {/* TEXT SIZE */}

                <fieldset className="bd-appearance-group">

                    <legend>Text</legend>

                    <div className="bd-appearance-options">

                        {TEXT_OPTIONS.map((option) => (

                            <label
                                key={option.value}
                                className="bd-appearance-option"
                            >

                                <input
                                    type="radio"
                                    name={textGroupId}
                                    value={option.value}
                                    checked={
                                        textSize === option.value
                                    }
                                    onChange={() =>
                                        onTextSizeChange(
                                            option.value
                                        )
                                    }
                                />

                                <span>
                                    {option.label}
                                </span>

                            </label>

                        ))}

                    </div>

                </fieldset>

                {/* READING WIDTH */}

                <fieldset className="bd-appearance-group">

                    <legend>Width</legend>

                    <div className="bd-appearance-options">

                        {WIDTH_OPTIONS.map((option) => (

                            <label
                                key={option.value}
                                className="bd-appearance-option"
                            >

                                <input
                                    type="radio"
                                    name={widthGroupId}
                                    value={option.value}
                                    checked={
                                        width === option.value
                                    }
                                    onChange={() =>
                                        onWidthChange(
                                            option.value
                                        )
                                    }
                                />

                                <span>
                                    {option.label}
                                </span>

                            </label>

                        ))}

                    </div>

                </fieldset>

            </div>

        </div>
    );
}

export default BlogAppearance;
