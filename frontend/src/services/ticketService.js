
import api from "./api";

const ticketService = {

  // F3: Create ticket
  createTicket: async (ticketData) => {
    const response = await api.post(
      "/tickets",
      ticketData
    );

    return response.data;
  },

  // F4: Get tickets based on logged-in user's role
  getMyTickets: async () => {
    const response = await api.get("/tickets");

    return response.data;
  },

  // F4: Get single ticket details
  getTicketById: async (id) => {
    const response = await api.get(
      `/tickets/${id}`
    );

    return response.data;
  }

};

export default ticketService;
