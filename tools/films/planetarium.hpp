#pragma once
#include "mathematics.hpp"
namespace stage {
struct Planetarium:Mathematics{
    using Mathematics::Mathematics;
    void star(V p,float radius,float t){
        patch(84,42,[&](float u,float v){
            float g=(v-.5f)*PI,a=TAU*u;
            V n=polar(a)*cos(g)+sin(g)*Z;
            float f=fbm(11*n.x+2*n.y+1.7f+.2f*t,12*n.z-4*n.y+1.53f,5);
            V c=lerp(rgb(0xff6a14),rgb(0xffe984),step(.23f,.72f,f));
            return tint(p+n*radius,c*(.9f+.31f*sat(n.dot(cam.eye))));
        });
        for(int i=0;i<66;i++){
            float a=TAU*i/66;
            V dir=cos(a)*cam.right+sin(a)*cam.up;
            float w=.27f+.45f*sq(sin(9*a+t*.64f))*sq(cos(11*a-.77f*t));
            flare(p+.92f*radius*dir,rgb(0xff8232)*.12f,w*radius);
        }
        flare(p,gold*.24f,radius*2.5f);
    }

    // The orbit is centred at the origin, with perihelion to the left.
    // Solve Kepler's equation for eccentric anomaly on every frame.
    void comet(float t){
        constexpr float a=4,e=.5f,c=a*e;
        const float b=a*sqrt(1-e*e);
        float m=TAU*(t-1.55f)/16,anomaly=m;
        for(int i=0;i<6;i++)anomaly-=(anomaly-e*sin(anomaly)-m)/(1-e*cos(anomaly));
        float el=.60f+.32f*step(0,13,t);
        view(.19f*(1-step(0,10,t)),el,7.51f);
        V sun=-c*X,p=-a*cos(anomaly)*X-b*sin(anomaly)*Y;
        V away=(p-sun).unit(),across=Z.cross(away);
        arc(O,X*a,Y*b,0,TAU,.033f,glow(ice*.82f),200,8);
        arc(O,X*a,Y*b,PI+anomaly-.32f,PI+anomaly,.043f,glow(aqua),32,8);
        star(sun,.463f,t);
        for(float side:{-1.f,1.f}){
            V endpoint=side*a*X;
            bool near=side<0;
            V color=near?gold:mint;
            float amount=near?step(.3f,1.68f,t):step(7.94f,9.7f,t);
            if(amount<=0)continue;
            V end=lerp(sun,endpoint,amount);
            rod(sun,end,.034f,glow(color));
            rod(end-.148f*Y,end+.148f*Y,.04f,glow(color));
            if(amount>.97f)number((endpoint+sun)*.5f+.58f*Y,.37f,near?"2":"6",color);
        }
        float half=step(11.75f,13.64f,t);
        if(half>0){
            V d=-.58f*Y;
            for(V marker:{O,X*a})rod(marker,marker+d*1.37f,.022f,glow(steel));
            rod(d,d+half*a*X,.032f,glow(ice));
            if(half>.91f)number(.5f*a*X+1.91f*d,.38f,"4",ice);
        }
        float scale=3.44f/(p-sun).len();
        // Ion tail is directed away from the Sun. Dust curls back along the orbit.
        for(int j=-7;j<=7;j++){
            float s=j/7.f;
            auto tail=[&](float u){return p+u*scale*(away*(1.29f-.39f*sq(s))+across*(s*.14f*u)+Z*(.135f*sin(4*s)*u));};
            for(int i=0;i<12;i++){
                float v=i/12.f;
                rod(tail(v),tail(v+1.f/12),.019f*(1-v),glow(lerp(ice,aqua,v)*(1-v*.88f)),6);
            }
            if(j%2==0){
                for(int i=0;i<14;i++){
                    float f=std::fmod(.5f*t+hash(i,j),1.f);
                    V q=p+scale*(away*(f*.85f)-across*(f*f*.36f)+Z*(f*.21f*s));
                    ball(q,.029f*(1-f),glow(ice*(1-.75f*f)),6);
                }
            }
        }
        patch(37,19,[&](float u,float v){
            float angle=TAU*u+.84f*t,latitude=PI*(v-.5f);
            V norm=polar(angle)*cos(latitude)+Z*sin(latitude);
            float bump=fbm(9*cos(TAU*u)+3*sin(TAU*u),9*v,4);
            float d=.15f*(.7f+.61f*bump);
            return point(p+norm*d,norm,Mat(lerp(steel,ice,bump),.64f));
        });
        flare(p,aqua*.56f,.58f);
        for(int i=0;i<9;i++)flare(p+scale*away*(i*.131f+.11f),aqua*(.23f-.022f*i),.236f);
    }

