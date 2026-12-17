export const ASPECTS=[{angle:0,name:'Conjunción',symbol:'☌',color:'#fffdf4'},{angle:60,name:'Sextil',symbol:'✶',color:'#c7f0ff'},{angle:90,name:'Cuadratura',symbol:'□',color:'#ffd0a8'},{angle:120,name:'Trígono',symbol:'△',color:'#c7f0ff'},{angle:180,name:'Oposición',symbol:'☍',color:'#ffd0a8'}];
export const delta=(a,b)=>Math.abs(((a-b+180)%360+360)%360-180);
export function relations(rows,orb=2){const pairs=[];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const a=rows[i],b=rows[j],d=delta(a.lon,b.lon),aspect=ASPECTS.find(s=>Math.abs(d-s.angle)<=orb+1e-9);if(aspect){const rad=Math.PI/180,cos=Math.sin(a.lat*rad)*Math.sin(b.lat*rad)+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.cos((a.lon-b.lon)*rad);pairs.push({...aspect,i,j,a:a.id,b:b.id,deviation:Math.abs(d-aspect.angle),separation:d,sky:Math.acos(Math.max(-1,Math.min(1,cos)))/rad});}}return pairs;}
export function labels(rows,gap=8){if(rows.length<2)return rows.map(r=>r.lon);const sorted=rows.map((r,i)=>[r.lon,i]).sort((a,b)=>a[0]-b[0]);let start=0,best=-1;sorted.forEach(([a],i)=>{const d=(sorted[(i+1)%sorted.length][0]-a+360)%360;if(d>best){best=d;start=(i+1)%sorted.length;}});const ordered=[...sorted.slice(start),...sorted.slice(0,start)],p=ordered.map(([a])=>a+(a<ordered[0][0]?360:0));gap=Math.min(gap,359/rows.length);for(let k=0;k<10000;k++){let largest=0;for(let i=0;i<p.length;i++){const j=(i+1)%p.length,c=Math.max(0,gap-(p[j]+(j===0?360:0)-p[i]))/2;p[i]-=c;p[j]+=c;largest=Math.max(largest,c);}if(largest<1e-8)break;}const result=[];ordered.forEach(([,i],k)=>result[i]=(p[k]%360+360)%360);return result;}
export function parseInput(form){
 const date=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(form.date),time=/^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(form.time),offset=/^([+-])(\d{2}):(\d{2})$/.exec(form.offset?.trim().replace(/[−–—]/g,'-') || '+00:00');
 if(!date||!time||!offset)throw Error('Revisa los formatos de fecha, hora y desfase UTC.');
 const day=+date[1],month=+date[2],year=+date[3],h=+time[1],m=+time[2],s=+(time[3]||0),stamp=Date.UTC(year,month-1,day,h,m,s),check=new Date(stamp);
 if(year<1962||check.getUTCFullYear()!==year||check.getUTCMonth()!==month-1||check.getUTCDate()!==day||h>23||m>59||s>59)throw Error('Ingresa una fecha válida desde 1962 y una hora válida.');
 const minutes=+offset[2]*60+(+offset[3]);if(+offset[3]>59||minutes>840)throw Error('Desfase UTC entre −14:00 y +14:00.');
 const coords=form.coords.replace(/[−–—]/g,'-').split(',').map(v=>v.trim());if(coords.length!==2||coords.some(v=>!v))throw Error('Usa latitud, longitud. Ejemplo: -33.4489, -70.6693.');
 const [latitude,longitude]=coords.map(Number),altitude=Number(form.altitude||0);
 if(![latitude,longitude,altitude].every(Number.isFinite)||Math.abs(latitude)>90||Math.abs(longitude)>180||altitude< -500||altitude>100000)throw Error('Revisa la latitud, longitud y altitud.');
 const utc=new Date(stamp-minutes*(offset[1]==='-'?-1:1)*60000).toISOString();return {utc,latitude,longitude,altitude};
}
export function parseHorizons(payload,id){
 const raw=payload.result||'';if(payload.error||!raw.includes('$$SOE')){const message=payload.error||raw;if(/No ephemeris|No data|outside|insufficient|Cannot find|not available|No matches|not in|prior to|after A\.D|before A\.D/i.test(message))return null;throw Error('Respuesta inesperada de Horizons.');}
 const before=raw.split('$$SOE')[0];if(!before.split('\n').some(line=>line.includes('Target body name:')&&line.includes(`(${id})`)))throw Error('Identificador inesperado.');
 const header=before.split('\n').find(line=>line.includes('ObsEcLon')&&line.includes(',')),rows=raw.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n');if(!header||rows.length!==1)throw Error('Formato inesperado.');
 const values=rows[0].split(',').map(s=>s.trim()),columns=header.split(',').map(s=>s.trim());if(values.length!==columns.length)throw Error('Columnas incompletas.');const result={id,epoch:values[0]};
 for(const [key,col] of Object.entries({lon:'ObsEcLon',lat:'ObsEcLat',az:'Azimuth_(a-app)',alt:'Elevation_(a-app)',distance:'delta',ra:'R.A.___(ICRF)',dec:'DEC____(ICRF)'})){const value=values[columns.indexOf(col)];if((key==='az'||key==='alt')&&(!value||value==='n.a.')){result[key]=null;continue;}if(!value||!Number.isFinite(Number(value)))throw Error('Coordenada no disponible.');result[key]=Number(value);}
 if(result.lon<0||result.lon>360||Math.abs(result.lat)>90||(result.alt!=null&&Math.abs(result.alt)>90)||result.distance<=0)throw Error('Coordenada inválida.');return result;
}
export function midheaven(utc,longitude){
 const jd=Date.parse(utc)/86400000+2440587.5,T=(jd-2451545)/36525;
 const theta=((280.46061837+360.98564736629*(jd-2451545)+0.000387933*T*T-T*T*T/38710000+longitude)%360+360)%360;
 const epsilon=(23.43929111-0.013004167*T)*Math.PI/180,t=theta*Math.PI/180;
 return ((Math.atan2(Math.sin(t),Math.cos(t)*Math.cos(epsilon))*180/Math.PI)%360+360)%360;
}

export function ascendant(utc,latitude,longitude){const jd=Date.parse(utc)/86400000+2440587.5,T=(jd-2451545)/36525,theta=((280.46061837+360.98564736629*(jd-2451545)+0.000387933*T*T-T*T*T/38710000+longitude)%360+360)%360*Math.PI/180,epsilon=(23.43929111-0.013004167*T)*Math.PI/180,phi=latitude*Math.PI/180;return ((Math.atan2(-Math.cos(theta),Math.sin(epsilon)*Math.tan(phi)+Math.cos(epsilon)*Math.sin(theta))*180/Math.PI+180)%360+360)%360;}
