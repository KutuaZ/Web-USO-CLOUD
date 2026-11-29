import { Injectable } from '@angular/core';

export type AccountRole = 'cliente' | 'soporte' | 'admin';

export interface DemoAccount {
  username: string;
  email: string;
  password: string;
  role: AccountRole;
  nombreCompleto: string;
  telefono: string;
  direccion: string;
}

type DemoProfile = Pick<
  DemoAccount,
  'email' | 'nombreCompleto' | 'telefono' | 'direccion'
>;

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    username: 'cliente',
    email: 'cliente@usocloud.demo',
    password: 'Cliente123!',
    role: 'cliente',
    nombreCompleto: 'cliente',
    telefono: '',
    direccion: ''
  },
  {
    username: 'soporte',
    email: 'soporte@usocloud.demo',
    password: 'Soporte123!',
    role: 'soporte',
    nombreCompleto: 'soporte',
    telefono: '',
    direccion: ''
  },
  {
    username: 'admin',
    email: 'admin@usocloud.demo',
    password: 'Admin123!',
    role: 'admin',
    nombreCompleto: 'admin',
    telefono: '',
    direccion: ''
  }
];

const DEMO_PROFILES_STORAGE_KEY = 'usoCloudDemoProfiles';

@Injectable({ providedIn: 'root' })
export class DemoAccountsService {
  getAccounts(): DemoAccount[] {
    const savedProfiles = this.readProfiles();

    return DEMO_ACCOUNTS.map((account) => ({
      ...account,
      ...savedProfiles[account.username],
      username: account.username,
      password: account.password,
      role: account.role
    }));
  }

  getByUsername(username: string): DemoAccount | undefined {
    return this.getAccounts().find((account) =>
      account.username.toLowerCase() === username.toLowerCase()
    );
  }

  saveProfile(username: string, profile: DemoProfile): void {
    const savedProfiles = this.readProfiles();
    savedProfiles[username] = profile;
    localStorage.setItem(DEMO_PROFILES_STORAGE_KEY, JSON.stringify(savedProfiles));
  }

  private readProfiles(): Record<string, DemoProfile> {
    return JSON.parse(
      localStorage.getItem(DEMO_PROFILES_STORAGE_KEY) || '{}'
    ) as Record<string, DemoProfile>;
  }
}
