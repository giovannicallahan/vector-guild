/* Cross-planet routes are views of existing missions. The stars are always
   read from the save, including after a restore or a solve outside a trail. */
(function(w){
  'use strict';
  const plans=[
    ['eclipse','Find a hidden world','Bring a telescope online. Then catch a dip in starlight and check it with a second instrument.','telescopes1 exoplanets1 astro6'],
    ['festival','Run the night market','Stock your stall, plan the baking and get everyone through the gates.','market1 kitchen5 queues5'],
    ['lunar','Catch the lunar shuttle','Launch from the rail, forecast a satellite pass and budget the delay on a call to the Moon.','rockets4 satellites2 moon5'],
    ['studio','Light up a concert','Keep the beat, compare two tones and stop the sound system from clipping.','rhythm4 harmony2 audio5'],
    ['shipyard','Build a robot arm','Choose a light sheet, mesh the gears and check which tools the arm can reach.','materials1 machines1 robotics4'],
    ['water','Follow the tide','Trace water through a junction, sound the ocean floor and time a flock on the coast.','rivers5 oceans5 wildlife2'],
    ['codes','Escape the puzzle vault','Open the balance lock, restore a magic square and move the tower to release the door.','balance2 squares1 towers1'],
    ['deep','Read an ancient signal','Identify the light, mark its home galaxy and see how far the wave has stretched.','photons2 galaxies1 cosmology1'],
    ['printing','Make a replacement part','Slice a tower into layers, check the fit and send the finished pieces to their destination.','fabrication1 quality1 logistics1'],
    ['forest','Follow the Sun','Study the long days, measure a tree by its shadow and make it back before dark.','seasons1 forests3 parks2'],
    ['track','Call the championship','Rebuild the scoreboard, compare racers fairly and publish the standings.','arena1 trials2 tables3'],
    ['relay','Find a missing record','Size the archive, send a message and search the catalog without reading every row.','storage2 network1 search2'],
    ['weather','Power a sky station','Read the wind gauge, plan a glide and choose a rotor for a wind turbine.','weather5 flight4 renewables3'],
    ['starwatch','Take the night shift','Decode two stars, time a repeating pulse and measure the sweep of a comet.','stars5 pulsars1 comets1'],
    ['bridges','Cross the ravine','Make a small bridge from sticks, count the posts and design a diagonal brace.','matches1 structures1 geometry5'],
    ['echo','Test a strange sensor','Calibrate the detector, look beyond a barrier and compare two logs.','sensors1 tunnel1 pairs1'],
    ['pixels','Send a panorama','Build a wide view, crop its pixels and compress the image for transmission.','imaging6 pixels2 compression1'],
    ['spectrum','Identify the cargo','Count atoms in a sample, predict emitted light and look for the matching lines.','chem1 atoms4 spectra5'],
    ['coast','Voyage under sail','Read the water, time the trip and check the limits of the backup engine.','fluid1 sailing1 heat6'],
    ['transit','Plan the last train','Read the timetable, cross midnight and catch the shuttle on the other side.','rail4 clocks2 queues2'],
    ['drawing','Draw a moving city','Build the floor plan, move the camera and give each frame enough time to render.','cities1 perspective6 graphics6'],
    ['fair','Design a fair arcade','Predict a dice roll, check a run of games and set a fair prize.','arcade4 trials3 risk4'],
    ['art','Build a lantern','Fold a sheet, cover a panel and arrange a repeating pattern of lights.','folds1 tiles1 patterns1'],
    ['rover','Rescue a stranded rover','Read the circuit, issue a turn and decide when to stop a loop.','circuits2 robots2 loops5'],
    ['forecast','Forecast a crowd','Check who replied, make a fair comparison and smooth out the day-to-day noise.','samples2 data6 forecast2'],
    ['crater','Map a new planet','Count the impact scars, match the strata and interpolate an elevation.','planets4 geology4 survey4'],
    ['compass','Chart the festival grounds','Decode the scale, check a bearing and choose a path around the lake.','scale1 navigation2 parks1'],
    ['quanta','Read a quantum message','Predict detector counts, turn a spin analyzer and trace the two ends of a bit flip.','quantum1 spin2 qubits3'],
    ['pedals','Power a parade float','Set the pedal cadence, follow a chain of gears and tune the motor driving the lights.','cycling1 gears1 motors1'],
    ['crane','Raise the skywalk','Count the parts, brace the span with triangles and lift it into place with a hydraulic jack.','assembly1 trusses1 hydraulics1'],
    ['daylight','Keep the camera awake','Check the cloud cover, plan the camera’s working hours and save power for the night.','clouds1 solar1 batteries1'],
    ['marquee','Hang a floating sign','Space the pixels, angle a mirror and mix the beams to light a hovering sign.','screens1 optics1 colour1'],
    ['beacon','Answer a distant call','Time a signal, listen for a returning echo and measure the much faster journey of a light pulse.','signals1 acoustics1 relativity1'],
    ['excursion','Make the last connection','Check who’s on board, count the links between stops and fit the transfers into the time left.','metro1 routes1 schedule1'],
    ['marina','Bring the fleet home','Read the shoreline, bring the boat through a lock and make room on the dock.','coasts1 canals1 harbor1'],
    ['flyway','Scout a migration stop','Find the wet season, mark the rest days and look for a sunny clearing.','wetlands1 migration1 canopy1'],
    ['coral','Check a reef survey','Read a photo grid, spot-check the results and find out how often the scanner is right.','reefs1 quality4 learning5'],
    ['icefield','Track a shifting ridge','Read a contour map, follow a dune and compare it with the motion of a glacier.','maps1 dunes1 glaciers1'],
    ['station','Read the weather archive','Read two thermometers, compare a year with its usual temperature and count unusual readings.','weather2 climate1 spreadsheets5'],
    ['harvest','Share a harvest','Plan the growing rows, pack matching baskets and make a meal for the crew.','garden1 pantry3 kitchen1'],
    ['quilt','Stitch a star quilt','Allow room for a seam, position a stencil and pair up triangles to make a patchwork sky.','tailor1 stencils1 mosaics1'],
    ['gallery','Open a tiny gallery','Center a rug, count the cubes in an exhibit and check its volume in litres.','home1 sculpture1 units3'],
    ['puppy','Find the runaway pup','Identify the missing tag, retrace a dead end and follow the last footprints to the gate.','kennel1 mazes1 walks1'],
    ['neon','Unlock a neon board','Move a piece, toggle the lights and stop the dial at the right mark.','moves1 parity1 automata1'],
    ['pattern','Animate a growing pattern','Build a number pyramid, branch the tips and set the playback speed for the big reveal.','pyramids1 fractals1 animation1'],
    ['freight','Load the outbound ship','Sort the tags, unload a stack in reverse order and check both limits of the cargo bay.','sorting1 stacks1 logistics2']
  ];
  const all=plans.map(([id,title,story,plan])=>({
    id,title,story,steps:plan.split(' ').map(word=>{
      const realm=word.slice(0,-1),index=Number(word.slice(-1))-1,key='v'+(1+3*index);
      return {realm,index,key,href:'voyage.html?realm='+realm+'&mission='+key+'&trail='+id};
    })
  }));
  const get=id=>all.find(t=>t.id===id);
  function state(t,save=w.VGSave){
    const steps=t.steps.map(s=>{
      const route=w.MCVoyages[s.realm],solved=save.realm(s.realm)?.solved;
      const done=Array.isArray(solved)&&solved.includes(s.key);
      return {...s,name:route?.name||s.realm,title:route?.lessons[s.index]?.title||'',done};
    });
    const count=steps.filter(s=>s.done).length;
    return {steps,count,complete:count===steps.length,next:steps.find(s=>!s.done)};
  }
  function match(id,realm,key){
    const t=get(id);
    return t?.steps.some(s=>s.realm===realm&&s.key===key)?t:null;
  }
  w.MCStarTrails={all,get,state,match};
})(window);
