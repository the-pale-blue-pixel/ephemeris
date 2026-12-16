// Colocar etiquetas exteriores en dos columnas sin cambiar la longitud real.
export function spacecraftLabels(rows) {
 const entries=rows.map((row,index)=>({row,index})).filter(x=>x.row.kind!=='planet');
 const result={};
 for(const side of [-1,1]){
  const group=entries.filter(({row})=>Math.cos((180-row.lon)*Math.PI/180)*side>=0)
   .map(item=>({...item,desired:455+Math.sin((180-item.row.lon)*Math.PI/180)*330}))
   .sort((a,b)=>a.desired-b.desired||a.index-b.index);
  const gap=Math.min(24,820/Math.max(1,group.length-1));
  const ys=group.map((e,i)=>Math.max(45+i*gap,e.desired));
  for(let i=ys.length-2;i>=0;i--)ys[i]=Math.min(ys[i],ys[i+1]-gap);
  if(ys.length&&ys.at(-1)>865){const shift=ys.at(-1)-865;for(let i=0;i<ys.length;i++)ys[i]-=shift;}
  group.forEach((e,i)=>{const dy=ys[i]-455,edge=Math.sqrt(Math.max(0,370*370-dy*dy));result[e.row.id]={x:400+side*Math.max(92,edge),y:ys[i],side};});
 }
 return result;
}
