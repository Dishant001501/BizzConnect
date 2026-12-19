
import { Eye, Mail } from "lucide-react";

function EnquiryTable({ enquiries = [], onView }) {

    const formatDate = (date) => {
        if (!date) return "—";

        const value = new Date(date);

        if (Number.isNaN(value.getTime())) return "—";

        return value.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    if (enquiries.length === 0) {
        return (
            <div className="enquiries-empty">
                <Mail size={38} />
                <h3>No enquiries found</h3>
                <p>No matching messages are available.</p>
            </div>
        );
    }

    return (
        <div className="enquiries-table-wrapper">

            <table className="enquiries-table">

                <thead>
                    <tr>
                        <th>Sender Name</th>
                        <th>Email Address</th>
                        <th>Subject</th>
                        <th>Received On</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>

                    {enquiries.map((enquiry) => (
                        <tr key={enquiry._id}>

                            <td>
                                <div className="enquiry-sender">

                                    <div className="enquiry-avatar">
                                        {(enquiry.name || "U")
                                            .trim()
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <strong>{enquiry.name}</strong>

                                </div>
                            </td>

                            <td>{enquiry.email}</td>

                            <td>
                                <span className="enquiry-subject">
                                    {enquiry.subject}
                                </span>
                            </td>

                            <td>
                                {formatDate(enquiry.createdAt)}
                            </td>

                            <td>
                                <button
                                    type="button"
                                    className="enquiry-view-btn"
                                    onClick={() => onView(enquiry)}
                                >
                                    <Eye size={15} />
                                    View Message
                                </button>
                            </td>

                        </tr>
                    ))}

                </tbody>

            </table>

        </div>
    );
}

export default EnquiryTable;
