import {missionInfo} from './missions.mjs';
// Límites documentados: no extrapolar la existencia física más allá de destrucciones conocidas.
export const LIFETIMES={
 '-31':{start:'1977-09-05T12:56:00Z'},'-32':{start:'1977-08-20T14:29:00Z'},
 '-48':{start:'1990-04-24T12:33:00Z'},'-77':{start:'1989-10-18T16:53:00Z',end:'2003-09-21T18:57:00Z'},
 '-112472':{start:'1981-05-23T00:00:00Z'},'-113631':{start:'1982-10-29T00:00:00Z'},
 '-82':{start:'1997-10-16T00:00:00Z',end:'2017-09-15T00:00:00Z'},
 '-226':{start:'2004-03-03T00:00:00Z'},
 '-236':{start:'2004-08-04T00:00:00Z',end:'2015-04-30T00:00:00Z'}
};
export function mayExist(target,utc){
 if(target.kind==='planet')return true;
 const value=Date.parse(utc),year=new Date(value).getUTCFullYear(),mission=missionInfo(target.id),life=LIFETIMES[target.id];
 if(!Number.isFinite(value)||!mission?.year)return false;
 if(life?.start&&value<Date.parse(life.start))return false;
 // Cuando solo conocemos el año, no atribuir existencia durante ese año incierto.
 if(!life?.start&&year<=mission.year)return false;
 if(life?.end&&value>=Date.parse(life.end))return false;
 return true;
}
