/* Six shipboard science routes. Each lesson begins with a reading, then
   changes the setting or the unknown, and ends with a multi-step check.
   Integer-scaled draws keep the answers exact on the phone keypad. */
(function (root) {
  'use strict';
  const routes = root.MCVoyages ||= {};
  const lesson = (title,tip,example,draw,givens='') => ({title,tip,example,draw,givens});
  const ask = (prompt,label,answer,solution) => ({prompt,label,answer,solution});
  const pick = (int,list) => list[int(0,list.length-1)];

  routes.chem = {
    name:'Chemistry',
    brief:'The ship has ice and a silent fuel cell. Follow the atoms from the sample tray to the recovery tank.',
    goal:'Restore the water loop and account for every lost drop.',
    lessons:[
      lesson('Read the ice sample',
        'A small number after an element counts its atoms in one molecule. Without a number, count one. A count of molecules multiplies the whole formula.',
        'Five NH₃ molecules have 5 nitrogen atoms and 5 × 3 = 15 hydrogen atoms.',
        (int,s) => {
          const n=int(7,49), m=int(6,36);
          if (!s) return ask(`The ice scanner finds ${n} H₂O molecules. How many hydrogen atoms are there?`,
            'Hydrogen atoms',2*n,`Each water molecule has two H atoms. ${n} × 2 = ${2*n}.`);
          if (s===1) return ask(`Methane in a comet sample contains ${4*n} H atoms. How many CH₄ molecules supplied them?`,
            'Methane molecules',n,`Each CH₄ has four H atoms. ${4*n} ÷ 4 = ${n} molecules.`);
          return ask(`A dust trap holds ${n} CO₂ molecules and ${m} H₂O molecules. Count all the oxygen atoms.`,
            'Oxygen atoms',2*n+m,`CO₂ contributes ${2*n} O atoms. Water adds ${m}. In total, ${2*n} + ${m} = ${2*n+m}.`);
        }),
      lesson('Weigh a molecular cargo',
        'A mole counts a fixed number of particles. Multiply moles by grams per mole for mass. Divide mass by grams per mole to go back.',
        'Using 32 g/mol for oxygen gas, 3 mol of O₂ has mass 3 × 32 = 96 g.',
        (int,s) => {
          const n=int(4,34), m=int(2,19);
          if (!s) return ask(`The condenser collects ${n} mol of water. Use 18 g/mol. What is the mass of the water?`,
            'Mass (g)',18*n,`${n} mol × 18 g/mol = ${18*n} g.`);
          if (s===1) return ask(`The scrubber captures ${22*n} g of CO₂. Use 44 g/mol. How many moles did it capture?`,
            'Amount (mol)',n/2,`${22*n} g ÷ 44 g/mol = ${n/2} mol.`);
          return ask(`A capsule has mass ${18*n+m} g full and ${m} g empty. Its only cargo is water at 18 g/mol. How many moles of water are inside?`,
            'Water (mol)',n,`Subtract the capsule. ${18*n+m} − ${m} = ${18*n} g. Divide by 18 to get ${n} mol.`);
        }),
      lesson('Tune the mineral sensor',
        'Concentration is the dissolved amount divided by the final solution volume. One mmol is a thousandth of a mole. Adding pure water leaves the salt amount fixed.',
        'Diluting 2 L at 0.5 mol/L to 4 L keeps 1 mol in the tank. Now 1 ÷ 4 = 0.25 mol/L.',
        (int,s) => {
          const n=int(2,18), v=int(3,16), factor=pick(int,[2,4,5]);
          if (!s) return ask(`The mineral tank holds ${n*v} mmol of salt in ${v} L of solution. What concentration should the sensor read?`,
            'Concentration (mmol/L)',n,`Divide the dissolved amount by the volume. ${n*v} ÷ ${v} = ${n} mmol/L.`);
          if (s===1) return ask(`The greenhouse needs ${v} L of solution at ${n} mmol/L. How much dissolved salt should be present?`,
            'Salt (mmol)',v*n,`Each litre contains ${n} mmol. ${v} × ${n} = ${v*n} mmol.`);
          return ask(`The probe starts with ${v} L at ${n} mmol/L. Pure water brings the total to ${v*factor} L. Find the new concentration.`,
            'Concentration (mmol/L)',n/factor,`The tank still holds ${v} × ${n} = ${v*n} mmol. Divide by ${v*factor} L for ${n/factor} mmol/L.`);
        }),
      lesson('Split the water supply',
        'Read 2 H₂O → 2 H₂ + O₂ in moles. Every two moles of water split into two of hydrogen gas and one of oxygen gas. Assume complete conversion.',
        'Splitting 6 mol of water gives 6 mol of H₂ and 3 mol of O₂. In each group of six water molecules, six oxygen atoms form three pairs.',
        (int,s) => {
          const n=int(4,39);
          if (!s) return ask(`The oxygen plant splits ${2*n} mol of water. How much O₂ forms?`,
            'Oxygen gas (mol)',n,`Every pair of water molecules supplies one O₂. ${2*n} ÷ 2 = ${n} mol.`);
          if (s===1) return ask(`A lander needs ${n} mol of O₂. How much water must the splitter consume?`,
            'Water (mol)',2*n,`Use two moles of H₂O per mole of O₂. ${n} × 2 = ${2*n} mol.`);
          return ask(`The splitter consumes ${36*n} g of water. Use 18 g/mol for water and 32 g/mol for O₂. What mass of O₂ reaches storage?`,
            'Oxygen gas (g)',32*n,`${36*n} ÷ 18 = ${2*n} mol of water. Half as many moles of O₂ form, so ${n} × 32 = ${32*n} g.`);
        },'Complete reaction · 2 H₂O → 2 H₂ + O₂'),
      lesson('Find the first empty tank',
        'The fuel cell uses 2 H₂ + O₂ → 2 H₂O. Compare the water each gas could make alone with unlimited supply of the other. The smaller capacity sets the limit.',
        'With 10 mol of H₂ and 3 mol of O₂, the two limits are 10 and 6 mol of water. Oxygen runs out first, leaving 4 mol of H₂.',
        (int,s) => {
          const n=int(6,29), extra=int(1,13), oxygenFirst=int(0,1);
          if (!s) return ask(`The cell uses ${2*n} mol of H₂ and has plenty of O₂. How much O₂ does it use?`,
            'Oxygen used (mol)',n,`One mole of O₂ reacts with two of H₂. ${2*n} ÷ 2 = ${n} mol of O₂.`);
          if (s===1) {
            const h=2*n+(oxygenFirst?extra:0), o=n+(oxygenFirst?0:extra);
            return ask(`The rover carries ${h} mol of H₂ and ${o} mol of O₂. How much water can its ideal fuel cell produce at most?`,
              'Water (mol)',2*n,`H₂ could yield ${h} mol and O₂ could yield ${2*o} mol. ${oxygenFirst?'Oxygen':'Hydrogen'} runs out at ${2*n} mol of water.`);
          }
          return ask(`The backup cell starts with ${2*n+extra} mol of H₂ and ${n} mol of O₂. After it runs as far as possible, how much H₂ remains?`,
            'Hydrogen left (mol)',extra,`The oxygen uses 2 × ${n} = ${2*n} mol of H₂. The reserve is ${2*n+extra} − ${2*n} = ${extra} mol.`);
        },'Fuel cell reaction · 2 H₂ + O₂ → 2 H₂O'),
      lesson('Close the recovery loop',
        'Recovery percent compares what was actually collected with what was available. In a chain, apply each fraction to the amount entering that part.',
        'A trap saves 80% of 50 g, or 40 g. A filter saves 75% of those 40 g, so the tank gets 30 g.',
        (int,s) => {
          const n=int(3,28), p=int(9,19)*5, q=int(6,9)*10;
          if (!s) return ask(`A filter receives ${20*n} g of water and returns ${p*n/5} g. What percentage reaches the tank?`,
            'Recovery (%)',p,`Collected ÷ available × 100 gives ${p*n/5} ÷ ${20*n} × 100 = ${p}%.`);
          if (s===1) return ask(`The cell could produce ${20*n} g of water in theory. At ${p}% yield, what mass does the collector receive?`,
            'Water collected (g)',p*n/5,`${20*n} × ${p} ÷ 100 = ${p*n/5} g.`);
          const first=2*n*p, final=first*q/100;
          return ask(`Start with ${200*n} g of ice. The melter recovers ${p}% as water. The filter passes ${q}% of that water. What mass makes it through both?`,
            'Stored water (g)',final,`The melter delivers ${200*n} × ${p}/100 = ${first} g. The filter passes ${first} × ${q}/100 = ${final} g.`);
        })
    ]
  };

  routes.astro = {
    name:'Astronomy',
    brief:'Point the survey telescope beyond the launch pad. Each signal reveals a little more of a distant system.',
    goal:'Find a planet in the dip of a star’s light.',
    lessons:[
      lesson('Time the radio echo',
        'Radio waves travel at the speed of light. In this model they cross 300 thousand km each second. An echo covers the distance twice.',
        'A 4 s echo means 2 s each way. At 300 thousand km/s the target is 600 thousand km away.',
        (int,s) => {
          const n=int(5,66);
          if (!s) return ask(`A signal from the survey ship takes ${n} s to reach home. How far did it travel in thousands of kilometres?`,
            'Distance (thousand km)',300*n,`Multiply one-way time by speed. ${n} × 300 = ${300*n} thousand km.`);
          if (s===1) return ask(`The probe is ${300*n*1000} km away. How many seconds before it hears a one-way command?`,
            'Time (s)',n,`Distance divided by speed gives ${300*n*1000} ÷ 300000 = ${n} s.`);
          return ask(`Radar returns from a moon ${n} s after transmission. Ignore motion during the pulse. How far away is the moon?`,
            'Distance (thousand km)',150*n,`The outbound trip took ${n} ÷ 2 = ${n/2} s. Multiply by 300 for ${150*n} thousand km.`);
        },'Use a radio speed of 300,000 km/s.'),
      lesson('Measure a crater from orbit',
        'For small angles, 1 milliradian spans about 1 km per thousand km of distance. Multiply the angle in mrad by the distance in thousands of km.',
        'At 4 thousand km, a 3 mrad crater spans about 3 × 4 = 12 km.',
        (int,s) => {
          const d=int(5,35), a=int(2,13), b=int(1,7);
          if (!s) return ask(`A crater spans ${a} mrad from ${d} thousand km. Estimate its width with the small-angle rule.`,
            'Crater width (km)',a*d,`Each milliradian covers ${d} km. Width ≈ ${a} × ${d} = ${a*d} km.`);
          if (s===1) return ask(`A ridge ${a*d} km across is ${d} thousand km away. How many mrad wide should it appear in our model?`,
            'Angle (mrad)',a,`Width divided by range in thousands of km gives ${a*d} ÷ ${d} = ${a} mrad.`);
          return ask(`A flat lava lake measures ${a} mrad by ${b} mrad from ${d} thousand km directly above it. Estimate the area assuming a rectangle.`,
            'Area (km²)',a*b*d*d,`The sides span ${a*d} km and ${b*d} km. Multiply them for ${a*b*d*d} km².`);
        },'For small angles, 1 mrad spans 1 km at 1,000 km.'),
      lesson('Catch the starlight',
        'Light from a point source spreads over a sphere. Multiply distance by a factor and the received power per square metre divides by that factor squared.',
        'At three times the distance, 45 W/m² becomes 45 ÷ 9 = 5 W/m². A panel facing the star receives that much per square metre.',
        (int,s) => {
          const n=int(6,68), k=int(2,8), a=int(2,12), high=n*k*k;
          if (!s) return ask(`The meter reads ${high} W/m². The probe moves to ${k} times its original distance from the star. What does it read now?`,
            'New reading (W/m²)',n,`Divide by the square of the distance factor. ${high} ÷ ${k*k} = ${n} W/m².`);
          if (s===1) return ask(`A sail receives ${n} W/m². Its distance from the star is divided by ${k}. What is the new reading?`,
            'New reading (W/m²)',high,`Moving closer multiplies the reading by ${k}². ${n} × ${k*k} = ${high} W/m².`);
          return ask(`Light starts at ${high} W/m². At ${k} times the distance, how many watts strike a ${a} m² collector facing the star?`,
            'Incident power (W)',a*n,`The new reading is ${high} ÷ ${k}² = ${n} W/m². The whole collector receives ${n} × ${a} = ${a*n} W.`);
        }),
      lesson('Schedule a second orbit',
        'For light satellites in circular orbits around the same body, period squared scales as radius cubed. A radius factor of n² means a period factor of n³. Measure radius from the centre.',
        'An orbit with 4 times the radius has 2³ = 8 times the period. A 3 h orbit would become a 24 h orbit.',
        (int,s) => {
          const k=int(2,6), t=int(4,19), laps=int(2,7), outer=t*k**3;
          if (!s) return ask(`A satellite circles in ${t} h. Another follows a circular orbit of ${k*k} times that radius. How long is one outer orbit?`,
            'Outer period (h)',outer,`√${k*k} = ${k}. The period factor is ${k}³ = ${k**3}. Multiply by ${t} for ${outer} h.`);
          if (s===1) return ask(`A moon takes ${outer} h per orbit. A scout circles the same planet at a radius divided by ${k*k}. Find the scout’s period.`,
            'Scout period (h)',t,`The radius shrank by ${k}², so divide the period by ${k}³. ${outer} ÷ ${k**3} = ${t} h.`);
          return ask(`A low satellite circles in ${t} h. A relay orbits at ${k*k} times that radius. How many hours should the recorder cover for ${laps} full relay orbits?`,
            'Recording time (h)',outer*laps,`One relay orbit lasts ${t} × ${k}³ = ${outer} h. For ${laps} orbits record ${outer*laps} h.`);
        },'Assume circular orbits around the same body.'),
      lesson('Use the parallax baseline',
        'From Earth, nearby stars appear to shift against distant ones. Annual parallax is half the full shift between opposite viewing extremes. Distance in parsecs is 1000 divided by parallax in milliarcseconds (mas).',
        'An 80 mas full shift gives 40 mas of parallax. The distance is 1000 ÷ 40 = 25 parsecs.',
        (int,s) => {
          const d=pick(int,[2,4,5,8,10,16,20,32,40,50,80,100,125,160,200,250,400,500]);
          const p=1000/d;
          if (!s) return ask(`A guide star has annual parallax ${p} mas. Find its distance.`,
            'Distance (parsecs)',d,`Distance = 1000 ÷ ${p} = ${d} parsecs.`);
          if (s===1) return ask(`The catalogue puts a beacon star ${d} parsecs away. What annual parallax should the telescope measure?`,
            'Parallax (mas)',p,`Parallax = 1000 ÷ distance = 1000 ÷ ${d} = ${p} mas.`);
          return ask(`Images taken at opposite viewing extremes show a full shift of ${2*p} mas. How far away is the star?`,
            'Distance (parsecs)',d,`Half the full shift is ${p} mas. Distance = 1000 ÷ ${p} = ${d} parsecs.`);
        },'1 arcsecond = 1,000 milliarcseconds (mas).'),
      lesson('Catch a planet in transit',
        'A dark planet crossing fully in front of a uniformly bright star blocks a fraction of light equal to the square of the radius ratio. A nearby star can dilute that dip.',
        'A planet with 30% of the star’s radius hides 0.30² = 0.09 of its light, a 9% dip. If an equally bright companion stays visible, the combined dip is 4.5%.',
        (int,s) => {
          const k=s===2?2*int(1,14):int(2,21), r=int(2,12), star=r*100, planet=r*k;
          if (!s) return ask(`A planet’s radius is ${k}% of its star’s. During a full transit, what percentage of the star’s light disappears?`,
            'Light lost (%)',k*k/100,`Square the fraction and convert to percent. (${k}/100)² × 100 = ${k*k/100}%.`);
          if (s===1) return ask(`A star has radius ${star} thousand km. A transit blocks ${k*k/100}% of its light. What is the planet’s radius?`,
            'Radius (thousand km)',planet,`√(${k*k/100}/100) = ${k/100}. Multiply by ${star} to get ${planet} thousand km.`);
          return ask(`Two equally bright stars share one pixel. During a full transit across one star, the planet has ${k}% of that star’s radius. By what percentage does the combined light fall?`,
            'Combined dip (%)',k*k/200,`The planet blocks (${k}/100)² × 100 = ${k*k/100}% from one star. It supplies half the light, so the combined dip is ${k*k/200}%.`);
        },'Assume a dark planet fully in front of a uniformly bright star.')
    ]
  };

  routes.heat = {
    name:'Thermodynamics',
    brief:'The night side of the moon is freezing the lander. Trace heat from the battery to the engine.',
    goal:'Check whether the thermal engine can power a return flight.',
    lessons:[
      lesson('Wake the temperature gauge',
        'Kelvin starts at absolute zero. Add 273.15 to a Celsius reading to get kelvin. A rise of one degree Celsius is also a rise of one kelvin.',
        'A tank at 5 °C is at 278.15 K. Adding 3 K brings it to 281.15 K or 8 °C.',
        (int,s) => {
          const c=int(9,66), rise=int(4,29);
          if (!s) return ask(`The instrument bay reads ${c} °C. Enter the same temperature in kelvin.`,
            'Temperature (K)',(27315+100*c)/100,`${c} + 273.15 = ${(27315+100*c)/100} K.`);
          if (s===1) return ask(`The coolant reads ${(27315+100*c)/100} K. What should the Celsius display show?`,
            'Temperature (°C)',c,`Subtract the offset. ${(27315+100*c)/100} − 273.15 = ${c} °C.`);
          return ask(`A probe starts at ${c} °C. Sunlight warms it by ${rise} K. What final temperature does the kelvin gauge report?`,
            'Final temperature (K)',(27315+100*(c+rise))/100,`The probe reaches ${c+rise} °C. Add 273.15 to get ${(27315+100*(c+rise))/100} K.`);
        },'The freezing point of water is 0 °C or 273.15 K.'),
      lesson('Budget the heater energy',
        'Specific heat tells how much energy warms one kilogram by one kelvin. With no losses or change of phase, heat = mass × specific heat × temperature rise.',
        'A 2 kg panel with specific heat 900 J/(kg·K) warms by 3 K. It absorbs 2 × 900 × 3 = 5400 J.',
        (int,s) => {
          const m=int(3,15), c=pick(int,[400,500,800,900]), rise=int(4,24), start=int(8,35), q=m*c*rise;
          if (!s) return ask(`The ${m} kg plate has specific heat ${c} J/(kg·K). How much heat raises it by ${rise} K?`,
            'Heat (J)',q,`The plate needs ${m*c} J per K. ${m*c} × ${rise} = ${q} J.`);
          if (s===1) return ask(`The ${m} kg shield absorbs ${q} J. Its specific heat is ${c} J/(kg·K). How much does its temperature rise?`,
            'Rise (K)',rise,`Divide heat by the energy per kelvin. ${q} ÷ (${m} × ${c}) = ${rise} K.`);
          return ask(`The ${m} kg drill starts at ${start} °C. Its specific heat is ${c} J/(kg·K). What temperature follows a ${q} J heat pulse?`,
            'Final temperature (°C)',start+rise,`The rise is ${q} ÷ (${m} × ${c}) = ${rise} K. Add ${rise} to ${start} for ${start+rise} °C.`);
        }),
      lesson('Melt the frozen airlock',
        'At its melting point, ice absorbs energy to change phase while its temperature stays fixed. Use 334 joules per gram for melting. Budget any warming separately.',
        'Melting 5 g at the melting point takes 5 × 334 = 1670 J. If warming it first costs 80 J, the whole job takes 1750 J.',
        (int,s) => {
          const m=int(6,65), extra=int(2,9);
          if (!s) return ask(`The ${m} g ice plug is already at its melting point. How much heat melts it completely?`,
            'Heat (J)',334*m,`Each gram takes 334 J. ${m} × 334 = ${334*m} J.`);
          if (s===1) return ask(`A heater transfers ${334*m} J to a large block of ice at its melting point. How much ice melts?`,
            'Melted ice (g)',m,`Divide by the heat of fusion. ${334*m} ÷ 334 = ${m} g.`);
          return ask(`Warming an ice seal to its melting point costs ${10*extra*m} J. Its mass is ${m} g. Find the total heat to warm and melt the seal.`,
            'Total heat (J)',m*(334+10*extra),`Melting takes ${m} × 334 = ${334*m} J. Add ${10*extra*m} J for warming to get ${m*(334+10*extra)} J.`);
        },'Use 334 J/g for the heat of fusion of ice.'),
      lesson('Predict the tank pressure',
        'In a sealed, rigid tank of ideal gas, absolute pressure divided by absolute temperature stays fixed. Compare temperatures in kelvin and use absolute pressure.',
        'A tank at 60 kPa and 150 K warms to 200 K. Its pressure becomes 60 × 200 ÷ 150 = 80 kPa.',
        (int,s) => {
          const t=int(20,32), change=int(4,14), p=int(3,15);
          if (!s) return ask(`A rigid tank reads ${t*p} kPa at ${10*t} K. What pressure follows warming to ${10*(t+change)} K?`,
            'Pressure (kPa)',p*(t+change),`Scale pressure by the temperature ratio. ${t*p} × ${10*(t+change)} ÷ ${10*t} = ${p*(t+change)} kPa.`);
          if (s===1) return ask(`A rigid gas cell reads ${(t+change)*p} kPa at ${10*(t+change)} K. Cooling drops the pressure to ${t*p} kPa. Find the final temperature.`,
            'Temperature (K)',10*t,`${10*(t+change)} × ${t*p} ÷ ${(t+change)*p} = ${10*t} K.`);
          return ask(`A sealed rigid tank starts at ${t*p} kPa and ${10*t} K. Its pressure limit is ${(t+change)*p} kPa. What temperature rise reaches that limit?`,
            'Permitted rise (K)',10*change,`The limit corresponds to ${10*t} × ${(t+change)*p} ÷ ${t*p} = ${10*(t+change)} K. Subtract ${10*t} for a rise of ${10*change} K.`);
        },'Assume a sealed tank of ideal gas. Pressures are absolute.'),
      lesson('Track a piston stroke',
        'Energy entering as heat or work increases internal energy. Heat leaving or work done by the gas reduces it. Ignore changes in the whole craft’s motion and height.',
        'A gas absorbs 80 J of heat and does 30 J of work. Internal energy rises by 80 − 30 = 50 J.',
        (int,s) => {
          const q=int(10,60)*10, w=int(2,9)*10, u=int(8,30)*100;
          if (!s) return ask(`During a test stroke the gas absorbs ${q} J of heat and does ${w} J of work. How much internal energy does it gain?`,
            'Energy gained (J)',q-w,`Heat enters and work leaves. ${q} − ${w} = ${q-w} J.`);
          if (s===1) return ask(`A piston compresses gas, adding ${q} J of work. Its internal energy rises by ${q-w} J. How much heat escaped?`,
            'Heat lost (J)',w,`Compression adds ${q} J. Only ${q-w} J stays in the gas. The remaining ${w} J escaped as heat.`);
          return ask(`The gas begins with ${u} J of internal energy and ends with ${u+q} J. It did ${w} J of work. How much heat did it absorb?`,
            'Heat absorbed (J)',q+w,`The gas gained ${q} J internally and delivered ${w} J as work. The heat input was ${q+w} J.`);
        }),
      lesson('Test the engine ceiling',
        'Efficiency is net work divided by heat input. A cyclic engine between two fixed temperatures cannot exceed the Carnot fraction 1 − cold/hot. Both temperatures must be in kelvin.',
        'Between 550 K and 275 K the ceiling is 1 − 275/550 = 0.5. From 80 kJ of heat, even a reversible engine delivers only 40 kJ.',
        (int,s) => {
          const k=int(2,13), percent=int(2,15)*5, hot=k*100, cold=k*(100-percent), q=int(5,38)*20;
          if (!s) return ask(`A test engine takes in ${q} kJ of heat per cycle and delivers ${q*percent/100} kJ of net work. Find its efficiency.`,
            'Efficiency (%)',percent,`Divide work by heat input. ${q*percent/100} ÷ ${q} × 100 = ${percent}%.`);
          if (s===1) return ask(`An engine operates between ${hot} K and ${cold} K. What is its maximum theoretical efficiency?`,
            'Efficiency limit (%)',percent,`(1 − ${cold}/${hot}) × 100 = ${percent}%.`);
          return ask(`The lander has a ${hot} K heat source and a ${cold} K sink. Given ${q} kJ of heat per cycle, what is the largest possible net work output?`,
            'Maximum work (kJ)',q*percent/100,`The Carnot limit is 1 − ${cold}/${hot} = ${percent}%. At most ${q} × ${percent}/100 = ${q*percent/100} kJ reaches the drive.`);
        })
    ]
  };

  routes.fluid = {
    name:'Fluid mechanics',
    brief:'The seafloor station has gone quiet. Build a submersible and follow its coolant all the way to the pump.',
    goal:'Recover the station by restoring coolant flow through a rising pipe.',
    lessons:[
      lesson('Identify an ocean sample',
        'Density is mass divided by volume. With grams and millilitres you get g/mL. Subtract the container mass before weighing the fluid.',
        'A 20 g vial has mass 80 g when filled with 50 mL. The fluid’s density is (80 − 20) ÷ 50 = 1.2 g/mL.',
        (int,s) => {
          const d=int(6,19), v=int(6,38)*10, empty=int(12,60), mass=d*v/10;
          if (!s) return ask(`The ${v} mL sample has mass ${mass} g. What is its density?`,
            'Density (g/mL)',d/10,`${mass} g ÷ ${v} mL = ${d/10} g/mL.`);
          if (s===1) return ask(`The drone needs ${v} mL of fluid with density ${d/10} g/mL. What mass will that add?`,
            'Mass (g)',mass,`Multiply density by volume. ${d/10} × ${v} = ${mass} g.`);
          return ask(`A vial has mass ${empty} g empty and ${empty+mass} g with ${v} mL of ocean fluid. Calculate the fluid density.`,
            'Density (g/mL)',d/10,`The fluid mass is ${empty+mass} − ${empty} = ${mass} g. Divide by ${v} for ${d/10} g/mL.`);
        }),
      lesson('Brace the hatch',
        'Uniform pressure creates force across a surface. Multiply the pressure difference in kPa by the area in m² to get the net force in kN.',
        'A 1 m² hatch has 140 kPa outside and 100 kPa inside. The inward force is (140 − 100) × 1 = 40 kN.',
        (int,s) => {
          const area=int(3,15)/2, pressure=int(4,41)*2, cabin=int(8,12)*10;
          if (!s) return ask(`The pressure difference across the ${area} m² door is ${pressure} kPa. How much net force presses on it?`,
            'Force (kN)',pressure*area,`${pressure} kPa × ${area} m² = ${pressure*area} kN.`);
          if (s===1) return ask(`A uniform load of ${pressure*area} kN pushes on the ${area} m² window. What pressure difference produced it?`,
            'Pressure difference (kPa)',pressure,`Force divided by area gives ${pressure*area} ÷ ${area} = ${pressure} kPa.`);
          return ask(`The outer hatch reads ${cabin+pressure} kPa outside and ${cabin} kPa inside. Its area is ${area} m². Find the net inward force.`,
            'Inward force (kN)',pressure*area,`The difference is ${pressure} kPa. Multiply by ${area} m² for ${pressure*area} kN.`);
        }),
      lesson('Descend through the ice shaft',
        'Pressure gain in a still fluid equals density × gravity × depth. Use fresh water at 1000 kg/m³ and gravity of 10 m/s², so each metre adds 10 kPa.',
        'At 6 m below a 90 kPa surface, the water adds 60 kPa. The absolute pressure is 150 kPa.',
        (int,s) => {
          const d=int(7,72), surface=int(7,12)*10, start=int(2,6);
          if (!s) return ask(`A drone sinks ${d} m below the surface. How much pressure does the water add?`,
            'Pressure gain (kPa)',10*d,`The gain is ${d} × 10 = ${10*d} kPa.`);
          if (s===1) return ask(`Surface pressure is ${surface} kPa. Find the absolute pressure ${d} m below the surface.`,
            'Absolute pressure (kPa)',surface+10*d,`Add ${10*d} kPa from the water to ${surface} kPa for ${surface+10*d} kPa.`);
          return ask(`A probe at ${start} m reads ${surface+10*start} kPa. It descends until it reads ${surface+10*d} kPa. What is its final depth?`,
            'Depth (m)',d,`The rise is ${10*(d-start)} kPa, equivalent to ${d-start} m. Add ${start} m for a final depth of ${d} m.`);
        },'Use fresh water at 1,000 kg/m³ and g = 10 m/s².'),
      lesson('Balance the dive tanks',
        'Buoyancy equals the weight of displaced fluid. Each litre of this water has mass 1 kg. Use gravity of 10 N/kg. Neutral buoyancy means equal upward and downward forces.',
        'A submerged 7 L pod displaces water weighing 70 N. If the pod weighs 50 N, add 2 kg inside it to balance the extra 20 N.',
        (int,s) => {
          const litres=int(30,140), ballast=int(3,27);
          if (!s) return ask(`A submerged drone displaces ${litres} L of water. Find the upward buoyant force.`,
            'Buoyancy (N)',litres*10,`The displaced water has mass ${litres} kg. Its weight is ${litres*10} N.`);
          if (s===1) return ask(`A floating beacon weighs ${litres*10} N. With no other vertical forces, how much water must it displace?`,
            'Volume displaced (L)',litres,`Balance the weight with buoyancy. ${litres*10} ÷ 10 = ${litres} L.`);
          return ask(`The submerged pod displaces ${litres} L and has mass ${litres-ballast} kg. How much ballast must go inside for neutral buoyancy at fixed volume?`,
            'Added ballast (kg)',ballast,`It displaces ${litres} kg of water, so the target mass is ${litres} kg. Add ${litres} − ${litres-ballast} = ${ballast} kg.`);
        },'Use water at 1 kg/L and g = 10 N/kg.'),
      lesson('Follow a narrowing pipe',
        'For a steady incompressible stream with no leaks, cross-section area × mean speed stays constant. Using cm² and cm/s gives cm³/s. Each cubic centimetre is one millilitre.',
        'Flow through 8 cm² at 6 cm/s is 48 mL/s. In a 4 cm² outlet the same stream moves at 48 ÷ 4 = 12 cm/s.',
        (int,s) => {
          const a=int(3,18), k=int(2,7), speed=int(7,42), time=int(3,14);
          if (!s) return ask(`Coolant moves through the ${a} cm² inlet at ${speed} cm/s. What volume flows each second?`,
            'Flow rate (mL/s)',a*speed,`Area × speed gives ${a} × ${speed} = ${a*speed} cm³/s, or ${a*speed} mL/s.`);
          if (s===1) return ask(`The ${k*a} cm² pipe carries water at ${speed} cm/s. It narrows to ${a} cm². How fast does water leave?`,
            'Outlet speed (cm/s)',k*speed,`Flow is ${k*a*speed} mL/s. Divide by the outlet area ${a} for ${k*speed} cm/s.`);
          return ask(`A collector receives ${a*speed*time} mL in ${time} s through the ${a} cm² outlet. Find the mean outlet speed.`,
            'Outlet speed (cm/s)',speed,`The flow is ${a*speed*time} ÷ ${time} = ${a*speed} mL/s. Divide by ${a} to get ${speed} cm/s.`);
        },'Assume steady flow with no leaks. 1 cm³ = 1 mL.'),
      lesson('Recover pressure uphill',
        'Along one ideal water streamline, static pressure plus speed²/2 plus 10 × height stays constant in kPa. Use m/s and metres, water density 1000 kg/m³, gravity 10 m/s², no losses and no pump between readings.',
        'At 1 m/s the speed term is 0.5 kPa. Climbing 1 m at the same speed costs 10 kPa, so static pressure falls from 150 to 140 kPa.',
        (int,s) => {
          const a=int(1,7), b=a+int(1,6), h=int(2,9), p=int(26,47)*10, delta=(b*b-a*a)/2;
          if (!s) return ask(`Water moves at ${b} m/s. Find the speed contribution to the pressure budget.`,
            'Speed term (kPa)',b*b/2,`Half the square of the speed gives ${b}² ÷ 2 = ${b*b/2} kPa.`);
          if (s===1) return ask(`A level line widens. Water slows from ${b} to ${a} m/s. How much static pressure does it regain?`,
            'Pressure rise (kPa)',delta,`The speed term drops by (${b}² − ${a}²)/2 = ${delta} kPa. Static pressure rises by that amount.`);
          return ask(`At the inlet the pressure is ${p} kPa and speed is ${a} m/s. The pipe rises ${h} m and speed reaches ${b} m/s. Find the outlet pressure.`,
            'Outlet pressure (kPa)',p-delta-h*10,`The faster stream costs ${delta} kPa and the climb costs ${10*h} kPa. ${p} − ${delta} − ${10*h} = ${p-delta-h*10} kPa.`);
        },'Water at 1,000 kg/m³, g = 10 m/s². Ignore pumps and losses.')
    ]
  };

  routes.photons = {
    name:'Light & photons',
    brief:'A remote observatory has lost the ship’s optical signal. Rebuild the light link, from a single wave to a photon counter.',
    goal:'Predict how the two paths in a light sensor interfere.',
    lessons:[
      lesson('Lock onto a frequency',
        'Frequency counts wave cycles per second. One terahertz (THz) is one cycle per picosecond (ps). Multiply frequency in THz by time in ps to count cycles.',
        'A 200 THz wave completes 200 × 3 = 600 cycles in 3 ps.',
        (int,s) => {
          const f=int(11,38)*20, t=int(4,22), lost=int(1,3);
          if (!s) return ask(`The beacon sends a ${f} THz wave for ${t} ps. How many cycles fit in the pulse?`,
            'Cycles',f*t,`Each picosecond contains ${f} cycles. ${f} × ${t} = ${f*t}.`);
          if (s===1) return ask(`A sensor counts ${f*t} cycles in ${t} ps. What frequency did it pick up?`,
            'Frequency (THz)',f,`${f*t} cycles ÷ ${t} ps = ${f} THz.`);
          return ask(`A pulse contains ${f*t} cycles at ${f} THz. A shutter blocks its first ${lost} ps. How long is the visible part?`,
            'Visible time (ps)',t-lost,`Full duration = ${f*t} ÷ ${f} = ${t} ps. The shutter leaves ${t} − ${lost} = ${t-lost} ps.`);
        },'1 THz = 1 cycle per picosecond.'),
      lesson('Match a wavelength',
        'Wave speed equals frequency times wavelength. Model light in vacuum at 300000 nm per picosecond. Divide by THz to get nanometres. A slower medium shortens the wave at the same frequency.',
        'A 500 THz beam has wavelength 300000 ÷ 500 = 600 nm. If its speed halves inside a material, its wavelength becomes 300 nm.',
        (int,s) => {
          const f=pick(int,[120,125,150,160,200,240,250,300,375,400,480,600,625,750,800,1000,1200]);
          const w=300000/f;
          if (!s) return ask(`The vacuum transmitter runs at ${f} THz. What wavelength should the optical bench report?`,
            'Wavelength (nm)',w,`Divide speed by frequency. 300000 ÷ ${f} = ${w} nm.`);
          if (s===1) return ask(`A spectral line has vacuum wavelength ${w} nm. Find the matching frequency.`,
            'Frequency (THz)',f,`300000 nm/ps ÷ ${w} nm = ${f} THz.`);
          const speed=pick(int,[150000,225000]);
          return ask(`The ${f} THz wave enters a crystal where its speed is ${speed} nm/ps. How much shorter is its wavelength than in vacuum?`,
            'Shortening (nm)',w-speed/f,`Vacuum wavelength is ${w} nm. Inside, ${speed} ÷ ${f} = ${speed/f} nm. The difference is ${w-speed/f} nm.`);
        },'Use a vacuum light speed of 300,000 nm/ps.'),
      lesson('Measure a photon’s energy',
        'Each photon carries energy proportional to frequency. In this model, multiply THz by 4.14 to get millielectronvolts (meV). Doubling frequency doubles the energy of one photon.',
        'A 100 THz photon carries 4.14 × 100 = 414 meV. At 200 THz each photon carries 828 meV.',
        (int,s) => {
          const n=int(5,26), jump=int(1,9), f=50*n, energy=207*n;
          if (!s) return ask(`A laser emits at ${f} THz. How much energy does one photon carry in our model?`,
            'Photon energy (meV)',energy,`4.14 × ${f} = ${energy} meV.`);
          if (s===1) return ask(`A single photon deposits ${energy} meV in the detector. Assuming full absorption, find its frequency.`,
            'Frequency (THz)',f,`Divide by the model constant. ${energy} ÷ 4.14 = ${f} THz.`);
          return ask(`A laser changes from ${f} THz to ${f+50*jump} THz. What is the increase in energy per photon?`,
            'Energy gain (meV)',207*jump,`The frequency rises by ${50*jump} THz. The energy rises by 4.14 × ${50*jump} = ${207*jump} meV.`);
        },'Use Planck’s constant h = 4.14 meV·ps and 1 THz = 1/ps.'),
      lesson('Count a packet of light',
        'Total energy is the photon count times the energy per photon. An ideal filter can pass fewer photons of the same colour without changing the energy of each survivor.',
        'A packet of 20 photons at 3 eV carries 60 eV. If half pass a filter, the remaining 10 carry 30 eV.',
        (int,s) => {
          const n=4*int(8,39), e=int(2,9), kept=int(1,3);
          if (!s) return ask(`The receiver absorbs ${n} photons, each carrying ${e} eV. Find their combined energy.`,
            'Total energy (eV)',n*e,`${n} photons × ${e} eV each = ${n*e} eV.`);
          if (s===1) return ask(`The counter captures ${n*e} eV from identical ${e} eV photons. How many photons arrived?`,
            'Photons',n,`Total energy ÷ energy per photon = ${n*e} ÷ ${e} = ${n}.`);
          return ask(`A packet contains ${n} photons at ${e} eV each. Exactly ${25*kept}% pass the filter unchanged. How much energy reaches the detector?`,
            'Energy received (eV)',n*e*kept/4,`The filter passes ${n} × ${25*kept}/100 = ${n*kept/4} photons. They carry ${n*e*kept/4} eV.`);
        }),
      lesson('Free a detector electron',
        'In the single-photon photoelectric model, a photon must pay the material’s work function to free an electron. The remaining energy is the maximum kinetic energy. Below threshold there is no emission.',
        'An 11 eV photon hitting a metal with a 4 eV work function can release an electron with at most 11 − 4 = 7 eV of kinetic energy.',
        (int,s) => {
          const w=int(23,57), k=int(3,36), e=(w+k)/10;
          if (!s) return ask(`A photon carries ${e} eV. A sensor coating has work function ${w/10} eV. Find the fastest emitted electron’s kinetic energy.`,
            'Maximum kinetic energy (eV)',k/10,`Subtract the release cost. ${e} − ${w/10} = ${k/10} eV.`);
          if (s===1) return ask(`Light of ${e} eV per photon produces electrons with maximum kinetic energy ${k/10} eV. Find the coating’s work function.`,
            'Work function (eV)',w/10,`Each photon provides ${e} eV. The release cost is ${e} − ${k/10} = ${w/10} eV.`);
          const first=int(1,12);
          return ask(`Photons in a test beam have energy ${(w-first)/10} eV each. The work function is ${w/10} eV. How much extra energy per photon is needed for a maximum kinetic energy of ${k/10} eV?`,
            'Extra energy (eV)',(k+first)/10,`The target photon needs ${w/10} + ${k/10} = ${e} eV. Add ${(k+first)/10} eV to the test energy.`);
        }),
      lesson('Combine two light paths',
        'For coherent paths to the same detector with no record of the path, add the amplitudes and square the magnitude for the click probability. Aligned amplitudes add. Opposite ones subtract.',
        'An amplitude of 0.15 and an opposite amplitude of 0.05 leave 0.1. Squaring gives 0.01, a 1% click chance. For 200 identical trials expect 2 clicks on average.',
        (int,s) => {
          const a=int(2,8), b=int(1,10-a), n=int(3,24);
          if (!s) return ask(`Two aligned paths contribute amplitudes ${a/10} and ${b/10} to a sensor. What is their combined amplitude?`,
            'Combined amplitude',(a+b)/10,`Aligned contributions add. ${a/10} + ${b/10} = ${(a+b)/10}.`);
          if (s===1) return ask(`The paths now point in opposite directions with magnitudes ${a/10} and ${b/10}. What is the click probability as a percent?`,
            'Click chance (%)',(a-b)**2,`Subtract and take the magnitude, ${Math.abs(a-b)/10}. Squaring and multiplying by 100 gives ${(a-b)**2}%.`);
          return ask(`Aligned paths contribute amplitudes ${a/10} and ${b/10}. Over ${100*n} identical trials, how many detector clicks are expected?`,
            'Expected clicks',n*(a+b)**2,`The combined amplitude is ${(a+b)/10}. Its square gives ${(a+b)**2}%. Expect ${100*n} × ${(a+b)**2}/100 = ${n*(a+b)**2} clicks.`);
        })
    ]
  };

  routes.qubits = {
    name:'Qubits',
    brief:'The orbital lab has shipped a quantum processor in pieces. Check each gate before connecting the two sensor stations.',
    goal:'Predict what two stations will record from a shared pair of qubits.',
    lessons:[
      lesson('Count measurement shots',
        'A shot prepares and measures a fresh qubit. A measurement in the standard basis returns 0 or 1. Observed frequency is count divided by shots. An expected count is an average over many batches.',
        'On 40 shots, 10 ones give an observed frequency of 25%. Even if the true chance is 25%, the next batch may give a different count.',
        (int,s) => {
          const n=int(3,34), k=int(1,19), total=20*n;
          if (!s) return ask(`A test board logs ${total} shots and ${n*k} ones. The rest are zeros. How many zeros were recorded?`,
            'Zeros',total-n*k,`There are only two outcomes. ${total} − ${n*k} = ${total-n*k} zeros.`);
          if (s===1) return ask(`A sensor reports ${n*k} ones in ${total} shots. What percentage of the readings were ones?`,
            'Observed ones (%)',5*k,`The measured frequency is ${n*k} ÷ ${total} × 100 = ${5*k}%.`);
          return ask(`Each shot has a ${5*k}% chance of a zero. Over ${total} shots, how many ones do you expect?`,
            'Expected ones',total-n*k,`The chance of a one is ${100-5*k}%. Multiply by ${total} shots to expect ${total-n*k} ones.`);
        }),
      lesson('Turn amplitudes into chances',
        'For a normalized qubit, square the magnitude of an outcome’s amplitude. Given only relative amplitudes, first square both magnitudes, then divide each weight by their sum.',
        'Relative amplitudes 3 and −4 give weights 9 and 16. The chance of zero is 9/25 = 36%. A minus sign matters in interference even though it disappears here.',
        (int,s) => {
          const n=int(1,19), a=int(2,9), b=int(1,8), batches=int(3,17), shots=batches*(a*a+b*b);
          if (!s) return ask(`In a normalized qubit the amplitude of zero is −${n/20}. What is the chance of measuring zero?`,
            'Zero chance (%)',n*n/4,`The magnitude is ${n/20}. Its square times 100 is ${n*n/4}%.`);
          if (s===1) return ask(`A normalized qubit has amplitude ${n/20} for one. What is the chance of measuring zero?`,
            'Zero chance (%)',100-n*n/4,`The chance of one is ${n*n/4}%. The remaining ${100-n*n/4}% belongs to zero.`);
          return ask(`Relative amplitudes are ${a} for zero and −${b} for one. Among ${shots} fresh shots, how many ones should the board expect?`,
            'Expected ones',b*b*batches,`The weights are ${a*a} and ${b*b}. Expect ${shots} × ${b*b}/${a*a+b*b} = ${b*b*batches} ones.`);
        }),
      lesson('Wire a bit flip',
        'An X gate swaps the zero and one amplitudes. It swaps their probabilities too. Two X gates in succession cancel, so check whether the number of flips is odd or even.',
        'A 60% chance of one becomes 40% after one X. Another X restores 60%. Three flips act like one.',
        (int,s) => {
          const p=int(8,46), flips=int(2,27), n=int(2,13);
          if (!s) return ask(`A sensor has a ${p}% chance of one before an X gate. Find the chance of one just after it.`,
            'One chance (%)',100-p,`X swaps the probabilities. The old zero chance was 100 − ${p} = ${100-p}%.`);
          if (s===1) return ask(`A test batch contains ${100*n} qubits, each prepared as a definite zero or one. After one X on each, ${n*p} read one. How many were prepared as ones?`,
            'Starting ones',n*(100-p),`Each final zero came from an initial one. ${100*n} − ${n*p} = ${n*(100-p)} starting ones.`);
          const q=flips%2?100-p:p;
          return ask(`The chance of a one starts at ${p}%. Each circuit uses ${flips} X gates before measurement. Over ${100*n} shots, how many ones are expected?`,
            'Expected ones',n*q,`${flips} is ${flips%2?'odd, so the chances swap':'even, so the chances are restored'}. Expect ${q}% of ${100*n}, or ${n*q} ones.`);
        }),
      lesson('Read a hidden sign',
        'The plus and minus states have equal zero and one chances but different relative signs. A Hadamard gate H turns plus into zero and minus into one. H on a definite zero or one gives even odds.',
        'Send 7 plus states and 5 minus states through H. All 5 minus states read one. Sending 8 more definite zeros through H adds 4 expected ones.',
        (int,s) => {
          const a=int(9,52), b=int(6,37), c=int(5,25);
          if (!s) return ask(`Send ${2*a} fresh qubits, all prepared as definite zeros, through H. Measure each once. How many ones are expected?`,
            'Expected ones',a,`H gives equal chances. Half of ${2*a} is ${a} expected ones.`);
          if (s===1) return ask(`A cable carries ${a+b} qubits prepared individually as plus or minus states. Exactly ${b} are minus. Apply H to each. How many zeros will an ideal board record?`,
            'Zeros',a,`Only the plus states become zeros. Count ${a+b} − ${b} = ${a} plus states.`);
          return ask(`Feed H a batch of ${a} plus states, ${b} minus states and ${2*c} definite zeros. Measure each output. How many ones are expected?`,
            'Expected ones',b+c,`Plus gives no ones, minus gives ${b}, and the definite zeros add ${c} on average. Total = ${b+c}.`);
        }),
      lesson('Combine independent sensors',
        'When two results are independent, multiply their probabilities for a joint outcome. For exactly one success, add the two disjoint possibilities. Each sensor can be the only success.',
        'A reads one 50% of the time and B reads one 25%. Both read one with chance 0.5 × 0.25 = 12.5%. Exactly one reads one with chance 0.5 × 0.75 + 0.5 × 0.25 = 50%.',
        (int,s) => {
          const a=int(1,9), b=int(1,9), n=int(2,11);
          if (!s) return ask(`Two independent sensors report one with chances ${a*10}% and ${b*10}%. What percentage of trials should give two ones?`,
            'Both one (%)',a*b,`Multiply the probabilities. ${a/10} × ${b/10} = ${a*b}%.`);
          if (s===1) return ask(`Independent sensors A and B read one with probabilities ${a*10}% and ${b*10}%. Across ${100*n} runs, how many times should A read one and B read zero?`,
            'Expected A one, B zero',a*(10-b)*n,`B reads zero with chance ${100-10*b}%. Multiply ${a/10} × ${(10-b)/10} × ${100*n} = ${a*(10-b)*n}.`);
          const first=a*(10-b), second=(10-a)*b;
          return ask(`Two independent boards report one with chances ${10*a}% and ${10*b}%. What is the percentage chance of exactly one board reporting one?`,
            'Exactly one (%)',first+second,`Only A gives ${a/10} × ${(10-b)/10} = ${first}%. Only B gives ${second}%. Add them for ${first+second}%.`);
        }),
      lesson('Test an entangled pair',
        'In the Bell state Φ⁺, ideal standard-basis measurements always agree, with equal chances of two zeros or two ones. X on one side makes the readings opposite. Each station alone still sees even odds.',
        'For 40 ideal pairs expect 20 double zeros and 20 double ones. Apply X at one station and every pair disagrees, while each station individually still expects 20 ones.',
        (int,s) => {
          const n=int(25,180), flips=int(3,24), p=int(3,9), q=int(4,9);
          if (!s) return ask(`The stations measure ${2*n} ideal Φ⁺ pairs in the standard basis. How many pairs should give two zeros on average?`,
            'Expected double zeros',n,`Each pair has a half chance of two zeros. ${2*n} ÷ 2 = ${n}.`);
          if (s===1) return ask(`Out of ${n} ideal Φ⁺ pairs, ${flips} receive an X on one side only. The rest are untouched. How many pairs give matching standard-basis readings?`,
            'Matching pairs',n-flips,`Each flipped pair disagrees. All ${n} − ${flips} = ${n-flips} untouched pairs agree.`);
          const count=200*n;
          return ask(`Both stations receive all ${count} Φ⁺ pairs. They independently record ${p*10}% and ${q*10}% of arrivals regardless of outcome. How many double ones are expected in the paired records?`,
            'Expected double ones',n*p*q,`Both records survive with chance ${p/10} × ${q/10} = ${p*q}%. Half those pairs give two ones. Expect ${count} × ${p*q}/100 ÷ 2 = ${n*p*q}.`);
        })
    ]
  };
})(window);
