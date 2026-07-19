/* ======================================================================
   LEDGERLINE — RESUME BUILDER
   Vanilla JS, single-file. No external framework, no localStorage
   (per artifact rules) — persistence is via JSON export/import instead.
   ====================================================================== */

const TEMPLATES = {
  modern:    { label:"Modern",    layout:"stacked", tagline:"Clean lines for tech, product & business roles.", accent:"#2C3968" },
  classic:   { label:"Classic",   layout:"stacked", tagline:"Centered serif structure recruiters have trusted for decades.", accent:"#1B2233" },
  minimal:   { label:"Minimal",   layout:"stacked", tagline:"Quiet type, maximum whitespace. Content does the talking.", accent:"#3A3F4B" },
  executive: { label:"Executive", layout:"stacked", tagline:"A refined serif built for senior and leadership roles.", accent:"#5B4630" },
  creative:  { label:"Creative",  layout:"sidebar",  tagline:"Colour-blocked sidebar for design, marketing & media.", accent:"#C98A32" },
  technical: { label:"Technical", layout:"sidebar",  tagline:"Monospace accents built for engineers & data roles.", accent:"#2C3968" }
};
const ACCENTS = ["#2C3968","#C98A32","#3E8E63","#8B3A45","#3A3F4B","#5B4630","#2E6E8E"];
const FONT_PAIRS = { sans:"Sans / Sans", serif:"Serif / Sans", mono:"Mono / Sans" };
const ACTION_VERBS = ["led","built","launched","designed","managed","created","improved","increased","reduced","drove","developed","implemented","delivered","optimized","streamlined","spearheaded","coordinated","negotiated","automated","migrated","mentored","trained","analyzed","architected","scaled","shipped","owned","directed","established","generated","secured","resolved","redesigned","accelerated","cut","grew","raised","transformed","introduced","pioneered","executed"];
const STOPWORDS = new Set("a an the and or of to in on for with as at by from is are was were be been being this that these those you your our we they it its their have has had will would can could should must may might not do does did about into over under between within across per etc using use used via role team years experience strong ability skills work working knowledge including responsibilities requirements job description apply candidate".split(" "));
const PAGE_HEIGHT_PX = 1123;

let uidSeed = 100;
const uid = () => "id" + (uidSeed++);

function seedData(){
  return {
    template:"modern",
    accent:"#2C3968",
    fontPair:"sans",
    sectionOrder:["summary","experience","education","projects","custom"],
    sectionVisible:{summary:true,experience:true,education:true,projects:true,skills:true,certifications:true,languages:true,custom:true},
    personal:{
      name:"Ananya Sharma", title:"Frontend Developer",
      email:"ananya.sharma@email.com", phone:"+91 98765 43210",
      location:"Bengaluru, India", website:"ananyasharma.dev",
      linkedin:"linkedin.com/in/ananyasharma", github:"github.com/ananyasharma"
    },
    summary:"Frontend developer with 3+ years building accessible, high-performance web apps used by 200K+ monthly users. Skilled in React, TypeScript and design systems; known for shipping fast without breaking things.",
    experience:[
      {id:uid(), role:"Frontend Developer", company:"NimbusPay", location:"Bengaluru", start:"Jun 2023", end:"Present",
       bulletsRaw:"Rebuilt the checkout flow in React, cutting page load time by 42% and lifting conversion by 8%.\nLed migration of 60+ components to a shared design system, reducing UI bugs reported per sprint by 30%.\nMentored 2 interns on component architecture and testing practices."},
      {id:uid(), role:"Junior Web Developer", company:"Studio Pixel", location:"Pune", start:"Jul 2021", end:"May 2023",
       bulletsRaw:"Shipped 15+ client websites using React and Tailwind, maintaining 98% on-time delivery.\nIntroduced automated visual regression testing, catching UI regressions before release."}
    ],
    education:[
      {id:uid(), school:"Vishwakarma Institute of Technology", degree:"B.Tech in Computer Engineering", location:"Pune", start:"2017", end:"2021", detail:"CGPA: 8.7 / 10"}
    ],
    skills:[
      {id:uid(), group:"Languages & Frameworks", items:"JavaScript, TypeScript, React, Next.js, HTML5, CSS3"},
      {id:uid(), group:"Tools", items:"Git, Figma, Webpack, Jest, Vite"}
    ],
    projects:[
      {id:uid(), name:"OpenBudget", link:"github.com/ananya/openbudget", desc:"Open-source expense tracker with 1,200+ GitHub stars, built with React and IndexedDB for offline-first use."}
    ],
    certifications:[
      {id:uid(), name:"Meta Front-End Developer Professional Certificate", issuer:"Coursera", date:"2022"}
    ],
    languages:[
      {id:uid(), name:"English", level:"Fluent"},
      {id:uid(), name:"Hindi", level:"Native"}
    ],
    custom:[]
  };
}

let R = seedData();

