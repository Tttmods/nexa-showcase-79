const vb = require('../virtuals');
module.exports = {
  data: { name: 'createbot', description: 'Create a virtual mini-bot for this guild', options: [
    { name: 'name', type: 3, description: 'Name for the mini-bot', required: true },
    { name: 'persona', type: 3, description: 'Persona (encouraging|funny|helper)', required: true },
    { name: 'channel', type: 7, description: 'Channel the mini-bot will operate in', required: true }
  ]},
  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageGuild')) return interaction.reply({ content: 'Need Manage Server permission.', ephemeral: true });
    const name = interaction.options.getString('name');
    const persona = interaction.options.getString('persona');
    const channel = interaction.options.getChannel('channel');
    try {
      vb.createVirtualBot(interaction.guild.id, name, persona, channel.id);
      return interaction.reply({ content: `Created virtual bot **${name}** in ${channel}.`, ephemeral: true });
    } catch (e) { console.error(e); return interaction.reply({ content: 'Failed to create bot (maybe name exists).', ephemeral: true }); }
  }
};
