import { createAuthClient } from 'better-auth/svelte';
import { adminClient, organizationClient, twoFactorClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
  baseURL: typeof window !== 'undefined' ? window.location.origin : '',
  plugins: [adminClient(), organizationClient(), twoFactorClient()]
});

export const { signIn, signOut, signUp, organization, twoFactor, admin } = authClient;
