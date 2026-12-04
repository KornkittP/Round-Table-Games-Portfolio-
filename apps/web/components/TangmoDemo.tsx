"use client"

import { recordActivity } from "@/lib/activity"
import {useEffect,useState} from "react"
import {areas,ask,botMove,canGuess,count,deal,guess,handMask,mask,reveal,winners,type Round,type questions} from "@/lib/tangmo/engine"
import type {Locale} from "@/lib/locale"

type Card = (typeof questions)[number]
const cells=Array.from({length:16},(_,i)=>i)
const coordinate=(i:number)=>"ABCD"[i%4]+(Math.floor(i/4)+1)
function region(bits:number){
  const list=cells.filter(i=>bits & (1<<i))
  return list.length===1?coordinate(list[0]):coordinate(list[0])+"–"+coordinate(list[list.length-1])
}
function title(q:Card,th:boolean){
  const names={
    count:th?"นับเมล็ด":"Seed count",odd:th?"คู่หรือคี่":"Even or odd",empty:th?"ว่างทั้งคู่ไหม":"Both empty?",
    different:th?"มีเมล็ดช่องเดียวไหม":"Exactly one seeded?",both:th?"มีเมล็ดทั้งคู่ไหม":"Both seeded?",seed:th?"มีเมล็ดไหม":"Seed here?"
  }
  return names[q.kind]+" · "+q.width+"×"+q.height
}
function reply(q:Card,n:number,th:boolean){
  if(q.kind==="count")return String(n)
  if(q.kind==="odd")return n?(th?"คี่":"Odd"):(th?"คู่":"Even")
  return n?(th?"ใช่":"Yes"):(th?"ไม่ใช่":"No")
}
function Grid({bits,highlight=0}:{bits:number;highlight?:number}){
  return <div className="melon-grid" aria-hidden="true">{cells.map(i=>
    <span key={i} className={highlight & (1<<i)?"selected":""}>
      <small>{coordinate(i)}</small>{!!(bits & (1<<i)) && <i/>}
    </span>)}</div>
}

