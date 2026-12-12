export function median(values) { const a=[...values].sort((x,y)=>x-y); return a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2; }
export function buildCall(catalog,sceneId,enId,frId,{reaction=.6,lead=.8}={}) {
 const scene=catalog.scenes.find(s=>s.id===sceneId); if(!scene)throw Error('Unknown conversation');
 const selected={'en-fr':enId,'fr-en':frId};let clock=lead;
 const turns=scene.turns.map((ref,i)=>{
  const modelId=selected[ref.direction];const original=catalog.turns[modelId]?.[sceneId]?.find(t=>t.id===ref.id);
  if(!original)throw Error(`No archived ${ref.direction} recording for this configuration and conversation.`);
  const t={...original,index:i,start:clock,sourceAt:clock+original.source_onset,sourceEndAt:clock+original.source_end,targetAt:clock+original.translation_offset,targetOnsetAt:clock+original.translation_onset,targetEndAt:clock+original.translation_end};
  t.end=Math.max(clock+original.source.duration,t.targetAt+original.translation.duration);clock=t.end+reaction;return t;
 });
 return {scene,turns,duration:turns.at(-1).end+.5,reaction,lead};
}
export function currentTurn(call,time){return call.turns.find((t,i)=>time<(call.turns[i+1]?.start??Infinity))??call.turns[0];}
export function audioEvents(call){return call.turns.flatMap(t=>[
 {kind:'source',turn:t.id,at:t.start,duration:t.source.duration,url:t.source.url,side:t.direction==='en-fr'?'agent':'customer'},
 {kind:'translation',turn:t.id,at:t.targetAt,duration:t.translation.duration,url:t.translation.url,side:t.direction==='en-fr'?'customer':'agent'}
]);}
export function seekSlice(event,time){const offset=Math.max(0,time-event.at),delay=Math.max(0,event.at-time);return offset>=event.duration?null:{delay,offset};}
export function seconds(n){return Math.max(0,n).toFixed(2)+' s';}
export function clockLabel(n){const ticks=Math.round(Math.max(0,n)*10);return `${Math.floor(ticks/600).toString().padStart(2,'0')}:${Math.floor(ticks/10%60).toString().padStart(2,'0')}.${ticks%10}`;}
