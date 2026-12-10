import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, FolderKanban, Users } from "lucide-react";
import {
  addProjectMember,
  getProjectDetails,
  getProjectMembers,
  searchOrganizationMembers,
  removeProjectMember,
  updateProjectMemberRole,
  transferProjectManager,
    updateProjectStatus,
} from "../../services/projectService";

import type { Project } from "../../types/project";

import "./ProjectDetails.css";


import type {
  ProjectMember,
  OrganizationMember,
} from "../../services/projectService";
const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
   const [userId, setUserId] = useState("");
const [addingMember, setAddingMember] = useState(false);
const [memberMessage, setMemberMessage] = useState("");
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [removingMemberId, setRemovingMemberId] = useState<number | null>(null);
const [searchResults, setSearchResults] = useState<OrganizationMember[]>([]);
const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
const [searching, setSearching] = useState(false);
const [membersLoading, setMembersLoading] = useState(true);

const handleStatusChange = async (
  newStatus: Project["status"]
) => {
  if (!id) return;

  try {
    const response = await updateProjectStatus(
      Number(id),
      newStatus
    );

    setProject((prev) =>
      prev ? { ...prev, status: response.status } : prev
    );
  } catch (error) {
    console.error("Failed to update project status:", error);
  }
};

const handleRemoveMember = async (membershipId: number) => {
  if (!id) return;

  const confirmed = window.confirm(
    "Are you sure you want to remove this member from the project?"
  );

  if (!confirmed) return;

  try {
    setRemovingMemberId(membershipId);

    await removeProjectMember(Number(id), membershipId);

    const updatedMembers = await getProjectMembers(Number(id));
    setMembers(updatedMembers);

  }
 catch (error: any) {
  console.error("Remove member error:", error);
  console.error("Response data:", error.response?.data);
  console.error("Status code:", error.response?.status);

  setMemberMessage("Unable to remove project member.");
}
  finally {
    setRemovingMemberId(null);
  }
};

