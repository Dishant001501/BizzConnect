import { useEditorState } from "@tiptap/react";

import {
    Undo2,
    Redo2,
    Bold,
    Italic,
    Underline,
    Strikethrough,
    Code,
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,
    List,
    ListOrdered,
    Quote,
    Link2,
    Unlink,
    ImagePlus,
    Table2,
    Minus,
    Eraser,
    Plus,
    Trash2,
} from "lucide-react";

// ========================================
// REUSABLE TOOLBAR BUTTON
// ========================================

function ToolbarButton({
    icon: Icon,
    title,
    active = false,
    disabled = false,
    onClick,
}) {

    return (
        <button
            type="button"
            className={`blog-editor-tool ${
                active ? "blog-editor-tool-active" : ""
            }`}
            title={title}
            aria-label={title}
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={onClick}
        >
            <Icon size={17} strokeWidth={1.8} />
        </button>
    );

}

function ToolbarDivider() {
    return <span className="blog-editor-divider" />;
}

// ========================================
// URL VALIDATION
// ========================================

function isValidHttpsUrl(value) {

    try {

        const url = new URL(value);

        return url.protocol === "https:";

    } catch {

        return false;

    }

}

// ========================================
// EDITOR TOOLBAR
// ========================================

function BlogEditorToolbar({ editor, disabled = false }) {

    // TRACK EDITOR SELECTION AND FORMATTING

    const state = useEditorState({
        editor,

        selector: ({ editor }) => ({

            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            strike: editor.isActive("strike"),
            code: editor.isActive("code"),

            bulletList: editor.isActive("bulletList"),
            orderedList: editor.isActive("orderedList"),
            blockquote: editor.isActive("blockquote"),

            alignLeft: editor.isActive({
                textAlign: "left",
            }),

            alignCenter: editor.isActive({
                textAlign: "center",
            }),

            alignRight: editor.isActive({
                textAlign: "right",
            }),

            alignJustify: editor.isActive({
                textAlign: "justify",
            }),

            link: editor.isActive("link"),
            table: editor.isActive("table"),

            heading:
                [1, 2, 3, 4, 5, 6].find((level) =>
                    editor.isActive("heading", { level })
                ) || 0,

            canUndo: editor.can().undo(),
            canRedo: editor.can().redo(),

        }),
    });

    if (!state) return null;

    // ========================================
    // CHANGE HEADING
    // ========================================

    const handleHeading = (event) => {

        const level = Number(event.target.value);

        if (level === 0) {

            editor.chain().focus().setParagraph().run();

        } else {

            editor
                .chain()
                .focus()
                .setHeading({ level })
                .run();

        }

    };

    // ========================================
    // ADD OR UPDATE LINK
    // ========================================

    const handleLink = () => {

        const previousUrl =
            editor.getAttributes("link").href || "";

        if (editor.state.selection.empty && !previousUrl) {

            window.alert("Please select text before adding a link.");

            return;

        }

        const url = window.prompt(
            "Enter the HTTPS link:",
            previousUrl
        );

        if (url === null) return;

        const cleanUrl = url.trim();

        if (!cleanUrl) {

            editor
                .chain()
                .focus()
                .extendMarkRange("link")
                .unsetLink()
                .run();

            return;

        }

        if (!isValidHttpsUrl(cleanUrl)) {

            window.alert("Please enter a valid HTTPS URL.");

            return;

        }

        editor
            .chain()
            .focus()
            .extendMarkRange("link")
            .setLink({ href: cleanUrl })
            .run();

    };

    // ========================================
    // INSERT IMAGE FROM URL
    // ========================================

    const handleImage = () => {

        const url = window.prompt(
            "Enter the HTTPS image URL:"
        );

        if (url === null || !url.trim()) return;

        if (!isValidHttpsUrl(url.trim())) {

            window.alert("Please enter a valid HTTPS image URL.");

            return;

        }

        const alt = window.prompt(
            "Enter image description (alt text):",
            ""
        );

        editor
            .chain()
            .focus()
            .setImage({
                src: url.trim(),
                alt: alt || "",
            })
            .run();

    };

    // ========================================
    // TOOLBAR UI
    // ========================================

    return (

        <fieldset
            className="blog-editor-toolbar-fieldset"
            disabled={disabled}
            aria-label="Article formatting controls"
        >

            <div className="blog-editor-toolbar">

                {/* UNDO / REDO */}

                <ToolbarButton
                    icon={Undo2}
                    title="Undo"
                    disabled={!state.canUndo}
                    onClick={() =>
                        editor.chain().focus().undo().run()
                    }
                />

                <ToolbarButton
                    icon={Redo2}
                    title="Redo"
                    disabled={!state.canRedo}
                    onClick={() =>
                        editor.chain().focus().redo().run()
                    }
                />

                <ToolbarDivider />

                {/* HEADING SELECT */}

                <select
                    className="blog-editor-heading-select"
                    aria-label="Text style"
                    value={state.heading}
                    onChange={handleHeading}
                >
                    <option value={0}>Paragraph</option>
                    <option value={1}>Heading 1</option>
                    <option value={2}>Heading 2</option>
                    <option value={3}>Heading 3</option>
                    <option value={4}>Heading 4</option>
                    <option value={5}>Heading 5</option>
                    <option value={6}>Heading 6</option>
                </select>

                <ToolbarDivider />

                {/* TEXT FORMATTING */}

                <ToolbarButton
                    icon={Bold}
                    title="Bold"
                    active={state.bold}
                    onClick={() =>
                        editor.chain().focus().toggleBold().run()
                    }
                />

                <ToolbarButton
                    icon={Italic}
                    title="Italic"
                    active={state.italic}
                    onClick={() =>
                        editor.chain().focus().toggleItalic().run()
                    }
                />

                <ToolbarButton
                    icon={Underline}
                    title="Underline"
                    active={state.underline}
                    onClick={() =>
                        editor.chain().focus().toggleUnderline().run()
                    }
                />

                <ToolbarButton
                    icon={Strikethrough}
                    title="Strikethrough"
                    active={state.strike}
                    onClick={() =>
                        editor.chain().focus().toggleStrike().run()
                    }
                />

                <ToolbarButton
                    icon={Code}
                    title="Inline code"
                    active={state.code}
                    onClick={() =>
                        editor.chain().focus().toggleCode().run()
                    }
                />

                <ToolbarDivider />

                {/* TEXT ALIGNMENT */}

                <ToolbarButton
                    icon={AlignLeft}
                    title="Align left"
                    active={state.alignLeft}
                    onClick={() =>
                        editor.chain().focus().setTextAlign("left").run()
                    }
                />

                <ToolbarButton
                    icon={AlignCenter}
                    title="Align center"
                    active={state.alignCenter}
                    onClick={() =>
                        editor.chain().focus().setTextAlign("center").run()
                    }
                />

                <ToolbarButton
                    icon={AlignRight}
                    title="Align right"
                    active={state.alignRight}
                    onClick={() =>
                        editor.chain().focus().setTextAlign("right").run()
                    }
                />

                <ToolbarButton
                    icon={AlignJustify}
                    title="Justify"
                    active={state.alignJustify}
                    onClick={() =>
                        editor.chain().focus().setTextAlign("justify").run()
                    }
                />

                <ToolbarDivider />

                {/* LISTS AND QUOTES */}

                <ToolbarButton
                    icon={List}
                    title="Bullet list"
                    active={state.bulletList}
                    onClick={() =>
                        editor.chain().focus().toggleBulletList().run()
                    }
                />

                <ToolbarButton
                    icon={ListOrdered}
                    title="Numbered list"
                    active={state.orderedList}
                    onClick={() =>
                        editor.chain().focus().toggleOrderedList().run()
                    }
                />

                <ToolbarButton
                    icon={Quote}
                    title="Blockquote"
                    active={state.blockquote}
                    onClick={() =>
                        editor.chain().focus().toggleBlockquote().run()
                    }
                />

                <ToolbarDivider />

                {/* LINKS */}

                <ToolbarButton
                    icon={Link2}
                    title="Add or edit link"
                    active={state.link}
                    onClick={handleLink}
                />

                <ToolbarButton
                    icon={Unlink}
                    title="Remove link"
                    disabled={!state.link}
                    onClick={() =>
                        editor
                            .chain()
                            .focus()
                            .extendMarkRange("link")
                            .unsetLink()
                            .run()
                    }
                />

                {/* IMAGE */}

                <ToolbarButton
                    icon={ImagePlus}
                    title="Insert image from URL"
                    onClick={handleImage}
                />

                {/* TABLE */}

                <ToolbarButton
                    icon={Table2}
                    title="Insert table"
                    disabled={state.table}
                    onClick={() =>
                        editor
                            .chain()
                            .focus()
                            .insertTable({
                                rows: 3,
                                cols: 3,
                                withHeaderRow: true,
                            })
                            .run()
                    }
                />

                {/* HORIZONTAL LINE */}

                <ToolbarButton
                    icon={Minus}
                    title="Horizontal divider"
                    onClick={() =>
                        editor
                            .chain()
                            .focus()
                            .setHorizontalRule()
                            .run()
                    }
                />

                {/* CLEAR FORMATTING */}

                <ToolbarButton
                    icon={Eraser}
                    title="Clear text formatting"
                    onClick={() =>
                        editor
                            .chain()
                            .focus()
                            .unsetAllMarks()
                            .clearNodes()
                            .run()
                    }
                />

            </div>

            {/* TABLE EDITING CONTROLS */}

            {state.table && (

                <div className="blog-editor-table-tools">

                    <span>Table tools</span>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().addRowAfter().run()
                        }
                    >
                        <Plus size={14} />
                        Row
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().addColumnAfter().run()
                        }
                    >
                        <Plus size={14} />
                        Column
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().deleteRow().run()
                        }
                    >
                        <Minus size={14} />
                        Row
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().deleteColumn().run()
                        }
                    >
                        <Minus size={14} />
                        Column
                    </button>

                    <button
                        type="button"
                        className="blog-editor-delete-table"
                        onClick={() =>
                            editor.chain().focus().deleteTable().run()
                        }
                    >
                        <Trash2 size={14} />
                        Delete Table
                    </button>

                </div>

            )}

        </fieldset>

    );

}

export default BlogEditorToolbar;