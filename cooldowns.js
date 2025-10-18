const cooldowns = new Map(); // key: userId:command -> timestamp
function setCooldown(userId, command, seconds) {
  const key = `${userId}:${command}`;
  cooldowns.set(key, Date.now() + seconds*1000);
}
function checkCooldown(userId, command) {
  const key = `${userId}:${command}`;
  const ts = cooldowns.get(key) || 0;
  const now = Date.now();
  if (now < ts) return Math.ceil((ts - now)/1000);
  return 0;
}
module.exports = { setCooldown, checkCooldown };
