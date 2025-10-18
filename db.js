const Database = require('better-sqlite3');
const db = new Database('./hangoutguard.db');

db.prepare(`CREATE TABLE IF NOT EXISTS settings (
  guild_id TEXT PRIMARY KEY,
  lockdown INTEGER DEFAULT 0,
  welcome_channel TEXT,
  welcome_message TEXT,
  announce_channel TEXT,
  security_level INTEGER DEFAULT 1,
  last_escalation_ts INTEGER DEFAULT 0,
  commands_disabled INTEGER DEFAULT 0
)`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS virtual_bots (
  guild_id TEXT,
  bot_name TEXT,
  persona TEXT,
  channel_id TEXT,
  PRIMARY KEY(guild_id, bot_name)
)`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS raid_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT,
  event TEXT,
  details TEXT,
  ts INTEGER
)`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS command_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT,
  user_tag TEXT,
  command TEXT,
  ts INTEGER
)`).run();

module.exports = db;
