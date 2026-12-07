import api from "./api";
export const getEmployees =async() =>{
    

    const response=await api.get('/api/accounts/employees/')
    return response.data
}

export const deactivateEmployee = async (employeeId: number) => {
  const response = await api.post(
    `/api/accounts/employees/${employeeId}/deactivate/`
  );

  return response.data;
};

export const reactivateEmployee = async (employeeId: number) => {
  const response = await api.post(
    `/api/accounts/employees/${employeeId}/reactivate/`
  );

  return response.data;
};

export const removeEmployee = async (employeeId: number) => {
  const response = await api.post(
    `/api/accounts/employees/${employeeId}/remove/`
  );

  return response.data;
};