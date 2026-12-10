import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function ResetPassword() {
  const { token } = useParams();
  const { logout } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const invalidLink = !/^[a-f0-9]{64}$/.test(token || "");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || invalidLink || message) return;

    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post(
        `/auth/reset-password/${encodeURIComponent(token)}`,
        { password }
      );

      logout();
      setPassword("");
      setConfirmPassword("");
      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to reset your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Reset Password</h1>

        {message ? (
          <div className="success-message" role="status">
            {message}
          </div>
        ) : (
          <>
            <p>Choose a new password with at least 8 characters.</p>

            {(invalidLink || error) && (
              <div className="error-message" role="alert">
                {invalidLink
                  ? "This reset link is invalid. Request a new link to continue."
                  : error}
              </div>
            )}

            {!invalidLink && (
              <form onSubmit={handleSubmit} aria-busy={loading}>
                <label htmlFor="new-password">New Password</label>
                <input
                  id="new-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={8}
                  disabled={loading}
                  required
                />

                <label htmlFor="confirm-password">Confirm New Password</label>
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={8}
                  disabled={loading}
                  required
                />

                <button type="submit" disabled={loading}>
                  {loading ? "Resetting Password..." : "Reset Password"}
                </button>
              </form>
            )}

            <p><Link to="/forgot-password">Request a new reset link</Link></p>
          </>
        )}

        <p><Link to="/login">Back to Login</Link></p>
      </div>
    </div>
  );
}

export default ResetPassword;
