/* Statistics 10–14. All logs describe synthetic stations and experiments.
   Each question fixes its own scenario so a control setting cannot change
   an answer key. The player shuffles conclusions and evidence separately. */
(function(w){
 'use strict';
 const {unit,q}=w.StatLessons;
 const psu='https://online.stat.psu.edu/',r='https://stat.ethz.ch/R-manual/R-devel/library/stats/html/';
 const bayes='https://www.bayesrulesbook.com/chapter-',stan='https://mc-stan.org/';
 const scipy='https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.';
 w.StatLessonSources=Object.assign(w.StatLessonSources||{},{
   advLM:r+'lm.html',advErrors:psu+'stat501/Lesson04',advMLR:psu+'stat501/Lesson05',
   advPredict:psu+'stat501/Lesson07',advGroups:psu+'stat501/Lesson08',
   advLogit:psu+'stat501/Lesson13',advInfluence:psu+'stat501/Lesson11',
   advValidation:'https://scikit-learn.org/stable/common_pitfalls',
   advSplit:'https://scikit-learn.org/stable/modules/cross_validation.html',
   advMulti:psu+'stat505/',advCov:psu+'stat505/Lesson01',advPCA:psu+'stat505/Lesson11',
   advFactors:r+'factanal.html',advJoint:psu+'stat505/Lesson08',advPillai:r+'summary.manova.html',
   advBeta:bayes+'3.html',advCredible:bayes+'8.html',advBinomial:r+'Binomial.html',
   advBoot:scipy+'bootstrap.html',advShuffle:scipy+'permutation_test.html',
   advChain:bayes+'7',advRhat:stan+'misc/warnings',advFolded:stan+'posterior/reference/rhat.html',
   advRepeated:psu+'stat502/Lesson11',advMixed:'https://stats.oarc.ucla.edu/other/mult-pkg/introduction-to-generalized-linear-mixed-models/',
   advPool:stan+'learn-stan/case-studies/pool-binary-trials-rstanarm.html',advModel:psu+'stat501/Lesson10',
   advAIC:r+'AIC.html',advMissing:'https://www.lshtm.ac.uk/research/centres-projects-groups/missing-data',
   advChecks:stan+'docs/stan-users-guide/ppcs.html'
 });
 const num=(label,unit,answer,tolerance=.001)=>({numeric:{label,unit,answer,tolerance}});
 function lesson(id,refs,objective,teach,worked,limit,prediction,cases){
   cases[0].prediction=prediction;
   for(const item of cases){
     item.feedback={claim:limit,evidence:teach};
     if(item.numeric)item.feedback.number='Give '+item.numeric.label.toLowerCase()+' in '+item.numeric.unit+'.';
   }
   unit(id,objective,teach,worked,limit,id,cases,refs.split(' '));
 }

 // 10 · Restore the prediction center.
 lesson('linear','advLM advErrors','Use a fitted line to forecast the mean response.',
   'Least squares chooses an intercept and slope to minimize the sum of squared vertical errors. In ŷ = a + bx, b gives the change in fitted mean response for one extra unit of x.',
   'For a fitted signal of 3 + 4 × minutes, two minutes gives 11 signal units. Another minute raises the fit by 4. A single recorded signal can deviate from that line.',
   'Check the observed range before extrapolating. A fitted trend alone cannot establish a physical cause.',
   'Will a high final reading steepen the line?',[
   q('The original detector fit is 1 + 2 × minutes, using times from 1 through 5.','At four minutes, what quantity have you predicted?','Mean signal at four minutes|A guaranteed single reading|The instrument error','The line describes the fitted response at that time.|Least squares removes all future variation.|The intercept is the measurement error.',num('Predicted signal','units',9)),
   q('A dial was calibrated from 20 to 40 degrees. Its fitted intercept is 15 units.','Can the crew rely on a reading of 15 at zero degrees?','The intercept lies outside calibration.|Yes, intercepts are measured baselines.|Only if the slope is positive.','The fitted line may change outside the observed range.|Any high correlation covers zero.|Sign determines calibration support.'),
   q('A station replaces one late, high reading with a corrected value. The slope falls sharply.','What should Mira report?','The fit depends heavily on that record.|All early observations are corrupted.|The relationship has become causal.','A point far along the time axis can strongly change a fitted slope.|A large residual proves fraud.|Calibration guarantees stable estimates.')]);

 lesson('multiple','advMLR advPredict','Interpret a slope while holding other predictors fixed.',
   'Multiple regression fits a mean using several columns. Each slope describes a one-unit change in its predictor at fixed values of the other columns. Check whether those comparisons are supported by observations.',
   'For signal = 8 + 2t + 5b, changing a booster from b = 0 to b = 1 at the same time raises the fitted mean by 5 units. The additive fit uses the same time slope in both groups.',
   'Perfectly redundant columns prevent separate coefficient estimates. Weak overlap can make adjusted comparisons fragile.',
   'Will the time slope change when booster use enters the fit?',[
   q('The station model is 10 + 3 × minutes + 4 × booster. Booster is either zero or one.','How should Mira compare two times?','Keep the booster fixed.|Change both predictors together.|Use the intercept as a slope.','The time coefficient conditions on booster setting.|Both predictors measure time.|The intercept includes a one-minute increase.',num('Change for one extra minute','signal units',3)),
   q('A new data file includes time in minutes and the same time in seconds.','Can both time effects be identified?','No, keep one unit.|Yes, a larger file resolves it.|Yes, center each column.','One column is exactly 60 times the other.|Different labels give independent variation.|Centering breaks proportionality.'),
   q('Only short runs use the old booster and only long runs use the new booster.','What would improve the comparison most?','Measure both settings at common run lengths.|Add decimal places to the clock.|Increase only the number of long runs.','Common times support within-time comparisons.|Extra digits guarantee a precise slope.|A larger imbalance removes extrapolation.')]);

 lesson('residuals','advErrors advInfluence','Read a residual plot and decide what to investigate.',
   'A residual equals observed value minus fitted value. Plot residuals against the predictor or fitted response. A bend suggests a missing mean pattern. A fan suggests changing error spread.',
   'A detector reads 12 when its fitted signal is 9. Its residual is +3. Repeated positive residuals at both ends and negative ones in the middle suggest curvature.',
   'A pattern suggests a diagnostic check. It cannot prove the cause or authorize automatic exclusion of unusual records.',
   'Can a fitted line miss a curve even when its residuals average zero?',[
   q('In the bending response the residuals are positive at short and long times and negative in the middle.','Which check addresses this pattern?','Compare a curved mean function.|Only increase the intercept.|Throw away both endpoints.','One constant shift cannot remove a U-shaped error pattern.|All positive residuals are bad observations.|Mean residual zero rules out curvature.'),
   q('Timing residuals stay centered on zero but spread from ±1 to ±8 seconds as distance increases.','Which assumption needs scrutiny?','Constant error variance|Equal numbers per distance|Positive mean response','The vertical scatter widens with distance.|The center is near zero.|All distances must repeat.'),
   q('A reading is 14 mV with a fitted value of 10 mV.','On which side of the fitted line is this observation?','Above|Below|On the line','Observed minus fitted is positive.|A positive fit implies a negative error.|Fitted values replace measurements.',num('Residual','mV',4))]);

 lesson('adjustment','advMLR advGroups','Investigate a reversal between pooled and adjusted associations.',
   'A pre-existing common cause can affect both the choice of setting and its outcome. Compare measurements within levels of that variable, then inspect which groups were overrepresented.',
   'Suppose warmer sites report larger signals regardless of mode. If a new mode is mostly used at warmer sites, its pooled advantage may disappear within each temperature group.',
   'Adjustment needs a defensible causal structure. A variable measured after treatment may be a consequence of treatment. Unmeasured common causes can remain.',
   'Could a mode look better overall yet perform worse at each temperature?',[
   q('The mode coefficient is +1 pooled and −1 after adjusting for warmth. Both modes were measured on warm and cool nights. At fixed mode, warm nights raise signal by 4 units.','What explains the reversal in this log?','Mode 1 was used more often on warm nights.|The units of signal changed.|The adjusted model reversed time.','Warmth raises signal and is unevenly distributed across modes.|The larger coefficient must be causal.|Conditioning always negates a slope.'),
   q('Researchers want the total effect of an assigned interface. It changes practice time, which itself affects speed.','Should practice time automatically enter the adjustment set?','No, examine the mediated pathway.|Yes, add every recorded column.|Yes, only if speed improved.','Conditioning on a downstream variable can block part of the effect.|Every strong predictor is a confounder.|Statistical significance defines temporal order.'),
   q('An observational night survey adjusts for cloud cover but never recorded operator experience, which influences mode and output.','Which conclusion is supportable?','An adjusted association with possible remaining bias|A proven mode effect|A randomized comparison','A common cause remains unmeasured.|One covariate controls all bias.|A regression automatically randomizes settings.')]);

 lesson('interaction','advGroups','Test whether a slope changes between operating modes.',
   'With mode z coded zero or one, include x, z and their product xz. In a + bx + cz + dxz the two x slopes are b and b + d. The interaction d is their difference.',
   'If A gains 2 units per minute and B gains 5, the extra slope for B is 3 units per minute. A constant 3-unit offset at every time would instead give parallel lines.',
   'Interpret main effects at the reference setting. Compare slopes over a shared predictor range and retain their lower-order terms.',
   'Can an interaction change the gap between modes over time?',[
   q('A gains 2 units/min and B gains 4 units/min. Mode B is coded one.','What does the product coefficient measure?','The extra slope for B|The intercept of B|The average signal in A','It equals slope B minus slope A.|It is evaluated only at time zero.|Both slopes must be equal.',num('Slope difference','units/min',2)),
   q('Two channels both gain 6 per hour. One stays 9 units higher throughout.','Which model feature describes the gap?','A group intercept offset|A nonzero slope interaction|A quadratic time term','The vertical difference stays constant.|Different heights always imply different rates.|A straight line must start at zero.'),
   q('A fitted interaction gives a zero mode difference at time zero and an increasing gap thereafter.','May the reviewer report that mode never matters?','No, compare modes at relevant times.|Yes, the group coefficient is zero.|Yes, remove the product.','The group coefficient alone gives the contrast at the reference time.|A zero intercept forces a flat slope.|Changing gaps arise only from unequal counts.')]);

 lesson('logistic','advLogit','Connect a binary outcome to probabilities and odds.',
   'Logistic regression models log odds, log[p/(1−p)], with a linear predictor. Exponentiating a coefficient gives an odds multiplier. The probability change also depends on baseline risk.',
   'At p = 0.25 the odds are 1 to 3. At p = 0.75 they are 3 to 1. Compare those odds by division, keeping the direction of the comparison fixed.',
   'The ordinary fit assumes conditionally independent trials. Perfect separation can drive the maximum-likelihood slope toward infinity.',
   'Will an odds ratio of two always double the probability?',[
   q('Mode A succeeds on one of four trials. B succeeds on three of four. Fit an indicator for B.','What does exp(slope) compare?','B odds divided by A odds|B probability divided by A probability|The difference in rates','Odds compare successes to failures within each mode.|Odds and probabilities always coincide.|The coefficient is measured in percentage points.',num('B versus A odds ratio','ratio',9)),
   q('A baseline probability of one half has odds of one. A setting doubles those odds.','What is the new probability?','Two thirds|One|One quarter','Two successes per failure means two successes in three trials on average.|Double the probability directly.|The reciprocal of odds is always the probability.'),
   q('Every A trial fails and every B trial succeeds in a tiny sample.','How should the crew handle the ordinary logistic slope?','Flag separation and reconsider the fit.|Publish a finite, precise slope.|Assume all future results are certain.','The likelihood improves as the fitted probabilities approach zero and one.|Perfect labels prove infinite population precision.|More decimal places resolve separation.')]);

 lesson('validation','advValidation advSplit','Design an evaluation that resembles future use.',
   'Reserve a test set before training. Learn transformations only on training data. Split by subject or time when future predictions concern new subjects or later events.',
   'Mira trains on January records and tests in February. A feature created after February outcomes were recorded would give foreknowledge at test time.',
   'A test set used repeatedly for model choices becomes part of development. Reserve an untouched evaluation for the final estimate.',
   'Could the most accurate forecast in the lab be unusable at prediction time?',[
   q('Receipts encode the outcome and are issued after the forecast deadline. Adding them makes test error nearly zero.','Which result should be withheld?','The receipt-based forecast|Every model trained on earlier times|Only the baseline forecast','The receipt is unavailable when a real prediction is due.|A perfect score validates all features.|The receipt has a different name from the target.'),
   q('The target is a new observer. Each observer has twenty nearly identical scans.','How should folds be made?','Keep each observer in a single fold.|Shuffle individual scans.|Put one copy of every observer in training.','Subject-specific patterns could cross the split.|More rows always imply more independent people.|Random row order erases identity.'),
   q('A scaler used the mean of all rows before a train/test split.','What is the repair?','Refit the scaler inside each training fold.|Fit only on test rows.|Scale train and test independently.','The holdout influenced preprocessing.|Both subsets must supply their own training statistics.|Scaling cannot leak information.')]);

 lesson('capital10','advPredict advValidation advSplit','Defend a forecast for two unseen station records.',
   'Audit available predictors, training times, held-out outcomes and error units. Mean absolute error averages absolute gaps. Root mean squared error gives greater weight to large misses.',
   'If actual signals are 8 and 14 while forecasts are 9 and 11, the absolute gaps are 1 and 3. MAE is 2 signal units. RMSE is √5 signal units.',
   'An out-of-time evaluation may reflect drift. A feature created from an outcome violates the forecast deadline, however small its apparent error.',
   'Will a shift in the later observations affect training error?',[
   q('Train on times 1–6. The resulting forecast is 3 + 2t. The stable holdout at times 7 and 8 has signals 18 and 18.','What should the forecaster report?','A held-out error in signal units|A dimensionless percentage|A zero error after averaging signed gaps','Average the absolute errors on the held-out readings only.|Opposite errors cancel in MAE.|Forecasts use the target as a predictor.',num('Held-out MAE','signal units',1)),
   q('A second station supplies an end-of-day receipt and a morning reading. The forecast must be filed at noon.','Which design is defensible?','Use morning data and evaluate on later days.|Use both fields for the score only.|Choose features after viewing the final test file.','Only the morning reading exists by the deadline.|A strong correlation makes later data available.|The test file is a training resource.'),
   q('A new season raises both held-out signals by 5 units while the six training rows stay fixed. The old model now underpredicts both.','Which response best addresses the result?','Audit drift on new periods and reassess the forecast.|Remove the two higher records.|Claim the training fit improved.','The relationship may have changed after training.|A fixed training score guarantees stable deployment.|High readings must be invalid.')]);


 // 11 · Compress sensor channels without losing their meaning.
 lesson('matrix','advMulti advCov','Turn a table of paired readings into a vector of scores.',
   'A matrix arranges observations in rows and variables in columns. Multiply each row by the same ordered column of weights. Sum the products to obtain one score per observation.',
   'The reading (6, 2) times weights (1, −1) gives 4. The same reading times (0.5, 0.5) gives 4 too, but a second row (3, 3) separates the rules.',
   'Check dimensions, units and column order. A weight meant for temperature has a different interpretation if applied to time.',
   'Can the same two columns produce both a contrast and an average?',[
   q('Vector Port stores channels A then B. Use weights 1 and −1 on the first reading (4, 2).','What does the resulting score represent?','A minus B|The average of A and B|B minus A','The first weight keeps A and the second subtracts B.|All linear combinations are averages.|The row order flips the signs.',num('Contrast','channel units',2)),
   q('A new export reverses the order of two channels. The old weights are 2 and 1.','How can the scores be preserved?','Reverse the weights too.|Double both weights.|Reverse the observation order.','Each channel must keep its original multiplier.|A matrix ignores its column order.|Row order determines variable identity.'),
   q('There are 40 observations and three measured channels. A researcher supplies two weights.','Why does ordinary matrix multiplication fail?','One channel lacks a matching weight.|There must be 40 weights.|The matrix has too many rows.','The number of columns must match the weight vector length.|Every observation needs a unique rule.|Only square matrices can form scores.')]);

 lesson('matrixcov','advCov advMulti','Read variances and co-movement in a sample covariance matrix.',
   'Center each channel by its mean. Sum the products of paired deviations and divide by n−1. The diagonal gives channel variances and the off-diagonal entries give pairwise covariances.',
   'If deviations are (−1, 0, 1) in both channels, their cross-products sum to 2. Dividing by 2 gives a sample covariance of 1. Reversing one channel changes the sign.',
   'The units are products of the two measurement units. A covariance of zero can coexist with nonlinear dependence.',
   'Will reversing channel B leave its variance unchanged?',[
   q('Four paired readings in volts are (1,1), (2,3), (3,2), (4,4). The centered cross-products sum to 4.','What belongs in both off-diagonal cells?','A positive sample covariance|Two different covariances|The sum of the channel means','Swapping the two factors leaves their product unchanged.|Only the first channel was centered.|Covariance always uses n in the denominator.',num('Sample covariance','V²',4/3)),
   q('A device converts B from volts to millivolts while A stays in volts.','How does their covariance change?','It is multiplied by 1,000.|It is unchanged.|It is divided by 1,000.','Each centered B value is multiplied by 1,000.|The units cancel as they do for correlation.|Centering removes scale.'),
   q('The centered readings are x = (−1,0,1) and y = x² before centering y. Their covariance is zero.','What does this illustrate?','A deterministic relation can have zero covariance.|The channels must be independent.|Both channels must be constant.','Symmetric positive and negative cross-products cancel.|No relation can survive centering.|Every function has positive covariance.')]);

 lesson('scaling','advPCA advCov','Decide when channels should receive comparable scale.',
   'Raw covariance preserves each channel’s measurement scale. Subtracting the mean and dividing by sample SD creates unitless z-scores. PCA on standardized channels uses their correlation matrix.',
   'Converting volts to millivolts multiplies variance by one million. A z-score remains unchanged under this positive unit conversion.',
   'Standardization gives each nonconstant channel equal starting variance. It can magnify noise in low-variance channels. A constant channel has no defined z-score.',
   'Could changing units alone rotate the first axis of raw covariance PCA?',[
   q('Two equally important readings are recorded in volts. One is exported in millivolts.','How can the original unit balance be restored?','Convert to common units or standardize both.|Center each column only.|Sort each channel independently.','Changing units changes raw variances quadratically.|Subtracting a mean removes units.|Sorting preserves all pairings.'),
   q('A faulty sensor returns exactly 8 on every row.','How should Mira handle a z-score request?','Flag zero spread and investigate.|Assign a z-score of eight.|Use a zero denominator directly.','The sample standard deviation is zero.|Constant values are extreme by definition.|Every variable has unit variance.'),
   q('Engineers want to preserve absolute variation in several channels already measured on a common meaningful scale.','Which analysis matches that goal?','Centered covariance PCA|Always standardize every column|Replace magnitudes with ranks','Equalizing variances would discard the intended scale information.|PCA always requires unit variance.|Rank order retains physical gaps.')]);

 lesson('pca','advPCA','Identify a principal direction and quantify variance retained.',
   'Principal component analysis finds perpendicular unit directions ordered by projected variance. A score is the projection of one centered record. Divide each eigenvalue by their sum to find its variance share.',
   'For eigenvalues 4, 1 and 1, the first component preserves 4/6 of the variation. Retaining two components preserves 5/6. Dropping the third loses one direction.',
   'Large variance may be noise. Component signs are arbitrary. Equal eigenvalues can leave the preferred axes nonunique.',
   'Can reversing all weights on one component preserve its explained variance?',[
   q('Two standardized co-moving channels have eigenvalues 1.8 and 0.2.','What information does PC1 retain?','The main direction of variation|All channel values exactly|The direction of causation','Its eigenvalue is divided by the total of both eigenvalues.|A high share proves a causal process.|One component always contains half the variation.',num('Variance retained','%',90)),
   q('A second program negates both PC1 weights and every corresponding PC1 score.','Did it find a different projection axis?','No, the orientation reversed.|Yes, the variance vanished.|Yes, the observations changed.','A line through the origin is unchanged by reversing direction.|Negative weights destroy orthogonality.|Variance depends on the sign of every score.'),
   q('Two standardized orthogonal channels have equal variance.','Which claim should be challenged?','PC1 is a unique physical factor.|Two components can recover the plane.|The eigenvalues tie.','A rotation within the tied subspace preserves variance.|Tied values force a preferred direction.|Uncorrelated channels always have different scales.')]);

 lesson('factor','advFactors advMulti','Separate shared variation from indicator-specific variation.',
   'A one-factor model represents each standardized measurement as a loading times a unit-variance latent factor plus its own error. With independent errors, a squared loading gives shared variance and 1 minus that value gives uniqueness.',
   'A loading of 0.6 assigns 0.36 of standardized variance to the common factor and 0.64 to unique variation. Two loadings of 0.6 and 0.5 imply correlation 0.30.',
   'With three indicators and one factor, three correlations determine three loadings. The model has no spare degrees of freedom for a global fit check. The factor label still needs external evidence.',
   'Will more independent noise usually reduce the share assigned to the factor?',[
   q('Channel A has a standardized loading of 0.8 on one unit-variance factor.','What remains after the shared variation is removed?','Indicator-specific variance|The loading itself|The entire standardized variance','The shared fraction is the squared loading.|A loading is already a variance.|Every measurement error is shared.',num('Uniqueness','fraction',.36)),
   q('Three indicators fit one factor exactly. A colleague says the fit independently verifies a hidden cause.','Which caution matters?','The model has zero fit degrees of freedom.|All factors are observable.|Exact fit proves causation.','Three independent correlation entries determine the three loading parameters here.|Three variables imply three independent fit tests.|The factor name was chosen in advance.'),
   q('The third channel is copied directly from the first. The fitting tool rejects its boundary solution.','What should happen next?','Audit the duplicate and obtain a distinct indicator.|Accept the copy as independent support.|Add a small random number to hide the issue.','A perfect duplicate violates the positive-uniqueness setup.|Repeated columns add new information.|Artificial jitter repairs the design.')]);

 lesson('manova','advJoint advPillai','Test a group difference in a vector of outcomes.',
   'Multivariate analysis of variance compares group mean vectors while accounting for correlations among outcomes. Pillai’s trace measures joint separation relative to total variability. Its reference F statistic supports an omnibus test.',
   'With two channels, a group can move a little on each yet differ strongly along a combined direction. A joint rejection motivates planned follow-up contrasts with multiplicity control.',
   'This one-way model uses independent units, approximately multivariate normal errors and a common nonsingular within-group covariance matrix.',
   'Can a joint test distinguish groups without identifying which outcomes differ?',[
   q('Two independent stations each record several independent heat and light pairs. The first question concerns equality of the two mean vectors.','Which test matches the question?','One-way MANOVA|Two unrelated uncorrected tests|A variance-only test','The two outcomes form one paired vector per independent unit.|Outcome correlations must be discarded.|Equal means require equal ranges.'),
   q('A joint test rejects equality of group mean vectors at the planned significance level.','What can the team report directly?','Evidence of a joint difference|Every outcome differs separately|The treatment is practically important','An omnibus result does not localize the difference.|A small p-value gives a magnitude.|Every contrast was tested separately.'),
   q('An export duplicates the heat column as a second outcome.','Why does this joint analysis fail?','The covariance matrix is singular.|The sample size doubled.|The group mean must be zero.','The copied outcome supplies no independent direction.|Two labels guarantee independent outcomes.|All duplicate outcomes increase precision.')]);

 lesson('capital11','advPCA advValidation','Defend a compact representation of a sensor network.',
   'State the objective before selecting components. Check scaling, fit axes on training records, tally cumulative explained variance, and validate whether discarded directions matter to the intended task.',
   'For shares 70%, 20% and 10%, two axes meet a 90% threshold. If a rare fault lies in the final direction, test fault detection before accepting that compression.',
   'Explained variance measures representation of the fitted records. It does not establish that a compressed model will preserve rare signals or predict new outcomes.',
   'Will the leading component preserve at least 85% when one sensor is independent of the other two?',[
   q('Three standardized sensors have eigenvalues 1.8, 1.0 and 0.2. Retain at least 85% of total variation with as few axes as possible.','Which representation qualifies?','Two components|One component|Only all three','The first two sum to 2.8 out of 3.|The largest component must reach the goal.|The discarded component has zero variance.',num('Retained share to one decimal','%',100*2.8/3,.05)),
   q('A rare fault leaves most variation unchanged but shifts the lowest-variance channel.','What must the institute check before deploying compression?','Fault detection on held-out cases|Only the dominant eigenvalue|Whether PC1 has positive weights','Low-variance directions can carry critical information.|Rare faults always increase the largest variance.|Positive signs establish detection quality.'),
   q('The crew learned the PCA axes from all observations before reserving a validation set.','How should the report be repaired?','Repeat scaling and PCA inside each training fold.|Keep the axes because PCA used no labels.|Run PCA separately on each test row.','The held-out distribution influenced the learned transformation.|Unsupervised transformations never leak information.|Individual rows determine population axes.')]);


 // 12 · Combine past evidence with a new observation model.
 lesson('prior','advBeta','Specify prior information for an uncertain probability.',
   'A prior assigns probabilities to plausible values of an unknown parameter before the current sample. For a Beta(a,b) prior with positive shapes, the mean is a/(a+b). At a fixed mean, larger a+b concentrates more mass around it.',
   'Beta(2,2) and Beta(20,20) both center on one half. The second puts less mass near zero or one. Check whether that confidence fits the relevance of historical data.',
   'Priors encode assumptions. Justify their origin, disclose influential choices and keep the current observations separate from historical evidence.',
   'Can two priors have the same mean and very different uncertainty?',[
   q('Mira compares Beta(1,1) against Beta(10,10) before seeing any trials.','Which prior is more concentrated?','Beta(10,10)|Beta(1,1)|They have equal spread','Both have mean 0.5 but their concentrations differ.|Symmetry fixes the variance.|A uniform density is most concentrated.'),
   q('The harbor archive supports a Beta(2,8) prior for a detection rate.','Where does this place the prior mean?','Below one half|Above one half|Exactly one half','The success shape is smaller than the failure shape.|Only the larger shape contributes.|Beta priors must be symmetric.',num('Prior mean','probability',.2)),
   q('An analyst builds a prior from today’s twelve readings and then updates it with all twelve again.','What risk should the reviewer flag?','Counting the same evidence twice|Using two different measurement units|Losing the information from today','The same observations appear on both sides of the update.|Any informative prior is invalid.|A larger concentration guarantees independence.')]);

 lesson('likelihood','advBeta advBinomial','Compare candidate probabilities while holding the observations fixed.',
   'For k successes in n independent trials sharing rate p, the likelihood is proportional to pᵏ(1−p)ⁿ⁻ᵏ. Compare how well different parameter values predict the observed count.',
   'For three successes in four trials, the likelihood at 0.75 exceeds the likelihood at 0.25. Each comparison uses the same observed count. A posterior also needs a prior and normalization.',
   'The likelihood alone does not assign posterior probabilities to candidate rates. Dependence or changing success rates can invalidate this binomial model.',
   'Will the strongest candidate move right as successes rise from two to four?',[
   q('Three successes were recorded in four trials. The grid includes 0.25, 0.5 and 0.75.','Which of these rates maximizes the binomial likelihood?','0.75|0.25|0.5','The observed success fraction is three quarters.|A symmetric prior fixes the likelihood peak.|The failure fraction is the success rate.'),
   q('The heights of the likelihood across nine candidate rates add to more than one.','Is that alone evidence of an error?','No, each height conditions on a different rate.|Yes, likelihoods are posterior masses.|Yes, nine values must be equally probable.','The observed count stays fixed as candidate rates change.|All parameters were sampled from the same grid.|Counts must be continuous.'),
   q('The telescope detects four pulses in four trials.','Which candidate maximizes this likelihood?','A rate of one|A rate of zero|Every rate ties','The likelihood p⁴ increases throughout the allowed interval.|Four successes prove future certainty.|An unseen failure must be added to the likelihood.')]);

 lesson('posterior','advBeta','Update a beta distribution with binomial evidence.',
   'Bayes’ rule combines a prior and a likelihood. With Beta(a,b) and k successes among n trials, update to Beta(a+k,b+n−k). Divide the new success shape by the sum of both shapes to obtain the posterior mean.',
   'Mira starts with Beta(1,3). Two successes and one failure give Beta(3,4). The posterior mean is 3/7, between the prior mean and the observed proportion.',
   'This update assumes a common probability and conditional independence. Enter each new trial once. A second batch must supply genuinely new information.',
   'Will three successes and one failure pull a symmetric prior upward?',[
   q('Start with Beta(2,2) and observe three successes in four trials.','Which posterior belongs in the archive?','Beta(5,3)|Beta(5,6)|Beta(3,5)','Add three successes to the first shape and one failure to the second.|Add every trial to the failure shape.|Always put the larger shape last.',num('Posterior mean','probability',.625)),
   q('The new log contains no valid trials. The prior was Beta(4,1).','How will this update affect the prior?','It stays Beta(4,1).|It becomes Beta(4,2).|It resets to a uniform distribution.','No successes or failures were observed.|No observations means one failure.|A blank log erases historical evidence.'),
   q('Two independent batches from a stable source contain 2 of 3 and 4 of 5 detections.','How can successive updates be checked?','Compare with one update using 6 of 8.|Average the two percentages equally.|Use only the larger batch.','The success and failure counts add over disjoint trials.|Batch size is irrelevant to an update.|The second posterior cancels the first.')]);

 lesson('credible','advCredible advBeta','Interpret a central posterior interval for a rate.',
   'An equal-tailed credible interval leaves equal posterior probability below its lower endpoint and above its upper endpoint. Its probability statement conditions on the data, prior and likelihood.',
   'The middle 90% lies between the 5th and 95th posterior percentiles. The target is the underlying success rate. A future count requires a predictive distribution.',
   'Changing a prior or observation model can change the endpoints. Posterior mass and repeated-sampling coverage answer different questions.',
   'For fixed data, will a central 95% interval be wider than a central 80% interval?',[
   q('A station displays the central 80% credible interval for its underlying rate.','How is the remaining posterior mass distributed?','Equally in two tails|Entirely above the interval|Across future trials only','An equal-tailed interval splits 20% equally.|An interval uses a single upper cutoff.|The lower endpoint must be zero.',num('Probability in each tail','%',10)),
   q('A report gives a 95% credible interval from 0.31 to 0.68 for a detection rate.','Which interpretation fits?','The stated model places 95% posterior mass in this range.|95% of future readings are between these numbers.|Every prior gives these same limits.','The parameter is uncertain conditional on the data and model.|A rate interval is a range of binary observations.|The posterior is independent of the prior.'),
   q('Two teams use the same trial records and likelihood, but choose different defensible priors. Their intervals differ.','What belongs in the report?','The priors and a sensitivity comparison|Only the narrower interval|Averaged endpoints without a model','Both intervals depend on the assumptions used to update.|Narrowness proves accuracy.|An endpoint average has the requested probability automatically.')]);

 lesson('prediction','advCredible advBeta','Predict a future count while carrying rate uncertainty forward.',
   'Use one possible rate from the posterior for a whole future batch, then model the count conditional on that rate. Averaging over possible rates gives a beta-binomial prediction and includes uncertainty about the shared rate.',
   'With posterior Beta(1,1), two future trials both succeed with probability E[p²] = 1/3. Plugging the mean 1/2 directly into a binomial model gives 1/4.',
   'The forecast assumes future trials share the modeled rate. A new instrument, hidden dependence or a changed operating regime needs reconsideration.',
   'Can integrating over an uncertain rate make both extreme counts more likely?',[
   q('A Beta(2,2) posterior is used to predict two trials with a common rate. The probability of two successes is a(a+1)/[(a+b)(a+b+1)].','How does the integrated prediction compare with fixing p at 0.5?','Higher chance of two successes|Lower chance of two successes|Identical probabilities','Averaging p² includes uncertainty in p.|Averaging p² always equals squaring the average.|The posterior describes independent rates per trial.',num('Chance of two successes','probability',.3)),
   q('One station has Beta(2,2) and another has Beta(20,20). Only the next single trial matters.','Which station has the higher predictive success probability?','They tie.|The more concentrated one.|The less concentrated one.','For one future trial the probability equals the posterior mean.|Concentration raises the mean.|Greater uncertainty lowers all probabilities.'),
   q('A reviewer wants the number of successes in a new batch of ten.','Which uncertainty summary is appropriate?','A predictive distribution over counts from 0 to 10|A credible interval for p alone|A single fitted likelihood peak','A future batch adds trial variation to rate uncertainty.|A probability and a count have identical units.|The most likely rate determines a certain count.')]);

 lesson('sensitivity','advBeta advCredible','Measure how strongly a conclusion depends on a prior.',
   'Choose plausible priors from different relevant histories. Keep the observations and likelihood fixed while comparing posterior means, intervals or the same decision rule.',
   'A prior with 20 units of concentration carries substantial weight beside four trials. Beside 400 trials with the same detection proportion it usually moves the posterior mean much less.',
   'Agreement under two priors addresses only those prior choices. Both analyses can still share a biased sample or an unsuitable likelihood.',
   'Will comparing priors matter more with four trials than with four hundred?',[
   q('With 3 successes in 4 trials, compare Beta(1,1) and Beta(2,8) using a posterior mean threshold of 0.5.','Is the decision robust to these priors?','No, the means straddle the threshold.|Yes, the data are identical.|Yes, the priors have the same mean.','The posterior means are 4/6 and 5/14.|The prior cancels on updating.|A mean threshold always ignores prior uncertainty.'),
   q('The same two fixed priors are updated with 300 detections in 400 trials.','Why do the posterior means move closer?','The likelihood now contributes many more counts.|The prior shapes changed.|The data prove the likelihood assumptions.','The prior counts are a smaller share of the updated totals.|A larger dataset forces independence.|Posterior uncertainty must equal zero.'),
   q('Two priors agree, but all records came from one unusually quiet station.','Which concern remains?','Representativeness of the station|Whether the priors have the same name|A guaranteed arithmetic error','Prior sensitivity does not repair a selective sampling frame.|Agreement validates the sampling process.|A posterior mean is always unbiased.')]);

 lesson('capital12','advBeta advCredible','Defend a sensor release decision under competing histories.',
   'State an operational rule, justify plausible priors and compare the rule across the same observations. A posterior mean threshold differs from requiring high posterior probability above a threshold.',
   'If the rule uses mean > 0.70, a posterior mean of 0.74 passes. A rule requiring 95% posterior mass above 0.70 still needs a tail calculation.',
   'A threshold expresses a decision policy. Explain its costs, the evidence behind each prior and which changes would reverse the action.',
   'Could two reasonable archive histories lead to different actions from the same detections?',[
   q('Two relevant station histories give Beta(2,6) and Beta(6,2). Each sees 3 of 4 detections. Publish only when both posterior means exceed 0.60.','What should Mira do?','Withhold and report sensitivity.|Publish because 3/4 exceeds 0.60.|Choose only the encouraging prior.','The updated means are 5/12 and 9/12.|Only the newest proportion enters the rule.|The larger mean represents both priors.'),
   q('A fresh batch gives 30 detections in 40 trials using Beta(2,6) and Beta(6,2) priors. Both posterior means must exceed 0.60.','What follows under that exact rule?','Both qualify.|Neither qualifies.|Only the optimistic prior qualifies.','Even the lower posterior mean clears the specified threshold.|The prior mean can never change.|The interval must lie entirely above the cutoff.',num('Lower posterior mean','probability',2/3,.001)),
   q('A regulator changes the criterion to 95% posterior probability that p exceeds 0.8. Only a posterior mean of 0.84 was supplied.','What additional evidence is needed?','The posterior upper-tail mass beyond 0.8|The mean rounded to one decimal|The sample size alone','The mean does not specify how probability is distributed around it.|A larger mean guarantees 95% support.|Every beta distribution has equal tails at 0.8.')]);


 // 13 · Audit the computational record.
 lesson('units','advBoot advRepeated','Preserve dependence by resampling the correct units.',
   'Identify how observations were sampled. Repeated records from one unit can share a common signal. When independent clusters are the sampling units, resample whole clusters, keeping their internal observations together.',
   'Six crews each supplied two visits. For a target defined over crews, resample six crew histories with replacement. Each selected history brings both visits.',
   'The cluster bootstrap needs enough independent clusters. With unequal cluster sizes, choose whether a typical person or a typical observation is the target.',
   'Will treating copied reports as independent understate the uncertainty?',[
   q('Each of four independent observatories files one reading copied three times. Estimate uncertainty for the mean across observatories.','What should be redrawn?','Four station histories with replacement|Twelve rows independently|Three copies from one fixed station','Only the four stations supplied independent values.|A new row number creates independent evidence.|Repeating a measurement removes sampling error.'),
   q('Twelve observers used two interfaces each. Researchers want the mean within-person difference.','Which bootstrap respects the design?','Resample paired differences by observer.|Resample each interface separately.|Pair each fastest record with the slowest.','Both measurements on an observer belong together.|Condition labels make participants interchangeable within a pair.|Independent samples preserve within-person dependence.'),
   q('One station records 1,000 visits and another records ten. The target is an equally weighted average station.','What summary matches that target?','Average the two station means equally.|Average all 1,010 visits directly.|Keep only the larger station.','Each station should contribute the same total weight.|A larger site always represents more sites.|The larger sample decides the target.')]);

 lesson('bootstrap','advBoot','Approximate the sampling variation of a mean.',
   'Draw the original sample size with replacement from the observed units and calculate the statistic each time. The spread of those statistics estimates its standard error. Percentile limits take quantiles of their distribution.',
   'For a sample of 2, 5 and 8 seconds, a legal bootstrap draw is 5, 5 and 2. Its mean is 4 seconds. Repeat the redraw many times before inspecting the distribution.',
   'A small or biased sample can give poor interval coverage. More bootstrap replicates improve numerical stability while preserving any selection bias.',
   'Can a bootstrap sample contain the same observation more than once?',[
   q('The camera audit contains eight independent exposure times. Mira estimates the sampling spread of their mean.','Which replicate is valid?','Eight draws with replacement|All eight rows shuffled once|Eight newly invented values','Replacement permits omissions and duplicates while preserving sample size.|Reordering the same rows changes the mean.|Bootstrap sampling requires a normal model.'),
   q('A technician takes the 2.5th and 97.5th percentiles of the individual exposures. The requested interval concerns the mean.','What should supply those percentiles?','The bootstrap means|The raw exposure values|Only the maximum in each replicate','The target statistic must be recomputed for each redraw.|Means and individual observations have identical sampling spread.|A maximum always estimates the mean.'),
   q('The first survey excluded every remote site. Repeating its bootstrap 100,000 times produces stable limits.','What remains unresolved?','Potential bias from omitted sites|The choice of plot colors|Whether the code ran enough to create a sample','Resampling cannot supply records that were never collected.|A large replicate count repairs noncoverage.|Stable endpoints guarantee valid population coverage.')]);

 lesson('permutation','advShuffle','Build a null comparison by reassigning labels.',
   'When units are exchangeable under the null, reassign group labels while preserving group sizes. For this two-sided test, count mean gaps whose absolute values meet or exceed the observed magnitude.',
   'With four units split two and two there are six possible assignments. If both extreme directions count and two assignments qualify, the exact p-value is 2/6.',
   'The unrestricted shuffle assumes independent exchangeable units. Respect matching, blocking and the actual assignment mechanism.',
   'Will reversing the labels of an extreme split count in a two-sided comparison?',[
   q('A = (1,2,3) and B = (4,5,6). All twenty equal-size assignments are enumerated. Exactly two attain an absolute gap of three.','Which results enter the two-sided numerator?','Both extreme directions|Only the original direction|All assignments with unequal means','Both +3 and −3 meet the magnitude threshold.|A two-sided count uses only positive gaps.|Unequal means are equally extreme.',num('Exact p-value','probability',.1)),
   q('A protocol randomly switches two conditions within each matched pair.','Which relabeling reflects that design?','Swap condition labels within pairs.|Shuffle all records across pairs.|Sort by outcome before pairing.','Randomization occurred separately inside each pair.|Matching allows any record to move anywhere.|Outcomes determined treatment assignment.'),
   q('A randomization run samples 999 labelings and no simulated gap is as extreme as the observed gap. Use the plus-one rule.','Which interpretation is justified?','Finite simulation still yields a positive p estimate.|The null is impossible.|The exact p-value is known.','Include the observed assignment in numerator and denominator.|A count of zero gives infinite precision.|Only the denominator needs correction.',num('Monte Carlo p estimate','probability',.001,.00001))]);

 lesson('mcerror','advBinomial advChain','Separate simulation error from uncertainty in the real study.',
   'For N independent Bernoulli draws with known rate p, the simulated fraction has Monte Carlo standard error √[p(1−p)/N]. Quadrupling the run length halves this standard error.',
   'With p = 0.5 and N = 100, the standard error is 0.05. At N = 400 it falls to 0.025. Either single estimate can still miss its target.',
   'This expression uses independent simulation draws. Dependence changes the effective information. More simulation cannot correct a misspecified model.',
   'Does doubling the number of independent draws halve Monte Carlo standard error?',[
   q('The simulator uses p = 0.5 and increases the draw count from 100 to 400.','How does its theoretical standard error change?','It halves.|It falls by a factor of four.|It remains fixed.','The denominator is under a square root.|Only the seed controls precision.|The error scales as one over N.',num('New Monte Carlo SE','probability',.025,.0001)),
   q('The crew changes only the random seed and the estimated fraction moves a little.','What should they check?','Compare the change with expected simulation variability.|Assume the real station changed.|Keep only the seed nearest the desired answer.','Separate streams can generate different outcomes under the same model.|A seed changes the true probability.|Selecting a favorable run improves calibration.'),
   q('The event simulator ignores downtime. A million trials now give a tiny simulation SE.','Does this establish real-world accuracy?','No, assess downtime in the model.|Yes, precision guarantees validity.|Yes, all omitted events become rare.','The simulation can converge precisely to the wrong target.|Monte Carlo error includes model bias.|Real observations are unnecessary.')]);

 lesson('mcmc','advChain advRhat','Follow a Metropolis chain through accepted and rejected proposals.',
   'Markov chain Monte Carlo explores a target with dependent states. A symmetric random walk proposes a move, accepted with probability min(1, target at proposal / target at current). After rejection record the current state again.',
   'A proposed state with half the current density is accepted with probability one half for a symmetric proposal. A move toward higher density is accepted. The next proposal starts from the retained state.',
   'This lab targets a standard normal density with Gaussian steps. Asymmetric proposals need a correction. Warmup and a high acceptance rate alone cannot establish good exploration.',
   'Can a chain accept almost every move but explore the target very slowly?',[
   q('The proposal SD is 0.05 on a standard normal target. Acceptance is high but adjacent draws barely differ.','What should Mira investigate?','Slow movement and dependence|Automatic convergence|Guaranteed independent draws','Tiny steps can produce strong autocorrelation.|Acceptance measures distance traveled.|The target removes dependence between states.'),
   q('An unusually large symmetric random-walk proposal is rejected.','What enters the chain at this step?','The previous state again|A blank entry|A forced move to the proposal','Remaining in place is part of the transition rule.|Rejected proposals are missing data.|Each saved value must be distinct.'),
   q('A symmetric proposal gives a proposed-to-current target density ratio of 1.6.','Which proposal assumption lets you use the target ratio here?','Both directions have equal proposal density.|The proposed value must be less likely.|The proposal must be uniform over the entire real line.','The proposal terms cancel in the ratio.|A target density ratio must itself be a probability.|Symmetry makes all moves equally likely to succeed.',num('Acceptance probability','probability',1))]);

 lesson('convergence','advRhat advFolded','Diagnose disagreement among chains from dispersed starts.',
   'Run several chains. Split each in half, compare within- and between-chain variation using normalized ranks, then repeat for absolute deviations from the median. The larger R̂ can reveal location or scale disagreement.',
   'Four chains with means near −6, −2, 2 and 6 despite a standard normal target have not mixed well. Inspect traces, change the sampling strategy and rerun before summarizing.',
   'Values near one are reassuring but insufficient. Check traces, effective sample size and tail behavior. A constant chain lacks a valid within-chain variance.',
   'Will tiny proposals let widely separated starting points persist?',[
   q('Four short chains show persistent separation and R̂ around 4.','What should the team do?','Withhold the estimate and improve exploration.|Average the starts and certify the answer.|Report only the chain nearest zero.','Between-chain variation is large relative to within-chain movement.|A large R̂ means many independent samples.|Averaging separated modes proves convergence.'),
   q('All chains have similar centers. One chain has much larger spread.','Which calculation helps detect this?','Folded rank-normalized split R̂|The pooled mean alone|The acceptance rate alone','Folding compares absolute distances from the common median.|Equal means imply equal scales.|The largest acceptance rate measures variance directly.'),
   q('Every chain starts near the same peak. R̂ is 1.00 but another peak may exist far away.','What is the strongest next check?','Try dispersed starts and inspect traces and effective sizes.|Certify exact convergence.|Force identical seeds across chains.','All chains might have missed the same region.|Agreement proves full exploration.|Repeated random streams are independent evidence.')]);

 lesson('capital13','advBinomial advChain advRhat','Reproduce a simulation and audit claims of precision.',
   'Record the model, generator, algorithm version, ordered data, seed and draw count. Replaying a run checks reproducibility. Independent streams and diagnostics check numerical stability.',
   'To replicate a simulated fraction, restore the same generator and settings. Then change just the seed to examine variability. A dependent chain also needs an effective sample size assessment.',
   'Repeatability alone cannot validate the model. Selecting seeds after seeing their outcomes distorts the reported error.',
   'Should rerunning the same stream count as a second independent experiment?',[
   q('Restore the Bernoulli run with p = 0.2, seed 73 and 100 independent draws. Another station uses the same settings and generator version.','What must match exactly?','The hit count|The result from every different seed|The true rate in every sample','The algorithm and starting state determine this stream.|A deterministic replay supplies new independent evidence.|Every run contains exactly twenty hits.',num('Theoretical Monte Carlo SE','probability',.04,.0001)),
   q('A new sampler reports thousands of retained states with barely changing values. The author used an independent-draw error formula.','Which correction should the reviewer request?','Check mixing and estimate effective sample size.|Count each duplicate twice.|Use the seed as the sample size.','Serial dependence changes precision for a chain average.|Retained draws are independent by definition.|A reproducible result has zero sampling error.'),
   q('A report kept the one seed whose simulation agreed best with a preferred estimate.','What would restore a defensible audit?','Predefine replications and disclose all results.|Hide the generator version.|Repeat that same favorable seed ten times.','Outcome-based seed choice suppresses visible variability.|Agreement is the only criterion for a valid run.|Rerunning the same stream measures across-run variation.')]);


 // 14 · Decide how repeated records support a scientific claim.
 lesson('hierarchy','advRepeated advMixed','Identify levels of observation and choose a weighting target.',
   'A hierarchical dataset nests observations inside units such as sites or participants. A row-weighted mean gives more influence to units with more records. Equally averaging site means describes a typical sampled site.',
   'Site A records one delay of 2 s. Site B records three delays of 6 s. The mean across visits is 5 s. The mean of the two site averages is 4 s.',
   'State which population the estimate describes. Repetition within one unit can increase precision about that unit while leaving the number of independent units unchanged.',
   'Could adding a repeated row move a row-weighted estimate without changing any site mean?',[
   q('Three sites have means 2, 6 and 10 units based on 2, 2 and 4 readings. The target gives each site equal weight.','Which summary is appropriate?','Average the three site means.|Pool all eight rows.|Give the busiest site half the weight.','Each site contributes once to the stated target.|More visits create more independent sites.|Visit counts determine every target.',num('Equal-site mean','units',6)),
   q('A weather station adds one hundred readings at its usual level. The goal is a typical recorded visit.','How should the visit-weighted estimate respond?','The station gains influence.|Its total weight stays fixed.|Its influence must decrease.','Each visit is one unit of the stated average.|Clusters always carry equal weight.|The most common value must be discarded.'),
   q('Four independent schools contribute 30 scores each. A teaching program is assigned once per school.','How many independently assigned units are there?','Four schools|120 students|Thirty score positions','Assignment occurs at the school level.|Every outcome has a separate treatment draw.|Repeated observations remove shared conditions.')]);

 lesson('mixed','advMixed advRepeated','Separate a shared group baseline from within-group variation.',
   'A random-intercept model writes a reading as a common mean plus a group-specific offset plus an individual error. Under independent errors the intraclass correlation is between-group variance divided by total variance.',
   'Between-group variance 3 and residual variance 1 give an intraclass correlation of 0.75. Two records from the same group share its offset even if their individual errors are independent.',
   'The lab fits balanced Gaussian groups with a common residual variance. A random intercept alone may miss trends, different individual slopes or time-dependent errors.',
   'Will larger baseline differences raise same-subject correlation if within-subject spread stays fixed?',[
   q('For repeated station visits the estimated between-site variance is 3 and within-site variance is 1.','What do two visits at one site share?','A common site offset|The same independent error draw|A guaranteed identical observation','Shared offsets contribute to covariance between visits.|Within-site noise is repeated exactly.|Correlation is the ratio of standard deviations.',num('Intraclass correlation','fraction',.75)),
   q('All groups in a small balanced sample have identical means. The estimated variance of random intercepts reaches zero.','What should be reported?','A boundary estimate with limited evidence of baseline differences|Proof all sites are identical forever|Negative population variance','Variance estimates are constrained to be nonnegative.|Every fitted variance is strictly positive.|A small sample establishes a population equality.'),
   q('Participants begin similarly but improve at markedly different rates over repeated practice.','Which extension directly represents those differences?','A participant-specific time slope|Only one larger common intercept|An arbitrary reordering of visits','The between-person difference changes with time.|All individual trends must be parallel.|A common baseline encodes a rate of change.')]);

 lesson('pooling','advMixed advPool','Explain how partial pooling stabilizes small groups.',
   'For a normal group mean, the local weight is τ²/(τ² + σ²/n), where τ is the between-group SD and σ is the within-group SD. The remaining weight goes to the overall mean.',
   'For local weight 0.4, local mean 15 and overall mean 10, the estimate becomes 10 + 0.4 × 5 = 12. A smaller group with the same noise generally receives less local weight.',
   'This comparison assumes known variances and comparable groups. Pooling unrelated groups can hide real differences. A fitted analysis must consider uncertainty in the variance estimates.',
   'Will the smallest site move furthest toward the overall mean?',[
   q('A site has one record of 15. Use overall mean 10, between-site SD 1 and within-site SD 2.','Why does this estimate move toward 10?','A single noisy observation has limited weight.|The observation was discarded.|The site mean is known exactly.','The local weight is 1/(1+4) = 0.2.|The larger SD always gets larger weight.|One observation eliminates within-site noise.',num('Partially pooled estimate','units',11)),
   q('Two sites have the same local mean and variances, but one has sixteen readings and the other only one. The overall mean differs.','Which estimate stays closer to its own site mean?','The larger site|The smaller site|Both move equally','The sampling variance σ²/n decreases with more readings.|Every site must have the same uncertainty.|More records imply more shrinkage.'),
   q('In a known-variance model the between-site SD is set to zero.','What happens to the fitted site means?','All equal the overall mean.|All equal their raw site means.|All become zero.','The local weight vanishes when τ² is zero and within-site noise is positive.|Zero heterogeneity forces the outcome itself to vanish.|A zero SD gives every site unlimited information.')]);

 lesson('comparison','advModel advAIC advValidation','Compare competing models without rewarding complexity automatically.',
   'Training squared error can decrease as predictors are added. Akaike’s information criterion compares −2 times the maximized log likelihood plus twice the parameter count. Compare lower values for the same observations, outcome scale and likelihood conventions.',
   'If adding a coefficient increases log likelihood by 0.4, AIC changes by 2 − 0.8 = 1.2. The added complexity outweighs this gain. Validation can assess performance on unseen data.',
   'AIC and BIC use different penalties. Compare within one criterion. A low value among candidates does not guarantee a scientifically adequate model.',
   'Can a quadratic fit reduce squared error yet lose under a complexity penalty?',[
   q('A model adds one parameter to a Gaussian fit on identical rows. Maximized log likelihood rises by 0.4.','Which model has lower AIC?','The simpler one|The larger one|They tie','The penalty increases by 2 and the fit term falls by only 0.8.|Every decrease in training error wins.|Log likelihood and AIC are identical.',num('AIC increase','points',1.2)),
   q('One candidate drops half the records with missing predictors. Another uses every row.','What is required before comparing their ordinary AIC values?','Refit on comparable responses and observations.|Choose the smaller dataset.|Divide the values by the number of columns.','Different observed data change the likelihood basis.|Missing observations always improve fit.|Penalty terms correct every data mismatch.'),
   q('A model wins a comparison among three candidates but its residuals retain a clear time trend.','What should the team do?','Investigate the trend and evaluate a revised model.|Certify the winner as correct.|Hide the residual display.','A relative ranking can favor an inadequate candidate.|One good criterion proves all assumptions.|The time trend cannot affect forecasts.')]);

 lesson('missing','advMissing','Evaluate how unobserved outcomes could change an estimate.',
   'Describe what is missing and why. Missing completely at random means missingness is unrelated to the data. Missing at random allows dependence on observed information. Dependence on unseen values after conditioning can require explicit sensitivity scenarios.',
   'Observed waits of 2 and 4 s have mean 3 s. With one missing wait, a scenario value of 9 s gives an overall mean of 5 s. Changing that assumption changes the answer.',
   'These simple replacements describe scenarios. They do not estimate a missingness mechanism or provide valid imputation uncertainty by themselves.',
   'Could a missing slow response alter whether a delay target is met?',[
   q('Delays are 2, 4, missing, 6, missing and 8 seconds. In the high scenario both missing delays equal 15.','What should accompany the calculated mean?','The replacement assumption|A claim that the missing values were observed|A claim of no uncertainty','The two added values belong to a scenario.|Every blank equals zero.|The observed mean is the only possible total.',num('Scenario mean','seconds',50/6,.005)),
   q('A logger drops very slow responses because they exceed an internal timeout. Even among identical recorded conditions, loss depends on the unseen delay.','Which mechanism is plausible?','Missing not at random|Missing completely at random|No missing data','Loss still depends on the actual missing value.|A deterministic timeout guarantees an unbiased observed mean.|Known conditions eliminate every source of bias.'),
   q('The probability of missing a visit depends only on a fully recorded shift, conditional on which it is independent of unseen outcomes.','Which assumption matches this description?','Missing at random given shift|Complete independence of missingness and shift|Missingness depends on the unseen outcome','Observed shift information explains the selection in this model.|Any shift difference must depend on missing values.|The missing visits can be counted as zero.')]);

 lesson('robustness','advInfluence advErrors','Test whether a conclusion depends on one disputed observation.',
   'Keep the raw log, audit unusual values against independent records and compare justified alternatives. The mean and fitted slope can be sensitive to individual extremes. The median depends on rank.',
   'In 2, 4, 6 the mean and median both equal 4. Replacing 6 by 60 raises the mean to 22 while leaving the median at 4. Investigate the source before choosing an analysis.',
   'A change in the conclusion is evidence of sensitivity. It does not establish that an inconvenient record is wrong.',
   'Will correcting one extreme reading move the median as much as it moves the slope?',[
   q('A recorder lists 38 at minute 7. A verified original shows 8.','What is the defensible correction process?','Keep the original and document the correction.|Silently overwrite the archive.|Delete every large value.','The independent source supports this specific correction.|Large deviations are always errors.|An audit trail distorts estimates.'),
   q('The highest observation in 2,3,4,5,6,7,38 changes from 38 to 8 and stays highest.','Which center remains unchanged?','The median|The arithmetic mean|Both centers','The middle ordered observation stays in position four.|The endpoints determine the median.|An unchanged rank keeps every moment fixed.',num('Unchanged median','units',5)),
   q('An extreme late observation is valid. Omitting it reverses an important conclusion.','What should the report contain?','The main analysis and a labeled sensitivity comparison|Only the result supporting the hypothesis|Only a record with an invented replacement','The conclusion depends on how a genuine observation is handled.|A valid point cannot influence a slope.|Omission proves the alternative is true.')]);

 lesson('predictive','advChecks','Test a model against a feature of replicated datasets.',
   'Simulate datasets of the same size under a specified model. Compare a relevant statistic such as the range with its distribution across replicates. A surprising observation suggests investigating what the model misses.',
   'For seven observed readings spanning 6 units, generate many sets of seven readings and count how often their range reaches 6. A model with very little noise may rarely reproduce that spread.',
   'This lab fixes the Gaussian mean and SD. A posterior predictive check also averages over posterior uncertainty. Agreement on one statistic leaves other features unchecked.',
   'Will increasing the assumed SD make ranges of at least six units more common?',[
   q('The observed range is six units in seven readings. Almost no replicate samples from the proposed narrow Gaussian reach that range.','What should be investigated?','Insufficient modeled spread or unusual data|A guaranteed exact model fit|The chart title only','The observed variation is unusual under the fixed model.|A simulated zero count proves mathematical impossibility.|Range depends only on the mean.'),
   q('An analyst simulates sets of 700 observations to compare with seven observed readings.','Why should the simulated size change?','Range depends on sample size.|A range is defined only for seven values.|A larger simulated sample always gives a smaller range.','More draws create more opportunities for extreme values.|Ranges are invariant to sample size.|A larger sample fixes distributional errors.'),
   q('Replicated ranges look realistic, but observed readings drift steadily with time.','Which follow-up is most informative?','Compare time slopes across replicated sequences.|Declare the entire model validated.|Shuffle away the original ordering.','A range ignores temporal order.|A realistic range guarantees independence.|Removing order tests drift directly.')]);

 lesson('capital14','advRepeated advMixed advMissing','Defend an analysis of repeated timing records.',
   'Identify the independent sampling units and the repeat structure. For balanced measurements, compare an analysis of subject means with a random-intercept model. Check residuals and identify the consequences of incomplete records.',
   'Four independently selected observers each supply three timings. For inference on a typical observer with a balanced schedule, calculate the four means, then divide their sample SD by √4 to estimate uncertainty in their average.',
   'A shared baseline can induce correlation. Unequal follow-up, informative dropout or individual time trends may call for a richer model and sensitivity analysis.',
   'Will pretending every repeated visit is independent make the uncertainty look too small here?',[
   q('Four independent observers contribute three visits each. Their mean times are 2, 4, 8 and 10 s. Same-person readings share a baseline.','Which simple estimate respects the sampling design?','Use four independent observer means.|Treat twelve visits as independently recruited people.|Use only the fastest subject.','The four means preserve the independent sampling units.|Each clock tick creates another person.|Balanced schedules remove dependence.',num('SE of the observer mean','seconds',Math.sqrt(10/3),.005)),
   q('A fifth observer misses slow late visits. Loss appears related to unrecorded time even after using the measured predictors.','What is needed beyond a standard mixed model?','Sensitivity analyses for informative dropout|A claim that random intercepts repair all missingness|A zero for each missed visit','Dependence modeling alone does not describe outcome-dependent loss.|Incomplete rows contain known zeroes.|More fitted coefficients guarantee unbiased inference.'),
   q('A fitted random intercept captures baseline differences. Residuals still show different learning slopes across observers.','How should the station revise its analysis?','Model time and consider subject-specific slopes.|Duplicate the early rows.|Declare all visit errors independent.','A common offset cannot express different rates of improvement.|An intercept changes at every trial automatically.|Averaging residuals removes slope variation.')]);
})(globalThis);
