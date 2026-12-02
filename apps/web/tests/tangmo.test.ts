import {expect,test} from "bun:test"
import {answer,areas,ask,botMove,canGuess,count,deal,guess,handMask,mask,questions,reveal,winners,type Round} from "../lib/tangmo/engine"

test("30 physical scans retain four seeds through all rotations; duplicate positions count once",()=>{
  for(let id=0;id<30;id++)for(let rotation=0;rotation<4;rotation++)expect(count(mask({id,rotation}))).toBe(4)
  expect(mask({id:0,rotation:0})).toBe(1+8+32+1024)
  expect(count(handMask([{id:0,rotation:0},{id:0,rotation:0}]))).toBe(4)
})
test("all clue shapes stay on the board and answer according to the nine printed cards",()=>{
  const expected=[4,1,0,0,0,0,8,4,1]
  questions.forEach((q,i)=>{for(const area of areas(q)){
    expect(count(area)).toBe(q.width*q.height)
    expect(answer(q,65535,area)).toBe(expected[i])
  }})
})
test("needle blocks repeat questions, occupied rind is skipped and a first landing reveals one seed",()=>{
  const r:Round={...deal(),phase:"turn",turn:0,slots:questions.slice(0,4),pointer:0,distance:[0,1]}
  expect(()=>ask(r,0,15)).toThrow()
  expect(()=>guess(r,10)).toThrow()
  const next=ask(r,1,1)
  expect(next.distance).toEqual([3,1])
  expect(next.phase).toBe("reveal")
  const i=Math.log2(handMask(r.hands[0]) & -handMask(r.hands[0]))
  expect(reveal(next,i).turn).toBe(1)
})
test("first guess gives the other seat exactly one final question; resolve by guess then movement",()=>{
  let r:Round={...deal(),phase:"turn",turn:0,distance:[5,1],pointer:0}
  const n=count(handMask(r.hands[0])|handMask(r.hands[1]))
  r=guess(r,n)
  expect(canGuess(r)).toBe(false)
  r=botMove(r)
  if(r.phase==="reveal")r=botMove(r)
  expect(r.phase).toBe("lastGuess")
  expect(()=>ask(r,0,1)).toThrow()
  r=guess(r,n-1)
  expect(winners(r)).toEqual([0])
  expect(winners({...r,guesses:[n,n],distance:[8,6]})).toEqual([1])
  expect(winners({...r,guesses:[n+1,n+1]})).toEqual([])
})
