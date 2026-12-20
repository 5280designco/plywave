"use client";
import { useState, useRef } from "react";
import styles from "./precision-dial.module.css";

export interface PrecisionDialProps {
  label?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (percent: number) => void;
}

export function PrecisionDial({label="Volume",value,defaultValue=68,onValueChange}: PrecisionDialProps) {
  const [local,setLocal]=useState(defaultValue);
  const drag=useRef<{y:number,start:number}|null>(null);
  const clamp=(n:number)=>Math.round(Math.max(0,Math.min(100,n)));
  const current=clamp(value??local);
  function update(n:number){
    const next=clamp(n);
    if(value===undefined)setLocal(next);
    onValueChange?.(next);
  }
  return <div className={styles.face} role="slider" tabIndex={0} aria-label={label}
    aria-valuenow={current} aria-valuemin={0} aria-valuemax={100} aria-valuetext={current+"%"}
    title="Drag vertically or use arrow keys"
    onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.currentTarget.focus();
      e.currentTarget.setPointerCapture(e.pointerId);
      const box=e.currentTarget.getBoundingClientRect();
      const x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
      let start=current;
      if(Math.hypot(x,y)>57){
        start=clamp(50+Math.atan2(x,-y)*180/Math.PI/2.8);
        update(start);
      }
      drag.current={start,y:e.clientY};
    }}
    onPointerMove={e=>{if(drag.current&&e.currentTarget.hasPointerCapture(e.pointerId))update(drag.current.start+drag.current.y-e.clientY)}}
    onLostPointerCapture={()=>drag.current=null}
    onKeyDown={e=>{
      const keys:Record<string,number>={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:10,PageDown:-10,Home:-100,End:100};
      if(Object.hasOwn(keys,e.key)){e.preventDefault();update(current+keys[e.key]!)}
    }}>
    {Array.from({length:57},(_,i)=><i key={i} style={{transform:'rotate('+(i*5-140)+'deg)',background:i<=current*.56?'var(--control-on,#ff6822)':'#55555a'}}/>)}
    <div className={styles.wheel}><b style={{transform:'rotate('+(current*2.8-140)+'deg)'}}/></div>
    <span>{label} <strong>{current}%</strong></span>
  </div>
}
