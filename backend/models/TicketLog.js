
const mongoose = require("mongoose");

const ticketLogSchema = new mongoose.Schema(
  {
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true
    },

    changed_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    old_status: {
      type: String,
      required: true
    },

    new_status: {
      type: String,
      required: true
    },

    changed_at: {
      type: Date,
      default: Date.now
    }
  },
  {
    collection: "ticket_logs"
  }
);

module.exports = mongoose.model(
  "TicketLog",
  ticketLogSchema
);
