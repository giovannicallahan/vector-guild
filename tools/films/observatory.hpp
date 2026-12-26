// Optical instruments, molecule-counting model, qubit gates and particle orbits.
#pragma once
#include "space.hpp"
namespace stage {
struct Observatory:Cosmos{
    using Cosmos::Cosmos;
    void telescope(float t){
        float comparison=step(11.45f,12.85f,t);
        float turn=.26f-.35f*step(0,10.7f,t);
        view(turn*(1-comparison),.14f*(1-comparison),lerp(6.24f,5.67f,comparison),
             lerp(Z*.33f,X*15,comparison));
        if(t<12.85f){
            // Incoming light travels along +x. The paraboloid's focus F is
            // reflected across x+z=s to a focus above the side of the tube.
            constexpr float m=3.46f,f=7.8f,R=1.55f,s=-2.07f;
            V focus=X*(m-f),eye=X*s+Z*(s-focus.x),normal=(X+Z).unit();
            auto primary=[&](float y,float z){return V{m-(sq(y)+sq(z))/(4*f),y,z};};
            auto edge=[&](float a){return Y*cos(a)+Z*sin(a);};
            // A back half-shell and front truss leave a cutaway for the ray paths.
            for(int i=0;i<5;i++){
                float a=PI*(i-2)/4;
                V p=1.72f*edge(a);
                rod(X*-3.62f+p,X*3.84f+p,.054f,polished(steel));
                if(i%2==0)rod(X*-3.62f+p,X*3.84f+p,.079f,polished(enamel));
            }
            for(int i=0;i<5;i++){
                float x=-3.35f+i*1.36f;
                for(float a:{-1.f,1.f})
                    rod(X*x+1.66f*edge(a*.28f),X*(x+1.36f)+1.66f*edge(a*1.44f),.031f,steel);
            }
            for(float x:{-3.6f,-.4f,2.94f,3.64f}){
                arc(X*x,Y*1.7f,Z*1.7f,-PI*.51f,PI*.51f,.12f,polished(copper));
                for(float sign:{1.f,-1.f}){
                    V pos=x*X+Z*(1.7f*sign);
                    disc(pos,X,.166f,.24f,polished(steel),20);
                    disc(pos,X,.172f,.041f,glow(aqua),20);
                }
            }
            // Curved primary, central flat and the eyepiece above the tube.
            bevel(X*3.73f,X,1.81f,.45f,.1f,polished(navy),96);
            disc(X*3.53f,X,1.64f,.17f,polished(copper),96);
            disc(X*3.46f,X,1.56f,.09f,polished(steel),92);
            patch(100,15,[&](float a,float b){
                V u=R*b*edge(TAU*a);
                return point(primary(u.y,u.z),(-X-u/(2*f)).unit(),polished(ice));
            });
            wire([&](float u){return primary(0,lerp(-R,R,u))-.04f*X-.25f*Y;},.044f,glow(aqua),72,8,Y);
            disc(X*s,normal,.91f,.103f,polished(steel),64);
            disc(X*s+.06f*normal,normal,.89f,.023f,polished(ice),64);
            rod(X*s+.068f*normal-.86f*(X-Z).unit()-.07f*Y,
                X*s+.068f*normal+.86f*(X-Z).unit()-.07f*Y,.04f,glow(aqua));
            rod(X*s-.07f*normal,X*s+1.63f*Y,.045f,steel);
            for(int j=0;j<4;j++){
                V p=eye-Z*(.52f-j*.15f);
                arc(p,.38f*X,.38f*Y,0,PI,.081f,j%2?polished(gold):polished(enamel));
            }
            // Rays of increasing total path length reach a common final focus.
            float phase=step(0,4.1f,t)+step(4.05f,8,t)+step(8.02f,10.45f,t);
            for(float z:{-1.48f,-1.08f,-.78f,.78f,1.08f,1.48f}){
                V a=X*(-4.76f)+Z*z,b=primary(0,z);
                V d=b-focus;
                V q=focus+d*((s-focus.x)/(d.x+d.z));
                V rays[]={a,b,q,eye};
                for(int j=0;j<3;j++){
                    float amount=sat(phase-j);
                    if(amount<=0)continue;
                    V start=rays[j],end=lerp(start,rays[j+1],amount);
                    V color=j==0?gold:j==1?mint:ice;
                    rod(start,end,j?.022f:.018f,glow(color),8);
                    if(amount<1)lamp(end,.041f,color,.67f);
                    if(amount>.56f&&abs(z)>1.38f){
                        V u=(rays[j+1]-start).unit(),pt=lerp(start,rays[j+1],.46f);
                        tube(pt,pt+u*.18f,.068f,0,glow(color));
                    }
                }
            }
            if(phase>2.92f)lamp(eye,.071f,ivory);
        }
        if(t>11.45f){
            // Looking into equal-efficiency circular mirrors, with the central
            // obstruction and obscuration by support struts omitted.
            for(int j=0;j<2;j++){
                V p=X*(j?16.88f:12.55f);
                float r=1.06f*(1+j*step(12.76f,14.65f,t));
                bevel(p,Y,r+.14f,.31f,.064f,polished(copper),96);
                disc(p-.18f*Y,Y,r,.094f,polished(enamel),96);
                ring(p-.23f*Y,Y,r,.042f,glow(j?mint:aqua),128);
                for(float i=-r+.14f;i<=r-.14f;i+=.21f){
                    float a=sqrt(max(0.f,r*r-i*i));
                    rod(p+i*Z-a*X-.236f*Y,p+i*Z+a*X-.236f*Y,.008f,glow(steel*.72f),6);
                }
                rod(p-r*X-.25f*Y,p+r*X-.25f*Y,.025f,glow(gold));
                if(t>14.45f)number(p+.36f*Z-.26f*Y,.39f,j?"2":"1",ivory);
            }
        }
    }

