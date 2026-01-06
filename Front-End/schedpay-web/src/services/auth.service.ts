import {apiClient} from "@/config/apiClient";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthPayload {
  accessToken: string;
  expiresTime: string;
}

class AuthService {
  private TOKEN_KEY = "access_token";
  private EXPIRE_KEY = "expires_time";
  private logoutTimer: NodeJS.Timeout | null = null;

  async login(request: LoginRequest): Promise<void> {
    const ac = apiClient.createAbortController();

    const response = await apiClient.post<AuthPayload>(
      {
        controller: "Auth",
        action: "Login",
        signal: ac.signal,
      },
      request
    );

    localStorage.setItem(this.TOKEN_KEY, response.accessToken);
    localStorage.setItem(this.EXPIRE_KEY, response.expiresTime);

    this.scheduleAutoLogout(response.expiresTime);
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.EXPIRE_KEY);

    if (this.logoutTimer) {
      clearTimeout(this.logoutTimer);
      this.logoutTimer = null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private scheduleAutoLogout(expiresTime: string) {
    const expireDate = new Date(expiresTime).getTime();
    const now = Date.now();
    const timeout = expireDate - now;

    if (timeout <= 0) {
      this.logout();
      return;
    }

    this.logoutTimer = setTimeout(() => {
      this.logout();
      window.location.href = "/auth/login";
    }, timeout);
  }

  initFromStorage() {
    const expires = localStorage.getItem(this.EXPIRE_KEY);
    if (!expires) return;

    this.scheduleAutoLogout(expires);
  }

  private isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  isLoggedIn(): boolean {
    if (!this.isBrowser()) return false;

    const token = localStorage.getItem(this.TOKEN_KEY);
    const expires = localStorage.getItem(this.EXPIRE_KEY);

    if (!token || !expires) return false;

    return new Date(expires) > new Date();
  }

  getExpireDate(): Date | null {
    if (!this.isBrowser()) return null;

    const expires = localStorage.getItem(this.EXPIRE_KEY);
    return expires ? new Date(expires) : null;
  }
}

export const authService = new AuthService();
