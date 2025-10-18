const db = require('../db');
module.exports = {
  data: { name: 'broadcast', description: 'Send announcement to this guild\'s announce channel', options: [
    { name: 'message', type: 3, description: 'Message to broadcast', required: true }
  ]},
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) return interaction.reply({ content: 'Need Manage Server.', ephemeral: true });
    const msg = interaction.options.getString('message');
    const row = db.prepare('SELECT announce_channel FROM settings WHERE guild_id = ?').get(interaction.guild.id);
    if (!row || !row.announce_channel) return interaction.reply({ content: 'No announce channel set. Use /setannounce first.', ephemeral: true });
    const ch = interaction.guild.channels.cache.get(row.announce_channel);
    if (!ch) return interaction.reply({ content: 'Configured channel not found.', ephemeral: true });
    await ch.send(msg).catch(() => {});
    return interaction.reply({ content: 'Broadcast sent.', ephemeral: true });
  }
};
