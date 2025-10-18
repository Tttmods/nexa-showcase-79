const CONFIG = require('./config');

async function logToModChannel(client, guild, message) {
  try {
    if (CONFIG.MOD_LOG_CHANNEL) {
      const ch = await client.channels.fetch(CONFIG.MOD_LOG_CHANNEL).catch(()=>null);
      if (ch && ch.isTextBased()) return ch.send(`**[${guild.name}]** ${message}`).catch(()=>{});
    }
    if (guild.systemChannel) return guild.systemChannel.send(message).catch(()=>{});
    const owner = await guild.fetchOwner().catch(()=>null);
    if (owner) owner.send(message).catch(()=>{});
  } catch(e) {}
}

module.exports = { logToModChannel };
