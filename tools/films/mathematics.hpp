// Geometry and probability instruments for the map room.
#pragma once
#include "workshop.hpp"
namespace stage {
struct Mathematics:Workshop{
    using Workshop::Workshop;

    void shortcut(float t){
        float u=step(0,11.65f,t);
        view(.21f*(1-u),.78f+u*.75f,lerp(6.23f,6.14f,u),O,16+u*19);
        V a={-2,-1.5f,.187f},b={2,-1.5f,.187f},c={2,1.5f,.187f};
        // Five horizontal rows on the same square grid as the lesson.
        block(-.20f*Z,7.31f,5.32f,.33f,polished(navy));
        for(float sign:{-1.f,1.f}){
            block(sign*3.58f*X, .094f,5.26f,.086f,polished(copper));
            block(sign*2.57f*Y,7.13f,.084f,.082f,polished(copper));
            for(int j=0;j<8;j++)block(sign*3.58f*X+(j-.5f*7)*.66f*Y+.046f*Z,.087f,.21f,.027f,glow(aqua*.75f));
        }
        for(int i=-4;i<=3;i++)for(int j=-2;j<=2;j++){
            float left=max(i*1.f,-3.5f),right=min(i+1.f,3.5f);
            V p=X*((left+right)*.5f)+Y*j;
            V tone=(i+j)%2?rgb(0x172f51):rgb(0x1c395e);
            block(p-.028f*Z,right-left-.016f,.984f,.111f,Mat(tone,.34f));
            for(float d:{-.5f,.5f}){
                V q=p+Y*d;
                rod(q-.5f*(right-left)*X+.04f*Z,q+.5f*(right-left)*X+.04f*Z,.009f,glow(steel*.9f),6);
            }
        }
        // Vertical grid lines and one illuminated point at every intersection.
        for(int i=-3;i<=3;i++){
            V p=X*i+.047f*Z;
            rod(p-2.5f*Y,p+2.5f*Y,.012f,glow(steel*.93f),6);
            for(int j=-2;j<=3;j++)disc(p+(j-.5f)*Y,Z,.033f,.031f,glow(ice*.79f),10);
        }
        for(V p:{a,c}){
            pad(p-.06f*Z,.34f,aqua);
            disc(p,Z,.139f,.133f,polished(steel),24);
            lamp(p+.11f*Z,.096f,aqua);
            ring(p+.049f*Z,Z,.235f,.026f,glow(aqua),36);
        }
        V u1=lerp(a,b,step(.28f,3.83f,t)),u2=lerp(b,c,step(4,7.68f,t)),u3=lerp(a,c,step(8,11.86f,t));
        rod(a,u1,.038f,glow(gold));
        rod(b,u2,.038f,glow(gold));
        rod(a,u3,.049f,glow(mint));
        if(t<4)lamp(u1,.068f,gold);
        if(t>=4&&t<7.7f)lamp(u2,.068f,gold);
        if(t>=8&&t<11.9f)lamp(u3,.09f,mint);
        if(t>3.42f)number((a+b)*.5f-.42f*Y,.335f,"4",gold);
        if(t>6.3f){
            number((b+c)*.5f+.47f*X,.335f,"3",gold);
            V q=b+.32f*(Y-X);
            rod(q,q+.32f*X,.022f,glow(ivory));
            rod(q,q-.32f*Y,.022f,glow(ivory));
        }
        if(t>8){
            for(int i=1;i<5;i++)if(step(8,11.86f,t)>i*.2f){
                V p=lerp(a,c,i*.2f);
                rod(p-.11f*(.8f*Y-.6f*X),p+.11f*(.8f*Y-.6f*X),.024f,glow(ice));
            }
        }
        if(t>11.7f)number(V{-.29f,.36f,.187f},.414f,"5",mint);
    }

