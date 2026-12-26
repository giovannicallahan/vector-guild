// Shared model construction. Position, normal and colour are evaluated for real 3D surfaces.
#pragma once
#include "stage.hpp"

namespace stage {
struct Set:Stage{
    using Stage::Stage;

    // Two-dimensional parameterization with shared projected vertices.
    template<class Surface> void patch(int u,int v,Surface surface){
        vector<Vert> a(u+1),b(u+1);
        for(int j=0;j<=v;j++){
            for(int i=0;i<=u;i++)b[i]=surface(float(i)/u,float(j)/v);
            if(j)for(int i=1;i<=u;i++)quad(a[i-1],a[i],b[i],b[i-1]);
            std::swap(a,b);
        }
    }
    void ball(V p,float r,Mat m,int n=20){
        if(r<.0001f)return;
        patch(n,n/2,[&](float a,float b){
            float f=(b-.5f)*PI;
            V normal=polar(a*TAU)*cos(f)+Z*sin(f);
            return point(p+r*normal,normal,m);
        });
    }
    void tube(V a,V b,float ra,float rb,Mat m,int n=12,bool close=true){
        V axis=(b-a).unit();
        if(axis.len()<.8f||max(ra,rb)<1e-6f)return;
        V u=perp(axis),v=axis.cross(u);
        V h=(ra-rb)/(b-a).len()*axis;
        Vert ca=point(a,-axis,m),cb=point(b,axis,m),pa{},pb{},fa{},fb{};
        for(int i=0;i<=n;i++){
            float f=TAU*i/n;
            V d=u*cos(f)+v*sin(f),nn=(d+h).unit();
            Vert aa=point(a+ra*d,nn,m),bb=point(b+rb*d,nn,m);
            Vert sa={aa.p,ca.c},sb={bb.p,cb.c};
            if(i){
                quad(pa,pb,bb,aa);
                if(close){if(ra>0)face(ca,fa,sa);if(rb>0)face(cb,fb,sb);}
            }
            pa=aa;pb=bb;fa=sa;fb=sb;
        }
    }
    void rod(V a,V b,float r,Mat m,int n=12){tube(a,b,r,r,m,n);}
    void disc(V c,V axis,float r,float width,Mat m,int n=48){rod(c-.5f*width*axis,c+.5f*width*axis,r,m,n);}
    void bevel(V c,V axis,float r,float width,float edge,Mat m,int n=48){
        float d=.5f*width;
        edge=min(edge,d*.95f);
        V p=c-d*axis,q=c+d*axis;
        tube(p,p+edge*axis,r-edge,r,m,n);
        tube(p+edge*axis,q-edge*axis,r,r,m,n,false);
        tube(q-edge*axis,q,r,r-edge,m,n);
    }
    void box(V c,V u,V v,V w,Mat m){ // axes carry half-extents
        for(int f=0;f<3;f++){
            V n=w.unit();
            for(float sign:{-1.f,1.f}){
                V a=c+sign*w,b=sign*n;
                quad(point(a-u-v,b,m),point(a+u-v,b,m),point(a+u+v,b,m),point(a-u+v,b,m));
            }
            V tmp=u;u=v;v=w;w=tmp;
        }
    }
    void block(V c,float x,float y,float z,Mat m){box(c,x*.5f*X,y*.5f*Y,z*.5f*Z,m);}
    // Sweep a tube along a differentiable path. A projected reference normal keeps
    // adjacent cross sections aligned, even when the camera crosses the tangent.
    template<class Path> void wire(Path position,float thickness,Mat m,int n=64,int k=8,V ref=Z){
        if(thickness<.0001f)return;
        vector<Vert> a(k+1),b(k+1);
        for(int j=0;j<=n;j++){
            float t=float(j)/n,e=.03f/n;
            V p=position(t),axis=(position(min(1.f,t+e))-position(max(0.f,t-e))).unit();
            V v=axis.cross(ref);if(v.len()<.0001f)v=perp(axis);
            v=v.unit();V u=v.cross(axis);
            for(int i=0;i<=k;i++){
                float f=TAU*i/k;
                V norm=u*cos(f)+v*sin(f);
                b[i]=point(p+thickness*norm,norm,m);
            }
            if(j)for(int i=1;i<=k;i++)quad(a[i-1],a[i],b[i],b[i-1]);
            std::swap(a,b);
        }
    }
    void arc(V c,V u,V v,float a,float b,float width,Mat m,int n=70,int k=8){
        if(abs(b-a)<.001f)return;
        wire([&](float t){float f=lerp(a,b,t);return c+u*cos(f)+v*sin(f);},width,m,n,k,u.cross(v).unit());
    }
    void ring(V c,V axis,float r,float w,Mat m,int n=64,int k=8){
        V u=perp(axis)*r;arc(c,u,axis.cross(u),0,TAU,w,m,n,k);
    }
    void dots(V a,V b,int n,float r,Mat m,float dash=.54f){
        for(int i=0;i<n;i++)rod(lerp(a,b,float(i)/n),lerp(a,b,(i+dash)/n),r,m,6);
    }
    void arrow(V a,V b,float r,Mat m){
        V d=b-a;
        float h=min(d.len()*.56f,5.4f*r);
        if(h<.001f)return;
        V end=b-h*d.unit();
        rod(a,end,r,m,18);
        tube(end,b,min(2.35f*r,h*.54f),0,m,24);
    }
    void lamp(V p,float r,V tint,float k=1){
        ball(p,r,glow(tint,1.45f),12);
        flare(p,tint*(k*.65f),r*4);
    }
    // Compact rounded display numerals for dimensions and plot ticks.
    void number(V center,float height,std::string s,V color,V up={},V right={}){
        if(up.len()<.5f)up=cam.up;
        if(right.len()<.5f)right=cam.right;
        constexpr int masks[]={63,6,91,79,102,109,125,7,127,111};
        constexpr float ends[][4]={{-.26f,.5f,.26f,.5f},{.26f,.5f,.26f,0},
            {.26f,0,.26f,-.5f},{.26f,-.5f,-.26f,-.5f},{-.26f,-.5f,-.26f,0},
            {-.26f,0,-.26f,.5f},{-.26f,0,.26f,0}};
        for(int j=0;j<int(s.size());j++){
            V p=center+(j-(s.size()-1)*.5f)*height*.83f*right;
            auto xy=[&](float x,float y){return p+height*(x*right+y*up);};
            auto line=[&](V a,V b){
                float w=height*.064f;rod(a,b,w,glow(color),8);
                ball(a,w,glow(color),8);ball(b,w,glow(color),8);
            };
            if(s[j]=='%'){
                line(xy(-.27f,-.48f),xy(.27f,.48f));
                for(float k:{-1.f,1.f})ring(xy(-.21f*k,.33f*k),right.cross(up),height*.095f,height*.047f,glow(color),14);
            }
            if(s[j]<'0'||s[j]>'9')continue;
            for(int i=0;i<7;i++)if(masks[s[j]-'0']&(1<<i)){
                const float *e=ends[i];line(xy(e[0],e[1]),xy(e[2],e[3]));
            }
        }
    }
    // Camera-facing instrument readout with a dark back to keep its contrast
    // when the camera moves past a lamp or an illuminated edge.
    void indicator(V p,float h,std::string digits,V color){
        float half=h*(.42f*digits.size()+.26f),r=.86f*h;
        p+=2.44f*cam.eye;
        box(p,cam.right*half,cam.up*r,cam.eye*.022f,Mat(ink,.01f,.93f));
        V a=p-r*cam.up+.03f*cam.eye;
        rod(a-half*cam.right,a+half*cam.right,.054f*h,glow(color*.82f));
        number(p+.046f*cam.eye-(digits=="1"?.26f:0)*h*cam.right,h,digits,color);
    }
    // A small relay satellite with paired solar arrays, tracking mast and thruster.
    void satellite(V p,V forward,V up,float size,V signal){
        V u=forward.unit(),v=up.cross(u).unit(),z=u.cross(v);
        auto pos=[&](float a,float b=0,float c=0){return p+size*(u*a+v*b+z*c);};
        auto shell=[&](float a,float b,float r,float s,Mat m){tube(pos(a),pos(b),size*r,size*s,m,24);};
        shell(-.76f,-.57f,.22f,.17f,polished(steel));
        shell(-.6f,-.44f,.27f,.35f,polished(copper));
        shell(-.45f,.33f,.34f,.34f,polished(ice));
        shell(.32f,.51f,.35f,.29f,polished(gold));
        shell(.51f,.77f,.28f,.1f,polished(navy));
        shell(-.1f,.025f,.348f,.348f,glow(signal));
        rod(pos(0,-1.46f),pos(0,1.46f),size*.075f,steel);
        for(float side:{-1.f,1.f}){
            V mid=pos(0,side*.97f);
            box(mid,u*(size*.45f),v*(size*.54f),z*(size*.06f),polished(copper));
            for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
                box(mid+size*(u*(i*.29f)+v*(j*.34f)+z*.066f),
                    u*(size*.133f),v*(size*.155f),z*(size*.014f),polished(rgb(0x224fbc)));
            }
        }
        lamp(pos(.78f),size*.116f,signal);
        lamp(pos(-.76f),size*.135f,signal);
    }
    // A turned-metal relay base. Its top is at the supplied mounting point.
    void pad(V p,float r,V color){
        bevel(p-.14f*r*Z,Z,r,.27f*r,.064f*r,polished(enamel),32);
        disc(p-.145f*r*Z,Z,r*1.012f,r*.048f,glow(color),32);
        disc(p,Z,.82f*r,r*.035f,carbon,32);
        ring(p+.015f*r*Z,Z,r*.7f,.046f*r,glow(color),32);
        for(int i=0;i<10;i++)disc(p+polar(i*TAU/10)*(.88f*r),Z,.035f*r,.034f*r,steel,8);
    }
    // Broad turned base for standalone exhibits.
    void dais(V p,float r,V tint){
        bevel(p-.23f*Z,Z,r,.42f,.11f,polished(navy),96);
        ring(p-.24f*Z,Z,r,.031f,glow(tint),96);
        disc(p-.015f*Z,Z,.91f*r,.03f,carbon,96);
        ring(p,Z,.84f*r,.014f,glow(tint,.83f),96);
        for(int i=0;i<48;i++){
            V d=polar(i*TAU/48);
            rod(p+.94f*r*d,p+(i%4?.91f:.87f)*r*d,.014f,i%4?Mat(steel):glow(ice),6);
        }
    }
};
}
