// Mechanical exhibits. Distances are measured in scene units unless stated.
#pragma once
#include "observatory.hpp"
namespace stage {
struct Workshop:Observatory{
    using Observatory::Observatory;
    // External spur gears with a common module and pressure angle. A tooth
    // flank in polar coordinates is the involute of the gear's base circle.
    void gear(V p,int teeth,float a,V paint,V color){
        constexpr float module=.178f,phi=20*PI/180,halfWidth=.185f;
        float pitch=teeth*module*.5f,base=pitch*cos(phi);
        float add=pitch+module,root=pitch-1.25f*module,bore=.61f*root;
        float period=TAU/teeth,half=PI/(2*teeth)+std::tan(phi)-phi;
        auto offset=[&](float r){
            float beta=std::acos(min(1.f,base/r));
            return half-std::tan(beta)+beta;
        };
        vector<V> outline;
        for(int i=0;i<teeth;i++){
            float angle=a+i*period;
            auto sample=[&](float r,float dir){outline.push_back(polar(angle+dir)*r);};
            sample(root,-period*.5f);
            sample(root,-half-.022f);
            sample(root+.018f,-half);
            for(int j=0;j<=6;j++){
                float r=lerp(max(base,root+.024f),add,j/6.f);
                sample(r,-offset(r));
            }
            sample(add,0);
            for(int j=6;j>=0;j--){
                float r=lerp(max(base,root+.024f),add,j/6.f);
                sample(r,offset(r));
            }
            sample(root+.018f,half);
            sample(root,half+.022f);
        }
        // Connect the hollow rim, cut surfaces and front chamfer.
        V z=halfWidth*Z;
        for(int i=0;i<int(outline.size());i++){
            V u=outline[i],v=outline[(i+1)%outline.size()];
            V m=u.unit()*bore,n=v.unit()*bore;
            V bevelU=u-.026f*u.unit(),bevelV=v-.026f*v.unit();
            quad(p+u-z,p+v-z,p+v+z-.035f*Z,p+u+z-.035f*Z,polished(steel));
            quad(p+u+z-.035f*Z,p+v+z-.035f*Z,p+bevelV+z,p+bevelU+z,polished(ice));
            quad(p+bevelU+z,p+bevelV+z,p+n+z,p+m+z,Mat(paint,.35f));
            quad(p+m-z,p+n-z,p+n+z,p+m+z,polished(steel));
        }
        ring(p+z,Z,bore+.042f,.022f,polished(ice));
        ring(p+z,Z,root-.089f,.016f,glow(color));
        int arms=teeth==12?5:8;
        for(int i=0;i<arms;i++){
            V d=polar(a+i*TAU/arms),q=Z.cross(d);
            box(p+d*bore*.52f,d*.54f*bore,q*.107f,Z*.132f,polished(paint));
            box(p+d*bore*.52f+Z*.136f,d*.43f*bore,q*.039f,Z*.006f,polished(steel));
            V bolt=p+d*(bore+.124f)+z;
            disc(bolt,Z,.052f,.032f,carbon,18);
            disc(bolt+.022f*Z,Z,.036f,.022f,polished(steel),6);
        }
        bevel(p,Z,.417f,.52f,.052f,polished(navy));
        ring(p+.26f*Z,Z,.355f,.032f,polished(steel));
        disc(p+.265f*Z,Z,.317f,.035f,carbon);
        number(p+.29f*Z,.267f,std::to_string(teeth),color,Y,X);
        // One luminous index starts at the top of each gear.
        float index=a+(teeth==24?-PI/teeth:0)+PI*.5f;
        V d=polar(index),dot=p+d*(root-.16f)+z;
        disc(dot,Z,.116f,.028f,carbon,24);
        lamp(dot+.024f*Z,.086f,ivory,.61f);
        rod(p+d*bore+z+Z*.02f,dot+Z*.02f,.029f,glow(ice));
    }
    void gears(float t){
        float u=ramp(2,14,t),progress=u-std::sin(TAU*u)/TAU*.43f;
        view(.21f*(1-step(0,7.5f,t)),1.01f+.46f*step(0,13,t),5.93f);
        V p=-2.136f*X,q=1.068f*X;
        for(int j=0;j<2;j++){
            V c=j?q:p,a=c-.47f*Z;
            V tone=j?gold:aqua;
            float r=j?2.42f:1.35f;
            bevel(a,Z,r,.27f,.08f,polished(enamel),96);
            disc(a+.142f*Z,Z,r-.09f,.013f,ink,96);
            ring(a+.133f*Z,Z,r-.08f,.023f,glow(tone),96);
            for(int i=0;i<(j?48:24);i++){
                float f=i*TAU/(j?48:24);
                V d=polar(f);
                rod(a+d*(r-.21f)+.18f*Z,a+d*(r-.11f)+.18f*Z,.017f,i%6?Mat(steel):glow(ice),8);
            }
            V marker=c+Y*(r+.11f)+.12f*Z;
            tube(marker+.15f*Y,marker-.055f*Y,.093f,0,glow(ice),16);
        }
        gear(p,12,progress*TAU*2,rgb(0x32abcd),aqua);
        gear(q,24,PI/24-progress*TAU,rgb(0xe79b48),gold);
    }

