const db = require('../db');
module.exports = {
  data: { name: 'securitystatus', description: 'Show security level and recent logs' },
  async execute(interaction) {
    const row = db.prepare('SELECT security_level, last_escalation_ts FROM settings WHERE guild_id = ?').get(interaction.guild.id) || {security_level:1, last_escalation_ts:0};
    const logs = db.prepare('SELECT event, details, ts FROM raid_logs WHERE guild_id = ? ORDER BY ts DESC LIMIT 10').all(interaction.guild.id);
    const lines = logs.map(l => `${new Date(l.ts).toISOString()} — ${l.event} — ${l.details}`);
    return interaction.reply({ content: `Security level: ${row.security_level}\nRecent events:\n${lines.join('\n')}`, ephemeral: true });
  }
};