    void thrusters(float t){
        float k=step(0,14,t);
        V a=X*3,b=Y*2+Z,r=a+b;
        view(.31f+.38f*k,.4f+.32f*step(0,9,t),5.86f,r*.5f-.31f*Z,21);
        V plane=-.22f*Z;
        // Dotted projection guides show the out-of-plane unit.
        for(int i=-1;i<=4;i++){
            V p=plane+X*i;
            rod(p-Y,p+Y*3,.011f,glow(steel*.87f),6);
        }
        for(int i=-1;i<=3;i++){
            V p=plane+Y*i;
            rod(p-X,p+X*4,.011f,glow(steel*.87f),6);
        }
        for(int i=-1;i<=4;i++)for(int j=-1;j<=3;j++){
            V p=plane+X*i+Y*j;ball(p,.029f,glow(ice*.78f),8);
        }
        for(V v:{X,Y,Z}){
            float n=v.x==1?4:v.y==1?3:2;
            arrow(-.42f*v,v*(n+.08f),.019f,glow(steel*.93f));
            for(int i=1;i<=n;i++)ball(v*i,.051f,glow(ice),10);
        }
        V source=-.73f*X-.52f*Y+.46f*Z;
        satellite(source+.06f*Z*sin(t),(.94f*X+.42f*Y).unit(),Z,.45f,ice);
        float first=step(.46f,3.38f,t),second=step(4.1f,7.14f,t),slide=step(8.03f,11.57f,t),total=step(11.68f,14.84f,t);
        arrow(O,a*first,.072f,glow(rgb(0x329aff),1.17f));
        if(second>0){
            V p=slide*a;
            arrow(p,p+b*second,.073f,glow(gold));
            dots(p,p+(b-Z)*second,12,.016f,glow(gold*.86f));
            dots(p+(b-Z)*second,p+b*second,8,.016f,glow(gold*.86f));
            if(slide>0)dots(b,b+p,18,.012f,glow(gold*.58f));
            if(second>.92f){
                number(p+.95f*Y+.24f*X-.22f*Z,.2f,"2",gold);
                number(p+2*Y+.5f*Z+.26f*X,.2f,"1",gold);
            }
        }
        if(total>0)arrow(O,r*total,.092f,glow(rgb(0x40f588),1.12f));
        lamp(O,.096f,ice,.57f);
        if(t>14.77f)flare(r,mint*.58f,.349f);
    }

