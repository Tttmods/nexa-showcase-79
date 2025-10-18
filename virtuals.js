const db = require('./db');

function createVirtualBot(guildId, name, persona, channelId) {
  return db.prepare('INSERT INTO virtual_bots (guild_id, bot_name, persona, channel_id) VALUES (?, ?, ?, ?)').run(guildId, name, persona, channelId);
}

function deleteVirtualBot(guildId, name) {
  return db.prepare('DELETE FROM virtual_bots WHERE guild_id = ? AND bot_name = ?').run(guildId, name);
}

function listVirtualBots(guildId) {
  return db.prepare('SELECT bot_name, persona, channel_id FROM virtual_bots WHERE guild_id = ?').all(guildId);
}

async function handleMessageAsVirtual(client, message) {
  const bots = db.prepare('SELECT bot_name, persona, channel_id FROM virtual_bots WHERE guild_id = ?').all(message.guild.id);
  for (const b of bots) {
    if (b.channel_id === message.channel.id) {
      const persona = (b.persona||'friendly').toLowerCase();
      const lower = (message.content||'').toLowerCase();
      if (persona.includes('encouraging')) {
        if (lower.includes('study') || lower.includes('work')) {
          await message.channel.send(`**@${b.bot_name}**: Keep going! You got this 💪`);
        } else if (lower.includes('tired')) {
          await message.channel.send(`**@${b.bot_name}**: Take a short break — 5 minutes helps.`);
        }
      } else if (persona.includes('funny')) {
        if (lower.includes('joke')) await message.channel.send(`**@${b.bot_name}**: Why did the dev cross the road? To commit on the other side!`);
      } else {
        if (lower.startsWith('!help')) await message.channel.send(`**@${b.bot_name}**: I'm here! Ask me to help or set a persona.`);
      }
    }
  }
}

module.exports = { createVirtualBot, deleteVirtualBot, listVirtualBots, handleMessageAsVirtual };
