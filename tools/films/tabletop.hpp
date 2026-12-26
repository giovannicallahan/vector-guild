#pragma once
#include "industry.hpp"
namespace stage {
struct Tabletop:Industry{
    using Industry::Industry;
    // Each rectangular patch belongs to the original uncut sheet. The fold
    // axes stay on the upper face of the current stack to avoid interpenetration.
    void folds(float t){
        float first=step(1.32f,4,t),second=step(5.09f,8,t),third=step(9.61f,12.86f,t);
        float expand=step(13.14f,15.39f,t);
        float zoom=step(3.75f,13.31f,t);
        V focus=-1.5f*first*X+.75f*third*X-second*Y+(.37f+.23f*expand)*Z;
        view(.24f+.42f*zoom,lerp(.99f,.6f,zoom)-.223f*expand,lerp(6.94f,4.32f,zoom),focus);
        constexpr float thick=.055f;
        V colors[]={rgb(0xf2b96c),rgb(0xffe6a8),rgb(0xeb894e),rgb(0xf9d394),
                    rgb(0xffc56e),rgb(0xffe6a8),rgb(0xec986c),rgb(0xffdb8e)};
        for(int i=0;i<4;i++)for(int j=0;j<2;j++){
            V p={-2.25f+i*1.5f,-1.f+2*j,.5f*thick};
            V u=X,v=Y,n=Z;
            auto foldAbout=[&](V pivot,V axis,float angle){
                p=pivot+rotate(p-pivot,axis,angle);
                u=rotate(u,axis,angle);v=rotate(v,axis,angle);n=rotate(n,axis,angle);
            };
            if(i>=2)foldAbout(thick*Z,Y,-PI*first);
            if(j)foldAbout(2*thick*Z,X,PI*second);
            if(i==0||i==3)foldAbout(-1.5f*X+4*thick*Z,Y,PI*third);
            p.z+=expand*.114f*(p.z/thick-.5f);
            V a=u*.748f,b=v*.998f,z=n*(thick*.47f);
            V c=colors[i+4*j];
            box(p,a,b,z,Mat(c,.038f,.63f));
            for(float side:{-1.f,1.f}){
                V edge=side*z;
                rod(p-a-b+edge,p+a-b+edge,.007f,glow(c*.65f),6);
                rod(p+a-b+edge,p+a+b+edge,.007f,glow(c*.65f),6);
            }
        }
        auto guide=[&](V p,V q){dots(p+.017f*Z,q+.017f*Z,24,.018f,Mat(ink));};
        if(t<1.5f)guide(V{0,-2,thick},V{0,2,thick});
        if(t>4&&t<5.24f)guide(V{-3,0,2*thick},V{0,0,2*thick});
        if(t>8&&t<9.83f)guide(V{-1.5f,-2,4*thick},V{-1.5f,0,4*thick});
        int layers=t>=12.86f?8:t>=8?4:t>=4?2:1;
        indicator(cam.local(.671f*cam.height,.013f*cam.height),.102f*cam.height,std::to_string(layers),ice);
    }

    void hanoiDisc(V p,int size){
        float r=.567f+.225f*size;
        V color=size==0?gold:size==1?pink:aqua;
        // Cross-section of an annular disk, leaving clearance for the peg.
        const float radii[]={.137f,.137f,.174f,r-.063f,r,r,r-.063f,.174f,.137f};
        const float heights[]={-.11f,.117f,.148f,.148f,.09f,-.091f,-.15f,-.15f,-.11f};
        for(int j=0;j<8;j++){
            patch(74,1,[&](float a,float b){
                int k=j+int(b);
                V d=polar(TAU*a);
                V norm=(d*(heights[j]-heights[j+1])+Z*(radii[j+1]-radii[j])).unit();
                return point(p+d*radii[k]+Z*heights[k],norm,Mat(color*.83f,.34f,.21f));
            });
        }
        ring(p,Z,r,.019f,glow(color),80,6);
        ring(p+.149f*Z,Z,r-.146f,.011f,polished(ice),72,6);
        ring(p+.151f*Z,Z,.192f,.012f,polished(steel),44);
    }
    void hanoi(float t){
        view(.237f-.416f*step(0,16,t),.324f+.102f*sin(t*.36f),5.64f,-.063f*Z);
        const int move[][2]={{0,2},{0,1},{2,1},{0,2},{1,0},{1,2},{0,2}};
        const float times[]={.76f,3.01f,5.28f,8.f,10.35f,12.1f,13.88f,15.79f};
        vector<int> posts[]={{2,1,0},{},{}};
        float ground=-1.41f;
        auto center=[&](int post){return (post-1)*X*2.58f+Z*ground;};
        block(Z*(ground-.219f),7.91f,2.38f,.435f,polished(enamel));
        block(Z*(ground-.151f)-1.197f*Y,7.52f,.029f,.038f,glow(aqua));
        for(int i=0;i<3;i++){
            V p=center(i);
            disc(p,Z,1.128f,.073f,carbon,72);
            ring(p+.037f*Z,Z,1.074f,.021f,glow(ice),76);
            bevel(p+Z*.949f,Z,.107f,1.891f,.039f,polished(steel),26);
            disc(p+Z*1.78f,Z,.111f,.064f,glow(gold),26);
        }
        int done=0;
        auto slot=[&](int col,int row){return center(col)+Z*(.19f+row*.31f);};
        for(int j=0;j<7;j++){
            if(t<times[j])break;
            int from=move[j][0],to=move[j][1],disk=posts[from].back();
            posts[from].pop_back();
            float duration=times[j+1]-times[j];
            float u=ramp(times[j],times[j]+duration*.93f,t);
            if(u>=1){
                posts[to].push_back(disk);
                done++;
                continue;
            }
            V a=slot(from,int(posts[from].size())),b=slot(to,int(posts[to].size()));
            V p=lerp(a,b,step(.30f,.70f,u));
            p.z=lerp(a.z,1.19f,step(0,.30f,u));
            p.z=lerp(p.z,b.z,step(.70f,1,u));
            hanoiDisc(p,disk);
            break;
        }
        for(int j=0;j<3;j++)
            for(int k=0;k<int(posts[j].size());k++)hanoiDisc(slot(j,k),posts[j][k]);
        for(int j=0;j<7;j++){
            V p=cam.local((j-3)*.625f,2.08f);
            number(p,.266f,std::to_string(j+1),j<done?ivory:steel*.72f);
            if(j<done)rod(p-.16f*cam.right-.277f*cam.up,p+.16f*cam.right-.277f*cam.up,.019f,glow(mint));
        }
    }

