// Minimal offline 3D renderer for the lesson films. All coordinates are right-handed, +Z up.
// Vertex lighting in display space, opaque geometry in a Z-buffer, and a small emissive pass.
// No external textures, scene assets, fonts, or renderer libraries.
#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <cstdio>
#include <functional>
#include <random>
#include <string>
#include <vector>
#ifdef __APPLE__
#include <dispatch/dispatch.h>
#endif

namespace stage {
using std::vector;
using std::max;
using std::min;
using std::abs;
using std::sin;
using std::cos;
using std::sqrt;
constexpr float PI=3.14159265359f, TAU=2*PI;
float sq(float x){return x*x;}
float sat(float x){return std::clamp(x,0.f,1.f);}
float ease(float x){x=sat(x);return x*x*(3-2*x);}
float step(float a,float b,float t){return ease((t-a)/(b-a));}
float ramp(float a,float b,float t){return sat((t-a)/(b-a));}
float lerp(float a,float b,float t){return a+(b-a)*t;}

struct V{
    float x=0,y=0,z=0;
    constexpr V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
    constexpr V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
    constexpr V operator-()const{return {-x,-y,-z};}
    constexpr V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
    constexpr V operator*(float k)const{return {k*x,k*y,k*z};}
    constexpr V operator/(float k)const{return (*this)*(1.f/k);}
    V&operator+=(V b){return *this=*this+b;}
    constexpr float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
    constexpr V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
    float len()const{return sqrt(dot(*this));}
    V unit()const{return *this/max(1e-7f,len());}
    float peak()const{return max(x,max(y,z));}
};
constexpr V operator*(float k,V v){return v*k;}
constexpr V O={}, X{1,0,0}, Y{0,1,0}, Z{0,0,1}, W{1,1,1};
V lerp(V a,V b,float t){return a+(b-a)*t;}
V polar(float a){return {cos(a),sin(a),0};}
V rotate(V v,V n,float a){return cos(a)*v+sin(a)*n.cross(v)+(1-cos(a))*n.dot(v)*n;}
V perp(V axis){return (abs(axis.z)>.9f?Y:Z).cross(axis).unit();}
constexpr V rgb(int hex){return {((hex>>16)&255)/255.f,((hex>>8)&255)/255.f,(hex&255)/255.f};}
constexpr V ice=rgb(0xbeefff), gold=rgb(0xffb739),aqua=rgb(0x32e5ff),pink=rgb(0xff5489),
    mint=rgb(0x62ffbc),indigo=rgb(0x7774ff),lilac=rgb(0xc294ff),coral=rgb(0xff6c43),
    copper=rgb(0xb96c38),ivory=rgb(0xfff1cd),steel=rgb(0x657e9c),navy=rgb(0x233455),
    enamel=rgb(0x394d69),carbon=rgb(0x112139),ink=rgb(0x071025);

template<class F> void parallel(int n,F action){
#ifdef __APPLE__
    dispatch_apply_f(n,dispatch_get_global_queue(QOS_CLASS_UTILITY,0),&action,
       [](void*p,size_t i){(*static_cast<F*>(p))(int(i));});
#else
    #pragma omp parallel for schedule(dynamic)
    for(int i=0;i<n;i++)action(i);
#endif
}

// Continuous, deterministic fractal fields for nebulae and planet surfaces.
float hash(int x,int y){
    uint32_t q=uint32_t(x)*1597334677u+uint32_t(y)*3812015801u;
    q=(q^(q>>16))*0x7feb352du;
    q=(q^(q>>15))*0x846ca68bu;
    return ((q^(q>>16))>>8)*(1.f/16777216);
}
float noise(float x,float y){
    int ix=floor(x),iy=floor(y);
    x=ease(x-ix);y=ease(y-iy);
    return lerp(lerp(hash(ix,iy),hash(ix+1,iy),x),lerp(hash(ix,iy+1),hash(ix+1,iy+1),x),y);
}
float fbm(float x,float y,int steps=5){
    float f=0,s=.55f;
    for(int i=0;i<steps;i++){
        f+=s*noise(x,y);
        float u=1.623f*x-1.26f*y+18;
        y=1.26f*x+1.623f*y+13;x=u;
        s*=.49f;
    }
    return f;
}
struct Camera{
    V focus,right,up,eye;
    float height=8,dist=0;
    void set(float az,float el,float h,V center=O,float d=0){
        focus=center;height=h;dist=d;
        right=polar(az);
        eye={sin(az)*cos(el),-cos(az)*cos(el),sin(el)};
        up=eye.cross(right);
    }
    V local(float x,float y,float z=0)const{return focus+x*right+y*up+z*eye;}
};
struct Mat {
    V color;
    float shine,emission;
    Mat(V c,float s=.3f,float e=0):color(c),shine(s),emission(e){}
};
Mat glow(V c,float k=1.25f){return Mat(c,0,k);}
Mat polished(V c){return Mat(c,1);}
struct Vert{V p,c;};
struct Tri{Vert a,b,c;};
struct Flare{V p,c;float r;};
struct Stage{
    int w,h,ss,nx,ny,bx,by;
    static constexpr int STRIPE=48;
    Camera cam;
    V key,back,halfkey,halfback;
    float scale;
    vector<V> sky,pixels,resolve,low,blur,temp;
    vector<float> depth;
    vector<unsigned char> out;
    vector<Tri> tri;
    vector<vector<int>> stripes;
    vector<Flare> flares;
    Stage(int width,int height,int aa=2):
        w(width),h(height),ss(aa),nx(w*ss),ny(h*ss),bx((w+3)/4),by((h+3)/4),
        sky(w*h),pixels(nx*ny),resolve(w*h),low(bx*by),blur(bx*by),temp(bx*by),depth(nx*ny),out(3*w*h),
        stripes((ny+STRIPE-1)/STRIPE){
        tri.reserve(100000);
    }
    void cosmos(int seed,V main,V accent){
        std::mt19937 rng(seed);
        auto rand01=[&](){return rng()*(1.f/4294967296.f);};
        const float rot=rand01()*.85f+.25f;
        const float off=seed*.53f;
        const float sign=seed%2?1:-1;
        parallel(h,[&](int j){
            for(int i=0;i<w;i++){
                float x=(i-w*.5f)/h,y=(j-h*.5f)/h*sign;
                float u=cos(rot)*x-sin(rot)*y,v=sin(rot)*x+cos(rot)*y;
                float billow=fbm(2*x-off,2*y+off,6);
                float d=v+.25f*(billow-.5f)-.16f;
                float mist=fbm(u*3+off+billow,d*7+off,8);
                float haze=fbm(u*3+off,d*3-off,8);
                float veil=std::exp(-7*sq(d))*(.55f+.75f*haze);
                float f=sq(ramp(.23f,.93f,mist))*veil;
                float g=std::exp(-6*sq(d+.47f))*sq(ramp(.24f,.9f,haze));
                float ridge=std::exp(-90*sq(d+.08f))*.42f;
                V c=rgb(0x060b1c)+main*(.28f*f+.14f*g)+accent*(.27f*g+.42f*f*ridge);
                c+=ice*.10f*(g+f)*noise(u*184,v*186);
                sky[j*w+i]=c*(1-.30f*sq(x)-.25f*sq(y));
            }
        });
        // Point-spread function and sparse diffraction spikes. Computed once per set.
        for(int s=0;s<2300;s++){
            float x=rand01()*w,y=rand01()*h;
            float bright=std::pow(rand01(),8.f), rad=h*(.0007f+.0007f*bright+.0016f*sq(sq(bright)));
            float lum=(.16f+.84f*bright)*(.45f+rand01()*.49f);
            V tint=lerp(lerp(ice,rgb(0x9bb2ff),rand01()),ivory,.6f*sq(rand01()));
            int m=std::ceil(rad*(bright>.83f?12:3));
            for(int j=max(0,int(y)-m);j<min(int(y)+m+1,h);j++)
            for(int i=max(0,int(x)-m);i<min(int(x)+m+1,w);i++){
                float a=abs(x-i)/rad,b=abs(y-j)/rad,z=a*a+b*b;
                float power=std::exp(-1.25f*z);
                if(bright>.83f)power+=.12f*std::exp(-.07f*z)+.22f*std::exp(-.025f*z-23*sq(min(a,b)));
                sky[j*w+i]+=tint*(power*lum);
            }
        }
    }
    void view(float az,float el,float height,V focus=O,float distance=0){
        cam.set(az,el,height,focus,distance);
        scale=ny/height;
        key=(-.63f*cam.right+.76f*cam.up+.45f*cam.eye).unit();
        back=(.72f*cam.right+.52f*cam.up-.64f*cam.eye).unit();
        halfkey=(key+cam.eye).unit();halfback=(back+cam.eye).unit();
        for(auto &s:stripes)s.clear();
        tri.clear();flares.clear();
    }
    V project(V p)const{
        V r=p-cam.focus;
        float z=r.dot(cam.eye);
        float k=scale*(cam.dist?cam.dist/(cam.dist-z):1.f);
        return {nx*.5f-.5f+k*r.dot(cam.right),ny*.5f-.5f-k*r.dot(cam.up),z};
    }
    V light(V n,Mat m)const{
        if(m.emission>=1)return m.color*m.emission;
        float a=sat(n.dot(key)),b=sat(n.dot(back));
        float u=n.dot(cam.up)*.5f+.5f;
        float fres=sq(1-sat(n.dot(cam.eye)));
        float fill=.24f+.18f*u;
        float h=sq(sq(sat(n.dot(halfkey)))),g=sq(sq(sat(n.dot(halfback))));
        float strip=sq(sat(1-abs(u-.38f)*12));
        V col=m.color*(fill+.69f*a+.35f*b+.27f*fres);
        col+=rgb(0x91bcff)*(.14f*fres+.14f*sq(b));
        col+=m.shine*(lerp(W,m.color,.22f)*(.31f*sq(h)+.78f*sq(sq(sq(sq(h))))+.14f*strip)
                      +ice*(.76f*sq(sq(g))+.33f*fres));
        return lerp(col,m.color,m.emission);
    }
    Vert point(V p,V n,Mat m)const{return {project(p),light(n,m)};}
    Vert tint(V p,V c)const{return {project(p),c};}
    void face(Vert a,Vert b,Vert c){
        int lo=max(0,int(min(a.p.y,min(b.p.y,c.p.y)))),hi=min(ny-1,int(max(a.p.y,max(b.p.y,c.p.y))));
        if(lo>hi)return;
        int id=int(tri.size());
        tri.push_back({a,b,c});
        for(int i=lo/STRIPE;i<=hi/STRIPE;i++)stripes[i].push_back(id);
    }
    void quad(Vert a,Vert b,Vert c,Vert d){face(a,b,c);face(a,c,d);}
    void quad(V a,V b,V c,V d,Mat m){
        V n=(b-a).cross(d-a).unit();if(n.dot(cam.eye)<0)n=-n;
        quad(point(a,n,m),point(b,n,m),point(c,n,m),point(d,n,m));
    }
    // Affine interpolation of view depth and vertex radiance on small triangles.
    void raster(const Tri &t,int top,int bot){
        V a=t.a.p,b=t.b.p,c=t.c.p;
        int left=max(0,int(std::ceil(min(a.x,min(b.x,c.x))))),right=min(nx-1,int(std::floor(max(a.x,max(b.x,c.x)))));
        top=max(top,int(std::ceil(min(a.y,min(b.y,c.y)))));
        bot=min(bot,int(std::floor(max(a.y,max(b.y,c.y)))));
        if(right<left||bot<top)return;
        V r=b-a,s=c-a;
        float det=r.x*s.y-r.y*s.x;
        if(abs(det)<1e-7f)return;
        float du=s.y/det,dv=-r.y/det;
        V dm=t.b.c-t.a.c,dn=t.c.c-t.a.c;
        for(int j=top;j<=bot;j++){
            float u=((left-a.x)*s.y-(j-a.y)*s.x)/det,v=((j-a.y)*r.x-(left-a.x)*r.y)/det;
            for(int i=left;i<=right;i++,u+=du,v+=dv){
                if(u<-.00002f||v<-.00002f||u+v>1.00002f)continue;
                int k=j*nx+i;
                float z=a.z+u*r.z+v*s.z;
                if(z<=depth[k])continue;
                depth[k]=z; pixels[k]=t.a.c+dm*u+dn*v;
            }
        }
    }
    void flare(V p,V color,float r){flares.push_back({project(p),color,r*scale});}
    void render(){
        parallel(int(stripes.size()),[&](int k){
            int top=k*STRIPE,bot=min(ny,top+STRIPE);
            for(int j=top;j<bot;j++){
                const V*line=sky.data()+(j/ss)*w;
                for(int i=0;i<nx;i++)pixels[j*nx+i]=line[i/ss];
            }
            std::fill(depth.begin()+top*nx,depth.begin()+bot*nx,-1e6f);
            for(int i:stripes[k])raster(tri[i],top,bot-1);
            for(auto f:flares){
                int l=max(0,int(f.p.x-2.4f*f.r)),r=min(nx,int(f.p.x+2.4f*f.r+1));
                int t=max(top,int(f.p.y-2.4f*f.r)),b=min(bot,int(f.p.y+2.4f*f.r+1));
                for(int j=t;j<b;j++)for(int i=l;i<r;i++){
                    int idx=j*nx+i;
                    if(depth[idx]>f.p.z+f.r/scale*.6f)continue;
                    float d=(sq(i-f.p.x)+sq(j-f.p.y))/sq(f.r);
                    pixels[idx]+=f.c*(sq(sat(1-d/5.76f))/(1+4*d));
                }
            }
        });
        // Resolve subpixel samples and collect light above a soft threshold.
        parallel(by,[&](int k){
            for(int i=0;i<bx;i++){
                V sum{};
                for(int y=k*4;y<min(h,k*4+4);y++)for(int x=i*4;x<min(w,i*4+4);x++){
                    V val{};
                    for(int a=0;a<ss;a++)for(int b=0;b<ss;b++)val+=pixels[(y*ss+a)*nx+x*ss+b];
                    val=val/(ss*ss);
                    resolve[y*w+x]=val;
                    sum+=val*sat((val.peak()-.76f)*1.75f);
                }
                low[k*bx+i]=sum*(1.f/16);
            }
        });
        // Two separable kernels preserve bright cores while keeping halos soft.
        parallel(by,[&](int j){
            for(int i=0;i<bx;i++){
                V c{};
                for(int k=-7;k<=7;k++)c+=low[j*bx+std::clamp(i+k,0,bx-1)]*(8-abs(k));
                temp[j*bx+i]=c/64;
            }
        });
        parallel(bx,[&](int i){
            for(int j=0;j<by;j++){
                V c{};
                for(int k=-7;k<=7;k++)c+=temp[std::clamp(j+k,0,by-1)*bx+i]*(8-abs(k));
                blur[j*bx+i]=c/64;
            }
        });
        auto component=[](float x)->unsigned char{return static_cast<unsigned char>(255*sat(x)+.5f);};
        parallel(h,[&](int y){
            float v=max(0.f,(y-1.5f)*.25f);
            int j=int(v),jj=min(j+1,by-1); v-=j;
            for(int x=0;x<w;x++){
                float u=max(0.f,(x-1.5f)*.25f);
                int i=int(u),ii=min(i+1,bx-1);u-=i;
                V haze=lerp(lerp(blur[j*bx+i],blur[j*bx+ii],u),lerp(blur[jj*bx+i],blur[jj*bx+ii],u),v);
                V c=resolve[y*w+x]+haze*.5f;
                c+=W*(max(0.f,c.peak()-1.f)*.18f);
                auto p=out.data()+3*(y*w+x);
                p[0]=component(c.x);p[1]=component(c.y);p[2]=component(c.z);
            }
        });
    }
};
}
