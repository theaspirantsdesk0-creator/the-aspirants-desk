(function(){
  "use strict";
  const $ = id => document.getElementById(id);
  const SELECT = $("globalExamSelector");
  const QUOTE_KEY = "tad_daily_quote_v1";
  const QUOTES = [
    "A little progress, repeated with patience, becomes meaningful achievement.",
    "Do the next useful thing well; let the larger goal take care of itself.",
    "Understanding one idea deeply is better than skimming ten.",
    "Your preparation becomes stronger each time you return to a difficult topic.",
    "Consistency is built by keeping promises that are small enough to keep.",
    "A good study day is one in which you learn, practise and reflect.",
    "Clarity grows when you ask better questions and verify your answers.",
    "The page you study today becomes the confidence you carry tomorrow.",
    "Progress is not a race against others; it is a record of what you have understood.",
    "Read with curiosity, revise with honesty and practise with purpose.",
    "A focused hour can be more valuable than a distracted afternoon.",
    "Every mistake you review can become a lesson you no longer need to repeat.",
    "Build your knowledge carefully; strong foundations make difficult ideas easier.",
    "You do not need a perfect plan. You need a clear next step.",
    "Patience is part of learning: let ideas settle before moving on.",
    "A question understood fully is worth more than an answer memorised blindly.",
    "Make today's effort realistic, deliberate and complete.",
    "Small, steady study sessions create room for long-term growth.",
    "When a topic feels difficult, divide it into smaller questions.",
    "Revision turns familiar information into usable knowledge.",
    "Protect your attention; it is one of your most valuable study tools.",
    "Learn the principle, test the application and explain it in your own words.",
    "A calm mind and a clear notebook make a strong study partnership.",
    "Today is a chance to understand one thing better than yesterday.",
    "Let evidence guide your answers and curiosity guide your reading.",
    "Good preparation includes rest, reflection and a steady return to work.",
    "Choose depth over display: understand the reason behind each fact.",
    "One completed task is a practical step toward a larger ambition.",
    "Be patient with the process and precise with the work.",
    "The habit of learning is more valuable than a single perfect day.",
    "Study to understand the world, not only to remember an examination.",
    "Keep your goals in view and your next action within reach."
  ];

  const EXAM_FEATURES = {
    "UPSC CSE": [
      ["📘","Prelims GS & CSAT","Objective practice and mistake review","dailytest"],
      ["📜","Verified PYQ archive","Source-checked previous papers","pyq"],
      ["✍️","Mains answer writing","Structured answers and feedback","mains"],
      ["🎓","Optional subject","Paper I, Paper II and topic learning","notes"],
      ["📰","Daily PIB & current affairs","UPSC syllabus-linked press analysis","press"]
    ],
    "TNPSC Group 1": [
      ["🏛️","Tamil Nadu history","Regional history, culture and society","notes"],
      ["தமிழ்","General Tamil","Language learning and practice folders","notes"],
      ["🗺️","State economy & administration","Tamil Nadu-focused study topics","notes"],
      ["📝","Group I practice","Objective practice and revision","dailytest"]
    ],
    "TNPSC Group 2 / 2A": [
      ["தமிழ்","General Tamil","Language and comprehension practice","notes"],
      ["🏛️","Tamil Nadu administration","State institutions and welfare topics","notes"],
      ["📝","Group II practice","Syllabus-based question practice","dailytest"],
      ["📅","Exam notifications","Group II / 2A updates only","updates"]
    ],
    "TNPSC Group 4": [
      ["தமிழ்","General Tamil","Language and comprehension practice","notes"],
      ["🏛️","Tamil Nadu history","History, culture and state awareness","notes"],
      ["🔢","Aptitude","Arithmetic and mental ability","notes"],
      ["📝","Group IV practice","Objective practice and revision","dailytest"]
    ],
    "SSC CGL": [
      ["🔢","Quantitative aptitude","Arithmetic and data interpretation","notes"],
      ["🧩","Reasoning","General intelligence and logic","notes"],
      ["📖","English","Language and comprehension practice","notes"],
      ["📝","Tier-wise practice","Practice sets and revision","dailytest"]
    ],
    "SSC CHSL": [
      ["🔢","Quantitative aptitude","Arithmetic foundations and practice","notes"],
      ["🧩","Reasoning","General intelligence and logic","notes"],
      ["📖","English","Language and comprehension practice","notes"],
      ["📝","Tier-wise practice","Practice sets and revision","dailytest"]
    ],
    "SSC JE Civil": [
      ["🏗️","Civil & structural engineering","Materials, construction, mechanics and design","notes"],
      ["📐","Surveying & geotechnics","Geomatics, soil mechanics and foundations","notes"],
      ["🌊","Hydraulics & transport","Irrigation, roads and environmental basics","notes"],
      ["📅","SSC JE notifications","Paper I and Paper II updates","updates"]
    ],
    "Banking PO": [
      ["🔢","Quantitative aptitude & DI","Numerical ability and data interpretation","notes"],
      ["🧩","Reasoning ability","Puzzles and logical reasoning","notes"],
      ["🏦","Banking awareness","Institutions, products and regulation","notes"],
      ["📝","Sectional practice","Exam-oriented question practice","dailytest"]
    ],
    "Banking Clerk": [
      ["🔢","Quantitative aptitude","Numerical ability and speed practice","notes"],
      ["🧩","Reasoning ability","Puzzles and logical reasoning","notes"],
      ["🏦","Banking awareness","Banking and financial basics","notes"],
      ["📝","Sectional practice","Exam-oriented question practice","dailytest"]
    ],
    "GATE Civil": [
      ["📐","Mathematics & aptitude","Engineering mathematics and General Aptitude","notes"],
      ["🏗️","Structures & materials","Solid mechanics, structures and materials","notes"],
      ["🌍","Geotechnical & geomatics","Soil mechanics, foundations and surveying","notes"],
      ["💧","Water, environment & transport","Hydraulics, irrigation, roads and management","notes"]
    ],
    "ESE Civil": [
      ["🧭","General Studies & Engineering Aptitude","Common paper: reasoning, numerical and engineering aptitude","notes"],
      ["🏗️","Civil Prelims Paper II","Technical Civil syllabus and core concepts","notes"],
      ["✍️","Civil Mains Paper I","Advanced Civil engineering learning folders","notes"],
      ["📚","Civil Mains Paper II","Advanced applications and engineering analysis","notes"]
    ],
    "RRB NTPC": [
      ["🔢","Mathematics","Arithmetic, algebra, geometry and statistics","notes"],
      ["🧩","Reasoning","Analogy, series, coding and analytical reasoning","notes"],
      ["🌏","General Awareness & Science","History, polity, geography, economy and science","notes"],
      ["📅","RRB NTPC notifications","CEN-specific dates and stage updates","updates"]
    ],
    "RRB JE Civil": [
      ["🧮","CBT 1 foundations","Mathematics, reasoning, general awareness and science","notes"],
      ["🏗️","Civil & Allied Engineering I","Mechanics, construction, materials and surveying","notes"],
      ["🌊","Civil & Allied Engineering II","Structures, irrigation, transport and environment","notes"],
      ["📅","RRB JE notifications","CEN-specific stages and technical updates","updates"]
    ],
    "NDA": [
      ["🔢","Mathematics","Core mathematics foundations","notes"],
      ["📖","English","Grammar and comprehension practice","notes"],
      ["🌏","General knowledge","History, geography and current affairs","notes"],
      ["📝","Written examination practice","Mathematics and GAT practice","dailytest"]
    ],
    "CDS": [
      ["🔢","Elementary mathematics","Mathematical foundations","notes"],
      ["📖","English","Grammar and comprehension practice","notes"],
      ["🌏","General knowledge","History, geography and science","notes"],
      ["📝","Written examination practice","Paper-based practice and revision","dailytest"]
    ],
    "UGC NET Paper 1": [
      ["🎓","Teaching & research","Units 1–2: teaching and research aptitude","notes"],
      ["💬","Communication & comprehension","Units 3–4: reading and communication","notes"],
      ["🧠","Reasoning & mathematics","Units 5–6: mathematical and logical reasoning","notes"],
      ["💻","Data, ICT & higher education","Units 7–10: data, technology, environment and higher education","notes"]
    ]
  };

  function esc(value){
    return String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function exam(){return SELECT && SELECT.value || localStorage.getItem("tad_exam") || "UPSC CSE";}
  function family(value){
    if(/^TNPSC/i.test(value))return "TNPSC";
    if(/^SSC/i.test(value))return "SSC";
    if(/^Banking/i.test(value))return "Banking";
    if(value==="NDA"||value==="CDS")return "Defence";
    if(value==="GATE Civil"||value==="ESE Civil"||value==="RRB JE Civil"||value==="SSC JE Civil")return "Engineering";
    if(value==="UGC NET Paper 1")return "UGC NET";
    return value==="UPSC CSE"?"UPSC":"Other";
  }
  function dailyQuote(){
    const date = new Date();
    const dateKey = date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
    let state = {date:"",index:-1,history:[]};
    try{state=Object.assign(state,JSON.parse(localStorage.getItem(QUOTE_KEY)||"{}"));}catch(_){}
    let index = Number.isInteger(state.index) ? state.index : -1;
    if(state.date!==dateKey || index<0 || index>=QUOTES.length){
      const history = Array.isArray(state.history)?state.history.slice(-QUOTES.length+1):[];
      let seed = 0;
      for(let i=0;i<dateKey.length;i++)seed=(seed*31+dateKey.charCodeAt(i))>>>0;
      index = seed % QUOTES.length;
      let attempts=0;
      while(history.includes(index)&&attempts<QUOTES.length){index=(index+7)%QUOTES.length;attempts++;}
      const nextHistory = history.concat(index).slice(-QUOTES.length);
      state={date:dateKey,index,history:nextHistory};
      try{localStorage.setItem(QUOTE_KEY,JSON.stringify(state));}catch(_){}
    }
    const text=$("dailyMotivationQuote"), day=$("dailyMotivationDate");
    if(text)text.textContent="“"+QUOTES[index]+"”";
    if(day)day.textContent="TODAY'S THOUGHT · "+date.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});
  }

  function navFolders(){
    const sidebar=$("sidebar");if(!sidebar||sidebar.dataset.foldersReady==="1")return;
    const groups=[...sidebar.querySelectorAll(":scope > .nav-grp")];
    groups.forEach((heading,index)=>{
      const folder=document.createElement("details");
      folder.className="nav-folder";
      folder.open=index===0||/study deck|ai learning companion/i.test(heading.textContent);
      const summary=document.createElement("summary");
      summary.textContent=heading.textContent.trim();
      folder.append(summary);
      let node=heading.nextElementSibling;
      while(node&& !node.classList.contains("nav-grp") && !node.classList.contains("side-footer")){
        const next=node.nextElementSibling;
        folder.append(node);
        node=next;
      }
      heading.replaceWith(folder);
      sidebar.insertBefore(folder,node);
    });
    sidebar.dataset.foldersReady="1";
    sidebar.addEventListener("click",event=>{
      const link=event.target.closest(".nav-link");
      if(!link)return;
      const folder=link.closest(".nav-folder");
      if(folder)folder.open=true;
    });
  }

  function buildHomePanel(){
    const host=$("examFocusFolders");
    if(!host)return;
    const selected=exam();
    const features=EXAM_FEATURES[selected]||[
      ["📘","Subject notes","Explore the active examination syllabus","notes"],
      ["📝","Practice","Review questions and strengthen recall","dailytest"],
      ["📅","Exam updates","Read notices for the selected examination","updates"],
      ["📈","Progress tracker","Review your saved study progress","tracker"]
    ];
    host.innerHTML=features.map(item=>
      '<a class="exam-focus-card" href="#'+esc(item[3])+'" data-nav="'+esc(item[3])+'">'+
      '<span class="exam-focus-icon">'+item[0]+'</span><strong>'+esc(item[1])+'</strong><span>'+esc(item[2])+'</span></a>'
    ).join("");
    const meta=$("examWorkspaceTitle"),desc=$("examWorkspaceDescription");
    if(meta)meta.textContent=selected+" study folders";
    if(desc){
      const familyName=family(selected);
      desc.textContent=familyName==="UPSC"?"Your Civil Services preparation, organised into focused study folders.":familyName+" preparation, organised around the subjects and practice needs of "+selected+".";
    }
    const subjectHost=$("examSubjectFolders");
    if(subjectHost){
      const track=window.TAD&&window.TAD.OTHER_EXAM_CONTENT_META&&window.TAD.OTHER_EXAM_CONTENT_META.tracks&&window.TAD.OTHER_EXAM_CONTENT_META.tracks[selected];
      const api=window.TAD_GET_EXAM_SUBJECTS;
      const subjects=Array.isArray(api&&api())?api():Array.isArray(track)?track:[];
      subjectHost.innerHTML=subjects.slice(0,12).map(subject=>
        '<button type="button" class="exam-subject-card" data-subject-folder="'+esc(subject)+'"><span class="exam-subject-dot"></span><span>'+esc(subject)+'</span></button>'
      ).join("") || '<p class="muted">Subject folders will appear when the selected syllabus is loaded.</p>';
    }
  }

  function updateNavScope(){
    const selected=exam(),isUpsc=selected==="UPSC CSE";
    const familyName=family(selected);
    const hasPractice=["UPSC","TNPSC","SSC","Banking","Defence"].includes(familyName);
    const onlyUpsc=new Set(["upsc-2027","concept-map","mains","press","mockexams","flashcards"]);
    document.querySelectorAll("#sidebar .nav-link[data-nav]").forEach(link=>{
      const route=link.dataset.nav;
      link.hidden=(onlyUpsc.has(route)&&!isUpsc) ||
        (!hasPractice&&["dailytest","pyq"].includes(route));
    });
    document.querySelectorAll("#sidebar .nav-folder").forEach(folder=>{
      const links=[...folder.querySelectorAll(".nav-link")];
      folder.hidden=links.length>0&&links.every(link=>link.hidden);
    });
    const aiNav=$("#sidebar .nav-link[data-nav='anbuu']");
    const aiFolder=aiNav&&aiNav.closest(".nav-folder");
    if(aiFolder && aiNav.classList.contains("active"))aiFolder.open=true;
    const roadmap=$("upsc-2027");if(roadmap)roadmap.hidden=!isUpsc;
    const mains=$("mains");if(mains)mains.hidden=!isUpsc;
    const concept=$("concept-map");if(concept)concept.hidden=!isUpsc;
    const pressView=$("press");if(pressView)pressView.hidden=!isUpsc;
    const mockView=$("mockexams");if(mockView)mockView.hidden=!isUpsc;
    const flashcardView=$("flashcards");if(flashcardView)flashcardView.hidden=!isUpsc;
    const practiceView=$("dailytest");if(practiceView)practiceView.hidden=!hasPractice;
    const pyqView=$("pyq");if(pyqView)pyqView.hidden=!hasPractice;
    const syllabusTracker=$("tadSyllabusTracker");if(syllabusTracker)syllabusTracker.hidden=!isUpsc;
    const notes=$("notes");
    if(notes){
      const optional=$("optionalSyllabusWorkspace"),change=$("openOptionalSetup");
      if(optional){optional.hidden=!isUpsc;}
      if(change){change.hidden=!isUpsc;}
      const firstRule=notes.querySelector(":scope > .card > hr");
      if(firstRule)firstRule.hidden=!isUpsc;
    }
    const pyq=$("pyq");
    if(pyq){
      pyq.classList.toggle("non-upsc-mode",!isUpsc);
      const heading=pyq.querySelector(":scope > .card > h2");
      const intro=heading&&heading.nextElementSibling;
      if(heading)heading.textContent=isUpsc?"Question Practice Bank & Verified PYQ Archive":selected+" · Question Practice";
      if(intro)intro.textContent=isUpsc?"Practice questions and official PYQs are kept separate. Official previous-year questions appear only after source verification.":"This practice folder is filtered to "+selected+". UPSC-only paper archives and answer keys are hidden in this workspace.";
    }
    const mainsBank=$("mainsBankHost");if(mainsBank)mainsBank.hidden=!isUpsc;
    document.querySelectorAll('[data-nav="mains"],[data-target="mains"]').forEach(link=>{if(!link.closest("#sidebar"))link.hidden=!isUpsc;});
    document.querySelectorAll('[data-target="mains"]').forEach(button=>{const card=button.closest(".card");if(card)card.hidden=!isUpsc;});
    document.querySelectorAll('[data-nav="pyq"]').forEach(link=>{if(!link.closest("#sidebar")&&link.closest(".learner-command-links"))link.hidden=false;});
    const press=$("press");
    if(press){
      const title=press.querySelector("h2");
      const intro=title&&title.nextElementSibling;
      if(title)title.textContent=isUpsc?"Daily Press & PIB Analysis":"Daily Current Affairs & Official Releases · "+selected;
      if(intro)intro.textContent=isUpsc?"Three-tier UPSC breakdown: What Happened → Context → Prelims/Mains Angle.":"General current affairs and official releases for "+selected+". Use the selected exam's syllabus folders to connect news with your preparation.";
    }
    const activeView=document.querySelector(".view-sec.active");
    if(activeView&&activeView.hidden){const homeNav=document.querySelector('#sidebar .nav-link[data-nav="home"]');if(homeNav)homeNav.click();}
    const mission=$("tadMissionTitle");if(mission)mission.textContent="Today's "+selected+" Mission";
    const tracker=$("tadSyllabusTrackerTitle");if(tracker)tracker.textContent=selected+" Syllabus Tracker";
    const optionalCatalogue=document.querySelector(".tad-optional-catalogue");if(optionalCatalogue)optionalCatalogue.hidden=!isUpsc;
    const notesHeading=notes&&notes.querySelector(":scope > .card > h2:nth-of-type(2)");
    if(notesHeading)notesHeading.textContent=selected+" · Subject Notes & Learning Folders";
  }

  function updateRecords(){
    const selected=exam();
    const all=Array.isArray(window.TAD_EXAM_UPDATES)?window.TAD_EXAM_UPDATES:[];
    const records=all.filter(item=>String(item.category||"").trim().toLowerCase()===selected.trim().toLowerCase());
    const label=$("examUpdatesLabel"),subtitle=$("examUpdatesSubtitle"),home=$("homeExamUpdates"),full=$("examUpdatesFullList"),table=$("publicExamTable");
    if(label)label.textContent=selected+" updates";
    if(subtitle)subtitle.textContent="Only notifications and detailed updates filed under "+selected+" are shown here.";
    const empty='<div class="exam-update-empty">No updates have been published for '+esc(selected)+' yet. Updates added for another examination will not appear in this folder.</div>';
    const list=records.slice().sort((a,b)=>String(b.key_date||"0000-00-00").localeCompare(String(a.key_date||"0000-00-00")));
    function card(item,large){
      const date=item.key_date?new Date(String(item.key_date).slice(0,10)+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"Date TBA";
      const note=String(item.note||"Details will be added by the site owner.");
      const link=String(item.link||"");
      return '<article class="exam-update-item"><div class="exam-update-date">'+esc(date)+'</div><div><strong>'+esc(item.title||"Exam update")+'</strong><p>'+esc(note)+'</p>'+(link&&/^https:\/\//i.test(link)?'<a class="exam-update-link" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Read official update ↗</a>':"")+'</div></article>';
    }
    const body=list.length?'<div class="exam-update-list">'+list.map(item=>card(item,true)).join("")+'</div>':empty;
    if(home)home.innerHTML=body;
    if(full)full.innerHTML=body;
    if(table)table.innerHTML=list.map(item=>{
      const date=item.key_date?new Date(String(item.key_date).slice(0,10)+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"TBA";
      const link=String(item.link||"");
      return '<tr><td><span class="pill ok">'+esc(selected)+'</span></td><td><b>'+esc(item.title||"Exam update")+'</b></td><td>'+esc(date)+'</td><td>'+esc(item.note||"Details will be added by the site owner.")+(link&&/^https:\/\//i.test(link)?' <a href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Official link ↗</a>':"")+'</td></tr>';
    }).join("");
    if(!list.length&&table)table.innerHTML='<tr><td colspan="4">'+empty+'</td></tr>';
    const summary=$("homeExamUpdateCount");if(summary)summary.textContent=String(list.length);
  }

  function applyExam(){
    const selected=exam();
    document.body.dataset.exam=selected;
    const sideBadge=$("sideExamBadge");if(sideBadge)sideBadge.textContent=selected+" Edition";
    const chapterCount=$("chapterNoteCount");if(chapterCount){chapterCount.hidden=true;const chapterLink=chapterCount.closest(".nav-link");if(chapterLink){for(const node of chapterLink.childNodes){if(node.nodeType===Node.TEXT_NODE&&node.textContent.includes("Chapter Notes")){node.textContent="📚 Chapter Notes ";break;}}}}
    const updateCategory=$("admUpdCat");
    if(updateCategory&&[...updateCategory.options].some(option=>option.value===selected))updateCategory.value=selected;
    const tag=$("heroExamTag");if(tag)tag.textContent=(window.TAD&&window.TAD.OTHER_EXAM_CONTENT_META&&window.TAD.OTHER_EXAM_CONTENT_META.tracks&&selected==="UPSC CSE")?"UPSC CIVIL SERVICES PREPARATION":selected+" PREPARATION";
    const heading=$("examHomeHeadline"),intro=$("examHomeIntro");
    if(heading)heading.textContent="A clear workspace for "+selected;
    if(intro)intro.textContent=selected==="UPSC CSE"?"Your syllabus, verified paper archive, practice, answer writing and revision tools in one calm workspace.":"Your "+selected+" subjects, practice folders, progress tools and exam-specific notifications in one place.";
    const title=$("examWorkspaceTitle");if(title)title.textContent=selected+" study folders";
    buildHomePanel();
    updateNavScope();
    updateRecords();
    dailyQuote();
    const count=$("examSubjectFolderCount"),subjects=window.TAD_GET_EXAM_SUBJECTS?window.TAD_GET_EXAM_SUBJECTS():[];
    if(count)count.textContent=String(subjects.length);
    const dtExam=$("dtExam");
    if(dtExam){
      const bucket=family(selected);
      const wanted=bucket==="TNPSC"?"TNPSC":bucket==="SSC"?"SSC":bucket==="Banking"?"Banking":bucket==="Defence"?"Defence":bucket==="UPSC"?"UPSC":"Other";
      if([...dtExam.options].some(option=>option.value===wanted)){dtExam.value=wanted;dtExam.dispatchEvent(new Event("change",{bubbles:true}));}
      dtExam.disabled=true;
      dtExam.setAttribute("aria-label","Practice bank locked to the active exam family");
    }
  }

  window.TAD_RENDER_EXAM_UPDATES=updateRecords;
  window.addEventListener("tad:examChanged",applyExam);
  window.addEventListener("tad:examUpdatesLoaded",updateRecords);
  window.addEventListener("tad:notesStudioPackChange",buildHomePanel);
  if(SELECT)SELECT.addEventListener("change",()=>window.setTimeout(applyExam,0));
  document.addEventListener("click",event=>{
    const button=event.target.closest("[data-subject-folder]");
    if(!button)return;
    const subject=button.dataset.subjectFolder;
    const nav=document.querySelector('#sidebar .nav-link[data-nav="notes"]');
    if(nav)nav.click();
    window.setTimeout(()=>{
      const target=document.querySelector('#ngrid button[data-s="'+CSS.escape(subject)+'"]');
      if(target)target.click();
    },300);
  });

  navFolders();
  applyExam();
})();