    // A rover wheel advances one circumference with angle theta. Its center
    // is at x = -pi + theta and its rolling radius is exactly one meter.
    void wheel(float t){
        float u=step(2,14,t),angle=TAU*u;
        float x=angle-PI;
        V c=X*x+Z;
        view(-.28f+.52f*step(0,16,t),.20f+.097f*sin(.39f*t),5.84f,Z*.81f);
        // Bridge deck with one physical measuring mark per meter.
        block(-.29f*Z,9.5f,1.51f,.56f,polished(navy));
        for(float side:{-1.f,1.f}){
            V p=.726f*side*Y-.22f*Z;
            rod(p-4.76f*X,p+4.76f*X,.094f,polished(steel),14);
            rod(p-4.73f*X+.101f*side*Y,p+4.73f*X+.101f*side*Y,.018f,glow(aqua),8);
        }
        for(int j=-9;j<=9;j++){
            block(.5f*j*X-.064f*Z,.477f,1.32f,.128f,polished(enamel));
            for(float sign:{-1.f,1.f})
                disc(.5f*j*X+.533f*sign*Y,Z,.039f,.036f,steel,8);
        }
        for(float k:{-1.f,1.f}){
            V a=k*PI*X;
            rod(a-.72f*Y,a+.72f*Y,.022f,glow(gold));
            lamp(a-.86f*Y-.22f*Z,.071f,gold,.49f);
        }
        for(int j=1;j<=6;j++){
            V a=(j-PI)*X-.742f*Y;
            rod(a,a+.36f*Y,.018f,glow(ice));
        }
        rod(-PI*X-.75f*Y,X*x-.75f*Y,.048f,glow(gold));
        // Contact patch and wheel tread. The rigid hub and tread use the
        // same angular transform as the marker.
        box(x*X+.01f*Z,.46f*X,.35f*Y,.01f*Z,ink);
        auto along=[&](float b){return -cos(b)*Z-sin(b)*X;};
        ring(c,Y,.85f,.128f,polished(carbon),114,14);
        disc(c,Y,.86f,.504f,carbon,86);
        for(int i=0;i<36;i++){
            float b=angle+i*TAU/36;
            V d=along(b),q=Y.cross(d);
            box(c+.94f*d,.057f*d,q*.079f,.294f*Y,Mat(rgb(0x314058),.48f));
            for(float k:{1.f,-1.f}){
                box(c+.944f*d+k*.311f*Y,d*.053f,q*.067f,.024f*Y,polished(enamel));
            }
        }
        for(float sign:{-1.f,1.f}){
            V p=c+.294f*sign*Y;
            ring(p,Y,.771f,.086f,polished(steel),88,16);
            ring(p,Y,.688f,.031f,glow(aqua),92,8);
            for(int i=0;i<9;i++){
                float b=angle+i*TAU/9;
                V d=along(b),q=Y.cross(d);
                box(p+.419f*d,d*.319f,q*.075f,.056f*Y,polished(copper));
                V bolt=p+.592f*d+sign*.067f*Y;
                disc(bolt,Y,.046f,.044f,polished(ice),6);
            }
            bevel(p,Y,.33f,.264f,.038f,polished(enamel),48);
            ring(p+.138f*sign*Y,Y,.21f,.027f,polished(gold));
            disc(p+.139f*sign*Y,Y,.114f,.059f,polished(steel),8);
        }
        V marker=c+along(angle)-.46f*Y;
        rod(c-.46f*Y,marker,.031f,glow(gold));
        lamp(marker,.099f,gold);
        dots(c-.475f*Y,c-.475f*Y-Z,8,.015f,glow(ice));
        // A cycloid is the locus of the marked point, distinct from the
        // horizontal line showing how far the wheel has rolled.
        if(u>.001f)wire([&](float a){
            float b=angle*a;return (b-PI)*X+Z+along(b)-.45f*Y;
        },.012f,glow(gold*.72f),120,6,Y);
        V endpoint=X*x-.75f*Y;
        lamp(endpoint,.06f,ivory,.56f);
    }

