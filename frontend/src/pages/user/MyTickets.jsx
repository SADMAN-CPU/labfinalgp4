
import {
  useCallback,
  useEffect,
  useState
} from "react";

import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import ticketService from "../../services/ticketService";

import TicketCard from "../../components/tickets/TicketCard";

function MyTickets() {

  const { user } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await ticketService.getMyTickets();

      console.log("Tickets API Response:", result);

      if (!Array.isArray(result.tickets)) {
        throw new Error("Invalid ticket response from server.");
      }

      setTickets(result.tickets.filter(Boolean));

    } catch (err) {
      console.error("Load tickets error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not load tickets."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const heading =
    user?.role === "admin"
      ? "All Tickets"
      : user?.role === "agent"
      ? "Assigned Tickets"
      : "My Tickets";

  return (
    <main className="ticket-page">

      <div className="ticket-page-header">

        <h1>{heading}</h1>

        {user?.role === "user" && (
          <Link to="/tickets/create">
            + Create Ticket
          </Link>
        )}

        <Link to="/">
          Dashboard
        </Link>

      </div>

      {loading && <p>Loading tickets...</p>}

      {error && (
        <div className="error-message">
          <p>{error}</p>

          <button onClick={loadTickets}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && tickets.length === 0 && (
        <p>No tickets found.</p>
      )}

      {!loading && !error && tickets.length > 0 && (
        <section className="ticket-list">

          {tickets.map((ticket) => (
            <TicketCard
              key={ticket._id}
              ticket={ticket}
            />
          ))}

        </section>
      )}

    </main>
  );
}

export default MyTickets;
