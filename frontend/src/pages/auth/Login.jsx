
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function Login() {

  const navigate = useNavigate();

  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  // Handle input
  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

  };


  // Login function
  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    try {

      setLoading(true);

      const response = await api.post("/auth/login", {

        email: formData.email.trim().toLowerCase(),

        password: formData.password

      });

      const { token, user } = response.data;

      if (!token || !user) {

        throw new Error("Invalid login response from server");

      }

      // Save JWT and user information
      login(token, user);

      navigate("/");

    } catch (err) {

      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed"
      );

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="auth-container">

      <div className="auth-card">

        <h1>Welcome Back</h1>

        <p>Login to Helpdesk Ticketing System</p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />


          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />


          <div className="forgot-link">

            <Link to="/forgot-password">
              Forgot Password?
            </Link>

          </div>


          <button type="submit" disabled={loading}>

            {loading ? "Logging in..." : "Login"}

          </button>

        </form>

        <p>
          Don't have an account?

          <Link to="/register"> Register</Link>
        </p>

      </div>

    </div>

  );

}

export default Login;
