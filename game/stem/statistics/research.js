/* Research Institute. Scenarios are fictional and independent of player data. */
(function(w){
 'use strict';
 const {unit,q}=w.StatLessons;
 const put=(id,goal,teach,example,limit,cases,refs=[])=>unit(id,goal,teach,example,limit,id,cases,['gaise','design','contrasts','repeatedANOVA','glm',...refs]);
 const measure=(answer,label,unit='ms',tolerance=.01)=>({numeric:{answer,label,unit,tolerance}});
 put('question','Turn a broad headline into a question with an outcome, a comparison and a population.',
 'Mira is testing decision speed. The first letter of LL, HL, LH or HH is cognitive demand. The second is physical demand. Each can be low or high. Each fictional participant faces all four conditions.',
 'To ask whether cognitive demand matters more at high physical demand, compare HH − LH with HL − LL in the same people. The difference between these changes is the interaction.',
 'The synthetic participants illustrate a design. There is no sampled human population or personal diagnosis.',[
 q('A reporter asks whether pressure harms performance. The archive records milliseconds and correctness on each decision.','Which question identifies an interaction?',
 'Does the cognitive time cost change with physical demand?|Are HH decisions slow?|Who is fastest?',
 'It compares two within-person effects.|One difficult condition defines the interaction.|A ranking holds demand constant.'),
 q('Training is assigned to schools. Every pupil answers ten questions. Mira wants the effect of offering training.','Which unit was randomized?',
 'School|Pupil|Question','An entire school shared one assignment.|Each answer has a score.|Children are the target population.'),
 q('In a voluntary online survey, night crews report longer delays.','What is an estimable descriptive target?',
 'The difference among respondents|The effect of darkness on all crews|The percentage of all crews dissatisfied',
 'Delays and shifts were measured among volunteers.|Self-selection equals random allocation.|Delay automatically measures dissatisfaction.')]);
 put('plan','Choose an analysis and exclusion rule before inspecting the estimated effect.',
 'A plan specifies a target, independent units, a primary comparison, treatment of incomplete data and a practical threshold. Mark analyses suggested by observed results as exploratory.',
 'For the main time analysis Mira keeps all valid responses, including errors, and averages eight trials in each cell. She separately models correct versus incorrect decisions. She checks a second, less restrictive rule.',
 'A prespecified rule can still bias an estimate. Document the losses and investigate plausible alternatives.',[
 q('A clock reports 40 ms on a response. The instrument cannot record a valid response below 150 ms.','Which exclusion policy is defensible?',
 'Flag all times below 150 ms and record counts.|Discard only extremes in HH.|Keep changing cutoffs until p falls below .05.',
 'The device bound was established independently of the outcome comparison.|The predicted direction determines data quality.|A small p proves an exclusion was right.'),
 q('An analyst planned one primary contrast, then searched 20 more and found one striking difference.','How should the new result be described?',
 'Exploratory, with the search disclosed|A prespecified test|A replication',
 'Selection changed the chance of a striking result.|The strongest result becomes primary automatically.|Testing more contrasts removes uncertainty.'),
 q('The scientific aim is to detect a delay of at least 40 ms. A one-sided and a two-sided analysis are possible.','What should the team record now?',
 'Direction, threshold and method before results|Whichever tail later helps|Only the planned colors',
 'A decision standard must survive an inconvenient estimate.|The threshold should follow the observed mean.|Plot colors set the null hypothesis.')]);
 put('study','Separate participant differences, practice and fatigue from condition effects.',
 'When the same participant appears under each condition, their trials are related. Randomize or counterbalance order. A crossover can still have carryover from earlier conditions.',
 'A longer task always performed last could look difficult because the participant is tired. Rotate the order and allow recovery periods in a follow-up.',
 'Random ordering reduces systematic order imbalance on average. It cannot guarantee balance in any one sample.',[
 q('Twelve people each face four conditions eight times. Assume participants were sampled independently.','How many independent participant contrasts can be formed for the interaction?',
 'One per participant|One per trial|One per condition','Each person contributes a set of four cell means.|A new row resets a participant’s baseline.|Four conditions imply four independent samples.',measure(12,'Independent contrasts','people',0)),
 q('In a second experiment every HH task occupies trials 25–32 and no other task does.','Can a late-session penalty be separated from an HH penalty?',
 'No, include other conditions late in a redesign.|Yes, include duplicate late rows.|Yes, add a constant to every time.',
 'Late status and HH coincide exactly.|A larger spreadsheet removes confounding.|All trials were timed in the same units.'),
 q('Each team receives a single display type, and teams compete separately. One member responds on behalf of each team.','What analysis respects this assignment?',
 'Compare independent teams.|Pair every member with every rival.|Reuse the team response for each member.',
 'The shared assignment and outcome are at team level.|More copies create more teams.|Any competition automatically supplies matched pairs.')]);
 put('quality','Reconcile the raw export with the analyzed sample.',
 'Keep the raw rows intact. Check the participant and order key, distinguish missing values from zeros, flag impossible times and count usable observations in every participant × condition cell.',
 'From 101 rows, one exact duplicate, three missing responses and two impossible times leave 95 valid rows if the categories are disjoint.',
 'Complete-case results may select a different group. A missing cell prevents a direct four-condition contrast for that participant.',[
 q('A file has 385 records, including one exact copy, 17 other missing responses and one additional invalid time.','How many valid records remain?',
 'Count unique valid trials.|Count missing responses as errors.|Replace blanks with 0 ms.',
 'A missing trial has no observed outcome.|A blank must mean failure.|A duplicate doubles the information.',measure(366,'Retained records','trials',0)),
 q('S02 has no usable HH observations. The other three cells are full.','Can Mira compute S02’s interaction directly?',
 'No, one required mean is unobserved.|Yes, use zero for HH.|Yes, copy S01’s HH.',
 'HH enters the difference of differences.|Zero is the neutral time.|Subjects have identical baselines.'),
 q('Two rows share a participant and trial number, but their times disagree.','What comes next?',
 'Quarantine the conflict and inspect source provenance.|Keep the faster value.|Silently count both as separate trials.',
 'The key conflict needs resolution before deduplication.|Accuracy always increases with speed.|Contradictions guarantee separate trials.')]);
 put('reproducible','Distinguish computational reproduction from a new synthetic replication.',
 'A rerun uses the same data, generator version, seed, exclusions, contrasts and software. A new seed draws a different dataset. Report what changes as well as what remains.',
 'Two analysts using the same rows can disagree if one averages participants equally and one weights by trial count. Publish the grouping rule and retained counts.',
 'A seed fixes the simulated sequence only with the same generator and stream of calls. Reproduction does not validate a biased model.',[
 q('A teammate reruns the exact seed 321 script but keeps only correct trials. The time estimate differs.','What should be reconciled first?',
 'Eligibility for the time analysis|The notebook font|The number of displayed decimals alone',
 'Conditioning on correctness changes which observations enter the means.|A fixed seed overrides filters.|Formatting alters raw times.'),
 q('A student repeats the design with seed 719 and obtains a wider interval that includes zero.','What has been attempted?',
 'A new synthetic replication|An exact file reproduction|A proof of no effect',
 'Fresh draws introduce sampling variation.|A new seed is only a new label.|The first sample must have been fraudulent.'),
 q('The code groups trials by condition alone. The preregistration calls for a mean within each participant and condition before comparison.','Which grouping fixes the pipeline?',
 'group_by(person, cell)|group_by(cell)|group_by(order)',
 'The first summary retains the matching key.|Collapsing people first preserves all pairs.|Trial order is a unique person ID.')]);
 put('visualization','Display within-person differences and the uncertainty in an interaction.',
 'Connect measurements from the same person. An interaction diagram connects condition means at each physical demand. Different slopes show a sample interaction. Estimate uncertainty on the contrast itself.',
 'With LL 500, HL 530, LH 520 and HH 570 ms the two cognitive costs are 30 and 50 ms. The interaction is +20 ms.',
 'Connecting condition means does not imply continuous demand levels. Marginal error bars are not a paired test.',[
 q('LL 500, HL 550, LH 510 and HH 590 ms. Compare the cognitive cost at high physical demand with that at low demand.','What would the interaction plot show?',
 'The high physical line rises more steeply.|Parallel lines.|A reversal of the cognitive effect.',
 'The two changes are 80 and 50 ms.|Any two upward slopes are identical.|Comparing HH with LL is enough.',measure(30,'Difference of differences')),
 q('Both conditions have mean 500. Half the people speed up and half slow down.','What view would reveal this?',
 'Pair lines by participant ID.|Draw identical mean bars only.|Sort each condition separately and join ranks.',
 'The signs of individual changes matter.|Equal means imply no individual differences.|Matching by rank preserves identity.'),
 q('The uncertainty interval for a paired change is needed. Separate marginal intervals overlap.','Which display answers the question?',
 'Interval for participant differences|Interval for the first mean alone|Map of sample sizes only',
 'The covariance affects uncertainty in the change.|Overlap determines the paired p-value.|A sample size contains the change estimate.')],['displays']);
 put('interpretation','Translate an effect, a confidence interval and a binary outcome into a bounded claim.',
 'Each two-level effect has one numerator degree of freedom. Its repeated-measures F equals the squared t on participant contrasts. Partial η² is F / (F + error df) here. Inspect the estimate in ms and the accuracy pattern alongside effect size.',
 'A delay estimate of 22 ms with interval 5 to 39 ms gives evidence of a positive delay. The full interval is below a prespecified 40 ms action threshold.',
 'Use independent participants with plausible normal contrasts for the small-sample t reference. A logistic model describes odds conditional on its predictors.',[
 q('The balanced study gives an interaction of 31.26 ms, 95% interval 24.00 to 38.52 ms. The action threshold was 40 ms.','What is justified?',
 'Evidence of a positive interaction below the action threshold.|Proof the increase exceeds 40 ms.|Proof of no interaction.',
 'Zero and 40 both lie outside the interval on opposite sides.|A small p guarantees a large practical effect.|An interval below 40 must include zero.'),
 q('Cognitive load has a conditional odds ratio of 0.50 for accuracy at low physical demand. Baseline odds are 4 to 1.','Translate the estimate.',
 'Odds halve to 2 to 1.|Probability halves to 40%.|An odds ratio must be a time in ms.',
 'Multiply odds, then convert with odds divided by one plus odds.|An odds ratio always equals a risk ratio.|Odds cannot exceed one.',measure(2/3,'New probability','proportion',.001)),
 q('A one-df contrast has paired t = −3 with 11 error degrees of freedom.','What direction does F alone convey?',
 'None. Read the signed contrast.|A positive change.|A negative change.',
 'Squaring removes the sign.|Every F is signed.|The df reverse the sign.',measure(9,'F statistic','ratio',0))]);
 put('critique','Try to overturn a claim with a credible alternative explanation.',
 'Test the strongest rival, identify predictions that differ and explain what observation would change your mind. Distinguish a sensitivity check from proof of an assumption.',
 'If all difficult trials were late, fatigue could mimic demand. Repeat with all four conditions represented early and late and compare effects within order blocks.',
 'Neither a small p-value nor a successful reproduction eliminates confounding.',[
 q('A new display reduces mean time by 50 ms while accuracy drops from 94% to 71%.','Does the display plainly improve performance?',
 'There is a possible speed–accuracy tradeoff.|Faster is always better.|Accuracy improves by 23 points.',
 'A useful decision needs the costs of errors and delays.|Only one endpoint can change.|Lower accuracy means fewer errors.'),
 q('The estimate changes substantially when incomplete cases are included.','How should Mira respond?',
 'Report both estimates and study missingness.|Use only the larger effect.|Call the change proof of random missingness.',
 'The conclusion depends on who contributed data.|A larger estimate is necessarily less biased.|An unknown outcome is always typical.'),
 q('A team says improved focus explains the result. Focus was never measured or manipulated.','Which revision is warranted?',
 'Describe the observed condition contrast and propose a mechanism test.|Declare focus proved.|Drop all uncertainty intervals.',
 'Multiple mechanisms could yield the same pattern.|A reliable difference uniquely identifies its cause.|The interval establishes mediation.')]);
 put('capital15','Audit two reports, reproduce the rehearsal, then defend an independent investigation.',
 'Check the unit of analysis, uncertainty and alternative explanations. You will design a fresh study, export its report and respond to a challenge.',
 'A defensible report shows participant-level contrasts, prespecified exclusions, uncertainty, sensitivity to assumptions and a direct answer to a rival explanation.',
 'Only an independent evaluation of the project can complete this capital. The rank describes progress in this game.',[
 q('A report runs an independent-row ANOVA on all 384 trials, then declares demand caused fatigue. There are twelve people and no fatigue measure.','What must change?',
 'Model the repeated observations and narrow the conclusion.|Add another decimal to p.|Duplicate each row to increase precision.',
 'Trials share participants and a condition effect does not identify fatigue.|Row count establishes independent replication.|A simulator measures all possible mechanisms.'),
 q('A replication has four empty participant cells. The analyst fills them with 0 ms and uses an ordinary time model for binary accuracy.','How should the analysis be repaired?',
 'Audit omissions, test sensitivity and use a participant-aware binomial model.|Keep the zeros and square accuracy.|Treat every missing cell as a correct response.',
 'Missing times are unobserved and correctness is binary and clustered.|Zero time is a typical decision.|All repeated observations are independent.'),
 q('A reviewer reproduces a 20 ms interaction but notices its 95% interval spans −6 to 46 ms, across a 40 ms decision threshold.','What belongs in the revised conclusion?',
 'Both direction and decision remain uncertain.|The estimated sign proves harm.|An interval crossing zero proves equivalence.',
 'The interval includes zero and effects above 40 ms.|Precision is irrelevant when code reproduces.|The mean exceeds 40 ms.')]);
})(globalThis);
