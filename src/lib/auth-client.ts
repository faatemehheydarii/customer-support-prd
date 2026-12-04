"use client";
import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";

// Used by the login pages: authClient.signIn.username({ username, password })
export const authClient = createAuthClient({ plugins: [usernameClient()] });
