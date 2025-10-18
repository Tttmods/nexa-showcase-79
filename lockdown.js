const db = require('../db');
module.exports = {
  data: { name: 'lockdown', description: 'Toggle server lockdown', options: [{ name: 'action', type: 3, description: 'lock/unlock', required: true }] },
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) return interaction.reply({ content: 'Need Manage Server.', ephemeral: true });
    const act = interaction.options.getString('action');
    const state = act === 'lock' ? 1 : 0;
    db.prepare('INSERT OR REPLACE INTO settings (guild_id, lockdown) VALUES (?, ?)').run(interaction.guild.id, state);
    return interaction.reply(`Server ${state ? 'locked down' : 'unlocked'}.`);
  }
};
