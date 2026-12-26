#pragma once
#include "field.hpp"
namespace stage {
struct Industry:Field{
    using Field::Field;
    void reach(float t){
        float unfold=step(2.1f,6.18f,t),fold=step(8.22f,11.9f,t),scan=step(12,16,t);
        float shoulder=.24f*(1-unfold)+.22f*scan;
        float elbow=-1.76f*(1-unfold)+PI*fold;
        V base=-2.49f*X;
        V a=base+Z*.47f,b=a+3*polar(shoulder),c=b+2*polar(shoulder+elbow);
        view(.2f-.31f*step(0,14,t),.78f+.51f*step(3,8,t),6.29f,Z*.36f);
        block(-.32f*Z,7.82f,4.72f,.49f,polished(enamel));
        block(-.068f*Z,7.53f,4.47f,.082f,Mat(carbon,.11f));
        for(int i=-2;i<=2;i++){
            rod(-3.74f*X+i*Y,3.74f*X+i*Y,.009f,glow(steel*.73f));
            rod(-3.82f*X+i*Y,-3.82f*X+(i+.2f)*Y,.014f,glow(ice));
        }
        for(int i=-3;i<=3;i++)
            rod((i+.5f)*X-2.19f*Y,(i+.5f)*X+2.19f*Y,.009f,glow(steel*.73f));
        // Parallel joint axes. Distances refer to the horizontal working plane.
        for(int i=0;i<=5;i++){
            V p=base+i*X-1.47f*Y;
            rod(p-.086f*Y,p+.086f*Y,.021f,glow(ice));
            number(p-.38f*Y,.257f,std::to_string(i),ice,Y,X);
        }
        V origin=base-1.47f*Y,stop=origin+(c-a).len()*X;
        rod(origin,stop,.034f,glow(aqua));
        if(abs(c.y)<.04f)dots(stop,c-c.z*Z,13,.016f,glow(aqua*.88f));
        lamp(stop,.067f,ice);
        for(float r:{1.f,5.f}){
            float span=r==1?PI*.733f:.441f;
            arc(base,X*r,Y*r,-span,span,.018f,glow(gold*.87f),84);
        }
        pad(a-.177f*Z,.62f,aqua);
        disc(base+.106f*Z,Z,.487f,.238f,polished(steel),64);
        auto link=[&](V p,V q,V color){
            V d=(q-p).unit(),right=Z.cross(d);
            float h=.5f*(q-p).len();
            box((p+q)*.5f,h*d,right*.203f,Z*.151f,polished(color));
            box((p+q)*.5f+Z*.157f,(h-.19f)*d,right*.126f,Z*.014f,polished(enamel));
            for(float side:{-1.f,1.f}){
                V edge=right*(side*.23f)+Z*.012f;
                rod(p+edge+.123f*d,q+edge-.123f*d,.056f,polished(steel),12);
                rod(p+edge+.22f*d+Z*.052f,q+edge-.22f*d+Z*.052f,.014f,glow(ice));
            }
            for(int i=0;i<4;i++){
                V pos=p+(.38f+i*.073f)*d+.18f*Z;
                box(pos,.019f*d,.085f*right,.01f*Z,glow(aqua));
            }
        };
        link(a,b,rgb(0xff8a31));
        link(b+.46f*Z,c+.46f*Z,rgb(0xdcebf5));
        for(V p:{a,b,c}){
            bool isRoot=(p-a).len()<.02f,tip=(p-c).len()<.02f;
            float h=isRoot?.51f:.92f,r=tip?.213f:.348f;
            V center=p+Z*(isRoot?0:.22f);
            bevel(center,Z,r,h,.052f,polished(navy),46);
            V cap=center+Z*(h*.5f);
            ring(cap,Z,.84f*r,.031f,glow(tip?mint:aqua),42);
            disc(cap,Z,r*.71f,.053f,polished(steel),28);
            disc(cap+.047f*Z,Z,r*.37f,.057f,polished(copper),6);
        }
        dots(c-.27f*Z,c-c.z*Z,5,.023f,glow(mint));
        lamp(c+.77f*Z,.084f,mint);
        if(t<7.67f){
            indicator((a+b)*.5f+.19f*Z,.227f,"3",ivory);
            indicator((b+c)*.5f+.65f*Z,.227f,"2",ivory);
        }
        if(t>11.94f){
            float d=step(12,14.82f,t);
            rod(origin+X+Z*.026f,origin+(1+4*d)*X+Z*.026f,.048f,glow(mint));
            lamp(origin+5*X,.069f,mint);
        }
    }
    void clipping(float t){
        view(.27f-.39f*step(0,16,t),.121f-.08f*step(2,13,t),6.61f,O,23);
        block(Y*.33f,10.01f,.91f,5.31f,polished(enamel));
        block(-1.08f*X-.159f*Y,7.34f,.19f,4.99f,polished(navy));
        block(-1.08f*X-.27f*Y,7.121f,.11f,4.67f,Mat(ink,.04f,.7f));
        constexpr float L=-4.16f,R=2.29f;
        auto pos=[](float f,float value){return V{lerp(L,R,f),-.41f,value*.25f};};
        for(int i=-8;i<=8;i++){
            bool bound=abs(i)==5;
            rod(pos(0,i),pos(1,i),bound?.019f:.008f,glow(bound?coral*.94f:navy),6);
            if(i==8||i==5||i==0)
                number(pos(0,i)-.287f*X,.256f,std::to_string(i),i==5?coral:ice*.83f,Z,X);
        }
        for(int i=0;i<=16;i++)rod(pos(i/16.f,-8.32f),pos(i/16.f,8.32f),.01f,glow(navy));
        float gain=step(3.98f,7.45f,t),limit=lerp(8.26f,5,step(8,9.24f,t));
        float peak=4.f+4.f*gain;
        // A continuously scrolling input and its saturating output. The
        // reference peaks remain visible as dashes after clipping begins.
        auto input=[&](float f){return peak*sin(TAU*(2.54f*f-.149f*t));};
        for(int i=0;i<216;i++){
            float a=i/216.f,b=(i+1)/216.f,v=input(a),w=input(b);
            V p=pos(a,std::clamp(v,-limit,limit))-.124f*Y;
            V q=pos(b,std::clamp(w,-limit,limit))-.124f*Y;
            bool clipped=abs(v)>=limit;
            rod(p,q,.047f,glow(clipped?coral:mint),9);
            if(clipped&&i%4<2)rod(pos(a,v)-.089f*Y,pos(b,w)-.089f*Y,.021f,glow(gold),7);
        }
        // Input knob and an eight-segment peak meter.
        V center=3.689f*X-.223f*Y+.106f*Z;
        bevel(center,Y,.841f,.327f,.074f,polished(steel),68);
        disc(center-.18f*Y,Y,.731f,.089f,polished(carbon),64);
        for(int i=0;i<=20;i++){
            float a=lerp(1.21f*PI,-.21f*PI,i/20.f);
            V d=X*cos(a)+Z*sin(a);
            rod(center+.914f*d,center+1.029f*d,.018f,glow(i>=13?coral:ice));
        }
        float ang=lerp(PI*.87f,.018f*PI,gain);
        V d=X*cos(ang)+Z*sin(ang);
        rod(center-.237f*Y+.27f*d,center-.237f*Y+.67f*d,.044f,glow(ivory));
        for(int i=0;i<8;i++){
            V st=center+X*((i-3.5f)*.226f)-Z*1.788f;
            block(st,.172f,.09f,.271f,glow(peak>i+.36f?(i<5?mint:coral):steel*.37f));
        }
        number(center+1.68f*Z,.47f,std::to_string(int(std::round(peak))),peak<=5?mint:coral,Z,X);
        for(float sign:{1.f,-1.f})for(float z:{1.f,-1.f}){
            V p=4.88f*sign*X+z*2.46f*Z-.15f*Y;
            disc(p,Y,.072f,.09f,polished(steel),8);
        }
    }

