import {jsPDF} from 'jspdf';
import {missionInfo} from './missions.mjs';
import {ARCHETYPES,FAMILY_SYMBOLS,TYPE_COLORS,relationType,interpret} from './symbolism.mjs';

async function chartImage(){
 const original=document.querySelector('.pdf-source .wheel');if(!original)throw Error('Falta la carta');
 const svg=original.cloneNode(true);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('viewBox','-190 0 1180 930');svg.setAttribute('width','2360');svg.setAttribute('height','1860');
 let source=new XMLSerializer().serializeToString(svg).replaceAll('var(--ink)','#fffdf4').replaceAll('var(--blue)','#1228c9').replaceAll('var(--line)','#8395ed').replaceAll('currentColor','#fffdf4');
 const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml;charset=utf-8'}));
 try{const img=new Image();img.src=url;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;});const canvas=document.createElement('canvas');canvas.width=2360;canvas.height=1860;const ctx=canvas.getContext('2d');ctx.fillStyle='#1228c9';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);return canvas.toDataURL('image/png');}finally{URL.revokeObjectURL(url);}
}
async function glyphImage(family){
 const f=FAMILY_SYMBOLS[family];if(!f)return null;
 const response=await fetch('/glifos/'+f.file+'.svg');if(!response.ok)return null;
 const svg=(await response.text()).replaceAll('currentColor','#fffdf4').replace('stroke-width="1.25"','stroke-width="2.2"').replace('<svg ','<svg width="144" height="144" ');
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{const img=new Image();img.src=url;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;});const canvas=document.createElement('canvas');canvas.width=144;canvas.height=144;const ctx=canvas.getContext('2d');ctx.fillStyle='#1228c9';ctx.fillRect(0,0,144,144);ctx.drawImage(img,0,0);return canvas.toDataURL('image/png');}finally{URL.revokeObjectURL(url);}
}
export async function downloadPDF({rows,pairs,submitted,orb}){
 const image=await chartImage(), glyphs=Object.fromEntries(await Promise.all(Object.keys(FAMILY_SYMBOLS).map(async f=>[f,await glyphImage(f)])));
 const W=420,M=14;let H=500;const pdf=new jsPDF({orientation:'portrait',unit:'mm',format:[W,H],compress:true});
 const bg=()=>{pdf.setFillColor(18,40,201);pdf.rect(0,0,W,H,'F');pdf.setTextColor(255,253,244);pdf.setDrawColor(255,253,244);pdf.setFont('helvetica','normal');};
 const text=(v,x,y,size=9,width=null,options={})=>{pdf.setFontSize(size);pdf.text(String(v??''),x,y,{...(width?{maxWidth:width}:{}),...options});};
 const wrap=(v,x,y,width,size=9)=>{pdf.setFontSize(size);let lines=pdf.splitTextToSize(String(v??''),width);pdf.text(lines,x,y);return y+lines.length*4.2;};
 const accent=(type)=>{const c=TYPE_COLORS[type]||'#fffdf4';pdf.setDrawColor(parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16));};
 const aspect=(a,x,y,type='celeste')=>{accent(type);pdf.setLineWidth(.42);const r=1.05;if(a===0){pdf.circle(x-0.7,y,r);pdf.line(x,y-.7,x+1.8,y-2.4);}if(a===60){pdf.line(x-1.4,y,x+1.4,y);pdf.line(x-.8,y-1.4,x+.8,y+1.4);pdf.line(x+.8,y-1.4,x-.8,y+1.4);}if(a===90)pdf.rect(x-1.1,y-1.1,2.2,2.2);if(a===120){pdf.line(x,y-1.5,x-1.5,y+1.2);pdf.line(x-1.5,y+1.2,x+1.5,y+1.2);pdf.line(x+1.5,y+1.2,x,y-1.5);}if(a===180){pdf.circle(x-1,y+1,0.8);pdf.circle(x+1,y-1,0.8);pdf.line(x-.4,y+.4,x+.4,y-.4);}pdf.setDrawColor(255,253,244);};
 const delta=(x,y)=>{pdf.setLineWidth(.3);pdf.line(x,y,x+1.3,y-2.3);pdf.line(x+1.3,y-2.3,x+2.6,y);pdf.line(x+2.6,y,x,y);};
 const lookup=new Map(pairs.map(p=>[`${p.i}:${p.j}`,p]));
 const drawMatrix=(items,startX,startY,size)=>{pdf.setFont('helvetica','normal');pdf.setFontSize(9);for(let i=0;i<items.length;i++){let py=startY+i*size;pdf.text(items[i].code,startX-2,py+size*.72,{align:'right'});pdf.text(items[i].code,startX+i*size+size*.5,startY-3,{align:'center',angle:90});for(let j=0;j<i;j++){let px=startX+j*size;pdf.setDrawColor(130,150,235);pdf.setLineWidth(.08);pdf.rect(px,py,size,size);const p=lookup.get(`${j}:${i}`);if(p)aspect(p.angle,px+size/2,py+size/2,relationType(rows[p.i],rows[p.j]));}}};
 const legend=(x,y)=>{let cursor=x;for(const [angle,label] of [[0,'0°'],[60,'60°'],[90,'90°'],[120,'120°'],[180,'180°']]){aspect(angle,cursor,y-1);text(label,cursor+3,y,9);cursor+=23;}for(const [type,label] of [['celeste','Celeste / celeste'],['mixta','Celeste / máquina'],['tecnologica','Máquina / máquina']]){accent(type);pdf.setLineWidth(.7);pdf.line(x,y+5,x+6,y+5);pdf.setDrawColor(255,253,244);text(label,x+8,y+6,9);x+=46;}};
 const renderShip=(r,x,y)=>{const m=missionInfo(r.id),a=ARCHETYPES[r.id],f=FAMILY_SYMBOLS[r.family];if(glyphs[r.family])pdf.addImage(glyphs[r.family],'PNG',x,y-3,9,9);let tx=x+12,w=111;pdf.setFont('courier','normal');text((f?.label??'ETAPA DE LANZAMIENTO').toUpperCase(),tx,y,9,w);pdf.setFont('helvetica','normal');let yy=wrap(r.name,tx,y+5,w,10);pdf.setFont('courier','italic');yy=wrap(a?.name??'Sin arquetipo individual',tx,yy+1,w,11);pdf.setFont('helvetica','normal');yy=wrap(`${m?.year??'Año no confirmado'} | ${m?.countries??'Procedencia no confirmada'}`,tx,yy+1,w,9);yy=wrap(m?.goal??'Misión no documentada',tx,yy+1,w,9);yy=wrap((a?.attributes??f?.attributes??[]).join(' / ')||'Atributos sin asignar',tx,yy+1,w,9);if(a)wrap(a.justification,tx,yy+1,w,9);};
 const correspondence=(p,x,y,width)=>{const c=interpret(p,rows);aspect(p.angle,x+1.5,y-1.2,relationType(rows[p.i],rows[p.j]));let yy=wrap(`${rows[p.i].name} — ${rows[p.j].name}`,x+5,y,width-5,10);text(`${p.name.toUpperCase()} / ${p.angle}° /`,x+5,yy+1,9);let dw=pdf.getTextWidth(`${p.name.toUpperCase()} / ${p.angle}° / `);delta(x+5+dw,yy+1);text(`${p.deviation.toFixed(2)}°`,x+9+dw,yy+1,9);yy+=6;if(c.text)yy=wrap(c.text,x+5,yy,width-5,9);else{yy=wrap(`${c.first.name}: ${c.first.attributes.join(' / ')||'dominio sin asignar'}`,x+5,yy,width-5,9);yy=wrap(`${c.second.name}: ${c.second.attributes.join(' / ')||'dominio sin asignar'}`,x+5,yy,width-5,9);}return yy+4;};
 // La página crece según los datos, sin recortar ni depender de la selección.
 const ships=rows.filter(r=>r.kind!=='planet'), sorted=[...pairs].sort((a,b)=>a.deviation-b.deviation);
 const countLines=(value,width,size=9,font='helvetica',style='normal')=>{pdf.setFont(font,style);pdf.setFontSize(size);return pdf.splitTextToSize(String(value??''),width).length;};
 const correspondenceHeight=(p,width)=>{const c=interpret(p,rows),w=width-5;return countLines(`${rows[p.i].name} — ${rows[p.j].name}`,w,10)*4.2+6+(c.text?countLines(c.text,w)*4.2:(countLines(`${c.first.name}: ${c.first.attributes.join(' / ')||'dominio sin asignar'}`,w)+countLines(`${c.second.name}: ${c.second.attributes.join(' / ')||'dominio sin asignar'}`,w))*4.2)+4;};
 const shipHeight=r=>{const m=missionInfo(r.id),a=ARCHETYPES[r.id],f=FAMILY_SYMBOLS[r.family],w=111;return 5+countLines(r.name,w,10)*4.2+1+countLines(a?.name??'Sin arquetipo individual',w,11,'courier','italic')*4.2+1+countLines(`${m?.year??'Año no confirmado'} | ${m?.countries??'Procedencia no confirmada'}`,w)*4.2+1+countLines(m?.goal??'Misión no documentada',w)*4.2+1+countLines((a?.attributes??f?.attributes??[]).join(' / ')||'Atributos sin asignar',w)*4.2+1+(a?countLines(a.justification,w)*4.2:0)+8;};
 const n=rows.length,cell=Math.min(7,210/Math.max(n,1)),mx=27,my=310,matrixBottom=my+n*cell+18;
 const wideList=sorted.length>120, colCount=wideList?3:1, colWidth=wideList?126:150, colStarts=Array(colCount).fill(wideList?matrixBottom+18:302), placements=[];
 for(const p of sorted){let col=colStarts.indexOf(Math.min(...colStarts)),x=wideList?M+col*130:255,y=colStarts[col];placements.push({p,x,y,width:colWidth});colStarts[col]+=correspondenceHeight(p,colWidth);}
 const listBottom=Math.max(...colStarts),shipStart=Math.max(matrixBottom,listBottom)+22;let currentY=shipStart+9, shipPlaces=[];
 for(let i=0;i<ships.length;i+=3){const group=ships.slice(i,i+3);group.forEach((r,j)=>shipPlaces.push({r,x:M+j*130,y:currentY}));currentY+=Math.max(...group.map(shipHeight),0);}
 H=Math.max(420,currentY+20);if(H>5000)throw Error('La carta es demasiado extensa para una sola página PDF.');pdf.internal.pageSize.setHeight(H);
 bg();pdf.setFont('courier','normal');pdf.setCharSpace(1.1);text('EPHEMERIS',M,17,21);pdf.setCharSpace(0);pdf.setFont('helvetica','normal');text('Cartografía cosmológica especulativa',M,23,9);
 text(submitted.name,W-M,14,11,null,{align:'right'});text(`${submitted.date} / ${submitted.time} / UTC${submitted.offset}${submitted.offsetAssumed?' (asumido)':''}`,W-M,20,9,null,{align:'right'});if(submitted.locality)text(submitted.locality,W-M,25,9,null,{align:'right'});text(`${submitted.latitude}°, ${submitted.longitude}°`,W-M,30,9,null,{align:'right'});
 pdf.addImage(image,'PNG',56,34,308,243);
 text(`MATRIZ DE ASPECTOS / ORBE +/-${orb}°`,M,294,10);drawMatrix(rows,mx,my,cell);
 // La leyenda se mantiene debajo de la matriz completa.
 let ly=my+n*cell+7;for(const [index,a] of [0,60,90,120,180].entries()){aspect(a,M+index*24,ly-1);text(`${a}°`,M+index*24+3,ly,9);}
 text('CORRESPONDENCIAS',wideList?M:255,wideList?matrixBottom+10:294,10);
 placements.forEach(({p,x,y,width})=>correspondence(p,x,y,width));
 text('ENTIDADES TECNOLÓGICAS',M,shipStart,10);shipPlaces.forEach(({r,x,y})=>renderShip(r,x,y));
 text('Efemérides obtenidas de Horizons NASA. Arquetipos retrospectivos.',M,H-8,9);
 pdf.save('ephemeris-carta.pdf');
}
