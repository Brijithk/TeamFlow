import api from "./api";
import { Organization } from "../types/organization";
export const getMyOrganizations = async () => {
  const response = await api.get("/api/accounts/my-organizations/");

  console.log("My Organizations API:", response.data);

  return response.data;
};

export const inviteOrganizationMember = async (
  organizationId: number,
  email: string
) => {
  const response = await api.post("/api/accounts/organizations/invite/", {
    organization_id: organizationId,
    email: email,
  });

  return response.data;
};