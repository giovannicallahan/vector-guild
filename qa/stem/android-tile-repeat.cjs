/* Offline diagnostic for the 1080 × 2400 API 36 Ecology/Physiology test.
   Pass the original Android screencaps, not the gallery thumbnails. */
'use strict';
const {spawnSync}=require('node:child_process');
const path=require('node:path'),A=require('node:assert/strict');
const args=process.argv.slice(2);
const reproduce=args[0]==='--expect-repeat';
if(reproduce)args.shift();
if(!args.length)throw Error('Pass one or more 1080 x 2400 test frames');
for(const input of args){
 const result=spawnSync(process.env.FFMPEG||'ffmpeg',['-nostdin','-v','error','-i',path.resolve(input),'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{maxBuffer:12*1024**2});
 if(result.error)throw result.error;
 A.equal(result.status,0,result.stderr.toString());
 const pixels=result.stdout;
 A.equal(pixels.length,1080*2400*3);
 function match(dy,begin,end,letters=false){
   let hits=0,count=0;
   const delta=dy*1080*3;
   for(let y=begin;y<=end;y++)for(let x=55;x<=1024;x++){
     const k=(y*1080+x)*3;
     // The nav has translucent dark areas. Compare its bright glyphs.
     if(letters&&(pixels[k+1]<=188||pixels[k+2]<=140))continue;
     count++;
     if([0,1,2].every(i=>Math.abs(pixels[k+i]-pixels[k+i+delta])<=(letters?8:1)))hits++;
   }
   A.ok(count>1500,'Insufficient reference pixels for '+input);
   return hits/count;
 }
 // Compare the top of the picture to the area beneath it. Check
 // the navigation too, using only the brighter title, icon and navigation text.
 const diagram=match(574,1158,1294),header=match(574,156,424,true);
 const duplicate=diagram>.75||header>.75;
 console.log(path.basename(path.dirname(input)),path.basename(input),{diagram:+diagram.toFixed(5),header:+header.toFixed(5),duplicate});
 if(reproduce!==duplicate)process.exitCode=1;
}
