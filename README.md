# HangoutGuard v2025

Single-process Node.js Discord bot with:
- Automod, welcome, announce, virtual mini-bots
- 6-level raid protection with auto-escalation and decay
- Mod logging, cooldowns, analysis scoring, and safe lockdowns

Configure: edit `src/config.js` and set TOKEN, OWNER_ID, CLIENT_ID, and optional MOD_LOG_CHANNEL.
Run: `npm install` then `npm start`.

Commands overview (slash commands):
- Moderation: /ping, /lockdown, /unlockdown
- Welcome/announce: /setwelcome, /setannounce, /broadcast, /globalbroadcast
- Virtual bots: /createbot, /deletebot, /listbots
- Security: /setsecurity (owner/admin), /securitystatus, /unlockdown

Security levels:
1 - Monitor
2 - Auto-Warn
3 - Containment
4 - Quarantine
5 - Emergency
6 - Blackout (owner-only recovery)

Notes:
- This project stores data in `hangoutguard.db` (SQLite).
- The bot performs safe, reversible actions only (no destructive DB deletes).
