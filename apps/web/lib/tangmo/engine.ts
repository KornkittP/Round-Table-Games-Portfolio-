// Positions are row-major, A1 through D4, transcribed from scan cards 01–30.
const scans = [
  [0,3,5,10],[1,2,5,6],[0,5,7,9],[0,4,7,10],[0,2,5,15],[0,5,8,14],
  [0,4,10,11],[1,6,10,11],[0,5,11,14],[0,3,10,13],[0,7,10,13],[0,1,12,13],
  [0,6,10,14],[0,2,7,8],[0,2,3,5],[1,2,9,10],[0,2,7,15],[0,4,5,15],
  [0,3,13,14],[0,9,11,13],[0,4,13,14],[1,5,9,14],[0,4,8,14],[1,2,5,13],
  [1,4,7,13],[0,4,5,7],[0,1,8,13],[1,2,4,14],[1,2,7,13],[0,1,9,11]
]
export type Scan = { id: number; rotation: number }
export function mask(scan: Scan) {
  return scans[scan.id].reduce((bits, original) => {
    let cell = original
    for (let i = 0; i < scan.rotation; i++) cell = (cell % 4) * 4 + 3 - Math.floor(cell / 4)
    return bits | (1 << cell)
  }, 0)
}
export function count(bits: number) {
  let n = 0
  while (bits) { bits &= bits - 1; n++ }
  return n
}
type Kind = "count" | "odd" | "empty" | "different" | "both" | "seed"
type Question = { id: number; width: number; height: number; kind: Kind; bonus: number }
export const questions: Question[] = [
  {id:4,width:4,height:1,kind:"count",bonus:1},{id:6,width:1,height:1,kind:"seed",bonus:1},
  {id:7,width:2,height:1,kind:"empty",bonus:0},{id:8,width:2,height:1,kind:"different",bonus:0},
  {id:9,width:2,height:2,kind:"odd",bonus:0},{id:11,width:4,height:1,kind:"odd",bonus:0},
  {id:13,width:4,height:2,kind:"count",bonus:1},{id:15,width:2,height:2,kind:"count",bonus:1},
  {id:17,width:2,height:1,kind:"both",bonus:0}
]
export type Clue = { player: number; slot: number; area: number; answer: number }
export type Round = {
  hands: Scan[][]; slots: Question[]; pointer: number; distance: number[]; turn: number
  log: Clue[]; revealed: number[]; claimed: number[]; guesses: (number|null)[]
  phase: "setup" | "turn" | "reveal" | "lastGuess" | "finished"
}
function shuffled<T>(items: T[], random: () => number) {
  const result = [...items]
  for (let i=result.length-1; i>0; i--) {
    const j=Math.floor(random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}
export function deal(random = Math.random): Round {
  const cards = shuffled(scans.map((_,id)=>id),random).slice(0,4).map(id=>({id,rotation:Math.floor(random()*4)}))
  return {hands:[cards.slice(0,2),cards.slice(2)], slots:shuffled(questions,random).slice(0,4),
    pointer:Math.floor(random()*4), distance:[0,0], turn:Math.floor(random()*2), log:[],
    revealed:[0,0], claimed:[], guesses:[null,null], phase:"setup"}
}
export const handMask = (hand: Scan[]) => hand.reduce((bits,scan)=>bits|mask(scan),0)
export function areas(q: Question): number[] {
  const result=new Set<number>()
  for(const [w,h] of [[q.width,q.height],[q.height,q.width]]) {
    for(let y=0;y<=4-h;y++) for(let x=0;x<=4-w;x++) {
      let bits=0
      for(let dy=0;dy<h;dy++) for(let dx=0;dx<w;dx++) bits |= 1 << ((y+dy)*4+x+dx)
      result.add(bits)
    }
  }
  return [...result]
}
export function answer(q: Question, bits: number, area: number) {
  const n=count(bits & area)
  switch(q.kind){
    case "count":return n
    case "odd":return n%2
    case "empty":return Number(n===0)
    case "different":return Number(n===1)
    case "both":return Number(n===2)
    case "seed":return Number(n===1)
  }
}
export function ask(r: Round,slot: number,area: number): Round {
  const q=r.slots[slot]
  if(r.phase!=="turn" || !q || slot===r.pointer || !areas(q).includes(area)) throw Error("Illegal question")
  const player=r.turn, other=1-player, distance=[...r.distance]
  const steps=(slot-r.pointer+4)%4+q.bonus
  for(let i=0;i<steps;i++){
    distance[player]++
    if(distance[player]%20===distance[other]%20) distance[player]++
  }
  const position=distance[player]%20+1
  const marked=r.slots.some(card=>card.id===position) && !r.claimed.includes(position)
  const reveal=marked && !!(handMask(r.hands[player]) & ~r.revealed[player])
  const last=r.guesses[other]!==null
  return {...r,pointer:slot,distance,claimed:marked?[...r.claimed,position]:r.claimed,
    log:[...r.log,{player,slot,area,answer:answer(q,handMask(r.hands[other]),area)}],
    turn:reveal||last?player:other,phase:reveal?"reveal":last?"lastGuess":"turn"}
}
export function reveal(r:Round,cell:number):Round{
  const bit=1<<cell,p=r.turn
  if(r.phase!=="reveal" || !Number.isInteger(cell)||cell<0||cell>15||!(handMask(r.hands[p])&bit)||r.revealed[p]&bit) throw Error("Illegal reveal")
  const revealed=[...r.revealed];revealed[p]|=bit
  const last=r.guesses[1-p]!==null
  return {...r,revealed,phase:last?"lastGuess":"turn",turn:last?p:1-p}
}
export function canGuess(r:Round){
  return r.phase==="lastGuess" || (r.phase==="turn" && !r.guesses.some(x=>x!==null) && Math.max(...r.distance)>=5)
}
export function guess(r:Round,n:number):Round{
  if(!canGuess(r)||!Number.isInteger(n)||n<0||n>16)throw Error("Illegal guess")
  const guesses=[...r.guesses]; guesses[r.turn]=n
  return {...r,guesses,phase:guesses.every(x=>x!==null)?"finished":"turn",turn:1-r.turn}
}
export function winners(r:Round){
  if(r.phase!=="finished")return []
  const total=count(handMask(r.hands[0])|handMask(r.hands[1]))
  const eligible=[0,1].filter(i=>r.guesses[i]!<=total)
  const best=Math.max(...eligible.map(i=>r.guesses[i]!))
  const tied=eligible.filter(i=>r.guesses[i]===best)
  return tied.filter(i=>r.distance[i]===Math.min(...tied.map(j=>r.distance[j])))
}

// Enumerate the opponent scans consistent with only the bot's cards and public clues.
export function botMove(r:Round,random=Math.random):Round{
  if(r.turn!==1)throw Error("Not the bot's turn")
  const own=handMask(r.hands[1])
  if(r.phase==="reveal")return reveal(r,Array.from({length:16},(_,i)=>i).find(i=>(own & ~r.revealed[1]) & (1<<i))!)
  const available=scans.map((_,id)=>id).filter(id=>!r.hands[1].some(s=>s.id===id))
  const candidates:number[]=[]
  const clues=r.log.filter(c=>c.player===1)
  const rotations=available.map(id=>[0,1,2,3].map(rotation=>mask({id,rotation})))
  for(let i=0;i<rotations.length;i++)for(let j=0;j<i;j++)for(const a of rotations[i])for(const b of rotations[j]){
    const bits=a|b
    if((bits&r.revealed[0])===r.revealed[0] && clues.every(c=>answer(r.slots[c.slot],bits,c.area)===c.answer))candidates.push(bits)
  }
  const freq=Array<number>(17).fill(0)
  for(const bits of candidates)freq[count(own|bits)]++
  const likely=freq.indexOf(Math.max(...freq))
  if(canGuess(r)&&(r.phase==="lastGuess" || freq[likely]>=candidates.length*.55 || clues.length>=5))return guess(r,likely)
  const options=r.slots.flatMap((q,slot)=>slot===r.pointer?[]:areas(q).map(area=>({q,slot,area})))
  const sample=shuffled(candidates,random).slice(0,128)
  let best=Infinity,chosen=options[0]
  for(const opt of shuffled(options,random)){
    const bins=Array<number>(9).fill(0)
    for(const bits of sample)bins[answer(opt.q,bits,opt.area)]++
    const loss=bins.reduce((sum,n)=>sum+n*n,0)
    if(loss<best){best=loss;chosen=opt}
  }
  return ask(r,chosen.slot,chosen.area)
}
