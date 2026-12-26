import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, signal, computed } from '@angular/core';
import { PLATFORM_ID } from '@angular/core';
import { firstValueFrom } from 'rxjs';

interface BackendAuthUser {
  userId: number;
  username: string;
  displayName: string;
  roles: string[];
}

interface BackendLoginResponse {
  success: boolean;
  data: {
    accessToken: string;
    expiresIn: string;
    user: BackendAuthUser;
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly accessToken = signal<string | null>(null);
  private readonly currentUser = signal<{ id: number; username: string; displayName: string; role: string } | null>(null);
  readonly isAuthenticated = computed(() => this.accessToken() !== null);
  readonly allowedUsers = ['Admin', 'Siva', 'Koki'];
  readonly currentUserProfile = this.currentUser.asReadonly();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const savedSession = window.localStorage.getItem('skfms-auth-session');
      if (savedSession) {
        try {
          const session = JSON.parse(savedSession) as { accessToken?: string; user?: { id: number; username: string; displayName: string; role: string } };
          if (session.accessToken && session.user) {
            this.accessToken.set(session.accessToken);
            this.currentUser.set(session.user);
          }
        } catch {
          window.localStorage.removeItem('skfms-auth-session');
        }
      }
    }
  }

  async login(userId: string, password: string): Promise<boolean> {
    const normalizedUserId = userId?.trim();
    const normalizedPassword = password?.trim();
    const isValid = this.allowedUsers.some((user) => user.toLowerCase() === normalizedUserId?.toLowerCase()) && normalizedPassword === 'Siva@123';

    if (!isValid) {
      this.accessToken.set(null);
      this.currentUser.set(null);
      return false;
    }

    try {
      const response = await firstValueFrom(this.http.post<BackendLoginResponse>('/api/auth/login', { username: normalizedUserId, password: normalizedPassword }));
      const backendUser = response?.data?.user;

      if (!response?.success || !backendUser) {
        this.accessToken.set(null);
        this.currentUser.set(null);
        return false;
      }

      this.accessToken.set(response.data.accessToken);
      this.currentUser.set({
        id: backendUser.userId,
        username: backendUser.username,
        displayName: backendUser.displayName,
        role: backendUser.roles?.[0] ?? 'USER'
      });
      if (isPlatformBrowser(this.platformId)) {
        window.localStorage.setItem('skfms-auth-session', JSON.stringify({ accessToken: response.data.accessToken, user: this.currentUser() }));
      }
      return true;
    } catch {
      this.accessToken.set(null);
      this.currentUser.set(null);
      return false;
    }
  }

  logout(): void {
    this.accessToken.set(null);
    this.currentUser.set(null);
    if (isPlatformBrowser(this.platformId)) window.localStorage.removeItem('skfms-auth-session');
  }

  getAccessToken(): string | null {
    return this.accessToken();
  }
}