    void bun(V p,float spin,float squash){
        // Two scored grooves, toasted crust, and small raised sesame seeds.
        auto local=[&](float u,float v){
            float a=TAU*u,latitude=PI*(v-.5f);
            V d=polar(a+spin);
            V n=d*cos(latitude)+Z*sin(latitude);
            return n;
        };
        patch(48,24,[&](float u,float v){
            V n=local(u,v);
            V tangent=polar(spin);
            float x=n.dot(tangent);
            float slash=std::exp(-sq((abs(x)-.33f)/.083f))*step(.43f,.74f,n.z);
            V c=lerp(rgb(0xe29b55),rgb(0xbc5317),step(.06f,.96f,n.z));
            c=lerp(c,rgb(0xffdf95),slash*.76f);
            V q={n.x*.492f/squash,n.y*.492f/squash,(n.z*.354f-.034f*slash)*squash};
            return point(p+q,n,Mat(c,.28f,.25f));
        });
        for(int k=0;k<10;k++){
            float u=hash(k,15),v=.76f+.18f*hash(k,23);
            V n=local(u,v),d=polar(TAU*u+spin);
            if(abs(abs(n.dot(polar(spin)))-.33f)<.107f)continue;
            V q=p+V{.497f*n.x/squash,.497f*n.y/squash,.358f*n.z*squash};
            rod(q-.031f*d,q+.031f*d,.013f,ivory,6);
        }
    }
    void bakery(float t){
        float pan=step(1.42f,4.17f,t);
        view(.11f-.18f*step(2,13,t),1.116f+.202f*pan,lerp(5.36f,6.23f,pan),Z*.15f+Y*lerp(5.43f,0,pan));
        // Full prep board at the opening, with all thirteen rolls visible.
        for(int j=-5;j<=9;j++){
            V c=Y*j-.196f*Z;
            V wood=lerp(rgb(0x412433),rgb(0x764231),hash(j,1));
            block(c,14,.99f,.237f,Mat(wood,.06f,.29f));
            for(int i=0;i<7;i++){
                V p=Y*(j-.48f+.96f*hash(j,i))-.074f*Z;
                wire([&](float f){return p+X*(14*f-7)+Y*(.055f*sin(4*PI*f+i)+.027f*cos(21*f-j));},
                     .0066f,glow(wood*.77f),46,4,Z);
            }
        }
        block(Y*5.56f,6.49f,3.71f,.074f,Mat(rgb(0xb76d41),.02f,.41f));
        for(int i=0;i<3;i++){
            V center=X*((i-1)*2.96f);
            block(center,2.676f,3.99f,.123f,polished(steel));
            block(center+.061f*Z,2.48f,3.79f,.019f,Mat(rgb(0xc8a877),.01f,.42f));
            for(float side:{-1.f,1.f}){
                block(center+side*X*1.311f+.14f*Z,.093f,4.04f,.207f,polished(navy));
                block(center+side*Y*1.969f+.14f*Z,2.65f,.093f,.207f,polished(navy));
                for(float s:{-1.f,1.f}){
                    V p=center+side*X*1.31f+s*Y*1.97f+Z*.24f;
                    ball(p,.056f,polished(copper),12);
                }
            }
            for(int j=0;j<6;j++){
                V q=center+X*((j%2?.59f:-.59f))+Y*((j/2-1)*1.18f)+Z*.079f;
                ring(q,Z,.487f,.013f,Mat(rgb(0x916641),.1f),36,6);
            }
            int ready=i==0?6:i==1?12:13;
            if(t>(ready==6?6.94f:ready==12?10.78f:13.83f))
                indicator(center-2.491f*Y,.309f,i<2?"6":"1",ivory);
        }
        for(int i=0;i<13;i++){
            int tray=i/6,j=i%6;
            V from={(i%5-(i>=10?1:2))*1.22f,4.46f+(i/5)*1.15f,.39f};
            V to={(tray-1)*2.96f+(j%2?.59f:-.59f),(j/2-1)*1.18f,.423f};
            // Back rows leave the prep board later. Each column remains
            // separated while its buns travel between the two tables.
            float begin=i<6?2.64f+i*.576f:i<12?6.62f+(i-6)*.572f:12.06f;
            float u=ramp(begin,begin+1.32f,t);
            V p=lerp(from,to,ease(u))+Z*(3.22f*u*(1-u));
            float scale=1-.064f*std::exp(-sq((t-begin-1.34f)*14.f));
            if(u<.01f||u>.99f)
                disc(V{p.x,p.y,u<.01f?.044f:.083f},Z,.488f,.008f,Mat(rgb(0x8d5737),0,.22f),40);
            bun(p,hash(i,31)*1.44f-.74f,scale);
        }
    }

