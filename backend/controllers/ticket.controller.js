
const Ticket = require("../models/Ticket");
const generateTicketCode = require("../utils/generateTicketCode");

const VALID_PRIORITIES = ["Low", "Medium", "High"];

// F3: Create Ticket
exports.createTicket = async (req, res) => {
  try {
    if (req.user.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Only users can create tickets."
      });
    }

    const {
      title,
      description,
      category,
      priority
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !priority
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, description, category and priority are required."
      });
    }

    if (!VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Priority must be Low, Medium or High."
      });
    }

    const code = await generateTicketCode();

    const ticket = await Ticket.create({
      code,
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      priority,
      created_by: req.user.id
    });

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate("created_by", "name email role")
      .populate("assigned_to", "name email role");

    return res.status(201).json({
      success: true,
      message: "Ticket created successfully.",
      ticket: populatedTicket
    });

  } catch (error) {
    console.error("Create ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not create ticket."
    });
  }
};


// F4: Get tickets according to user role
exports.getMyTickets = async (req, res) => {
  try {
    let filter;

    if (req.user.role === "admin") {
      filter = {};
    } else if (req.user.role === "agent") {
      filter = {
        assigned_to: req.user.id
      };
    } else {
      filter = {
        created_by: req.user.id
      };
    }

    const tickets = await Ticket.find(filter)
      .populate("created_by", "name email role")
      .populate("assigned_to", "name email role")
      .sort({ created_at: -1 });

    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets
    });

  } catch (error) {
    console.error("Get tickets error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve tickets."
    });
  }
};


// F4: Get ticket details with authorization
exports.getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate("created_by", "name email role")
      .populate("assigned_to", "name email role");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found."
      });
    }

    const currentUserId = String(req.user.id);

    const canView =
      req.user.role === "admin" ||

      (
        req.user.role === "user" &&
        String(ticket.created_by?._id) === currentUserId
      ) ||

      (
        req.user.role === "agent" &&
        String(ticket.assigned_to?._id || "") === currentUserId
      );

    if (!canView) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you are not allowed to view this ticket."
      });
    }

    return res.status(200).json({
      success: true,
      ticket
    });

  } catch (error) {

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID."
      });
    }

    console.error("Get ticket details error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve ticket."
    });
  }
};
