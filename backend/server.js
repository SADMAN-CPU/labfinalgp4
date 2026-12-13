
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/auth.routes");
const ticketRoutes = require("./routes/ticket.routes"); // F3 and F4

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Helpdesk API is running"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Ticket routes (F3 and F4)
app.use("/api/tickets", ticketRoutes);

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5001;

    app.listen(PORT, (error) => {
      if (error) {
        console.error(
          "Server startup failed:",
          error.code === "EADDRINUSE"
            ? `Port ${PORT} is already in use. Choose an available PORT in backend/.env and update VITE_API_URL in frontend/.env to match.`
            : error.message
        );

        process.exit(1);
        return;
      }

      console.log(`Server running on port ${PORT}`);

      console.log(
        `API URL: http://localhost:${PORT}/api`
      );
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