    void discs(float t){
        constexpr float R=2.05f,H=3.68f;
        float a=TAU*step(.45f,4,t);
        V p=Z*(-1.66f),tip=p+H*Z;
        view(.25f+.71f*step(0,16,t),.24f+.24f*step(1,13,t),6.54f,-.245f*Z);
        dais(p-.085f*Z,2.49f,aqua);
        if(t<4.31f){
            rod(p,tip+.33f*Z,.028f,glow(gold));
            lamp(tip,.069f,ivory);
        }
        if(t<4){
            V d=polar(a),q=polar(0);
            if(t>.44f)patch(112,8,[&](float u,float v){
                V n=polar(u*a);
                return point(lerp(p+n*R,tip,v),(H*n+Z*R).unit(),Mat(rgb(0x2189bc),.42f,.12f));
            });
            for(V v:{d,q}){
                V corner=p+v*R;
                face(tint(p,navy),tint(corner,rgb(0x1c7794)),tint(tip,rgb(0x234d78)));
                rod(p,corner,.037f,glow(gold));
                rod(corner,tip,.035f,glow(gold));
            }
            arc(p,X*R,Y*R,0,a,.032f,glow(ice),104);
            return;
        }
        float split=step(4,5.97f,t);
        // Refine the midpoint approximation. At each subdivision the new
        // pair of radii starts at the parent radius and approaches its own.
        int n=4;
        float change=1;
        for(float start:{8.05f,9.79f,11.56f,13.08f}){
            if(t>=start){n*=2;change=step(start,start+1.02f,t);}
        }
        float final=step(14.46f,15.86f,t);
        float separation=.38f*split*(1-final);
        for(int i=0;i<n;i++){
            float lo=float(i)/n,hi=float(i+1)/n;
            float mid=(lo+hi)*.5f,parent=(float(i/2)*2+1)/n;
            float r=R*(1-lerp(parent,mid,change));
            float h=split*(1-final);
            float ra=lerp(R*(1-lo),r,h),rb=lerp(R*(1-hi),r,h);
            float rise=separation*lo;
            V x=p+Z*(lo*H+rise),y=p+Z*(hi*H+rise);
            float fraction=step(5.7f,6.36f,t)*(1-step(7.7f,8,t))*(i==1);
            V base=lerp(rgb(0x1271a0),rgb(0x66dcbf),mid);
            base=lerp(base,gold,fraction);
            tube(x,y,ra,rb,Mat(base,.29f,.08f),90);
            float k=min(1.f,9.f/n);
            if(h>.003f){
                ring(y,Z,rb,.016f*k*h,glow(ice*.92f),92,6);
                if(fraction>.01f){
                    V d=-cam.right;
                    rod(y,y+rb*d,.025f*fraction,glow(gold));
                }
            }
        }
    }
    struct Sample {V p,n,c;};
    vector<Sample> landscape;
    static float elevation(float x,float y){
        return .08f+2.22f*std::exp(-sq((x+1.21f)/1.21f)-sq((y-.27f)/1.32f))
            +1.86f*std::exp(-sq((x-1.34f)/1.27f)-sq((y+.17f)/1.06f))
            +.32f*std::exp(-sq((x-.1f)/1.56f)-sq((y-.81f)/1.26f));
    }
    void contours(float t){
        constexpr int cols=140,rows=112;
        constexpr float dz=.261f;
        float u=step(8.71f,14.7f,t);
        view(lerp(.48f,-.32f,step(0,8.8f,t))*(1-u),lerp(.42f,PI*.5f,u),lerp(5.99f,6.47f,u),Z*(1-u)*.92f);
        block(-.096f*Z,7.16f,5.12f,.20f,polished(navy));
        for(float s:{-1.f,1.f})block(s*2.53f*Y+.016f*Z,7.18f,.046f,.042f,glow(aqua));
        if(landscape.empty()){
            landscape.resize((cols+1)*(rows+1));
            for(int j=0;j<=rows;j++)for(int i=0;i<=cols;i++){
                float x=lerp(-3.5f,3.5f,float(i)/cols),y=lerp(-2.46f,2.46f,float(j)/rows);
                float z=elevation(x,y);
                V normal=V{elevation(x-.01f,y)-elevation(x+.01f,y),elevation(x,y-.01f)-elevation(x,y+.01f),.02f}.unit();
                V base=lerp(rgb(0x11355c),rgb(0x22a0a0),step(.12f,1.45f,z));
                base=lerp(base,rgb(0xbea95d),step(1.34f,2.31f,z));
                base=lerp(base,ivory,.43f*step(2.1f,2.35f,z));
                landscape[j*(cols+1)+i]={{x,y,z},normal,base};
            }
        }
        auto pointAt=[&](int x,int y){return landscape[y*(cols+1)+x];};
        float levels=step(2.26f,4.9f,t)+8*step(6.11f,11.33f,t);
        auto stroke=[&](V a,V b,V c){
            if(a.z>b.z)std::swap(a,b);
            if(a.z>c.z)std::swap(a,c);
            if(b.z>c.z)std::swap(b,c);
            int low=max(1,int(std::ceil(a.z/dz))),high=int(std::ceil(levels));
            for(int i=low;i<=high;i++){
                float h=dz*min(levels,float(i));
                if(h>c.z||h<a.z||c.z-a.z<.000001f)continue;
                V s=lerp(a,c,(h-a.z)/(c.z-a.z));
                V p=(h<b.z)?lerp(a,b,(h-a.z)/(b.z-a.z)):
                     lerp(b,c,(h-b.z)/max(1e-6f,c.z-b.z));
                float weight=step(.38f,.65f,levels)*(i==high?1.52f:1.f);
                V color=lerp(ivory,gold,sat(1-(levels-i)));
                if((s-p).len()>.0001f&&weight>0)
                    rod(p+.012f*Z,s+.012f*Z,.017f*weight,glow(color),6);
            }
        };
        vector<Vert>a(cols+1),b(cols+1);
        for(int j=0;j<=rows;j++){
            for(int i=0;i<=cols;i++){
                Sample s=pointAt(i,j);
                b[i]=point(s.p,s.n,Mat(s.c,.09f,.17f));
            }
            if(j)for(int i=1;i<=cols;i++){
                quad(a[i-1],a[i],b[i],b[i-1]);
                V p=pointAt(i-1,j-1).p,q=pointAt(i,j-1).p,r=pointAt(i,j).p,s=pointAt(i-1,j).p;
                stroke(p,q,r);stroke(p,r,s);
            }
            std::swap(a,b);
        }
        // Surveying frame follows the current height, then lifts out of view.
        if(t>2.26f&&t<9.58f){
            float z=dz*levels,weight=step(2.26f,3,t)*(1-step(7.36f,9.58f,t));
            for(float sign:{1.f,-1.f}){
                V p=3.52f*X,q=2.49f*Y;
                rod(sign*p-q+Z*z,sign*p+q+Z*z,.022f*weight,glow(gold));
                for(float k:{-1.f,1.f})
                    rod(sign*q+k*p+Z*z,sign*q+k*.86f*p+Z*z,.022f*weight,glow(gold));
            }
        }
    }

