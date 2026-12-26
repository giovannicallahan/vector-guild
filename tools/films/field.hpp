// Outdoor demonstrations. Horizons, ocean swells, weather and landforms are
// generated locally from smooth noise and analytic functions of position.
#pragma once
#include "planetarium.hpp"
namespace stage {
struct Field:Planetarium{
    using Planetarium::Planetarium;
    bool prepared=false;
    void daybreak(float horizon,V zenith,V horizonColor,V rock,float disk,bool sea=false){
        if(prepared)return;
        prepared=true;
        parallel(h,[&](int j){
            float y=float(j)/h;
            for(int i=0;i<w;i++){
                float x=float(i)/w;
                float k=sat(y/horizon);
                V c=lerp(zenith,horizonColor,k*(1.84f-.84f*k));
                float mist=fbm(x*4+disk*26,y*11+16,7);
                float cloud=step(.49f,.78f,mist+.13f*(fbm(x*2,y*4,4)-.45f));
                c=lerp(c,lerp(ice,ivory,k),.53f*cloud);
                float d=sqrt(sq((x-disk)*1.77778f)+sq(y-horizon*(.24f+.54f*disk)));
                c+=rgb(0xffcc8a)*(.43f*std::exp(-11*d)+.21f*std::exp(-6*d));
                c=lerp(c,ivory,step(.061f,.057f,d));
                for(int n=0;n<3;n++){
                    float z=.154f*fbm(x*7+7.76f*n+17*disk,.33f*n,8)+.053f*sin(x*8.52f+n*1.25f+7*disk);
                    float line=horizon-.95f*z+.037f*n;
                    V tint=lerp(horizonColor,rock,.35f+.28f*n);
                    if(y>line)c=lerp(tint,horizonColor,sat((y-line)*3.2f));
                }
                if(y>horizon&&sea){
                    float f=(y-horizon)/(1-horizon);
                    float shaft=fbm(x*23+y*1.78f,y*.61f,6);
                    c=lerp(rgb(0x137f95),rgb(0x061939),sqrt(f));
                    c+=ice*(sq(shaft)*.239f*(1-f));
                }
                sky[j*w+i]=c;
            }
        });
    }
    static float wave(float x,float y,float t){
        return .043f*sin(2.31f*x+1.77f*y-1.41f*t)+.017f*sin(-3.47f*x+5.19f*y-1.2f*t)
            +.022f*cos(1.86f*x-1.2f*y-1.59f*t)+.006f*cos(9.72f*y+5.26f*x+t);
    }
    // The upper boundary of the sea projects to a fixed horizon. The surface
    // itself has phase-coherent waves and normals in world coordinates.
    void ocean(float t,float height,float horizon,float disk,bool section=false,float amp=1,std::function<float(V)> shadow={}){
        float el=cam.eye.z,cosEl=cam.up.z;
        V forward=Z.cross(cam.right);
        float far=((.5f-horizon)*cam.height-(height-cam.focus.z)*cosEl)/el;
        float near=section?-.599f:(-.56f*cam.height-(height-cam.focus.z)*cosEl)/el;
        patch(180,92,[&](float u,float v){
            V p=cam.focus+cam.right*((u-.5f)*cam.height*1.86f)
                +forward*lerp(near,far,v)+(height-cam.focus.z)*Z;
            float x=p.x,y=p.y;
            float z=wave(x,y,t)*amp;
            float slope=wave(x+.022f,y,t)-wave(x-.022f,y,t);
            float across=wave(x,y+.022f,t)-wave(x,y-.022f,t);
            float light=sat(.59f+45.f*across+24.f*slope);
            float glitter=std::exp(-72*sq(u-disk))*.324f*std::pow(light,5.f);
            V color=lerp(rgb(0x082d52),rgb(0x208e9b),sat(.2f+.53f*v+.4f*light+z));
            color+=ivory*(.088f*sq(light)+glitter);
            if(shadow)color=color*(1-sat(shadow(p)));
            return tint(p+Z*z,color);
        });
        for(int i=0;i<370;i++){
            float u=hash(i,9),v=hash(i,33),k=hash(i,17);
            V p=cam.focus+cam.right*((u-.5f)*cam.height*1.86f)
                +forward*lerp(near,far,v)+(height-cam.focus.z)*Z;
            p+=X*.142f*sin(t*.77f+k*TAU);
            p.z+=wave(p.x,p.y,t)*amp+.012f;
            float f=.5f+.5f*sin(t*1.47f+k*TAU);
            V c=lerp(rgb(0x358c9d),ice,.12f+.38f*std::exp(-32*sq(u-disk)));
            tube(p,p+cam.right*(.042f+.16f*k)+forward*(.088f*k),.016f*sq(f),.001f,glow(c),5);
        }
    }
    void buoy(V c,float t,bool lit){
        c+=Z*wave(c.x,c.y,t);
        tube(c-.06f*Z,c+.13f*Z,.16f,.119f,polished(coral),18);
        rod(c+.113f*Z,c+.29f*Z,.036f,ivory);
        lamp(c+.317f*Z,.051f,lit?gold:ice,lit?1.5f:.5f);
    }
    void hull(V p,V x,V y,V z,float k,V color){
        // Swept cross sections narrow along the keel and at both ends.
        auto surface=[&](float a,float b){
            float q=2*a-1;
            float e=std::pow(max(.00001f,1-abs(q)*abs(q)*abs(q)),.6f);
            return p+k*(x*(q*(1.31f+.17f*b))+y*((.21f+.264f*b)*e)
                      +z*(-.19f+.466f*b+.128f*sq(q)));
        };
        for(int j=0;j<2;j++){
            V n=y;
            for(int i=0;i<32;i++){
                float a=i/32.f,b=(i+1)/32.f;
                quad(surface(a,0),surface(b,0),surface(b,.74f),surface(a,.74f),Mat(color,.38f,.12f));
                quad(surface(a,.74f),surface(b,.74f),surface(b,1),surface(a,1),Mat(ivory,.31f));
                V left=surface(a,1),right=surface(b,1);
                quad(left,right,right-n*((right-p).dot(n)),left-n*((left-p).dot(n)),polished(enamel));
                rod(left,right,k*.026f,copper,6);
            }
            y=-y;
        }
    }
    void sailing(float t){
        daybreak(.38f,rgb(0x45366f),rgb(0xffad68),rgb(0x413154),.235f);
        view(-.13f+.23f*step(0,15,t),.265f+.146f*step(0,15,t),6.63f,.68f*Z);
        float progress=ramp(0,15,t);
        float x=lerp(-3.54f,3.54f,progress);
        ocean(t,0,.38f,.235f,false,.61f,[&](V p){
            return .68f*std::exp(-sq((p.x-x)/1.04f)-sq(p.y/.62f));
        });
        for(int i=0;i<4;i++){
            V mark=(-3.54f+2.36f*i)*X-2.71f*Y;
            buoy(mark,t,3*progress>=i);
            indicator(mark-1.98f*Y+.033f*Z,.278f,std::to_string(6*i),3*progress>=i?ivory:ice*.74f);
        }
        // Travel is linear, with a small pitch and roll about the floating keel.
        V p=X*x+.61f*wave(x,0,t)*Z;
        V dir=rotate(X,Y,.044f*sin(1.82f*t)),side=rotate(Y,dir,.093f*sin(t));
        V up=dir.cross(side);
        float k=.93f;
        hull(p,dir,side,up,k,rgb(0x135987));
        V base=p+.257f*up-.116f*dir,top=base+2.41f*up;
        rod(base,top,.039f,polished(copper),18);
        for(float sign:{-1.f,1.f}){
            V q=base+.126f*up+dir*(sign>0?1.29f*sign:1.06f*sign);
            V tip=top-up*(sign>0?.4f:.1f);
            patch(22,26,[&](float u,float v){
                V left=lerp(base+.13f*up,tip,v);
                V end=lerp(q,tip,v);
                float belly=.22f*sin(PI*u)*sin(PI*.77f*v+.35f)*(.87f+.13f*sin(1.69f*t+3*v));
                V pos=lerp(left,end,u)+belly*side;
                V n=(-side+.59f*(2*u-1)*sign*dir+.21f*up).unit();
                V c=sign<0?rgb(0xff8040):rgb(0xffe9cb);
                if((v>.19f&&v<.29f)||(v>.65f&&v<.76f))c=sign<0?ivory:rgb(0x3ec2c6);
                return point(pos,n,Mat(c,.19f,.46f));
            });
            rod(base+.13f*up,q,.022f,copper);
            rod(q,tip,.015f,ivory);
        }
        lamp(top,.048f,gold);
        for(int j=0;j<8;j++){
            float f=std::fmod(.57f*t+j/8.f,1.f);
            for(float sideSign:{-1.f,1.f}){
                V q=p-dir*(.69f+1.73f*f)+Y*(sideSign*(.47f+.46f*f));
                q.z=wave(q.x,q.y,t)+.076f;
                rod(q,q+X*.28f,.026f*(1-f),glow(ice*.82f),6);
            }
        }
    }
    void turbine(float t){
        daybreak(.69f,rgb(0x182b63),rgb(0x68adbf),rgb(0x0d5161),.413f);
        float reveal=step(6.14f,10.74f,t);
        view(-.28f+.26f*reveal,.081f+.03f*reveal,lerp(4.05f,6.83f,reveal),lerp(V{-3.06f,0,1.08f},V{.5f,0,1.f},reveal));
        ocean(t,-1.69f,.69f,.413f,false,.57f,[&](V p){
            float x=min(abs(p.x+3.06f),abs(p.x-2.94f));
            return .44f*std::exp(-sq(x/.32f)-sq(p.y/2.47f));
        });
        for(int i=0;i<2;i++){
            float r=i?2.38f:1.19f;
            V hub=X*(i?2.94f:-3.06f)+Z*1.25f;
            V base=hub-Z*3.08f;
            tube(base,hub,.188f,.085f,Mat(ice,.31f,.26f),32);
            disc(base+.24f*Z,Z,.243f,.68f,polished(navy),32);
            disc(base+.56f*Z,Z,.248f,.15f,polished(gold),32);
            bevel(hub,Y,.19f,.643f,.062f,polished(ice),36);
            V center=hub-.39f*Y;
            float a=TAU*(t-(i?9.5f:0))/4.f;
            V color=i?gold:aqua;
            for(int j=0;j<3;j++){
                float angle=a+TAU*j/3;
                V d=X*cos(angle)+Z*sin(angle),w=Y.cross(d);
                patch(17,38,[&](float u,float v){
                    float chord=.081f*r*(1.06f-v*.87f);
                    V n=w*cos(TAU*u)+Y*sin(TAU*u);
                    V p=center+d*(r*v)+chord*(cos(TAU*u)*w+.284f*sin(TAU*u)*Y)+w*.034f*r*sin(PI*v);
                    V c=(v>.81f&&v<.89f)?coral:ivory;
                    return point(p,n,Mat(c,.29f,.34f));
                });
            }
            ball(center,.156f,polished(ice),30);
            lamp(center-.159f*Y,.039f,color);
            float sweep=ramp(i?9.5f:0,i?13.5f:4,t);
            if(sweep>0){
                arc(center-.145f*Y,r*X,r*Z,0,TAU*sweep,.025f,glow(color),112);
                if(sweep<1)lamp(center-.145f*Y+r*(X*cos(a)+Z*sin(a)),.052f,color);
                if(sweep>.96f){
                    V p=center-.18f*Y;
                    rod(p,p+r*X,.027f,glow(color));
                    indicator(p+.56f*r*X+.33f*Z,.244f,i?"2":"1",color);
                }
            }
        }
    }

