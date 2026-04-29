import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import bcrypt from 'bcryptjs';
import { DATABASE_FILE } from './config';
import { Client, ProtocolConfig, User } from './models';

let db: Database<sqlite3.Database, sqlite3.Statement>;

export async function initDatabase() {
  db = await open({ filename: DATABASE_FILE, driver: sqlite3.Database });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      protocol TEXT NOT NULL,
      publicKey TEXT,
      expiresAt TEXT,
      isActive INTEGER NOT NULL DEFAULT 1,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS protocols (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL
    );
  `);

  const existing = await db.get<User>('SELECT id FROM users LIMIT 1');
  if (!existing) {
    const passwordHash = bcrypt.hashSync('ShadowVPN123', 10);
    await db.run(
      'INSERT INTO users (email, passwordHash, name) VALUES (?, ?, ?)',
      'admin@shadowvpn.local',
      passwordHash,
      'Administrator'
    );
  }

  const protocolCount = await db.get<{ count: number }>('SELECT COUNT(*) as count FROM protocols');
  if (!protocolCount || protocolCount.count === 0) {
    const protocols: ProtocolConfig[] = [
      { name: 'WireGuard', description: 'Современный быстрый VPN-протокол с минимальной задержкой.' },
      { name: 'OpenVPN', description: 'Надежный кроссплатформенный протокол с широкими возможностями.' },
      { name: 'IKEv2', description: 'Стабильный протокол для мобильных устройств и корпоративных сетей.' },
      { name: 'SSTP', description: 'VPN через SSL/TLS, хорошо работает в ограниченных сетях.' },
      { name: 'L2TP', description: 'Проверенный протокол с поддержкой большинства устройств.' },
      { name: 'SoftEther', description: 'Гибкая и мощная VPN-платформа для сложных сценариев.' }
    ];
    for (const protocol of protocols) {
      await db.run('INSERT INTO protocols (name, description) VALUES (?, ?)', protocol.name, protocol.description);
    }
  }
}

export function getDb() {
  if (!db) {
    throw new Error('Database is not initialized');
  }
  return db;
}