export function TangmoDemo({lang}:{lang:Locale}){
  const th=lang==="th"
  const [r,set]=useState<Round|null>(null)
  const [choice,select]=useState(-1),[areaIndex,setArea]=useState(0),[estimate,setEstimate]=useState(8)
  useEffect(()=>{
    if(!r||r.turn!==1||r.phase==="setup"||r.phase==="finished")return
    const timer=setTimeout(()=>set(botMove(r)),450)
    return ()=>clearTimeout(timer)
  },[r])
  function restart(){recordActivity("play:tangmo-tangmo-tangmo");set(deal());select(-1);setArea(0);setEstimate(8)}
  const slot=r && choice>=0 && choice!==r.pointer ? choice : ((r?.pointer??0)+1)%4
  const q=r?.slots[slot], regions=q?areas(q):[], area=regions[areaIndex]??regions[0]
  const yours=r?handMask(r.hands[0]):0, bot=r?handMask(r.hands[1]):0
  const done=r?.phase==="finished", setup=r?.phase==="setup"
  const choosing=r?.turn===0 && r.phase==="turn"
  const won=r&&done?winners(r):[]
  return <section id="tangmo-tangmo-tangmo" className="solo-game melon" aria-labelledby="melon-title">
    <h2 id="melon-title">{th?"ลองเล่น แตงโม แตงโม แตงโม":"Play Tangmo Tangmo Tangmo"}</h2>
    <p>{th?"เล่นกับบอตสองคน ถามเพื่อหาจำนวนช่องที่มีเมล็ดจากสแกนของทั้งสองฝ่าย ช่องที่ซ้อนกันนับครั้งเดียว":"Play a two-player round against the bot. Use clues to count the squares containing seeds across both hands. Overlapping seeds count once."}</p>
    {!r && <button className="btn primary" onClick={restart}>{th?"เริ่มเดโม":"Start demo"}</button>}
    {r && <>
      {setup && <><h3>{th?"จัดทิศการ์ดสแกน":"Orient your scans"}</h3>
        <div className="melon-scans">{r.hands[0].map((scan,i)=><div key={scan.id}>
          <Grid bits={mask(scan)}/><button className="btn" onClick={()=>{
            const hand=r.hands[0].map((s,j)=>i===j?{...s,rotation:(s.rotation+1)%4}:s)
            set({...r,hands:[hand,r.hands[1]]})
          }}>{th?"หมุนใบที่":"Rotate scan"} {i+1} ↻</button>
        </div>)}</div>
        <button className="btn primary" onClick={()=>set({...r,phase:"turn"})}>{th?"ยืนยันทิศและเริ่มเล่น":"Lock scans and play"}</button>
      </>}
      {!setup && <div className="melon-table">
        <div><h3>{done?(th?"เฉลยทั้งลูก":"Revealed watermelon"):(th?"เมล็ดที่คุณรู้":"Your known seeds")}</h3>
          <Grid bits={done?yours|bot:yours|r.revealed[1]} highlight={choosing?area:0}/>
          <p>{th?"เมล็ดจากสแกนคุณ":"Your scan seeds"} · {cells.filter(i=>yours & (1<<i)).map(coordinate).join(", ")}</p>
          {r.revealed[1]!==0 && <p>{th?"บอตเปิดเผย":"Bot revealed"} · {cells.filter(i=>r.revealed[1] & (1<<i)).map(coordinate).join(", ")}</p>}
          <p>{th?"ตำแหน่งบนเปลือก (1–20)":"Rind position (1–20)"} · {th?"คุณ":"You"} {r.distance[0]%20+1} / {th?"บอต":"Bot"} {r.distance[1]%20+1}</p>
        </div>
        <div aria-live="polite">
          {done ? <><h3>{won.length===2?(th?"เสมอกัน":"Tie"):won.length===0?(th?"ทั้งคู่ตอบเกิน":"Both guesses went over"):won[0]===0?(th?"คุณชนะ!":"You win!"):(th?"บอตชนะ":"Bot wins")}</h3>
            <p>{th?"จำนวนจริง":"Actual seeds"} <strong>{count(yours|bot)}</strong> · {th?"คุณตอบ":"Your guess"} {r.guesses[0]} · {th?"บอตตอบ":"Bot guessed"} {r.guesses[1]}</p></> :
          r.turn===1 ? <p>{th?"ตาของบอต…":"Bot’s turn…"}</p> :
          r.phase==="reveal" ? <><h3>{th?"ถึงช่องเมล็ด เปิดเผยหนึ่งตำแหน่ง":"Marked rind! Reveal one of your seeds"}</h3>
            <div className="solo-controls">{cells.filter(i=>(yours & ~r.revealed[0]) & (1<<i)).map(i=><button className="btn" key={i} onClick={()=>set(reveal(r,i))}>{coordinate(i)}</button>)}</div></> :
          <>
            {choosing && <><h3>{th?"เลือกคำถาม":"Ask the bot"}</h3>
              <label>{th?"การ์ดคำถาม":"Question card"} <select value={slot} onChange={e=>{select(+e.target.value);setArea(0)}}>
                {r.slots.map((card,i)=><option key={card.id} disabled={i===r.pointer} value={i}>{title(card,th)}{i===r.pointer?(th?" (เข็มชี้)":" (blocked)"):""}</option>)}
              </select></label>
              <label>{th?"พื้นที่":"Area"} <select value={area} onChange={e=>setArea(regions.indexOf(+e.target.value))}>{regions.map(bits=><option key={bits} value={bits}>{region(bits)}</option>)}</select></label>
              <button className="btn primary" onClick={()=>{set(ask(r,slot,area));select(-1);setArea(0)}}>{th?"ถาม":"Ask question"} · +{(slot-r.pointer+4)%4+q!.bonus}</button>
            </>}
            {canGuess(r)?<div><h3>{th?"ทายจำนวนเมล็ด":"Guess the total"}</h3>
              <label>{th?"จำนวนเมล็ด":"Seeds"} <select value={estimate} onChange={e=>setEstimate(+e.target.value)}>{Array.from({length:17},(_,i)=><option key={i}>{i}</option>)}</select></label>
              <button className="btn" onClick={()=>set(guess(r,estimate))}>{th?"ยืนยันคำตอบลับ":"Submit secret guess"}</button></div>:
              <p>{r.guesses[1]!==null?(th?"บอตตอบแล้ว ถามอีกหนึ่งคำถามก่อนเขียนคำตอบ":"The bot has guessed. Ask one final question before guessing."):(th?"เริ่มทายได้เมื่อมีคนถึงโค้งแรก (ช่อง 6)":"Guessing opens once either token reaches the first corner (space 6).")}</p>}
          </>}
        </div>
      </div>}
      {done && <section aria-labelledby="scan-reveal-title">
        <h3 id="scan-reveal-title">{th ? "เฉลยการ์ดสแกนทั้งสี่ใบ" : "All four scans"}</h3>
        {r.hands.map((hand, seat) => <div key={seat}>
          <h4>{seat === 0 ? (th ? "การ์ดของคุณ" : "Your scans") : (th ? "การ์ดของบอต" : "Bot’s scans")}</h4>
          <div className="melon-scans">{hand.map(scan => {
            const bits = mask(scan)
            return <figure key={scan.id} className="revealed-scan">
              <Grid bits={bits}/>
              <figcaption>{th ? "การ์ด" : "Card"} {scan.id + 1} · {scan.rotation * 90}°
                <br/>{cells.filter(i => bits & (1 << i)).map(coordinate).join(", ")}</figcaption>
            </figure>
          })}</div>
        </div>)}
      </section>}
      {r.log.length>0 && <details open className="melon-log"><summary>{th?"บันทึกคำตอบ":"Clue notebook"} ({r.log.length})</summary><ol>
        {r.log.map((c,i)=><li key={i}>{c.player===0?(th?"คุณถาม":"You asked"):(th?"บอตถาม":"Bot asked")} · {title(r.slots[c.slot],th)} · {region(c.area)} → <strong>{reply(r.slots[c.slot],c.answer,th)}</strong></li>)}
      </ol></details>}
      {!setup && <button className="btn" onClick={restart}>{done?(th?"เล่นอีกครั้ง":"Play again"):(th?"เริ่มใหม่":"Restart")}</button>}
    </>}
  </section>
}
