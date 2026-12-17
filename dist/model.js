import {makeTree} from './fir/tree.js';
import {parcel} from './fir/parcel.js?v=advent7';
export function christmas(parent,xyz,scale=1){return makeTree(parent,xyz,scale,false)}
export function present(p,x,y,z,s,m){return parcel(p,[x,y,z],[s,s*.72,s*.88],x*.41,m,2)}
