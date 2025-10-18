const db = require('../db');
module.exports = {
  data: { name: 'setannounce', description: 'Set announcement channel for this guild', options: [
    { name: 'channel', type: 7, description: 'Channel to send announcements', required: true }
  ]},
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) return interaction.reply({ content: 'Need Manage Server.', ephemeral: true });
    const ch = interaction.options.getChannel('channel');
    db.prepare('INSERT OR REPLACE INTO settings (guild_id, announce_channel) VALUES (?, ?)').run(interaction.guild.id, ch.id);
    return interaction.reply({ content: `✅ Announcement channel set to ${ch}`, ephemeral: true });
  }
};
