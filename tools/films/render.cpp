#include "tabletop.hpp"
using namespace stage;
struct Reel {const char*name;int seed;V main,accent;void (Tabletop::*draw)(float);};
const Reel reels[]={
    {"dice",29,rgb(0x6a72c4),rgb(0xba6492),&Tabletop::dice},
    {"bakery",30,steel,ice,&Tabletop::bakery},
    {"folds",31,rgb(0x4a6aaf),rgb(0xa7633a),&Tabletop::folds},
    {"hanoi",32,rgb(0x627ae1),rgb(0x20a6bb),&Tabletop::hanoi},
    {"reach",25,rgb(0x45938f),rgb(0x835fad),&Tabletop::reach},
    {"clipping",26,rgb(0x3683c5),rgb(0xb85b87),&Tabletop::clipping},
    {"printer",27,rgb(0x3579cc),rgb(0x7648b8),&Tabletop::printer},
    {"rover",28,rgb(0x7336b6),rgb(0xb35573),&Tabletop::rover},
    {"sailing",20,steel,ice,&Tabletop::sailing},
    {"bridge",21,steel,ice,&Tabletop::bridge},
    {"turbine",22,steel,ice,&Tabletop::turbine},
    {"fault",23,steel,ice,&Tabletop::fault},
    {"sonar",24,steel,ice,&Tabletop::sonar},
    {"comet",17,rgb(0xd15f69),rgb(0x513692),&Tabletop::comet},
    {"pulsar",18,rgb(0x2c6fe0),rgb(0x842f99),&Tabletop::pulsar},
    {"seasons",19,rgb(0x177ea5),rgb(0xaa7363),&Tabletop::seasons},
    {"binomial",12,indigo,rgb(0x5f3986),&Tabletop::binomial},
    {"thrusters",13,rgb(0x532ab2),rgb(0x326eb4),&Tabletop::thrusters},
    {"shortcut",14,rgb(0x2f87a6),rgb(0x806daf),&Tabletop::shortcut},
    {"contours",15,rgb(0x5c29b3),rgb(0x7badb5),&Tabletop::contours},
    {"discs",16,rgb(0x975bc2),rgb(0xb74c6f),&Tabletop::discs},
    {"wheel",8,rgb(0xd46b40),rgb(0x7b67dc),&Tabletop::wheel},
    {"gears",9,rgb(0x459370),rgb(0x6dabe6),&Tabletop::gears},
    {"freefall",10,rgb(0x426399),rgb(0xb2626c),&Tabletop::freefall},
    {"harmonics",11,rgb(0x1b798d),rgb(0x726dbf),&Tabletop::harmonics},
    {"telescope",4,rgb(0x5f368b),rgb(0xf99257),&Tabletop::telescope},
    {"splitter",5,rgb(0x287b9f),rgb(0x6738ad),&Tabletop::splitter},
    {"flip",6,indigo,lilac,&Tabletop::flip},
    {"helix",7,rgb(0xb33b45),indigo,&Tabletop::helix},
    {"orbit",1,rgb(0x246fa9),indigo,&Tabletop::orbit},
    {"triangle",2,indigo,rgb(0x70aed7),&Tabletop::triangle},
    {"transit",3,rgb(0x4d86ec),lilac,&Tabletop::transit},
};

int main(int argc,char**argv){
    if(argc<7){fprintf(stderr,"Usage: render FILM WIDTH SUPERSAMPLING FPS FIRST_FRAME FRAME_COUNT\n");return 2;}
    int w=atoi(argv[2]),aa=atoi(argv[3]),fps=atoi(argv[4]),first=atoi(argv[5]),count=atoi(argv[6]);
    for(auto &r:reels)if(std::string(argv[1])==r.name){
        Tabletop scene(w,w*9/16,aa);
        scene.cosmos(r.seed,r.main,r.accent);
        for(int i=first;i<first+count;i++){
            (scene.*r.draw)(float(i)/fps);
            scene.render();
            if(fwrite(scene.out.data(),1,scene.out.size(),stdout)!=scene.out.size())return 1;
        }
        return 0;
    }
    fprintf(stderr,"Unknown film %s\n",argv[1]);return 2;
}