    void binomial(float t){
        float az=.32f*(1-step(.2f,10.3f,t));
        view(az,.163f-.149f*step(0,12,t),8.21f);
        constexpr float dx=.708f,dz=.81f,top=2.28f,rad=.172f;
        constexpr float gap=.588f,hop=.49f;
        constexpr float floor=-3.12f;
        int bins[5]={},landed[5]={};
        // A recessed guide plate separates the pegboard from the sky.
        V l=-3.54f*X-.97f*Z+.47f*Y,r=l+7.08f*X,v=3.13f*Z+.47f*Y;
        face(tint(l,rgb(0x111f38)),tint(r,navy),tint(v,rgb(0x173758)));
        block(.5f*Y-2.02f*Z,7.14f,.07f,2.14f,Mat(carbon,.1f));
        for(int row=0;row<4;row++)for(int i=0;i<=row;i++){
            V p=X*(dx*(2*i-row))+Z*(top-row*dz-rad-.103f)+.421f*Y;
            for(float dir:{-1,1}){
                V d=dir*X*dx-dz*Z;
                rod(p,p+d,.018f,glow(steel*.57f),6);
            }
        }
        // All 16 bit strings, exactly once each. Multiplication by five
        // modulo sixteen permutes the complete list. No stochastic claim
        // is made about observing the exact ratio in sixteen random trials.
        for(int id=0;id<16;id++){
            int choices=(id*5+3)%16,x=0,k=0;
            int columns[]={0,0,0,0,0};
            for(int j=0;j<4;j++){
                int right=(choices>>j)&1;
                x+=right?1:-1;k+=right;columns[j+1]=x;
            }
            int index=bins[k]++;
            float elapsed=t-.3f-gap*id,u=elapsed/hop;
            if(u<-.59f)continue;
            float z=0,xx=0;
            bool still=false;
            float last=floor+rad+2*rad*index;
            if(u<0){
                z=top+.62f-1.78f*sq(u+.59f);
            }else if(u<4){
                int j=int(u);
                float r=u-j;
                xx=dx*lerp(columns[j],columns[j+1],r);
                z=top-dz*u+1.22f*r*(1-r);
            }else{
                float dt=u-4;
                xx=dx*x;
                z=top-dz*4-(dz+1.22f)*dt-1.22f*dt*dt;
                if(z<=last){z=last;still=true;landed[k]++;}
            }
            V p=X*xx+Z*z,color=k==2?gold:aqua;
            ball(p,rad,Mat(color,.61f,.24f),26);
            flare(p,color*(still?.11f:.27f),.306f);
            for(int j=0;j<4;j++){
                float start=sat(u-j-.76f),end=sat(u-j);
                if(end-start<=.001f)continue;
                wire([&](float v){
                    float f=lerp(start,end,v);
                    return X*(dx*lerp(columns[j],columns[j+1],f))
                         +Z*(top-dz*(j+f)+1.22f*f*(1-f));
                },.022f,glow(color*.91f),18,6,Y);
            }
        }
        for(int j=0;j<4;j++)for(int i=0;i<=j;i++){
            V p=X*(dx*(2*i-j))+Z*(top-dz*j-rad-.103f);
            rod(p-.19f*Y,p+.38f*Y,.103f,polished(steel),18);
            disc(p-.21f*Y,Y,.117f,.041f,polished(copper),24);
            disc(p-.236f*Y,Y,.06f,.02f,glow(ice),20);
        }
        for(float sign:{-1.f,1.f}){
            V a=sign*.32f*X+Z*(top+.22f),b=sign*3.46f*X-Z*.98f;
            rod(a,b,.087f,polished(steel));
            rod(a-Y*.108f,b-Y*.108f,.017f,glow(ice));
            rod(a,a+Z*.83f,.066f,polished(steel));
        }
        ring(Z*(top+1.05f),Z,.326f,.065f,glow(aqua),36);
        for(int j=0;j<=5;j++){
            float x=(2*j-5)*dx;
            block(x*X+Z*(floor+1.099f),.097f,.56f,2.2f,polished(steel));
            disc(x*X+Z*(floor+2.211f),Z,.118f,.072f,polished(copper),22);
        }
        block(Z*(floor-.112f),7.37f,.74f,.218f,polished(navy));
        for(int k=0;k<5;k++){
            V p=X*((2*k-4)*dx)+floor*Z;
            V c=k==2?gold:aqua;
            rod(p-.57f*X-.38f*Y,p+.57f*X-.38f*Y,.027f,glow(c));
            number(p-.557f*Z,.371f,std::to_string(landed[k]),c);
            if(k==2&&t>12){
                flare(p+Z,gold*(.19f*step(12,13,t)),1.37f);
                for(int i=0;i<6;i++){
                    float pulse=sat(1-abs(t-12.46f-i*.46f)*2.3f);
                    if(pulse>0)ring(p+Z*(2*i+1)*rad,Y,.20f,.029f*pulse,glow(ivory),20);
                }
            }
        }
    }
};
}
