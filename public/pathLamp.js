import {lawnDatum} from './lawnRelief.js';
import {nursingGrade} from './nursingWalk.js';
export const lensHeight=4.04;
export const lampGround=(x,z)=>lawnDatum(x,z)+nursingGrade(x,z);
export const lampLens=(x,z)=>lampGround(x,z)+lensHeight;