function esc(s){
  return (s||"").toString().replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function nl2li(raw){
  return (raw||"").split("\n").map(l=>l.trim()).filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join("");
}
function bulletsArray(raw){
  return (raw||"").split("\n").map(l=>l.trim()).filter(Boolean);
}
function findItem(section,id){ return R[section].find(i=>i.id===id); }
function moveArrayItem(arr,id,dir){
  const i = arr.findIndex(x=>x.id===id);
  const j = i+dir;
  if(j<0||j>=arr.length) return;
  [arr[i],arr[j]] = [arr[j],arr[i]];
}

function sectionHeaderBlock(){
  return `
    <div class="corner-fold"></div>
    <div class="r-name">${esc(R.personal.name)||"Your Name"}</div>
    <div class="r-title">${esc(R.personal.title)||"Your Title"}</div>
    <div class="r-contact">
      ${R.personal.email?`<span>${esc(R.personal.email)}</span>`:""}
      ${R.personal.phone?`<span>${esc(R.personal.phone)}</span>`:""}
      ${R.personal.location?`<span>${esc(R.personal.location)}</span>`:""}
      ${R.personal.linkedin?`<span>${esc(R.personal.linkedin)}</span>`:""}
      ${R.personal.github?`<span>${esc(R.personal.github)}</span>`:""}
      ${R.personal.website?`<span>${esc(R.personal.website)}</span>`:""}
    </div>`;
}
function blockSummary(){
  if(!R.sectionVisible.summary || !R.summary.trim()) return "";
  return `<div class="r-h2">Summary</div><p class="r-summary">${esc(R.summary)}</p>`;
}
function blockExperience(){
  if(!R.sectionVisible.experience || !R.experience.length) return "";
  const rows = R.experience.map(e=>`
    <div class="r-block">
      <div class="r-row-between">
        <div><span class="r-role">${esc(e.role)}</span> — <span class="r-org">${esc(e.company)}</span></div>
        <div class="r-dates">${esc(e.start)} – ${esc(e.end)}</div>
      </div>
      <div class="r-sub">${esc(e.location)}</div>
      <ul class="r-bullets">${nl2li(e.bulletsRaw)}</ul>
    </div>`).join("");
  return `<div class="r-h2">Experience</div>${rows}`;
}
function blockEducation(){
  if(!R.sectionVisible.education || !R.education.length) return "";
  const rows = R.education.map(e=>`
    <div class="r-block">
      <div class="r-row-between">
        <div><span class="r-role">${esc(e.degree)}</span> — <span class="r-org">${esc(e.school)}</span></div>
        <div class="r-dates">${esc(e.start)} – ${esc(e.end)}</div>
      </div>
      <div class="r-sub">${esc(e.location)}${e.detail?" · "+esc(e.detail):""}</div>
    </div>`).join("");
  return `<div class="r-h2">Education</div>${rows}`;
}
function blockProjects(){
  if(!R.sectionVisible.projects || !R.projects.length) return "";
  const rows = R.projects.map(p=>`
    <div class="r-block">
      <div class="r-row-between"><span class="r-proj-name">${esc(p.name)}</span><span class="r-proj-link">${esc(p.link)}</span></div>
      <p class="r-sub" style="margin-top:3px;">${esc(p.desc)}</p>
    </div>`).join("");
  return `<div class="r-h2">Projects</div>${rows}`;
}
function blockSkills(){
  if(!R.sectionVisible.skills || !R.skills.length) return "";
  const rows = R.skills.map(s=>`<div class="r-skill-group"><b>${esc(s.group)}:</b> ${esc(s.items)}</div>`).join("");
  return `<div class="r-h2">Skills</div>${rows}`;
}
function blockCertifications(){
  if(!R.sectionVisible.certifications || !R.certifications.length) return "";
  const rows = R.certifications.map(c=>`<div class="r-row-between" style="margin-bottom:6px;"><span>${esc(c.name)} — ${esc(c.issuer)}</span><span class="r-dates">${esc(c.date)}</span></div>`).join("");
  return `<div class="r-h2">Certifications</div>${rows}`;
}
function blockLanguages(){
  if(!R.sectionVisible.languages || !R.languages.length) return "";
  const rows = R.languages.map(l=>`<div class="r-lang-row"><span>${esc(l.name)}</span><span>${esc(l.level)}</span></div>`).join("");
  return `<div class="r-h2">Languages</div>${rows}`;
}
function blockCustom(){
  if(!R.sectionVisible.custom || !R.custom.length) return "";
  return R.custom.map(c=>`<div class="r-h2">${esc(c.title)||"Custom Section"}</div><p class="r-summary">${esc(c.content)}</p>`).join("");
}
const SECTION_RENDERERS = { summary:blockSummary, experience:blockExperience, education:blockEducation, projects:blockProjects, custom:blockCustom };

function buildResumeHTML(){
  const cfg = TEMPLATES[R.template];
  const mainHTML = R.sectionOrder.map(k=>SECTION_RENDERERS[k] ? SECTION_RENDERERS[k]() : "").join("");
  const sideHTML = blockSkills() + blockLanguages() + blockCertifications();

  if(cfg.layout === "sidebar"){
    if(R.template === "creative"){
      return `
        <div class="resume-header">${sectionHeaderBlock()}</div>
        <div class="resume-body">
          <div class="resume-sidebar">${sideHTML}</div>
          <div class="resume-main">${mainHTML}</div>
        </div>`;
    }
    return `
      ${sectionHeaderBlock()}
      <div class="resume-grid">
        <div class="resume-sidebar">${sideHTML}</div>
        <div class="resume-main">${mainHTML}</div>
      </div>`;
  }
  return `${sectionHeaderBlock()}${mainHTML}${sideHTML}`;
}

function renderPreview(){
  const paper = document.getElementById("resumePaper");
  paper.className = "resume-paper tmpl-" + R.template;
  paper.style.setProperty("--r-accent", R.accent);
  paper.style.fontFamily = R.fontPair === "serif" ? "'Lora',serif" : R.fontPair === "mono" ? "'IBM Plex Mono',monospace" : "'Public Sans',sans-serif";
  paper.innerHTML = buildResumeHTML();
  updatePageBreaks();
  updateStrength();
}

function updatePageBreaks(){
  const wrap = document.getElementById("resumePaperWrap");
  const paper = document.getElementById("resumePaper");
  wrap.querySelectorAll(".pagebreak-line").forEach(n=>n.remove());
  const h = paper.scrollHeight;
  const pages = Math.max(1, Math.ceil(h / PAGE_HEIGHT_PX));
  document.getElementById("pageBadge").textContent = `Page 1 of ${pages}`;
  for(let p=1;p<pages;p++){
    const line = document.createElement("div");
    line.className = "pagebreak-line";
    line.style.top = (PAGE_HEIGHT_PX*p) + "px";
    line.innerHTML = `<span>Page ${p+1} starts here</span>`;
    wrap.appendChild(line);
  }
}

function updateStrength(){
  let score = 0, total = 6;
  if(R.personal.name && R.personal.email) score++;
  if(R.personal.title) score++;
  if(R.summary && R.summary.trim().length > 40) score++;
  if(R.experience.length) score++;
  if(R.education.length) score++;
  if(R.skills.length) score++;
  const pct = Math.round((score/total)*100);
  const circumference = 113;
  document.getElementById("strengthArc").style.strokeDashoffset = circumference - (circumference*pct/100);
  document.getElementById("strengthArc").style.stroke = pct>=70?"#3E8E63":pct>=40?"#C9862E":"#C24E4E";
  document.getElementById("strengthNum").textContent = pct+"%";
}

function allBulletsFlat(){
  return R.experience.flatMap(e => bulletsArray(e.bulletsRaw));
}
function resumeFullText(){
  return [
    R.personal.title, R.summary,
    R.experience.map(e=>e.role+" "+e.company+" "+e.bulletsRaw).join(" "),
    R.education.map(e=>e.degree+" "+e.school).join(" "),
    R.skills.map(s=>s.group+" "+s.items).join(" "),
    R.projects.map(p=>p.name+" "+p.desc).join(" ")
  ].join(" ").toLowerCase();
}
function extractKeywords(text, limit){
  const freq = {};
  (text.toLowerCase().match(/[a-z][a-z+.#-]{2,}/g)||[]).forEach(w=>{
    w = w.replace(/^[-.#]+|[-.#]+$/g,"");
    if(w.length<4 || STOPWORDS.has(w)) return;
    freq[w] = (freq[w]||0)+1;
  });
  return Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,limit).map(x=>x[0]);
}
function runATS(){
  const jd = document.getElementById("jdInput").value.trim();
  const resultsBox = document.getElementById("atsResults");
  if(!jd){
    resultsBox.innerHTML = `<div class="tip-box">Paste a job description above, then click "Analyze match" to see your keyword overlap and writing-quality score.</div>`;
    return;
  }
  const keywords = extractKeywords(jd, 22);
  const resumeText = resumeFullText();
  const matched = keywords.filter(k=>resumeText.includes(k));
  const missing = keywords.filter(k=>!resumeText.includes(k));
  const matchPct = keywords.length ? Math.round((matched.length/keywords.length)*100) : 0;

  const bullets = allBulletsFlat();
  const quantified = bullets.filter(b=>/\d/.test(b)).length;
  const quantPct = bullets.length ? Math.round((quantified/bullets.length)*100) : 0;

  const strongStart = bullets.filter(b=>{
    const w = (b.trim().split(/\s+/)[0]||"").toLowerCase().replace(/[^a-z]/g,"");
    return ACTION_VERBS.includes(w);
  }).length;
  const verbPct = bullets.length ? Math.round((strongStart/bullets.length)*100) : 0;

  const composite = Math.round(matchPct*0.5 + quantPct*0.25 + verbPct*0.25);
  const tone = composite>=75?"good":composite>=45?"warn":"bad";
  const toneColor = tone==="good" ? "#3E8E63" : tone==="warn" ? "#C9862E" : "#C24E4E";

  resultsBox.innerHTML = `
    <div class="score-panel">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r="30" fill="none" stroke="#E4E7EE" stroke-width="8"/>
        <circle cx="36" cy="36" r="30" fill="none" stroke="${toneColor}" stroke-width="8" stroke-linecap="round"
          stroke-dasharray="188.5" stroke-dashoffset="${188.5-(188.5*composite/100)}" transform="rotate(-90 36 36)"/>
      </svg>
      <div>
        <div style="font-size:22px;font-weight:800;font-family:'IBM Plex Mono',monospace;color:${toneColor}">${composite}%</div>
        <div style="font-size:12.5px;color:var(--ink-soft);">Overall job match score</div>
      </div>
    </div>
    <div class="subscore">
      <div class="subscore-head"><span>Keyword overlap</span><span>${matchPct}%</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${matchPct}%"></div></div>
    </div>
    <div class="subscore">
      <div class="subscore-head"><span>Bullets with numbers / impact</span><span>${quantPct}%</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${quantPct}%;background:#C98A32;"></div></div>
    </div>
    <div class="subscore">
      <div class="subscore-head"><span>Bullets starting with a strong verb</span><span>${verbPct}%</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${verbPct}%;background:#3E8E63;"></div></div>
    </div>
    <div style="font-size:12px;font-weight:600;margin-top:14px;margin-bottom:4px;">Keywords from this posting</div>
    <div class="kw-chips">
      ${matched.map(k=>`<span class="kw-chip match">${esc(k)}</span>`).join("")}
      ${missing.map(k=>`<span class="kw-chip">${esc(k)}</span>`).join("")}
    </div>
    <div class="tip-box">${missing.length ? `Amber/red chips are missing from your resume. Where true, add them naturally — for example inside a skills line or a bullet point, rather than pasted as a list.` : `Every major keyword from this posting already appears somewhere in your resume.`}</div>
  `;
}

function fieldHTML(id,label,value,placeholder,type){
  type = type||"text";
  return `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(value)}" placeholder="${placeholder||""}"></div>`;
}

function renderTabs(){
  const TABS = [
    {id:"personal", label:"Contact"},
    {id:"summary", label:"Summary"},
    {id:"experience", label:"Experience"},
    {id:"education", label:"Education"},
    {id:"skills", label:"Skills"},
    {id:"projects", label:"Projects"},
    {id:"extras", label:"Extras"},
    {id:"layout", label:"Design & Layout"},
    {id:"match", label:"Job Match"}
  ];
  document.getElementById("tabBar").innerHTML = TABS.map((t,i)=>
    `<button class="tab-btn ${i===0?'active':''}" data-tab="${t.id}">${t.label}</button>`).join("");
  document.getElementById("tabPanels").innerHTML = TABS.map((t,i)=>
    `<div class="tab-panel ${i===0?'active':''}" id="panel-${t.id}"></div>`).join("");

  document.querySelectorAll(".tab-btn").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      document.querySelectorAll(".tab-btn").forEach(b=>b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("panel-"+btn.dataset.tab).classList.add("active");
    });
  });

  renderPanelPersonal();
  renderPanelSummary();
  renderPanelExperience();
  renderPanelEducation();
  renderPanelSkills();
  renderPanelProjects();
  renderPanelExtras();
  renderPanelLayout();
  renderPanelMatch();
}

