
/* A wheel recipe is also a table setting. Restrict the dimensions here, then
 * sample the actual exported inside rings to drive a separate mobile tea surface.
 * The cup shape, scale and origin are never changed at the table. */
import {turn,preset,recipe} from './turn.mjs'
export function serviceRecipe(obj){
  const source=recipe(obj)
  // A starting point only. The user opts in on the wheel if it is needed.
  const v=preset('Cup')
  for(const k of ['glaze','paint','quality','lobes'])v[k]=source[k]
  return v
}
export function tableCheck(m){
  const {r}=m
  const mm=Math.max(...m.rows.map(p=>p.x+p.gain))*2
  if(r.height>103)return 'Choose a height up to 103 mm.'
  if(r.foot>86)return 'The saucer needs a foot no wider than 86 mm.'
  if(mm>150)return 'Keep the widest diameter, including fluting, within 150 mm.'
  if(Math.min(r.rim,r.neck)<68)return 'Open the rim and neck to at least 68 mm.'
  if(Math.min(r.shoulder,r.belly)<70)return 'Bring both the shoulder and belly out to at least 70 mm.'
  return ''
}
export const cupSample=()=>({...preset('Cup'),belly:114,rim:127,height:86,shoulder:130,paint:'Plum',glaze:'Porcelain',lobes:8})
export function asCup(obj){
  const mesh=turn(obj),problem=tableCheck(mesh)
  if(problem)throw Error(problem+' Try Cup on the wheel, or choose “Fit a cup” to keep your colours.')
  return mesh
}
// Intersect the horizontal tea plane with the faceted wall. The level changes
// in time and the ring shape varies through both the turned profile and lobes.
// Return a conservative micro-offset into the wall to avoid a bright gap.
export function inside(m,mm){
  let a=m.inside
  while(a+1<m.rows.length-2&&m.rows[a+1].y>mm)a++
  const u=m.rows[a],v=m.rows[a+1]
  if(mm>u.y+.0001||mm<v.y-.0001)throw Error('Liquid outside the well')
  const t=(mm-u.y)/(v.y-u.y)
  const lo=u.x+(v.x-u.x)*t,up=u.gain+(v.gain-u.gain)*t
  return {radius:lo,gain:up}
}
export function full(m,fraction){
  const bottom=Math.max(13,m.r.height*.34)
  return bottom+((m.r.height-9)-bottom)*fraction
}
