const db = require('../db');
module.exports = {
  data: { name: 'setwelcome', description: 'Set welcome channel/message', options: [
    { name: 'channel', type: 7, description: 'Channel to send welcome', required: true },
    { name: 'message', type: 3, description: 'Welcome message (use {user} for mention)', required: true }
  ]},
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) return interaction.reply({ content: 'Need Manage Server.', ephemeral: true });
    const ch = interaction.options.getChannel('channel');
    const msg = interaction.options.getString('message');
    db.prepare('INSERT OR REPLACE INTO settings (guild_id, welcome_channel, welcome_message) VALUES (?, ?, ?)').run(interaction.guild.id, ch.id, msg);
    return interaction.reply(`✅ Welcome system set to ${ch} with message: ${msg}`);
  }
};
