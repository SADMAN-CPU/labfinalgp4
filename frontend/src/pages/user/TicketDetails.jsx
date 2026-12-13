
import { useEffect, useState } from "react";

import {
  Link,
  useLocation,
  useParams
} from "react-router-dom";

import ticketService from "../../services/ticketService";

function TicketDetails() {

  const { id } = useParams();
  const location = useLocation();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    ticketService.getTicketById(id)

      .then((result) => {
        if (active) {
          setTicket(result.ticket);
        }
      })

      .catch((err) => {

        if (active) {

          setError(
            err.response?.status === 403
              ? "403 Forbidden: You are not allowed to view this ticket."
              : err.response?.data?.message ||
                "Could not load ticket."
          );

        }

      })

      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };

  }, [id]);

  return (

    <main className="ticket-page">

      <p>
        <Link to="/tickets">
          ← Back to tickets
        </Link>
      </p>

      {location.state?.message && (
        <p className="success-message">
          {location.state.message}
        </p>
      )}

      {loading && <p>Loading ticket...</p>}

      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {ticket && (

        <article className="ticket-detail-card">

          <h1>{ticket.title}</h1>

          <p>
            <strong>Ticket Code:</strong>
            {" "}{ticket.code}
          </p>

          <p>
            <strong>Description:</strong>
            {" "}{ticket.description}
          </p>

          <p>
            <strong>Category:</strong>
            {" "}{ticket.category}
          </p>

          <p>
            <strong>Priority:</strong>
            {" "}{ticket.priority}
          </p>

          <p>
            <strong>Status:</strong>
            {" "}{ticket.status}
          </p>

          <p>
            <strong>Created by:</strong>
            {" "}{ticket.created_by?.name || "Unknown"}
          </p>

          <p>
            <strong>Assigned to:</strong>
            {" "}{ticket.assigned_to?.name || "Not assigned"}
          </p>

          <p>
            <strong>Created at:</strong>
            {" "}
            {new Date(ticket.created_at).toLocaleString()}
          </p>

        </article>
      )}

    </main>
  );
}

export default TicketDetails;
s