import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: "http://localhost:8000",
  plugins: [jwtClient()],
});

export async function getAuthToken() {
  const { data, error } = await authClient.token();

  if (error) {
    throw new Error("Could not retrieve authentication token.");
  }

  return data?.token;
}

export const { signIn, signUp, useSession } = authClient;