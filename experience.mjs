export function recommendedPair(scene){if(scene==='original')return {en:'zipp',fr:'dash'};if(['c01','c05'].includes(scene))return {en:'zipp',fr:'echo'};throw Error('Conversation unavailable');}
