
import { Link } from "react-router-dom";
import TicketForm from "../../components/tickets/TicketForm";

function CreateTicket() {
  return (
    <main className="ticket-page">

      <div className="ticket-page-header">
        <h1>Create a Ticket</h1>

        <Link to="/tickets">
          My Tickets
        </Link>
      </div>

      <p>
        Describe your issue and submit a support ticket.
      </p>

      <TicketForm />

    </main>
  );
}

export default CreateTicket;
