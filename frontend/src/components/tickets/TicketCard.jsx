
import { Link } from "react-router-dom";

function TicketCard({ ticket }) {

  if (!ticket || typeof ticket !== "object") {
    return null;
  }

  const status = ticket.status || "Open";

  const statusClass = status
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <article className="ticket-card">

      <div className="ticket-card-heading">

        <h3>{ticket.title || "Untitled Ticket"}</h3>

        <span className={`status-badge status-${statusClass}`}>
          {status}
        </span>

      </div>

      <p>
        <strong>Code:</strong> {ticket.code || "N/A"}
      </p>

      <p>
        <strong>Category:</strong> {ticket.category || "N/A"}
      </p>

      <p>
        <strong>Priority:</strong> {ticket.priority || "N/A"}
      </p>

      {ticket.created_by?.name && (
        <p>
          <strong>Created by:</strong> {ticket.created_by.name}
        </p>
      )}

      {ticket.assigned_to?.name && (
        <p>
          <strong>Assigned to:</strong> {ticket.assigned_to.name}
        </p>
      )}

      {ticket._id && (
        <Link to={`/tickets/${ticket._id}`}>
          View details
        </Link>
      )}

    </article>
  );
}

export default TicketCard;
