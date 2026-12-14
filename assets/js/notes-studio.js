(function(){
"use strict";
const root=document.getElementById("notesStudio");if(!root)return;
const $=s=>root.querySelector(s),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let pack=null,filter="All",query="",expanded=null,vaultFolder="all",brainstormIndex=0,revisionSession=null;
function progressState(){const v=state().notesStudioProgress;return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}
let progress=progressState();

let practiceBank=[],practiceAnswers={},practiceChecked={};
const PRACTICE_FILES={
 "UPSC CSE":["polity.json","history.json","ancient-history.json","medieval-history.json","modern-history.json","world-history.json","geography.json","economy.json","environment.json","ethics.json","indian-society.json","internal-security.json","international-relations.json","art-and-culture.json","science.json","csat.json"],
 "TNPSC Group I":["tnpsc.json"],"TNPSC Group II":["tnpsc.json"],"TNPSC Group IV":["tnpsc.json"],
 "SSC CGL":["ssc.json"],"SSC CHSL":["ssc.json"],"SSC JE Civil":["ssc.json"],
 "Banking PO":["banking-awareness.json"],"Banking Clerk":["banking-awareness.json"],
 "NDA":["defence.json"],"CDS":["defence.json"]
};
const PRACTICE_SUBJECT_FILES=[
 [/tamil nadu|general tamil/i,["tnpsc.json"]],
 [/quantitative aptitude|mathematics|maths/i,["ssc.json","csat.json","banking-awareness.json"]],
 [/general intelligence|reasoning ability/i,["ssc.json","banking-awareness.json","csat.json"]],
 [/english language/i,["ssc.json","defence.json"]],
 [/banking awareness|financial.*awareness|computer aptitude/i,["banking-awareness.json"]],
 [/polity|governance|constitution/i,["polity.json"]],
 [/ancient/i,["ancient-history.json","history.json"]],
 [/medieval/i,["medieval-history.json","history.json"]],
 [/modern/i,["modern-history.json","history.json"]],
 [/world history/i,["world-history.json","history.json"]],
 [/history|culture|art/i,["history.json","ancient-history.json","medieval-history.json","modern-history.json","art-and-culture.json"]],
 [/geograph/i,["geography.json"]],
 [/econom|finance/i,["economy.json"]],
 [/environment|ecology/i,["environment.json"]],
 [/ethic|integrity/i,["ethics.json"]],
 [/society/i,["indian-society.json"]],
 [/security/i,["internal-security.json"]],
 [/international|foreign/i,["international-relations.json"]],
 [/science|technology/i,["science.json"]],
 [/csat|aptitude|reasoning/i,["csat.json"]],
 [/bank/i,["banking-awareness.json"]],
 [/defence|security/i,["defence.json"]],
 [/general awareness|general studies/i,["ssc.json","tnpsc.json"]]
];
async function loadPracticeBank(exam){
 const files=PRACTICE_FILES[exam]||[];
 if(!files.length){practiceBank=[];return}
 const loaded=await Promise.all(files.map(async file=>{
  try{const response=await fetch("data/questions/"+file,{cache:"no-store"});if(!response.ok)return[];const rows=await response.json();return Array.isArray(rows)?rows.filter(q=>q&&q.status==="published"&&q.q&&q.a&&Array.isArray(q.w)&&q.w.length===3&&(!q.exam||/upsc/i.test(exam)?(!q.exam||/upsc/i.test(q.exam)):(!q.exam||String(q.exam).toLowerCase().includes(exam.split(" ")[0].toLowerCase())))).map(q=>({...q,_bank:file.replace(/\.json$/,"")})):[]}catch(_){return[]}
 }));
 practiceBank=loaded.flat();
}
function chapterPractice(n){
 const selected=PRACTICE_SUBJECT_FILES.find(([rx])=>rx.test(n.subject+" "+n.title));
 const files=selected?.[1]||[];
 const allowed=practiceBank.filter(q=>files.includes(q._bank+".json"));
 const titleWords=String(n.title||"").toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>4);
 const ranked=allowed.map(q=>({...q,_rank:titleWords.filter(w=>(q.q+" "+(q.topic||"")+" "+(q.subject||"")).toLowerCase().includes(w)).length})).sort((a,b)=>b._rank-a._rank);
 return ranked.slice(0,3);
}
function practiceOptions(q){const options=[{text:q.a,correct:true},...(q.w||[]).map(text=>({text,correct:false}))];let seed=0;for(const ch of String(q.id||q.q||""))seed=(seed*31+ch.charCodeAt(0))>>>0;return options.map((option,index)=>({...option,rank:(seed+index*17)%97})).sort((a,b)=>a.rank-b.rank)}
function renderChapterPractice(n){
 const questions=chapterPractice(n);
 if(!questions.length)return '<section class="ns-chapter-practice"><div class="ns-practice-head"><div><span class="ns-tag">PRACTICE · VERIFIED BANK</span><h4>Topic practice</h4></div></div><p class="muted">No published practice MCQs are currently mapped to this subject. Use the active-recall questions above; draft questions are intentionally hidden.</p></section>';
 return '<section class="ns-chapter-practice"><div class="ns-practice-head"><div><span class="ns-tag">PRACTICE · NOT OFFICIAL PYQs</span><h4>Topic practice</h4><p class="muted">Published practice-bank questions matched to this subject. Draft and review-stage records are excluded.</p></div><span class="ns-tag">'+questions.length+' questions</span></div>'+questions.map((q,i)=>{const id=q.id||n.id+"-"+i,selected=practiceAnswers[id],checked=!!practiceChecked[id],options=practiceOptions(q),correctIndex=options.findIndex(option=>option.correct);return '<article class="ns-practice-question" data-practice-question="'+esc(id)+'"><b class="ns-practice-number">Question '+(i+1)+'</b><p>'+esc(q.q)+'</p><div class="ns-practice-options">'+options.map((option,index)=>'<button type="button" class="ns-practice-option'+(selected===index?' is-selected':'')+'" data-practice-choice="'+index+'" data-question-id="'+esc(id)+'" data-chapter-id="'+esc(n.id)+'" '+(checked?'disabled':'')+'><span>'+String.fromCharCode(65+index)+'.</span> '+esc(option.text)+'</button>').join("")+'</div>' +(checked?'<div class="ns-practice-feedback '+(selected===correctIndex?'is-correct':'is-incorrect')+'"><b>'+(selected===correctIndex?'Correct':'Not quite')+'</b><p><b>Answer:</b> '+esc(q.a)+'</p><p>'+esc(q.e||"Review the relevant lesson and source material.")+'</p></div>':'')+'</article>'}).join("")+'<button type="button" class="btn primary" data-practice-check="'+esc(n.id)+'">Check my answers</button></section>';
}

function saveProgress(){window.dispatchEvent(new CustomEvent("tad:notesStudioProgressChange",{detail:progress}))}
function progressSummary(){if(!pack)return;const ids=pack.chapters.map(c=>c.id),done=ids.filter(id=>progress[id]?.status==="complete").length,revise=ids.filter(id=>progress[id]?.status==="revision").length,started=ids.filter(id=>progress[id]?.status==="started").length,pct=ids.length?Math.round(done/ids.length*100):0,now=Date.now(),due=ids.filter(id=>progress[id]?.nextReviewAt&&new Date(progress[id].nextReviewAt).getTime()<=now),attempts=ids.reduce((n,id)=>n+Object.values(progress[id]?.recall||{}).reduce((m,v)=>m+Number(v.attempts||0),0),0),confident=ids.reduce((n,id)=>n+Object.values(progress[id]?.recall||{}).reduce((m,v)=>m+Number(v.confident||0),0),0);$("#nsProgressPercent").textContent=pct+"%";$("#nsProgressBar").style.width=pct+"%";$("#nsProgressCounts").textContent=done+" complete · "+started+" in progress · "+revise+" flagged for revision · "+(ids.length-done-started-revise)+" not started · Active recall: "+confident+"/"+attempts+" confident · "+due.length+" topic revisions due"}
function setProgress(id,status){const old=progress[id]||{};progress={...progress,[id]:{...old,status,updatedAt:new Date().toISOString(),completedAt:status==="complete"?(old.completedAt||new Date().toISOString()):null}};saveProgress();render();progressSummary();renderSubjectLibrary()}
function recordRecall(id,index,confident){const old=progress[id]||{},recall={...(old.recall||{})},key=String(index),item=recall[key]||{attempts:0,confident:0,review:0};item.attempts++;if(confident)item.confident++;else item.review++;item.lastAttemptAt=new Date().toISOString();recall[key]=item;const intervals=[1,3,7,14,30],days=confident?intervals[Math.min(Number(old.recallIntervalIndex||0),4)]:1;const nextReviewAt=new Date(Date.now()+days*86400000).toISOString();progress={...progress,[id]:{...old,recall,recallIntervalIndex:confident?Math.min(Number(old.recallIntervalIndex||0)+1,4):0,nextReviewAt,status:confident?(old.status==="complete"?"complete":"started"):"revision",updatedAt:new Date().toISOString()}};saveProgress();render();progressSummary();renderSubjectLibrary();$("#nsStatus").textContent=confident?"Recall marked confident. Topic review due in "+days+" day"+(days===1?"":"s")+".":"Marked for another look. A revision is due tomorrow."}
function state(){try{return JSON.parse(localStorage.getItem("tad_state_v5")||"{}")}catch(_){return {}}}
let notes=Array.isArray(state().notesStudio)?state().notesStudio.slice():[];
function changed(){window.TAD_NOTES_STUDIO=notes;window.dispatchEvent(new CustomEvent("tad:notesStudioChange",{detail:notes}));renderVault()}
window.addEventListener("tad:userStateSyncStatus",event=>{const detail=event?.detail;if(detail?.key!=="notesStudio")return;const status=$("#nsStatus");if(status)status.textContent=detail.synced?"Saved and synced to your account. Your notes are available on your other signed-in devices.":"Saved on this device. Sign in and connect to the internet to sync notes across devices.";});
window.addEventListener("tad:learningHubLoaded",()=>{const restored=state().notesStudio;notes=Array.isArray(restored)?restored.slice():[];progress=progressState();window.TAD_NOTES_STUDIO=notes;renderVault();render();progressSummary()});
function editNote(n){$("#nsTitle").value=n?.title||"";$("#nsSubject").value=n?.subject||"Indian Polity";$("#nsFolder").value=n?.folder||(n?.optionalSubject?"optional":"general");$("#nsType").value=n?.type||"Revision summary";$("#nsTags").value=n?.tags||"";$("#nsBody").value=n?.body||"";$("#nsEditor").scrollIntoView({behavior:"smooth",block:"center"});$("#nsTitle").focus()}
function renderVault(){const now=Date.now(),q=$("#nsVaultSearch").value.toLowerCase().trim(),items=notes.filter(n=>(vaultFolder==="all"||(vaultFolder==="optional"?(n.folder==="optional"||n.optionalSubject):((n.folder||"general")==="general"&&!n.optionalSubject)))&&(!q||(n.title+" "+n.subject+" "+n.tags+" "+n.body).toLowerCase().includes(q))),optionalNotes=notes.filter(n=>n.folder==="optional"||n.optionalSubject),optionalGroups=[...new Set(optionalNotes.map(n=>n.optionalSubject||n.subject||"Unsorted optional"))].sort(),due=notes.filter(n=>new Date(n.nextReviewAt||n.createdAt||n.updatedAt||now).getTime()<=now).sort((a,b)=>new Date(a.nextReviewAt||a.createdAt||a.updatedAt||0)-new Date(b.nextReviewAt||b.createdAt||b.updatedAt||0));$("#nsVaultCount").textContent=notes.length+" saved notes";$("#nsOptionalFolders").innerHTML=optionalGroups.length?optionalGroups.map(subject=>'<button type="button" class="ns-optional-folder" data-optional-folder="'+esc(subject)+'"><b>📁 '+esc(subject)+'</b><small>'+optionalNotes.filter(n=>(n.optionalSubject||n.subject||"Unsorted optional")===subject).length+' notes</small></button>').join(""):'<p class="muted">Your optional-subject folders will appear here when you save notes to the Optional subjects folder.</p>';$("#nsFolderTabs").querySelectorAll("[data-vault-folder]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.vaultFolder===vaultFolder)));$("#nsDueCount").textContent=due.length+" due";$("#nsRevisionQueue").innerHTML=due.length?due.slice(0,8).map(n=>'<article class="ns-due-item"><div><b>'+esc(n.title)+'</b><small>'+esc(n.subject)+' · '+esc(n.type)+'</small></div><button class="btn primary" data-review="'+esc(n.id)+'">Reviewed</button></article>').join(""):'<p class="muted">You are caught up. Your next revisions will appear here when due.</p>';$("#nsVaultList").innerHTML=items.length?items.slice().sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))).map(n=>'<article class="ns-vault-item"><div><span class="ns-tag">'+esc(n.subject)+'</span><span class="ns-tag">'+esc(n.type)+'</span><h4>'+esc(n.title)+'</h4><p>'+esc(n.body.slice(0,180))+'</p><details class="ns-note-full"><summary>Read full saved note</summary><div class="ns-note-content" style="white-space:pre-wrap;overflow-wrap:anywhere;padding:.75rem;margin-top:.5rem;border-radius:9px;background:var(--surface);color:var(--ink)">'+esc(n.body)+'</div></details><small>'+esc(n.tags||"No tags")+'</small></div><div class="btn-row"><button class="btn" data-edit="'+esc(n.id)+'">Edit</button><button class="btn" data-delete="'+esc(n.id)+'">Delete</button></div></article>').join(""):'<p class="muted">No saved notes yet.</p>'}

const SUBJECT_GLOSSARY_TERMS=[
 {scope:/polity|constitution/i,term:"Constitution",tamilTerm:"அரசியலமைப்பு",en:"The foundational legal framework that establishes public institutions, distributes powers and limits government authority.",ta:"அரசின் அமைப்புகள், அதிகாரப் பகிர்வு மற்றும் அதிகார வரம்புகளை நிர்ணயிக்கும் அடிப்படைச் சட்டக் கட்டமைப்பு."},
 {scope:/polity|constitution/i,term:"Fundamental Rights",tamilTerm:"அடிப்படை உரிமைகள்",en:"Constitutional protections that safeguard individual liberty, equality and dignity.",ta:"தனிநபர் சுதந்திரம், சமத்துவம் மற்றும் கண்ணியத்தைப் பாதுகாக்கும் அரசியலமைப்பு உரிமைகள்."},
 {scope:/polity|constitution|governance/i,term:"Rule of Law",tamilTerm:"சட்டத்தின் ஆட்சி",en:"The principle that every person and public authority is subject to law and must act within legal limits.",ta:"ஒவ்வொருவரும் அரசுத் துறைகளும் சட்டத்திற்கு உட்பட்டு, சட்ட வரம்புக்குள் செயல்பட வேண்டும் என்ற கோட்பாடு."},
 {scope:/polity|governance|administration/i,term:"Federalism",tamilTerm:"கூட்டாட்சி",en:"A system in which constitutional powers are divided between a national government and regional governments.",ta:"மத்திய மற்றும் மாநில அரசுகளுக்கிடையே அரசியலமைப்பின் அடிப்படையில் அதிகாரங்கள் பகிரப்படும் ஆட்சி முறை."},
 {scope:/polity|governance|administration/i,term:"Accountability",tamilTerm:"பொறுப்புக்கூறல்",en:"The duty of a public institution or official to explain decisions and accept scrutiny for their actions.",ta:"அரசு அமைப்புகளும் அதிகாரிகளும் தங்கள் முடிவுகளுக்கான காரணங்களை விளக்கி கண்காணிப்பை ஏற்கும் பொறுப்பு."},
 {scope:/governance|administration/i,term:"Public Administration",tamilTerm:"பொது நிர்வாகம்",en:"The organisation and implementation of public policies and government services.",ta:"அரசுக் கொள்கைகள் மற்றும் பொதுச் சேவைகளை ஒழுங்குபடுத்தி செயல்படுத்தும் நிர்வாகப் பணி."},
 {scope:/econom|bank|financial/i,term:"Inflation",tamilTerm:"பணவீக்கம்",en:"A sustained rise in the general price level, which reduces the purchasing power of money.",ta:"பொருட்கள் மற்றும் சேவைகளின் பொதுவான விலை நிலை தொடர்ந்து உயர்வதால் பணத்தின் வாங்கும் திறன் குறைவது."},
 {scope:/econom|bank|financial/i,term:"Fiscal Deficit",tamilTerm:"நிதிப் பற்றாக்குறை",en:"The excess of total government expenditure over total receipts, excluding borrowings, during a financial year.",ta:"கடன் பெறுதலைத் தவிர்த்த மொத்த வருவாயை விட அரசின் மொத்தச் செலவு அதிகமாக இருக்கும் தொகை."},
 {scope:/econom|bank|financial/i,term:"Monetary Policy",tamilTerm:"பணவியல் கொள்கை",en:"Central-bank actions that influence money, credit and interest-rate conditions in the economy.",ta:"பணம், கடன் மற்றும் வட்டி விகித நிலைகளைப் பாதிக்க மத்திய வங்கி மேற்கொள்ளும் நடவடிக்கைகள்."},
 {scope:/econom|bank|financial/i,term:"Repo Rate",tamilTerm:"ரெப்போ வட்டி விகிதம்",en:"The rate at which the Reserve Bank of India lends short-term funds to eligible banks against securities.",ta:"பத்திரங்களை அடமானமாகக் கொண்டு தகுதியான வங்கிகளுக்கு இந்திய ரிசர்வ் வங்கி குறுகியகால நிதி வழங்கும் வட்டி விகிதம்."},
 {scope:/econom|bank|financial/i,term:"Financial Inclusion",tamilTerm:"நிதிச் சேர்க்கை",en:"Ensuring that individuals and businesses can access and use suitable, affordable financial services.",ta:"தனிநபர்களும் நிறுவனங்களும் பொருத்தமான, மலிவான நிதிச் சேவைகளைப் பெறவும் பயன்படுத்தவும் வாய்ப்பு ஏற்படுத்துதல்."},
 {scope:/econom|bank|financial/i,term:"Liquidity",tamilTerm:"பணப்புழக்கம்",en:"The availability of cash or assets that can be converted into cash readily without large loss in value.",ta:"பெரிய மதிப்பிழப்பின்றி உடனடியாகப் பணமாகப் பயன்படுத்தக்கூடிய நிதி அல்லது சொத்துகளின் கிடைப்புத்தன்மை."},
 {scope:/environment|geograph|science/i,term:"Ecosystem",tamilTerm:"சூழலமைப்பு",en:"A community of living organisms interacting with one another and with their physical environment.",ta:"உயிரினங்களும் அவற்றைச் சுற்றியுள்ள உயிரற்ற சூழலும் ஒன்றுடன் ஒன்று தொடர்புகொண்டு இயங்கும் அமைப்பு."},
 {scope:/environment|geograph|science/i,term:"Biodiversity",tamilTerm:"உயிரியல் பல்வகைமை",en:"The variety of living organisms, including diversity within species, between species and across ecosystems.",ta:"ஒரே இனத்திற்குள், பல்வேறு இனங்களுக்கிடையே மற்றும் சூழலமைப்புகளுக்கிடையே காணப்படும் உயிரினப் பல்வகைமை."},
 {scope:/environment|geograph|science|civil/i,term:"Sustainable Development",tamilTerm:"நிலைத்த வளர்ச்சி",en:"Development that meets present needs while protecting the ability of future generations to meet their own needs.",ta:"எதிர்காலத் தலைமுறைகளின் தேவைகளைப் பூர்த்தி செய்யும் வாய்ப்பைக் காக்கும் வகையில் தற்போதைய தேவைகளை நிறைவேற்றும் வளர்ச்சி."},
 {scope:/environment|geograph|science/i,term:"Climate Change",tamilTerm:"காலநிலை மாற்றம்",en:"Long-term changes in climate patterns, with recent warming primarily driven by human greenhouse-gas emissions.",ta:"காலநிலை முறைகளில் நீண்டகாலமாக ஏற்படும் மாற்றம்; அண்மைய உலக வெப்பமயமாதலுக்கு மனிதச் செயல்பாடுகளால் வெளிவரும் பசுமைக்குடில் வாயுக்கள் முக்கியக் காரணம்."},
 {scope:/geograph|tamil nadu|civil/i,term:"Watershed",tamilTerm:"நீர்ப்பிடிப்புப் பகுதி",en:"An area of land from which rainfall and runoff drain to a common outlet such as a stream, lake or reservoir.",ta:"மழைநீர் மற்றும் மேற்பரப்பு ஓட்டம் ஒரே ஆறு, ஏரி அல்லது நீர்த்தேக்கத்தைச் சென்றடையும் நிலப்பரப்பு."},
 {scope:/geograph|tamil nadu|civil/i,term:"Irrigation",tamilTerm:"நீர்ப்பாசனம்",en:"The artificial supply of water to land or crops to support plant growth when rainfall is insufficient.",ta:"மழை போதாமையின்போது பயிர்களின் வளர்ச்சிக்காக நிலத்திற்கோ பயிர்களுக்கோ செயற்கையாக நீர் வழங்குதல்."},
 {scope:/history|culture|tamil|literature/i,term:"Archaeology",tamilTerm:"தொல்லியல்",en:"The study of past human life through material remains such as tools, buildings, pottery and burial sites.",ta:"கருவிகள், கட்டிடங்கள், மட்பாண்டங்கள் மற்றும் புதைகுழிகள் போன்ற பொருள் சான்றுகள் மூலம் கடந்தகால மனித வாழ்வைப் படிக்கும் துறை."},
 {scope:/history|culture|tamil|literature/i,term:"Inscription",tamilTerm:"கல்வெட்டு",en:"A text engraved or inscribed on a durable surface, used as historical evidence when interpreted in context.",ta:"கல் அல்லது நீடித்த பொருளில் பொறிக்கப்பட்ட எழுத்துச் சான்று; வரலாற்றை அறிய சூழலுடன் ஆய்வு செய்யப்படுகிறது."},
 {scope:/history|culture|tamil|literature/i,term:"Sangam Literature",tamilTerm:"சங்க இலக்கியம்",en:"A body of classical Tamil poetry that provides literary evidence about early Tamil society, values and political life.",ta:"பழந்தமிழர் சமூக வாழ்வு, பண்புகள் மற்றும் அரசியல் நிலைகளை இலக்கியச் சான்றுகளாக எடுத்துரைக்கும் செம்மையான தமிழ்ப் பாடல் தொகுப்பு."},
 {scope:/history|culture|tamil|literature/i,term:"Thinai",tamilTerm:"திணை",en:"A classical Tamil framework linking landscape, livelihood and poetic themes; five major landscapes are commonly identified.",ta:"நிலப்பரப்பு, வாழ்வாதாரம் மற்றும் இலக்கியப் பொருளை இணைக்கும் தமிழ்ச் சிந்தனை முறை; ஐந்து முக்கிய நிலப்பிரிவுகள் குறிப்பிடப்படுகின்றன."},
 {scope:/quantitative|aptitude|mathemat|csat/i,term:"Ratio",tamilTerm:"விகிதம்",en:"A comparison of two quantities by division, expressed in the same units or converted to compatible units.",ta:"இரு அளவுகளை வகுத்து ஒப்பிடுவது விகிதம்; ஒப்பிடப்படும் அளவுகள் பொருத்தமான ஒரே அலகில் இருக்க வேண்டும்."},
 {scope:/quantitative|aptitude|mathemat|csat/i,term:"Percentage",tamilTerm:"சதவீதம்",en:"A way of expressing a quantity as a number out of one hundred.",ta:"ஒரு அளவை நூற்றில் எத்தனை பங்கு எனக் காட்டும் முறை சதவீதம்."},
 {scope:/quantitative|aptitude|mathemat|csat/i,term:"Average",tamilTerm:"சராசரி",en:"The arithmetic mean, calculated by adding the values and dividing by the number of values.",ta:"கொடுக்கப்பட்ட மதிப்புகளின் கூட்டுத்தொகையை அவற்றின் எண்ணிக்கையால் வகுத்து பெறப்படும் கணிதச் சராசரி."},
 {scope:/quantitative|aptitude|mathemat|csat/i,term:"Probability",tamilTerm:"நிகழ்தகவு",en:"A numerical measure of how likely an event is, ranging from 0 for impossible to 1 for certain.",ta:"ஒரு நிகழ்வு நடைபெறும் சாத்தியத்தை 0 முதல் 1 வரை அளக்கும் கணித அளவு."},
 {scope:/reasoning|intelligence|logic/i,term:"Deduction",tamilTerm:"தருக்க முடிவெடுத்தல்",en:"Reasoning from general premises to a conclusion that follows logically if those premises are true.",ta:"பொதுவான முன்கூற்றுகளிலிருந்து அவை உண்மையானால் தர்க்கரீதியாகப் பின்பற்றும் முடிவை அடையும் முறை."},
 {scope:/reasoning|intelligence|logic/i,term:"Inference",tamilTerm:"ஊக முடிவு",en:"A conclusion drawn from available information; it should not go beyond what the evidence supports.",ta:"கிடைக்கும் தகவல்களின் அடிப்படையில் பெறப்படும் முடிவு; ஆதாரம் காட்டாத விஷயங்களை அதில் சேர்க்கக் கூடாது."},
 {scope:/english|language|comprehension/i,term:"Reading Comprehension",tamilTerm:"வாசிப்புப் புரிதல்",en:"The ability to identify a passage's meaning, main idea, supporting details and the author's purpose.",ta:"ஒரு பத்தியின் பொருள், மையக் கருத்து, ஆதார விவரங்கள் மற்றும் ஆசிரியரின் நோக்கத்தைப் புரிந்துகொள்ளும் திறன்."},
 {scope:/general tamil/i,term:"எழுத்து",tamilTerm:"எழுத்து",en:"A basic written unit of the Tamil language; Tamil grammar studies its sounds, forms and combinations.",ta:"தமிழ் மொழியின் அடிப்படை எழுத்து அலகு; அதன் ஒலி, வடிவம் மற்றும் சேர்க்கைகள் இலக்கணத்தில் படிக்கப்படுகின்றன."},
 {scope:/general tamil/i,term:"பெயர்ச்சொல்",tamilTerm:"பெயர்ச்சொல்",en:"A word that names a person, place, object, living being or idea.",ta:"மனிதர், இடம், பொருள், உயிரினம் அல்லது கருத்தைக் குறிக்கும் சொல்."},
 {scope:/general tamil/i,term:"வினைச்சொல்",tamilTerm:"வினைச்சொல்",en:"A word that expresses an action, event or state.",ta:"செயல், நிகழ்வு அல்லது நிலையைக் குறிக்கும் சொல்."},
 {scope:/general tamil/i,term:"எதிர்ச்சொல்",tamilTerm:"எதிர்ச்சொல்",en:"A word with an opposite or contrasting meaning to another word.",ta:"மற்றொரு சொல்லுக்கு மாறுபட்ட அல்லது எதிரான பொருள் தரும் சொல்."},
 {scope:/civil|engineering|structural/i,term:"Foundation",tamilTerm:"அடித்தளம்",en:"The part of a structure that transfers loads safely to the supporting soil or rock.",ta:"கட்டிடத்தின் சுமைகளைத் தாங்கும் மண் அல்லது பாறைக்கு பாதுகாப்பாக மாற்றி வழங்கும் கட்டமைப்புப் பகுதி."},
 {scope:/civil|engineering|geotechnical/i,term:"Permeability",tamilTerm:"ஊடுருவுதிறன்",en:"The property of soil or rock that describes how easily fluid can flow through interconnected pores.",ta:"மண்ணின் அல்லது பாறையின் இணைந்த துளைகள் வழியாக திரவம் எளிதில் செல்லும் தன்மை."},
 {scope:/anthropology|sociology|social science/i,term:"Culture",tamilTerm:"பண்பாடு",en:"Learned and shared ways of life, including values, practices, knowledge and symbols.",ta:"ஒரு சமூகத்தில் கற்றுப் பகிரப்படும் மதிப்புகள், பழக்கங்கள், அறிவு மற்றும் குறியீடுகள் உள்ளிட்ட வாழ்வியல் முறை."},
 {scope:/anthropology|sociology|social science/i,term:"Kinship",tamilTerm:"உறவுமுறை",en:"Social relationships organised through ideas of descent, marriage and socially recognised family ties.",ta:"வம்சாவளி, திருமணம் மற்றும் சமூக அங்கீகாரம் பெற்ற குடும்பத் தொடர்புகள் வழியாக அமைந்த சமூக உறவுகள்."},
 {scope:/anthropology|sociology|social science/i,term:"Fieldwork",tamilTerm:"கள ஆய்வு",en:"Systematic study conducted in a real community or setting through observation, participation and interviews.",ta:"நேரடி பார்வை, பங்கேற்பு மற்றும் நேர்காணல் மூலம் சமூகத்திலோ சூழலிலோ மேற்கொள்ளப்படும் முறையான ஆய்வு."}
];
function subjectGlossary(subject){return SUBJECT_GLOSSARY_TERMS.filter(item=>item.scope.test(subject)).slice(0,8)}
function subjectRevisionQuestions(subject,rows){
 const seen=new Set(),questions=[];
 rows.forEach(chapter=>chapterPractice(chapter).forEach(q=>{
  const key=String(q.id||q.q);if(seen.has(key))return;seen.add(key);
  questions.push({...q,_chapterId:chapter.id,_questionId:key,_mode:"mcq"});
 }));
 if(questions.length)return questions.slice(0,10);
 return rows.flatMap(chapter=>(chapter.recall||[]).map((item,index)=>({...item,_chapterId:chapter.id,_recallIndex:index,_questionId:chapter.id+"-recall-"+index,_mode:"recall"}))).slice(0,10);
}
function subjectTestProgressKey(exam,subject){return "subject-test-"+slug(exam)+"-"+slug(subject)}
function renderSubjectTest(){
 const host=$("#nsRevisionTest");if(!host)return;
 if(!revisionSession){host.hidden=true;host.innerHTML="";return}
 const session=revisionSession;host.hidden=false;
 if(session.mode==="recall"){
  host.innerHTML='<div class="ns-revision-test-head"><div><span class="ns-tag">SELF-CHECK · ACTIVE RECALL</span><h3>'+esc(session.subject)+' revision</h3><p class="muted">Read each prompt, reveal the source lesson answer and rate your recall. These prompts are taken from this exam’s mapped lessons.</p></div><button type="button" class="btn" data-revision-close>Close</button></div>'+session.questions.map((q,i)=>'<article class="ns-revision-item"><p><b>'+(i+1)+'. '+esc(q.q)+'</b></p><details><summary>Reveal answer</summary><p>'+esc(q.a)+'</p></details><div class="btn-row"><button type="button" class="btn" data-revision-recall="review" data-revision-id="'+esc(q._questionId)+'" '+(session.rated[q._questionId]?'disabled':'')+'>Needs revision</button><button type="button" class="btn primary" data-revision-recall="confident" data-revision-id="'+esc(q._questionId)+'" '+(session.rated[q._questionId]?'disabled':'')+'>I recalled it</button></div></article>').join("")+'<p class="muted">'+Object.keys(session.rated).length+' of '+session.questions.length+' prompts rated.</p>';
  return;
 }
 const attempted=session.questions.filter(q=>session.answers[q._questionId]!==undefined).length;
 const correct=session.submitted?session.questions.filter(q=>session.answers[q._questionId]===practiceOptions(q).findIndex(option=>option.correct)).length:0;
 host.innerHTML='<div class="ns-revision-test-head"><div><span class="ns-tag">SUBJECT REVISION TEST · '+esc(session.exam)+'</span><h3>'+esc(session.subject)+'</h3><p class="muted">Published practice-bank questions only. These are practice questions, not official PYQs.</p></div><button type="button" class="btn" data-revision-close>Close</button></div><p class="ns-revision-meta">'+session.questions.length+' questions · '+attempted+' answered'+(session.submitted?' · Submitted':'')+'</p>'+session.questions.map((q,i)=>{const opts=practiceOptions(q),chosen=session.answers[q._questionId],correctIndex=opts.findIndex(option=>option.correct);return '<article class="ns-revision-item" data-revision-question="'+esc(q._questionId)+'"><b>Question '+(i+1)+'</b><p>'+esc(q.q)+'</p><div class="ns-practice-options">'+opts.map((option,index)=>'<button type="button" class="ns-practice-option'+(chosen===index?' is-selected':'')+'" data-revision-choice="'+index+'" data-revision-id="'+esc(q._questionId)+'" '+(session.submitted?'disabled':'')+'><span>'+String.fromCharCode(65+index)+'.</span> '+esc(option.text)+'</button>').join("")+'</div>'+(session.submitted?'<div class="ns-practice-feedback '+(chosen===correctIndex?'is-correct':'is-incorrect')+'"><b>'+(chosen===correctIndex?'Correct':'Review this answer')+'</b><p><b>Answer:</b> '+esc(q.a)+'</p><p>'+esc(q.e||"Review the mapped lesson.")+'</p></div>':'')+'</article>'}).join("")+(session.submitted?'<div class="ns-revision-result"><b>Result: '+correct+' / '+session.questions.length+' correct</b><p>Your subject progress has been updated. Review the explanations before starting another attempt.</p></div>':'<button type="button" class="btn primary" data-revision-submit>Submit revision test</button>');
}
function startSubjectTest(subject){
 const rows=pack.chapters.filter(chapter=>chapter.subject===subject),questions=subjectRevisionQuestions(subject,rows);
 if(!questions.length){$("#nsStatus").textContent="No published practice questions or active-recall prompts are currently mapped to "+subject+".";return}
 revisionSession={exam:pack.exam,subject,questions,mode:questions[0]._mode,answers:{},submitted:false,rated:{}};
 renderSubjectTest();$("#nsRevisionTest").scrollIntoView({behavior:"smooth",block:"start"});
}
function submitSubjectTest(){
 const session=revisionSession;if(!session||session.mode!=="mcq"||session.submitted)return;
 const perChapter={};let attempted=0,correct=0;
 session.questions.forEach(q=>{
  const selected=session.answers[q._questionId];if(selected===undefined)return;
  attempted++;const right=selected===practiceOptions(q).findIndex(option=>option.correct);if(right)correct++;
  const record=perChapter[q._chapterId]||{attempts:0,correct:0};record.attempts++;if(right)record.correct++;perChapter[q._chapterId]=record;
 });
 if(!attempted){$("#nsStatus").textContent="Choose at least one answer before submitting.";return}
 session.submitted=true;
 Object.entries(perChapter).forEach(([chapterId,result])=>{const old=progress[chapterId]||{};progress={...progress,[chapterId]:{...old,practiceAttempts:Number(old.practiceAttempts||0)+result.attempts,practiceCorrect:Number(old.practiceCorrect||0)+result.correct,lastPracticeAt:new Date().toISOString(),updatedAt:new Date().toISOString()}}});
 const key=subjectTestProgressKey(session.exam,session.subject),old=progress[key]||{},total=session.questions.length,history=[...(old.history||[]),{date:new Date().toISOString(),attempted,correct,total}].slice(-20);
 progress={...progress,[key]:{...old,testAttempts:Number(old.testAttempts||0)+1,lastScore:correct,lastAttempted:attempted,totalQuestions:total,bestScore:Math.max(Number(old.bestScore||0),correct),history,updatedAt:new Date().toISOString()}};
 saveProgress();progressSummary();renderSubjectLibrary();renderSubjectTest();
 $("#nsStatus").textContent="Revision test saved: "+correct+" of "+attempted+" answered questions correct.";
}

function renderSubjectLibrary(){const host=$("#nsSubjectLibrary");if(!host||!pack)return;const subjects=[...new Set(pack.chapters.map(c=>c.subject).filter(Boolean))];if(!subjects.length){host.innerHTML='<p class="muted">Subject folders will appear when this examination has mapped lessons.</p>';return}host.innerHTML=subjects.map(subject=>{const rows=pack.chapters.filter(c=>c.subject===subject),done=rows.filter(c=>progress[c.id]?.status==="complete").length,started=rows.filter(c=>progress[c.id]?.status==="started").length,review=rows.filter(c=>progress[c.id]?.status==="revision").length,due=rows.filter(c=>progress[c.id]?.nextReviewAt&&new Date(progress[c.id].nextReviewAt).getTime()<=Date.now()).length,practiceAttempts=rows.reduce((sum,c)=>sum+Number(progress[c.id]?.practiceAttempts||0),0),practiceCorrect=rows.reduce((sum,c)=>sum+Number(progress[c.id]?.practiceCorrect||0),0),pct=rows.length?Math.round(done/rows.length*100):0,glossary=subjectGlossary(subject),testQuestions=subjectRevisionQuestions(subject,rows),testStats=progress[subjectTestProgressKey(pack.exam,subject)]||{};return '<article class="ns-subject-card"><div class="ns-subject-card-head"><h4>'+esc(subject)+'</h4><span class="ns-tag">'+rows.length+' lessons</span></div><div class="ns-subject-progress" role="progressbar" aria-label="'+esc(subject)+' completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><span style="width:'+pct+'%"></span></div><p class="muted">'+pct+'% complete · '+started+' in progress · '+review+' to revise'+(due?' · '+due+' due':'')+' · Practice '+practiceCorrect+'/'+practiceAttempts+' correct'+(testStats.testAttempts?' · Tests '+testStats.testAttempts+' · Best '+testStats.bestScore+'/'+testStats.totalQuestions:'')+'</p><details class="ns-subject-glossary" data-subject-glossary><summary>Bilingual glossary · '+glossary.length+' terms</summary>'+(glossary.length?'<div class="ns-glossary-list">'+glossary.map(item=>'<article class="ns-glossary-term"><b>'+esc(item.term)+' <span lang="ta">· '+esc(item.tamilTerm)+'</span></b><p>'+esc(item.en)+'</p><p lang="ta">'+esc(item.ta)+'</p></article>').join("")+'</div>':'<p class="muted">A curated bilingual glossary is not yet mapped to this subject. Terms will appear when reviewed translations are added.</p>')+'</details><div class="ns-subject-actions"><button type="button" class="btn" data-subject-open="'+esc(subject)+'">Open subject lessons</button><button type="button" class="btn primary" data-subject-test="'+esc(subject)+'" '+(!testQuestions.length?'disabled title="No published practice questions or active-recall prompts are mapped yet"':'')+'>Start revision test'+(testQuestions.length?' · '+testQuestions.length:'')+'</button></div></article>'}).join("");}
function render(){if(!pack)return;const list=pack.chapters.filter(n=>(filter==="All"||n.subject===filter)&&(!query||(n.title+" "+n.summary+" "+JSON.stringify(n.sections)).toLowerCase().includes(query)));$("#nsSeriesMeta").textContent=list.length+" of "+pack.chapters.length+" chapters";$("#nsChapterGrid").innerHTML=list.map(n=>{const isOpen=expanded===n.id,p=progress[n.id]||{},status=p.status||"not-started",statusLabel=status==="complete"?"Completed":status==="revision"?"Needs revision":status==="started"?"In progress":"Not started";return '<article class="ns-chapter"><header class="ns-chapter-head"><div><span class="ns-tag">'+esc(n.paper)+'</span><span class="ns-tag">'+esc(n.level)+'</span><span class="ns-progress-tag ns-status-'+esc(status)+'">'+statusLabel+'</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.summary)+'</p><small>'+n.minutes+' min · '+esc(n.subject)+'</small>'+(p.nextReviewAt?'<small class="ns-next-review">Next topic review: '+esc(new Date(p.nextReviewAt).toLocaleDateString())+'</small>':'')+'</div><button class="btn" data-open="'+esc(n.id)+'">'+(isOpen?"Close":"Study notes")+'</button></header>'+(isOpen?'<div class="ns-chapter-body">'+n.sections.map(s=>'<section class="ns-section"><h4>'+esc(s.heading)+'</h4>'+(s.body||[]).map(p=>'<p>'+esc(p)+'</p>').join("")+(s.bullets?'<ul>'+s.bullets.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':"")+'</section>').join("")+'<aside class="ns-tamil"><b>தமிழ் சுருக்கம்</b><p>'+esc(n.tamil)+'</p></aside><div class="ns-columns"><section><h4>Prelims quick facts</h4><ul>'+n.prelims.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></section><section><h4>Mains answer angles</h4><ul>'+n.mains.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></section></div><section class="ns-recall"><h4>Active recall</h4>'+n.recall.map((x,i)=>{const r=p.recall?.[String(i)]||{};return '<details class="ns-recall-card"><summary>'+esc(x.q)+'</summary><p>'+esc(x.a)+'</p><small class="muted">'+Number(r.confident||0)+' confident · '+Number(r.review||0)+' revisit</small><div class="ns-recall-actions"><button type="button" class="btn" data-recall="review" data-topic="'+esc(n.id)+'" data-recall-index="'+i+'">Review again</button><button type="button" class="btn primary" data-recall="confident" data-topic="'+esc(n.id)+'" data-recall-index="'+i+'">I recalled it</button></div></details>'}).join("")+'</section>'+renderChapterPractice(n)+'<div class="ns-progress-actions"><button class="btn" data-progress="started" data-topic="'+esc(n.id)+'">In progress</button><button class="btn" data-progress="revision" data-topic="'+esc(n.id)+'">Needs revision</button><button class="btn primary" data-progress="complete" data-topic="'+esc(n.id)+'">Mark complete</button><button class="btn" data-save-chapter="'+esc(n.id)+'">Add chapter to notebook</button></div></div>':"")+'</article>'}).join("")||'<p class="muted">No matching chapters.</p>'}
root.addEventListener("input",e=>{if(e.target.id==="nsSearch"){query=e.target.value.trim().toLowerCase();render()}if(e.target.id==="nsVaultSearch")renderVault()});
root.addEventListener("click",e=>{
const closeRevision=e.target.closest("[data-revision-close]");if(closeRevision){revisionSession=null;renderSubjectTest();return}const startTest=e.target.closest("[data-subject-test]");if(startTest){startSubjectTest(startTest.dataset.subjectTest);return}const revisionChoice=e.target.closest("[data-revision-choice][data-revision-id]");if(revisionChoice&&revisionSession&&!revisionSession.submitted){revisionSession.answers[revisionChoice.dataset.revisionId]=Number(revisionChoice.dataset.revisionChoice);renderSubjectTest();return}const revisionSubmit=e.target.closest("[data-revision-submit]");if(revisionSubmit){submitSubjectTest();return}const recallRating=e.target.closest("[data-revision-recall][data-revision-id]");if(recallRating&&revisionSession?.mode==="recall"){const item=revisionSession.questions.find(q=>q._questionId===recallRating.dataset.revisionId);if(item&&!revisionSession.rated[item._questionId]){revisionSession.rated[item._questionId]=true;recordRecall(item._chapterId,item._recallIndex,recallRating.dataset.revisionRecall==="confident");renderSubjectTest()}return}const subjectOpen=e.target.closest("[data-subject-open]");if(subjectOpen){filter=subjectOpen.dataset.subjectOpen;query="";$("#nsSearch").value="";root.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===filter)));const rows=pack.chapters.filter(c=>c.subject===filter);expanded=(rows.find(c=>progress[c.id]?.status!=="complete")||rows[0])?.id||null;render();$("#nsChapterGrid").scrollIntoView({behavior:"smooth",block:"start"});return}const vaultTab=e.target.closest("[data-vault-folder]");if(vaultTab){vaultFolder=vaultTab.dataset.vaultFolder;renderVault();return}const optionalFolder=e.target.closest("[data-optional-folder]");if(optionalFolder){vaultFolder="optional";$("#nsVaultSearch").value=optionalFolder.dataset.optionalFolder;renderVault();$("#nsVaultList").innerHTML=notes.filter(n=>(n.folder==="optional"||n.optionalSubject)&&(n.optionalSubject||n.subject)===optionalFolder.dataset.optionalFolder).map(n=>'<article class="ns-vault-item"><div><span class="ns-tag">'+esc(n.optionalSubject||n.subject)+'</span><h4>'+esc(n.title)+'</h4><p>'+esc(n.body.slice(0,180))+'</p></div><button class="btn" data-edit="'+esc(n.id)+'">Edit</button></article>').join("");return}
const practiceChoice=e.target.closest("[data-practice-choice][data-question-id]");if(practiceChoice){const id=practiceChoice.dataset.questionId;if(!practiceChecked[id]){practiceAnswers[id]=Number(practiceChoice.dataset.practiceChoice);render()}return}
const practiceCheck=e.target.closest("[data-practice-check]");if(practiceCheck){const chapterId=practiceCheck.dataset.practiceCheck,chapter=pack.chapters.find(x=>x.id===chapterId),questions=chapter?chapterPractice(chapter):[];questions.forEach((q,i)=>{const id=q.id||chapterId+"-"+i;if(practiceAnswers[id]!==undefined)practiceChecked[id]=true});render();const checked=questions.filter((q,i)=>practiceChecked[q.id||chapterId+"-"+i]),correct=checked.filter(q=>practiceAnswers[q.id||chapterId+"-"+questions.indexOf(q)]===practiceOptions(q).findIndex(option=>option.correct)).length;const old=progress[chapterId]||{};progress={...progress,[chapterId]:{...old,practiceAttempts:Number(old.practiceAttempts||0)+checked.length,practiceCorrect:Number(old.practiceCorrect||0)+correct,lastPracticeAt:new Date().toISOString(),updatedAt:new Date().toISOString()}};saveProgress();progressSummary();renderSubjectLibrary();$("#nsStatus").textContent=checked.length+" answers checked · "+correct+" correct. Review the explanations and retry later.";return}
const recallBtn=e.target.closest("[data-recall][data-topic][data-recall-index]");if(recallBtn){recordRecall(recallBtn.dataset.topic,Number(recallBtn.dataset.recallIndex),recallBtn.dataset.recall==="confident");return}
const progressBtn=e.target.closest("[data-progress][data-topic]");if(progressBtn){setProgress(progressBtn.dataset.topic,progressBtn.dataset.progress);$("#nsStatus").textContent="Topic progress saved to your study account.";return}
const f=e.target.closest("[data-filter]");if(f){filter=f.dataset.filter;root.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===f)));render();return}
const o=e.target.closest("[data-open]");if(o){expanded=expanded===o.dataset.open?null:o.dataset.open;render();return}
const s=e.target.closest("[data-save-chapter]");if(s){const n=pack.chapters.find(x=>x.id===s.dataset.saveChapter);editNote({title:n.title,subject:n.subject,type:"Chapter brief",tags:n.paper,body:n.summary+"\n\n"+n.sections.map(x=>x.heading+"\n"+(x.body||[]).join("\n")+(x.bullets?"\n"+x.bullets.join("\n"):"")).join("\n\n")+"\n\nPrelims: "+n.prelims.join("; ")+"\n\nMains: "+n.mains.join("; ")+"\n\nதமிழ்: "+n.tamil});return}
const ed=e.target.closest("[data-edit]");if(ed){const n=notes.find(x=>x.id===ed.dataset.edit);if(n){editNote(n);$("#nsSave").dataset.edit=n.id}return}
const review=e.target.closest("[data-review]");if(review){const n=notes.find(x=>x.id===review.dataset.review);if(n){const intervals=[1,3,7,14,30],idx=Math.min(Number(n.intervalIndex||0),intervals.length-1),days=intervals[idx];n.intervalIndex=Math.min(idx+1,intervals.length-1);n.reviewCount=Number(n.reviewCount||0)+1;n.lastReviewedAt=new Date().toISOString();n.nextReviewAt=new Date(Date.now()+days*86400000).toISOString();n.updatedAt=new Date().toISOString();changed();$("#nsStatus").textContent="Revision recorded. Next review in "+days+" day"+(days===1?"":"s")+"."}return}const del=e.target.closest("[data-delete]");if(del){notes=notes.filter(n=>n.id!==del.dataset.delete);changed();return}
if(e.target.id==="nsNew"){delete $("#nsSave").dataset.edit;editNote({subject:"Indian Polity"})}
if(e.target.id==="nsCapture"){const h=document.querySelector("#ngrid .nbody");editNote({title:h?.querySelector("h3")?.textContent||"Study note",subject:"General Studies",type:"Chapter capture",tags:"GS",body:h?.innerText||""})}
if(e.target.id==="nsExport"){const md=["# My Aspirant's Desk Notebook","",...notes.flatMap(n=>["## "+n.title,"","Subject: "+n.subject+" | "+n.type,"",n.body,""])].join("\n"),url=URL.createObjectURL(new Blob([md],{type:"text/markdown"})),a=document.createElement("a");a.href=url;a.download="aspirants-desk-notebook.md";a.click();URL.revokeObjectURL(url)}
});
$("#nsSave").addEventListener("click",()=>{const title=$("#nsTitle").value.trim(),body=$("#nsBody").value.trim();if(!title||!body){$("#nsStatus").textContent="Enter a title and note.";return}const id=$("#nsSave").dataset.edit||"note-"+Date.now(),old=notes.find(n=>n.id===id);notes=[...notes.filter(n=>n.id!==id),{id,title,subject:$("#nsSubject").value,type:$("#nsType").value,folder:$("#nsFolder").value,optionalSubject:$("#nsFolder").value==="optional"?(window.TAD_OPTIONAL_PREP?.subject||$("#nsSubject").value):"",tags:$("#nsTags").value.trim(),body,createdAt:old?.createdAt||new Date().toISOString(),nextReviewAt:old?.nextReviewAt||new Date(Date.now()+86400000).toISOString(),intervalIndex:old?.intervalIndex||0,reviewCount:old?.reviewCount||0,updatedAt:new Date().toISOString()}].slice(-300);delete $("#nsSave").dataset.edit;changed();$("#nsStatus").textContent="Saved locally. Sign in to sync notes across devices.";$("#nsTitle").value="";$("#nsTags").value="";$("#nsBody").value=""});
function slug(value){return String(value||"exam").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function activeExam(){return document.getElementById("globalExamSelector")?.value||localStorage.getItem("tad_exam")||"UPSC CSE"}
function makeExamPack(exam){
 const catalogue=window.TAD?.NOTES||{},allowed=window.TAD_GET_EXAM_SUBJECTS?.()||Object.keys(catalogue);
 const chapters=[];
 allowed.forEach(subject=>{
  const rows=Array.isArray(catalogue[subject])?catalogue[subject]:[];
  rows.forEach((row,index)=>{
   if(!Array.isArray(row)||row.length<2)return;
   const title=String(row[0]||"Study topic"),body=String(row[1]||"");
   const paragraphs=body.split(/\n\s*\n/).map(part=>part.trim()).filter(Boolean);
   chapters.push({
    id:"exam-"+slug(exam)+"-"+slug(subject)+"-"+index,
    subject,title,summary:(paragraphs[0]||body).replace(/\s+/g," ").slice(0,240),
    paper:subject,level:"Foundation",minutes:10,
    sections:paragraphs.map((part,i)=>({heading:i===0?"Core explanation":"Further detail",body:part.split("\n").map(line=>line.trim()).filter(Boolean)})),
    tamil:"",prelims:[],mains:[],recall:[]
   });
  });
 });
 return {
  title:exam+" · Exam-specific learning library",
  description:"Only chapters mapped to "+exam+" are shown here. These are foundation study notes; use the current official notification and original sources to confirm complete syllabus coverage.",
  exam,chapters
 };
}
function publishPack(data,exam){
 revisionSession=null;renderSubjectTest();pack={...data,exam};
 window.TAD_NOTE_PACK=pack;
 progress=progressState();filter="All";query="";expanded=null;
 $("#nsSearch").value="";
 $("#nsPackTitle").textContent=pack.title;
 if($("#nsSubjectLibraryExam"))$("#nsSubjectLibraryExam").textContent=exam+" · Subject folders";
 $("#nsPackDesc").textContent=pack.description;
 $("#nsFilters").innerHTML='<button class="chip" data-filter="All" aria-pressed="true">All</button>'+[...new Set(pack.chapters.map(n=>n.subject))].map(subject=>'<button class="chip" data-filter="'+esc(subject)+'" aria-pressed="false">'+esc(subject)+'</button>').join("");
 render();progressSummary();renderSubjectLibrary();
 window.dispatchEvent(new CustomEvent("tad:notesStudioPackChange",{detail:{exam,chapters:pack.chapters.length}}));
}
let loadingExam=null;
async function loadPack(requestedExam){
 const exam=String(requestedExam||activeExam()).trim()||"UPSC CSE";
 if(loadingExam===exam)return;
 loadingExam=exam;
 try{
  if(exam==="UPSC CSE"){
   const response=await fetch("data/notes/gs-foundations.json",{cache:"no-store"});
   if(!response.ok)throw Error("HTTP "+response.status);
   const data=await response.json();
   if(activeExam()!==exam)return;
   await loadPracticeBank(exam);if(activeExam()!==exam)return;
   publishPack(data,exam);
  }else{
   const data=makeExamPack(exam);
   if(activeExam()!==exam)return;
   await loadPracticeBank(exam);if(activeExam()!==exam)return;
   publishPack(data,exam);
   if(!data.chapters.length)$("#nsChapterGrid").innerHTML='<p class="muted">No chapter notes are currently mapped to this exam. The syllabus outline remains available in the Syllabus Tracker.</p>';
  }
 }catch(err){if(activeExam()===exam)$("#nsChapterGrid").textContent="Could not load notes: "+err.message}
 finally{if(loadingExam===exam)loadingExam=null}
}
window.addEventListener("tad:examChanged",event=>loadPack(event?.detail?.exam));
// Keep Notes Studio in sync even when the exam selector changes independently of
// the main app event bridge (for example, automated tests and embedded views).
const examSelector=document.getElementById("globalExamSelector");
if(examSelector)examSelector.addEventListener("change",()=>loadPack(examSelector.value));

const BRAINSTORM={
 "UPSC CSE":["How can constitutional morality guide the use of discretionary power by public institutions?|Write a 5-point answer outline with one constitutional example.","Should economic growth and environmental protection be treated as competing goals?|List two policy trade-offs and one balanced solution."],
 "TNPSC Group I":["How did local institutions shape social and political life in Tamil Nadu?|Connect one historical example with a present-day governance issue.","Why is water management central to the history and economy of the Tamil region?|Build a short cause-effect map."],
 "TNPSC Group II":["How can a district administration improve delivery of a public welfare scheme?|Identify stakeholders, bottlenecks and two measurable indicators.","Why should local history and geography matter in public administration?|Write three examples relevant to Tamil Nadu."],
 "TNPSC Group IV":["What makes a public service response citizen-friendly?|Draft a short checklist for a front-office official.","How can basic data help a local body prioritise civic services?|Give one practical example."],
 "SSC CGL":["A shop gives successive discounts of 20% and 10%. Is the total discount 30%? Explain with a simple example.|Show the calculation in three steps.","How would you identify the fastest method to solve a number-series question?|Create a rule and test it on a short series."],
 "SSC CHSL":["What clues help distinguish a grammatical error from a vocabulary error?|Create two short examples and explain the correction.","How can a chart be interpreted without calculating every value?|List a quick data-reading strategy."],
 "Banking PO":["How can a rise in policy rates affect borrowers, depositors and banks differently?|Draw a three-column impact table.","Why is financial inclusion more than opening a bank account?|List access, usage and quality dimensions."],
 "Banking Clerk":["What is the difference between a debit card and a credit card?|Explain using one everyday transaction example.","How can you quickly compare two simple-interest offers?|Write the formula and identify the key variables."],
 "GATE Civil":["Why does the bending moment vary along a simply supported beam under a point load?|Sketch the qualitative shear-force and bending-moment trends.","How do permeability and void ratio influence soil behaviour?|Explain the relationship conceptually."],
 "ESE Civil":["How should an engineer balance cost, safety and maintainability in a public project?|Create a short decision framework.","Why is dimensional consistency a useful check in engineering calculations?|Show a simple illustrative example."],
 "SSC JE Civil":["How would you choose a suitable foundation concept for a site with weak surface soil?|List the site information needed before design.","Why is curing important for concrete strength and durability?|Explain the process and practical implications."],
 "RRB NTPC":["How do transport networks influence regional development?|Give one example linking connectivity, jobs and markets.","What is the difference between a fact-based and inference-based general-awareness question?|Create one of each."],
 "RRB JE Civil":["How can surveying errors affect a construction project?|Group possible errors and propose quality checks.","Why are drainage and slope stability important for railway infrastructure?|Write a brief engineering note."],
 "NDA":["How does proportional reasoning help solve speed-time-distance problems?|Create a short example and solve it.","Why is clear communication important in a team under pressure?|Give a non-military everyday example."],
 "CDS":["How can a map scale be used to estimate real distance?|Explain with a simple numerical example.","What makes a strong argument in a short English comprehension response?|State claim, evidence and conclusion."],
 "UGC NET Paper 1":["How can a teacher check whether an assessment measures understanding rather than memorisation?|Suggest two assessment methods.","What is the difference between correlation and causation in educational research?|Create a simple classroom-related example."]
};
const UNIVERSAL=["A good idea can be tested from three angles: who benefits, who may be left out, and what evidence would show improvement. Apply this lens to a topic from your exam.","Choose one concept you studied today. Explain it to a beginner in 60 seconds, then connect it to one real-world example.","Take a common public problem and map its causes, stakeholders, short-term response and long-term solution."]; 
function renderBrainstorm(){const exam=activeExam(),rows=BRAINSTORM[exam]||["Choose one important concept from "+exam+" and explain its meaning, application and one common misconception.|Write a 100-word beginner-friendly explanation.","Identify one current issue relevant to "+exam+". Separate verified facts, possible causes and open questions.|Create a three-column fact-analysis-question note."];const date=new Date(),key=date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");let seed=0;for(const ch of key+"|"+exam)seed=(seed*31+ch.charCodeAt(0))>>>0;const chosen=rows[(seed+brainstormIndex)%rows.length].split("|");$("#nsBrainstormExamLabel").textContent=exam+" · Daily challenge";$("#nsBrainstormPrompt").textContent=chosen[0];$("#nsBrainstormTask").textContent=chosen[1]||"Think it through, then save your key points in your notebook." ;$("#nsBrainstormUniversal").textContent=UNIVERSAL[(seed+brainstormIndex)%UNIVERSAL.length];$("#nsBrainstormDate").textContent=date.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});}
const brainstormButton=$("#nsBrainstormRefresh");if(brainstormButton)brainstormButton.addEventListener("click",()=>{brainstormIndex++;renderBrainstorm()});window.addEventListener("tad:examChanged",renderBrainstorm);if(document.getElementById("globalExamSelector"))document.getElementById("globalExamSelector").addEventListener("change",renderBrainstorm);renderBrainstorm();
renderVault();
})();