    void bridge(float t){
        daybreak(.42f,rgb(0x113760),rgb(0x71acbd),rgb(0x134357),.88f);
        float k=step(0,12,t);
        view(.38f-.47f*k,.214f+.14f*k,lerp(5.13f,6.09f,k),X*lerp(-1.72f,0,k)+.22f*Z);
        ocean(t,-1.23f,.42f,.88f,false,.77f,[&](V p){
            float limit=-3.92f+1.96f*(step(.63f,2.68f,t)+step(4.08f,6.53f,t)
                 +step(7.53f,9.56f,t)+step(9.87f,11.81f,t));
            return .46f*std::exp(-sq(p.y/.93f))*step(-4.47f,-3.72f,p.x)*step(limit+.42f,limit-.09f,p.x)
                +.31f*std::exp(-sq((abs(p.x)-3.92f)/.63f)-sq(p.y/1.2f));
        });
        constexpr float width=1.96f;
        for(float s:{-1.f,1.f}){
            V p=width*2*s*X;
            for(int i=0;i<5;i++){
                block(p+Z*(-1.42f+i*.27f),.88f-i*.063f,2.03f-i*.08f,.267f,Mat(steel,.14f));
            }
            block(p-.16f*Z,1.06f,2.06f,.239f,polished(navy));
            block(p-.16f*Z-1.04f*Y,.84f,.037f,.05f,glow(ice));
        }
        float lengths[]={step(.63f,2.68f,t),step(4.08f,6.53f,t),step(7.53f,9.56f,t),step(9.87f,11.81f,t)};
        for(int i=0;i<4;i++){
            float span=lengths[i]*width;
            if(span<=0)continue;
            V a=(i-2)*width*X,b=a+span*X;
            block((a+b)/2,span,1.53f,.169f,polished(enamel));
            for(int j=0;j<12;j++){
                V p=a+width*(j+.5f)/12*X+.093f*Z;
                if((p-a).x<span)block(p,.135f,1.49f,.031f,steel);
            }
            for(float side:{1.f,-1.f}){
                V p=a+.777f*side*Y,q=b+.777f*side*Y;
                V h=Z*1.35f;
                rod(p,q,.073f,polished(steel));
                rod(p+h,q+h,.068f,polished(steel));
                rod(p+(i%2?h:O),q+(i%2?O:h),.041f,side<0?Mat(ice,.34f):Mat(enamel));
                rod(p-.074f*Z,q-.074f*Z,.021f,glow(aqua*.81f));
            }
        }
        for(int i=0;i<=4;i++){
            float f=i?step(0,.19f,lengths[i-1]):step(0,.68f,t);
            if(f<=0)continue;
            for(float side:{-1.f,1.f}){
                V p=((i-2)-(i?1-lengths[i-1]:0))*width*X+.777f*side*Y;
                V q=p+Z*(1.35f*f);
                V hue=side<0?rgb(0xff9236):steel;
                block((p+q)/2,.174f,.191f,1.35f*f,Mat(hue,.48f,side<0?.59f:.13f));
                for(V pos:{p,q}){
                    block(pos,.269f,.287f,.179f,polished(enamel));
                    disc(pos+Y*side*.15f,Y,.063f,.039f,polished(ice),8);
                }
                if(side<0){
                    lamp(q+.115f*Z,.062f,gold,.64f);
                    if(t>12+.3f*i)indicator(q+Z*1.14f,.31f,std::to_string(i+1),ivory);
                }
            }
        }
        for(int i=0;i<4;i++)buoy(V{-2.94f+i*width,-2.36f,.08f-1.23f},t,false);
    }

