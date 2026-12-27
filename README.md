# OAuth 2.0 in Angular

A small Angular 21 app that logs in with OAuth 2.0 (Authorization Code flow with PKCE).

```bash
npm install
npm start
```

Open <http://localhost:4200> and click **Log in**. The login server is the public
[Duende demo server](https://demo.duendesoftware.com), so there is nothing to register. Its login
page shows the test users.

## Who is who

| OAuth 2.0 role       | In this project                                                        |
| -------------------- | ---------------------------------------------------------------------- |
| Resource owner       | You, the user                                                          |
| Client               | This Angular app                                                       |
| Authorization server | `demo.duendesoftware.com`: checks the password and gives out tokens    |
| Resource server      | `demo.duendesoftware.com/api/`: the API that only answers with a token |

## The flow, and where to find it

1. **Log in** opens the auth server's login page: `login()` in `src/app/auth.ts`
2. The auth server sends the user back with `?code=...`: `redirectUri` in `src/app/auth.config.ts`
3. The app trades the code for tokens before it renders: `init()` in `src/app/auth.ts`, called from
   `src/app/app.config.ts`
4. The guard checks for a token before opening a page: `src/app/auth-guard.ts`
5. The interceptor adds `Authorization: Bearer <token>` to API calls: `src/app/auth-interceptor.ts`

**PKCE** in one line: the app sends a hash of a random secret in step 1 and the secret itself in
step 3, so a stolen code is useless to anyone else.

**Access token or ID token?** The access token is for the API ("may do this"). That is OAuth 2.0. The
ID token is for the app ("this is Alice"). That is OpenID Connect, a layer on top of OAuth 2.0.

## Using your own login server

Change `issuer`, `clientId`, `scope` and `apiUrl` in `src/app/auth.config.ts`, and register
`http://localhost:4200/` as redirect and post-logout URL on that server (Auth0, Keycloak...).

## Good to know

- Tokens are kept in `sessionStorage`, so a script injected into the page (XSS) could read them. For
  sensitive apps, let a backend hold the tokens (the "BFF" pattern).
- There is no token refresh: after about an hour you log in again.

## Commands

`npm start`, `npm test`, `npm run build`
