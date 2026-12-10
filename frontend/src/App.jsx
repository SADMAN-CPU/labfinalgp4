
import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";


import ProtectedRoute from "./components/common/ProtectedRoute";

import { useAuth } from "./context/AuthContext";



function Dashboard() {

  const { user, logout } = useAuth();

  return (

    <div className="auth-container">

      <div className="auth-card">

        <h1>Login Successful!</h1>

        <p>Welcome, {user.name}</p>

        <p>Email: {user.email}</p>

        <p>Role: {user.role}</p>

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
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>

  );

}

export default App;
