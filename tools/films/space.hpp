#pragma once
#include "models.hpp"
namespace stage {
struct Cosmos:Set{
    using Set::Set;
    struct Texel{V n,base,night;float shine;};
    vector<Texel> map;
    // The globe is shaded from above left. Terrain, clouds and the night side
    // belong to the rotating mesh, independently of the meridian grid.
    void preparePlanet(bool terrain,int nx,int ny){
        if(map.empty()){
            map.resize((nx+1)*(ny+1));
            parallel(ny+1,[&](int j){
                for(int i=0;i<=nx;i++){
                    float f=TAU*i/nx,g=-PI*.5f+PI*j/ny;
                    V n=polar(f)*cos(g)+Z*sin(g);
                    float x=n.x*2.f+1.4f*n.y+2.4f*n.z,y=n.y*2.4f+1.2f*n.z-1.4f*n.x;
                    float land=fbm(x+3.7f,y+2.8f,7);
                    float wave=fbm(x+land*2.7f,y+land*1.8f,6);
                    float curls=fbm(x*2.9f+wave,y*4.f+land*2.f,6);
                    Texel tex{n,{}, {},0};
                    if(terrain){
                        V deep=lerp(rgb(0x04367b),rgb(0x11a1c0),step(.2f,.6f,land));
                        V ground=lerp(rgb(0x219667),rgb(0xd2bb65),step(.31f,.71f,wave));
                        float coast=step(.522f,.538f,land);
                        V base=lerp(deep,ground,coast);
                        float polarCap=step(.9f,1.f,abs(n.z)+.24f*(wave-.55f));
                        float cloud=step(.53f,.72f,curls+.12f*(wave-.5f));
                        tex.base=lerp(lerp(base,ivory,polarCap),ice,cloud*.83f);
                        tex.night=ivory*coast*sq(sat(1-14*abs(land-.548f)))*step(.76f,.97f,noise(x*64,y*75));
                        tex.shine=(1-cloud)*(1-coast);
                    }else{
                        float b=n.z+.044f*(wave-.4f)+.027f*(curls-.45f);
                        float band=.42f*sin(b*33+1)+.16f*sin(b*93)+.14f*sin(164*b+1.2f)+.32f*sin(11*b);
                        tex.base=lerp(rgb(0x672054),rgb(0xff9856),step(-.92f,.42f,band));
                        tex.base=lerp(tex.base,ivory,step(.32f,.97f,band));
                        tex.base=lerp(tex.base,rgb(0x614ab3),.66f*step(.54f,.65f,abs(b)));
                    }
                    map[j*(nx+1)+i]=tex;
                }
            });
        }
    }
    void planet(V p,float r,float spin,bool terrain,int nx=360,int ny=180){
        preparePlanet(terrain,nx,ny);
        V sun=(-.86f*cam.right+.46f*cam.up+.16f*cam.eye).unit();
        V half=(cam.eye+sun).unit();
        float s=sin(spin),c=cos(spin);
        auto vertex=[&](int i,int j){
            auto tx=map[j*(nx+1)+i];
            V n={tx.n.x*c-tx.n.y*s,tx.n.x*s+tx.n.y*c,tx.n.z};
            float l=sat(n.dot(sun)),f=sat(1-n.dot(cam.eye));
            float limb=sq(sq(sq(f)));
            V day=tx.base*(.13f+.94f*sqrt(l))+.06f*indigo;
            float spec=std::pow(sat(n.dot(half)),50.f);
            V col=day+tx.night*(.7f*step(.17f,0,l))+ice*(.44f*tx.shine*spec);
            if(terrain)col=col*.81f;
            col+=(terrain?aqua:lilac)*((.38f+l)*(limb+.21f*f*f));
            col+=ice*(.68f*limb*limb);
            return tint(p+n*r,col);
        };
        vector<Vert> a(nx+1),b(nx+1);
        for(int j=0;j<=ny;j++){
            for(int i=0;i<=nx;i++)b[i]=vertex(i,j);
            if(j)for(int i=1;i<=nx;i++)quad(a[i-1],a[i],b[i],b[i-1]);
            std::swap(a,b);
        }
        for(int i=0;i<72;i++){
            V d=cam.right*cos(TAU*i/72)+cam.up*sin(TAU*i/72);
            flare(p+r*d,(terrain?aqua:lilac)*(.08f+.12f*sat(d.dot(sun))),r*.16f);
        }
        flare(p+r*(cam.up*.51f-cam.right*.87f),ivory*.68f,r*.21f);
    }
    // The orbit radius ratio is 2^(2/3). With T proportional to r^(3/2)
    // the period ratio is exactly two. Satellites are enlarged for visibility.
    void orbit(float t){
        view(-.22f+.31f*step(0,16,t),.55f+.089f*step(2,14,t),6.28f+.52f*step(1,12,t));
        planet(O,1.43f,.09f*t,false);
        for(int k:{0,1}){
            float radius=k?2.65f*std::cbrt(4.f):2.65f;
            float angle=TAU*t/(k?16:8)-.36f;
            V p=polar(angle)*radius,c=k?gold:aqua;
            ring(O,Z,radius,.018f,glow(c*.61f),140,6);
            arc(O,X*radius,Y*radius,angle-1.59f,angle,.033f,glow(c),58);
            for(int j=0;j<12;j++){
                V d=polar(j*TAU/12-.36f);
                rod(d*(radius-(j?.05f:.16f)),d*(radius+(j?.05f:.16f)),j?.014f:.034f,j?Mat(steel):glow(ice));
            }
            V dir=polar(angle+PI*.5f);
            satellite(p,dir,rotate(Z,dir,.84f),.385f,c);
            flare(p+.07f*cam.eye,c*.18f,.39f);
            ring(p,cam.eye,.5f,.012f,glow(c),48);
        }
    }
    void triangle(float t){
        float az=-.41f+.7f*step(0,9,t)-.38f*step(9,16,t);
        view(az,.24f+.45f*step(1,11,t),6.28f);
        constexpr float R=2.6f;
        planet(O,R,.43f,true);
        for(int j=0;j<8;j++){
            V d=polar(PI*j/8);
            ring(O,d,R+.005f,.009f,glow(ice*.57f),120,6);
        }
        for(int j=-3;j<=3;j++){
            float f=PI*j/8;
            ring(Z*(R*sin(f)),Z,R*cos(f)+.007f,.011f,glow(ice*.54f),110,6);
        }
        V a=polar(-PI*.75f),b=polar(-PI*.25f),c=Z;
        V corner[]={a,b,c,a,b};
        // A meridian, a quarter of the equator and the second meridian
        // bound the positive octant in this rotated coordinate system.
        float fill=step(9.7f,11.7f,t);
        if(fill>0)patch(50,52,[&](float u,float v){
            u=u*fill;
            V n=(a*cos(u*.5f*PI)+b*sin(u*.5f*PI))*cos(v*.5f*PI)+Z*sin(v*.5f*PI);
            V tone=lerp(rgb(0x0a2856),rgb(0x2d819c),sat(n.dot(key)*.72f+.24f));
            return tint(n*(R+.023f),tone);
        });
        float progress=step(.4f,3.8f,t)+step(4,7.5f,t)+step(7.6f,11.1f,t);
        for(int i=0;i<3;i++){
            V p=corner[i],q=corner[i+1];
            float k=sat(progress-i),f=PI*.5f*k;
            arc(O,p*(R+.043f),q*(R+.043f),0,f,.041f,glow(gold),56);
            if(progress>=i)lamp(p*(R+.05f),.069f,aqua,.53f);
            if(k>0&&k<1)lamp((p*cos(f)+q*sin(f))*(R+.07f),.098f,ivory);
        }
        for(int j=0;j<3;j++){
            V center=corner[j],u=corner[j+1],v=corner[j+2];
            auto pos=[&](float x,float y){return (R+.061f)*(center+.168f*(x*u+y*v)).unit();};
            float k=step(10.8f+j*.42f,11.6f+j*.42f,t);
            if(k==0)continue;
            wire([&](float s){return pos(k,k*s);},.031f*k,glow(mint),8,6,center);
            wire([&](float s){return pos(k*s,k);},.031f*k,glow(mint),8,6,center);
        }
    }
    // Exact overlap area of two disks divided by the stellar disk area.
    static float obscured(float t){
        constexpr float r=.2f;
        float d=abs(lerp(-1.82f,1.82f,t/16));
        if(d>=1+r)return 0;
        if(d<=1-r)return r*r;
        float a=(d*d+1-r*r)/(2*d),b=(d-a)/r;
        return (std::acos(std::clamp(a,-1.f,1.f))+r*r*std::acos(std::clamp(b,-1.f,1.f))-d*sqrt(max(0.f,1-a*a)))/PI;
    }
    void transit(float t){
        view(0,0,6.8f);
        constexpr float R=1.84f;
        V c=Z*1.13f;
        for(int i=0;i<132;i++){
            float a=TAU*i/132;
            V d=X*cos(a)+Z*sin(a);
            float streak=.2f*(1+sin(29*a-.74f*t))*sq(sin(13*a+.7f*t));
            flare(c+d*(R+.12f*streak)+.5f*Y,rgb(0xff8028)*.114f,.51f+streak);
        }
        disc(c,Y,R,.02f,glow(rgb(0xffdf8a),1),240);
        ring(c,Y,R,.011f,glow(gold),180);
        float x=R*lerp(-1.82f,1.82f,t/16);
        V planet=c+x*X-Y*.75f;
        ball(planet,.2f*R,Mat(rgb(0x07152f),.02f,.94f),56);
        ring(planet,Y,R*.199f,.012f,glow(rgb(0x5a6184)),60);
        // Brightness trace. Percentage ticks are referenced to the out-of-transit value.
        auto trace=[](float s){return X*lerp(-3.85f,4.72f,s/16)-Z*(1.44f+29.f*obscured(s));};
        for(int j=0;j<=4;j++){
            V p=trace(0)-Z*(.29f*j);
            dots(p,p+8.58f*X,39,.012f,glow(j%4?navy:steel));
            if(j%4==0)number(p-.92f*X,.32f,j?"96%":"100%",ice);
        }
        if(t>.01f)wire([&](float u){return trace(t*u)-.05f*Y;},.044f,glow(mint),160,8,Y);
        V tip=trace(t)-.06f*Y;
        lamp(tip,.095f,mint);
        dots(tip,tip+Z*(-.95f-tip.z),9,.016f,glow(aqua*.7f));
    }
};
}
