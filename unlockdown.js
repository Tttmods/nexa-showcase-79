const db = require('../db');
const CONFIG = require('../config');
module.exports = {
  data: { name: 'unlockdown', description: 'Owner-only: lift lockdown and restore server state' },
  async execute(interaction) {
    if (interaction.user.id !== CONFIG.OWNER_ID) return interaction.reply({ content: 'Only the bot owner can run this.', ephemeral: true });
    db.prepare('INSERT OR REPLACE INTO settings (guild_id, lockdown, commands_disabled, security_level) VALUES (?, ?, ?, ?)').run(interaction.guild.id, 0, 0, 1);
    for (const ch of interaction.guild.channels.cache.filter(c => c.isTextBased())) {
      try {
        await ch.setRateLimitPerUser(0, 'Unlockdown: restore slowmode').catch(()=>{});
        await ch.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null }, { reason: 'Unlockdown: restore' }).catch(()=>{});
      } catch(e) {}
    }
    return interaction.reply({ content: 'Unlockdown executed. Security reset to level 1.', ephemeral: true });
  }
};