const handleRoleChange = async (
  membershipId: number,
  role: "MEMBER" | "REVIEWER"
) => {
  if (!id) return;

  try {
    setMemberMessage("");

    await updateProjectMemberRole(
      Number(id),
      membershipId,
      role
    );

    const updatedMembers = await getProjectMembers(Number(id));
    setMembers(updatedMembers);

    setMemberMessage("Member role updated successfully!");
  } catch (error) {
    console.error("Unable to update member role:", error);
    setMemberMessage("Unable to update member role.");
  }
};
const handleTransferManager = async (newManagerId: number) => {
  if (!id) return;

  const confirmed = window.confirm(
    "Are you sure you want to transfer project management to this member?"
  );

  if (!confirmed) return;

  try {
    setMemberMessage("");

    await transferProjectManager(Number(id), newManagerId);

    const updatedMembers = await getProjectMembers(Number(id));
    setMembers(updatedMembers);

    setMemberMessage("Project manager transferred successfully!");
  } catch (error: any) {
    console.error("Failed to transfer project manager:", error);
    console.error("Response:", error.response?.data);

    setMemberMessage("Unable to transfer project manager.");
  }
};

   const handleAddMember = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!id || !selectedUserId) return;

  try {
    setAddingMember(true);
    setMemberMessage("");

    await addProjectMember(Number(id), selectedUserId);

    const updatedMembers = await getProjectMembers(Number(id));
    setMembers(updatedMembers);

    setSearchTerm("");
    setSelectedUserId(null);
    setSearchResults([]);

    setMemberMessage("Member added successfully!");
  } catch (error) {
    console.error("Unable to add member:", error);
    setMemberMessage("Unable to add member. Check whether this user is already a project member.");
  } finally {
    setAddingMember(false);
  }
};
useEffect(() => {
  if (searchTerm.trim().length < 2) {
    setSearchResults([]);
    return;
  }

  let cancelled = false;

  const timer = setTimeout(async () => {
    try {
      setSearching(true);

      const results = await searchOrganizationMembers(searchTerm);
     console.log("Search API response:", results);
console.log("Is response an array:", Array.isArray(results));
      if (!cancelled) {
        setSearchResults(results);
      }
    } catch (error) {
      console.error("User search failed:", error);

      if (!cancelled) {
        setSearchResults([]);
      }
    } finally {
      if (!cancelled) {
        setSearching(false);
      }
    }
  }, 300);

  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}, [searchTerm]);
  useEffect(() => {
    const loadProject = async () => {
      try {
        if (!id) {
          setError("Invalid project ID.");
          return;
        }

        const data = await getProjectDetails(Number(id));
        const membersData = await getProjectMembers(Number(id));

setProject(data);
setMembers(membersData);
     
      } catch (err) {
        console.error("Unable to load project:", err);
        setError("Unable to load project details.");
      } finally {
        setLoading(false);
          setMembersLoading(false);
      }
    };

    loadProject();
  }, [id]);

  if (loading) {
    return <div className="project-details-page">Loading project...</div>;
  }

  if (error || !project) {
    return (
      <div className="project-details-page">
        <p>{error || "Project not found."}</p>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="project-details-page">
      <button
        className="project-back-btn"
        onClick={() => navigate("/dashboard")}
      >
        <ArrowLeft size={18} />
        Back to Projects
      </button>

      <div className="project-details-header">
        <div className="project-details-icon">
          <FolderKanban size={28} />
        </div>

        <div>
          <span className="project-details-key">{project.key}</span>
          <h1>{project.name}</h1>
          <p>{project.description || "No description provided."}</p>
        </div>
      </div>

      <div className="project-details-info">
       <div>
  <span>Status</span>

  {(
    project.is_organization_admin ||
    project.role === "MANAGER"
  ) ? (
    <select
      value={project.status}
      onChange={(e) =>
        handleStatusChange(e.target.value as Project["status"])
      }
    >
      <option value="PLANNING">Planning</option>
      <option value="ACTIVE">Active</option>
      <option value="ON_HOLD">On Hold</option>
      <option value="COMPLETED">Completed</option>
      <option value="CANCELLED">Cancelled</option>
    </select>
  ) : (
    <strong>{project.status.replace(/_/g, " ")}</strong>
  )}
</div>

        <div>
          <span>Your Role</span>
          <strong>{project.role}</strong>
        </div>
      </div>


<section className="project-team-section">
  <div className="project-team-heading">
    <div>
      <h2>
        <Users size={20} />
        Team Members
      </h2>
      <p>{members.length} members in this project</p>
    </div>
  </div>

  {project?.role === "MANAGER" && (
    <form onSubmit={handleAddMember} className="add-member-form">
      <input
        type="text"
        placeholder="Search by username or email..."
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setSelectedUserId(null);
        }}
      />

      {searching && <p>Searching...</p>}

      {searchResults.length > 0 && (
        
        <div className="search-results">
          <p>Search results found: {searchResults.length}</p>
          {searchResults.map((user) => (
            <button
              type="button"
              key={user.id}
              onClick={() => {
                setSelectedUserId(user.id);
                setSearchTerm(user.username);
                setSearchResults([]);
              }}
            >
              <strong>{user.username}</strong>
              <span>{user.email}</span>
            </button>
          ))}
        </div>
      )}
   <p>
  Selected User ID: {selectedUserId ?? "No user selected"}
</p>
      <button
        type="submit"
        disabled={addingMember || !selectedUserId}
      >
        {addingMember ? "Adding..." : "Add Member"}
      </button>

      {memberMessage && <p>{memberMessage}</p>}
    </form>
  )}

  {membersLoading ? (
    <p>Loading team members...</p>
  ) : members.length === 0 ? (
    <p>No team members found.</p>
  ) : (
    <div className="project-members-list">
      {members.map((member) => (
        <div className="project-member-card" key={member.id}>
          <div className="project-member-avatar">
            {member.username.charAt(0).toUpperCase()}
          </div>

          <div className="project-member-info">
            <strong>{member.username}</strong>
            <span>{member.email}</span>
          </div>

          <span className="project-member-role">
            {member.role.replace(/_/g, " ")}
          </span>
          {project.is_organization_admin &&
  member.role !== "MANAGER" && (
    <button
      type="button"
      onClick={() => handleTransferManager(member.user)}
    >
      Transfer Manager
    </button>
  )}
{project.role === "MANAGER" &&
  member.role !== "MANAGER" && (
    <select
      value={member.role}
      onChange={(e) =>
        handleRoleChange(
          member.id,
          e.target.value as "MEMBER" | "REVIEWER"
        )
      }
    >
      <option value="MEMBER">Team Member</option>
      <option value="REVIEWER">Reviewer</option>
    </select>
  )}
{project.role === "MANAGER" &&
  member.role !== "MANAGER" && (
    <button
      type="button"
      disabled={removingMemberId === member.id}
      onClick={() => handleRemoveMember(member.id)}
    >
      {removingMemberId === member.id ? "Removing..." : "Remove"}
    </button>
  )}

        </div>
      ))}
    </div>
  )}
</section>


    </div>
  );
};

export default ProjectDetails;