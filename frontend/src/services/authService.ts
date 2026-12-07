import api from "./api";
export const loginUser = async(username:string,password:string) =>{

    const response =await api.post("/api/accounts/login/",{username,password})
    return response.data
}
export const logoutUser = async() => {
     const response=await api.post("/api/accounts/logout/")
     return response.data
}
export const getCsrfToken = async() =>{
      const response =await api.get("/api/accounts/csrf/")
      return response.data
}

export const getCurrentUser=async()=>{
     const response=await api.get("/api/accounts/me/")
     return response.data
}

export const registerUser= async(username:string,email:string,password:string)=>{
     const response=await api.post("/api/accounts/register/",{username,email,password})
     return response.data
}

export const createEmployee = async (
  username: string,
  email: string
) => {
  const response = await api.post("/api/accounts/team-members/create/", {
    username,
    email,
  });

  return response.data;
};

export const activateEmployee = async (
  token: string,
  password: string
) => {
  const response = await api.post(
    "/api/accounts/activate-account/",
    {
      token,
      password,
    }
  );

  return response.data;
};