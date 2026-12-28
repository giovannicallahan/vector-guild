'use strict';
(function({unit,q}){
 const ref=['open1','open2','psu2','gaise'];
 const num=(answer,unit,label,tolerance=.001)=>({numeric:{answer,unit,label,tolerance}});
 const put=(id,objective,teach,worked,limit,cases)=>unit(id,objective,teach,worked,limit,id,cases,ref);
 put('tallies','Build a reliable record of a meteor watch.',
 'Give each valid event one mark. Group marks in fives for inspection. Repeated labels can be legitimate when the event IDs differ.',
 'R1 and R2 both report Blue. They contribute two marks. A second copy of the same R2 is a duplicated record, not a third observation.',
 'A repeated ID signals a possible duplicate only when IDs are meant to be unique. Investigate the original log before merging.',[
 q('The log contains event codes R1 Blue, R2 Gold, R3 Blue and a second identical copy of R3. IDs identify individual events.','What goes into the cleaned tally?','Two Blue, one Gold|Three Blue, one Gold|One Blue, one Gold','R3 appears twice and describes one event.|Every repeated color is an error.|Every line must describe a distinct event.'),
 q('The new tray contains six unique cards. Their labels are H, H, M, H, M, H.','What should a second counter confirm?','Four H and two M|One H and one M|Three of each','H occurs on cards 1, 2, 4 and 6, and M on 3 and 5.|Distinct labels are the units observed.|Equal numbers of labels imply equal counts.'),
 q('A valid tray has nine tickets. A worker put four into Red and four into Blue. The final ticket is unreadable.','How should the crew record this?','Four each, one label missing|Five Red and four Blue|Eight tickets in total','The ticket exists but its category is unknown.|The blank goes to the first label.|An unreadable label is a duplicate.')]);
 put('relative','Compare different-sized crews fairly.',
 'Divide each category count by the number of valid observations in its own group. Name that denominator. A relative frequency compares shares even when group sizes differ.',
 'Six of eight requests are urgent, or 75%. Another crew has eight urgent requests out of sixteen, or 50%. The first crew has the higher share.',
 'Fractions need a nonzero denominator. Missing labels must be reported, even if excluded from the valid denominator.',[
 q('North received 12 urgent requests out of 40. South received 8 out of 20.','Which crew had a larger urgent share?','South|North|The shares are equal','Compare urgent requests as a fraction of each crew’s own total.|The larger count guarantees the larger share.|Only the total number of requests matters.',num(40,'%','South’s urgent share')),
 q('A tray holds 25 tickets, 5 with no label. There are 9 priority tickets among the labeled ones.','What base should describe priority among labeled tickets?','20 labeled tickets|All 25 tickets|Only the 9 priority tickets','The question explicitly conditions on having a label.|Every blank means low priority.|The numerator and denominator must match.',num(45,'%','Share among labeled tickets')),
 q('Every record on a backup sheet has a missing classification.','What percentage of its labeled records are priority?','Undefined|Zero|100%','There are no labeled records to act as the denominator.|No visible priority labels proves a zero share.|All missing means all priority.')]);
 put('cumulative','Use ordered evidence to answer a threshold question.',
 'Cumulative frequency adds the counts through a specified level. The order must have meaning. Less than and at most have different endpoints.',
 'If two waits last one minute, three last two minutes and one lasts three minutes, five are at most two minutes. Only two are under two minutes.',
 'There is no natural running share for unordered telescope names. Changing their order changes the result.',[
 q('Waits of 1, 2 and 3 minutes occurred 2, 5 and 3 times respectively.','How many waits lasted at most 2 minutes?','7|5|2','Include the boundary and every lower level.|Only include the last level.|At most excludes exactly two.'),
 q('The ordered grades low, middle and high have counts 4, 3 and 5.','What share is strictly below high?','7 of 12|3 of 12|All 12','Add low and middle but exclude high.|Below means only the nearest grade.|All running counts include the endpoint.'),
 q('A curator wants a cumulative share through Telescope K using names J, K, L.','What should the curator do?','Use separate category shares.|Alphabetize and treat K as a threshold.|Average the labels.','The labels have no quantitative order.|Alphabetical order creates measurement intervals.|Two letters always form an ordered scale.')]);
 put('bars','Repair a chart of categories without exaggerating differences.',
 'Bar length encodes count or proportion. Use a common zero baseline and equal widths. Gaps separate distinct categories. Name the population and units.',
 'Comparing 8 and 10, a baseline of 7 makes the visible lengths 1 and 3. From zero the second is only 1.25 times the first.',
 'A dot plot may use an explicitly labeled restricted range. A bar chart that encodes length normally needs zero.',[
 q('A chart of 91 and 93 successful requests begins its bars at 90.','What repair preserves the visual ratio?','Start both bars at zero.|Double the width of the 93 bar.|Use different scales.','The displayed lengths should be proportional to counts.|Area can vary without affecting interpretation.|Only the order of the tops matters.'),
 q('Two types of observation have counts 18 and 12. A designer doubles the first bar width.','Which revision removes the extra emphasis?','Use equal widths and an axis in requests.|Give the first bar two colors.|Hide the tick marks.','Only length should encode the counts.|The type with more requests needs more area twice.|A missing axis prevents bias.'),
 q('Radar received 20 alerts in 200 hours. Optical received 12 in 60 hours. The chart compares hourly rates.','Which bar should be longer?','Optical|Radar|Equal length','Rates are 0.2 and 0.1 alerts per hour.|Twenty is larger than twelve.|Use the same total hours for both sensors.')]);
 put('histogram','Group a numerical measurement without losing track of bin widths.',
 'Bins cover adjacent intervals on a number line. With equal widths, heights can show counts. With unequal widths, count per unit width makes area represent count.',
 'For bins [0, 2) and [2, 6], four observations in each give heights 2 and 1 per unit width. The equal areas recover equal counts.',
 'The lower endpoint is included. The upper is excluded except in the final bin. A boundary observation belongs to one bin.',[
 q('The bins are [0, 5) and [5, 10]. One exposure lasts exactly 5 seconds.','Where does it go?','Second bin only|First bin only|Both bins','The first bin excludes its upper bound.|Closed rectangles always overlap.|A boundary observation counts twice.'),
 q('Two bins of widths 2 and 6 contain six events each. Bars must have area proportional to frequency.','Which density is higher?','The narrow bin|The wide bin|Equal density','Six divided by two is greater than six divided by six.|Equal counts force equal heights.|Greater width requires a taller bar.',num(3,'events per unit','Narrow bin density')),
 q('A histogram looks bimodal with narrow bins but unimodal with a few broad bins.','What should Mira do?','Compare reasonable widths and inspect the raw data.|Declare two populations.|Hide one view.','Visual peaks can depend on the bin choice.|Every peak proves a separate population.|The tallest single bar decides the model.')]);
 put('shape','Read the tail, gaps and clusters of a distribution.',
 'Name a skew by the direction of its longer tail, not by the location of the tallest bar. Multiple peaks can invite a search for subgroups.',
 'Most delays of 2 to 4 minutes and a few near 25 make a right tail. An isolated large value deserves investigation.',
 'A plot suggests structure. A mixture, measurement error or a sampling pattern may produce similar shapes.',[
 q('Most observations are near 10, with a few extending toward 80 and none below 8.','Which shape is supported?','Right skew|Left skew|Uniform','The long tail runs toward larger values.|The peak is at the longest wait.|Every distribution with a peak is normal.'),
 q('Readings cluster near 3 and 12 with few values in between.','What is a useful next step?','Look for groups or changed measurement conditions.|Assume a single symmetric population.|Automatically remove the group at 12.','Two clusters could reflect two operating regimes.|Two peaks prove the high cluster is wrong.|A single mean describes both peaks completely.'),
 q('Waits have a sharp upper deadline, with a few much earlier completions. Most waits occur just below the deadline.','Which direction does the tail point?','Toward shorter waits|Toward longer waits|No tail','The sparse observations extend below the main cluster.|The location of the peak names the tail.|Every deadline gives a symmetric distribution.')]);
 put('mean','Use the balance point and combine groups with appropriate weights.',
 'The arithmetic mean shares a total equally. The signed distances from the mean sum to zero. Each observation contributes, so an extreme value can shift the balance.',
 'For 2, 4 and 9, the total is 15 and the mean is 5. The offsets −3, −1 and 4 balance.',
 'Mean requires quantities on a meaningful numerical scale. Averaging group means without weights assumes equal group sizes.',[
 q('The first three exposures lasted 2, 4 and 9 seconds. A fourth lasts 25 seconds.','How does the center move?','The mean increases.|The mean decreases.|It stays fixed.','The new observation is above the old mean.|The old total stays the same.|One observation cannot move a mean.',num(10,'s','Updated mean')),
 q('Two signals average 8 s. Eight other signals average 3 s.','Which method gives the overall mean?','Weight by group size.|Average the two means equally.|Keep the larger mean.','The two totals are 16 and 24 seconds across ten signals.|Each group contains five signals.|Only the longest observations matter.',num(4,'s','Combined mean')),
 q('A machine adds a constant 7 g to every measurement.','How is the mean affected?','It rises by 7 g.|It is multiplied by seven.|It stays fixed.','Each of n readings adds seven to the total before division by n.|A constant cancels in every average.|The smallest reading controls the mean.')]);
 put('median','Locate the middle and explain resistance to an extreme value.',
 'Sort the readings. For an odd count take the middle value. For an even count of quantitative readings, average the two central ones.',
 'In 1, 2, 5, 100 the center lies between 2 and 5, giving 3.5. Raising 100 to 900 leaves the two central positions unchanged.',
 'The median ignores how far values in the tails extend. Pair it with a spread measure and the distribution.',[
 q('Order these delays in seconds: 21, 1, 9, 4, 5.','Which position identifies the median?','Third after sorting|Third as recorded|Largest value','There must be two observations on each side in this list.|Arrival order defines the center.|The median maximizes the recorded delay.',num(5,'s','Median')),
 q('Readings of 2, 4, 8 and 100 mm become 2, 4, 8 and 500 mm.','What happens to the median?','It does not change.|It grows by 100 mm.|It becomes 500 mm.','The two central readings are still 4 and 8.|The mean and median are always identical.|The maximum always replaces the median.',num(6,'mm','New median')),
 q('A station reports many short waits and one long shutdown. A visitor wants a typical wait.','Which summary resists the shutdown?','Median|Maximum|Range','The middle position depends on order more than the size of the last wait.|The range ignores extremes.|The maximum represents half of all visits.')]);
 put('mode','Report tied or absent modes honestly.',
 'A mode is a most frequent value. More than one value can share a peak. For this atlas an entirely unique list has no repeated mode.',
 'In A, C, C, A, B both A and C occur twice. Report the tie instead of choosing whichever appeared first.',
 'A mode is sensitive to rounding. In continuous data, exact repeated measurements need not identify a stable underlying peak.',[
 q('Signal codes are amber, amber, blue, green, blue.','What is the modal report?','Amber and blue tie.|Amber alone.|Green alone.','Each leading code occurs twice.|First occurrence breaks a tie.|Rarest means modal.'),
 q('A temperature display rounds different readings to the nearest degree. Several now read 8.','What could explain this peak?','Rounding merged nearby values.|The instrument proves every reading was identical.|The mean must be exactly 8.','Measurement resolution can create ties.|A rounded label preserves every decimal.|The mode must equal the mean.'),
 q('All five measured durations are distinct. Use the stated atlas convention.','How should the report read?','No repeated mode|The middle reading is the mode.|The smallest value is always modal.','No duration repeats.|A median must be a mode.|The first sorted value wins.')]);
 put('capital02','Publish a dashboard that respects both the scale of a variable and the shape of its distribution.',
 'A defensible dashboard shows the denominator, a chart appropriate for the variable, a center in context and any excluded data.',
 'Separate bars suit names. A long right tail in durations often calls for the median and IQR alongside the raw distribution.',
 'Interpret only the recorded period. The following station data are synthetic.',[
 q('Ten labeled requests are grouped by telescope. Their wait times in minutes are 1, 2, 2, 3, 3, 3, 4, 4, 5, 40.','Which dashboard tells the most defensible story?','Separate scope bars and a median wait.|A cumulative line by scope name and the longest wait.|A mean of telescope codes.','Names are unordered and the far-right wait pulls the mean up.|All variables are continuous.|A single long wait describes every visitor.',num(3,'min','Median wait')),
 q('A new station records 12 outcomes, of which 2 lack a label. Six labeled outcomes are successful. Masses in grams are 2, 3, 4, 5, 6.','Which report can be published?','Show 60% success among labeled outcomes, note two gaps and report mean mass.|Show 60% of all outcomes as confirmed successes.|Drop gaps without naming them and rank colors numerically.','The labeled denominator is ten and the masses are symmetric.|Missing labels are confirmed successes.|Means require an extreme tail.',num(4,'g','Mean mass')),
 q('A team grouped 8 exposures in [0, 2) seconds and 8 in [2, 10] seconds. The chart must show counts by area.','Which chart should the atlas use?','A histogram scaled by count per second|Equal-height bars over the unequal widths|A cumulative chart of instrument names','The areas must be equal, despite different bin widths.|Wider bars always imply more requests.|The longer interval must contain more observations.',num(1,'events per second','Second-bin height'))]);
})(globalThis.StatLessons);