    void freefall(float t){
        view(-.27f+.27f*step(0,3,t)+.031f*step(12,16,t),.124f-.115f*step(0,3,t)+.16f*step(12,16,t),
             7.38f-.29f*step(2,10,t),2.56f*Z);
        constexpr float r=.256f;
        auto pos=[&](int i,float u){return X*(i?-2.37f+6*u:-3.63f)+Z*(r+4.9f*(1-u*u));};
        float u=ramp(2.4f,12,t);
        // A quiet tower and timing marks behind the paths.
        for(int i=0;i<2;i++){
            V c=pos(i,0)+Y*.67f;
            rod(c-.28f*Z,c-5.21f*Z,.098f,polished(steel),18);
            for(int j=0;j<6;j++)disc(c-j*Z,Z,.146f,.055f,j?Mat(copper):glow(ice),20);
            ring(c,Y,.399f,.078f,polished(enamel),48);
            ring(c,Y,.304f,.018f,glow(i?aqua:gold),48);
        }
        block(-.4f*Z,9.45f,1.54f,.48f,polished(navy));
        block(-.28f*Z-.78f*Y,9.17f,.034f,.031f,glow(ice*.87f));
        for(int i=-4;i<=4;i++){
            block(i*X-.112f*Z,.96f,1.37f,.119f,polished(enamel));
            for(float sign:{-1.f,1.f})disc(i*X+sign*.539f*Y-.044f*Z,Z,.058f,.025f,steel,8);
        }
        for(int i=0;i<2;i++){
            V col=i?aqua:gold,p=pos(i,u);
            pad(pos(i,1)-r*Z,.57f,col);
            if(u>.002f)wire([&](float q){return pos(i,q*u);},.016f,glow(col*.78f),80,6,Y);
            for(int j=0;j<5;j++)if(u>=j*.2f)
                ring(pos(i,j*.2f),Y,i?.128f:.066f,.026f,glow(col),32);
            ball(p,r,Mat(col,.69f,.24f),40);
            ring(p,cam.eye,r+.01f,.016f,glow(col),52);
            flare(p,col*.38f,.55f);
            if(t>12){
                float g=step(12,13.9f,t);
                ring(pos(i,1)-Z*(r-.018f),Z,.41f+g*.68f,.032f*(1-g),glow(col),68);
            }
        }
        dots(pos(0,u),pos(1,u),24,.023f,glow(ice));
    }

    void harmonics(float t){
        view(.26f*cos(t*.24f),.155f+.079f*sin(.425f*t),6.73f);
        constexpr float L=4.09f;
        for(float sign:{-1.f,1.f}){
            V p=sign*X*(L+.27f);
            bevel(p,Z,.18f,5.56f,.079f,polished(steel),24);
            for(float f:{-1.f,1.f}){
                V q=p+Z*(f*2.7f);
                bevel(q,Z,.29f,.29f,.05f,polished(copper),28);
                disc(q,Z,.297f,.057f,glow(ice),28);
            }
        }
        V colors[]={aqua,gold,pink};
        for(int n=1;n<=3;n++){
            V z=Z*(1.9f*(2-n)),v=colors[n-1];
            float a=t-4*(n-1),phase=n*TAU*max(a,0.f)/4.f;
            for(float sign:{-1.f,1.f}){
                V p=z+sign*X*L;
                bevel(p+.255f*sign*X,X,.261f,.689f,.045f,polished(enamel),32);
                ring(p+.029f*sign*X,X,.261f,.029f,glow(a>=0?v:steel),32);
                for(int j=0;j<4;j++)
                    disc(p+(.22f+.079f*j)*sign*X,X,.289f,.037f,polished(copper),24);
            }
            auto pos=[&](float u){
                return z+X*lerp(-L,L,u)+Z*(.72f*sin(PI*n*u)*sin(phase));
            };
            dots(z-L*X,z+L*X,41,.012f,glow(steel*.84f));
            wire(pos,.053f,a>=0?glow(v,1.14f):Mat(steel),124,10,Y);
            for(int i=0;i<=n;i++){
                float s=float(i)/n;
                V p=z+X*lerp(-L,L,s);
                if(a>=0){
                    ball(p,.123f,polished(ice),18);
                    ring(p,cam.eye,.156f,.023f,glow(v),30);
                    if(i<n)lamp(pos(s+.5f/n),.08f,v,.58f);
                }
            }
        }
    }
};
}
