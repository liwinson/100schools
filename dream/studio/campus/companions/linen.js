// Lighting evaluated in the display palette of the painted maquettes.
export const surface=`vec3 paintSurface(vec3 base,vec3 normal,vec3 viewer,vec3 light,vec3 local,vec3 uvw,float kind,float elevation){
  vec3 n=normalize(normal),eye=normalize(viewer);
  float sun=dot(n,light);
  float incidence=max(0.0,dot(n,eye));
  float lightness=clamp((sun+.60)*.72,0.0,1.0);
  float sky=clamp(elevation*.5+.5,0.0,1.0);
  vec3 shade=mix(vec3(.605,.572,.645),vec3(.898,.89,.975),sky);
  vec3 illum=mix(shade,vec3(1.132,1.042,.935),lightness);
  float edge=pow(1.-incidence,2.8);
  vec3 h=normalize(eye+light);
  float halfDot=clamp(dot(n,h),0.,1.);
  vec3 col=base;
  float m=kind;
  float broad=0.,polish=.035;
  vec3 f=local;
  float dx=length(fwidth(f));
  float spot=1.-smoothstep(.0015,.0075,dx);
  float wave=sin(f.y*47.+sin(f.x*47.)+f.z*26.)*.8;
  float s=uvw.z,w=uvw.x,v=uvw.y;
  vec2 circle=normalize(vec2(w,s)+.0003);
  float ribbon=atan(circle.x,circle.y);
  float grain=sin(39.*ribbon+.95*sin(v*9.+ribbon*3.));
  if(m>.5&&m<1.5){
    // Combed grain follows each individual lock. Fade well before subpixel shimmer.
    float stripe=sin(91.*ribbon+.85*sin(v*13.+ribbon*7.)+wave);
    float soft=sin(16.*ribbon+v*2.+.6*sin(v*7.));
    float coarse=sin(159.*f.y+.89*sin(f.z*39.)+f.x*41. + sin(ribbon*11.-v*23.));
    float flow=length(fwidth(uvw.xz));
    col*=1.+(.018*soft+.013*grain+.018*coarse)*(1.-smoothstep(.008,.066,flow))
           +.015*stripe*(1.-smoothstep(.004,.021,flow));
    broad=.027;polish=.006;
  }else if(m>1.5&&m<2.5){
    col*=1.+spot*(.017*sin(1528.*f.y+wave)+.013*sin(1250.*(f.x+f.z)));
    // A damask wave glints in raking light. Its period is fixed in the
    // resting garment, so a moving arm carries the stitch with it.
    vec2 jade=vec2(f.x+.72*f.z,f.y)*vec2(7.6,15.2);
    vec2 crest=vec2(fract(jade.x+.5*floor(jade.y))-.5,fract(jade.y)*.45);
    float jacquard=.5+.5*cos(39.*length(crest));
    float wash=1.-smoothstep(.0035,.0205,dx);
    float thread=smoothstep(.62,.97,jacquard)*(1.-smoothstep(.409,.521,length(crest)));
    col*=1.+wash*(.108*thread-.017);
    col+=vec3(.029,.020,.009)*thread*wash*(1.-incidence*.75);
    broad=.018;polish=.028;
  }else if(m>2.5&&m<3.5){
    return col*(.95+.06*lightness)+vec3(.03,.049,.07)*edge+vec3(.205,.199,.17)*pow(halfDot,97.);
  }else if(m>3.5&&m<4.5){
    return col;
  }else if(m>4.5&&m<5.5){
    float band=.5+.5*elevation;
    float glint=smoothstep(.18,.27,elevation)*(1.-smoothstep(.27,.54,elevation));
    illum*=mix(vec3(.725,.67,.58),vec3(1.25,1.16,1.08),band)+.14*glint;
    polish=.34;broad=.086;
  }else if(m>5.5&&m<6.5){
    col*=1.+spot*(.048*sin(360.*f.y+3.*sin(f.z*45.)+.6*sin(f.x*87.)));
    polish=.09;
  }else if(m>6.5&&m<7.5){
    col*=1.+spot*(.045*sin(v*185.+.28*grain)+.02*grain);broad=.024;
  }else if(m>7.5&&m<8.5){
    broad=.057;polish=.21;
  }else if(m>8.5&&m<9.5){
    vec2 grid=sin(vec2((f.x+f.z)*134.+.42*sin(17.*f.y),f.y*149.));
    float cloth=dot(smoothstep(vec2(-.095),vec2(.095),grid),vec2(.5));
    col=mix(base,mix(base,vec3(1.,.98,.79),cloth),1.-smoothstep(.007,.03,dx));
    polish=.009;
  }else if(m>13.5){
    float a=sin(v*37.699112+3.*circle.y);
    float blur=clamp(fwidth(a)*.8,.035,.59);
    vec3 ink=mix(vec3(.188,.087,.258),vec3(.585,.329,.69),smoothstep(.28-blur,.28+blur,a));
    col=ink*min(1.,base.r*1.09);
    broad=.027;polish=.006;
  }else if(m>12.5){
    float q=.481*sin(v*50.2655+circle.y*5.)+.211*cos(v*12.5664);
    float blur=clamp(fwidth(q)*.8,.036,.21);
    vec3 brush=mix(vec3(.725,.298,.158),vec3(.258,.451,.337),smoothstep(-.35,-.17,sin(v*25.195)));
    col=mix(base,brush*min(1.,base.r*1.05),smoothstep(-.044-blur,-.044+blur,q));
    col*=1.+.02*grain*(1.-smoothstep(.01,.067,length(fwidth(uvw.xz))));
    broad=.027;polish=.017;
  }else if(m>11.5){
    vec3 p=f-vec3(0.,1.371,.046);
    float x=abs(p.x);
    float stripe=sin(34.*p.y-12.*x+5.*p.z+.62*sin(p.z*23.)+.41*sin(x*27.));
    float blur=clamp(fwidth(stripe)*.78,.033,.375);
    vec3 ink=mix(vec3(.722,.175,.107),vec3(.122,.086,.119),smoothstep(-.002,.002,p.x));
    float gap=smoothstep(.006,.022,x+.004*sin(17.*p.y-4.*p.z));
    col=mix(base,ink*min(1.,base.r*1.04),gap*smoothstep(-.227-blur,-.227+blur,stripe));
    broad=.023;polish=.031;
  }else if(m>10.5){
    float a=fract(v*12.6+.032*sin(ribbon*2.)+.008*cos(ribbon*6.+v*51.));
    float blur=clamp(length(fwidth(v))*11.,.005,.10);
    vec3 saddle=mix(vec3(.63,.347,.44),vec3(.895,.73,.545),smoothstep(.43-blur,.43+blur,a)*(1.-smoothstep(.95-blur,.95+blur,a)));
    col=mix(saddle,vec3(.188,.123,.185),smoothstep(.56-blur,.56+blur,a)*(1.-smoothstep(.84-blur,.84+blur,a)));
    col*=1.+.021*cos(13.*ribbon+sin(v*624.))*(1.-smoothstep(.0015,.006,dx));
    broad=.032;polish=.054;
  }else if(m>9.5){
    return col;
  }
  vec3 shine=vec3(1.,.93,.75)*(polish*pow(halfDot,42.)+broad*pow(halfDot,8.));
  vec3 rim=mix(vec3(.09,.097,.13),vec3(.26,.181,.092),lightness)*edge;
  return clamp(col*illum+shine+rim,0.,1.);
}`;
