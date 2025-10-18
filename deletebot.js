const vb = require('../virtuals');
module.exports = {
  data: { name: 'deletebot', description: 'Delete a virtual mini-bot', options: [
    { name: 'name', type: 3, description: 'Name of the mini-bot to delete', required: true }
  ]},
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) return interaction.reply({ content: 'Need Manage Server permission.', ephemeral: true });
    const name = interaction.options.getString('name');
    vb.deleteVirtualBot(interaction.guild.id, name);
    return interaction.reply({ content: `Deleted virtual bot **${name}** (if it existed).`, ephemeral: true });
  }
};
