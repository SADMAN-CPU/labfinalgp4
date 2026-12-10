
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

function Register() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  // Handle input changes
  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

  };


  // Register function
  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    if (
      formData.password !== formData.confirmPassword
    ) {

      setError("Passwords do not match");

      return;
    }

    if (formData.password.length < 8) {

      setError("Password must be at least 8 characters");

      return;
    }

    try {

      setLoading(true);

      await api.post("/auth/register", {

        name: formData.name,

        email: formData.email.trim().toLowerCase(),

        password: formData.password

      });

      alert("Registration successful! Please login.");

      navigate("/login");

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="auth-container">

      <div className="auth-card">

        <h1>Create Account</h1>

        <p>Helpdesk Ticketing System</p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
            required
          />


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
            placeholder="Minimum 8 characters"
            value={formData.password}
            onChange={handleChange}
            minLength="8"
            required
          />


          <label>Confirm Password</label>

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />


          <button type="submit" disabled={loading}>

            {loading ? "Creating Account..." : "Register"}

          </button>

        </form>

        <p>
          Already have an account?

          <Link to="/login"> Login</Link>
        </p>

      </div>

    </div>

  );

}

export default Register;