    void fault(float t){
        daybreak(.77f,rgb(0x373361),rgb(0xdf8584),rgb(0x463c62),.164f);
        const float separation=step(4.21f,9.34f,t);
        view(.44f-.59f*step(0,13.85f,t),.39f-.18f*step(3,12,t),7.92f);
        V strata[]={rgb(0x522f45),rgb(0x913e45),rgb(0xb86244),rgb(0xde8c60),
            rgb(0xffbd36),rgb(0x8d4e42),rgb(0xa26251),rgb(0xe6976c),rgb(0x659555)};
        float z[]={-1.82f,-1.43f,-.96f,-.66f,-.23f,.07f,.28f,.73f,1.12f,1.46f};
        auto layer=[&](float x,float y,int j){
            if(j==4||j==5||j==0)return z[j];
            float n=fbm(2+x*.56f,y*.9f+11.73f,5);
            return z[j]+(n-.41f)*(j>7?.65f:.23f);
        };
        for(float s:{-1.f,1.f}){
            V delta=(s*.443f*separation)*X+(.76f*s*separation)*Z;
            auto side=[&](V a,V b,int index){
                patch(76,6,[&](float u,float v){
                    V p=lerp(a,b,u);
                    p.z=lerp(layer(p.x,p.y,index),layer(p.x,p.y,index+1),v);
                    float n=fbm(6.3f*(p.x+p.y),9*p.z,4);
                    V c=strata[index]*(.73f+.39f*n);
                    if(index==4)c=lerp(gold,ivory,.18f*n);
                    if(abs(a.y-b.y)>.01f)c=c*.71f;
                    c=c*(.94f+.09f*v);
                    return tint(p+delta,c);
                });
            };
            float w=s*3.626f;
            for(int j=0;j<9;j++){
                side(-1.52f*Y,w*X-1.52f*Y,j);
                side(-1.52f*Y,1.52f*Y,j);
                side(w*X-1.52f*Y,w*X+1.52f*Y,j);
            }
            patch(76,54,[&](float u,float v){
                float x=u*w,y=lerp(-1.52f,1.52f,v);
                float h=layer(x,y,9);
                V n=V{layer(x-.03f,y,9)-layer(x+.03f,y,9),layer(x,y-.03f,9)-layer(x,y+.03f,9),.06f}.unit();
                V c=lerp(rgb(0x417452),rgb(0xe5c787),step(1.37f,1.77f,h));
                return point(delta+V{x,y,h},n,Mat(c,.05f,.28f));
            });
            for(int j=0;j<15;j++){
                float x=w*(.08f+.83f*hash(j,int(s))),y=-.88f+2.25f*hash(j,19);
                V p=delta+V{x,y,layer(x,y,9)};
                float h=.52f+.48f*hash(8,j);
                rod(p-.03f*Z,p+h*.33f*Z,.044f,copper,8);
                tube(p+.15f*h*Z,p+.73f*h*Z,.176f*h,0,rgb(0x165351),9);
                tube(p+.36f*h*Z,p+.86f*h*Z,.139f*h,0,rgb(0x347548),9);
            }
            if(t>8.31f){
                V p=delta-1.54f*Y-.08f*Z;
                rod(p,p-delta.x*X,.023f,glow(gold));
            }
        }
        if(t>9.4f){
            V center=-1.55f*Y-.08f*Z;
            rod(center-.76f*Z,center+.76f*Z,.023f,glow(ice));
            for(int i=0;i<=3;i++){
                V p=center+Z*lerp(-.76f,.76f,i/3.f);
                rod(p-.12f*X,p+.12f*X,.023f,glow(ivory));
            }
            if(t>11.2f)indicator(center+1.29f*Z,.338f,"3",ivory);
        }
    }