function renderPanelPersonal(){
  const p = R.personal;
  document.getElementById("panel-personal").innerHTML = `
    ${fieldHTML("f-name","Full name",p.name,"Jordan Rivera")}
    ${fieldHTML("f-title","Target title",p.title,"Frontend Developer")}
    <div class="field-row">
      ${fieldHTML("f-email","Email",p.email,"you@email.com")}
      ${fieldHTML("f-phone","Phone",p.phone,"+1 555 000 1234")}
    </div>
    ${fieldHTML("f-location","Location",p.location,"City, Country")}
    <div class="field-row">
      ${fieldHTML("f-linkedin","LinkedIn",p.linkedin,"linkedin.com/in/you")}
      ${fieldHTML("f-github","GitHub / Portfolio",p.github,"github.com/you")}
    </div>
    ${fieldHTML("f-website","Website",p.website,"yourname.dev")}
  `;
  ["name","title","email","phone","location","linkedin","github","website"].forEach(key=>{
    document.getElementById("f-"+key).addEventListener("input", e=>{
      R.personal[key] = e.target.value; renderPreview();
    });
  });
}

function renderPanelSummary(){
  document.getElementById("panel-summary").innerHTML = `
    <div class="field">
      <label for="f-summary">Professional summary</label>
      <textarea id="f-summary" rows="7" placeholder="2-3 sentences: who you are, your biggest strength, and the kind of impact you make.">${esc(R.summary)}</textarea>
      <div class="hint" id="summaryCount"></div>
    </div>`;
  const ta = document.getElementById("f-summary");
  const updateCount = ()=> document.getElementById("summaryCount").textContent = `${ta.value.length} characters — aim for 220–420.`;
  updateCount();
  ta.addEventListener("input", ()=>{ R.summary = ta.value; updateCount(); renderPreview(); });
}