    void splitter(float t){
        view(.36f*sin(.36f*t),.14f+.07f*sin(.4f*t),6.28f,-.15f*Z);
        // This is a conservation-of-atoms diagram, not a proposed reaction mechanism.
        const float split=step(3.75f,5.75f,t),rearrange=step(5.4f,9.8f,t),join=step(9.6f,11.3f,t);
        const float half=52.25f*PI/180.f;
        V oxy[2],hyd[2][2];
        for(int i=0;i<2;i++){
            float sign=i?1.f:-1.f;
            V source=X*(2.14f*sign)+Z*(.15f*sin(t*1.32f+sign));
            V dest=X*(.67f*sign)+Z*(.28f+.13f*sin(.82f*t));
            oxy[i]=lerp(source,dest,rearrange);
            for(int j=0;j<2;j++){
                float side=j?1.f:-1.f;
                V outward=(X*(cos(half)*sign)+Z*(sin(half)*side));
                outward=rotate(outward,Y,.14f*sin(1.34f*t+sign));
                outward=rotate(outward,Z,.44f*sin(.88f*t+sign*.46f)*(1-split));
                // Rotate both O–H bonds in each molecule together.
                V start=source+(1.32f+.38f*split)*outward;
                V final=X*(2.94f*sign)+Z*(.12f*sin(1.51f*t+sign))
                       +side*.509f*rotate(Z,Y,sign*.54f+sin(1.01f*t)*.45f);
                hyd[i][j]=lerp(start,final,rearrange);
                if(split<1)rod(oxy[i],hyd[i][j],.114f*(1-split),polished(steel),18);
            }
            if(join>0)rod(hyd[i][0],hyd[i][1],.103f*join,polished(steel),18);
        }
        if(join>0)for(float offset:{-.128f,.128f})
            rod(oxy[0]+offset*Z,oxy[1]+offset*Z,.07f*join,polished(ice),18);
        for(int i=0;i<2;i++){
            ball(oxy[i],.594f,Mat(rgb(0xf84845),.73f),68);
            flare(oxy[i],coral*.21f,1.04f);
            for(int j=0;j<2;j++)ball(hyd[i][j],.41f,Mat(rgb(0xcce3f5),.88f),52);
        }
        // Counting trays group the result into three molecular units.
        for(int j=-1;j<=1;j++){
            if(j==0&&rearrange==0)continue;
            V c=X*(j*lerp(2.52f,2.94f,rearrange))-1.92f*Z;
            float radius=(j==0?rearrange:lerp(1.53f,1.08f,rearrange));
            if(radius>.14f)dais(c,radius,j==0?coral:aqua);
            if(split>.01f&&join<1&&j!=0){
                float wave=ramp(3.9f,7.9f,t);
                V p=c+Z*(wave*3.98f);
                ring(p,Z,radius*.98f,.023f*sq(sin(wave*PI)),glow(aqua));
            }
        }
    }

