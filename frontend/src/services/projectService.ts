import api from "./api";
import { Project } from "../types/project";

export const getMyProjects = async () => {
    const response = await api.get<Project[]>(
        "/api/my-projects/"
    );

    return response.data;
};

export interface CreateProjectData {
  name: string;
  key: string;
  description: string;
  status: "PLANNING" | "ACTIVE" | "ON_HOLD";
    organization: number;
}

export const createProject = async (
  projectData: CreateProjectData
) => {
  const response = await api.post<Project>(
    "/api/projects/",
    projectData
  );

  return response.data;
};

export const getProjectDetails = async (projectId: number) => {
  const response = await api.get<Project>(
    `/api/projects/${projectId}/`
  );

  return response.data;
};

export interface ProjectMember {
  id: number;
  project: number;
  user: number;
  username: string;
  email: string;
  role: "MANAGER" | "MEMBER" | "REVIEWER";
  joined_at: string;
}

export const getProjectMembers = async (projectId: number) => {
  const response = await api.get<ProjectMember[]>(
    `/api/projects/${projectId}/members/`
  );

  return response.data;
};

export const addProjectMember = async (
  projectId: number,
  userId: number
) => {
  const response = await api.post(
    `/api/projects/${projectId}/members/`,
    {
      user: userId,
    }
  );

  return response.data;
};

export interface OrganizationMember {
  id: number;
  username: string;
  email: string;
}

export const searchOrganizationMembers = async (search: string) => {
  const response = await api.get<OrganizationMember[]>(
    `/api/accounts/organization-members/search/?search=${encodeURIComponent(search)}`
  );

  return response.data;
};

export const removeProjectMember = async (
  projectId: number,
  membershipId: number
) => {
  const response = await api.delete(
    `/api/${projectId}/members/${membershipId}/remove/`
  );

  return response.data;
};

export const updateProjectMemberRole = async (
  projectId: number,
  membershipId: number,
  role: "MEMBER" | "REVIEWER"
) => {
  const response = await api.patch(
    `/api/${projectId}/members/${membershipId}/role/`,
    { role }
  );

  return response.data;
};


export const transferProjectManager = async (
  projectId: number,
  newManagerId: number
) => {
  const response = await api.post(
    `/api/projects/${projectId}/transfer-manager/`,
    {
      new_manager_id: newManagerId,
    }
  );

  return response.data;
};


export const updateProjectStatus = async (
  projectId: number,
  status: "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED"
) => {
  const response = await api.patch(
    `/api/projects/${projectId}/status/`,
    { status }
  );

  return response.data;
};