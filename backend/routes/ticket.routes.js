
const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");

const {
  createTicket,
  getMyTickets,
  getTicketById
} = require("../controllers/ticket.controller");

// All ticket routes require authentication
router.use(protect);

// F3
router.post("/", createTicket);

// F4
router.get("/", getMyTickets);

router.get("/:id", getTicketById);

module.exports = router;
