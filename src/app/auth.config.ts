import { AuthConfig } from 'angular-oauth2-oidc';

const authServer = 'https://demo.duendesoftware.com';

/** The protected API ("resource server"). It only answers requests that carry an access token. Keep the final `/`. */
export const apiUrl = `${authServer}/api/`;

export const authConfig: AuthConfig = {
  // Who logs the user in. All other endpoints are discovered from this URL.
  issuer: authServer,
  // Who we are. No client secret: anything shipped to a browser is public, so PKCE protects the flow.
  clientId: 'interactive.public',
  // Where the auth server sends the user back with the one-time code.
  redirectUri: `${window.location.origin}/`,
  // Authorization Code flow. The library adds PKCE to it automatically.
  responseType: 'code',
  // What we ask permission for: identity (openid, profile, email) and access to the API (api).
  scope: 'openid profile email api',
};
