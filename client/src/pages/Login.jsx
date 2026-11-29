import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/login.css";
import "../styles/global.css";
import { login } from "../utils/authApi.js";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setIsLoading(true);

    try {
      await login(username, password);
      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="login-page">
      <header className="login-header">
        <Link to="/" className="login-logo">
          Website Index
        </Link>
      </header>

      <main className="login-main">
        <Link to="/" className="login-back-button">
          ← Back to Home
        </Link>

        <section className="login-panel">
          <h1>Curator Login</h1>

          <form onSubmit={handleSubmit} className="login-form">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <button type="submit" disabled={isLoading}>
              {isLoading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          {message && <p className="login-message">{message}</p>}
        </section>
      </main>

      <footer className="login-footer">
        <Link to="/about">About</Link>
        <Link to="/contacts">Contacts</Link>
      </footer>
    </div>
  );
}
