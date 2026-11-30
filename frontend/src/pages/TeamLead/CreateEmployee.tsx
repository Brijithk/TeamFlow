import React, { useState } from "react";
import { useNavigate } from "react-router";
import { createEmployee } from "../../services/authService";
import "./CreateEmployee.css";
import { useEffect } from "react";
import { getMyOrganizations, inviteOrganizationMember } from "../../services/organizationService";
const CreateEmployee: React.FC = () => {
  const [email, setEmail] = useState("");
  const [organizationId, setOrganizationId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrganization = async () => {
      try {
        const organizations = await getMyOrganizations();

        if (organizations.length > 0) {
          setOrganizationId(organizations[0].id);
        } else {
          setError("No organization found for your account.");
        }
      } catch (e) {
        setError("Failed to load organization.");
      } finally {
        setPageLoading(false);
      }
    };

    fetchOrganization();
  }, []);

  const handleInvite = async () => {
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter an email address.");
      return;
    }

    if (!organizationId) {
      setError("Organization not found.");
      return;
    }

    setLoading(true);

    try {
      const response = await inviteOrganizationMember(
        organizationId,
        email.trim().toLowerCase()
      );

      setSuccess(`Invitation created successfully for ${email}.`);
      setEmail("");

      console.log("Invitation response:", response);
    } catch (e: any) {
      console.error("Invitation failed:", e);

      const responseData = e.response?.data;

      if (responseData) {
        if (typeof responseData === "string") {
          setError(responseData);
        } else if (responseData.detail) {
          setError(responseData.detail);
        } else {
          setError(JSON.stringify(responseData));
        }
      } else {
        setError("Failed to send invitation.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <div className="ce-page">Loading organization...</div>;
  }

  return (
    <div className="ce-page">
      <div className="ce-header">
        <div>
          <h1 className="ce-title">Invite Team Member</h1>
          <p className="ce-subtitle">
            Invite someone to join your workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="ce-back-btn"
        >
          ← Back
        </button>
      </div>

      <section className="ce-card">
        <form
          className="ce-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleInvite();
          }}
        >
          <div className="ce-field">
            <label htmlFor="ce-email" className="ce-label">
              Email <span className="ce-required">*</span>
            </label>

            <input
              id="ce-email"
              type="email"
              className="ce-input"
              placeholder="e.g., alex@teamflow.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              required
            />
          </div>

          {error && (
            <p className="ce-alert ce-alert-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="ce-alert ce-alert-success" role="status">
              {success}
            </p>
          )}

          <div className="ce-actions">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={loading}
              className="ce-cancel-btn"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !organizationId}
              className="ce-submit-btn"
            >
              {loading ? "Sending..." : "Send Invitation"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default CreateEmployee;

