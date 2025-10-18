const vb = require('../virtuals');
module.exports = {
  data: { name: 'listbots', description: 'List virtual mini-bots for this guild' },
  async execute(interaction) {
    const bots = vb.listVirtualBots(interaction.guild.id);
    if (!bots.length) return interaction.reply({ content: 'No virtual bots found.', ephemeral: true });
    const lines = bots.map(b => `**${b.bot_name}** — persona: ${b.persona} — channel: <#${b.channel_id}>`);
    return interaction.reply({ content: lines.join('\n'), ephemeral: true });
  }
};
