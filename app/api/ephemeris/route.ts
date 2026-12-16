import catalog from '../../../lib/catalog.json';
import {parseHorizons} from '../../../lib/astronomy.mjs';
export async function POST(request:Request){
 try{
  const {id,utc,latitude,longitude,altitude}=await request.json() as {id:string;utc:string;latitude:number;longitude:number;altitude:number};
  if(!catalog.some(r=>r.id===id)||typeof utc!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(utc)||!Number.isFinite(Date.parse(utc))||new Date(utc).getUTCFullYear()<1962||![latitude,longitude,altitude].every(Number.isFinite)||Math.abs(latitude)>90||Math.abs(longitude)>180||altitude< -500||altitude>100000)return Response.json({error:'Datos de consulta inválidos.'},{status:400});
  const values={COMMAND:id,OBJ_DATA:'YES',MAKE_EPHEM:'YES',EPHEM_TYPE:'OBSERVER',CENTER:'coord@399',COORD_TYPE:'GEODETIC',SITE_COORD:`${longitude},${latitude},${altitude/1000}`,TLIST:utc.slice(0,19).replace('T',' '),TLIST_TYPE:'CAL',TIME_TYPE:'UT',TIME_DIGITS:'SECONDS',CAL_TYPE:'GREGORIAN',QUANTITIES:'1,4,20,31',CSV_FORMAT:'YES',ANG_FORMAT:'DEG',RANGE_UNITS:'KM',APPARENT:'AIRLESS',EXTRA_PREC:'YES',ELEV_CUT:'-90',SKIP_DAYLT:'NO'};
  const params=new URLSearchParams({format:'json'});for(const[k,v]of Object.entries(values))params.set(k,`'${v}'`);
  const response=await fetch('https://ssd.jpl.nasa.gov/api/horizons.api?'+params,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error('Servicio no disponible');
  return Response.json({result:parseHorizons(await response.json(),id)},{headers:{'Cache-Control':'no-store'}});
 }catch{return Response.json({error:'No se pudo completar la consulta.'},{status:502});}
}
