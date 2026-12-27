import { JsonPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Auth } from './auth';
import { apiUrl } from './auth.config';

@Component({
  selector: 'app-profile',
  imports: [JsonPipe],
  template: `
    <h1>Profile</h1>

    <h2>Who you are (ID token)</h2>
    <pre>{{ claims | json }}</pre>

    <h2>What the protected API answered (access token)</h2>
    @if (api.error()) {
      <p role="alert">The API refused the request or is unreachable. Log in again.</p>
    } @else if (api.isLoading()) {
      <p>Loading…</p>
    } @else {
      <pre>{{ api.value() | json }}</pre>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile {
  protected readonly claims = inject(Auth).claims();
  protected readonly api = httpResource<unknown>(() => `${apiUrl}test`);
}