    void pulsar(float t){
        view(.09f,.27f,7.18f);
        V center=Z*.83f-X*.51f;
        float a=TAU*(t-2)/4;
        constexpr float tilt=.379f;
        V ray=polar(a)*cos(tilt)+Z*sin(tilt);
        V observer=center+4.18f*(X*cos(tilt)+Z*sin(tilt));
        auto strength=[](float q){return std::exp(-14.f*sq(sin(PI*(q-2)/4)));};
        // Magnetic meridians rotate with the star, about a different axis
        // from the beam. Only the upper beam crosses the detector.
        V u=Z.cross(ray).unit(),v=ray.cross(u);
        rod(center-1.59f*Z,center+1.59f*Z,.014f,glow(lilac*.74f));
        for(int j=0;j<12;j++){
            V d=cos(TAU*j/12)*u+sin(TAU*j/12)*v;
            wire([&](float f){
                float b=lerp(.63f,PI-.63f,f);
                return center+1.31f*sq(sin(b))*(d*sin(b)+ray*cos(b));
            },.012f,glow(j%2?indigo:lilac*.74f),60,6,d.cross(ray));
        }
        ball(center,.524f,Mat(rgb(0x3989ea),.81f,.35f),56);
        ring(center,ray,.531f,.024f,glow(ice),64);
        for(float sign:{1.f,-1.f}){
            V start=center+.5f*sign*ray;
            lamp(start,.138f,ice);
            for(int i=0;i<16;i++){
                float phi=TAU*i/16;
                V d=cos(phi)*u+sin(phi)*v;
                V end=center+4.11f*sign*ray+.243f*d;
                for(int j=0;j<19;j++){
                    float f=j/19.f;
                    rod(lerp(start,end,f),lerp(start,end,f+1/19.f),.026f,
                        glow(lerp(ice,rgb(0x4475f7),f)*(1-.41f*f)),6);
                }
            }
            rod(start,start+3.6f*sign*ray,.044f,glow(aqua));
        }
        satellite(observer+X*.12f,-X,Z,.49f,gold);
        float pulse=strength(t);
        ring(observer,cam.eye,.51f,.036f,glow(gold*(.6f+.59f*pulse)),48);
        flare(observer,ivory*(.87f*pulse),.87f);
        auto trace=[&](float q){return cam.local(lerp(-4.72f,4.72f,q/16),-2.91f+.853f*strength(q),6);};
        dots(cam.local(-4.72f,-2.91f,6),cam.local(4.72f,-2.91f,6),56,.013f,glow(steel));
        for(int j=0;j<=16;j++){
            V p=cam.local(lerp(-4.72f,4.72f,j/16.f),-2.91f,6);
            rod(p,p-(j%4?.086f:.183f)*cam.up,.019f,j%4?Mat(steel):glow(ice));
        }
        if(t>.01f)wire([&](float s){return trace(t*s);},.034f,glow(gold),288,8,cam.eye);
        lamp(trace(t),.074f,gold);
    }

    void seasons(float t){
        view(0,.14f,6.67f);
        const float tilt=23.44f*PI/180,lat=PI*.25f;
        V axis={sin(tilt),0,cos(tilt)},u={cos(tilt),0,-sin(tilt)};
        float orbital=PI*step(6,11.7f,t),spin=TAU*t/5.17f;
        V sun=polar(orbital),p=.354f*Z;
        const float radius=2.16f;
        star(p+4.33f*sun,.55f,t);
        if(abs(sun.x)>.65f)for(int j=-1;j<=1;j++){
            V start=p+sun*3.59f+j*.45f*Z;
            arrow(start,start-.89f*sun,.029f,glow(gold));
        }
        preparePlanet(true,322,160);
        float c=cos(spin),s=sin(spin);
        V x=c*u+s*Y,y=c*Y-s*u;
        patch(322,160,[&](float a,float b){
            auto texel=map[int(std::round(b*160))*323+int(std::round(a*322))];
            V n=texel.n.x*x+texel.n.y*y+texel.n.z*axis;
            float lit=sat(n.dot(sun)),rim=sq(sq(1-sat(n.dot(cam.eye))));
            V ocean=texel.base*(.091f+.9f*sqrt(lit))+indigo*.08f;
            V night=gold*texel.night*(.91f*step(.09f,0,lit));
            V edge=ice*(rim*.77f)+aqua*(.24f*sqrt(rim));
            return tint(p+radius*n,ocean+night+edge);
        });
        V base=p+radius*sin(lat)*axis;
        float r=radius*cos(lat);
        for(int j=0;j<160;j++){
            auto at=[&](int i){return base+(r+.024f)*(u*cos(TAU*i/160)+Y*sin(TAU*i/160));};
            float dot=(at(j)-p).dot(sun);
            rod(at(j),at(j+1),.035f,glow(dot>0?gold:copper),8);
        }
        V place=base+(r+.032f)*(u*cos(spin)+Y*sin(spin));
        lamp(place,.081f,gold);
        rod(p-axis*(radius+.38f),p+axis*(radius+.38f),.029f,glow(ice));
        ring(p,axis,radius+.019f,.016f,glow(ice*.8f),126);
        // Sunrise hour angle at latitude 45 degrees, neglecting atmosphere.
        float decl=std::asin(axis.dot(sun));
        float fraction=std::acos(-std::tan(lat)*std::tan(decl))/PI;
        for(int i=0;i<24;i++){
            V q=cam.local((i-11.5f)*.224f,-2.55f);
            float daylight=sat(24.f*fraction-i);
            box(q,cam.right*.099f,cam.eye*.08f,cam.up*.176f,glow(lerp(indigo*.58f,gold,daylight)));
            if((i+1)%6==0)rod(q+.26f*cam.up,q+.36f*cam.up,.019f,glow(ice));
        }
    }
};
}
