import dotenv from 'dotenv';

dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET || 'shadowvpn-secret';
export const DATABASE_FILE = process.env.DATABASE_FILE || 'shadowvpn.db';
export const SUPPORTED_PROTOCOLS = ['WireGuard', 'OpenVPN', 'IKEv2', 'SSTP', 'L2TP', 'SoftEther'] as const;