    void sonar(float t){
        daybreak(.273f,rgb(0x0d1e40),rgb(0xcb7181),rgb(0x2d365b),.72f,true);
        view(-.155f+.24f*step(0,12,t),.128f,7.32f);
        ocean(t,1.54f,.273f,.72f,true,.43f);
        V sea=Z*(1.54f+.43f*wave(0,0,t));
        hull(sea,X,Y,Z,.97f,coral);
        block(sea-.24f*X+.51f*Z,1.16f,.65f,.497f,ivory);
        block(sea-.24f*X+.781f*Z,1.32f,.78f,.071f,polished(enamel));
        for(int i=0;i<4;i++)block(sea+X*(i*.262f-.63f)-.333f*Y+.56f*Z,.214f,.049f,.254f,polished(navy));
        ring(sea+.45f*X-.47f*Y+.22f*Z,Y,.124f,.032f,glow(ice),28);
        rod(sea-.239f*X+.78f*Z,sea-.239f*X+1.32f*Z,.031f,steel);
        V radar=sea-.239f*X+1.34f*Z;
        rod(radar-.28f*polar(t*1.73f),radar+.28f*polar(t*1.73f),.054f,polished(ice));
        lamp(sea+.281f*X+.86f*Z,.057f,gold);
        // A cutaway water column and sloping seabed. The reflecting point
        // directly below the transducer is fixed at z = -2.24.
        auto ridge=[](float x){return -2.24f+.94f*step(1,5.8f,abs(x))+.24f*sq(sin(x*2.62f));};
        patch(241,13,[&](float u,float v){
            float x=lerp(-8,8,u),z=lerp(-4.f,ridge(x),v);
            return tint({x,.52f,z},lerp(rgb(0x071836),rgb(0x216470),v*v)*(.59f+fbm(x*4,v*11,3)*.65f));
        });
        for(int j=0;j<65;j++){
            float x=lerp(-6,6,hash(j,4));
            if(abs(x)<1.79f)continue;
            V p=X*x+Z*ridge(x);
            float r=.048f+.24f*hash(j,6);
            ball(p,r,Mat(lerp(navy,rgb(0x1d736e),hash(j,7)),.12f),10);
            wire([&](float s){return p+s*s*X*.14f*sin(1.74f*t+6*s+j)+Z*(s*r*3.84f);},
                .024f,Mat(mint*.51f,.1f,.21f),14,5,Y);
        }
        for(int j=0;j<38;j++){
            float x=11.8f*(hash(j,18)-.5f)+.071f*sin(t+j);
            float v=std::fmod(t*.079f+hash(j,41),1.f);
            V p=x*X-.22f*Y+Z*lerp(ridge(x),1.48f,v);
            if(abs(x)<1.2f)continue;
            ring(p,Y,.021f+.038f*hash(j,39),.0054f,glow(ice*.65f),12,5);
        }
        V start=1.37f*Z,end=-2.24f*Z;
        float q=ramp(1.85f,11.86f,t)*2,travel=1-abs(q-1);
        V p=lerp(start,end,travel);
        V tone=q<1?aqua:gold;
        dots(start,lerp(start,end,min(1.f,q)),19,.021f,glow(aqua));
        if(q>1)rod(end,p,.029f,glow(gold));
        lamp(p,.11f,tone);
        for(int i=0;i<3;i++){
            float r=.099f+.32f*i+.42f*(q<1?q:q-1);
            ring(p,Z,r,.018f,glow(tone*(.95f-.18f*i)),46,6);
        }
        if(t>11.83f){
            V d=X*1.02f;
            rod(start+d,end+d,.019f,glow(ice));
            for(V v:{start,end})rod(v+d-.13f*X,v+d+.13f*X,.029f,glow(ice));
            number(2.29f*X-.61f*Z,.368f,"1500",ivory);
        }
    }
};
}
