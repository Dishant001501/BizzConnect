
import { useEffect, useRef } from "react";
import { Mail, X, ArrowUpRight } from "lucide-react";

function EnquiryMessageModal({ enquiry, onClose }) {

    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog || !enquiry) return;

        if (!dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog.open) dialog.close();
        };
    }, [enquiry]);

    if (!enquiry) return null;

    const email = encodeURIComponent(
        enquiry.email
    ).replace(/%40/g, "@");

    const replyLink = `mailto:${email}?subject=${encodeURIComponent(
        `Re: ${enquiry.subject}`
    )}`;

    const receivedDate = new Date(
        enquiry.createdAt
    ).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
        timeZoneName: "short",
    });

    return (
        <dialog
            ref={dialogRef}
            className="enquiry-message-modal"
            aria-labelledby="enquiry-modal-title"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
        >

            <button
                type="button"
                className="enquiry-modal-close"
                onClick={onClose}
                aria-label="Close message"
            >
                <X size={21} />
            </button>

            <div className="enquiry-modal-icon">
                <Mail size={25} />
            </div>

            <h2 id="enquiry-modal-title">
                Enquiry Details
            </h2>

            <p className="enquiry-modal-description">
                View the complete message from the sender.
            </p>

            <div className="enquiry-details-grid">

                <div>
                    <span>Sender Name</span>
                    <strong>{enquiry.name}</strong>
                </div>

                <div>
                    <span>Email Address</span>
                    <strong>{enquiry.email}</strong>
                </div>

                <div>
                    <span>Subject</span>
                    <strong>{enquiry.subject}</strong>
                </div>

                <div>
                    <span>Received On</span>
                    <strong>{receivedDate}</strong>
                </div>

            </div>

            <div className="enquiry-message-content">
                <h3>Message</h3>
                <p>{enquiry.message}</p>
            </div>

            <div className="enquiry-modal-actions">

                <button
                    type="button"
                    className="enquiry-close-btn"
                    onClick={onClose}
                >
                    Close
                </button>

                <a
                    href={replyLink}
                    className="enquiry-reply-btn"
                >
                    <Mail size={16} />
                    Reply via Email
                    <ArrowUpRight size={16} />
                </a>

            </div>

        </dialog>
    );
}

export default EnquiryMessageModal;
