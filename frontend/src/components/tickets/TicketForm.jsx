
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import ticketService from "../../services/ticketService";

function TicketForm() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    priority: "Medium"
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async (event) => {

    event.preventDefault();

    setError("");
    setLoading(true);

    try {

      const result =
        await ticketService.createTicket(form);

      navigate(`/tickets/${result.ticket._id}`, {
        state: {
          message: `Ticket ${result.ticket.code} created successfully.`
        }
      });

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Ticket could not be created. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (

    <form
      className="ticket-form"
      onSubmit={handleSubmit}
    >

      {error && (
        <p className="error-message">{error}</p>
      )}

      <label>Title</label>

      <input
        type="text"
        name="title"
        value={form.title}
        onChange={handleChange}
        maxLength={120}
        required
      />

      <label>Description</label>

      <textarea
        name="description"
        value={form.description}
        onChange={handleChange}
        rows="5"
        required
      />

      <label>Category</label>

      <select
        name="category"
        value={form.category}
        onChange={handleChange}
        required
      >
        <option value="">Select a category</option>
        <option value="Technical Issue">
          Technical Issue
        </option>
        <option value="Account Problem">
          Account Problem
        </option>
        <option value="Software Request">
          Software Request
        </option>
        <option value="Network Issue">
          Network Issue
        </option>
        <option value="Other">
          Other
        </option>
      </select>

      <label>Priority</label>

      <select
        name="priority"
        value={form.priority}
        onChange={handleChange}
        required
      >
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <button
        type="submit"
        disabled={loading}
      >
        {loading ? "Creating..." : "Create Ticket"}
      </button>

    </form>
  );
}

export default TicketForm;
