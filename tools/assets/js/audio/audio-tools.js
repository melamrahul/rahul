(()=>{'use strict';
const SUPPORTED=new Set(['audio-converter','audio-compressor','audio-cutter','audio-merger','audio-speed-changer','audio-volume-changer','audio-to-wav','audio-metadata-viewer','audio-waveform-generator','audio-recorder','audio-trimmer','audio-splitter','audio-reverser','audio-pitch-changer','audio-equalizer','audio-noise-reducer','audio-fade-in-out','audio-normalizer','audio-silence-remover','audio-loop-maker']);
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
 else if(id==='audio-trimmer')html+='<div class="audio-options"><label>Trim from start (seconds)<input id="audio-trim-start" type="number" min="0" step="0.01" value="0"></label><label>Trim from end (seconds)<input id="audio-trim-end" type="number" min="0" step="0.01" value="0"></label></div><p class="audio-help">Remove time from the beginning and/or end of the audio. The remaining middle section is exported as WAV.</p>';
 else if(id==='audio-splitter')html+='<div class="audio-options"><label>Clip length (seconds)<input id="audio-split-length" type="number" min="1" step="1" value="30"></label><label>Maximum clips<input id="audio-split-limit" type="number" min="2" max="100" value="50"></label></div><p class="audio-help">Divide the audio into sequential clips of the selected duration. Each part will have its own download link.</p>';
 else if(id==='audio-reverser')html+='<p class="audio-help">Reverse the audio from end to beginning while preserving its duration and channel layout.</p>';
 else if(id==='audio-pitch-changer')html+='<div class="audio-options"><label>Pitch shift (semitones)<output id="audio-pitch-value">+3</output><input id="audio-pitch" type="range" min="-12" max="12" value="3" step="1"></label></div><p class="audio-help">Pitch is changed by resampling. Playback speed and total duration change with the pitch.</p>';
 else if(id==='audio-equalizer')html+='<div class="audio-options"><label>Bass (dB)<output id="audio-bass-value">0 dB</output><input id="audio-bass" type="range" min="-12" max="12" value="0" step="1"></label><label>Mid (dB)<output id="audio-mid-value">0 dB</output><input id="audio-mid" type="range" min="-12" max="12" value="0" step="1"></label><label>Treble (dB)<output id="audio-treble-value">0 dB</output><input id="audio-treble" type="range" min="-12" max="12" value="0" step="1"></label></div><p class="audio-help">Adjust low, middle and high frequencies with three broad equalizer bands.</p>';
 else if(id==='audio-noise-reducer')html+='<div class="audio-options"><label>Noise threshold (dB)<output id="audio-noise-threshold-value">−45 dB</output><input id="audio-noise-threshold" type="range" min="-65" max="-20" value="-45" step="1"></label><label>Reduction below threshold (%)<output id="audio-noise-reduction-value">85%</output><input id="audio-noise-reduction" type="range" min="0" max="100" value="85" step="5"></label></div><p class="audio-help">Applies a basic noise gate to quiet sections. This is not AI denoising and may affect quiet speech or music.</p>';
 else if(id==='audio-fade-in-out')html+='<div class="audio-options"><label>Fade in (milliseconds)<input id="audio-fade-in" type="number" min="0" step="10" value="500"></label><label>Fade out (milliseconds)<input id="audio-fade-out" type="number" min="0" step="10" value="500"></label></div><p class="audio-help">Apply smooth fades at the beginning and end of the audio.</p>';
 else if(id==='audio-normalizer')html+='<div class="audio-options"><label>Target peak (dBFS)<output id="audio-target-value">−1 dBFS</output><input id="audio-target" type="range" min="-12" max="-0.1" value="-1" step="0.1"></label></div><p class="audio-help">Adjust the overall gain so the strongest peak reaches the selected level without clipping.</p>';
 else if(id==='audio-silence-remover')html+='<div class="audio-options"><label>Silence threshold (dB)<output id="audio-silence-threshold-value">−45 dB</output><input id="audio-silence-threshold" type="range" min="-65" max="-20" value="-45"></label><label>Minimum silence to remove (seconds)<input id="audio-silence-min" type="number" min="0.1" max="10" step="0.1" value="0.5"></label></div><p class="audio-help">Detects quiet sections and removes those lasting at least the selected duration. Short pauses are retained.</p>';
 else if(id==='audio-loop-maker')html+='<div class="audio-options"><label>Number of repetitions<input id="audio-loop-count" type="number" min="2" max="50" value="3"></label><label>Gap between repetitions (milliseconds)<input id="audio-loop-gap" type="number" min="0" max="5000" value="0" step="10"></label></div><p class="audio-help">Repeat the complete audio sequence and optionally insert a short gap between each repetition.</p>';
 container.innerHTML=html;
 if(id==='audio-volume-changer')$(container,'#audio-volume').addEventListener('input',e=>{$(container,'#audio-volume-value').textContent=e.target.value+'%'});
 const sliders=[['audio-pitch','audio-pitch-value',v=>(Number(v)>0?'+':'')+v],['audio-bass','audio-bass-value',v=>v+' dB'],['audio-mid','audio-mid-value',v=>v+' dB'],['audio-treble','audio-treble-value',v=>v+' dB'],['audio-noise-threshold','audio-noise-threshold-value',v=>'−'+Math.abs(v)+' dB'],['audio-noise-reduction','audio-noise-reduction-value',v=>v+'%'],['audio-target','audio-target-value',v=>'−'+Math.abs(v)+' dBFS'],['audio-silence-threshold','audio-silence-threshold-value',v=>'−'+Math.abs(v)+' dB']];
 for(const [input,label,format] of sliders){const el=$(container,'#'+input),out=$(container,'#'+label);if(el&&out)el.addEventListener('input',e=>{out.textContent=format(Number(e.target.value))})}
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
function reverseBuffer(source){
 const ctx=context();try{const out=makeBuffer(ctx,source.numberOfChannels,source.length,source.sampleRate);for(let c=0;c<source.numberOfChannels;c++){const a=source.getChannelData(c),b=out.getChannelData(c);for(let i=0,j=a.length-1;i<a.length;i++,j--)b[i]=a[j]}return out}finally{ctx.close().catch(()=>{})}
}
function pitchBuffer(source,semitones){
 if(!Number.isFinite(semitones)||semitones<-12||semitones>12)throw new Error('Choose a pitch shift between −12 and +12 semitones.');
 const factor=Math.pow(2,semitones/12),length=Math.max(1,Math.floor(source.length/factor)),ctx=context();
 try{const out=makeBuffer(ctx,source.numberOfChannels,length,source.sampleRate);for(let c=0;c<source.numberOfChannels;c++){const a=source.getChannelData(c),b=out.getChannelData(c);for(let i=0;i<length;i++){const p=Math.min(a.length-1,i*factor),lo=Math.floor(p),hi=Math.min(a.length-1,lo+1),f=p-lo;b[i]=a[lo]*(1-f)+a[hi]*f}}return out}finally{ctx.close().catch(()=>{})}
}
function biquad(data,coeff){
 const out=new Float32Array(data.length);let x1=0,x2=0,y1=0,y2=0;
 const b0=coeff.b0/coeff.a0,b1=coeff.b1/coeff.a0,b2=coeff.b2/coeff.a0,a1=coeff.a1/coeff.a0,a2=coeff.a2/coeff.a0;
 for(let i=0;i<data.length;i++){const x=data[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;out[i]=y;x2=x1;x1=x;y2=y1;y1=y}
 return out;
}
function peakingCoefficients(sr,freq,gainDb,q=0.8){
 const A=Math.pow(10,gainDb/40),w=2*Math.PI*Math.min(freq,sr*.45)/sr,alpha=Math.sin(w)/(2*q),c=Math.cos(w);
 return {b0:1+alpha*A,b1:-2*c,b2:1-alpha*A,a0:1+alpha/A,a1:-2*c,a2:1-alpha/A};
}
function shelfCoefficients(sr,freq,gainDb,type){
 const A=Math.pow(10,gainDb/40),w=2*Math.PI*Math.min(freq,sr*.45)/sr,c=Math.cos(w),sn=Math.sin(w),alpha=sn/Math.SQRT2,beta=2*Math.sqrt(A)*alpha;
 if(type==='low')return {b0:A*((A+1)-(A-1)*c+beta),b1:2*A*((A-1)-(A+1)*c),b2:A*((A+1)-(A-1)*c-beta),a0:(A+1)+(A-1)*c+beta,a1:-2*((A-1)+(A+1)*c),a2:(A+1)+(A-1)*c-beta};
 return {b0:A*((A+1)+(A-1)*c+beta),b1:-2*A*((A-1)+(A+1)*c),b2:A*((A+1)+(A-1)*c-beta),a0:(A+1)-(A-1)*c+beta,a1:2*((A-1)-(A+1)*c),a2:(A+1)-(A-1)*c-beta};
}
function equalizeBuffer(source,bass,mid,treble){
 for(const g of [bass,mid,treble])if(!Number.isFinite(g)||g<-12||g>12)throw new Error('Equalizer bands must be between −12 and +12 dB.');
 const ctx=context();try{const out=makeBuffer(ctx,source.numberOfChannels,source.length,source.sampleRate),filters=[shelfCoefficients(source.sampleRate,250,bass,'low'),peakingCoefficients(source.sampleRate,1000,mid,.8),shelfCoefficients(source.sampleRate,4000,treble,'high')];
 for(let c=0;c<source.numberOfChannels;c++){let data=source.getChannelData(c);for(const f of filters)data=biquad(data,f);out.copyToChannel(data,c)}return out}finally{ctx.close().catch(()=>{})}
}
function noiseGateBuffer(source,thresholdDb,reductionPercent){
 if(!Number.isFinite(thresholdDb)||thresholdDb<-80||thresholdDb>-10||!Number.isFinite(reductionPercent)||reductionPercent<0||reductionPercent>100)throw new Error('Invalid noise reduction settings.');
 const threshold=Math.pow(10,thresholdDb/20),floor=1-reductionPercent/100,ctx=context();
 try{const out=makeBuffer(ctx,source.numberOfChannels,source.length,source.sampleRate),attack=Math.exp(-1/(source.sampleRate*.004)),release=Math.exp(-1/(source.sampleRate*.07));
 for(let c=0;c<source.numberOfChannels;c++){const input=source.getChannelData(c),dest=out.getChannelData(c);let env=0;for(let i=0;i<input.length;i++){const x=Math.abs(input[i]),k=x>env?attack:release;env=k*env+(1-k)*x;let gain;if(env<=threshold*.7)gain=floor;else if(env>=threshold*1.3)gain=1;else{const t=(env-threshold*.7)/(threshold*.6);gain=floor+(1-floor)*t}dest[i]=input[i]*gain}}return out}finally{ctx.close().catch(()=>{})}
}
function fadeBuffer(source,fadeInMs,fadeOutMs){
 const sr=source.sampleRate,fi=Math.floor(Math.max(0,fadeInMs)*sr/1000),fo=Math.floor(Math.max(0,fadeOutMs)*sr/1000);if(fi>source.length||fo>source.length||fi+fo>source.length)throw new Error('Fade durations must fit within the audio duration.');
 const ctx=context();try{const out=makeBuffer(ctx,source.numberOfChannels,source.length,sr);for(let c=0;c<source.numberOfChannels;c++){const a=source.getChannelData(c),b=out.getChannelData(c);for(let i=0;i<a.length;i++){let g=1;if(fi&&i<fi)g*=.5-.5*Math.cos(Math.PI*i/fi);const fromEnd=a.length-1-i;if(fo&&fromEnd<fo)g*=.5-.5*Math.cos(Math.PI*fromEnd/fo);b[i]=a[i]*g}}return out}finally{ctx.close().catch(()=>{})}
}
function normalizeBuffer(source,targetDb){
 if(!Number.isFinite(targetDb)||targetDb<-24||targetDb>0)throw new Error('Target peak must be between −24 and 0 dBFS.');
 let peak=0;for(let c=0;c<source.numberOfChannels;c++)for(const x of source.getChannelData(c))peak=Math.max(peak,Math.abs(x));if(peak===0)throw new Error('This audio is silent and cannot be peak-normalized.');
 const gain=Math.pow(10,targetDb/20)/peak,ctx=context();try{const out=makeBuffer(ctx,source.numberOfChannels,source.length,source.sampleRate);for(let c=0;c<source.numberOfChannels;c++){const a=source.getChannelData(c),b=out.getChannelData(c);for(let i=0;i<a.length;i++)b[i]=a[i]*gain}return {buffer:out,gain,peak}}finally{ctx.close().catch(()=>{})}
}
function removeSilenceBuffer(source,thresholdDb,minSilenceSec){
 if(!Number.isFinite(thresholdDb)||thresholdDb<-80||thresholdDb>-10||!Number.isFinite(minSilenceSec)||minSilenceSec<.1||minSilenceSec>10)throw new Error('Invalid silence detection settings.');
 const block=Math.max(1,Math.floor(source.sampleRate*.01)),threshold=Math.pow(10,thresholdDb/20),blocks=Math.ceil(source.length/block),silent=new Uint8Array(blocks);
 for(let b=0;b<blocks;b++){const a=b*block,z=Math.min(source.length,a+block);let sum=0,count=0;for(let c=0;c<source.numberOfChannels;c++){const d=source.getChannelData(c);for(let i=a;i<z;i++){sum+=d[i]*d[i];count++}}silent[b]=Math.sqrt(sum/Math.max(1,count))<threshold?1:0}
 const minBlocks=Math.max(1,Math.ceil(minSilenceSec*source.sampleRate/block)),remove=new Uint8Array(blocks);
 for(let i=0;i<blocks;){if(!silent[i]){i++;continue}let j=i+1;while(j<blocks&&silent[j])j++;if(j-i>=minBlocks)for(let k=i;k<j;k++)remove[k]=1;i=j}
 const segments=[];let start=-1;for(let b=0;b<blocks;b++){if(!remove[b]&&start<0)start=b*block;if((remove[b]||b===blocks-1)&&start>=0){const end=remove[b]?b*block:source.length;if(end>start)segments.push([start,Math.min(source.length,end)]);start=-1}}
 if(!segments.length)throw new Error('No audio above the selected threshold was found.');
 const total=segments.reduce((n,x)=>n+x[1]-x[0],0),cross=Math.floor(source.sampleRate*.005),outLen=total-cross*Math.max(0,segments.length-1),ctx=context();
 try{const out=makeBuffer(ctx,source.numberOfChannels,outLen,source.sampleRate);let cursor=0;
 for(let j=0;j<segments.length;j++){const [a,z]=segments[j],n=z-a,overlap=j?Math.min(cross,n,cursor):0;for(let c=0;c<source.numberOfChannels;c++){const src=source.getChannelData(c),dst=out.getChannelData(c);if(overlap){for(let i=0;i<overlap;i++){const t=(i+1)/(overlap+1),pos=cursor-overlap+i;dst[pos]=dst[pos]*(1-t)+src[a+i]*t}for(let i=overlap;i<n;i++)dst[cursor+i-overlap]=src[a+i]}else for(let i=0;i<n;i++)dst[cursor+i]=src[a+i]}cursor+=n-overlap}
 return {buffer:out,removedSeconds:source.duration-out.duration,removedSegments:Math.max(0,segments.length-1)}}finally{ctx.close().catch(()=>{})}
}
function loopBuffer(source,repetitions,gapMs){
 if(!Number.isInteger(repetitions)||repetitions<2||repetitions>50||!Number.isFinite(gapMs)||gapMs<0||gapMs>5000)throw new Error('Choose 2–50 repetitions and a gap from 0–5000 ms.');
 const gap=Math.floor(source.sampleRate*gapMs/1000),length=source.length*repetitions+gap*(repetitions-1),ctx=context();try{const out=makeBuffer(ctx,source.numberOfChannels,length,source.sampleRate);for(let c=0;c<source.numberOfChannels;c++){const a=source.getChannelData(c),b=out.getChannelData(c);for(let r=0;r<repetitions;r++)b.set(a,r*(source.length+gap))}return out}finally{ctx.close().catch(()=>{})}
}
function splitBuffer(source,clipSeconds,maxClips){
 if(!Number.isFinite(clipSeconds)||clipSeconds<1||clipSeconds>3600||!Number.isInteger(maxClips)||maxClips<2||maxClips>100)throw new Error('Choose a clip length of 1–3600 seconds and a clip limit of 2–100.');
 const size=Math.floor(clipSeconds*source.sampleRate),count=Math.ceil(source.length/size);if(count>maxClips)throw new Error('This would create '+count+' clips. Increase the clip length or maximum clip count.');
 const ctx=context();try{const out=[];for(let n=0;n<count;n++){const start=n*size,end=Math.min(source.length,start+size),clip=makeBuffer(ctx,source.numberOfChannels,end-start,source.sampleRate);for(let c=0;c<source.numberOfChannels;c++)clip.copyToChannel(source.getChannelData(c).subarray(start,end),c);out.push(clip)}return out}finally{ctx.close().catch(()=>{})}
}
function clipList(clips){
 const box=document.createElement('div');box.className='audio-split-results';
 clips.forEach((clip,i)=>{const blob=wavBlob(clip),url=URL.createObjectURL(blob),row=document.createElement('div');row.className='audio-split-row';const label=document.createElement('span');label.textContent='Part '+String(i+1).padStart(2,'0')+' · '+clip.duration.toFixed(2)+' seconds';const link=document.createElement('a');link.href=url;link.download='audio-part-'+String(i+1).padStart(2,'0')+'.wav';link.textContent='Download WAV';link.className='secondary-btn';row.append(label,link);box.append(row)});return box
}
async function run(tool,api){
 const id=tool.slug,input=document.querySelector('#audio-files'),files=[...(input?.files||[])];
 if(id==='audio-recorder'){api.setStatus('Use Start recording, then Stop recording to create your audio file.');return}
 if(!files.length)throw new Error(id==='audio-merger'?'Choose at least two audio files.':'Choose an audio file first.');
 if(id==='audio-merger'&&files.length<2)throw new Error('Choose at least two audio files.');
 if(id==='audio-merger'){const buffers=[];for(const file of files)buffers.push(await decode(file));const merged=mergeBuffers(buffers);api.showResult(wavBlob(merged),'merged-audio.wav',files.length+' files joined · '+merged.duration.toFixed(2)+' seconds');return}
 const file=files[0],buffer=await decode(file);
 if(id==='audio-converter'&&$('#audio-format')?.value!=='wav'){const mime=$('#audio-format').value,ext=mime.startsWith('audio/ogg')?'ogg':'webm',blob=await encodeCompressed(buffer,mime,128000);api.showResult(blob,'converted-audio.'+ext,'Compressed audio conversion completed.');return}
 if(id==='audio-compressor'){const mime=$('#audio-format')?.value;if(!mime)throw new Error('No compressed audio encoder is available in this browser. Use Audio Converter for WAV output.');const bitrate=Number($('#audio-bitrate').value)||96000,blob=await encodeCompressed(buffer,mime,bitrate),ext=mime.startsWith('audio/ogg')?'ogg':'webm';api.showResult(blob,'compressed-audio.'+ext,'Opus encoding · '+Math.round(bitrate/1000)+' kbps · '+formatBytes(blob.size));return}
 if(id==='audio-metadata-viewer'){api.showResult(metadata(file,buffer),'audio-metadata.txt','Audio properties · '+formatBytes(file.size));return}
 if(id==='audio-waveform-generator'){const blob=await waveform(buffer,Number($('#audio-wave-width').value),Number($('#audio-wave-height').value));if(!blob)throw new Error('Could not create a PNG waveform in this browser.');api.showResult(blob,'audio-waveform.png','Waveform image · '+buffer.duration.toFixed(2)+' seconds');return}
 if(id==='audio-splitter'){const clips=splitBuffer(buffer,Number($('#audio-split-length').value),Number($('#audio-split-limit').value));api.showResult(clipList(clips),'','Split into '+clips.length+' WAV clips');return}
 let output=buffer,name='processed-audio.wav',meta='';
 if(id==='audio-cutter'){const start=Number($('#audio-start').value||0),endValue=$('#audio-end').value,end=endValue===''?buffer.duration:Number(endValue);if(start<0||end>buffer.duration||end<=start)throw new Error('Enter a valid range between 0 and '+buffer.duration.toFixed(2)+' seconds.');output=trimBuffer(buffer,start,end);name='audio-clip.wav'}
 else if(id==='audio-trimmer'){const start=Number($('#audio-trim-start').value||0),tail=Number($('#audio-trim-end').value||0),end=buffer.duration-tail;if(start<0||tail<0||start>=end)throw new Error('Start and end trims must leave some audio.');output=trimBuffer(buffer,start,end);name='trimmed-audio.wav';meta=(start+tail).toFixed(2)+' seconds removed'}
 else if(id==='audio-speed-changer'){output=speedBuffer(buffer,Number($('#audio-speed').value));name='speed-changed-audio.wav'}
 else if(id==='audio-volume-changer'){output=gainBuffer(buffer,Number($('#audio-volume').value));name='volume-changed-audio.wav'}
 else if(id==='audio-converter'||id==='audio-to-wav'){output=buffer;name='converted-audio.wav'}
 else if(id==='audio-reverser'){output=reverseBuffer(buffer);name='reversed-audio.wav'}
 else if(id==='audio-pitch-changer'){const semi=Number($('#audio-pitch').value);output=pitchBuffer(buffer,semi);name='pitch-changed-audio.wav';meta=(semi>0?'+':'')+semi+' semitones'}
 else if(id==='audio-equalizer'){output=equalizeBuffer(buffer,Number($('#audio-bass').value),Number($('#audio-mid').value),Number($('#audio-treble').value));name='equalized-audio.wav'}
 else if(id==='audio-noise-reducer'){output=noiseGateBuffer(buffer,Number($('#audio-noise-threshold').value),Number($('#audio-noise-reduction').value));name='noise-reduced-audio.wav';meta='Basic noise gate applied'}
 else if(id==='audio-fade-in-out'){const a=Number($('#audio-fade-in').value),b=Number($('#audio-fade-out').value);output=fadeBuffer(buffer,a,b);name='faded-audio.wav';meta='Fade in '+a+' ms · fade out '+b+' ms'}
 else if(id==='audio-normalizer'){const result=normalizeBuffer(buffer,Number($('#audio-target').value));output=result.buffer;name='normalized-audio.wav';meta='Peak adjusted from '+(20*Math.log10(result.peak)).toFixed(2)+' dBFS'}
 else if(id==='audio-silence-remover'){const result=removeSilenceBuffer(buffer,Number($('#audio-silence-threshold').value),Number($('#audio-silence-min').value));output=result.buffer;name='silence-removed-audio.wav';meta=result.removedSeconds.toFixed(2)+' seconds of silence removed'}
 else if(id==='audio-loop-maker'){const repeats=Number($('#audio-loop-count').value),gap=Number($('#audio-loop-gap').value);output=loopBuffer(buffer,repeats,gap);name='looped-audio.wav';meta=repeats+' repetitions'}
 else throw new Error('This audio operation is not implemented in the current chunk.');
 api.showResult(wavBlob(output),name,(meta?meta+' · ':'')+output.duration.toFixed(2)+' seconds · WAV PCM 16-bit');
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
window.RUVSAudio={supports,render,run,_test:{wavBlob,trimBuffer,speedBuffer,gainBuffer,mergeBuffers,formatBytes,reverseBuffer,pitchBuffer,equalizeBuffer,noiseGateBuffer,fadeBuffer,normalizeBuffer,removeSilenceBuffer,loopBuffer,splitBuffer}};
})();