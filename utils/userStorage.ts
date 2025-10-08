interface UserSession {
  walletAddress: string;
  account: string;
  loginTime: string;
  lastActive: string;
}

interface StoredUser {
  id: string;
  walletAddress: string;
  joinDate: string;
  status: 'Active' | 'Suspended';
  submissionCount: number;
  sessions: UserSession[];
}

class UserStorage {
  private static readonly STORAGE_KEY = 'nexus_users';
  private static readonly SESSION_KEY = 'nexus_current_session';

  static saveUser(user: {
    id: string;
    walletAddress: string;
    joinDate: Date;
    status: 'Active' | 'Suspended';
    submissionCount: number;
  }): void {
    const users = this.getStoredUsers();
    const existingUserIndex = users.findIndex(u => u.walletAddress === user.walletAddress);
    
    const storedUser: StoredUser = {
      ...user,
      joinDate: user.joinDate.toISOString(),
      sessions: existingUserIndex >= 0 ? users[existingUserIndex].sessions : []
    };

    if (existingUserIndex >= 0) {
      users[existingUserIndex] = storedUser;
    } else {
      users.push(storedUser);
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
  }

  static getStoredUsers(): StoredUser[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error parsing stored users:', error);
      return [];
    }
  }

  static getUserByWallet(walletAddress: string): StoredUser | null {
    const users = this.getStoredUsers();
    return users.find(u => u.walletAddress === walletAddress) || null;
  }

  static createSession(walletAddress: string, account: string): UserSession {
    const session: UserSession = {
      walletAddress,
      account,
      loginTime: new Date().toISOString(),
      lastActive: new Date().toISOString()
    };

    // Save current session
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));

    // Add session to user history
    const users = this.getStoredUsers();
    const userIndex = users.findIndex(u => u.walletAddress === walletAddress);
    
    if (userIndex >= 0) {
      users[userIndex].sessions = users[userIndex].sessions || [];
      users[userIndex].sessions.push(session);
      
      // Keep only last 10 sessions
      if (users[userIndex].sessions.length > 10) {
        users[userIndex].sessions = users[userIndex].sessions.slice(-10);
      }
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
    }

    return session;
  }

  static getCurrentSession(): UserSession | null {
    try {
      const stored = localStorage.getItem(this.SESSION_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Error parsing current session:', error);
      return null;
    }
  }

  static updateLastActive(walletAddress: string): void {
    const session = this.getCurrentSession();
    if (session && session.walletAddress === walletAddress) {
      session.lastActive = new Date().toISOString();
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    }
  }

  static clearSession(): void {
    localStorage.removeItem(this.SESSION_KEY);
  }

  static isSessionValid(maxAgeHours: number = 24): boolean {
    const session = this.getCurrentSession();
    if (!session) return false;

    const lastActive = new Date(session.lastActive);
    const now = new Date();
    const hoursSinceActive = (now.getTime() - lastActive.getTime()) / (1000 * 60 * 60);

    return hoursSinceActive < maxAgeHours;
  }

  static getUserSessions(walletAddress: string): UserSession[] {
    const user = this.getUserByWallet(walletAddress);
    return user?.sessions || [];
  }

  static exportUserData(walletAddress: string): string {
    const user = this.getUserByWallet(walletAddress);
    const session = this.getCurrentSession();
    
    return JSON.stringify({
      user,
      currentSession: session?.walletAddress === walletAddress ? session : null,
      exportTime: new Date().toISOString()
    }, null, 2);
  }

  static clearAllData(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.SESSION_KEY);
  }
}

export { UserStorage, type UserSession, type StoredUser };