(()=>{'use strict';
const SUPPORTED=new Set(['audio-converter','audio-compressor','audio-cutter','audio-merger','audio-speed-changer','audio-volume-changer','audio-to-wav','audio-metadata-viewer','audio-waveform-generator','audio-recorder']);
const $=(root,sel)=>sel?root.querySelector(sel):document.querySelector(root),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let activeRecorder=null,activeStream=null,recordedChunks=[],recordingTimer=null,recordingStarted=0;
function supports(slug){return SUPPORTED.has(slug)}
function mimeOptions(){if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return [];return [['audio/webm;codecs=opus','WebM (Opus)'],['audio/ogg;codecs=opus','OGG (Opus)']].filter(x=>MediaRecorder.isTypeSupported(x[0]))}
function fileInput(multiple=false){return '<label class="field-label">Choose audio file'+(multiple?'s':'')+'<input class="file-input" id="audio-files" type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.webm" '+(multiple?'multiple':'')+'></label><p class="audio-help">Supported formats depend on the audio decoders available in your browser.</p>'}
function render(tool,container,api){
 const id=tool.slug;
 if(id==='audio-recorder'){container.innerHTML='<div class="audio-recorder-panel"><div class="audio-recorder-indicator" id="audio-rec-indicator"><span></span> Ready to record</div><div class="audio-recorder-time" id="audio-rec-time">00:00</div><div class="audio-recorder-controls"><button class="primary-btn" type="button" id="audio-rec-start">Start recording</button><button class="secondary-btn" type="button" id="audio-rec-stop" disabled>Stop recording</button></div><p class="audio-help">Your browser will ask for microphone permission. Recording stays on this device and is not uploaded to RUVS.</p></div>';bindRecorder(api);return}
 let html=fileInput(id==='audio-merger');
 if(id==='audio-converter'){const opts=mimeOptions();html+='<div class="audio-options"><label>Output format<select id="audio-format"><option value="wav">WAV · PCM</option>'+opts.map(x=>'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join('')+'</select></label></div><p class="audio-help">WAV is available as an uncompressed output. Compressed formats appear when the browser supports them.</p>'}
 else if(id==='audio-compressor'){const opts=mimeOptions();html+='<div class="audio-options"><label>Compressed format<select id="audio-format">'+opts.map(x=>'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join('')+'</select></label><label>Target bitrate<select id="audio-bitrate"><option value="48000">48 kbps · smaller file</option><option value="64000">64 kbps</option><option value="96000" selected>96 kbps · balanced</option><option value="128000">128 kbps</option><option value="192000">192 kbps · higher quality</option></select></label></div><p class="audio-help">'+(opts.length?'Uses an available Opus encoder. Output quality and size depend on source material and browser encoding.':'Compressed audio encoding is not supported by this browser. WAV conversion remains available in Audio Converter.')+'</p>'}
 else if(id==='audio-cutter')html+='<div class="audio-options"><label>Start time (seconds)<input id="audio-start" type="number" min="0" step="0.01" value="0"></label><label>End time (seconds)<input id="audio-end" type="number" min="0" step="0.01" placeholder="End of audio"></label></div><p class="audio-help">Enter the section to keep. The exported clip is WAV audio.</p>';
 else if(id==='audio-merger')html+='<p class="audio-help">Select two or more files. They will be joined in the order shown in the file picker. Output is WAV audio.</p>';
 else if(id==='audio-speed-changer')html+='<div class="audio-options"><label>Playback speed<select id="audio-speed"><option value="0.5">0.5× · half speed</option><option value="0.75">0.75×</option><option value="1.25">1.25×</option><option value="1.5" selected>1.5×</option><option value="2">2× · double speed</option></select></label></div><p class="audio-help">This changes playback speed and pitch together. The exported result is WAV audio.</p>';
 else if(id==='audio-volume-changer')html+='<div class="audio-options"><label>Volume level <output id="audio-volume-value">100%</output><input id="audio-volume" type="range" min="0" max="200" step="1" value="100"></label></div><p class="audio-help">Values above 100% increase gain. Peaks are limited to prevent digital clipping.</p>';
 else if(id==='audio-to-wav')html+='<p class="audio-help">Convert audio formats supported by your browser into 16-bit PCM WAV.</p>';
 else if(id==='audio-metadata-viewer')html+='<p class="audio-help">Displays file details and technical audio properties such as duration, channels and sample rate. Embedded ID3 tags are not parsed in this version.</p>';
 else if(id==='audio-waveform-generator')html+='<div class="audio-options"><label>Image width (pixels)<input id="audio-wave-width" type="number" min="320" max="2400" value="1200"></label><label>Image height (pixels)<input id="audio-wave-height" type="number" min="120" max="1200" value="360"></label></div><p class="audio-help">Generate a PNG waveform image from the selected audio.</p>';
 container.innerHTML=html;
 if(id==='audio-volume-changer')$(container,'#audio-volume').addEventListener('input',e=>{$(container,'#audio-volume-value').textContent=e.target.value+'%'});
}
function context(){const C=window.AudioContext||window.webkitAudioContext;if(!C)throw new Error('Web Audio is not supported by this browser.');return new C()}
async function decode(file){const ctx=context();try{return await ctx.decodeAudioData(await file.arrayBuffer())}catch(e){throw new Error('This audio file could not be decoded. Try WAV, MP3 or another format supported by your browser.')}finally{if(ctx.state!=='closed')await ctx.close().catch(()=>{})}}
function wavBlob(buffer){
 const channels=buffer.numberOfChannels,samples=buffer.length,bytesPerSample=2,dataBytes=samples*channels*bytesPerSample,total=44+dataBytes;
 if(total>0xffffffff)throw new Error('Audio is too large for a standard WAV file.');
 const ab=new ArrayBuffer(total),v=new DataView(ab),text=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 text(0,'RIFF');v.setUint32(4,total-8,true);text(8,'WAVE');text(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,buffer.sampleRate,true);v.setUint32(28,buffer.sampleRate*channels*bytesPerSample,true);v.setUint16(32,channels*bytesPerSample,true);v.setUint16(34,16,true);text(36,'data');v.setUint32(40,dataBytes,true);
 let offset=44;for(let i=0;i<samples;i++)for(let c=0;c<channels;c++){let x=buffer.getChannelData(c)[i];x=Math.max(-1,Math.min(1,x));v.setInt16(offset,x<0?x*32768:x*32767,true);offset+=2}
 return new Blob([ab],{type:'audio/wav'});
}
function makeBuffer(ctx,channels,length,sampleRate){if(!Number.isFinite(length)||length<1||length>sampleRate*60*30)throw new Error('The requested audio output is too long to process safely (maximum 30 minutes).');return ctx.createBuffer(channels,length,sampleRate)}
function trimBuffer(source,start,end){
 const sr=source.sampleRate,from=Math.max(0,Math.floor(start*sr)),to=Math.min(source.length,Math.floor(end*sr));if(!Number.isFinite(from)||!Number.isFinite(to)||to<=from)throw new Error('Choose a valid start and end time. The end must be after the start.');
 const ctx=context();try{const out=makeBuffer(ctx,source.numberOfChannels,to-from,sr);for(let c=0;c<source.numberOfChannels;c++)out.copyToChannel(source.getChannelData(c).subarray(from,to),c);return out}finally{ctx.close().catch(()=>{})}
}
function speedBuffer(source,speed){
 if(!Number.isFinite(speed)||speed<=0||speed>4)throw new Error('Choose a speed between 0.25× and 4×.');
 const length=Math.max(1,Math.floor(source.length/speed)),ctx=context();
 try{const out=makeBuffer(ctx,source.numberOfChannels,length,source.sampleRate);for(let c=0;c<source.numberOfChannels;c++){const input=source.getChannelData(c),output=out.getChannelData(c);for(let i=0;i<length;i++){const pos=i*speed,lo=Math.floor(pos),hi=Math.min(input.length-1,lo+1),frac=pos-lo;output[i]=input[lo]*(1-frac)+input[hi]*frac}}return out}finally{ctx.close().catch(()=>{})}
}
function gainBuffer(source,percent){
 if(!Number.isFinite(percent)||percent<0||percent>400)throw new Error('Volume must be between 0% and 400%.');
 const ctx=context();try{const out=makeBuffer(ctx,source.numberOfChannels,source.length,source.sampleRate),gain=percent/100;for(let c=0;c<source.numberOfChannels;c++){const input=source.getChannelData(c),output=out.getChannelData(c);for(let i=0;i<input.length;i++)output[i]=Math.max(-1,Math.min(1,input[i]*gain))}return out}finally{ctx.close().catch(()=>{})}
}
function mergeBuffers(buffers){
 if(buffers.length<2)throw new Error('Select at least two audio files to merge.');
 const rate=Math.max(...buffers.map(b=>b.sampleRate)),channels=Math.min(2,Math.max(...buffers.map(b=>b.numberOfChannels))),lengths=buffers.map(b=>Math.ceil(b.length*rate/b.sampleRate)),total=lengths.reduce((a,b)=>a+b,0),ctx=context();
 try{const out=makeBuffer(ctx,channels,total,rate);let cursor=0;for(let j=0;j<buffers.length;j++){const src=buffers[j],n=lengths[j];for(let c=0;c<channels;c++){const dest=out.getChannelData(c),input=src.getChannelData(Math.min(c,src.numberOfChannels-1));for(let i=0;i<n;i++){const p=i*src.sampleRate/rate,lo=Math.floor(p),hi=Math.min(src.length-1,lo+1),f=p-lo;dest[cursor+i]=input[lo]*(1-f)+input[hi]*f}}cursor+=n}return out}finally{ctx.close().catch(()=>{})}
}
async function encodeCompressed(buffer,mime,bitrate){
 if(!window.MediaRecorder||!MediaRecorder.isTypeSupported(mime))throw new Error('This browser cannot encode '+mime+'. Choose WAV in Audio Converter instead.');
 const ctx=context();try{await ctx.resume().catch(()=>{});const destination=ctx.createMediaStreamDestination(),source=ctx.createBufferSource();source.buffer=buffer;source.connect(destination);const recorder=new MediaRecorder(destination.stream,{mimeType:mime,audioBitsPerSecond:bitrate}),chunks=[];
 const done=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};recorder.onerror=e=>reject(e.error||new Error('Audio encoding failed.'));recorder.onstop=()=>resolve(new Blob(chunks,{type:mime.split(';')[0]}))});
 recorder.start(250);source.onended=()=>{if(recorder.state!=='inactive')recorder.stop()};source.start(0);const blob=await done;if(!blob.size)throw new Error('The browser produced an empty audio file.');return blob
 }finally{if(ctx.state!=='closed')await ctx.close().catch(()=>{})}
}
function formatBytes(n){if(n<1024)return n+' B';if(n<1048576)return(n/1024).toFixed(1)+' KB';return(n/1048576).toFixed(2)+' MB'}
function metadata(file,buffer){
 const rows=[['File name',file.name],['File type',file.type||'Not declared by the file'],['File size',formatBytes(file.size)],['Duration',buffer.duration.toFixed(3)+' seconds'],['Channels',String(buffer.numberOfChannels)],['Sample rate',buffer.sampleRate.toLocaleString()+' Hz'],['Samples per channel',buffer.length.toLocaleString()],['Decoded PCM estimate',formatBytes(buffer.length*buffer.numberOfChannels*4)]];
 return rows.map(([key,value])=>key+': '+value).join('\n')+'\n\nNote: embedded tags such as artist, album and title are not parsed by this version.';
}
function waveform(buffer,width,height){
 const w=Math.max(320,Math.min(2400,Math.round(width)||1200)),h=Math.max(120,Math.min(1200,Math.round(height)||360)),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#e6f4f1';ctx.lineWidth=1;
 for(let i=1;i<4;i++){const y=h*i/4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 ctx.strokeStyle='#128C7E';ctx.lineWidth=Math.max(1,Math.min(3,w/600));ctx.beginPath();const mid=h/2,amp=h*.42,src=buffer.getChannelData(0),step=src.length/w;
 for(let x=0;x<w;x++){const start=Math.floor(x*step),end=Math.max(start+1,Math.min(src.length,Math.floor((x+1)*step)));let peak=0;for(let i=start;i<end;i++)peak=Math.max(peak,Math.abs(src[i]));ctx.moveTo(x,mid-peak*amp);ctx.lineTo(x,mid+peak*amp)}
 ctx.stroke();return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
}
async function run(tool,api){
 const id=tool.slug,input=document.querySelector('#audio-files'),files=[...(input?.files||[])];
 if(id==='audio-recorder'){api.setStatus('Use Start recording, then Stop recording to create your audio file.');return}
 if(!files.length)throw new Error(id==='audio-merger'?'Choose at least two audio files.':'Choose an audio file first.');
 if(id==='audio-merger'&&files.length<2)throw new Error('Choose at least two audio files.');
 if(id==='audio-converter'&&$('#audio-format')?.value!=='wav'){const buffer=await decode(files[0]),mime=$('#audio-format').value,ext=mime.startsWith('audio/ogg')?'ogg':'webm',blob=await encodeCompressed(buffer,mime,128000);api.showResult(blob,'converted-audio.'+ext,'Compressed audio conversion completed.');return}
 if(id==='audio-compressor'){const buffer=await decode(files[0]),mime=$('#audio-format')?.value;if(!mime)throw new Error('No compressed audio encoder is available in this browser. Use Audio Converter for WAV output.');const bitrate=Number($('#audio-bitrate').value)||96000,blob=await encodeCompressed(buffer,mime,bitrate),ext=mime.startsWith('audio/ogg')?'ogg':'webm';api.showResult(blob,'compressed-audio.'+ext,'Opus encoding · '+Math.round(bitrate/1000)+' kbps · '+formatBytes(blob.size));return}
 if(id==='audio-merger'){const buffers=[];for(const file of files)buffers.push(await decode(file));const merged=mergeBuffers(buffers),blob=wavBlob(merged);api.showResult(blob,'merged-audio.wav',files.length+' files joined · '+merged.duration.toFixed(2)+' seconds');return}
 const file=files[0],buffer=await decode(file);
 if(id==='audio-metadata-viewer'){api.showResult(metadata(file,buffer),'audio-metadata.txt','Audio properties · '+formatBytes(file.size));return}
 if(id==='audio-waveform-generator'){const blob=await waveform(buffer,Number($('#audio-wave-width').value),Number($('#audio-wave-height').value));if(!blob)throw new Error('Could not create a PNG waveform in this browser.');api.showResult(blob,'audio-waveform.png','Waveform image · '+buffer.duration.toFixed(2)+' seconds');return}
 let output=buffer;
 if(id==='audio-cutter'){const start=Number($('#audio-start').value||0),endValue=$('#audio-end').value,end=endValue===''?buffer.duration:Number(endValue);if(start<0||end>buffer.duration||end<=start)throw new Error('Enter a valid range between 0 and '+buffer.duration.toFixed(2)+' seconds.');output=trimBuffer(buffer,start,end)}
 else if(id==='audio-speed-changer')output=speedBuffer(buffer,Number($('#audio-speed').value));
 else if(id==='audio-volume-changer')output=gainBuffer(buffer,Number($('#audio-volume').value));
 else if(id==='audio-converter'||id==='audio-to-wav')output=buffer;
 else throw new Error('This audio operation is not in Chunk 1.');
 const names={'audio-converter':'converted-audio.wav','audio-cutter':'audio-clip.wav','audio-speed-changer':'speed-changed-audio.wav','audio-volume-changer':'volume-changed-audio.wav','audio-to-wav':'converted-audio.wav'};
 api.showResult(wavBlob(output),names[id]||'ruvs-audio.wav',output.duration.toFixed(2)+' seconds · WAV PCM 16-bit');
}
function bindRecorder(api){
 const start=document.querySelector('#audio-rec-start'),stop=document.querySelector('#audio-rec-stop'),indicator=document.querySelector('#audio-rec-indicator'),time=document.querySelector('#audio-rec-time');
 const cleanup=()=>{if(activeStream){activeStream.getTracks().forEach(t=>t.stop());activeStream=null}if(recordingTimer){clearInterval(recordingTimer);recordingTimer=null}activeRecorder=null};
 start.addEventListener('click',async()=>{
  if(activeRecorder)return;
  if(!navigator.mediaDevices?.getUserMedia){api.setStatus('Microphone recording requires a secure connection (HTTPS) and browser permission.',true);return}
  if(!window.MediaRecorder){api.setStatus('Audio recording is not supported by this browser.',true);return}
  start.disabled=true;api.setStatus('Waiting for microphone permission…');
  try{activeStream=await navigator.mediaDevices.getUserMedia({audio:true});const candidates=['audio/webm;codecs=opus','audio/ogg;codecs=opus'],mime=candidates.find(x=>MediaRecorder.isTypeSupported(x)),options=mime?{mimeType:mime}:undefined;
   activeRecorder=new MediaRecorder(activeStream,options);recordedChunks=[];
   activeRecorder.ondataavailable=e=>{if(e.data&&e.data.size)recordedChunks.push(e.data)};
   activeRecorder.onerror=e=>{cleanup();api.setStatus(e.error?.message||'Microphone recording failed.',true);start.disabled=false;stop.disabled=true};
   activeRecorder.onstop=()=>{const type=activeRecorder?.mimeType||mime||'audio/webm',blob=new Blob(recordedChunks,{type:type.split(';')[0]});cleanup();start.disabled=false;stop.disabled=true;indicator.classList.remove('recording');indicator.innerHTML='<span></span> Recording complete';if(blob.size)api.showResult(blob,type.includes('ogg')?'recording.ogg':'recording.webm','Recorded audio · '+formatBytes(blob.size));api.setStatus(blob.size?'Recording saved.':'No audio was captured.',!blob.size)};
   activeRecorder.start(250);recordingStarted=Date.now();start.disabled=true;stop.disabled=false;indicator.classList.add('recording');indicator.innerHTML='<span></span> Recording';api.setStatus('Recording from your microphone…');
   recordingTimer=setInterval(()=>{const sec=Math.floor((Date.now()-recordingStarted)/1000);time.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')},250);
  }catch(e){cleanup();start.disabled=false;stop.disabled=true;api.setStatus(e.name==='NotAllowedError'?'Microphone permission was denied. Allow microphone access and try again.':e.message||'Could not access the microphone.',true)}
 });
 stop.addEventListener('click',()=>{if(activeRecorder&&activeRecorder.state!=='inactive')activeRecorder.stop();else{cleanup();start.disabled=false;stop.disabled=true}});
}
window.RUVSAudio={supports,render,run,_test:{wavBlob,trimBuffer,speedBuffer,gainBuffer,mergeBuffers,formatBytes}};
})();