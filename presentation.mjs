export function availableModels(catalog,sceneId,direction){
 const scene=catalog.scenes.find(s=>s.id===sceneId);if(!scene)return[];
 const expected=scene.turns.filter(t=>t.direction===direction).map(t=>t.id);
 return catalog.models.filter(m=>m.direction===direction&&expected.length&&expected.every(id=>{const t=catalog.turns[m.id]?.[sceneId]?.find(t=>t.id===id);return t?.source?.url&&t?.translation?.url;}));
}
export function preferredModels(sceneId){return {en:'zipp',fr:sceneId==='original'?'dash':'echo'};}
const median=values=>{const a=[...values].sort((x,y)=>x-y);return a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2;};
export function recordingSummary(catalog,modelId,sceneId){const turns=catalog.turns[modelId]?.[sceneId];if(!turns?.length)return null;const ratings=turns.flatMap(t=>t.ratings??[]),complete=turns.every(t=>Array.isArray(t.ratings)&&t.ratings.length===t.critical.length);return {turns:turns.length,startup:median(turns.map(t=>t.startup)),final:median(turns.map(t=>t.final_lag)),total:complete?ratings.length:null,passed:complete?ratings.filter(r=>r==='pass').length:null,failed:complete?ratings.filter(r=>r==='fail').length:null,ambiguous:complete?ratings.filter(r=>r==='ambiguous').length:null};}