    // A rigid die in local coordinates. Opposite faces add to seven.
    void die(V p,int top,float roll,V color,V dot){
        const V normals[]={Z,X,Y,-Y,-X,-Z};
        V n=normals[top-1],right=perp(n),back=n.cross(right);
        auto transform=[&](V v){
            V q={v.dot(right),v.dot(back),v.dot(n)};
            return rotate(rotate(q,X,roll),Z,.35f*sin(roll));
        };
        constexpr float edge=.461f,inside=.375f;
        for(int i=0;i<6;i++){
            V a=normals[i],u=perp(a),v=a.cross(u);
            patch(8,8,[&](float s,float t){
                auto side=[&](float f){return edge*sin(PI*(f-.5f));};
                V raw=a*edge+u*side(s)+v*side(t);
                auto limit=[&](float x){return std::clamp(x,-inside,inside);};
                V core={limit(raw.x),limit(raw.y),limit(raw.z)};
                V normal=(raw-core).unit();
                return point(p+transform(core+normal*(edge-inside)),transform(normal),Mat(color,.47f,.19f));
            });
            auto pip=[&](int x,int y){
                V center=p+transform(a*(edge+.005f)+.24f*(x*u+y*v));
                disc(center,transform(a),.077f,.012f,Mat(dot,.06f,.73f),16);
            };
            int k=i+1;
            if(k%2)pip(0,0);
            if(k>1){pip(-1,1);pip(1,-1);}
            if(k>=4){pip(-1,-1);pip(1,1);}
            if(k==6){pip(-1,0);pip(1,0);}
        }
    }
    void dice(float t){
        float open=step(5.7f,9.9f,t);
        view(.26f*(1-open),.735f+.667f*open,lerp(3.73f,5.91f,open),
             lerp(V{-2.93f,.977f,.47f},O,open));
        for(int i=0;i<6;i++){
            V c=X*((i%3-1)*2.93f)+Y*(i<3?.977f:-.977f);
            if(i){
                float arrival=step(5.51f+.434f*i,7.19f+.434f*i,t);
                if(arrival<=0)continue;
                c+=(i<3?X:-Y)*(8.41f*(1-arrival));
            }
            block(c-.126f*Z,2.672f,1.73f,.214f,polished(navy));
            block(c,2.431f,1.48f,.058f,Mat(rgb(0x174b5a),.12f,.25f));
            float begin=i==0?.56f:7.14f+(i-1)*.762f;
            float time=i==0?3.06f:1.41f;
            float f=sat((t-begin)/time);
            for(int j=0;j<2;j++){
                float roll=(1-step(0,1,f))*PI*(j?1.5f:-2.f);
                float shape=abs(sin(roll))+abs(cos(roll));
                float yaw=.35f*sin(roll);
                float width=.375f*(abs(cos(yaw))+abs(sin(yaw))*shape)+.086f;
                float offset=max(.571f,width+.035f);
                float z=max(.49f+.389f*std::sin(PI*f),.121f+.375f*shape);
                V p=c+X*(j?offset:-offset)+Z*z;
                disc(p-(z-.035f)*Z,Z,.51f,.008f,Mat(ink,.04f,.74f),26);
                die(p,j?6-i:i+1,roll,j?gold:rgb(0x1569da),j?ink:ice);
            }
            if(f==1){
                V p=c-Y*.81f;
                rod(p-X*1.18f,p+X*1.18f,.025f,glow(mint));
            }
        }
    }
};
}