    void printer(float t){
        view(.43f-.7f*step(0,16,t),.39f+.13f*sin(.27f*t),6.62f,1.74f*Z);
        constexpr float r=1.24f,layer=.25f;
        // Eight equal, closed paths with a short Z travel between them.
        float count=std::clamp((t-.41f)/1.791f,0.f,8.f);
        int active=int(count);
        float fraction=sat((count-active)/.922f);
        float lift=step(.922f,1.f,count-active);
        float angle=TAU*fraction;
        V tip=polar(angle)*r+Z*((active+1+lift)*layer+.027f+.59f*step(14.79f,15.9f,t));
        block(-.24f*Z,5.84f,4.49f,.411f,polished(navy));
        block(-.15f*Z-2.26f*Y,5.39f,.032f,.049f,glow(aqua));
        for(int i=-5;i<=5;i++){
            rod(X*(.436f*i)-1.992f*Y,X*(.436f*i)+1.992f*Y,.009f,glow(steel*.75f));
            rod(Y*(.398f*i)-2.41f*X,Y*(.398f*i)+2.41f*X,.009f,glow(steel*.75f));
        }
        for(float side:{-1.f,1.f}){
            for(float d:{-1.f,1.f}){
                V p=2.63f*X*side+1.874f*d*Y;
                rod(p,p+3.751f*Z,.097f,polished(steel),16);
                disc(p+.23f*Z,Z,.136f,.411f,polished(enamel),12);
                disc(p+3.62f*Z,Z,.149f,.39f,polished(copper),12);
            }
            block(X*(side*2.63f)+3.67f*Z,.254f,3.99f,.203f,polished(enamel));
            block(X*(side*2.63f)+tip.y*Y+3.73f*Z,.448f,.411f,.31f,polished(steel));
            rod(X*-2.68f+(tip.y+.147f*side)*Y+3.68f*Z,
                X*2.68f+(tip.y+.147f*side)*Y+3.68f*Z,.058f,polished(ice),16);
        }
        V carriage=V{tip.x,tip.y,3.68f};
        rod(tip+.46f*Z,carriage,.104f,polished(steel),16);
        block(carriage,.613f,.637f,.29f,polished(enamel));
        tube(tip,tip+.22f*Z,.041f,.181f,polished(copper),24);
        bevel(tip+.413f*Z,Z,.243f,.419f,.052f,polished(enamel),28);
        for(int i=0;i<5;i++)
            disc(tip+Z*(.29f+.06f*i),Z,.284f,.026f,i==1?glow(gold):polished(steel),28);
        for(int j=0;j<8;j++){
            if(j>active)break;
            float f=(j==active)?fraction:1.f;
            V mid=(j+.5f)*layer*Z;
            V base=j%2?rgb(0x29aaa2):rgb(0x48cff1);
            arc(mid,X*r,Y*r,0,TAU*f,.125f,Mat(base,.52f,.28f),92,16);
        }
        if(active<8)lamp(tip,.055f,gold,.82f);
        V ruler=X*1.95f;
        rod(ruler,ruler+2*Z,.028f,glow(ice));
        for(int i=0;i<=8;i++){
            V p=ruler+Z*(i*layer);
            rod(p,p+X*(i%4?.116f:.223f),.022f,glow(i<=active?gold:steel));
        }
        indicator(-1.916f*X+1.09f*Z,.48f,std::to_string(active),ice);
    }
    void rover(float t){
        float drive=step(3.1f,7.41f,t),turn=step(8.13f,10.94f,t),second=step(11.32f,15.54f,t);
        float theta=-.5f*PI*turn;
        V start={-1.5f,-1,.037f},bend=start+Y*2,end=bend+3*X;
        V pos=start+Y*(2*drive)+X*(3*second);
        float reveal=step(.43f,8.1f,t);
        view(-.21f*(1-reveal),lerp(.38f,1.2f,reveal),lerp(3.49f,5.89f,reveal),
             lerp(start*.61f+.41f*Z,O,reveal),lerp(7.f,16.f,reveal));
        if(reveal<.8f){
            V sky=cam.local(4.32f,2.32f+reveal*8.4f,-7.32f);
            planet(sky,1.264f,.16f*t,false,172,86);
        }
        block(-.18f*Z,6.27f,5.27f,.24f,polished(enamel));
        for(int i=0;i<6;i++)for(int j=0;j<5;j++){
            V p={(i-2.5f),j-2.f,-.029f};
            block(p,.953f,.952f,.057f,(i+j)%2?Mat(navy):Mat(carbon));
            if(i==0)block(p-.535f*X,.037f,.57f,.066f,glow(aqua));
            if(i==5)block(p+.53f*X,.037f,.57f,.066f,glow(aqua));
        }
        // Route shown behind the rover. A heading change rotates the body
        // and the wheels independently, with no center translation.
        rod(start,start+2*drive*Y,.029f,glow(aqua));
        rod(bend,bend+3*second*X,.029f,glow(gold));
        for(int j=0;j<2;j++)if(2*drive>j)ring(start+j*Y,Z,.118f,.022f,glow(aqua),22);
        for(int j=0;j<3;j++)if(3*second>j)ring(bend+j*X,Z,.118f,.022f,glow(gold),22);
        ring(end,Z,.442f,.031f,glow(mint),44);
        V u=polar(theta),v=Z.cross(u);
        auto at=[&](float x,float y,float z){return pos+u*x+v*y+Z*z;};
        box(at(0,0,-.023f),.392f*u,.408f*v,.004f*Z,Mat(ink,.04f,.84f));
        box(at(0,0,.166f),.287f*u,.356f*v,.117f*Z,polished(gold));
        box(at(0,-.118f,.302f),.25f*u,.171f*v,.036f*Z,polished(steel));
        for(int i=-1;i<=1;i++)for(int j=0;j<2;j++)
            box(at(i*.152f,-.189f+.149f*j,.349f),u*.066f,v*.069f,Z*.012f,polished(rgb(0x2249ac)));
        rod(at(0,.144f,.236f),at(0,.144f,.543f),.042f,steel);
        box(at(0,.156f,.517f),u*.253f,v*.081f,Z*.091f,polished(ice));
        for(float side:{-1.f,1.f}){
            V head=at(side*.147f,.249f,.517f);
            disc(head,v,.078f,.078f,polished(navy),20);
            lamp(head+.047f*v,.043f,aqua,.57f);
            lamp(at(side*.192f,.376f,.196f),.04f,ivory);
            float distance=2*drive+3*second+theta*side*.334f;
            for(int j=-1;j<=1;j++){
                V wheel=at(side*.331f,j*.294f,.104f);
                disc(wheel,u,.136f,.126f,carbon,20);
                disc(wheel+.068f*side*u,u,.086f,.017f,polished(steel),16);
                for(int i=0;i<11;i++){
                    V normal=rotate(Z,u,TAU*i/11-distance/.144f);
                    box(wheel+.134f*normal,.072f*u,u.cross(normal)*.026f,normal*.012f,Mat(enamel,.3f));
                }
            }
        }
        if(t>2.4f&&second<.927f)arrow(pos+.49f*v,pos+1.003f*v,.041f,glow(turn>0?gold:aqua));
        if(second>.96f)flare(end+Z*.231f,mint*.39f,.57f);
    }
};
}
