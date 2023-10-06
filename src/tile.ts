/* tile.ts
 * A hexagonal tile, including rotation, determining angles, shapes etc.
 *
 * Copyright 2022 David Atkinson <david47k@d47.co>
 * SPDX-License-Identifier: GPL-2.0-or-later
 */


/* Angles:
 *  4 /\ 5      4 NW    NE 5 
 *   /  \
 * 3|    |0     3 W      E 0   
 *  |    |
 *   \  /       2 SW    SE 1  
 *  2 \/ 1
 * 
 */

import { arrayEqual } from './util.js';
import { PALETTE_ANNEX } from './view.js';

/* These are unused:
const angles = [ "E", "SE", "SW", "W", "NW", "NE" ];
const shapes = [ "ZERO", "ONE", "TWO_NARROW", "TWO_WIDE", "TWO_STRAIGHT", "THREE_E", "THREE_Y_LEFT",
	"THREE_Y_RIGHT", "THREE_Y_WIDE", "FOUR_K", "FOUR_PLANE", "FOUR_X", "FIVE", "SIX" ];
*/

function coinFlip(): boolean { // return 0 or 1
	return Math.trunc(Math.random() * 2) == 1;
}

export type Conns = [boolean, boolean, boolean, boolean, boolean, boolean];

const shapeMatchArr: Conns[] = [
	[ false, false, false, false, false, false ], // zero
	[ true , false, false, false, false, false ], // one
    [ true , true , false, false, false, false ], // two_narrow
    [ true , false, true , false, false, false ], // two_wide 
    [ true , false, false, true , false, false ], // two_straight 
    [ true , true , true , false, false, false ], // three_e     
    [ true , false, true , true , false, false ], // three_y_left
    [ true , false, false, true , true , false ], // three_y_right
    [ true , false, true , false, true , false ], // three_y_wide
    [ true , true , true , true , false, false ], // four_k      
    [ true , false, true , true , true , false ], // four_plane  
    [ true , true , false, true , true , false ], // four_x      
    [ true , true , true , true , true , false ], // five         
    [ true , true , true , true , true , true  ], // six         
];

function shapeMatch(connsA: Conns, connsB: Conns): {m:boolean, a:number} { // type ibool[6], ibool[6]
	var rconns = connsB;
	for (var i=0; i<6; i++) {
		if(arrayEqual(rconns, connsA)) {
			return { m: true, a:i };
		}
		rconns = [ rconns[5], rconns[0], rconns[1], rconns[2], rconns[3], rconns[4] ];
	}
		
	return { m: false, a:0 };
}
	
function connsToShapeAngle(conns: Conns): {s:number, a:number} {		// conns type: bool[6]
	let pipeCount = 0;
	let angleIdx = 0;
	let angleFound = 0;
	for (let i = 0; i < 6; i++) {
		if(conns[i] == true) {
			pipeCount++;
			if(!angleFound) {
				angleIdx = i; // find angle for pipeCount = 1
				angleFound = 1;
			}
		}
	}
	
	let shapeIdx = 0;
	// if pipeCount == 0 then shapeIdx = 0, angleIdx is set to 0
	if(pipeCount==1) {
		shapeIdx = 1; // angle determined above
	} else if (pipeCount>=2 && pipeCount <=5) {
		for(let testIdx = 2; testIdx <= 12; testIdx++) {		
			const matchResult = shapeMatch(conns, shapeMatchArr[testIdx]);
			if(matchResult.m==true) { 
				shapeIdx = testIdx;
				angleIdx = matchResult.a;
				break;
			}
		}
	} else if (pipeCount==6) {
		shapeIdx = 13;
		// angleIdx is set to 0
	}

	return { s: shapeIdx, a: angleIdx };
}

export interface Tile {
	conns: Conns;
	shape: number;
	angle: number;
	color: number;
	isolated: boolean;
	locked: boolean;
	looped: boolean;
}

export interface TileParams {
	conns?: Conns;
	color?: number;
	isolated?: boolean;
	locked?: boolean;
	looped?: boolean;
}

export class Tile {
	constructor( { 	conns = [coinFlip(), coinFlip(), coinFlip(), coinFlip(), coinFlip(), coinFlip()],
					color = PALETTE_ANNEX, isolated = true, locked = false, looped = false }: TileParams = {} ) {
		this.conns = conns;
		this.color = color;
		this.isolated = isolated;
		this.locked = locked;
		this.looped = looped;

		let shapeAngle = connsToShapeAngle(this.conns);
		this.shape = shapeAngle.s;
		this.angle = shapeAngle.a;
	}
	rotate(ccw = false) {
		if(!ccw) { // not counter-clockwise
			this.conns = [ this.conns[5], this.conns[0], this.conns[1], this.conns[2], this.conns[3], this.conns[4] ];
			this.angle++;
			if(this.angle==6) this.angle=0;
			if( (this.shape==4  && this.angle==3) ||
				(this.shape==8  && this.angle==2) ||
				(this.shape==11 && this.angle==3) ||
				this.shape==13 ) {
					this.angle=0;
			}
		} else { // counter-clockwise
			this.conns = [ this.conns[1], this.conns[2], this.conns[3], this.conns[4], this.conns[5], this.conns[0] ];
			this.angle--;
			if(this.angle==-1) {
				if(this.shape==4) this.angle=2;
				else if(this.shape==8) this.angle=1;
				else if(this.shape==11) this.angle=2;
				else if(this.shape==13) this.angle=0;
				else this.angle=5;
			}			
		}
	}
	setup(nconns: Conns) {
		this.conns = nconns;
		const shapeAngle = connsToShapeAngle(this.conns);
		this.shape = shapeAngle.s;
		this.angle = shapeAngle.a;
	}
	equal(tile: Tile) {
		this.conns.every((x,i) => x == tile.conns[i]);
	}
}
