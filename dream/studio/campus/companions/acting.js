import {beat} from './rally.js';
const clamp=(x,d=1)=>Math.max(-d,Math.min(d,x));
function pingpong(t,a,f=.86){return Math.sin(t*a+f);}
function pulse(t,period,offset,width){
 const q=(t+offset)%period;
 return q<width?Math.sin(q*Math.PI/width)**2:0;
}
const studies=new Set(['read','survey','record','write','mend','draw','weave','polish','weigh','tend']);
export function act(rig,v,t,round,reduced,pouring){
 const {row,focus,phase,gaze,answer}=v,id=row.id, reading=studies.has(row.action);
 const tau=reduced?0:t+phase;
 const slow=pingpong(tau,1.6),quick=pingpong(tau,3.5);
 const rest=reduced?0:1-focus, active=reduced?0:1;
 const survey=reading?.115:.037;
 const greet=reduced?0:focus;
 const shake=active*answer;
 const speaking=v.topic>=0?shake:0;
 // All controls are Blender bind positions in actor-local metres.
 for(let i=1;i<rig.joints.length;i++){
    const {label,turn,move,scale}=rig.joints[i];
    turn.set(0,0,0,'YXZ');scale.set(1,1,1);move.set(0,0,0);
    if(/^wink(?:[0-9]|Null)|^bat(?:[0-9]|Null)/.test(label)){
      const closing=active*Math.max(pulse(tau,4.13,1.63,.193),pulse(tau,11.43,.129,.304),
                        id==='isaac'&&v.topic===0?answer:0,
                        id==='biyi'&&label==='bat7'?.936*(1-greet)+.54*greet*(1-shake):0);
      scale.y=1-.957*closing;
      continue;
    }
    if(label==='hips'||label.endsWith('hips')){
      const lift=rest*.0064*slow;
      move.y=lift;
      turn.z=.017*rest*pingpong(tau,.78+i*.021);
    }else if(/^head/.test(label)||label.endsWith('head')){
      turn.y=.151*rest*pingpong(tau,.661+i*.012,i)+clamp(gaze,.465)*greet;
      turn.x=rest*(survey+.045*pingpong(tau,1.077,i))-.065*greet+.076*shake;
      turn.z=rest*.031*pingpong(tau,.833,i)+.065*shake*(v.topic===0?1:-1);
    }else if(label==='tail'){
      turn.y=rest*(id==='biscuit'?.222:.096)*pingpong(tau,id==='biscuit'?3.48:1.21);
      turn.x=rest*.045*slow;
      if(id==='biscuit')turn.y+=(.23*greet+.16*shake)*Math.sin(tau*6.);
      if(id==='aster')turn.z=rest*.042*pingpong(tau,.69);
      if(id==='isaac')turn.y*=.35;
    }else if(label==='work'){
      turn.z=.037*rest*slow;
      if(row.action==='read'||row.action==='record')turn.x=rest*.045*quick;
      if(id==='master-protocol')turn.z+=.19*shake;
    }else if(label==='tongue'){
      turn.x=.041*quick*active;
    }else if(/^ear/.test(label)){
      const s=label.endsWith('R')?1:-1;turn.z=-s*active*(.169*pulse(tau,5.71,s>0?.74:1.07,.512)+.115*answer);
      if(id==='biscuit'&&s>0)turn.z+=.213*greet;
    }else if(label.startsWith('wing')){
      const s=label.endsWith('R')?1:-1;
      turn.z=s*(.033*rest*slow+.027*shake);
      if(id==='ash-watcher'&&s<0)turn.z=0;
    }else if(/^fore/.test(label)){
      const s=label.endsWith('R')?1:-1;
      turn.x=.026*rest*slow*s;
      if(row.action==='mend')turn.z=.043*rest*quick*s;
      if(row.action==='write'||row.action==='draw')turn.y=s*.060*rest*Math.sin(tau*2.38);
      if(row.action==='welcome'&&s>0)turn.z+=.206*shake;
    }else if(/^feeler/.test(label)){
      turn.z=.107*rest*pingpong(tau,1.4+i*.071,i);
    }else if(label==='balance'){
      turn.z=.179*rest*slow;
    }else if(label.startsWith('shuttle')){
      move.x=.037*rest*quick;
      turn.z=.076*rest*slow;
    }else if(label==='spring'){
      turn.z=active*.69*tau;
    }else if(label==='sprout'){
      turn.z=.063*rest*pingpong(tau,1.94)+.080*shake;
    }else if(label==='friend'){
      turn.y=.281*rest*slow+.17*greet;
      turn.x=.42*rest*pulse(tau,4.12,.445,.426)-.281*speaking;
    }else if(label.startsWith('beads')){
      // Transform one travelling bead along the tilted runner, not world X.
      const s=label[5]==='R'?1:-1;
      const a=.065*active*pulse(tau,5.221,i*.893,2.416);
      move.set(.484*a,-s*.222*a,-s*.847*a);
    }
 }
 const b=rig.points,h=b.get('head'),hips=b.get('hips');
 // Partners can take turns without turning the whole audience at once.
 if(active&&id==='biyi'){
    const rose=b.get('headRose'),slate=b.get('headSlate');
    rose.turn.z+=.114*speaking;
    slate.turn.x-=.193*speaking;
    if(v.topic===0)b.get('wingL').turn.z-=.38*shake;
    else rose.turn.x+=.155*speaking;
 }
 if(h&&active){
    if(id==='one-one'){
       b.get('headL').turn.y+=.176*rest*slow-.164*speaking;
       b.get('headR').turn.y-=.159*rest*quick-.107*speaking;
       b.get('foreR').turn.x-=.179*speaking;
    }else if(id==='descendants'){
       b.get('headElder').turn.x+=.103*rest*slow;
       b.get('headYoung').turn.z-=.117*rest*slow;
       h.turn.z+=.072*speaking;
    }else if(id==='alien-council'){
       const ask=rest*pulse(tau,9.08,1.63,2.541);
       b.get('headcrest').turn.z+=.188*ask+.208*(v.topic===1?speaking:0);
       h.turn.y+=.302*ask;
       h.turn.x+=.154*rest-.084*speaking;
       b.get('headfin').turn.y+=.313*ask;
       b.get('headbubble').turn.x-=.163*ask;
    }else if(id==='moth'){
       const flap=rest*pulse(tau,5.19,.447,.923)+.56*speaking;
       b.get('wingL').turn.y-=.28*flap;b.get('wingR').turn.y+=.28*flap;
       h.turn.x+=.142*rest*pulse(tau,7.752,.22,1.94);
    }else if(id==='hammer'){
       const dash=rest*pulse(tau,5.47,2.,1.267);
       b.get('trunk').turn.y=.073*quick*rest+.171*shake;
       b.get('trunk').turn.x=.081*slow*rest-.116*shake;
       const pen=b.get('foreR');
       pen.turn.z+=.106*rest*quick-.149*shake;
       pen.turn.x-=.273*dash+.092*rest*slow;
       h.turn.y+=.169*dash;
    }else if(id==='yield'){
       b.get('foreR').turn.z+=.081*rest*slow+.101*speaking;
       b.get('foreL').turn.x-=.18*rest*pulse(tau,6.11,.321,2.78);
    }else if(id==='neris'){
       // The chronicler measures the waterline with a pencil.
       const mark=rest*pulse(tau,6.81,.81,2.75);
       b.get('foreL').turn.x-=.516*mark;
       b.get('foreL').turn.y+=.168*mark;
       h.turn.x-=.184*mark;
    }else if(id==='loose-screw'){
       b.get('work').turn.z+=.143*rest*quick-.184*speaking;
    }else if(id==='tin'){
       b.get('work').turn.z+=.065*rest*slow;
       h.turn.y+=.14*rest*slow;
    }else if(id==='heap-dog'){
       b.get('tail').turn.y+=.258*pingpong(tau,4.94)*(.42*rest+greet);
       h.turn.z+=.17*speaking;
    }else if(id==='checkpoint'){
       b.get('work').turn.z+=.116*rest*slow;
    }else if(id==='archivists'){
       h.turn.x+=.126*rest;h.turn.y+=.072*rest*quick;
       b.get('work').turn.x-=.073*speaking;
    }else if(id==='quiet-garden'||id==='reed'){
       h.turn.z+=.124*rest*pingpong(tau,.91)-.107*shake;
    }else if(id==='master-no-passenger'||id==='fork-bird'||id==='ash-watcher'){
       h.turn.y+=.251*rest*pingpong(tau,.801);
    }else if(id==='old-null'){
      h.turn.y=.051*Math.sin(tau*.562)+.169+.24*greet+.27*pouring;
      h.turn.x=.062*rest+.097*shake+.149*pouring;
      const work=b.get('work');
      work.turn.z=.034*slow*rest+.233*pouring;
      work.turn.x=-.081*pouring;
    }
    // Look up from the work when a visitor comes into view. Retain the
    // stance that places the ball, counter and kettle in contact.
    if(id!=='old-null'&&id!=='mammothy'&&id!=='lionel'&&id!=='sunny'){
       const close=v.d2<13?Math.max(0,Math.min(1,(13-v.d2)/8)):0;
       const glance=rest*close*Math.min(1,Math.max(0,(1.45-Math.abs(gaze))/.63));
       h.turn.y+=(clamp(gaze,.43)-h.turn.y)*glance*.81;
       h.turn.x-=(reading?.19:.074)*glance;
       const time=Number.isFinite(v.stamp)?t-v.stamp:30;
       // An intake of breath, then an answer and a smaller return gesture.
       const ask=greet*beat(time,0,.27);
       const settle=greet*beat(time,.67,.73);
       h.turn.x-=.067*ask+.048*settle;
       h.turn.z+=.062*settle*(v.topic===1?1:-1);
       if(id==='query'||id==='archivists'){
          const scan=rest*(1-glance)*pulse(tau,8.12,.77,3.27);
          const present=.118*speaking-.036*ask;
          h.turn.y+=.204*scan;
          h.turn.x+=.069*scan;
          b.get('work').turn.z+=.066*scan-present;
          if(id==='query'){
            b.get('foreR').turn.z-=present;
            b.get('foreL').turn.z-=present;
            b.get('foreR').turn.x-=.111*scan;
          }
       }else if(id==='aster'){
          const fan=b.get('tail');
          fan.turn.y+=.145*speaking-.066*settle;
          fan.turn.x-=.078*shake;
          h.turn.z+=.124*glance;
       }else if(id==='isaac'||id==='biscuit'){
          const cat=id==='isaac';
          b.get('earL').turn.z+=.183*glance+.109*ask;
          b.get('earR').turn.x-=(cat?.141:.087)*(glance+settle);
          if(cat)b.get('tail').turn.z+=.123*settle-.064*speaking;
          else h.turn.z+=.133*glance;
       }else if(id==='master-protocol'){
          const bow=.139*shake+.055*glance;
          hips.turn.x+=bow;
          h.turn.x-=.52*bow;
          b.get('foreL').turn.z-=.156*shake-.081*settle;
       }
    }
    if(id==='mammothy'){
      // The trunk follows the released ball downward and returns before the lob.
      const reach=beat(round,.34,2.01);
      b.get('trunk').turn.x=.229*reach+.031*rest*slow;
      b.get('trunk').turn.z=-.065*reach+.036*rest*quick;
      h.turn.x=.119*beat(round,.037,4.3)-.049*beat(round,6.25,2.32)+.038*shake;
      h.turn.y*=.4;
      hips.turn.x=.056*reach;
    }else if(id==='lionel'){
      const look=beat(round,2.45,2.73),kick=beat(round,4.328,.771);
      h.turn.x+=.39*look-.055*beat(round,7.41,1.5);
      h.turn.z+=.161*look;
      b.get('legR').turn.x=-.451*kick;
      b.get('foreR').turn.x+=.103*look;
      b.get('foreL').turn.x+=.103*look;
      hips.turn.z+=.039*kick;
    }else if(id==='sunny'){
      const kick=beat(round,6.56,.442),hop=beat(round,7.76,.59)+.61*beat(round,8.45,.45);
      for(const s of [-1,1]){
         const side=s===1?'R':'L';
         b.get('wing'+side).turn.z+=s*(.107*rest*quick+.43*hop+.183*kick);
         b.get('leg'+side).turn.x=-.98*kick*(s>0?1:-.21);
         b.get('leg'+side).move.y=.117*hop;
      }
      hips.move.y+=.117*hop;
      h.turn.y+=.46*beat(round,5.17,1.73)-.409*beat(round,6.93,2.29);
      h.turn.x+=.302*beat(round,5.32,1.65)-.115*hop;
    }else if(id==='isaac'&&v.topic===1){
      h.turn.y+=.41*shake;
    }else if(id==='biscuit'){
      h.turn.z+=.113*rest*pingpong(tau,.956)+.148*shake;
    }
 }
 rig.pose();
}
