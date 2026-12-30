// World units are relative to the planet radius. The camera descends over
// the pole, pitches towards the tangent and flies along the valley floor.
export const landscape = (stormShader: string) => `precision highp float;
${stormShader}
uniform sampler2D relief;
uniform vec4 view;
uniform vec3 flight;

const float R=480.;
const vec3 lilac=vec3(.53,.32,1.);
const vec3 dawn=vec3(1.,.79,1.);
float noiseAt(vec2 p){return texture2D(relief,p).r;}
uniform vec3 neighbors[3];
float stars(vec2 p){
 vec2 i=floor(p);
 vec2 d=fract(p)-.2-.6*vec2(hash(i),hash(i+63.));
 return exp(-dot(d,d)*380.)*pow(hash(i+104.),8.);
}
float terrain(vec2 p){
 float valley=smoothstep(.9,7.,abs(p.x+1.3*sin(.31*p.y)));
 vec2 rock=mat2(.8,.6,-.6,.8)*p;
 float a=noiseAt(rock*.016+vec2(.21,.41));
 float b=noiseAt(p*.044+vec2(.37,.69));
 float ridges=max(0.,a+.32*b-.28);
 return max(0.,ridges*ridges*(.68+6.*valley)+.19*b-.36+.054*(noiseAt(rock*.19)-.5));
}
// Cast against the height field on the local tangent patch, including curvature.
float gap(vec3 p){
 return p.y+.5*dot(p.xz,p.xz)/R-terrain(p.xz);
}
const vec3 sun=vec3(-.21,.16,-.965);
vec3 ground(vec3 cam,vec3 ray,vec3 sky,vec3 fogSky,float clock){
 float t=max(.03,(cam.y-7.)/max(.001,-ray.y));
 if(ray.y>0.)t=.03;
 float prev=t;
 bool hit=false;
 for(int i=0;i<224;i++){
   vec3 p=cam+t*ray;
   float h=gap(p);
   if(h<.002+t*.002){hit=true;break;}
   if(t>74.||p.y>max(cam.y,9.)+.2)break;
   prev=t;
   t+=max(.018+t*.005,min(.46+t*.012,h*.19));
 }
 if(!hit)return sky;
 for(int j=0;j<5;j++){
   float mid=.5*(t+prev);
   if(gap(cam+mid*ray)>0.)prev=mid;else t=mid;
 }
 vec3 p=cam+t*ray;
 float e=.007+.0012*t;
 vec2 u=vec2(e,0.);
 float h=terrain(p.xz);
 vec2 slope=vec2(terrain(p.xz-u)-terrain(p.xz+u),terrain(p.xz-u.yx)-terrain(p.xz+u.yx))/(2.*e);
 vec2 stria=mat2(.8,.6,-.6,.8)*p.xz*vec2(.48,1.9);
 float grain=noiseAt(stria);
 slope+=(1.-smoothstep(3.,16.,t))*vec2(grain-.5,noiseAt(stria*2.7)-.5)*.84;
 float dust=mix(noiseAt(p.xz*.31),grain,.24);
 slope+=.65*(vec2(dust,noiseAt(p.zx*.21))-.5);
 bool water=h<.002;
 if(water)slope=.12*(vec2(noiseAt(p.xz*vec2(.1,1.3)+clock*.008),dust)-.5);
 vec3 n=normalize(vec3(slope.x,1.,slope.y));

 float lambert=max(0.,dot(n,sun));
 float spec=pow(max(0.,dot(reflect(ray,n),sun)),water?65.:16.);
 float glint=pow(max(0.,dot(ray,sun)),12.);
 vec3 rock=mix(vec3(.038,.03,.067),vec3(.38,.31,.52),dust*dust);
 vec3 color=rock*(.16+lambert*1.45)+dawn*spec*.64;
 if(water)color=vec3(.055,.042,.105)+dawn*(.65*spec+.32*dust*pow(max(0.,dot(reflect(ray,n),sun)),8.));
 float mist=noiseAt(.034*p.xz+vec2(clock*.002,0.));
 float fog=1.-exp(-t*(.033+.14*mist*exp(-h*.91)+.085*smoothstep(12.,38.,t)));
 vec3 haze=mix(vec3(.32,.23,.49),dawn,.7*glint+.06);
 return mix(mix(color,haze,fog),fogSky,smoothstep(16.,43.,t));
}
void main(){
 float p=view.w,down=flight.x,outward=flight.y,blend=flight.z;
 vec2 uv=(gl_FragCoord.xy-.5*view.xy)/view.y;
 float ar=view.x/view.y;
 float mobile=1.-smoothstep(.65,1.28,ar);
 float close=smoothstep(.62,1.,down);
 float settle=smoothstep(.53,.73,p);
 float altitude=exp(mix(log(1200.+mobile*1150.),log(1.48),down));
 float distance=R+altitude;
 float pitch=acos(R/distance)+mix(.29,.0,smoothstep(.03,.66,down));
 float orbit=smoothstep(.15,.39,outward);
 pitch=mix(1.5707963,pitch,smoothstep(.24,.56,down)*(1.-orbit));
 vec2 offset=vec2(ar*(.315-.11*mobile),.075+.065*mobile)*(1.-smoothstep(.01,.68,down))*(1.-orbit);

 vec2 v=uv-offset;
 float c=cos(pitch),s=sin(pitch);
 vec3 ray=normalize(vec3(v.x,v.y*c-s,-v.y*s-c));
 vec3 light=normalize(mix(vec3(-.52,-.23,-1.),sun,down));
 float along=-ray.y*distance;
 float b=distance*length(ray.xz);
 float edge=(b-R)/R;
 float skyHeight=ray.y+sqrt(max(0.,1.-R*R/(distance*distance)));
 vec2 skyUV=uv+vec2(-.18,.54)*down;
 float nebula=noiseAt(skyUV*.28+vec2(.5,.4));
 float band=exp(-abs(skyUV.y-.56*skyUV.x-.38+.27*nebula)*8.);
 float points=stars(skyUV*88.)+.52*stars(skyUV*167.);
 vec3 sky=vec3(.008,.006,.02)+lilac*(.018+band*.48)*nebula*nebula
   +vec3(.83,.78,1.)*points;
 float nearGlow=exp(-abs(skyHeight)*9.);
 float flare=pow(max(0.,dot(ray,sun)),9.);
 vec3 horizon=lilac*.24+dawn*(.19+.52*flare);

 // Only a ray that misses the terrain can see the celestial bodies.
 vec3 fogSky=sky+close*horizon*nearGlow;
 // Project the same materials used by the orbital renderer.
 if(close>0. && ray.z<0.)for(int i=0;i<3;i++){
   vec2 d=(ray.xy/(-ray.z)-neighbors[i].xy)/neighbors[i].z;
   float r=length(d);
   if(r<1.){
     vec3 normal=vec3(d,sqrt(max(0.,1.-r*r)));
     vec3 body=world(normal,normalize(vec3(-.55,.65,-.28)),i==0?5:i+6,neighbors[i].z*view.y);
     sky=mix(sky*(1.-smoothstep(.0,.2,close)),.68*sqrt(max(body,vec3(0.)))+.035*lilac,close);
   }
   sky+=close*dawn*.42*exp(-abs(r-1.)*26.)*smoothstep(-.4,.95,d.y-d.x*.4);
 }
 sky+=close*horizon*nearGlow;
 vec3 color=sky;
 float depth=1.e7;
 if(along>0.){
   float rim=max(.0004,1./view.y*distance/R);
   float beam=pow(max(.0,dot(normalize(vec3(ray.x*distance,0.,ray.z*distance)),light)),4.);
   float glow=exp(-abs(edge)*11.)*.23+exp(-abs(edge)*76.)*.55+exp(-abs(edge)*320.);
   if(edge<0.){
     depth=along-sqrt(max(0.,R*R-b*b));
     vec3 n=normalize(vec3(0.,distance,0.)+ray*depth);
     color=stormSurface(vec3(n.x,-n.z,n.y),vec3(light.x,-light.z,light.y),dot(n,-ray),time);
     float feather=.035*(1.-smoothstep(20.,50.,altitude));
     color=mix(sky,color,smoothstep(0.,rim+feather,-edge));
   }
   color+=mix(lilac,dawn,.68)*glow*(1.-orbit)*(.18+beam)*smoothstep(22.,105.,altitude)*smoothstep(0.,.26,along/distance);
 }
 // The opaque sphere occludes the far side of the tilted ring plane.
 vec3 pole=normalize(vec3(-.34,.36,-.9));
 float plane=-distance*pole.y/dot(ray,pole);
 if(plane>0.&&plane<depth){
   vec3 spot=(vec3(0.,distance,0.)+plane*ray)/R;
   float r=length(spot);
   if(r>1.24&&r<2.38){
     vec4 ring=closeRing(r,spot,light);
     color=mix(color,ring.rgb,ring.a);
   }
 }

 if(altitude<44.){
   vec3 cam=vec3(.48*sin(settle*3.),altitude,7.-settle*12.);
   float air=1.-smoothstep(-.08,.04,skyHeight);
   vec3 aerial=mix(sky,horizon,air);
   vec3 mistSky=mix(fogSky,horizon,air);
   // Pass through an opaque layer of cloud before switching geometry.
   float veil=smoothstep(4.,12.,altitude)*(1.-smoothstep(12.,44.,altitude));
   vec2 wind=ray.xy*.54+vec2(time*.004,down*1.6);
   float cloud=.61*noiseAt(wind)+.26*noiseAt(wind*2.9)+.13*noiseAt(wind*7.);
   vec3 vapor=mix(vec3(.065,.04,.14),horizon,.09+.72*cloud*cloud+.12*flare);
   color=mix(altitude<12.?ground(cam,ray,aerial,mistSky,time):color,vapor,veil);
 }
 float opacity=1.-blend;

 gl_FragColor=vec4(color*opacity,opacity);
}`
