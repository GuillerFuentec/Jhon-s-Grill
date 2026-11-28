import { apiRequest } from "@/app/lib/api/client";

export const signUpService = {
  create: (data) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const logInService = {
  create: (data) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};