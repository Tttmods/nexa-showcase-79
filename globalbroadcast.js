const db = require('../db');
module.exports = {
  data: { name: 'globalbroadcast', description: 'Owner-only: broadcast to all guilds (to each guild\'s announce channel)', options: [
    { name: 'message', type: 3, description: 'Message to broadcast', required: true }
  ]},
  async execute(interaction) {
    const CONFIG = require('../config');
    if (interaction.user.id !== CONFIG.OWNER_ID) return interaction.reply({ content: 'Only the bot owner can use this.', ephemeral: true });
    const msg = interaction.options.getString('message');
    const rows = db.prepare('SELECT guild_id, announce_channel FROM settings WHERE announce_channel IS NOT NULL').all();
    let success = 0, failed = 0;
    for (const r of rows) {
      try {
        const guild = await interaction.client.guilds.fetch(r.guild_id).catch(()=>null);
        if (!guild) { failed++; continue; }
        const ch = guild.channels.cache.get(r.announce_channel);
        if (!ch) { failed++; continue; }
        await ch.send(msg).catch(()=>{ failed++; });
        success++;
      } catch (e) { failed++; }
    }
    return interaction.reply({ content: `Broadcast done — sent to ${success} guild(s), ${failed} failed.`, ephemeral: true });
  }
};
