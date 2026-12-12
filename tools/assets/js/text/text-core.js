(()=>{'use strict';
const $=s=>document.querySelector(s),val=id=>$('#'+id)?.value??'',txt=()=>val('text-input'),txt2=()=>val('text-input2'),num=(id,d=0)=>Number(val(id))||d;
const nato={a:'Alfa',b:'Bravo',c:'Charlie',d:'Delta',e:'Echo',f:'Foxtrot',g:'Golf',h:'Hotel',i:'India',j:'Juliett',k:'Kilo',l:'Lima',m:'Mike',n:'November',o:'Oscar',p:'Papa',q:'Quebec',r:'Romeo',s:'Sierra',t:'Tango',u:'Uniform',v:'Victor',w:'Whiskey',x:'X-ray',y:'Yankee',z:'Zulu'};
function words(s){return s.trim()?s.trim().split(/\s+/):[]}function lines(s){return s.split(/\r?\n/)}function sentences(s){return s.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[]}function slug(s){return s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
async function run(id,api){let s=txt(),b=txt2(),v=val('option'),n=num('count',5),out='',a,arr;
switch(id){
case'word-counter':{let w=words(s),c=(s.match(/\S/g)||[]).length;out='Words: '+w.length+'\nCharacters (with spaces): '+s.length+'\nCharacters (without spaces): '+s.replace(/\s/g,'').length+'\nLines: '+(s?s.split(/\r\n|\r|\n/).length:0)+'\nSentences: '+sentences(s).length+'\nParagraphs: '+(s.trim()?s.trim().split(/\n\s*\n/).length:0)+'\nBytes (UTF-8): '+new TextEncoder().encode(s).length;break}
case'character-counter':out='Characters: '+s.length+'\nWithout spaces: '+s.replace(/\s/g,'').length+'\nLetters: '+(s.match(/\p{L}/gu)||[]).length+'\nDigits: '+(s.match(/\p{N}/gu)||[]).length+'\nWhitespace: '+(s.match(/\s/g)||[]).length+'\nSymbols: '+(s.match(/[^\p{L}\p{N}\s]/gu)||[]).length;break;
case'case-converter':out=({upper:s.toUpperCase(),lower:s.toLowerCase(),title:s.toLowerCase().replace(/\b\p{L}/gu,x=>x.toUpperCase()),sentence:s.toLowerCase().replace(/(^\s*|[.!?]\s+)\p{L}/gu,x=>x.toUpperCase()),alternating:[...s].map((x,i)=>i%2?x.toLowerCase():x.toUpperCase()).join(''),inverse:[...s].map(x=>x===x.toUpperCase()?x.toLowerCase():x.toUpperCase()).join('')})[v||'upper'];break;
case'remove-duplicate-lines':arr=lines(s);out=[...new Set(arr)].join('\n');break;
case'text-sorter':arr=lines(s);out=(v==='desc'?arr.sort((a,b)=>b.localeCompare(a)):arr.sort((a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'}))).join('\n');break;
case'text-reverser':out=v==='words'?words(s).reverse().join(' '):v==='lines'?lines(s).reverse().join('\n'):[...s].reverse().join('');break;
case'find-and-replace':if(!b)throw Error('Enter the replacement text in the second field.');out=s.split(v||'').join(b);break;
case'line-break-remover':out=s.replace(/\s*\r?\n\s*/g,v==='space'?' ':' ');break;
case'extra-space-remover':out=s.replace(/[ \t]{2,}/g,' ').replace(/^ | $/gm,'');break;
case'text-diff-checker':{let x=lines(s),y=lines(b),m=Math.max(x.length,y.length),r=[];for(let i=0;i<m;i++)if(x[i]!==y[i])r.push('Line '+(i+1)+'\n- '+(x[i]??'[missing]')+'\n+ '+(y[i]??'[missing]'));out=r.join('\n\n')||'No line differences found.';break}
case'text-to-slug':out=slug(s);break;
case'lorem-ipsum-generator':{const p='Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';out=Array.from({length:Math.max(1,Math.min(100,n))},(_,i)=>i===0?'Lorem ipsum dolor sit amet, consectetur adipiscing elit.':p).join('\n\n');break}
case'text-repeater':out=Array.from({length:Math.max(0,Math.min(1000,n))},()=>s).join(v==='lines'?'\n':v==='none'?'':' ');break;
case'binary-to-text':arr=s.trim().split(/\s+/);out=arr.map(x=>{if(!/^[01]{8}$/.test(x))throw Error('Use 8-bit binary groups separated by spaces.');return String.fromCharCode(parseInt(x,2))}).join('');break;
case'text-to-binary':out=[...s].map(x=>x.codePointAt(0).toString(2).padStart(8,'0')).join(' ');break;
case'morse-code-converter':case'text-to-morse-code':{const m={a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.'};out=s.toLowerCase().split('').map(c=>c===' '?' / ':m[c]||'').join(' ').replace(/  +/g,' ');break}
case'remove-empty-lines':out=lines(s).filter(x=>x.trim()).join('\n');break;
case'remove-blank-spaces':out=s.replace(/\s+/g,'');break;
case'text-trimmer':out=s.split('\n').map(x=>x.trim()).join('\n').trim();break;
case'text-cleaner':out=s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').replace(/\r\n?/g,'\n').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();break;
case'remove-special-characters':out=s.replace(/[^\p{L}\p{N}\s]/gu,'');break;
case'remove-numbers':out=s.replace(/\p{N}+/gu,'');break;
case'remove-letters':out=s.replace(/\p{L}+/gu,'');break;
case'remove-punctuation':out=s.replace(/[\p{P}\p{S}]/gu,'');break;
case'add-line-numbers':out=lines(s).map((x,i)=>(v==='zero'?i:String(i+1)).padStart(num('digits',1),'0')+'. '+x).join('\n');break;
case'remove-line-numbers':out=lines(s).map(x=>x.replace(/^\s*\d+[.)\]:-]?\s*/, '')).join('\n');break;
case'text-prefix-and-suffix-adder':out=lines(s).map(x=>val('prefix')+x+val('suffix')).join('\n');break;
case'text-indentation-tool':out=lines(s).map(x=>(v||'    ')+x).join('\n');break;
case'text-joiner':out=lines(s).join(v||' ');break;
case'text-splitter':{let d=v||'\n';out=JSON.stringify(s.split(d),null,2);break}
case'text-extractor':out=s.match(new RegExp(v||'[\\p{L}]+','gu'))?.join('\n')||'';break;
case'text-frequency-counter':case'most-used-words-finder':case'text-word-frequency-analyzer':{let m=new Map;for(let w of words(s.toLowerCase().match(/[\p{L}\p{N}']+/gu)?.join(' ')||''))m.set(w,(m.get(w)||0)+1);out=[...m].sort((a,b)=>b[1]-a[1]).slice(0,num('count',20)).map(([w,c])=>w+'  '+c).join('\n');break}
case'reading-time-calculator':out='Word count: '+words(s).length+'\nEstimated reading time: '+(words(s).length/num('wpm',200)).toFixed(1)+' minutes';break;
case'speaking-time-calculator':out='Word count: '+words(s).length+'\nEstimated speaking time: '+(words(s).length/num('wpm',130)).toFixed(1)+' minutes';break;
case'sentence-counter':out='Sentences: '+sentences(s).filter(x=>x.trim()).length;break;
case'paragraph-counter':out='Paragraphs: '+(s.trim()?s.trim().split(/\n\s*\n/).length:0);break;
case'keyword-density-checker':{let ws=words(s.toLowerCase()),q=(v||b).toLowerCase().trim();if(!q)throw Error('Enter a keyword in Option / pattern.');let c=ws.filter(x=>x===q).length;out='Keyword: '+q+'\nOccurrences: '+c+'\nTotal words: '+ws.length+'\nDensity: '+(ws.length?100*c/ws.length:0).toFixed(2)+'%';break}
case'text-to-ascii':out=[...s].map(x=>x.codePointAt(0)).join(' ');break;
case'ascii-to-text':arr=s.trim().split(/[ ,]+/).filter(Boolean);out=arr.map(x=>{let c=Number(x);if(!Number.isInteger(c)||c<0||c>0x10ffff)throw Error('Enter valid decimal Unicode code points.');return String.fromCodePoint(c)}).join('');break;
case'text-to-unicode':out=[...s].map(x=>'U+'+x.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')).join(' ');break;
case'unicode-to-text':out=s.replace(/U\+([0-9a-f]{1,6})|\\u\{?([0-9a-f]{4,6})\}?/gi,(_,a,b)=>String.fromCodePoint(parseInt(a||b,16)));break;
case'text-to-hexadecimal':out=[...new TextEncoder().encode(s)].map(x=>x.toString(16).padStart(2,'0')).join(' ');break;
case'hexadecimal-to-text':arr=s.replace(/0x/gi,'').trim().split(/[ ,]+/).filter(Boolean);out=new TextDecoder().decode(new Uint8Array(arr.map(x=>{if(!/^[0-9a-f]{1,2}$/i.test(x))throw Error('Enter hexadecimal byte pairs separated by spaces.');return parseInt(x,16)})));break;
case'text-to-octal':out=[...new TextEncoder().encode(s)].map(x=>x.toString(8).padStart(3,'0')).join(' ');break;
case'octal-to-text':arr=s.trim().split(/[ ,]+/).filter(Boolean);out=new TextDecoder().decode(new Uint8Array(arr.map(x=>{if(!/^[0-7]{1,3}$/.test(x))throw Error('Enter octal byte values separated by spaces.');return parseInt(x,8)})));break;
case'text-to-nato-phonetic-alphabet':out=[...s.toLowerCase()].map(c=>nato[c]|| (c===' '?' / ':c)).join(' ');break;
case'nato-phonetic-alphabet-to-text':{const rev=Object.fromEntries(Object.entries(nato).map(([k,v])=>[v.toLowerCase(),k]));out=s.trim().split(/\s+/).map(x=>x==='/'?' ':rev[x.toLowerCase()]||x).join('').replace(/ {2,}/g,' ');break}
case'text-encryption-tool':{const pass=val('option');if(!pass)throw Error('Enter a password in Option / delimiter / keyword.');if(!crypto.subtle)throw Error('Secure encryption requires HTTPS.');const enc=new TextEncoder(),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']),key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt']),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(s)),pack={version:1,algorithm:'AES-256-GCM',kdf:'PBKDF2-SHA-256',iterations:250000,salt:btoa(String.fromCharCode(...salt)),iv:btoa(String.fromCharCode(...iv)),data:btoa(String.fromCharCode(...new Uint8Array(ct)))};out=JSON.stringify(pack,null,2);break}
case'text-decryption-tool':{const pass=val('option');if(!pass)throw Error('Enter the password used for encryption.');let p;try{p=JSON.parse(s)}catch{throw Error('Paste the encrypted JSON package into the text input.')}if(p.algorithm!=='AES-256-GCM'||p.kdf!=='PBKDF2-SHA-256')throw Error('Unsupported encrypted package format.');const dec=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)),base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']),key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:dec(p.salt),iterations:p.iterations,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);try{out=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:dec(p.iv)},key,dec(p.data)))}catch{throw Error('Decryption failed. Check the password and encrypted data.')}break}
case'text-to-binary-code':out=[...new TextEncoder().encode(s)].map(x=>x.toString(2).padStart(8,'0')).join(' ');break;
case'binary-code-to-text':arr=s.trim().split(/\s+/);out=new TextDecoder().decode(new Uint8Array(arr.map(x=>{if(!/^[01]{8}$/.test(x))throw Error('Use 8-bit binary groups separated by spaces.');return parseInt(x,2)})));break;
case'text-to-rot13':case'rot13-decoder':out=s.replace(/[a-z]/gi,c=>String.fromCharCode((c.toLowerCase().charCodeAt(0)-97+13)%26+97));break;
case'morse-code-to-text':{const m={'.-':'a','-...':'b','-.-.':'c','-..':'d','.':'e','..-.':'f','--.':'g','....':'h','..':'i','.---':'j','-.-':'k','.-..':'l','--':'m','-.':'n','---':'o','.--.':'p','--.-':'q','.-.':'r','...':'s','-':'t','..-':'u','...-':'v','.--':'w','-..-':'x','-.--':'y','--..':'z','-----':'0','.----':'1','..---':'2','...--':'3','....-':'4','.....':'5','-....':'6','--...':'7','---..':'8','----.':'9'};out=s.trim().split(/\s*\/\s*/).map(w=>w.trim().split(/\s+/).map(x=>m[x]||'').join('')).join(' ');break}
case'text-to-pig-latin':out=s.replace(/\b([a-z]+)([.!?,;:]*)/gi,(_,w,p)=>{let m=w.match(/^([^aeiou]*)(.*)$/i),r=m[2]?m[2]+m[1]+'ay':w+'way';return (w[0]===w[0].toUpperCase()?r[0].toUpperCase()+r.slice(1):r)+p});break;
case'text-to-title-case':out=s.toLowerCase().replace(/\b\p{L}/gu,x=>x.toUpperCase());break;
case'text-to-sentence-case':out=s.toLowerCase().replace(/(^\s*|[.!?]\s+)\p{L}/gu,x=>x.toUpperCase());break;
case'text-to-alternating-case':out=[...s].map((x,i)=>i%2?x.toLowerCase():x.toUpperCase()).join('');break;
case'remove-html-tags':case'remove-xml-tags':out=s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();break;
case'remove-urls-from-text':out=s.replace(/\bhttps?:\/\/[^\s<>()]+|\bwww\.[^\s<>()]+/gi,'').replace(/\s{2,}/g,' ').trim();break;
case'extract-urls-from-text':out=(s.match(/\b(?:https?:\/\/|www\.)[^\s<>()]+/gi)||[]).join('\n');break;
case'extract-email-addresses':out=[...new Set(s.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi)||[])].join('\n');break;
case'extract-phone-numbers':out=[...new Set(s.match(/(?:\+?\d[\d .()-]{6,}\d)/g)||[])].join('\n');break;
case'extract-hashtags':out=[...new Set(s.match(/#[\p{L}\p{N}_]+/gu)||[])].join('\n');break;
case'extract-mentions':out=[...new Set(s.match(/@[\p{L}\p{N}_]+/gu)||[])].join('\n');break;
case'text-character-frequency-analyzer':{let m=new Map;for(let c of s)m.set(c,(m.get(c)||0)+1);out=[...m].sort((a,b)=>b[1]-a[1]).map(([c,k])=>(c===' '?'[space]':c==='\n'?'[newline]':c)+' : '+k).join('\n');break}
case'duplicate-word-remover':out=s.replace(/\b([\p{L}\p{N}_]+)(\s+\1\b)+/giu,'$1');break;
case'duplicate-sentence-remover':{let seen=new Set;out=sentences(s).filter(x=>{let k=x.trim().toLowerCase();if(seen.has(k))return false;seen.add(k);return true}).join(' ');break}
case'text-line-counter':out='Lines: '+(s?s.split(/\r\n|\r|\n/).length:0)+'\nNon-empty lines: '+lines(s).filter(x=>x.trim()).length;break;
case'text-column-converter':out=lines(s).map(x=>x.split(v||'\t').join(' | ')).join('\n');break;
case'text-to-csv':out=lines(s).map(x=>'"'+x.replace(/"/g,'""')+'"').join('\r\n');break;
case'csv-to-text':{let rows=[],row=[],cell='',q=false;for(let i=0;i<s.length;i++){let c=s[i];if(c==='"'&&q&&s[i+1]==='"'){cell+='"';i++}else if(c==='"')q=!q;else if(c===','&&!q){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!q){if(c==='\r'&&s[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}else cell+=c}row.push(cell);if(row.length>1||cell)rows.push(row);out=rows.map(r=>r.join(' | ')).join('\n');break}
case'text-to-html':out='<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<title>Converted text</title>\n<body>\n'+s.split(/\n\s*\n/).map(p=>'<p>'+p.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>')+'</p>').join('\n')+'\n</body>\n</html>';break;
case'html-to-plain-text':{const doc=new DOMParser().parseFromString(s,'text/html');doc.querySelectorAll('script,style,noscript').forEach(x=>x.remove());out=(doc.body.textContent||'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();break}
case'text-to-qr-code':{if(!window.QRCode)await new Promise((res,rej)=>{let z=document.createElement('script');z.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';z.onload=res;z.onerror=()=>rej(Error('QR library could not be loaded.'));document.head.append(z)});let box=document.createElement('div');new QRCode(box,{text:s,width:512,height:512,correctLevel:QRCode.CorrectLevel.M});let c=box.querySelector('canvas');if(!c)throw Error('QR code generation failed.');let blob=await new Promise(r=>c.toBlob(r,'image/png'));api.showResult(blob,'text-qr-code.png','QR code generated');return}
case'text-statistics-analyzer':{let w=words(s),uniq=new Set(w.map(x=>x.toLowerCase())),sent=sentences(s).filter(x=>x.trim()),paras=s.trim()?s.trim().split(/\n\s*\n/):[];out='Words: '+w.length+'\nUnique words: '+uniq.size+'\nCharacters: '+s.length+'\nCharacters without spaces: '+s.replace(/\s/g,'').length+'\nLines: '+(s?s.split(/\r\n|\r|\n/).length:0)+'\nSentences: '+sent.length+'\nParagraphs: '+paras.length+'\nAverage word length: '+(w.length?w.reduce((a,x)=>a+x.length,0)/w.length:0).toFixed(2)+'\nLexical diversity: '+(w.length?100*uniq.size/w.length:0).toFixed(1)+'%';break}
default:throw Error('This text operation is not implemented yet.')}
api.showResult(out,id+'.txt','Processed '+s.length+' input characters');
}
window.RuvsTextCore={run};
})();