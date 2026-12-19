import { useEffect } from "react";

import {
    useEditor,
    useEditorState,
    EditorContent,
} from "@tiptap/react";

import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";

import { TableKit } from "@tiptap/extension-table";

import {
    FileText,
    ClipboardPaste,
    LoaderCircle,
} from "lucide-react";

import BlogEditorToolbar from "./BlogEditorToolbar";

import "../Styles/BlogEditor.css";

// ========================================
// REUSABLE BLOG EDITOR
// ========================================

function BlogEditor({
    value = "",
    onChange,
    disabled = false,
}) {

    // ========================================
    // INITIALIZE TIPTAP EDITOR
    // ========================================

    const editor = useEditor({

        extensions: [

            StarterKit.configure({

                heading: {
                    levels: [1, 2, 3, 4, 5, 6],
                },

                link: {

                    openOnClick: false,

                    autolink: true,

                    linkOnPaste: true,

                    defaultProtocol: "https",

                    HTMLAttributes: {
                        target: "_blank",
                        rel: "noopener noreferrer",
                    },

                },

            }),

            // INLINE ARTICLE IMAGES

            Image.configure({

                inline: false,

                allowBase64: false,

                HTMLAttributes: {
                    loading: "lazy",
                },

            }),

            // TEXT ALIGNMENT

            TextAlign.configure({

                types: ["heading", "paragraph"],

                alignments: [
                    "left",
                    "center",
                    "right",
                    "justify",
                ],

                defaultAlignment: "left",

            }),

            // PLACEHOLDER

            Placeholder.configure({

                placeholder:
                    "Write your article here or paste formatted content...",

            }),

            // TABLE SUPPORT

            TableKit.configure({

                table: {
                    resizable: false,
                },

            }),

        ],

        content: value || "",

        editable: !disabled,

        immediatelyRender: false,

        editorProps: {

            attributes: {

                class: "blog-editor-content",

                "aria-label": "Article content",

                role: "textbox",

                "aria-multiline": "true",

            },

        },

        // SEND HTML TO PARENT FORM

        onUpdate: ({ editor }) => {

            const html = editor.isEmpty
                ? ""
                : editor.getHTML();

            onChange?.(html);

        },

    });

    // ========================================
    // WORD COUNT AND READING TIME
    // ========================================

    const editorStats = useEditorState({

        editor,

        selector: ({ editor }) => {

            if (!editor) {

                return {
                    words: 0,
                    characters: 0,
                    readingTime: 0,
                };

            }

            const text = editor
                .getText({
                    blockSeparator: " ",
                })
                .trim();

            const words = text
                ? text.split(/\s+/).length
                : 0;

            return {

                words,

                characters: text.length,

                readingTime:
                    words > 0
                        ? Math.ceil(words / 200)
                        : 0,

            };

        },

    });

    // ========================================
    // SYNC EXTERNAL CONTENT
    // Required when editing an existing blog
    // ========================================

    useEffect(() => {

        if (!editor) return;

        const incomingContent = value || "";

        const currentContent = editor.isEmpty
            ? ""
            : editor.getHTML();

        if (incomingContent !== currentContent) {

            editor.commands.setContent(
                incomingContent,
                {
                    emitUpdate: false,
                }
            );

        }

    }, [editor, value]);

    // ========================================
    // SYNC EDITABLE STATE
    // ========================================

    useEffect(() => {

        if (!editor) return;

        editor.setEditable(!disabled, false);

    }, [editor, disabled]);

    // ========================================
    // LOADING STATE
    // ========================================

    if (!editor) {

        return (

            <div className="blog-editor-loading">

                <LoaderCircle
                    size={25}
                    className="blog-editor-spinner"
                />

                <p>Initializing article editor...</p>

            </div>

        );

    }

    // ========================================
    // EDITOR UI
    // ========================================

    return (

        <section className="blog-editor-section">

            {/* EDITOR HEADER */}

            <div className="blog-editor-header">

                <div>

                    <h3>
                        <FileText size={18} />
                        Article Content
                    </h3>

                    <p>
                        Write, format or paste your complete article.
                    </p>

                </div>

                <span className="blog-editor-type">
                    Rich Text Editor
                </span>

            </div>

            {/* COPY PASTE INFORMATION */}

            <div className="blog-editor-paste-info">

                <ClipboardPaste
                    size={17}
                    strokeWidth={1.8}
                />

                <p>
                    Paste content directly from a webpage or document.
                    Supported headings, paragraphs, links, lists and
                    images will retain their formatting.
                </p>

            </div>

            {/* EDITOR CONTAINER */}

            <div
                className={`blog-editor-shell ${
                    disabled ? "blog-editor-disabled" : ""
                }`}
            >

                <BlogEditorToolbar
                    editor={editor}
                    disabled={disabled}
                />

                <EditorContent
                    editor={editor}
                    className="blog-editor-body"
                />

                {/* EDITOR FOOTER */}

                <div className="blog-editor-footer">

                    <span>
                        Article content
                    </span>

                    <div className="blog-editor-statistics">

                        <span>
                            {editorStats?.words || 0} words
                        </span>

                        <span className="blog-editor-stat-dot" />

                        <span>
                            {editorStats?.characters || 0} characters
                        </span>

                        <span className="blog-editor-stat-dot" />

                        <span>
                            {editorStats?.readingTime || 0} min read
                        </span>

                    </div>

                </div>

            </div>

        </section>

    );

}

export default BlogEditor;