export type ProtocolConfig = {
  name: string;
  description: string;
};

export type User = {
  id: number;
  email: string;
  passwordHash: string;
  name: string;
};

export type Client = {
  id: number;
  name: string;
  protocol: string;
  publicKey?: string;
  expiresAt?: string;
  isActive: 0 | 1;
  notes?: string;
};