function renderPanelExperience(){
  const wrap = document.getElementById("panel-experience");
  function draw(){
    wrap.innerHTML = R.experience.map((e)=>`
      <div class="entry-card">
        <div class="entry-card-head">
          <span class="name">${esc(e.role)||"New role"} ${e.company?"· "+esc(e.company):""}</span>
          <div class="entry-tools">
            <button data-act="up" data-id="${e.id}" title="Move up">↑</button>
            <button data-act="down" data-id="${e.id}" title="Move down">↓</button>
            <button data-act="del" data-id="${e.id}" title="Remove">✕</button>
          </div>
        </div>
        <div class="field-row">
          <div class="field"><label>Role</label><input data-id="${e.id}" data-f="role" value="${esc(e.role)}" placeholder="Frontend Developer"></div>
          <div class="field"><label>Company</label><input data-id="${e.id}" data-f="company" value="${esc(e.company)}" placeholder="Company"></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Location</label><input data-id="${e.id}" data-f="location" value="${esc(e.location)}" placeholder="City, Country"></div>
          <div class="field-row" style="grid-template-columns:1fr 1fr;">
            <div class="field"><label>Start</label><input data-id="${e.id}" data-f="start" value="${esc(e.start)}" placeholder="Jun 2023"></div>
            <div class="field"><label>End</label><input data-id="${e.id}" data-f="end" value="${esc(e.end)}" placeholder="Present"></div>
          </div>
        </div>
        <div class="field"><label>Bullet points — one per line, lead with a verb, add a number</label>
          <textarea rows="4" data-id="${e.id}" data-f="bulletsRaw" placeholder="Led the redesign of X, improving Y by 20%.">${esc(e.bulletsRaw)}</textarea>
        </div>
      </div>`).join("") + `<button class="add-row-btn" id="addExperience">+ Add experience</button>`;
    bindEntryTools("experience", draw);
    bindEntryFields("experience");
    document.getElementById("addExperience").addEventListener("click", ()=>{
      R.experience.push({id:uid(),role:"",company:"",location:"",start:"",end:"",bulletsRaw:""});
      draw(); renderPreview();
    });
  }
  draw();
}
function renderPanelEducation(){
  const wrap = document.getElementById("panel-education");
  function draw(){
    wrap.innerHTML = R.education.map(e=>`
      <div class="entry-card">
        <div class="entry-card-head">
          <span class="name">${esc(e.degree)||"New degree"}</span>
          <div class="entry-tools">
            <button data-act="up" data-id="${e.id}">↑</button><button data-act="down" data-id="${e.id}">↓</button><button data-act="del" data-id="${e.id}">✕</button>
          </div>
        </div>
        <div class="field"><label>Degree</label><input data-id="${e.id}" data-f="degree" value="${esc(e.degree)}" placeholder="B.Tech in Computer Science"></div>
        <div class="field"><label>School</label><input data-id="${e.id}" data-f="school" value="${esc(e.school)}" placeholder="University name"></div>
        <div class="field-row">
          <div class="field"><label>Location</label><input data-id="${e.id}" data-f="location" value="${esc(e.location)}" placeholder="City"></div>
          <div class="field-row" style="grid-template-columns:1fr 1fr;">
            <div class="field"><label>Start</label><input data-id="${e.id}" data-f="start" value="${esc(e.start)}" placeholder="2020"></div>
            <div class="field"><label>End</label><input data-id="${e.id}" data-f="end" value="${esc(e.end)}" placeholder="2024"></div>
          </div>
        </div>
        <div class="field"><label>Detail (GPA, honours, coursework)</label><input data-id="${e.id}" data-f="detail" value="${esc(e.detail)}" placeholder="CGPA 8.7 / 10"></div>
      </div>`).join("") + `<button class="add-row-btn" id="addEducation">+ Add education</button>`;
    bindEntryTools("education", draw);
    bindEntryFields("education");
    document.getElementById("addEducation").addEventListener("click", ()=>{
      R.education.push({id:uid(),degree:"",school:"",location:"",start:"",end:"",detail:""});
      draw(); renderPreview();
    });
  }
  draw();
}
function renderPanelSkills(){
  const wrap = document.getElementById("panel-skills");
  function draw(){
    wrap.innerHTML = R.skills.map(s=>`
      <div class="entry-card">
        <div class="entry-card-head"><span class="name">${esc(s.group)||"New group"}</span>
          <div class="entry-tools"><button data-act="up" data-id="${s.id}">↑</button><button data-act="down" data-id="${s.id}">↓</button><button data-act="del" data-id="${s.id}">✕</button></div>
        </div>
        <div class="field"><label>Group name</label><input data-id="${s.id}" data-f="group" value="${esc(s.group)}" placeholder="Languages & Frameworks"></div>
        <div class="field"><label>Skills (comma separated)</label><input data-id="${s.id}" data-f="items" value="${esc(s.items)}" placeholder="React, TypeScript, SQL"></div>
      </div>`).join("") + `<button class="add-row-btn" id="addSkill">+ Add skill group</button>`;
    bindEntryTools("skills", draw);
    bindEntryFields("skills");
    document.getElementById("addSkill").addEventListener("click", ()=>{
      R.skills.push({id:uid(),group:"",items:""}); draw(); renderPreview();
    });
  }
  draw();
}
function renderPanelProjects(){
  const wrap = document.getElementById("panel-projects");
  function draw(){
    wrap.innerHTML = R.projects.map(p=>`
      <div class="entry-card">
        <div class="entry-card-head"><span class="name">${esc(p.name)||"New project"}</span>
          <div class="entry-tools"><button data-act="up" data-id="${p.id}">↑</button><button data-act="down" data-id="${p.id}">↓</button><button data-act="del" data-id="${p.id}">✕</button></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Project name</label><input data-id="${p.id}" data-f="name" value="${esc(p.name)}"></div>
          <div class="field"><label>Link</label><input data-id="${p.id}" data-f="link" value="${esc(p.link)}" placeholder="github.com/you/project"></div>
        </div>
        <div class="field"><label>Description</label><textarea rows="2" data-id="${p.id}" data-f="desc">${esc(p.desc)}</textarea></div>
      </div>`).join("") + `<button class="add-row-btn" id="addProject">+ Add project</button>`;
    bindEntryTools("projects", draw);
    bindEntryFields("projects");
    document.getElementById("addProject").addEventListener("click", ()=>{
      R.projects.push({id:uid(),name:"",link:"",desc:""}); draw(); renderPreview();
    });
  }
  draw();
}
function renderPanelExtras(){
  const wrap = document.getElementById("panel-extras");
  function draw(){
    const certs = R.certifications.map(c=>`
      <div class="entry-card">
        <div class="entry-card-head"><span class="name">${esc(c.name)||"New certification"}</span>
          <div class="entry-tools"><button data-act="del" data-grp="certifications" data-id="${c.id}">✕</button></div></div>
        <div class="field-row">
          <div class="field"><label>Certification</label><input data-grp="certifications" data-id="${c.id}" data-f="name" value="${esc(c.name)}"></div>
          <div class="field"><label>Issuer</label><input data-grp="certifications" data-id="${c.id}" data-f="issuer" value="${esc(c.issuer)}"></div>
        </div>
        <div class="field"><label>Date</label><input data-grp="certifications" data-id="${c.id}" data-f="date" value="${esc(c.date)}" placeholder="2023"></div>
      </div>`).join("");
    const langs = R.languages.map(l=>`
      <div class="entry-card">
        <div class="entry-card-head"><span class="name">${esc(l.name)||"New language"}</span>
          <div class="entry-tools"><button data-act="del" data-grp="languages" data-id="${l.id}">✕</button></div></div>
        <div class="field-row">
          <div class="field"><label>Language</label><input data-grp="languages" data-id="${l.id}" data-f="name" value="${esc(l.name)}"></div>
          <div class="field"><label>Level</label><input data-grp="languages" data-id="${l.id}" data-f="level" value="${esc(l.level)}" placeholder="Fluent"></div>
        </div>
      </div>`).join("");
    const custom = R.custom.map(c=>`
      <div class="entry-card">
        <div class="entry-card-head"><span class="name">${esc(c.title)||"Custom section"}</span>
          <div class="entry-tools"><button data-act="del" data-grp="custom" data-id="${c.id}">✕</button></div></div>
        <div class="field"><label>Section title</label><input data-grp="custom" data-id="${c.id}" data-f="title" value="${esc(c.title)}" placeholder="Publications"></div>
        <div class="field"><label>Content</label><textarea rows="3" data-grp="custom" data-id="${c.id}" data-f="content">${esc(c.content)}</textarea></div>
      </div>`).join("");

    wrap.innerHTML = `
      <div style="font-size:12.5px;font-weight:700;margin-bottom:8px;">Certifications</div>
      ${certs}<button class="add-row-btn" id="addCert">+ Add certification</button>
      <div style="font-size:12.5px;font-weight:700;margin:20px 0 8px;">Languages</div>
      ${langs}<button class="add-row-btn" id="addLang">+ Add language</button>
      <div style="font-size:12.5px;font-weight:700;margin:20px 0 8px;">Custom sections</div>
      ${custom}<button class="add-row-btn" id="addCustom">+ Add custom section</button>
    `;
    bindEntryFieldsMulti(["certifications","languages","custom"]);
    wrap.querySelectorAll('[data-act="del"]').forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const grp = btn.dataset.grp;
        R[grp] = R[grp].filter(i=>i.id!==btn.dataset.id);
        draw(); renderPreview();
      });
    });
    document.getElementById("addCert").addEventListener("click", ()=>{ R.certifications.push({id:uid(),name:"",issuer:"",date:""}); draw(); renderPreview(); });
    document.getElementById("addLang").addEventListener("click", ()=>{ R.languages.push({id:uid(),name:"",level:""}); draw(); renderPreview(); });
    document.getElementById("addCustom").addEventListener("click", ()=>{ R.custom.push({id:uid(),title:"",content:""}); draw(); renderPreview(); });
  }
  draw();
}

