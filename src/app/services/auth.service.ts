import { Injectable, signal } from '@angular/core';

export interface UserSession {
  id: string;
  name: string;
  branch: string;
  environment: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly sessionUser = signal<UserSession>({
    id: '1893762',
    name: 'JAIME RIVERO MIGUEL ANGEL',
    branch: 'CHAPUR 63',
    environment: 'SANDBOX'
  });

  readonly user = this.sessionUser.asReadonly();
  readonly isDarkMode = signal<boolean>(false);

  toggleDarkMode(): void {
    this.isDarkMode.update(prev => !prev);
  }

  login(userId: string, branch: string): void {
    this.sessionUser.update(current => ({
      ...current,
      id: userId.trim() || '1893762',
      branch: branch || 'CHAPUR 63'
    }));
  }

  getFormattedDate(): string {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    return `${day}-${month}-${year}`;
  }
}