    void flip(float t){
        view(-.49f+.61f*step(0,16,t),.3f+.13f*sin(.31f*t),6.35f);
        // Bloch vector initially has z=1/2, so P(1)=(1-z)/2=1/4.
        // A Pauli-X gate is a rotation by pi about x, up to global phase.
        float first=step(3.5f,7.35f,t),second=step(11.04f,14.88f,t);
        float theta=PI*(first+second),r=1.97f;
        V c=-1.48f*cam.right+.21f*cam.up;
        dais(c-2.28f*Z,1.49f,lilac);
        for(int i=0;i<8;i++)
            ring(c,polar(i*PI/8),r,.008f,glow(rgb(0x556e9f)),110,6);
        for(int i=-3;i<=3;i++){
            float a=PI*i/8;
            ring(c+Z*(r*sin(a)),Z,r*cos(a),i?.009f:.018f,glow(i?rgb(0x5972ab):ice*.69f),108,6);
        }
        ring(c,cam.eye,r,.017f,glow(lilac*.82f),132,6);
        V start={sqrt(.75f),0,.5f};
        // Put the moving vector on the more visible (left) half of the model.
        start.x=-start.x;
        V n=rotate(start,X,theta),tip=c+r*n;
        V center=c+X*(r*start.x);
        ring(center,X,.5f*r,.017f,glow(gold*.61f),84,6);
        rod(c-X*(r+.34f),c+X*(r+.34f),.027f,glow(gold));
        rod(c-r*Z,c+r*Z,.018f,glow(ice*.78f));
        for(float sign:{-1.f,1.f})lamp(c+sign*r*Z,.069f,sign<0?pink:aqua);
        arrow(c,tip,.083f,glow(mint));
        ball(c,.144f,polished(ice));
        lamp(tip,.09f,mint);
        // Probabilities shown by two constant-height scales with equal totals.
        for(int i=0;i<2;i++){
            V p=cam.local(1.68f+1.57f*i,-1.25f);
            V color=i?pink:aqua;
            float chance=.5f*(1+(i?-1:1)*n.z);
            V top=p+3.f*cam.up;
            auto panel=[&](V pos,float length,Mat m){
                box(pos,cam.right*.464f,cam.eye*.17f,cam.up*(length*.5f),m);
            };
            panel(p+cam.up*1.51f-cam.eye*.35f,3.12f,polished(navy));
            panel(p+cam.up*(1.5f*chance),3*chance,Mat(color,.31f,.54f));
            for(int j=0;j<=4;j++){
                V a=p+j*.75f*cam.up-.48f*cam.right;
                rod(a,a-.1f*cam.right,.025f,glow(ice*.85f));
            }
            rod(p-.47f*cam.right+3.f*chance*cam.up+.20f*cam.eye,
                p+.47f*cam.right+3.f*chance*cam.up+.20f*cam.eye,.031f,glow(color));
            number(p-.51f*cam.up,.45f,i?"1":"0",color);
            number(top+.46f*cam.up,.34f,std::to_string(i?int(std::round(50*(1-n.z))):100-int(std::round(50*(1-n.z))))+"%",ice);
        }
    }

    void helix(float t){
        float phase=step(3,14,t);
        view(.88f-.53f*phase,.18f+.095f*sin(.44f*t),6.87f-.91f*phase);
        // B points along +x. With positive charge, the Lorentz force is
        // q(v cross B), rotating v clockwise when seen from +x.
        for(int i=0;i<8;i++){
            float a=TAU*(i+.5f)/8;
            V p=1.94f*(Y*cos(a)+Z*sin(a));
            rod(p-3.62f*X,p+3.62f*X,.011f,glow(rgb(0x4b6894)),6);
            for(int j=0;j<3;j++){
                V q=p+X*(-3.4f+j*2.33f+.64f);
                tube(q,q+.25f*X,.083f,0,glow(ice*.77f),10);
            }
        }
        for(float d:{-1.f,1.f}){
            V p=d*X*3.64f;
            ring(p,X,1.99f,.22f,polished(copper),96,16);
            ring(p,X,1.79f,.038f,glow(aqua),100);
            ring(p,X,2.17f,.054f,polished(steel),100);
            for(int i=0;i<24;i++){
                V u=Y*cos(i*TAU/24)+Z*sin(i*TAU/24);
                box(p+1.997f*u,X*.241f,u*.098f,X.cross(u)*.047f,polished(navy));
            }
        }
        auto track=[](float time,bool advancing){
            float theta=TAU*time/2.666666667f;
            return (-2.92f+(advancing?time*.73f:0.f))*X+1.23f*(Z*cos(theta)+Y*sin(theta));
        };
        if(t>.001f)
            wire([&](float u){return track(min(t,8.f/3)*u,false);},.028f,glow(t>=8?aqua*.67f:aqua),114,8,X);
        if(t>8)
            wire([&](float u){return track((t-8)*u,true);},.033f,glow(gold),282,8,X);
        float time=t>=8?t-8:t;
        V p=track(time,t>=8),center=p.x*X;
        dots(center,p,9,.016f,glow(ice*.82f));
        lamp(center,.052f,ice,.55f);
        lamp(p,.148f,t>=8?gold:aqua);
    }
};
}