function bindEntryTools(section, redraw){
  document.querySelectorAll(`#panel-${section} [data-act]`).forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const id = btn.dataset.id, act = btn.dataset.act;
      if(act==="del") R[section] = R[section].filter(i=>i.id!==id);
      if(act==="up") moveArrayItem(R[section], id, -1);
      if(act==="down") moveArrayItem(R[section], id, 1);
      redraw(); renderPreview();
    });
  });
}
function bindEntryFields(section){
  document.querySelectorAll(`#panel-${section} [data-f]`).forEach(input=>{
    input.addEventListener("input", ()=>{
      const item = findItem(section, input.dataset.id);
      if(item) item[input.dataset.f] = input.value;
      renderPreview();
    });
  });
}
function bindEntryFieldsMulti(sections){
  sections.forEach(sec=>{
    document.querySelectorAll(`#panel-extras [data-grp="${sec}"][data-f]`).forEach(input=>{
      input.addEventListener("input", ()=>{
        const item = R[sec].find(i=>i.id===input.dataset.id);
        if(item) item[input.dataset.f] = input.value;
        renderPreview();
      });
    });
  });
}

function renderPanelLayout(){
  const SECTION_LABELS = {summary:"Summary", experience:"Experience", education:"Education", projects:"Projects", custom:"Custom sections"};
  function draw(){
    document.getElementById("panel-layout").innerHTML = `
      <div style="font-size:12.5px;font-weight:700;margin-bottom:8px;">Quick presets</div>
      <div class="preset-row">
        <button class="preset-chip" data-preset="student">Student / Fresher</button>
        <button class="preset-chip" data-preset="pro">Experienced professional</button>
        <button class="preset-chip" data-preset="switcher">Career switcher</button>
      </div>

      <div style="font-size:12.5px;font-weight:700;margin-bottom:8px;">Accent colour</div>
      <div class="swatches" id="swatchRow"></div>

      <div style="font-size:12.5px;font-weight:700;margin:16px 0 8px;">Font pairing</div>
      <div class="fontpair-row" id="fontRow"></div>

      <div style="font-size:12.5px;font-weight:700;margin:20px 0 8px;">Section order (main column)</div>
      <div id="orderList"></div>
      <div class="hint" style="margin-bottom:14px;">Contact, skills, certifications and languages stay fixed at the top or side for every template.</div>

      <div style="font-size:12.5px;font-weight:700;margin-bottom:8px;">Show / hide sections</div>
      <div id="visList"></div>
    `;
    document.getElementById("swatchRow").innerHTML = ACCENTS.map(c=>
      `<button class="swatch ${c.toLowerCase()===R.accent.toLowerCase()?'active':''}" style="background:${c}" data-color="${c}" title="${c}"></button>`).join("");
    document.getElementById("fontRow").innerHTML = Object.entries(FONT_PAIRS).map(([k,label])=>
      `<button class="fontpair-btn ${k===R.fontPair?'active':''}" data-font="${k}">${label}</button>`).join("");
    document.getElementById("orderList").innerHTML = R.sectionOrder.map(k=>`
      <div class="section-order-item">
        <span>${SECTION_LABELS[k]}</span>
        <div class="entry-tools">
          <button data-act="up" data-key="${k}">↑</button><button data-act="down" data-key="${k}">↓</button>
        </div>
      </div>`).join("");
    document.getElementById("visList").innerHTML = Object.entries(R.sectionVisible).map(([k,v])=>`
      <div class="section-order-item">
        <span style="text-transform:capitalize;">${k}</span>
        <label class="toggle"><input type="checkbox" data-vis="${k}" ${v?"checked":""}><span class="track"></span></label>
      </div>`).join("");

    document.querySelectorAll(".swatch").forEach(sw=>sw.addEventListener("click", ()=>{ R.accent = sw.dataset.color; draw(); renderPreview(); }));
    document.querySelectorAll(".fontpair-btn").forEach(b=>b.addEventListener("click", ()=>{ R.fontPair = b.dataset.font; draw(); renderPreview(); }));
    document.querySelectorAll("#orderList [data-act]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const arr = R.sectionOrder, key = btn.dataset.key, i = arr.indexOf(key);
        const j = btn.dataset.act==="up" ? i-1 : i+1;
        if(j<0||j>=arr.length) return;
        [arr[i],arr[j]]=[arr[j],arr[i]];
        draw(); renderPreview();
      });
    });
    document.querySelectorAll("[data-vis]").forEach(chk=>{
      chk.addEventListener("change", ()=>{ R.sectionVisible[chk.dataset.vis] = chk.checked; renderPreview(); });
    });
    document.querySelectorAll(".preset-chip").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        if(btn.dataset.preset==="student") R.sectionOrder = ["education","projects","summary","experience","custom"];
        if(btn.dataset.preset==="pro") R.sectionOrder = ["summary","experience","education","projects","custom"];
        if(btn.dataset.preset==="switcher") R.sectionOrder = ["summary","projects","experience","education","custom"];
        draw(); renderPreview();
      });
    });
  }
  draw();
}

