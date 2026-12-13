
import {
  Routes,
  Route,
  Navigate,
  Link
} from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

import ProtectedRoute from "./components/common/ProtectedRoute";

import { useAuth } from "./context/AuthContext";

import CreateTicket from "./pages/user/CreateTicket";
import MyTickets from "./pages/user/MyTickets";
import TicketDetails from "./pages/user/TicketDetails";


function Dashboard() {

  const { user, logout } = useAuth();

  return (

    <div className="auth-container">

      <div className="auth-card">

        <h1>Helpdesk Dashboard</h1>

        <p>Welcome, {user.name}</p>

        <p>Email: {user.email}</p>

        <p>Role: {user.role}</p>

        {user.role === "user" && (
          <p>
            <Link to="/tickets/create">
              Create a Ticket
            </Link>
          </p>
        )}

        <p>
          <Link to="/tickets">
            {user.role === "admin"
              ? "View All Tickets"
              : user.role === "agent"
              ? "View Assigned Tickets"
              : "My Tickets"}
          </Link>
        </p>

        <button onClick={logout}>
          Logout
        </button>

      </div>

    </div>
  );
}


function App() {

  return (

    <Routes>

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/reset-password/:token"
        element={<ResetPassword />}
      />

      <Route
        path="/reset-password"
        element={<ResetPassword />}
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tickets/create"
        element={
          <ProtectedRoute>
            <CreateTicket />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tickets"
        element={
          <ProtectedRoute>
            <MyTickets />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tickets/:id"
        element={
          <ProtectedRoute>
            <TicketDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;
