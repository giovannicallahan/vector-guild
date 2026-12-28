'use strict';
(function(w){
 const textbook='https://assets.openstax.org/oscms-prodcms/media/documents/Introductory_Statistics_2e_-_WEB.pdf';
 const r='https://stat.ethz.ch/R-manual/R-devel/library/',psu='https://online.stat.psu.edu/';
 w.StatLessonSources=Object.assign(w.StatLessonSources||{},{
   gaise:'https://www.amstat.org/docs/default-source/amstat-documents/gaisecollege_full.pdf',
   open1:textbook+'#page=38',open2:textbook+'#page=88',open12:'https://openstax.org/books/introductory-statistics-2e/pages/12-introduction',
   psu1:psu+'stat200/Lesson01',psu2:psu+'stat200/Lesson02',
   'nist-spread':'https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm',
   'r-type7':r+'stats/html/quantile.html','psu-correlation':psu+'stat200/Lesson03',
   cars:r+'datasets/html/cars.html',anscombe:r+'datasets/html/anscombe.html',
   repeatedANOVA:r+'stats/html/aov.html',glm:r+'stats/html/glm.html',
   contrasts:'https://link.springer.com/article/10.3758/s13428-022-01902-8',
   design:psu+'stat509/Lesson07',displays:'https://www.nature.com/articles/s41467-020-19160-7'
 });
})(globalThis);
