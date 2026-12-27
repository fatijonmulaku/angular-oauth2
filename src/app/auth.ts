import { inject, Injectable, signal } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { authConfig } from './auth.config';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly oauth = inject(OAuthService);

  readonly failed = signal(false);

  /** Runs before the app renders. If the URL contains `?code=...`, trades the code for tokens. */
  async init() {
    this.oauth.configure(authConfig);
    try {
      await this.oauth.loadDiscoveryDocumentAndTryLogin();
    } catch (error) {
      // Not rethrown: a rejected app initializer would leave the user with a blank page.
      console.error('OAuth login failed', error);
      // The library stores the access token before it checks the ID token, so drop it (true = local only).
      this.oauth.logOut(true);
      this.failed.set(true);
    }
  }

  /** Leaves the app and opens the auth server's login page. */
  async login() {
    if (this.failed()) {
      // The server may have been down at startup, and its login URL comes from this document.
      await this.oauth.loadDiscoveryDocument();
    }
    this.oauth.initCodeFlow();
  }

  /** Deletes the local tokens and ends the session at the auth server. */
  logout() {
    this.oauth.logOut();
  }

  isLoggedIn() {
    return this.oauth.hasValidAccessToken();
  }

  accessToken() {
    return this.oauth.getAccessToken();
  }

  /** Who the user is, read from the ID token. */
  claims() {
    return this.oauth.getIdentityClaims();
  }
}
