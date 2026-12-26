/* Each page of the navigator has five independently movable galaxies.
   Keys are also the permanent bookmark / save IDs. Never infer them from labels. */
(function(w){
  'use strict';
  const pages=['Core','Applied','Beyond'];
  const extensions={
    chance:['samples','forecast','arcade','quality','trials','walks'],
    science:['relativity','acoustics','units'],
    proof:['robots','loops','queues','pixels','tables','automata'],
    quantum:['atoms','spin','tunnel','pairs','spectra']
  };
  const galaxies=[
    ['space','Space','Look through the telescope and plan a deep-space expedition',
      ['telescopes','exoplanets','moon','rockets','satellites','stars','galaxies','pulsars','comets','cosmology']],
    ['tech','Technology','Build an instrument and interpret what it measures',
      ['sensors','imaging','audio','flight','fabrication','solar','screens','optics','signals','batteries']],
    ['earth','Earth & sky','Read the weather and map a changing planet',
      ['weather','geology','oceans','navigation','planets','clouds','glaciers','climate','maps','coasts']],
    ['everyday','Everyday math','Take a shortcut at home, at the market or on the field',
      ['kitchen','scale','arena','clocks','market','garden','tailor','pantry','home','schedule']],
    ['engineering','Engineering','Build a machine and discover how its parts work together',
      ['machines','structures','materials','robotics','renewables','gears','trusses','hydraulics','motors','assembly']],
    ['creative','Art & sound','Compose patterns, fold paper and explore perspective',
      ['folds','patterns','perspective','rhythm','harmony','mosaics','stencils','colour','animation','sculpture']],
    ['digital','Computing','See the decisions behind everyday computing',
      ['storage','compression','search','graphics','network','fractals','sorting','stacks','learning','spreadsheets']],
    ['habitats','Wild Earth','Explore forests, waterways and wildlife in the field',
      ['forests','wildlife','rivers','parks','seasons','wetlands','reefs','dunes','migration','canopy']],
    ['puzzles','Puzzles','Find the rule and test a winning strategy',
      ['tiles','balance','squares','towers','matches','kennel','mazes','moves','pyramids','parity']],
    ['travel','Transport','Chart routes over land and sea',
      ['sailing','rail','cities','survey','logistics','cycling','metro','canals','harbor','routes']]
  ];
  const colours=['#8cdeff','#deb8ff','#ffbd89','#82f5e6','#ffb6e9',
    '#ffce91','#87e2ff','#93f5d4','#ffb9ad','#d4bbff',
    '#ffabbf','#92bdff','#c5f19c','#ffe38c','#8ef7f7'];
  // The existing themed playlists stay intact. Give related subjects a
  // matching soundtrack without duplicating the audio in offline installs.
  const music={space:'science',tech:'proof',earth:'science',everyday:'chance',engineering:'math',
    creative:'quantum',digital:'proof',habitats:'science',puzzles:'chance',travel:'math'};
  function extend(original){
    return original.map(([id,name,desc,ids])=>[id,name,desc,ids.concat(extensions[id]||[])]).concat(galaxies);
  }
  // Silhouettes and framing for the ten additional terrain shaders. The
  // half-width includes any rings or moons, so the map stays tappable.
  const terrain=[
    ['Golden dunes and windblown clouds',1.16, .99],
    ['Copper cities and luminous circuit traces',1.23, .96],
    ['A turquoise ocean under spiral storms',1.22, .97],
    ['A coral giant with pearl rings',1.77, .75],
    ['Basalt, iron seams and an orbital yard',1.54, .83],
    ['Opalescent bands and swirling pigment',1.19, .98],
    ['Blue crystal and a geometric grid',1.21, .97],
    ['Mountain forests and shallow lakes',1.25, .97],
    ['An impact basin and a pair of moons',1.49, .85],
    ['Polar lights and a narrow ring',1.71, .76]
  ];
  // Keep familiar planets at their existing addresses. New survey worlds
  // have their own terrain families, daylight, weather and orbital systems.
  const skins=[
    [0,2,4,1,3,0,2,4,1,3,0,2],
    [1,3,0,2,10,7,8,12,11,13],
    [2,4,1,3,0,2,4,14,10,6],
    [3,0,2,4,6,11,8,10,13,9],
    [4,1,3,5,10,7,13,14],
    [5,8,13,2,6,4,14,11,9,1],
    [6,11,10,5,9,1,4,8,14,3],
    [7,5,14,0,13,8,11,1,12,2],
    [8,6,12,14,10,0,4,1,9,3],
    [9,5,13,11,7,6,3,2,1,4],
    [10,14,8,11,6,5,0,1,4,13],
    [11,6,9,10,4,12,5,13,3,1],
    [12,7,0,5,14,2,8,13,1,10],
    [13,8,11,6,9,12,2,14,5,4],
    [14,7,6,12,5,0,9,11,2,13]
  ];
  function appearance(i,j){
    const row=skins[i],theme=row?.[j]??(i+2*j)%5;
    // Keep the original seed for the 30 familiar planets. Give every
    // added world a stable terrain seed independent of the other galaxies.
    const familiar=[12,4,7,4,3];
    const variant=j<familiar[i]?Math.floor(j/5):j===0?0:1+i*12+j;
    return {theme,variant};
  }
  w.MCSectors={pages,colours,music,extend,terrain,appearance,galaxies};
})(window);
