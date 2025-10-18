const db = require('../db');
module.exports = {
  data: { name: 'setsecurity', description: 'Set security level (1-6)', options: [
    { name: 'level', type: 4, description: 'level number 1-6', required: true }
  ]},
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild') && interaction.user.id !== interaction.client.application.owner?.id) return interaction.reply({ content: 'Need Manage Server permission.', ephemeral: true });
    const level = interaction.options.getInteger('level');
    if (![1,2,3,4,5,6].includes(level)) return interaction.reply({ content: 'Level must be 1-6.', ephemeral: true });
    db.prepare('INSERT OR REPLACE INTO settings (guild_id, security_level, last_escalation_ts) VALUES (?, ?, ?)').run(interaction.guild.id, level, Date.now());
    return interaction.reply({ content: `Security level set to ${level}.`, ephemeral: true });
  }
};
