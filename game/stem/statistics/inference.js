/* Statistics 05–09. Canonical keys remain local to the lesson definition.
   A case describes a fixed situation independent of the learner’s lab settings. */
(function(w){
 'use strict';
 const {q,unit}=w.StatLessons;
 const book='https://openstax.org/books/introductory-statistics-2e/pages/';
 const nist='https://www.itl.nist.gov/div898/handbook/';
 const r='https://stat.ethz.ch/R-manual/R-devel/library/';
 const psu='https://online.stat.psu.edu/';
 w.StatLessonSources=Object.assign(w.StatLessonSources||{},{
   infEvents:book+'3-1-terminology',infRules:book+'3-3-two-basic-rules-of-probability',
   infIndependence:book+'3-2-independent-and-mutually-exclusive-events',infTree:book+'3-5-tree-and-venn-diagrams',
   infChoose:r+'base/html/Special.html',infBayes:psu+'stat414/Lesson06',
   infRandom:book+'4-1-probability-distribution-function-pdf-for-a-discrete-random-variable',
   infExpected:book+'4-2-mean-or-expected-value-and-standard-deviation',
   infBinomial:r+'stats/html/Binomial.html',infPoisson:r+'stats/html/Poisson.html',
   infNormal:r+'stats/html/Normal.html',infCLT:book+'7-1-the-central-limit-theorem-for-sample-means-averages',
   infData:r+'datasets/html/faithful.html',infEstimate:psu+'stat415/Lesson02',infConfidence:psu+'stat415/Lesson06',
   infCI:nist+'eda/section3/eda352.htm',infWilson:nist+'prc/section2/prc241.htm',infSize:nist+'prc/section2/prc222.htm',
   infHypothesis:book+'9-1-null-and-alternative-hypotheses',infErrors:book+'9-2-outcomes-and-the-type-i-and-type-ii-errors',
   infShuffle:'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.permutation_test.html',
   infEvidence:'https://www.amstat.org/asa/files/pdfs/p-valuestatement.pdf',infPower:nist+'prc/section1/prc13.htm',
   infCorrection:r+'stats/html/p.adjust.html',infT:r+'stats/html/t.test.html',
   infCounts:r+'stats/html/chisq.test.html',infExact:r+'stats/html/fisher.test.html',
   infMatched:r+'stats/html/mcnemar.test.html',infF:nist+'prc/section4/prc43.htm',
   infFactor:nist+'pri/section3/pri333.htm',infRepeated:psu+'stat502/Lesson11',
   infSphere:r+'stats/html/mauchly.test.html',infAov:r+'stats/html/aov.html'
 });
 const measure=(label,unit,answer,tolerance=0)=>({label,unit,answer,tolerance});
 const pct=(label,answer)=>measure(label+' to one decimal place','%',answer,.050000001);
 const challenge=(scene,ask,choices,evidence,numeric)=>q(scene,ask,choices,evidence,numeric?{numeric}:{});
 function city(id,refs,objective,teach,worked,limit,prediction,cases){
   cases[0].prediction=prediction;
   for(const c of cases){
     c.feedback={claim:limit,evidence:teach};
     if(c.numeric)c.feedback.number=c.numericHint||'Use the values in this case for “'+c.numeric.label+'”. Report your result in '+c.numeric.unit+'.';
   }
   unit(id,objective,teach,worked,limit,'infer-'+id,cases,refs.split(' ').map(s=>'inf'+s));
 }

 // 05 · From outcomes to conditional claims.
 city('events','Events Tree','List the outcomes that satisfy an event.',
  'A sample space lists every possible outcome once. An event selects any subset. Add the probabilities of its distinct members.',
  'Two independent fair gates show open or shut. Of OO, OS, SO and SS, two have exactly one open gate. Their probabilities total ½.',
  'Counting favorable outcomes as a fraction works only when each outcome is equally likely.',
  'Could both orders of red and blue count?',[
   challenge('Two independent fair beacons each flash red or blue. The log keeps their order.','Which records show exactly one red?',
    'RB and BR|RB only|RR, RB and BR','The red flash can occupy either slot|The second slot repeats the first|Any red satisfies exactly one',pct('Chance of exactly one red',50)),
   challenge('A cargo drone chooses docks A, B and C with probabilities 0.6, 0.3 and 0.1. Only B and C are covered.','How likely is a covered arrival?',
    '40%|Two thirds|60%','The two distinct covered arrivals have masses 0.3 and 0.1|The names force equal chances|Dock A is the most frequent outcome'),
   challenge('Two cameras independently record a clear or a cloudy sky in different valleys. A field note lists clear-clear and cloudy-cloudy.','Which event does the note describe?',
    'The skies agree|Both skies are clear|At least one sky is cloudy','Both recorded pairs match across valleys|Agreement requires sunshine|The order makes two different clouds')
 ]);
 city('complement','Rules','Find every way a stated event can fail.',
  'The complement contains every outcome outside an event. Together their probabilities total one. To find at least one success, subtract the chance of zero from one.',
  'If four possible defect counts are 0, 1, 2 and 3, the complement of at least two is 0 or 1. Both counts must be included.',
  'A single competing outcome can leave some possibilities uncounted. Multiplying failure probabilities also requires a suitable independence model.',
  'Is exactly one signal the only way to avoid silence?',[
   challenge('A receiver logs zero, one or several pulses. The chance of a silent minute is 0.18.','Which event covers every minute outside silence?',
    'One or more pulses|Exactly one pulse|Two or more pulses','Every nonzero count rules out silence|A complement keeps the most likely count|Silence includes a single pulse',pct('Chance of a nonzero count',82)),
   challenge('After two independent launches, each with a 20% chance of delay, the team wants the probability of at least one delay.','Which complement calculation works?',
    '1 − 0.8 × 0.8|1 − 0.2 × 0.2|1 − 0.8','Both launches must be on time to avoid every delay|Both launches must be delayed to avoid every delay|The second launch cannot change the event'),
   challenge('A barrier closes above 12 m. A gauge reports 12 m exactly.','Does this reading belong to the complement of closure?',
    'Yes, the complement is at most 12 m|No, only below 12 m|Neither event contains 12 m','The closure rule excludes equality|The boundary must be excluded twice|The two events overlap at 12 m')
 ]);
 city('addition','Rules Tree','Combine overlapping events without double counting.',
  'Inclusive “or” allows both events to happen. Add their probabilities and subtract the shared probability once. A union includes all the shared outcomes.',
  'Of 20 images, 9 show hills and 7 show rivers. Three show both. That leaves 9 + 7 − 3 = 13 distinct images with at least one feature.',
  'Mutually exclusive events have no overlap. Independence alone leaves an overlap when both probabilities are positive.',
  'Could a two-tag photo enter the total twice?',[
   challenge('Out of 100 star photos, 42 show blue stars and 35 show red stars. Seventeen show both.','Which records qualify for a blue-or-red gallery?',
    'Single-tag and shared photos|Exactly one tag only|Shared photos only','Each shared photo contributes once|A shared photo cancels from both sets|Only the intersection satisfies or',measure('Distinct qualifying photos','photos',60)),
   challenge('A request has one final code. The chance of pass is 0.65 and of hold is 0.20. Other codes are possible.','How often is the code pass or hold?',
    '85%|65%|72%','The codes cannot coincide for one request|Two positive probabilities imply independence|The less common code is part of the larger one'),
   challenge('On a wet island, 70% of days are misty and 60% windy. A trainee claims the two events never overlap.','What must be true?',
    'At least 30% of days have both|Exactly 42% have both|No day has both','The union cannot exceed 100% of days|Different labels make events exclusive|Multiplying always gives the overlap')
 ]);
 city('conditional','Tree Rules','Choose the reference group for a conditional rate.',
  'The word “given” restricts the outcomes. Divide the probability shared by both events by the probability of the given event, provided it is positive.',
  'Twelve of 30 night passes have a signal. Of all 80 passes, 20 have a signal. Signal given night is 12/30. Night given signal is 12/20.',
  'Reversing the question changes the denominator. A subgroup with no observations has no observed rate.',
  'Should all flights stay in the denominator?',[
   challenge('Of 80 flights, 20 traveled in fog. Five fog flights and three clear flights were late.','For lateness given fog, which denominator belongs?',
    '20 fog flights|8 late flights|80 flights','The condition limits the log to fog|Every late flight meets the condition|The whole log is the conditioning event',pct('Late among fog flights',25)),
   challenge('Sixty rocks include 15 crystals and 30 dark rocks. Nine are dark crystals.','Among crystals, what fraction are dark?',
    '9/15|9/30|15/60','Only crystals are eligible for this question|Dark rocks define the group under study|Crystals make up one quarter of all rocks'),
   challenge('A weekend log contains no dusk scans. Someone reports a 0% failure rate among dusk scans.','How should the dashboard read?',
    'No dusk rate available|0% failure|100% failure','The observed denominator is zero|A missing observation is a success|Every dusk scan failed to appear')
 ]);
 city('independence','Independence Rules','Check whether observing one event changes the other’s chance.',
  'For independent events, the probability of both equals the product of the two probabilities. Equivalently, conditioning on a positive-probability event leaves the other probability unchanged.',
  'With P(A) = 0.4 and P(B) = 0.5, the independent overlap is 0.2. An overlap of 0.3 instead puts A at 60% among B.',
  'Events that exclude each other and both have positive probability must be dependent. Sample proportions alone cannot establish population independence.',
  'Would mutual exclusion leave each chance unchanged?',[
   challenge('A model gives failures A and B probabilities 0.2 and 0.3. Their joint probability is 0.06.','Are the failures independent in this model?',
    'Yes|No, both can happen|No, the rates differ','The overlap equals the product 0.2 × 0.3|Equal rates are required for independence|Independence forbids joint failures'),
   challenge('A fair spinner has six sectors. On one spin, events A and B mean landing on sector 1 and sector 2 respectively.','How are those events related?',
    'Exclusive and dependent|Exclusive and independent|Overlapping and independent','Given sector 1, the chance of sector 2 falls to zero|Fairness makes all events independent|Both have equal marginal probabilities, so they overlap'),
   challenge('A bag contains two gold and two gray tokens. Two are drawn without replacement.','After a gold token, how does the second gold chance change?',
    'It falls from ½ to ⅓|It remains ½|It rises to ⅔','Only one gold remains among three tokens|The original mix applies to each draw|Removing gold removes a gray token')
 ]);
 city('counting','Choose Tree','Decide whether swapping selections creates a new outcome.',
  'Multiply the available choices for successive roles. For an unordered group of k distinct items, divide the ordered count by k factorial, the number of orders of that group.',
  'From five crews choose a lead and a navigator in 5 × 4 = 20 ways. A two-crew panel with equal roles has only 10 possibilities because exchanging seats changes nothing.',
  'A repeated selection, a distinct role and a plain set follow different counting rules. Counts become probabilities only after weighting the outcomes.',
  'Does swapping the two volunteers give a new committee?',[
   challenge('Six volunteers choose an unordered two-person committee. Nobody can fill two seats.','How should the office count the committees?',
    'Divide 6 × 5 by 2|Keep all 6 × 5 orders|Allow all 6 × 6 pairs','Each pair appears once in each of two orders|The second person is a different office|A person can sit twice',measure('Distinct committees','committees',15)),
   challenge('Four different sensors can fill the first and second slots of a test bench. Each sensor can appear once.','How many ordered runs exist?',
    '12|6|16','Four first choices leave three second choices|Reversing the sensor order leaves the run unchanged|The same sensor can always fill both slots'),
   challenge('A sequence has three lights. Each independently chooses one of four colors and repeats are allowed.','Which count covers every possible sequence?',
    '4 × 4 × 4|4 × 3 × 2|4 choose 3','Every position retains all four choices|Used colors leave the supply|The locations of the colors do not matter')
 ]);
 // These scored records are separate from the adjustable bench and worked example.
 function warningRecord(storm){
   const hit=9,falseAlarms=99,total=hit+falseAlarms,share=100*hit/total;
   const item=storm?
     challenge(`A different site logs 1,000 observation periods. Only 10 have storms. The bell catches ${hit} and rings in ${falseAlarms} calm periods.`,
      'What should Mira tell a listener who hears the bell?',
      'A storm is still less likely than calm|The storm chance is 90%|The bell provides no information',
      'False alarms outnumber true alarms, even though a ring raises the storm probability.|The storm branch alone determines the answer|Any false ring makes a bell useless',
      measure('Total periods with a ring','periods',total)):
     challenge(`In a new batch of 1,000 checks, 10 are faulty. A warning flags ${hit} faults and ${falseAlarms} sound checks.`,
      'Which group defines the chance of a fault given a warning?',
      `All ${total} warnings|The 10 faults|The 990 sound checks`,
      'A warned check can come from either branch|Sensitivity already gives the chance of a fault after warning|Sound checks cannot trigger warnings',
      pct('Faults among warnings',share));
   item.caseLabel=storm?'Storm case · Use the new site below':'Fault case · Use the new batch below';
   item.numericHint=storm?
     `Use this site’s ${hit} storm rings and ${falseAlarms} calm rings. Count both groups, leaving out quiet periods.`:
     `Of this batch’s warnings, ${hit} mark faults and ${falseAlarms} mark sound checks. What fraction of all warnings mark faults? Convert that fraction to a percentage.`;
   item.solution=storm?
     `There are ${hit} + ${falseAlarms} = ${total} rings. The storm share among rings is ${hit} ÷ ${total}, about ${share.toFixed(1)}%, up from 1% overall.`:
     `The ${total} warnings include ${hit} faults and ${falseAlarms} sound checks. The fault share is ${hit} ÷ ${total} × 100%, about ${share.toFixed(1)}%.`;
   return item;
 }
 city('bayes','Bayes Tree','Update a base rate with a new signal.',
  'Begin with the share of real events before a signal. Multiply each branch by its own alert rate. Among alerts, divide the real alerts by all alerts to get the updated chance.',
  'In 1,000 checks, 20 events trigger 16 alerts. The other 980 checks trigger 49 alerts. Among the 65 alerts, 16/65 or about 24.6% are real.',
  'Sensitivity asks about alerts among events. A signal’s credibility also depends on the base rate and the false alerts among non-events.',
  'Could most flags be false despite high sensitivity?',[
   warningRecord(false),
   challenge('Lens A makes 80% of images and B makes 20%. A blurs 5% of its images and B blurs 20%.','Which lens most likely took a randomly chosen blurry image?',
    'They are equally likely|A is four times as likely|B is four times as likely','Each lens contributes 4% of all images as blur|The bigger image source must dominate every subgroup|The larger blur rate determines origin by itself'),
   challenge('A scanner lights up 30% of the time for both polished and rough stones. Before scanning, 20% are rough.','What is the chance a lit stone is rough?',
    '20%|30%|50%','The light is equally likely on both branches, so it preserves the mix|The light rate becomes the updated rough rate|Two branches must share alerts equally')
 ]);
 city('capital05','Bayes Tree Independence','Audit a warning system with a frequency tree.',
  'Trace cases from the base rate through the two detector branches. Compare the fraction of real alerts with the sensitivity. Keep the same detector settings when comparing populations.',
  'At 10% prevalence in 1,000 checks, 80% sensitivity catches 80 events. A 5% false-alert rate adds 45. The resulting share is 80/125, or 64%.',
  'Moving a detector can change the mix of alerts. Recheck the branch rates at the new site before claiming a forecast.',
  'Will a detector that catches nine out of ten storms usually be right when it rings?',[
   warningRecord(true),
   challenge('At a second site, 200 of 1,000 periods have storms. The bell rings during 90% of storms and 10% of calm periods.','With the same bell, why are more of its rings now reliable?',
    'Storms are more common here|The bell gained sensitivity|It no longer rings in calm weather','There are 180 true and 80 false rings|The denominator contains the 200 storms only|The 10% false-ring rate describes all rings',pct('True share of rings',100*180/260)),
   challenge('A ridge station reports 40 real alerts and 60 false ones. A valley has a lower event rate per observation period, with the same sensitivity and the same nonzero false-positive rate.','Can the valley quote the ridge’s 40% real-alert share?',
    'Expect a lower share|Expect the same share|Expect a higher share','A rarer event sends fewer cases down the real branch relative to the false branch|Equal sensitivity fixes the real-alert share|Fewer real events also mean fewer non-events')
 ]);

 // 06 · From single outcomes to many independent samples.
 city('random','Random Tree','Define what number one trial will record.',
  'A random variable assigns a number to each possible outcome. Distinct outcomes may map to the same number. Add their probabilities to find that value’s chance.',
  'Two fair coin tosses give HH, HT, TH or TT. Counting heads maps these to 2, 1, 1 and 0. One head occurs half the time.',
  'A count has discrete support. A model of precise waiting time may instead allow every real value in a range.',
  'Do two different paths have to give different scores?',[
   challenge('Two gates can open or stay closed. A technician logs the number open.','Which values are possible in one check?',
    '0, 1, 2|1, 2|OO, OC, CO, CC','Neither gate opening gives a count of zero|A trial needs at least one open gate|The variable records gate order'),
   challenge('A monitor idealizes an arrival time within an hour before it rounds to seconds.','Which quantity can vary continuously?',
    'The idealized time|The number arriving|The stored whole seconds','Between two possible times another time may occur|Rounding introduces infinitely many output values|Counts can take fractions of an arrival'),
   challenge('Rain, fog and sun have probabilities 0.2, 0.3 and 0.5 in an exclusive forecast. Rain or fog costs two credits and sun costs zero.','Which distribution belongs to cost?',
    'Two values of equal probability|Three equally likely costs|Only the expected cost occurs','The two costly outcomes combine into a single value|Every weather name must get a different cost|The average replaces all possible costs')
 ]);
 city('expectation','Expected','Distinguish a probability-weighted average from a typical single result.',
  'Multiply each value by its probability and add the contributions. With independent repeats of the same bounded experiment, the average tends toward this expectation.',
  'An instrument earns 0 points on ¾ of trials and 8 otherwise. Its expected score is 0 × ¾ + 8 × ¼ = 2 points, even though 2 never appears.',
  'An expectation may describe neither the most common outcome nor the risk of a large loss. Inspect the range and spread too.',
  'Can a long-run average be impossible on a single turn?',[
   challenge('A probe returns either zero files with chance 0.8 or ten with chance 0.2.','What does its expected file count describe?',
    'An average over many tries|The most frequent count|A guaranteed minimum','The average weights each count by its chance|Only the most likely count contributes|Every attempt returns the mean',measure('Expected files per attempt','files',2)),
   challenge('Plan A earns 4 points every turn. Plan B gives 0 or 8 with equal chance.','How should Mira compare them?',
    'Same mean, different risk|B has the larger mean|Equal means imply identical outcomes','The second plan varies around the first plan’s constant payoff|A higher maximum alone raises the average|Only averages determine loss risk'),
   challenge('A mission pays 12 credits with probability ¼ and zero otherwise. Launch always costs 4 credits.','Which average net result is plausible over many independent missions?',
    'A loss of 1 credit|A gain of 3 credits|A gain of 8 credits','Every launch incurs the cost, including failures|Subtract costs only from a successful launch|The full payout arrives on every mission')
 ]);
 city('binomial','Binomial Choose','Decide when a fixed number of attempts supports a binomial count.',
  'Count successes in n independent two-outcome trials with a common chance p. For exactly k successes, multiply the probability of one such sequence by the number of ways to place k successes.',
  'Three fair tosses yield exactly two heads in HHT, HTH or THH. Each has chance ⅛. Together they give 3/8, and the mean count is n × p = 1.5.',
  'Stopping at the first success changes the trial count. Common interference can also make the outcomes dependent.',
  'Can the hits occur in several different orders?',[
   challenge('Four independent attempts each hit with probability ½. The score counts hits.','Which calculation gives exactly one hit?',
    '4 × (½)⁴|1 − (½)⁴|(½)⁴','Any one of four slots can hold the sole hit|Any nonzero count means exactly one|Only the first slot can be a hit',pct('Chance of one hit',25)),
   challenge('Ten lamps share one switch that fails for all of them together. Each lamp is off with marginal chance 0.1.','Is a binomial model for the number off justified?',
    'No, the outcomes are linked|Yes, because all rates match|Yes, because there are ten lamps','The common switch makes failures coincide|A shared chance ensures independence|A fixed number removes shared influences'),
   challenge('A team tries independent links with a constant success chance until the first connection.','What prevents a binomial model for attempts needed?',
    'The number of attempts varies|Each attempt has two outcomes|The chance stays fixed','The stopping rule makes length itself the random variable|Two outcomes force every count to be binomial|Each new trial removes the previous one')
 ]);
 city('poisson','Poisson','Match an event count to its exposure interval.',
  'A constant-rate Poisson process models arrivals occurring singly with independent counts in disjoint intervals. The expected count λ is the rate times exposure. The count variance also equals λ numerically.',
  'At two arrivals per hour, a 30-minute exposure has λ = 1. Zero arrivals then has probability exp(−1), about 36.8%. Fractional expected counts are allowed.',
  'Clustering, periodic bursts or varying exposure can invalidate a simple common-rate model. A clock duration itself is a different kind of outcome.',
  'Would cutting an exposure in half also halve its expected count?',[
   challenge('A stable detector registers six particles per hour under a Poisson model. It runs for 20 minutes.','What adjustment belongs in the forecast?',
    'Use one third of the hourly mean|Keep the hourly mean|Multiply the hourly mean by 20','Twenty minutes is one third of an hour|Each observation window is one hour by definition|A minute has the same exposure as an hour',measure('Expected count in 20 minutes','particles',2)),
   challenge('Ten-minute counts have mean 4 and variance 35 over thousands of windows. Arrivals come in clusters.','How should the observatory respond?',
    'Investigate clustering and rate variation|Accept the constant-rate model from its mean|Replace counts by waiting times in the same formula','The spread greatly exceeds the simple Poisson prediction|Every count model has variance larger than its mean|Clustering guarantees independent increments'),
   challenge('Two disjoint five-minute windows of one constant-rate Poisson process each average 1.5 arrivals.','What describes the combined count?',
    'Poisson with mean 3|Poisson with mean 1.5|Exactly three arrivals','Independent Poisson counts add their means|Units cancel when exposures are combined|An integer expectation fixes the outcome')
 ]);
 city('normal','Normal','Read normal probability as area between thresholds.',
  'A normal curve is symmetric around its mean. The standard deviation sets its width. Use z = (reading − mean) / SD to compare positions. Accumulated area gives probability.',
  'For a mean of 50 ms and SD of 5 ms, 55 ms is one SD above center. About 84.1% of readings lie below it, leaving about 15.9% above.',
  'The height at one point is density. A continuous model gives that exact point probability zero. Check boundaries and skew before using an unbounded bell curve.',
  'Would a wider curve leave less probability near the center?',[
   challenge('Normal delays have mean 100 ms and SD 10 ms. Flag delays above 120 ms.','Which area counts flags?',
    'Right of the standardized threshold|Left of the standardized threshold|Between the two symmetric cutoffs','The rule selects only the upper tail|Both unusually short and long delays are flagged|The height at 120 gives the entire area',measure('Threshold relative to the mean','SD',2)),
   challenge('A centered normal error keeps its mean while the SD doubles. The accepted range stays fixed at ±1 mm.','What happens to the share accepted?',
    'It decreases|It stays the same|It increases','The fixed endpoints are now closer in SD units|Symmetry fixes the area in every interval|A wider curve adds total probability'),
   challenge('A spectrometer displays 5.0 after rounding to the nearest tenth. Underlying readings follow a continuous normal model.','Can a displayed 5.0 have positive probability?',
    'Yes, it represents an interval|No, every display is a point|Only if the mean is 5.0','A range of underlying values rounds to the same label|Density and probability are identical|Only the mean has positive point mass')
 ]);
 city('simulation','Binomial Expected','Reproduce a simulation and diagnose noise across runs.',
  'Specify a model, a statistic and a seed, the starting number for a reproducible stream of draws. Estimate an event chance by counting hits across trials. Compare several seeds.',
  'If 72 of 200 simulated launches connect, the estimate is 36%. A new seed gives another estimate. Four times as many independent draws roughly halves typical simulation error.',
  'Repeating a seed replays the same stream in the same algorithm. Larger runs reduce simulation noise while leaving a misspecified model in place.',
  'Will an exact replay provide new independent evidence?',[
   challenge('Two teams simulate a beacon using identical code, parameters, seed and trial order. Every result agrees.','What have they established?',
    'The run is reproducible|The beacon model is physically correct|They doubled the independent trials','Both runs reconstruct the same stream|Identical output validates every assumption|A replay supplies fresh random draws'),
   challenge('Mira observes 47 eclipses in 500 independent simulated seasons, then 55 in another 500.','What explains this difference under an unchanged model?',
    'Finite-run variation can explain it|The simulation must be broken|One run must equal the true rate','Hit counts fluctuate even for one fixed probability|Changing the seed changes the physical law|Exactly 500 trials eliminate all noise',pct('First run eclipse rate',9.4)),
   challenge('A traffic simulation assumes independent arrivals. Real arrivals come in convoys. A million draws give a stable estimate.','What remains unresolved?',
    'Dependence in the model|The need to keep only one seed|Whether the simulated counts are integers','More draws refine the answer to the assumed model|Stability proves physical accuracy|Simulations automatically detect omitted mechanisms')
 ]);
 city('sampling','CLT Expected','Build a distribution whose observations are statistics from repeated samples.',
  'Take equal-sized independent samples from one population. Each sample contributes one mean. The collection of means shows how estimates vary across repeated studies.',
  'Suppose each survey measures 16 independent distances. After 100 surveys there are 1,600 distances and 100 survey means. Plotting those means shows the sampling distribution approximately.',
  'More replications clarify the shape of that distribution. Increasing the size of each sample changes its spread.',
  'Does every original measurement become a point in the distribution of means?',[
   challenge('A simulator runs 200 surveys of 12 readings each and stores only each mean.','What is one observation in the resulting histogram?',
    'One survey mean|One sensor reading|The grand total','Each replication reduces twelve values to one estimate|All raw readings are pooled|Only the last survey contributes',measure('Entries in the histogram','means',200)),
   challenge('A flight lab repeats surveys of 25 independent flights, then surveys of 100 from the same population with finite positive variance.','What happens to the typical spread of survey means?',
    'It halves|It quadruples|It stays fixed','The SD of the mean scales with one over the square root of sample size|The raw spread disappears when the sample grows|Four times the data gives four times the error'),
   challenge('A replay station doubles the number of independent simulated samples while keeping ten readings per sample.','What is likely to improve?',
    'The estimate of the sampling distribution|The true precision of a ten-reading mean|The instrument calibration','More replications reveal the same sampling law in greater detail|Each sample now has twice as many readings|Calibration bias vanishes on repetition')
 ]);
 city('clt','CLT Normal','Separate a normal approximation for averages from the shape of the original population.',
  'For independent identically distributed observations with finite, positive variance, the standardized sample mean approaches a standard normal distribution as sample size grows.',
  'In a population of rare delays, individual times may have a long right tail. Large sample means can be nearly bell-shaped even while individual times remain skewed.',
  'There is no universal safe sample size. Strong skew may need large samples. Repeated copies of a single reading violate independence.',
  'Can bell-shaped averages come from a skewed population?',[
   challenge('Independent waits have a long right tail and a finite positive variance. Means of 400 waits look symmetric.','What can that shape describe?',
    'Variation of sample means|A change in individual waits|The disappearance of all extreme waits','Averaging many independent values can soften skew|Each wait must have become normal|Every sample contains identical waits'),
   challenge('A team copies one reading 100 times and invokes the central limit theorem for the average.','What is the flaw?',
    'The copies share one random value|One hundred is always too small|Averages must use different units','The average still equals that single observation|A repeated value adds new independent information|The theorem requires continuous observations'),
   challenge('Only one in 1,000 independent transmissions fails. In batches of 30, most observed failure fractions equal zero.','Is a bell approximation a safe default?',
    'No, the mass at zero dominates|Yes, 30 always suffices|Yes, binary data are already normal','Thirty tries give only 0.03 expected failures|Every average follows an exact bell curve|Rare events create symmetry in small batches')
 ]);
 city('capital06','Binomial Poisson Normal CLT','Choose a forecast model and challenge an approximation.',
  'Identify the outcome and the way it is generated. Fixed independent opportunities suggest a binomial count. An exposure clock with independent steady arrivals suggests a Poisson count.',
  'In 20 trials at p = 0.01, the mean count is 0.2. The exact zero chance is 0.99²⁰, about 82%. A continuous bell curve can assign material probability below the possible count range.',
  'Compare a proposed approximation with exact or simulated tail probabilities near the decision boundary. Check both expected successes and expected failures.',
  'Will 20 attempts guarantee an accurate normal approximation?',[
   challenge('Ten independent links each drop with chance 0.02. Engineers want the chance of no drops.','Which forecast should they use?',
    'Exact binomial zero probability|Normal density at zero|Poisson model for link duration','The fixed trials have very few expected drops and a hard lower bound|A count of ten forces a symmetric distribution|The duration is the measured outcome',measure('Expected dropped links','links',.2,.001)),
   challenge('The forecast desk counts arrivals over 30 minutes. Disjoint windows are independent, the rate is stable and arrivals occur singly. There is no fixed number of slots.','Which model fits this mechanism?',
    'Poisson count|Binomial with 30 trials|Normal model of each timestamp','Exposure sets the expected count without imposing a maximum|Only one arrival can occur per minute|Timestamps must be symmetric in any window'),
   challenge('An archive has 400 independent pass checks with common pass chance 0.5. The desk needs the chance of 220 or more passes.','Which approximate calculation is best defended?',
    'Normal area above 219.5, checked against the binomial|Normal density at 220|Poisson with variance 200','Both outcomes are common and the half-step includes the whole 220 bin|The height at one count sums the upper tail|A fixed trial count gives variance equal to its mean')
 ]);

 // 07 · Estimation. Old Faithful figures refer to R's finite 272-row archive.
 city('parameters','Data Estimate','Name a target population and separate its parameter from an estimate.',
  'A parameter describes the target population. An estimator is a rule applied to a sample. Its result for the sample at hand is the estimate.',
  'Take all 272 waits in the Old Faithful archive as one finite population. Their mean is about 70.90 minutes. The first 12 average 71.33 minutes and the last 12 average 68.17.',
  'Changing the sample changes the estimate. An archive average may fail to describe future eruptions, especially if conditions change.',
  'Can one archive give two different estimates of the same fixed mean?',[
   challenge('Mira wants the average of all 272 waits in the Old Faithful archive. She currently has the first 12.','What role does the mean of 12 play?',
    'Estimate of the archive mean|Parameter for the whole archive|Guaranteed mean for next year','The estimate uses a subset of the target records|The first rows define the target regardless of the question|Archived values determine future waits exactly'),
   challenge('A fleet includes 500 batteries. The office wants the fraction that last eight hours. A random sample of 40 has 34 that do.','Which quantity is unknown?',
    'The fraction in the fleet|The observed fraction in 40|The number tested','The sample result is known while 460 other outcomes remain unseen|A random sample gives the exact fleet fraction|A proportion cannot be estimated from a sample',pct('Observed sample fraction',85)),
   challenge('Every call in March is available. The desk now wants the typical call duration for next March.','What changed when the question shifted?',
    'The target population|The stored March observations|The units of duration','A complete past record can still leave a future target uncertain|A census always covers future calls|Changing the target must change each measurement')
 ]);
 city('estbias','Estimate','Detect a persistent offset across repeated samples.',
  'Bias is the expected estimate minus the target. Average over repetitions of the same design. A single error from one study does not by itself establish bias.',
  'Across equally likely samples an estimator gives 8, 10 or 12 kg for a 10 kg target. Its average is 10 kg. Adding 2 kg each time creates a bias of +2 kg.',
  'An estimator with little scatter can consistently miss the target. Larger samples cannot repair a fixed calibration offset.',
  'Could an instrument that hardly varies still be biased?',[
   challenge('A scale measures a 50 g reference repeatedly. Its long-run average reading is 52 g.','How would you describe the systematic error?',
    'Upward bias|Downward bias|No bias because readings repeat','The long-run reading exceeds the target|Scatter determines the direction of bias|Repeated measurements automatically cancel offsets',measure('Bias, using estimate minus target','g',2)),
   challenge('A sample mean is unbiased under the specified design. Today it misses the population mean by 3 minutes.','What follows?',
    'This error is possible|The procedure must be biased|Unbiased means no individual error','A centered sampling distribution can still have spread|Every repetition must equal its expectation|Only biased estimators can vary'),
   challenge('A city survey reaches only daytime workers. They favor early opening more often than the excluded night workers. Both groups are in the target.','What happens if the office surveys every daytime worker?',
    'The coverage bias persists|All bias disappears|The estimated preference becomes too low','A complete daytime census still omits the less favorable group|A census of any subgroup represents the whole city|The missing night shift favors earlier hours more')
 ]);
 city('se','Confidence CLT','Distinguish variability of readings from uncertainty in their average.',
  'Standard deviation describes individual readings. Standard error is the standard deviation of an estimator across repeated samples. For independent draws, the mean’s SE is the population SD divided by √n.',
  'With an SD of 12 s and 36 independent observations, the mean has SE 12/6 = 2 s. Use the sample SD to estimate this when the population SD is unknown.',
  'Repeated measurements on one unit can be correlated. An independent-row formula may then understate the uncertainty.',
  'Should five times as many readings cut standard error fivefold?',[
   challenge('A population of independent timing errors has SD 15 ms. The lab averages 25 errors.','Which spread does the SE describe?',
    'Spread of repeated sample means|Spread of raw errors|Size of the calibration offset','The averaging rule divides the raw SD by √25|A mean has the same spread as each reading|Standard error measures systematic bias',measure('SE of the mean','ms',3)),
   challenge('A survey goes from 40 to 160 independent people sampled under the same conditions.','How should the estimated mean’s theoretical SE change?',
    'Shrink by half|Shrink to a quarter|Double','The square root of sample size doubles|Four times as many people always quarters the SE|The raw SD must double'),
   challenge('A farm logs 100 readings from each of three greenhouses. The question concerns variation across greenhouses.','Why hesitate before using 300 as the independent sample size?',
    'Readings within a greenhouse can move together|Only even sample sizes are independent|All 300 share a unit of measurement','Common conditions link readings within a site|A distinct timestamp ensures independence|More rows always mean more independent sites')
 ]);
 city('intervals','CI Wilson Confidence','Connect an interval’s endpoints to its target and uncertainty.',
  'For independent normal readings with unknown population SD, a two-sided t interval for a mean is the sample mean plus or minus a critical t multiplier times its estimated SE.',
  'With sample mean 30 s, SE 2 s and a t multiplier of 2.26, the margin is 4.52 s. The mean interval runs from 25.48 to 34.52 s.',
  'A mean interval describes plausible averages under the model. Predicting one new reading calls for a prediction interval. Proportions need a suitable count method.',
  'Would this interval contain nearly all individual readings?',[
   challenge('A 95% t interval for mean travel time runs from 18 to 26 minutes.','What does it estimate?',
    'Population mean travel time|Range covering 95% of trips|Duration of the next trip','The endpoints describe uncertainty about a mean|Every trip must lie between the bounds|The next observation is the population mean',measure('Half-width of the interval','min',4)),
   challenge('Twelve independent trials produce zero defects. A symmetric plug-in formula gives [0, 0] for the defect chance.','How should Mira refine this?',
    'Use a binomial method such as a Wilson interval|Declare defects impossible|Apply a normal mean interval to the twelve zeros','A small sample can miss a positive event probability|Observed zero fixes the population chance|Twelve identical values reveal every future outcome'),
   challenge('The same normal sample is used for two-sided 90% and 99% t intervals for a mean. The sample SD is positive.','How will the intervals differ?',
    'The 99% one is wider|The 99% one is narrower|Their centers must shift','Greater coverage requires a larger critical multiplier|Extra confidence creates new data|The sample mean depends on the confidence level')
 ]);
 city('coverage','CI Confidence','Test a confidence procedure over repeated studies.',
  'Fix a population parameter, draw fresh samples and build an interval by the same rule each time. Coverage is the probability that a fresh interval contains the fixed target.',
  'In one run, 189 of 200 intervals capture the target. That is 94.5%. A method with 95% coverage can produce other fractions in finite runs.',
  'Coverage describes a repeated procedure under its assumptions. A particular computed interval either contains the parameter or misses it.',
  'Must a valid 95% procedure capture the target exactly 95 times in 100 studies?',[
   challenge('A simulator marks 96 of 100 intervals as covering a known mean. Each interval came from a fresh sample.','What does the count measure?',
    'Empirical coverage of the procedure|Probability the last interval is correct|Share of all readings inside one interval','Each mark checks one interval against the fixed target|The target is redrawn for every observation|The last interval contains 96 readings',pct('Empirical coverage',96)),
   challenge('Two independent runs of 20 nominal 95% intervals miss the target zero times and twice.','Why need this cause no alarm?',
    'Small batches show sampling variation|The target means must differ|A valid procedure must miss once in each batch','The nominal level describes a long-run chance|Every set of twenty has a fixed miss quota|A missed interval changes the population parameter'),
   challenge('A procedure produces tight intervals using only the brightest stars. The target is the mean brightness of all stars in a catalog.','Is 95% coverage of the catalog mean guaranteed?',
    'No, the sampling rule excludes dim stars|Yes, tight intervals guarantee it|Yes, the level corrects the design','Repeated samples stay biased toward bright objects|Greater precision ensures the correct center|Confidence levels compensate for missing groups')
 ]);
 city('precision','Size CI','Plan a sample for a target margin under stated assumptions.',
  'For independent normal draws with known SD σ, a two-sided mean interval has margin z × σ / √n. Choose the confidence level first and round the required sample size upward.',
  'At 95% confidence, z is about 1.96. For σ = 10 mm and a 2 mm margin, (1.96 × 10 / 2)² = 96.04, so plan for 97 complete measurements.',
  'This calculation assumes the specified spread, independent observations and complete responses. Clustering or missing responses may require a larger plan.',
  'Would halving the target margin merely double the required sample?',[
   challenge('A designer wants half the present margin with the same confidence and known SD. The current margin uses 25 independent draws.','How must the sample size change?',
    'Multiply it by four|Double it|Halve it','The margin changes with the inverse square root of sample size|The margin is inversely proportional to sample size|Fewer observations narrow the interval',measure('Required independent draws','draws',100)),
   challenge('The formula gives 38.1 completed runs to meet a maximum margin.','What is the smallest valid plan?',
    '39 completed runs|38 completed runs|38 invitations','Rounding down would slightly exceed the allowed margin|Decimals always round to the nearest whole number|Every invitation produces a completed run'),
   challenge('A survey team doubles its assumed SD while keeping the confidence and margin fixed.','What happens to the unrounded sample plan?',
    'Four times as large|Twice as large|Unchanged','The required size scales with the square of SD|A wider population always produces a narrower mean interval|Only the confidence level determines size')
 ]);
 city('capital07','CI Confidence Size','Defend a 95% procedure and diagnose systematic misses.',
  'Simulate fresh independent samples, count captures of a known target and compare widths. Then shift the measuring device while keeping the true physical target fixed.',
  'If 950 of 1,000 intervals cover 50 mm, the observed coverage is 95%. A persistent +4 mm shift can make intervals narrow around a value far from 50 mm.',
  'The model for nominal coverage must fit the target and the data collection. Repeating a biased procedure more precisely can drive its coverage down.',
  'Will a larger sample always cure undercoverage?',[
   challenge('Across 500 fresh studies using a 95% procedure, 474 intervals cover a known target.','How should the Institute describe the run?',
    'Close to the promised long-run coverage|A proof that every interval works|A failure because one extra interval missed','Repeated batches can differ slightly from the nominal rate|Each batch must hit exactly 475 times|The 474th interval covers 95% of measurements',pct('Observed coverage',94.8)),
   challenge('One nominal 95% confidence interval for the fixed mean is [47, 51] mm. The unknown mean has no probability model assigned to it.','Which public claim can the Institute defend?',
    'The procedure targets 95% coverage over fresh samples|There is a 95% chance this fixed mean is in this fixed interval|95% of individual objects must lie between 47 and 51 mm','The sampling rule varies the endpoints from study to study|The fixed target changes after the data arrive|A mean interval predicts each object'),
   challenge('Calibrated coverage is close to 95%. A new sensor reads 4 mm high. The simulated intervals for the physical mean now miss more often as sample size grows.','What is the best redesign?',
    'Correct the offset and validate again|Keep the offset and only increase the sample|Exclude all simulated misses','Narrower intervals concentrate around the shifted reading mean|Bias disappears as SE approaches zero|Removing failures estimates natural coverage')
 ]);

 // 08 · Evidence under a specified model.
 city('hypotheses','Hypothesis Power','Set a testable claim before the outcomes arrive.',
  'State the population quantity, comparison value and direction. The null supplies a reference for evaluating evidence. A two-sided alternative treats either departure as relevant.',
  'For a calibration target of 20 g, write H₀ as mean = 20 g and H₁ as mean ≠ 20 g. For an increase-only question compare mean ≤ 20 g against mean > 20 g.',
  'Deciding the direction after seeing the sign can inflate false alarms. A hypothesis must concern the population quantity identified in the design.',
  'Could both faster and slower readings matter to calibration?',[
   challenge('A timing standard requires an average of 50 ms. Drifting either way matters.','Which pair should be filed before testing?',
    'Mean = 50 versus mean ≠ 50|Mean ≤ 50 versus mean > 50|Observed sample mean = 50 versus observed sample mean ≠ 50','Both population departures matter|Only positive drift violates calibration|The observed statistic is the unknown target'),
   challenge('An improvement trial asks whether a redesigned pump raises the population mean flow above 7 L/min. A drop cannot count as success.','Which alternative matches this planned claim?',
    'Mean > 7|Mean ≠ 7|Mean < 7','Only increased population flow answers the question|Any change proves improvement|The alternative should reverse the desired direction'),
   challenge('A pilot sees a lower result than expected, then switches the filed two-sided analysis to a lower-tail test.','How should the report treat that switch?',
    'Label it exploratory and retain the planned analysis|Present it as planned|Drop all results on the other side','The direction was chosen using the observed data|A smaller p-value justifies changing the question|One tail is interchangeable with two')
 ]);
 city('randomization','Shuffle Hypothesis','Recreate a random assignment under a sharp no-effect claim.',
  'Under a sharp null, changing an assignment would change no unit’s outcome. Reassign labels according to the actual design. Each possible allocation gives a new difference between group means.',
  'If two of four units received a treatment by simple random choice, six allocations are possible. Count every allocation at least as extreme as the observed one, including ties.',
  'Shuffle whole units at their assignment level. Blocks, pairs and clusters restrict the legal shuffles. A two-sided absolute difference counts departures of either sign.',
  'Do ties at the observed distance belong in the tail?',[
   challenge('Two of four cameras were randomly chosen for a new lens. All six assignments were equally likely. Under no effect, two have absolute differences at least as large as observed.','What belongs in the exact tail?',
    'Both extreme assignments|Only the assignment actually used|Only positive differences','The rule compares absolute gaps across all legal assignments|The observed assignment must be excluded|A negative gap is always weak evidence',pct('Two-sided exact tail',100/3)),
   challenge('The trial randomized one member in every matched pair to each layout.','How should the null replay work?',
    'Swap labels within each pair|Mix everyone freely|Shuffle measurements within each person','The assignment rule allowed only within-pair exchanges|The null dissolves the original blocks|A person received both layouts'),
   challenge('Six classrooms were assigned as whole units. Twenty learners in each classroom contributed scores.','Which labels may move together?',
    'All scores in a classroom keep the same treatment label|Each learner gets an independent shuffle|Every score keeps its original group forever','Classrooms received the randomized assignment|More learner rows create more randomized units|A null model forbids any reassignment')
 ]);
 city('pvalues','Evidence Power','Interpret tail probability without reversing what is given.',
  'A p-value asks how often the test statistic would be at least as extreme under the specified null model and analysis. Choose the direction and statistic in advance.',
  'Out of 1,000 equally likely null allocations, 24 are as extreme or more. The exact p-value is 0.024. This fraction concerns allocations under a model.',
  'A p-value does not assign probability to the hypothesis. A large value can reflect imprecision. A small value by itself gives neither the size nor the practical value of an effect.',
  'Does p = 0.03 put the null hypothesis at 3% probability?',[
   challenge('A planned two-sided test reports p = 0.03 under a no-difference model.','What can the report state?',
    'About 3% of null results are this extreme or more|The null has a 3% chance of being true|The effect is 3% larger','The reference distribution assumes the null and the stated procedure|The tail probability is a posterior probability|The p-value is the effect in percent'),
   challenge('A small noisy trial reports p = 0.48 with a wide interval covering important effects in either direction.','Which description is justified?',
    'The evidence is inconclusive|The treatments are equivalent|There is a 48% chance of failure','The design leaves substantial effects compatible with the data|Every large p-value proves equality|A wide interval rules out important gains'),
   challenge('Two equally standardized statistics are +2 and −2 under a symmetric continuous null. Both tests were two-sided.','How do their p-values compare?',
    'They are equal|Only the positive statistic has a tail|The negative statistic doubles the p-value','The planned rule compares absolute distance from zero|Values below zero cannot be extreme|The direction changes the sample size')
 ]);
 city('effects','Evidence T','Evaluate magnitude, direction and uncertainty on a meaningful scale.',
  'An effect size describes the size of a comparison. Name the subtraction order and units. A standardized difference divides the gap by a specified SD. Compare the interval to a meaningful threshold.',
  'A delay drops from 80 to 76 ms. Old minus new is a 4 ms saving. With reference SD 8 ms it equals 0.5 SD. A 1 to 7 ms interval still allows savings below a 5 ms goal.',
  'Statistical evidence for a nonzero effect can coexist with little practical benefit. A standardized score inherits the choice of spread and reference group.',
  'Can a precisely measured gain still miss the design target?',[
   challenge('A tool saves an estimated 2 s per job, with a 95% interval from 1 to 3 s. Adoption requires at least 5 s saved.','How does the estimate compare with the goal?',
    'The whole interval falls below the goal|The goal is met because zero is outside|The interval proves exactly 2 s','Even the upper endpoint is short of the minimum useful saving|Significance alone determines adoption|The midpoint is the only possible effect'),
   challenge('New lenses resolve 24 lines on average, old lenses 20. The agreed reference SD is 8 lines.','In the direction new minus old, how should the change be expressed?',
    'A positive gain|A negative loss|No change because groups differ','The mean gain is four lines and the SD sets the comparison scale|The denominator must be the sample size|The subtraction should reverse the stated order',measure('Gain divided by reference SD','SD',.5,.001)),
   challenge('One lab reports a 10% relative gain from a baseline of 10 units. Another reports a 5% relative gain from 100 units.','Which lab shows the greater absolute gain?',
    'The second|The first|They are equal','The second gains 5 units while the first gains 1|The larger percentage always wins|Relative gains ignore baseline values')
 ]);
 city('errors','Errors Power','Classify a decision using the truth assumed in the scenario.',
  'A Type I error rejects a true null. A Type II error fails to reject a false null. The first is controlled by the test level. The second depends on the actual alternative.',
  'A drift alarm uses no drift as its null. A false alarm is Type I. Missing a real drift is Type II. Power is the chance of detecting a specified real drift.',
  'The observed decision alone cannot tell which error occurred when the true state is unknown.',
  'Is a missed change the same kind of mistake as a false alarm?',[
   challenge('A reference clock has no drift. A test rejects the no-drift null.','Which cell in the decision table describes the result?',
    'Type I error|Type II error|Correct detection','A true null was rejected|A real drift went undetected|The test result determines the physical truth'),
   challenge('A sensor has a true offset of 3 mm, yet its planned test fails to reject zero offset.','What happened?',
    'Type II error|Type I error|A correct decision','The null was false and the test missed the change|A true null was rejected|Failure to reject establishes zero offset'),
   challenge('A design has 80% power against a particular 5-unit improvement. Imagine that improvement is real.','Which error remains possible on the other 20% of repetitions?',
    'Type II|Type I|Neither, power guarantees detection','The missed share is one minus power at this alternative|A true improvement makes the null true|Only the significance level matters')
 ]);
 city('power','Errors Power Size','Design for the chance of detecting a specified effect.',
  'Power is the chance that the planned test rejects the null when a particular alternative is true. Set a meaningful shift, expected noise, test level and sample size before collecting data.',
  'A design detects a real 4 mm shift in 850 of 1,000 imagined repeats. Estimated power at that shift is 85%. Smaller shifts can be harder to detect.',
  'Power applies to a named alternative and design. Tightening the false-alarm threshold generally reduces power at fixed sample size.',
  'Can adding independent measurements improve detection without changing the false-alarm level?',[
   challenge('A trial has 90% power against a true 6 s saving.','What does the designer expect?',
    'Detection in about 90% of such trials|A 90% probability of a saving|A 90% reduction in time','The calculation assumes that specific saving is real|Power assigns a probability to the alternative|The time saved is measured as power',pct('Chance of missing that saving',10)),
   challenge('A two-sided design with fixed sample size and noise lowers its level from 5% to 1%.','What generally happens to detection at a fixed real shift?',
    'Power falls|Power rises|Power is fixed at 99%','The rejection boundaries move farther from zero|Stricter evidence makes real effects bigger|Reducing Type I errors automatically removes Type II errors'),
   challenge('Designers must detect a small speed gain despite high noise, at a fixed level.','Which change can improve power honestly?',
    'Plan more independent units|Duplicate existing rows|Choose the tail after seeing results','More independent measurements can reduce the SE|Copies count as new information|A post hoc direction preserves the original error rate')
 ]);
 city('multiplicity','Correction Evidence','Protect a family of comparisons against false discoveries.',
  'Testing many claims gives more opportunities for chance findings. Define the family first. Bonferroni compares each p-value to α divided by the number of tests. Holm uses ordered thresholds.',
  'For five planned tests and a family level of 0.05, a Bonferroni cutoff is 0.01. A raw p of 0.02 misses that cutoff even though it is below 0.05.',
  'Familywise error concerns any false rejection. Benjamini–Hochberg targets the expected false share among rejections under appropriate dependence assumptions. State which risk matters.',
  'Would reporting only the smallest p-value erase the other tests?',[
   challenge('An analyst screens ten endpoints and publishes the smallest raw p = 0.012. Use Bonferroni with family level 0.05.','Does this result pass the planned family rule?',
    'No|Yes, 0.012 is below 0.05|Yes, only one endpoint was reported','The cutoff is 0.05 divided by ten|Only published tests count|Every family uses a 0.05 cutoff per test',measure('Per-test cutoff as a decimal','probability',.005,.00001)),
   challenge('An observatory requires the probability of even one false signal in a family to stay below a bound.','Which policy targets that risk?',
    'Holm familywise adjustment|Average false share control alone|Report unadjusted positives only','The event to limit is at least one false rejection|The expected false share equals the chance of any false alarm in all settings|Selecting a positive result reduces the family size'),
   challenge('A discovery screen can tolerate some false leads. It predefines independent valid tests and wants to limit the expected false proportion among discoveries.','Which procedure directly targets this criterion?',
    'Benjamini–Hochberg|Selecting the smallest unadjusted p-value|Repeating until a signal appears','The target is the false discovery rate|The target requires no error control|Extra looks erase false discoveries')
 ]);
 city('capital08','Evidence Correction Power Shuffle','Audit an exaggerated claim and repair the next study.',
  'Identify the experimental unit, original hypothesis, tested family, effect size, uncertainty and stopping rule. Match the headline to that evidence. Reserve a fresh sample for confirmation.',
  'One raw p = 0.03 among 20 outcomes becomes 0.60 under Bonferroni. If a 0.4 s gain is far below the 3 s design goal, report that gap alongside the interval.',
  'A correction for listed comparisons cannot repair hidden analyses, broken randomization or biased sampling. Plan the next test and decision threshold before looking.',
  'Does a promising result found during a broad search count as confirmation?',[
   challenge('A lab screens eight outcomes and claims a breakthrough from the best raw p = 0.02. The family level is 0.05. Its estimated 1 s saving misses a 4 s goal.','What should the Findings Bureau publish?',
    'An exploratory lead with a need for confirmation|A proven useful effect|A proof that the effect is exactly zero','The Bonferroni result misses the family level and the point estimate falls short of the goal|The smallest p-value settles importance|Missing the family cutoff proves equality',measure('Bonferroni adjusted p','probability',.16,.001)),
   challenge('A team stopped the first day p fell below 0.05 after many unplanned looks. A redesign must keep its advertised error rate.','Which protocol best supports confirmation?',
    'Use a fresh powered study with a fixed analysis time|Treat each look as the only test|Keep checking until significance returns','The new plan fixes the stopping rule before seeing the results|Looking repeatedly cannot change error rates|Stopping with a positive result guarantees power'),
   challenge('Two entire schools received different teaching methods. A report treats 600 student scores as 600 independent assignments.','What should the next comparison change?',
    'Randomize many schools and account for clustering|Duplicate each score for precision|Use only students with improved scores','Schools received treatments and site effects can mimic treatment effects|A score is automatically an independent assignment|Dropping weak scores balances the schools')
 ]);

 // 09 · Select the unit first, then the analysis.
 city('independent','T CI','Compare two independent means without assuming equal variances.',
  'For separate groups, Welch’s t statistic divides the observed mean difference by its SE under a zero gap. Square the SE to get the sum of the two sample variances divided by their respective group sizes.',
  'If means are 14 and 10 s with estimated mean SEs of 1 and 2 s, the gap is 4 s. The combined SE is √(1² + 2²) ≈ 2.24 s, giving t ≈ 1.79.',
  'Check independent units and the shapes of both groups, especially with small samples. Welch allows unequal variances but cannot repair paired records or confounding.',
  'Do two groups have to share the same variance?',[
   challenge('Two unrelated crews test different interfaces. Each participant contributes one time. Their group spreads differ, with no severe outliers.','Which analysis directly compares population mean times?',
    'Welch two-sample t test|Paired t test|Paired differences by rank','Independent groups can have unequal variances|Matching by similar times creates genuine pairs|Every participant used both interfaces'),
   challenge('On independent measurements, design A averages 26 ms and B averages 20 ms. The estimated SE of A minus B is 3 ms.','Which direction does the estimate support?',
    'A is slower on average in this sample|A is faster on average in this sample|The sample means agree','Positive A minus B means A took longer|A positive delay is a speed gain|The SE must be subtracted from each observation',measure('t for zero difference','SE units',2)),
   challenge('A school selects volunteers for one robot workshop. A different school supplies all controls. Welch’s interval excludes zero.','What remains unresolved?',
    'School and selection differences may explain the gap|Equal variances would prove causation|The interval establishes random assignment','The design confounds workshop exposure with school|Adjusting degrees of freedom removes selection bias|An interval can reconstruct missing randomization')
 ]);
 city('paired','T CI','Use within-unit changes when records are naturally matched.',
  'Match by a stable identifier. For each unit compute a signed difference. A paired t test applies a one-sample comparison to those differences, preserving within-pair dependence.',
  'Three instruments read 10, 20 and 30 ms before adjustment, then 12, 19 and 33. After minus before gives 2, −1 and 3 ms. Only three changes are independent candidates.',
  'Check independence across pairs and the shape of the differences. Missing partners, order effects and unrelated matches can undermine the comparison.',
  'Should two measurements on one operator count as two independent operators?',[
   challenge('Eight operators try both layouts in randomized order. Each has two completion times.','What is the input to a paired t test?',
    'One within-operator difference per operator|Sixteen independent times|Two group averages alone','Operator identity links the two measurements|Randomizing order makes the times unrelated|Group means retain all pairing information',measure('Number of paired differences','pairs',8)),
   challenge('A, B and C start at 9, 12 and 15 units. Their own follow-up readings are 11, 13 and 21.','Which change series respects follow-up minus baseline?',
    '2, 1, 6|−2, −1, −6|6, 1, 2','Keep each identifier and subtract its baseline from its follow-up|Sorting by amount is required before matching|The baseline must always come first in subtraction',measure('Average change','units',3)),
   challenge('Before and after files lost their participant IDs. Their sample sizes are equal.','Should the lab sort both lists and pair by rank?',
    'No, recover the original links|Yes, equal sizes guarantee a match|Yes, smaller paired error validates sorting','Ordering by the response invents dependence|Equal counts identify each participant|Reducing the SE verifies data integrity')
 ]);
 city('categorical','Counts Exact Matched','Compare categorical outcomes with expected counts under independence.',
  'In a contingency table, multiply a row total by a column total and divide by the grand total to find an expected count. Pearson’s χ² adds squared observed-minus-expected gaps divided by expected counts.',
  'If 30 of 100 trials use A and 40 of 100 succeed, independence predicts 30 × 40 / 100 = 12 successes for A. Each trial contributes to exactly one cell.',
  'Check independent cases and expected counts. For a sparse 2 × 2 table, consider a suitable exact method such as Fisher’s exact test. Repeated binary outcomes need a paired method.',
  'Can row sizes differ while success proportions match?',[
   challenge('A 100-request table has 60 morning requests and 30 total failures. Each request is independent.','Under independence, how is the morning failure cell predicted?',
    'Apply the overall failure share to the morning total|Use all 30 failures|Split failures evenly between shifts','The null gives each shift the same conditional failure rate|Independence requires equal shift sizes|All failures must occur in the larger shift',measure('Expected morning failures','requests',18)),
   challenge('Only one of 18 independent devices fails. Several expected cells in a 2 × 2 table are below one.','How should the analyst handle inference?',
    'Check an exact method compatible with the design|Trust the large-sample χ² approximation automatically|Remove the failure before testing','Sparse expected counts make the approximation questionable|Any nonzero total guarantees a good approximation|Deleting rare outcomes preserves the comparison'),
   challenge('Each person answers yes or no both before and after a campaign. A report uses an ordinary independent two-group table.','What dependence did it ignore?',
    'The repeated response from each person|Only the ordering of yes and no|The grand total of all answers','Paired binary changes need a matched analysis|Binary outcomes cannot be paired|Two survey dates ensure independent groups')
 ]);
 city('anova','F Aov','Use one omnibus test for several group means.',
  'A one-way analysis of variance compares between-group variation with within-group variation. Divide each sum of squares by its degrees of freedom, then divide the between mean square by the within mean square to obtain F.',
  'For three independent groups totaling 18 observations, the degrees of freedom are 2 and 15. Mean squares of 12 and 3 give F = 4. Use the F reference distribution for that design.',
  'The classical test assumes independent errors with common variance and a normal error model for exact small-sample inference. A significant omnibus result does not identify every differing pair.',
  'Would an overall difference mean that all pairs differ?',[
   challenge('A randomized study compares three training methods. The one-way F test gives p = 0.01 under its assumptions.','At the planned 5% level, what does this support?',
    'Some population means differ|Every pair differs|The fastest method has been identified','The null requires all means to agree|The omnibus test directly compares each pair|The smallest sample mean wins automatically'),
   challenge('Four independent treatment groups contain 28 readings in total.','Which degrees of freedom apply to the group effect?',
    '3|4|27','Four means share one overall level, leaving three independent contrasts|Every reading adds a treatment contrast|Each observation is its own group',measure('Residual degrees of freedom','df',24)),
   challenge('Group means stay fixed while the within-group mean square doubles at the same sample sizes. The initial F is positive.','What happens to F?',
    'It halves|It doubles|It stays unchanged','The denominator doubles while the numerator stays fixed|More noise increases the treatment signal|Only means enter the F statistic')
 ]);
 city('factorial','Factor Aov','Measure whether one factor changes the effect of another.',
  'Cross two factors so every combination is represented. Compare the effect of B at each level of A. Subtract those two simple effects to measure interaction on the chosen additive scale.',
  'Under low light, polishing raises output from 4 to 6 units. Under bright light it raises output from 5 to 12. The difference in gains is 7 − 2 = 5 units.',
  'Averaged main effects can hide opposing responses. Sampling noise can also create nonparallel sample profiles. Inspect uncertainty and the measurement scale.',
  'Can opposite responses cancel in an average?',[
   challenge('Cooling saves 2 s under a low load and 8 s under a high load.','What feature do the observed savings suggest?',
    'A load-by-cooling interaction|Identical cooling effects|No possible effect of load','The cooling contrast changes with load|A shared unit forces equal effects|Both savings are positive so they must be equal',measure('High minus low saving','s',6)),
   challenge('A new display improves scores by 4 points for novices and lowers them by 4 for experts, with equal group weights.','Why is the zero average display effect incomplete?',
    'It hides opposite simple effects|It proves no player responds|It guarantees no interaction','The two signed changes cancel when averaged|An average of zero forces every change to zero|Equal weights remove subgroup differences'),
   challenge('At both values of factor A, switching B adds exactly 3 units to the sample mean. The baselines differ.','What is the observed additive interaction?',
    'Zero|Three units|The baseline difference','The two simple effects are parallel|Any baseline difference is an interaction|A nonzero main effect forces interaction')
 ]);
 city('repeated','Repeated Sphere Aov','Model three or more measurements on the same unit.',
  'Put each independent participant in a row and the repeated conditions in columns. A within-subject analysis separates stable differences between participants from changes across conditions.',
  'Six observers rate three light settings. The table has 18 scores and six participants. A complete one-factor repeated-measures ANOVA uses 2 condition and 10 error degrees of freedom.',
  'The uncorrected F test assumes sphericity, equal variances of pairwise differences, plus suitable normal errors. When uncertain, consider a correction or a justified covariance model. Check order effects.',
  'Do 18 ratings necessarily provide 18 independent participants?',[
   challenge('Ten reviewers each rate four layouts. All records are complete.','Which analysis respects the design?',
    'A repeated-measures comparison|Four independent-sample tests|A test treating 40 reviewers as independent','The same reviewer contributes to all four layouts|Different layouts make the reviewers independent|Each rating represents a newly randomized person',measure('Independent reviewers','people',10)),
   challenge('For three repeated conditions, the variance of A minus B is much smaller than that of A minus C. This pattern is credible in the population.','What assumption is in doubt?',
    'Sphericity|Equal numbers of observations|Existence of a response variable','Sphericity concerns variances of all pairwise differences|Only raw condition means enter sphericity|A complete matrix guarantees sphericity'),
   challenge('Every participant sees the same three interfaces in the same order. Later times improve.','What redesign separates familiarity from interface effects?',
    'Randomize or counterbalance order|Record more decimals in the same order|Analyze all rows as unrelated','Practice may track presentation order|Participant matching alone removes practice|Higher precision removes ordering bias')
 ]);
 city('alternatives','T Counts Shuffle Repeated','Choose a defensible response to violated assumptions.',
  'Begin with the target and assignment unit. Inspect group spreads, influential values, pairing and missingness. A fallback method must address the actual threat and answer a clearly named question.',
  'For separate groups of unequal spread, Welch compares means. For a randomized experiment, a design-based shuffle can test a sharp null. With skewed data, compare the mean and median as distinct targets.',
  'Rank and median methods can change the scientific question. A convenient transformation or a free shuffle cannot cure dependence or incomplete sampling.',
  'Can replacing means with ranks preserve every scientific question?',[
   challenge('Two independent groups have unequal variances. The target is a mean difference, sample sizes are moderate and no influential outliers appear.','Which choice addresses the variance concern?',
    'Welch’s mean comparison|Invent pairs and test changes|Assume equal variance without checking','Welch allows distinct variance estimates|Unequal spread creates valid matching|Changing the variance assumption eliminates bias in selection'),
   challenge('One response is 100 times larger than the others. Its source record has never been checked.','What is the first defensible step?',
    'Verify units and provenance, then report sensitivity|Delete the value whenever significance improves|Keep only central values without disclosure','A recording error and a genuine rare response need different handling|Any extreme value is necessarily wrong|The smallest p-value identifies the clean data'),
   challenge('An experiment assigns entire crews to tools. A collaborator proposes a free permutation of individual operators.','How should the replay change?',
    'Move whole crews as assigned|Keep free shuffling after converting to ranks|Treat operators as new independent crews','The design permits exchanges of crews, not arbitrary operators|Ranks restore independence automatically|A label change creates new randomization')
 ]);
 city('capital09','Factor Repeated Sphere Aov','Defend an interaction analysis that respects the assignment unit.',
  'Sketch all treatment combinations and identify which observations belong together. Compare simple effects on a named scale. Match the analysis to independent cells or repeated units.',
  'With four independent groups of equal size, a two-factor model can test the difference of differences. If each person completes all four conditions, first form the interaction contrast within each person.',
  'Check replication, independent units, noise assumptions, order and missing conditions. A single set of four cell means cannot supply a sampling error estimate.',
  'Can a single overall improvement hide a dependency on the test environment?',[
   challenge('A balanced randomized trial uses multiple independent devices per cell, each device used once. Adding a fan reduces time by 1 s outdoors and 7 s indoors.','Which planned analysis directly checks whether the benefit depends on location?',
    'A two-factor model with interaction|An overall fan comparison only|A paired test across unrelated devices','With independent replicated cells, the interaction compares the two savings relative to within-cell noise|Different settings guarantee paired devices|The average fan saving measures the difference between settings',measure('Indoor minus outdoor benefit','s',6)),
   challenge('Each independent operator tries both displays in both light levels in randomized order. The question concerns display-by-light interaction.','Which comparison preserves the whole design?',
    'One difference of differences per operator|Four independent samples of trials|One average score per operator','A within-person contrast keeps both factors and respects repeated observations|The random order removes all dependence|An overall average contains each condition contrast'),
   challenge('Trial staff submit four cell means for an independent 2 × 2 study. Each cell came from one device and there is no external noise estimate.','What can the Council defend?',
    'Describe the observed interaction and request replication|Declare significance from nonparallel lines|Estimate pure error from the four means alone','The full interaction model leaves no within-cell error degrees of freedom|Different means prove a population effect|Four means estimate all effects and residual variance independently')
 ]);
})(globalThis);