function renderPanelMatch(){
  document.getElementById("panel-match").innerHTML = `
    <div class="field">
      <label for="jdInput">Paste a job description</label>
      <textarea id="jdInput" class="jd-box" placeholder="Paste the responsibilities & requirements from a real listing here..."></textarea>
    </div>
    <button class="btn btn-primary btn-sm" id="analyzeBtn" style="width:100%;justify-content:center;">Analyze match</button>
    <div class="ats-results" id="atsResults">
      <div class="tip-box">Paste a job description above, then click "Analyze match" to see your keyword overlap and writing-quality score.</div>
    </div>
  `;
  document.getElementById("analyzeBtn").addEventListener("click", runATS);
}

function renderTemplateSwitch(){
  document.getElementById("tplSwitch").innerHTML = Object.entries(TEMPLATES).map(([key,t])=>
    `<button class="tpl-chip ${key===R.template?'active':''}" data-tpl="${key}">${t.label}</button>`).join("");
  document.querySelectorAll(".tpl-chip").forEach(chip=>{
    chip.addEventListener("click", ()=>{
      R.template = chip.dataset.tpl;
      R.accent = TEMPLATES[chip.dataset.tpl].accent;
      renderTemplateSwitch();
      renderPanelLayout();
      renderPreview();
    });
  });
}

