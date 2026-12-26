import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('stores the database-backed profile returned by the backend after a successful login', async () => {
    const loginPromise = service.login('Admin', 'Siva@123');

    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'Admin', password: 'Siva@123' });

    req.flush({
      success: true,
      data: {
        accessToken: 'backend-token',
        expiresIn: '3600',
        user: {
          userId: 1,
          username: 'admin',
          displayName: 'System Administrator',
          roles: ['ADMIN']
        }
      },
      message: 'Login successful',
      meta: { requestId: 'req-1', timestamp: '2026-01-01T00:00:00.000Z' }
    });

    await loginPromise;

    expect(service.getAccessToken()).toBe('backend-token');
    expect(service.currentUserProfile()).toEqual({
      id: 1,
      username: 'admin',
      displayName: 'System Administrator',
      role: 'ADMIN'
    });
  });
});
