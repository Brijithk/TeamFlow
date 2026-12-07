import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createEmployee } from "../../services/authService";
import "./CreateEmployee.css";

function CreateEmployee() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await createEmployee(username, email);

      setSuccess("Employee account created. Activation is pending.");

      setTimeout(() => {
        navigate("/team");
      }, 2000);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        "Failed to create employee. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-employee-container">
      <h2>Create Employee</h2>
      <p>Add a new team member to your workspace.</p>

      <form onSubmit={handleSubmit}>
        <label>Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Employee"}
        </button>
      </form>
    </div>
  );
}

export default CreateEmployee;