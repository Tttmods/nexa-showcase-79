const { Client, GatewayIntentBits, Collection, Partials, REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const db = require('./db');
const { handleMessage } = require('./moderation');
const raid = require('./raid');
const virtuals = require('./virtuals');
const CONFIG = require('./config');
const cooldowns = require('./cooldowns');
const modlog = require('./modlog');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers],
  partials: [Partials.Channel]
});

client.commands = new Collection();
const commands = [];
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath)) {
  if (file.endsWith('.js')) {
    const cmd = require(path.join(commandsPath, file));
    client.commands.set(cmd.data.name, cmd);
    commands.push(cmd.data);
  }
}

async function registerCommands() {
  try {
    const rest = new REST({ version: '10' }).setToken(CONFIG.TOKEN);
    await rest.put(Routes.applicationCommands(CONFIG.CLIENT_ID), { body: commands });
    console.log('Registered slash commands globally.');
  } catch (e) { console.error('Failed to register commands:', e); }
}

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  registerCommands().catch(()=>{});
});

client.on('messageCreate', async m => {
  try {
    await handleMessage(m);
    if (m.guild && !m.author.bot) await virtuals.handleMessageAsVirtual(client, m);
  } catch(e){console.error(e);}
});

const recentJoins = {};
client.on('guildMemberAdd', async member => {
  try {
    const gid = member.guild.id;
    // welcome handling
    const row = db.prepare('SELECT welcome_channel, welcome_message FROM settings WHERE guild_id = ?').get(gid);
    if (row && row.welcome_channel) {
      const channel = member.guild.channels.cache.get(row.welcome_channel);
      if (channel) {
        const msg = (row.welcome_message || 'Welcome {user}!').replace('{user}', `<@${member.id}>`);
        channel.send(msg).catch(()=>{});
      }
    }
    // join burst tracking
    if (!recentJoins[gid]) recentJoins[gid] = [];
    recentJoins[gid].push(Date.now());
    recentJoins[gid] = recentJoins[gid].filter(ts => Date.now() - ts < 60*1000);
    const count = recentJoins[gid].length;
    if (count >= 3) {
      // metrics: joinCount and placeholder msg/link counts (could be extended)
      await raid.analyzeAndMaybeEscalate(client, member.guild, { joinCount: count, recentMsgCount: 0, linkCount: 0, newAccountRatio: 0.5 });
      recentJoins[gid] = [];
    }
    // decay check (best-effort)
    setTimeout(()=> raid.decaySecurityIfQuiet(member.guild).catch(()=>{}), 5*60*1000);
  } catch(e){console.error(e);}
});

client.on('interactionCreate', async i => {
  if (!i.isCommand()) return;
  const cmd = client.commands.get(i.commandName);
  if (!cmd) return;
  try {
    const cd = cooldowns.checkCooldown(i.user.id, i.commandName);
    if (cd > 0) return i.reply({ content: `Please wait ${cd}s before using this command again.`, ephemeral: true });
    cooldowns.setCooldown(i.user.id, i.commandName, 3);
    // check if commands disabled for this guild
    const settings = db.prepare('SELECT commands_disabled FROM settings WHERE guild_id = ?').get(i.guild.id) || {commands_disabled:0};
    if (settings.commands_disabled === 1 && i.user.id !== CONFIG.OWNER_ID) return i.reply({ content: 'Commands are temporarily disabled on this server.', ephemeral: true });
    await cmd.execute(i);
    // log command usage
    db.prepare('INSERT INTO command_logs (guild_id, user_tag, command, ts) VALUES (?, ?, ?, ?)').run(i.guild.id, i.user.tag, i.commandName, Date.now());
    try { modlog.logToModChannel(client, i.guild, `Command /${i.commandName} used by ${i.user.tag}`); } catch(e){}
  } catch (e) { console.error(e); i.reply({ content: 'Error executing command', ephemeral: true }); }
});

client.login(CONFIG.TOKEN);

module.exports = client;
