import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { OAuthService } from 'angular-oauth2-oidc';
import { App } from './app';
import { routes } from './app.routes';
import { Auth } from './auth';
import { apiUrl } from './auth.config';
import { authInterceptor } from './auth-interceptor';

describe('OAuth wiring', () => {
  const oauth = {
    configure: vi.fn(),
    loadDiscoveryDocumentAndTryLogin: vi.fn(),
    loadDiscoveryDocument: vi.fn(),
    initCodeFlow: vi.fn(),
    logOut: vi.fn(),
    hasValidAccessToken: vi.fn(),
    getAccessToken: () => 'my-token',
    getIdentityClaims: () => ({ name: 'Alice' }),
  };

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: OAuthService, useValue: oauth },
      ],
    });
  });

  function sentAuthorization(url: string) {
    TestBed.inject(HttpClient).get(url).subscribe();
    return TestBed.inject(HttpTestingController)
      .expectOne(url)
      .request.headers.get('Authorization');
  }

  it('guard sends logged-out users home', async () => {
    oauth.hasValidAccessToken.mockReturnValue(false);
    await RouterTestingHarness.create('/profile');
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('guard lets logged-in users open the profile', async () => {
    oauth.hasValidAccessToken.mockReturnValue(true);
    const harness = await RouterTestingHarness.create('/profile');
    expect(harness.routeNativeElement?.textContent).toContain('Alice');
  });

  it('interceptor sends the token to the API', () => {
    oauth.hasValidAccessToken.mockReturnValue(true);
    expect(sentAuthorization(`${apiUrl}test`)).toBe('Bearer my-token');
  });

  it('interceptor never sends the token to another server', () => {
    oauth.hasValidAccessToken.mockReturnValue(true);
    expect(sentAuthorization('https://example.com/data')).toBeNull();
  });

  it('interceptor sends no header when logged out', () => {
    oauth.hasValidAccessToken.mockReturnValue(false);
    expect(sentAuthorization(`${apiUrl}test`)).toBeNull();
  });

  it('drops the tokens and shows a message when login fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    oauth.loadDiscoveryDocumentAndTryLogin.mockRejectedValue(new Error('access_denied'));
    await TestBed.inject(Auth).init();
    expect(oauth.logOut).toHaveBeenCalledWith(true);
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
  });

  it('login after a failed start loads the server settings first', async () => {
    const auth = TestBed.inject(Auth);
    auth.failed.set(true);
    await auth.login();
    expect(oauth.loadDiscoveryDocument).toHaveBeenCalledBefore(oauth.initCodeFlow);
  });

  it('login button starts the OAuth flow', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button').click();
    expect(oauth.initCodeFlow).toHaveBeenCalled();
  });
});
