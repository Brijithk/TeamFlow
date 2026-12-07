import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import type { Employee } from "../../types/employee";
import { getEmployees, deactivateEmployee ,reactivateEmployee ,removeEmployee } from "../../services/employeeService";
import "./TeamMembers.css";

const TeamMembers: React.FC = () => {
  const [employeeList, setEmployeeList] = useState<Employee[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [deactivatingId, setDeactivatingId] = useState<number | null>(null);
  const navigate = useNavigate();
  const handleReactivate = async (employeeId: number) => {
  try {
    setDeactivatingId(employeeId);
    setError("");

    await reactivateEmployee(employeeId);
    await fetchEmployees();
  } catch (e) {
    console.error(e);
    setError("Failed to reactivate employee.");
  } finally {
    setDeactivatingId(null);
  }
};
  const fetchEmployees = async () => {
    try {
      setError("");
      setLoading(true);
      const response = await getEmployees();
      setEmployeeList(response);
    } catch (e) {
      console.log(e);
      setError("Failed to load team members.");
    } finally {
      setLoading(false);
    }
  };

const handleRemove = async (employeeId: number) => {
  const confirmed = window.confirm(
    "Are you sure you want to remove this employee from the workspace? Their historical tasks, comments, and activity records will be preserved."
  );

  if (!confirmed) return;

  try {
    setDeactivatingId(employeeId);
    setError("");

    await removeEmployee(employeeId);
    await fetchEmployees();
  } catch (e) {
    console.error(e);
    setError("Failed to remove employee.");
  } finally {
    setDeactivatingId(null);
  }
};

const handleDeactivate = async (employeeId: number) => {
  const confirmed = window.confirm(
    "Are you sure you want to deactivate this employee?"
  );

  if (!confirmed) return;

  try {
    setDeactivatingId(employeeId);
    setError("");

    await deactivateEmployee(employeeId);

    await fetchEmployees();
  } catch (e) {
    console.error(e);
    setError("Failed to deactivate employee.");
  } finally {
    setDeactivatingId(null);
  }
};


  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div className="tm-page">
      {/* Page Header */}
      <div className="tm-header">
        <div>
          <h1 className="tm-title">Team Members</h1>
          <p className="tm-subtitle">
            {loading
              ? "Loading team directory..."
              : `Total Members: ${employeeList.length}`}
          </p>
        </div>

        <div className="tm-header-actions">
          <button
            type="button"
            onClick={fetchEmployees}
            disabled={loading}
            className="tm-refresh-btn"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard/team/create")}
            className="tm-add-btn"
          >
            + Add Team Member
          </button>
        </div>
      </div>

      {error && (
        <div className="tm-alert-error" role="alert">
          {error}
        </div>
      )}

      {/* Main Content Card */}
      <section className="tm-card">
        {loading ? (
          <div className="tm-state-box">
            <p className="tm-state-text">Loading Employees...</p>
          </div>
        ) : employeeList.length === 0 ? (
          <div className="tm-state-box">
            <p className="tm-state-text">No employees found</p>
          </div>
        ) : (
          <div className="tm-table-wrapper">
            <table className="tm-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employeeList.map((emp) => {
                  const displayName = emp.username || "Member";

                  return (
                    <tr key={emp.id}>
                      <td>
                        <div className="tm-user-cell">
                          <span className="tm-avatar" aria-hidden="true">
                            {displayName.charAt(0).toUpperCase()}
                          </span>
                          <span className="tm-username">{displayName}</span>
                        </div>
                      </td>
                      <td className="tm-email-cell">{emp.email}</td>
                      <td>
                <span className={`tm-status tm-status-${emp.account_status.toLowerCase()}`}>
                  {emp.account_status.replace("_", " ")}
                </span>
              </td>
              <td>
  {emp.account_status === "ACTIVE" && (
    <button
      type="button"
      disabled={deactivatingId === emp.id}
      onClick={() => handleDeactivate(emp.id)}
    >
      {deactivatingId === emp.id ? "Deactivating..." : "Deactivate"}
    </button>
  )}
  {emp.account_status === "DEACTIVATED" && (
  <button
    type="button"
    disabled={deactivatingId === emp.id}
    onClick={() => handleReactivate(emp.id)}
  >
    {deactivatingId === emp.id ? "Processing..." : "Reactivate"}
  </button>
)}
<button
  type="button"
  disabled={deactivatingId === emp.id}
  onClick={() => handleRemove(emp.id)}
>
  {deactivatingId === emp.id ? "Processing..." : "Remove"}
</button>
</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default TeamMembers;