(()=>{'use strict';
const SUPPORTED=new Set(['audio-converter','audio-compressor','audio-cutter','audio-merger','audio-speed-changer','audio-volume-changer','audio-to-wav','audio-metadata-viewer','audio-waveform-generator','audio-recorder','audio-trimmer','audio-splitter','audio-reverser','audio-pitch-changer','audio-equalizer','audio-noise-reducer','audio-fade-in-out','audio-normalizer','audio-silence-remover','audio-loop-maker','audio-extractor','audio-channel-converter','stereo-to-mono-converter','mono-to-stereo-converter','audio-visualizer','audio-frequency-analyzer','audio-spectrum-analyzer','audio-joiner','audio-metadata-editor','audio-to-base64']);
const $=(root,sel)=>sel?root.querySelector(sel):document.querySelector(root),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let activeRecorder=null,activeStream=null,recordedChunks=[],recordingTimer=null,recordingStarted=0;
function supports(slug){return SUPPORTED.has(slug)}
function mimeOptions(){if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return [];return [['audio/webm;codecs=opus','WebM (Opus)'],['audio/ogg;codecs=opus','OGG (Opus)']].filter(x=>MediaRecorder.isTypeSupported(x[0]))}
function fileInput(multiple=false){return '<label class="field-label">Choose audio file'+(multiple?'s':'')+'<input class="file-input" id="audio-files" type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.webm" '+(multiple?'multiple':'')+'></label><p class="audio-help">Supported formats depend on the audio decoders available in your browser.</p>'}
function render(tool,container,api){
 const id=tool.slug;
 if(id==='audio-recorder'){container.innerHTML='<div class="audio-recorder-panel"><div class="audio-recorder-indicator" id="audio-rec-indicator"><span></span> Ready to record</div><div class="audio-recorder-time" id="audio-rec-time">00:00</div><div class="audio-recorder-controls"><button class="primary-btn" type="button" id="audio-rec-start">Start recording</button><button class="secondary-btn" type="button" id="audio-rec-stop" disabled>Stop recording</button></div><p class="audio-help">Your browser will ask for microphone permission. Recording stays on this device and is not uploaded to Ruvs.</p></div>';bindRecorder(api);return}
 let html=fileInput(id==='audio-merger'||id==='audio-joiner');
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
 else if(id==='audio-extractor')html='<label class="field-label">Choose a video file<input class="file-input" id="audio-video-file" type="file" accept="video/*,.mp4,.webm,.mov,.mkv"></label><p class="audio-help">Extract the audio track from a video. The video format must be playable by your browser. Export uses a supported WebM/OGG audio encoder.</p>';
 else if(id==='audio-channel-converter')html+='<div class="audio-options"><label>Output channel layout<select id="audio-channel-count"><option value="1">Mono · 1 channel</option><option value="2" selected>Stereo · 2 channels</option></select></label></div><p class="audio-help">Convert supported audio into mono or stereo. Mono downmix averages the source channels; stereo upmix duplicates mono when needed.</p>';
 else if(id==='stereo-to-mono-converter')html+='<p class="audio-help">Combine the left and right channels into one mono channel by averaging them.</p>';
 else if(id==='mono-to-stereo-converter')html+='<p class="audio-help">Duplicate a mono channel into left and right stereo channels.</p>';
 else if(id==='audio-visualizer')html+='<p class="audio-help">Play your audio with a live animated frequency display. Use the snapshot button to save the current visualization as a PNG.</p>';
 else if(id==='audio-frequency-analyzer')html+='<div class="audio-options"><label>Maximum peaks to report<select id="audio-frequency-count"><option value="5">5 peaks</option><option value="10" selected>10 peaks</option><option value="15">15 peaks</option><option value="20">20 peaks</option></select></label></div><p class="audio-help">Find the strongest frequency peaks in a sample of the audio. Results are approximate and depend on the selected file.</p>';
 else if(id==='audio-spectrum-analyzer')html+='<div class="audio-options"><label>Chart width<input id="audio-spectrum-width" type="number" min="480" max="2400" value="1200"></label><label>Chart height<input id="audio-spectrum-height" type="number" min="240" max="1200" value="420"></label></div><p class="audio-help">Create a frequency-spectrum chart from the selected audio.</p>';
 else if(id==='audio-joiner')html=fileInput(true)+'<div class="audio-options"><label>Gap between files (milliseconds)<input id="audio-join-gap" type="number" min="0" max="5000" value="0" step="10"></label><label>Crossfade duration (milliseconds)<input id="audio-join-fade" type="number" min="0" max="3000" value="0" step="10"></label></div><p class="audio-help">Join multiple audio files in selection order, optionally adding silence or a short crossfade between clips.</p>';
 else if(id==='audio-metadata-editor')html+='<div class="audio-options"><label>Title<input id="audio-tag-title" placeholder="Track title"></label><label>Artist<input id="audio-tag-artist" placeholder="Artist"></label><label>Album<input id="audio-tag-album" placeholder="Album"></label><label>Year<input id="audio-tag-year" placeholder="2026"></label><label>Comment<input id="audio-tag-comment" placeholder="Comment"></label></div><p class="audio-help">Write standard RIFF INFO fields into a WAV file. The audio is re-exported as WAV with the details you enter.</p>';
 else if(id==='audio-to-base64')html+='<div class="audio-options"><label>Base64 output<select id="audio-base64-mode"><option value="data">Data URL (includes MIME type)</option><option value="raw">Base64 only</option></select></label></div><p class="audio-help">Convert the original audio file bytes to Base64 text without changing the audio.</p>';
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
function convertChannelCount(source,count){
 if(![1,2].includes(count))throw new Error('Choose mono or stereo output.');
 if(count===source.numberOfChannels)return source;
 const ctx=context();try{const out=makeBuffer(ctx,count,source.length,source.sampleRate);
  if(count===1){for(let i=0;i<source.length;i++){let sum=0;for(let c=0;c<source.numberOfChannels;c++)sum+=source.getChannelData(c)[i];out.getChannelData(0)[i]=sum/source.numberOfChannels}}
  else{for(let c=0;c<2;c++){const src=source.getChannelData(Math.min(c,source.numberOfChannels-1)),dest=out.getChannelData(c);dest.set(src)}}
  return out
 }finally{ctx.close().catch(()=>{})}
}
function joinBuffersAdvanced(buffers,gapMs,crossfadeMs){
 if(buffers.length<2)throw new Error('Choose at least two audio files to join.');
 if(!Number.isFinite(gapMs)||gapMs<0||gapMs>5000||!Number.isFinite(crossfadeMs)||crossfadeMs<0||crossfadeMs>3000)throw new Error('Gap must be 0–5000 ms and crossfade 0–3000 ms.');
 if(gapMs>0&&crossfadeMs>0)throw new Error('Choose either a gap or a crossfade, not both.');
 const rate=Math.max(...buffers.map(b=>b.sampleRate)),channels=Math.min(2,Math.max(...buffers.map(b=>b.numberOfChannels))),normalized=buffers.map(b=>({b,len:Math.ceil(b.length*rate/b.sampleRate)})),gap=Math.floor(gapMs*rate/1000),fade=Math.floor(crossfadeMs*rate/1000);
 let total=0;for(let i=0;i<normalized.length;i++){const n=normalized[i].len;if(i)total+=n-(fade?Math.min(fade,n,normalized[i-1].len):0)+(gap);else total=n}
 const ctx=context();try{const out=makeBuffer(ctx,channels,total,rate);let cursor=0;
  for(let k=0;k<normalized.length;k++){const {b,len}=normalized[k],prev=k?Math.min(fade,len,normalized[k-1].len):0;if(k&&gap){cursor+=gap}
   for(let c=0;c<channels;c++){const src=b.getChannelData(Math.min(c,b.numberOfChannels-1)),dest=out.getChannelData(c);for(let i=0;i<len;i++){const p=i*b.sampleRate/rate,lo=Math.floor(p),hi=Math.min(b.length-1,lo+1),f=p-lo,val=src[lo]*(1-f)+src[hi]*f;if(i<prev){const t=(i+1)/(prev+1),pos=cursor-prev+i;dest[pos]=dest[pos]*(1-t)+val*t}else dest[cursor+i-prev]=val}}
   cursor+=len-prev;
  }
  return out
 }finally{ctx.close().catch(()=>{})}
}
function fftMagnitudes(buffer,limit=8192){
 const n0=Math.min(limit,buffer.length),n=2**Math.floor(Math.log2(n0));if(n<32)throw new Error('Audio is too short for frequency analysis.');
 const input=new Float64Array(n),re=new Float64Array(n),im=new Float64Array(n),offset=Math.max(0,Math.floor((buffer.length-n)/2));
 for(let i=0;i<n;i++){let v=0;for(let c=0;c<buffer.numberOfChannels;c++)v+=buffer.getChannelData(c)[offset+i];v/=buffer.numberOfChannels;input[i]=v*(.5-.5*Math.cos(2*Math.PI*i/(n-1)))}
 re.set(input);
 for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]]}}
 for(let len=2;len<=n;len<<=1){const angle=-2*Math.PI/len,wlenR=Math.cos(angle),wlenI=Math.sin(angle);for(let i=0;i<n;i+=len){let wr=1,wi=0;for(let j=0;j<len/2;j++){const u=i+j,v=i+j+len/2,vr=re[v]*wr-im[v]*wi,vi=re[v]*wi+im[v]*wr;re[v]=re[u]-vr;im[v]=im[u]-vi;re[u]+=vr;im[u]+=vi;const next=wr*wlenR-wi*wlenI;wi=wr*wlenI+wi*wlenR;wr=next}}}
 const mags=new Float64Array(n/2);for(let i=0;i<n/2;i++)mags[i]=Math.hypot(re[i],im[i])/(n/2);
 return {magnitudes:mags,size:n,sampleRate:buffer.sampleRate,binHz:buffer.sampleRate/n};
}
function frequencyPeaks(buffer,count=10){
 const {magnitudes,size,binHz}=fftMagnitudes(buffer),peaks=[];
 for(let i=2;i<magnitudes.length-1;i++){const hz=i*binHz;if(hz<20||hz>20000)continue;const m=magnitudes[i];if(m>magnitudes[i-1]&&m>=magnitudes[i+1])peaks.push({hz,m})}
 peaks.sort((a,b)=>b.m-a.m);
 return peaks.slice(0,Math.max(1,Math.min(20,count))).map(p=>({frequency:p.hz,magnitude:p.m,db:20*Math.log10(Math.max(1e-10,p.m))}));
}
function spectrumCanvas(buffer,width,height){
 const {magnitudes,binHz}=fftMagnitudes(buffer),w=Math.max(480,Math.min(2400,Math.round(width)||1200)),h=Math.max(240,Math.min(1200,Math.round(height)||420)),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d'),left=62,right=22,top=25,bottom=48,plotW=w-left-right,plotH=h-top-bottom,maxDb=-10,minDb=-100;
 c.fillStyle='#ffffff';c.fillRect(0,0,w,h);c.font='12px Arial';c.strokeStyle='#e6f4f1';c.fillStyle='#5f6368';c.lineWidth=1;
 for(let db=-100;db<=-10;db+=15){const y=top+(maxDb-db)/(maxDb-minDb)*plotH;c.beginPath();c.moveTo(left,y);c.lineTo(w-right,y);c.stroke();c.fillText(db+' dB',8,y+4)}
 const marks=[20,50,100,200,500,1000,2000,5000,10000,20000],freqMax=Math.min(20000,buffer.sampleRate/2);
 for(const hz of marks){if(hz>freqMax)continue;const x=left+Math.log(hz/20)/Math.log(freqMax/20)*plotW;c.beginPath();c.moveTo(x,top);c.lineTo(x,h-top-bottom);c.stroke();c.fillText(hz>=1000?(hz/1000)+'k':String(hz),x-10,h-17)}
 c.beginPath();c.strokeStyle='#128C7E';c.lineWidth=2;
 for(let x=0;x<plotW;x++){const hz=20*Math.pow(freqMax/20,x/Math.max(1,plotW-1)),idx=Math.min(magnitudes.length-1,Math.max(1,Math.round(hz/binHz))),db=Math.max(minDb,Math.min(maxDb,20*Math.log10(Math.max(1e-10,magnitudes[idx])))),y=top+(maxDb-db)/(maxDb-minDb)*plotH;if(x===0)c.moveTo(left+x,y);else c.lineTo(left+x,y)}
 c.stroke();c.fillStyle='#202124';c.fillText('Frequency (Hz)',w/2-38,h-3);
 return canvas;
}
async function visualizerPreview(file){
 const wrapper=document.createElement('div');wrapper.className='audio-visualizer-result';
 const audio=document.createElement('audio');audio.controls=true;audio.preload='metadata';audio.src=URL.createObjectURL(file);
 const canvas=document.createElement('canvas');canvas.className='audio-visualizer-canvas';canvas.width=1000;canvas.height=280;
 const controls=document.createElement('div');controls.className='audio-visualizer-actions';
 const snapshot=document.createElement('button');snapshot.type='button';snapshot.className='secondary-btn';snapshot.textContent='Save visualization PNG';
 const note=document.createElement('p');note.className='audio-help';note.textContent='Press play to start the live visualization. Audio remains in this tab.';
 controls.append(snapshot);wrapper.append(audio,canvas,controls,note);
 let ctx=null,source=null,analyser=null,frame=0;
 const draw=()=>{if(!analyser)return;const data=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(data);const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.fillStyle='#101d1b';c.fillRect(0,0,w,h);const bars=64,step=Math.max(1,Math.floor(data.length/bars)),gap=3,bw=(w-gap*(bars-1))/bars;
  for(let i=0;i<bars;i++){let sum=0;for(let j=0;j<step;j++)sum+=data[i*step+j]||0;const v=sum/step/255,bh=Math.max(2,v*(h-28));c.fillStyle='#128C7E';c.fillRect(i*(bw+gap),h-bh,bw,bh)}frame=requestAnimationFrame(draw)};
 audio.addEventListener('play',async()=>{try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;ctx=new C();analyser=ctx.createAnalyser();analyser.fftSize=2048;source=ctx.createMediaElementSource(audio);source.connect(analyser);analyser.connect(ctx.destination)}await ctx.resume();if(!frame)draw()}catch(e){note.textContent=e.message||'Live visualization is not available in this browser.'}});
 audio.addEventListener('pause',()=>{if(frame){cancelAnimationFrame(frame);frame=0}});
 audio.addEventListener('ended',()=>{if(frame){cancelAnimationFrame(frame);frame=0}});
 snapshot.addEventListener('click',()=>canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='audio-visualizer.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)},'image/png'));
 return wrapper;
}
async function wavMetadataBlob(buffer,fields){
 const base=wavBlob(buffer),src=new Uint8Array(await base.arrayBuffer()),chunks=[];
 const enc=new TextEncoder(),put=(s)=>Array.from(s).map(c=>c.charCodeAt(0));
 const tags=[['INAM','title'],['IART','artist'],['IPRD','album'],['ICRD','year'],['ICMT','comment']];
 for(const [id,key] of tags){const value=String(fields[key]||'').trim();if(!value)continue;const bytes=enc.encode(value+'\0'),size=bytes.length,pad=size%2?[0]:[];chunks.push(...put(id),size&255,(size>>>8)&255,(size>>>16)&255,(size>>>24)&255,...bytes,...pad)}
 const info=[...put('INFO'),...chunks],listSize=info.length,list=[...put('LIST'),listSize&255,(listSize>>>8)&255,(listSize>>>16)&255,(listSize>>>24)&255,...info],out=new Uint8Array(src.length+list.length);out.set(src);out.set(list,src.length);
 const view=new DataView(out.buffer);view.setUint32(4,out.length-8,true);return new Blob([out],{type:'audio/wav'});
}
async function fileBase64(file,mode){
 if(file.size>25*1024*1024)throw new Error('For performance, Base64 conversion is limited to 25 MB per file.');
 const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error('Could not read this audio file.'));reader.readAsDataURL(file)});
 return mode==='raw'?data.slice(data.indexOf(',')+1):data;
}
async function run(tool,api){
 const id=tool.slug,input=document.querySelector('#audio-files'),files=[...(input?.files||[])];
 if(id==='audio-recorder'){api.setStatus('Use Start recording, then Stop recording to create your audio file.');return}
 if(id==='audio-extractor'){
  const file=document.querySelector('#audio-video-file')?.files?.[0];if(!file)throw new Error('Choose a video file first.');
  if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)throw new Error('This browser does not support audio-track recording.');const mime=['audio/webm;codecs=opus','audio/ogg;codecs=opus'].find(x=>MediaRecorder.isTypeSupported(x));if(!mime)throw new Error('No supported compressed audio encoder is available in this browser.');
  const video=document.createElement('video'),url=URL.createObjectURL(file);video.preload='auto';video.src=url;video.muted=false;
  try{await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('This video format cannot be decoded by your browser.'))});if(!video.captureStream&&!video.mozCaptureStream)throw new Error('Video audio extraction is not supported by this browser.');
   const capture=(video.captureStream||video.mozCaptureStream).call(video),tracks=capture.getAudioTracks();if(!tracks.length)throw new Error('No audio track was found in this video.');
   const stream=new MediaStream(tracks),chunks=[],recorder=new MediaRecorder(stream,{mimeType:mime});
   const done=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};recorder.onerror=e=>reject(e.error||new Error('Audio extraction failed.'));recorder.onstop=()=>resolve(new Blob(chunks,{type:mime.split(';')[0]}))});
   recorder.start(250);const playbackDone=new Promise(resolve=>{video.onended=resolve;video.onerror=resolve});await video.play();await playbackDone;if(recorder.state!=='inactive')recorder.stop();const blob=await done;if(!blob.size)throw new Error('No audio data could be extracted.');const ext=mime.startsWith('audio/ogg')?'ogg':'webm';api.showResult(blob,'extracted-audio.'+ext,'Audio track extracted from '+file.name);
  }finally{video.pause();URL.revokeObjectURL(url)}
  return;
 }
 if(!files.length)throw new Error(id==='audio-merger'||id==='audio-joiner'?'Choose at least two audio files.':'Choose an audio file first.');
 if(id==='audio-to-base64'){const text=await fileBase64(files[0],$('#audio-base64-mode')?.value);api.showResult(text,'audio-base64.txt','Base64 output · '+files[0].size.toLocaleString()+' source bytes');return}
 if(['audio-merger','audio-joiner'].includes(id)&&files.length<2)throw new Error('Choose at least two audio files.');
 if(id==='audio-merger'||id==='audio-joiner'){const buffers=[];for(const file of files)buffers.push(await decode(file));const merged=id==='audio-joiner'?joinBuffersAdvanced(buffers,Number($('#audio-join-gap').value),Number($('#audio-join-fade').value)):mergeBuffers(buffers);api.showResult(wavBlob(merged),id==='audio-joiner'?'joined-audio.wav':'merged-audio.wav',files.length+' files joined · '+merged.duration.toFixed(2)+' seconds');return}
 const file=files[0],buffer=await decode(file);
 if(id==='audio-visualizer'){api.showResult(await visualizerPreview(file),'','Live audio visualizer');return}
 if(id==='audio-frequency-analyzer'){const peaks=frequencyPeaks(buffer,Number($('#audio-frequency-count').value)||10);const output=['Frequency analysis · '+file.name,'Resolution: '+(buffer.sampleRate/fftMagnitudes(buffer).size).toFixed(2)+' Hz per bin','','Rank | Frequency (Hz) | Level (dBFS)','-----|---------------|-----------',...peaks.map((p,i)=>String(i+1).padStart(2,'0')+' | '+p.frequency.toFixed(2)+' | '+p.db.toFixed(2))].join('\n');api.showResult(output,'frequency-analysis.txt',peaks.length+' frequency peaks found');return}
 if(id==='audio-spectrum-analyzer'){const canvas=spectrumCanvas(buffer,Number($('#audio-spectrum-width').value),Number($('#audio-spectrum-height').value));const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('Could not create a spectrum image.');api.showResult(blob,'audio-spectrum.png','Frequency spectrum · '+file.name);return}
 if(['stereo-to-mono-converter','mono-to-stereo-converter','audio-channel-converter'].includes(id)){
  let count=id==='stereo-to-mono-converter'?1:id==='mono-to-stereo-converter'?2:Number($('#audio-channel-count').value);
  if(id==='stereo-to-mono-converter'&&buffer.numberOfChannels!==2)throw new Error('This file is not stereo. Choose a file with exactly two channels.');
  if(id==='mono-to-stereo-converter'&&buffer.numberOfChannels!==1)throw new Error('This file is not mono. Choose a file with exactly one channel.');
  const out=convertChannelCount(buffer,count);api.showResult(wavBlob(out),count===1?'mono-audio.wav':'stereo-audio.wav','Converted to '+(count===1?'mono':'stereo')+' · WAV PCM 16-bit');return;
 }
 if(id==='audio-metadata-editor'){
  const fields={title:$('#audio-tag-title').value,artist:$('#audio-tag-artist').value,album:$('#audio-tag-album').value,year:$('#audio-tag-year').value,comment:$('#audio-tag-comment').value};
  if(fields.year&&!/^\d{4}$/.test(fields.year))throw new Error('Enter a four-digit year or leave it blank.');
  const blob=await wavMetadataBlob(buffer,fields);api.showResult(blob,'audio-with-metadata.wav','WAV exported with RIFF INFO metadata. Not all players display every field.');return;
 }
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
window.RuvsAudio={supports,render,run,_test:{wavBlob,trimBuffer,speedBuffer,gainBuffer,mergeBuffers,formatBytes,reverseBuffer,pitchBuffer,equalizeBuffer,noiseGateBuffer,fadeBuffer,normalizeBuffer,removeSilenceBuffer,loopBuffer,splitBuffer,convertChannelCount,joinBuffersAdvanced,fftMagnitudes,frequencyPeaks,wavMetadataBlob}};
})();