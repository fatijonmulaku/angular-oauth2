import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Auth } from './auth';

@Component({
  selector: 'app-home',
  template: `
    <h1>OAuth 2.0 in Angular</h1>
    <p>
      You are <strong>{{ auth.isLoggedIn() ? 'logged in' : 'not logged in' }}</strong>.
    </p>
    <ol>
      <li>
        <strong>Log in</strong> sends you to the auth server. This app never sees your password.
      </li>
      <li>The auth server sends you back here with a one-time <code>code</code> in the URL.</li>
      <li>
        The app trades that code for an <strong>access token</strong>, before Angular renders.
      </li>
      <li>The <strong>guard</strong> lets you open the Profile page.</li>
      <li>The <strong>interceptor</strong> adds the token to each API request.</li>
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly auth = inject(Auth);
}
