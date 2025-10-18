/*
Scoring heuristics for raids: combines joins, messages, links, new-account ratio.
Returns a numeric score; higher means more suspicious.
*/
function scoreEvent({joinCount=0, recentMsgCount=0, linkCount=0, newAccountRatio=0}) {
  let score = 0;
  score += Math.min(20, joinCount * 3);
  score += Math.min(20, Math.floor(recentMsgCount / 5) * 2);
  score += Math.min(20, linkCount * 4);
  score += Math.min(30, Math.floor(newAccountRatio * 100)); // percentage->points
  return score; // 0 - 90+
}

module.exports = { scoreEvent };
