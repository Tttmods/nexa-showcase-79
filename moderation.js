const db = require('./db');
const { looksLikeAd, looksLikeAIDescription } = require('./automod');
const { PermissionFlagsBits } = require('discord.js');

async function handleMessage(message) {
  if (!message.guild || message.author.bot) return;
  const row = db.prepare('SELECT lockdown, commands_disabled FROM settings WHERE guild_id = ?').get(message.guild.id) || {lockdown:0, commands_disabled:0};
  if (row.lockdown === 1) {
    const member = await message.guild.members.fetch(message.author.id).catch(() => null);
    if (!member) return;
    if (!member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      try { await message.delete(); } catch {}
      return;
    }
  }
  if (looksLikeAd(message.content) || looksLikeAIDescription(message.content)) {
    try {
      await message.delete();
      const warn = await message.channel.send(`${message.author}, your message looked like an ad and was removed.`);
      setTimeout(() => warn.delete().catch(() => {}), 8000);
    } catch {}
  }
}

module.exports = { handleMessage };
