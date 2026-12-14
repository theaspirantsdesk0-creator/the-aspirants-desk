(function(){
  "use strict";
  const desk=window.TAD;
  if(!desk||!desk.NOTES)return;
  desk.REFS=desk.REFS||{};
  desk.EXAM_CURRICULA=desk.EXAM_CURRICULA||{};
  window.TAD_REGISTER_EXAM_CURRICULUM=function(pack){
    if(!pack||!pack.exam||!pack.sourceUrl||!pack.subjects)return;
    const subjectNames=Object.keys(pack.subjects);
    subjectNames.forEach(subject=>{
      const incoming=pack.subjects[subject];
      if(!Array.isArray(incoming))return;
      if(!Array.isArray(desk.NOTES[subject]))desk.NOTES[subject]=[];
      const existing=new Set(desk.NOTES[subject].map(row=>Array.isArray(row)?String(row[0]):""));
      incoming.forEach(row=>{
        if(Array.isArray(row)&&row.length===2&&typeof row[0]==="string"&&typeof row[1]==="string"&&!existing.has(row[0])){
          desk.NOTES[subject].push(row);
          existing.add(row[0]);
        }
      });
      desk.REFS[subject]=(pack.sourceLabel||"Official syllabus")+" — "+pack.sourceUrl;
    });
    desk.EXAM_CURRICULA[pack.exam]={sourceLabel:pack.sourceLabel||"Official syllabus",sourceUrl:pack.sourceUrl,updated:pack.updated||"2026-12-14",subjects:subjectNames};
    if(desk.OTHER_EXAM_CONTENT_META){
      desk.OTHER_EXAM_CONTENT_META.tracks=desk.OTHER_EXAM_CONTENT_META.tracks||{};
      desk.OTHER_EXAM_CONTENT_META.subjects=Object.fromEntries(Object.entries(desk.NOTES).map(([name,lessons])=>[name,Array.isArray(lessons)?lessons.length:0]));
      desk.OTHER_EXAM_CONTENT_META.tracks[pack.exam]=subjectNames;
    }
  };
})();