function renderGallery(){
  const gallery = document.getElementById("templateGallery");
  gallery.innerHTML = Object.entries(TEMPLATES).map(([key,t])=>`
    <div class="template-card">
      <div class="mini-frame"><div class="resume-paper tmpl-${key}" id="mini-${key}"></div></div>
      <div class="template-meta">
        <h4>${t.label}</h4>
        <p>${t.tagline}</p>
        <button class="btn btn-primary btn-sm" data-start-tpl="${key}">Use this template</button>
      </div>
    </div>`).join("");

  Object.entries(TEMPLATES).forEach(([key,t])=>{
    const el = document.getElementById("mini-"+key);
    el.style.setProperty("--r-accent", t.accent);
    const savedTemplate = R.template, savedAccent = R.accent;
    R.template = key; R.accent = t.accent;
    el.innerHTML = buildResumeHTML();
    R.template = savedTemplate; R.accent = savedAccent;
  });

  gallery.querySelectorAll("[data-start-tpl]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      R.template = btn.dataset.startTpl;
      R.accent = TEMPLATES[btn.dataset.startTpl].accent;
      goToBuilder();
    });
  });
}

function goToBuilder(){
  document.getElementById("screen-landing").classList.remove("active");
  document.getElementById("screen-builder").classList.add("active");
  renderTemplateSwitch();
  renderTabs();
  renderPreview();
}
document.getElementById("ctaStart").addEventListener("click", goToBuilder);
document.getElementById("ctaStart2").addEventListener("click", goToBuilder);
document.getElementById("ctaTemplates").addEventListener("click", ()=>document.getElementById("templates").scrollIntoView({behavior:"smooth"}));
document.getElementById("btnBackHome").addEventListener("click", ()=>{
  document.getElementById("screen-builder").classList.remove("active");
  document.getElementById("screen-landing").classList.add("active");
});

