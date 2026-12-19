
import { useEffect, useState } from "react";

const STORAGE_KEY = "bizzconnectBlogAppearance";

const DEFAULT_SETTINGS = {
    textSize: "standard",
    width: "standard",
};

const VALID_TEXT_SIZES = [
    "small",
    "standard",
    "large",
];

const VALID_WIDTHS = [
    "standard",
    "wide",
];

// Read saved preferences

function getSavedSettings() {
    if (typeof window === "undefined") {
        return { ...DEFAULT_SETTINGS };
    }

    try {
        const savedSettings =
            localStorage.getItem(STORAGE_KEY);

        if (!savedSettings) {
            return { ...DEFAULT_SETTINGS };
        }

        const parsed = JSON.parse(savedSettings);

        return {
            textSize: VALID_TEXT_SIZES.includes(
                parsed?.textSize
            )
                ? parsed.textSize
                : DEFAULT_SETTINGS.textSize,

            width: VALID_WIDTHS.includes(
                parsed?.width
            )
                ? parsed.width
                : DEFAULT_SETTINGS.width,
        };

    } catch {
        return { ...DEFAULT_SETTINGS };
    }
}

// Custom appearance hook

function useBlogAppearance() {

    const [settings, setSettings] = useState(
        getSavedSettings
    );

    // Save preferences automatically

    useEffect(() => {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(settings)
            );
        } catch {
            // Continue without persistent storage
        }
    }, [settings]);

    // Change text size

    const setTextSize = (textSize) => {
        if (!VALID_TEXT_SIZES.includes(textSize)) {
            return;
        }

        setSettings((previous) => ({
            ...previous,
            textSize,
        }));
    };

    // Change article width

    const setWidth = (width) => {
        if (!VALID_WIDTHS.includes(width)) {
            return;
        }

        setSettings((previous) => ({
            ...previous,
            width,
        }));
    };

    // Reset default preferences

    const resetAppearance = () => {
        setSettings({
            ...DEFAULT_SETTINGS,
        });
    };

    return {
        textSize: settings.textSize,
        width: settings.width,
        setTextSize,
        setWidth,
        resetAppearance,
    };
}

export default useBlogAppearance;
