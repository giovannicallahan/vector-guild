/* Offline demonstrations with English narration. Timing in seconds. Keep cues as readable text
   so they can be scaled, translated or read independently of the moving image. */
window.MCReels = [
  {
    id: 'orbit', title: 'Two laps to one', realm: 'mech', lesson: 'q39',
    seconds: 16, src: 'films/orbit.mp4', poster: 'films/orbit.webp',
    cues: [
      [0, 'Both start at white marks. Who returns first?'],
      [4, 'Blue travels faster on a shorter path.'],
      [8, 'Blue finishes a lap. Gold is only halfway around.'],
      [12, 'At 1.59 times the radius, gold takes twice as long.']
    ]
  },
  {
    id: 'gears', title: 'Count the teeth', realm: 'machines', lesson: 'v1',
    seconds: 16, src: 'films/gears.mp4', poster: 'films/gears.webp',
    cues: [
      [0, 'The small gear has 12 teeth. Its partner has 24.'],
      [4, 'Meshing teeth turn the gears in opposite directions.'],
      [8, 'One turn moves 12 teeth. The large gear turns halfway.'],
      [12, 'Two turns of the small gear drive one full turn.']
    ]
  },
  {
    id: 'triangle', title: 'Three right angles', realm: 'topo', lesson: 'q31',
    seconds: 16, src: 'films/triangle.mp4', poster: 'films/triangle.webp',
    cues: [
      [0, 'Follow the equator a quarter of the way around.'],
      [4, 'Turn north. Follow a meridian to the pole.'],
      [8, 'Turn 90 degrees and head back to the start.'],
      [12, 'Three right angles on a sphere add to 270 degrees.']
    ]
  },
  {
    id: 'freefall', title: 'A race to the ground', realm: 'mech', lesson: 'q12',
    seconds: 16, src: 'films/freefall.mp4', poster: 'films/freefall.webp',
    cues: [
      [0, 'Drop one ball. Launch the other straight sideways.'],
      [4, 'Without air resistance, both fall at the same rate.'],
      [8, 'Marks every fifth of a second show them speeding up.'],
      [12, 'Both fall 4.9 meters in one second.']
    ]
  },
  {
    id: 'splitter', title: 'Where the atoms go', realm: 'chem', lesson: 'v10',
    seconds: 16, src: 'films/splitter.mp4', poster: 'films/splitter.webp',
    cues: [
      [0, 'Two water molecules contain four hydrogen and two oxygen atoms.'],
      [4, 'Splitting water takes energy. Follow the atoms as they regroup.'],
      [8, 'Oxygen makes one pair. Hydrogen makes two pairs.'],
      [12, 'We get two hydrogen molecules and one oxygen molecule.']
    ]
  },
  {
    id: 'harmonics', title: 'Where the string stands still', realm: 'waves', lesson: 'q13',
    seconds: 16, src: 'films/harmonics.mp4', poster: 'films/harmonics.webp',
    cues: [
      [0, 'One loop vibrates between two fixed ends.'],
      [4, 'Two loops meet at a still point called a node.'],
      [8, 'Three loops have two nodes between the ends.'],
      [12, 'The bottom string vibrates three times as fast as the top.']
    ]
  },
  {
    id: 'transit', title: 'A shadow in the starlight', realm: 'exoplanets', lesson: 'v1',
    seconds: 16, src: 'films/transit.mp4', poster: 'films/transit.webp',
    cues: [
      [0, 'The star starts at full brightness. Follow the green trace.'],
      [4, 'The planet crosses in front. Brightness drops to 96 percent.'],
      [8, 'On this evenly lit star, that means four percent coverage.'],
      [12, 'A dip like this can reveal a planet.']
    ]
  },
  {
    id: 'shortcut', title: 'The five-unit shortcut', realm: 'found', lesson: 'q20',
    seconds: 16, src: 'films/shortcut.mp4', poster: 'films/shortcut.webp',
    cues: [
      [0, 'The two beacons are four spaces apart horizontally.'],
      [4, 'Climb three more spaces. The bent route takes seven.'],
      [8, 'A direct cable forms the right triangle’s longest side.'],
      [12, 'Four squared plus three squared gives 25. Its length is five.']
    ]
  },
  {
    id: 'wheel', title: 'One turn on the track', realm: 'geometry', lesson: 'v10',
    seconds: 16, src: 'films/wheel.mp4', poster: 'films/wheel.webp',
    cues: [
      [0, 'The gold dot touches the track. The radius is one meter.'],
      [4, 'Watch the rim roll along the track without slipping.'],
      [8, 'Halfway around, the axle has traveled pi meters.'],
      [12, 'One full turn covers the circumference, about 6.28 meters.']
    ]
  },
  {
    id: 'contours', title: 'Turn a mountain into a map', realm: 'calc3', lesson: 'q12',
    seconds: 16, src: 'films/contours.mp4', poster: 'films/contours.webp',
    cues: [
      [0, 'How can a flat map show two peaks?'],
      [4, 'Trace the hillside at one fixed height.'],
      [8, 'Repeat at equal height intervals. The loops split above the saddle.'],
      [12, 'From above, close contour lines reveal steep slopes.']
    ]
  },
  {
    id: 'flip', title: 'Flip a qubit twice', realm: 'qubits', lesson: 'v7',
    seconds: 16, src: 'films/flip.mp4', poster: 'films/flip.webp',
    cues: [
      [0, 'This qubit starts with a 25 percent chance of one.'],
      [4, 'An X gate turns the arrow halfway around the horizontal axis.'],
      [8, 'The chance of measuring one rises to 75 percent.'],
      [12, 'A second X gate restores the original chances.']
    ]
  },
  {
    id: 'binomial', title: 'Six paths to the middle', realm: 'prob', lesson: 'q20',
    seconds: 16, src: 'films/binomial.mp4', poster: 'films/binomial.webp',
    cues: [
      [0, 'Each ball turns left or right at four pegs.'],
      [4, 'Four independent, fair choices give 16 equally likely routes.'],
      [8, 'Two right turns and two left turns reach the middle.'],
      [12, 'Six routes out of 16 give a 37.5 percent chance.']
    ]
  },
  {
    id: 'thrusters', title: 'Two pushes, one result', realm: 'la', lesson: 'q01',
    seconds: 16, src: 'films/thrusters.mp4', poster: 'films/thrusters.webp',
    cues: [
      [0, 'Blue pushes three units along the first axis.'],
      [4, 'Gold adds two along the second axis and one upward.'],
      [8, 'Slide gold to blue’s tip. Keep its length and direction.'],
      [12, 'The green sum has components three, two and one.']
    ]
  },
  {
    id: 'discs', title: 'A cone, slice by slice', realm: 'calc2', lesson: 'q10',
    seconds: 16, src: 'films/discs.mp4', poster: 'films/discs.webp',
    cues: [
      [0, 'Spin a right triangle around one leg to make a cone.'],
      [4, 'Each disc uses the radius halfway through its slice.'],
      [8, 'Multiply each disc’s area by its thickness. Add the volumes.'],
      [12, 'The sum approaches one third of base area times height.']
    ]
  },
  {
    id: 'helix', title: 'An ion takes a spiral path', realm: 'em', lesson: 'q31',
    seconds: 16, src: 'films/helix.mp4', poster: 'films/helix.webp',
    cues: [
      [0, 'A positive ion moves across a uniform magnetic field.'],
      [4, 'Magnetic force bends its path without changing its speed.'],
      [8, 'Launch again, adding motion along the field.'],
      [12, 'The path becomes a helix with the same radius.']
    ]
  },
  {
    id: 'telescope', title: 'Bend starlight twice', realm: 'telescopes', lesson: 'v1',
    seconds: 16, src: 'films/telescope.mp4', poster: 'films/telescope.webp',
    cues: [
      [0, 'Nearly parallel rays from a distant star enter the telescope.'],
      [4, 'The curved mirror sends them back toward a focus.'],
      [8, 'A flat mirror turns the beam toward the eyepiece.'],
      [12, 'Doubling the clear mirror diameter collects four times the light.']
    ]
  },
  {
    id: 'bridge', title: 'Build a bridge bay by bay', realm: 'structures', lesson: 'v1',
    seconds: 16, src: 'films/bridge.mp4', poster: 'films/bridge.webp',
    cues: [
      [0, 'Watch one side of the bridge. Two posts frame one bay.'],
      [4, 'The next bay shares a post with the first.'],
      [8, 'Each new bay adds just one post.'],
      [12, 'Four bays need five posts on this side.']
    ]
  },
  {
    id: 'reach', title: 'How far can the arm reach?', realm: 'robotics', lesson: 'v10',
    seconds: 16, src: 'films/reach.mp4', poster: 'films/reach.webp',
    cues: [
      [0, 'The robot has two links, three units and two units long.'],
      [4, 'Stretch them straight. Their lengths add to five.'],
      [8, 'Fold the short link back. Now subtract two from three.'],
      [12, 'The tip can reach from one unit out to five.']
    ]
  },
  {
    id: 'turbine', title: 'Twice the blade, four times the sweep', realm: 'renewables', lesson: 'v7',
    seconds: 16, src: 'films/turbine.mp4', poster: 'films/turbine.webp',
    cues: [
      [0, 'A wind turbine blade sweeps out a circle.'],
      [4, 'Its length from the hub sets the radius.'],
      [8, 'Double the radius. The sweep doubles in width and height.'],
      [12, 'That gives four times the area to catch the wind.']
    ]
  },
  {
    id: 'clipping', title: 'When the peaks flatten', realm: 'audio', lesson: 'v13',
    seconds: 16, src: 'films/clipping.mp4', poster: 'films/clipping.webp',
    cues: [
      [0, 'This recorder can capture peaks up to five units.'],
      [4, 'Turning up the gain raises the signal’s peaks to eight.'],
      [8, 'The recorder cuts off everything above five. That’s clipping.'],
      [12, 'Each peak loses three units and takes on a flat top.']
    ]
  },
  {
    id: 'printer', title: 'Print a tower of layers', realm: 'fabrication', lesson: 'v1',
    seconds: 16, src: 'films/printer.mp4', poster: 'films/printer.webp',
    cues: [
      [0, 'The printer builds a sleeve one layer at a time.'],
      [4, 'Each layer adds a quarter of a millimeter.'],
      [8, 'Four layers make one millimeter. We need two.'],
      [12, 'Eight equal layers take us to the target height.']
    ]
  },
  {
    id: 'fault', title: 'Find the broken stripe', realm: 'geology', lesson: 'v10',
    seconds: 16, src: 'films/fault.mp4', poster: 'films/fault.webp',
    cues: [
      [0, 'Find the gold layer running through the rock.'],
      [4, 'The ground breaks. The two sides slide past each other.'],
      [8, 'Match the gold stripe on either side of the fault.'],
      [12, 'The height difference measures the vertical offset, three meters here.']
    ]
  },
  {
    id: 'sonar', title: 'Sound the ocean floor', realm: 'oceans', lesson: 'v13',
    seconds: 16, src: 'films/sonar.mp4', poster: 'films/sonar.webp',
    cues: [
      [0, 'A sound pulse travels from the boat to the seabed.'],
      [4, 'Here sound travels 1,500 meters each second.'],
      [8, 'The echo returns after two seconds. That’s 3,000 meters traveled.'],
      [12, 'Half that distance gives the depth, 1,500 meters.']
    ]
  },
  {
    id: 'bakery', title: 'One last bun', realm: 'kitchen', lesson: 'v13',
    seconds: 16, src: 'films/bakery.mp4', poster: 'films/bakery.webp',
    cues: [
      [0, 'Thirteen buns need baking. A tray holds six.'],
      [4, 'Six buns fill the first tray.'],
      [8, 'Another six fill the second. One bun is left.'],
      [12, 'That last bun needs a third tray.']
    ]
  },
  {
    id: 'dice', title: 'Six ways to roll seven', realm: 'arcade', lesson: 'v10',
    seconds: 16, src: 'films/dice.mp4', poster: 'films/dice.webp',
    cues: [
      [0, 'Two fair dice have 36 equally likely ordered outcomes.'],
      [4, 'For a total of seven, one needs six.'],
      [8, 'Swapping colors counts separately. Try every blue face in turn.'],
      [12, 'Six pairs give seven. That’s one chance in six.']
    ]
  },
  {
    id: 'rover', title: 'A turn changes forward', realm: 'robots', lesson: 'v4',
    seconds: 16, src: 'films/rover.mp4', poster: 'films/rover.webp',
    cues: [
      [0, 'Look down the course from behind the rover.'],
      [4, 'Forward takes it two squares up the map.'],
      [8, 'Turn right in place. The rover stays on its square.'],
      [12, 'Now three steps forward take it three squares right.']
    ]
  },
  {
    id: 'sailing', title: 'Three hours under sail', realm: 'sailing', lesson: 'v1',
    seconds: 16, src: 'films/sailing.mp4', poster: 'films/sailing.webp',
    cues: [
      [0, 'The boat holds six kilometers per hour in calm water.'],
      [4, 'After one hour, the boat has sailed six kilometers.'],
      [8, 'After two hours, it has sailed twelve kilometers.'],
      [12, 'Three hours at that speed cover eighteen kilometers.']
    ]
  },
  {
    id: 'folds', title: 'How many layers?', realm: 'folds', lesson: 'v1',
    seconds: 16, src: 'films/folds.mp4', poster: 'films/folds.webp',
    cues: [
      [0, 'Start with one sheet. Fold it in half.'],
      [4, 'Now two layers overlap. Fold the stack again.'],
      [8, 'Four layers fit into a quarter of the original area.'],
      [12, 'A third fold doubles the count again, to eight.']
    ]
  },
  {
    id: 'hanoi', title: 'Seven moves across the towers', realm: 'towers', lesson: 'v1',
    seconds: 16, src: 'films/hanoi.mp4', poster: 'films/hanoi.webp',
    cues: [
      [0, 'Move one disk at a time. Smaller disks go on top.'],
      [4, 'Park the two small disks on the middle post.'],
      [8, 'The largest disk can now slide onto the empty post.'],
      [12, 'Rebuild the stack above it. Three disks take seven moves.']
    ]
  },
  {
    id: 'seasons', title: 'Why summer days last longer', realm: 'seasons', lesson: 'v1',
    seconds: 16, src: 'films/seasons.mp4', poster: 'films/seasons.webp',
    cues: [
      [0, 'Follow the gold latitude as the planet turns.'],
      [4, 'Tilted toward the star, more of that circle gets daylight.'],
      [8, 'Half an orbit later, the same hemisphere tilts away.'],
      [12, 'The circle spends longer in darkness. Winter days are shorter.']
    ]
  },
  {
    id: 'pulsar', title: 'A lighthouse among the stars', realm: 'pulsars', lesson: 'v1',
    seconds: 16, src: 'films/pulsar.mp4', poster: 'films/pulsar.webp',
    cues: [
      [0, 'A spinning neutron star sweeps a narrow beam through space.'],
      [4, 'Our receiver sees one pulse each time the beam passes.'],
      [8, 'Four seconds separate pulses. That’s one full rotation.'],
      [12, 'One rotation every four seconds means a quarter turn per second.']
    ]
  },
  {
    id: 'comet', title: 'Measure a comet’s orbit', realm: 'comets', lesson: 'v1',
    seconds: 16, src: 'films/comet.mp4', poster: 'films/comet.webp',
    cues: [
      [0, 'At perihelion the comet passes two units from the Sun.'],
      [4, 'The Sun sits at one focus of this ellipse.'],
      [8, 'At aphelion the comet is six units from the Sun.'],
      [12, 'Together those distances span eight units. The semimajor axis is four.']
    ]
  }
];