function toggleTheme(root){
  const cur = root.getAttribute("data-theme");
  root.setAttribute("data-theme", cur==="dark" ? "light" : "dark");
}
document.getElementById("themeToggleLanding").addEventListener("click", (e)=>{
  toggleTheme(document.documentElement);
  e.target.textContent = document.documentElement.getAttribute("data-theme")==="dark" ? "☀️ Light" : "🌙 Dark";
});
document.getElementById("themeToggleApp").addEventListener("click", ()=>{
  const shell = document.getElementById("appShell");
  toggleTheme(shell);
});

let zoom = 0.7;
function applyZoom(){
  document.getElementById("resumePaperWrap").style.transform = `scale(${zoom})`;
  document.getElementById("resumePaperWrap").style.marginBottom = (1123*zoom - 1123) + "px";
  document.getElementById("zoomLabel").textContent = Math.round(zoom*100)+"%";
}
document.getElementById("zoomIn").addEventListener("click", ()=>{ zoom = Math.min(1.1, zoom+0.1); applyZoom(); });
document.getElementById("zoomOut").addEventListener("click", ()=>{ zoom = Math.max(0.35, zoom-0.1); applyZoom(); });

document.getElementById("mobileEditBtn").addEventListener("click", ()=>{
  document.getElementById("builderMain").classList.remove("show-preview");
  document.getElementById("mobileEditBtn").classList.add("active");
  document.getElementById("mobilePreviewBtn").classList.remove("active");
});
document.getElementById("mobilePreviewBtn").addEventListener("click", ()=>{
  document.getElementById("builderMain").classList.add("show-preview");
  document.getElementById("mobilePreviewBtn").classList.add("active");
  document.getElementById("mobileEditBtn").classList.remove("active");
});

document.getElementById("btnExport").addEventListener("click", ()=>{
  const blob = new Blob([JSON.stringify(R,null,2)], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = (R.personal.name || "resume").replace(/\s+/g,"-").toLowerCase() + "-ledgerline.json";
  document.body.appendChild(a); a.click(); a.remove();
});
document.getElementById("btnImport").addEventListener("click", ()=>document.getElementById("importFile").click());
document.getElementById("importFile").addEventListener("change", (e)=>{
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{
    try{
      const data = JSON.parse(reader.result);
      R = Object.assign(seedData(), data);
      ["experience","education","skills","projects","certifications","languages","custom"].forEach(sec=>{
        R[sec] = (R[sec]||[]).map(item => item.id ? item : Object.assign({id:uid()}, item));
      });
      renderTemplateSwitch(); renderTabs(); renderPreview();
    }catch(err){ alert("That file couldn't be read as Ledgerline resume data."); }
  };
  reader.readAsText(file);
  e.target.value = "";
});
document.getElementById("btnPrint").addEventListener("click", ()=>window.print());

renderGallery();
applyZoom();

/* ---------------------------- MOBILE NAV (landing) ---------------------------- */
const hamburgerBtn = document.getElementById("hamburgerBtn");
const mobileNavSheet = document.getElementById("mobileNavSheet");
if(hamburgerBtn){
  hamburgerBtn.addEventListener("click", ()=>{
    const open = mobileNavSheet.classList.toggle("open");
    hamburgerBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  mobileNavSheet.querySelectorAll("a").forEach(a=>{
    a.addEventListener("click", ()=>{
      mobileNavSheet.classList.remove("open");
      hamburgerBtn.setAttribute("aria-expanded","false");
    });
  });
}

/* ---------------------------- SCROLL REVEAL ---------------------------- */
if("IntersectionObserver" in window){
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      }
    });
  }, {threshold:0.15, rootMargin:"0px 0px -40px 0px"});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
}else{
  document.querySelectorAll(".reveal").forEach(el=>el.classList.add("in-view"));
}