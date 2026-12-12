import {audioEvents,seekSlice} from './replay-core.mjs';
export class ReplayAudio {
 constructor(context,buffers){this.context=context;this.buffers=buffers;this.nodes=[];this.running=false;this.offset=0;this.call=null;this.mode='both';this.volume=.85;}
 position(){if(!this.running)return this.offset;return Math.min(this.call.duration,this.offset+Math.max(0,this.context.currentTime-this.epoch));}
 stop(){const p=this.position();this.running=false;this.offset=p;for(const n of this.nodes){try{n.source.stop();}catch{}n.source.disconnect();n.gain.disconnect();n.pan?.disconnect();}this.nodes=[];return p;}
 start(call,offset=0){this.stop();this.call=call;this.offset=Math.max(0,Math.min(offset,call.duration));this.epoch=this.context.currentTime+.12;this.running=true;
  for(const event of audioEvents(call)){const slice=seekSlice(event,this.offset);if(!slice)continue;const buffer=this.buffers.get(event.url);if(!buffer)throw Error('Audio was not preloaded: '+event.url);
   const source=this.context.createBufferSource();source.buffer=buffer;const gain=this.context.createGain();const pan=this.context.createStereoPanner?.();source.connect(gain);if(pan){gain.connect(pan);pan.connect(this.context.destination);}else gain.connect(this.context.destination);
   const item={source,gain,pan,event};this.nodes.push(item);this.route(item);source.start(this.epoch+slice.delay,slice.offset);
  }
 }
 route({gain,pan,event}){const audible=this.mode==='both'||this.mode===event.side||(this.mode==='translations'&&event.kind==='translation');gain.gain.value=audible?this.volume:0;if(pan)pan.pan.value=(this.mode==='both'||this.mode==='translations')?(event.side==='agent'?-1:1):0;}
 setListening(mode,volume=this.volume){this.mode=mode;this.volume=volume;this.nodes.forEach(n=>this.route(n));}
}
