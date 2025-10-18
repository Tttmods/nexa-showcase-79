/*
Six-level raid protection implementation (safe actions only).
Levels:
1 - Monitor
2 - Auto-Warn
3 - Containment
4 - Quarantine
5 - Emergency
6 - Blackout
*/
const db = require('./db');
const analysis = require('./analysis');
const modlog = require('./modlog');

function now() { return Date.now(); }

async function escalateToLevel(client, guild, level, reason='') {
  try {
    db.prepare('INSERT OR REPLACE INTO settings (guild_id, security_level, last_escalation_ts) VALUES (?, ?, ?)').run(guild.id, level, Date.now());
    await modlog.logToModChannel(client, guild, `Escalated to level ${level}. ${reason || ''}`);
    await alertGuild(client, guild, `Security level ${level} activated. ${reason || ''}`);
    // apply actions per level
    if (level >= 2) await applyAutoWarn(guild);
    if (level >= 3) await applyContainment(guild);
    if (level >= 4) await applyQuarantine(guild);
    if (level >= 5) await applyEmergency(guild);
    if (level >= 6) await applyBlackout(guild);
  } catch(e) { console.error('escalation failed', e); }
}

async function alertGuild(client, guild, message) {
  try {
    const row = db.prepare('SELECT announce_channel FROM settings WHERE guild_id = ?').get(guild.id);
    if (row && row.announce_channel) {
      const ch = guild.channels.cache.get(row.announce_channel);
      if (ch) return ch.send(message).catch(()=>{});
    }
    if (guild.systemChannel) return guild.systemChannel.send(message).catch(()=>{});
    const owner = await guild.fetchOwner().catch(()=>null);
    if (owner) owner.send(message).catch(()=>{});
  } catch(e) {}
}

async function applyAutoWarn(guild) {
  // enable slowmode 3s and send warning in system channel
  for (const ch of guild.channels.cache.filter(c => c.isTextBased())) {
    try { await ch.setRateLimitPerUser(3, 'Auto-warn: reduce flood').catch(()=>{}); } catch(e){}
  }
  if (guild.systemChannel) guild.systemChannel.send('Auto-Warn active: slowmode enabled.').catch(()=>{});
}

async function applyContainment(guild) {
  // set slowmode 5s and disable link posting by removing SendMessages for @everyone (keep moderated roles)
  for (const ch of guild.channels.cache.filter(c => c.isTextBased())) {
    try {
      await ch.setRateLimitPerUser(5, 'Containment: slowmode').catch(()=>{});
      await ch.permissionOverwrites.edit(guild.roles.everyone, { SendMessages: false }, { reason: 'Containment' }).catch(()=>{});
    } catch(e) {}
  }
  let muted = guild.roles.cache.find(r => r.name === 'HangoutGuard Muted');
  if (!muted) {
    try { muted = await guild.roles.create({ name: 'HangoutGuard Muted', permissions: [] }).catch(()=>null); } catch(e) {}
  }
}

async function applyQuarantine(guild) {
  // restrict send perms to trusted roles only; here we mark everyone role denied and don't touch mods/admins.
  for (const ch of guild.channels.cache.filter(c => c.isTextBased())) {
    try {
      await ch.permissionOverwrites.edit(guild.roles.everyone, { SendMessages: false }, { reason: 'Quarantine' }).catch(()=>{});
    } catch(e) {}
  }
  if (guild.systemChannel) guild.systemChannel.send('Quarantine active: only trusted roles can speak.').catch(()=>{});
}

async function applyEmergency(guild) {
  // enforce lockdown flag in DB (used by moderation handler)
  db.prepare('INSERT OR REPLACE INTO settings (guild_id, lockdown) VALUES (?, ?)').run(guild.id, 1);
  if (guild.systemChannel) guild.systemChannel.send('Emergency mode active: server in lockdown until owner intervenes.').catch(()=>{});
}

async function applyBlackout(guild) {
  // disable commands flag in DB
  db.prepare('INSERT OR REPLACE INTO settings (guild_id, commands_disabled) VALUES (?, ?)').run(guild.id, 1);
  if (guild.systemChannel) guild.systemChannel.send('Blackout: commands disabled. Only owner can unlock.').catch(()=>{});
}

async function analyzeAndMaybeEscalate(client, guild, metrics) {
  try {
    const score = analysis.scoreEvent(metrics);
    db.prepare('INSERT INTO raid_logs (guild_id,event,details,ts) VALUES (?, ?, ?, ?)').run(guild.id, 'score', `score=${score}`, Date.now());
    if (score >= 60) return await escalateToLevel(client, guild, 6, `High score ${score}`);
    if (score >= 45) return await escalateToLevel(client, guild, 5, `High score ${score}`);
    if (score >= 30) return await escalateToLevel(client, guild, 4, `High score ${score}`);
    if (score >= 18) return await escalateToLevel(client, guild, 3, `Score ${score}`);
    if (score >= 8) return await escalateToLevel(client, guild, 2, `Score ${score}`);
    // otherwise remain monitoring
    return 1;
  } catch(e) { console.error('analysis escalation error', e); return 1; }
}

async function decaySecurityIfQuiet(guild) {
  try {
    const row = db.prepare('SELECT last_escalation_ts, security_level FROM settings WHERE guild_id = ?').get(guild.id) || {last_escalation_ts:0, security_level:1};
    const nowTs = Date.now();
    // decay: if 30 minutes passed since last escalation, decrease one level (best-effort)
    if (row.security_level > 1 && (nowTs - (row.last_escalation_ts||0)) > (30*60*1000)) {
      const newLevel = Math.max(1, row.security_level - 1);
      db.prepare('INSERT OR REPLACE INTO settings (guild_id, security_level, last_escalation_ts) VALUES (?, ?, ?)').run(guild.id, newLevel, Date.now());
      await modlog.logToModChannel(guild.client, guild, `Security level decayed to ${newLevel} after quiet period.`);
      await alertGuild(guild.client, guild, `Security level decayed to ${newLevel}.`);
    }
  } catch(e) {}
}

module.exports = { analyzeAndMaybeEscalate, escalateToLevel, decaySecurityIfQuiet };
