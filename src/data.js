var IC={"home":"<path d=\"M3 11l9-8 9 8\"/><path d=\"M5 10v10h14V10\"/><path d=\"M10 20v-6h4v6\"/>","book":"<path d=\"M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2z\"/><path d=\"M12 6v14\"/>","cap":"<path d=\"M2 9l10-5 10 5-10 5z\"/><path d=\"M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5\"/><path d=\"M22 9v6\"/>","shield":"<path d=\"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z\"/><path d=\"M8.5 12l2.5 2.5 4.5-5\"/>","compass":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.5l-2 5-5 2 2-5z\"/>","pen":"<path d=\"M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19z\"/><path d=\"M14 7l3 3\"/>","palette":"<path d=\"M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2.2-.5-1.2.3-2.3 1.7-2.3H17a4 4 0 004-4c0-5-4-9.5-9-9.5z\"/><circle cx=\"7.5\" cy=\"11\" r=\"1\"/><circle cx=\"10\" cy=\"7\" r=\"1\"/><circle cx=\"15\" cy=\"7\" r=\"1\"/>","user":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/><path d=\"M6.5 18.5c1.5-2.5 3.2-3.5 5.5-3.5s4 1 5.5 3.5\"/>","mail":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M3 7l9 6 9-6\"/>","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/>","moon":"<path d=\"M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z\"/>"};
function svg(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+IC[n]+'</svg>'}
(function(){function g(cx,cy,ro,ri,n,w){var p='';for(var k=0;k<n;k++){var a=k*2*Math.PI/n,t=w,u=w*1.8;function P(r,an){return (cx+r*Math.cos(an)).toFixed(2)+' '+(cy+r*Math.sin(an)).toFixed(2)}p+=(k?'L':'M')+P(ri,a-u)+'L'+P(ro,a-t)+'L'+P(ro,a+t)+'L'+P(ri,a+u)+'L'+P(ri,a+2*Math.PI/n-u-0.0001)}return p+'Z'}
IC.gearhand='<path d="'+g(13.5,8,7,5.3,8,.2)+'"/>'+'<path d="'+g(13.5,8,3.2,2.3,6,.28)+'"/>'+'<rect x="1.5" y="15.5" width="3.5" height="6.5" rx=".8"/><path d="M5 17.2h5.2c1.2 0 2 .8 2 1.6s-.8 1.5-2 1.5H8.5"/><path d="M5 20.3l4 .8 4.5-1.4 3.2-2.1c.9-.6 1.9.4 1.2 1.2-1.6 2-3.9 3.2-6.4 3.7L5 22.4"/>'})();
IC.booklight='<circle cx="12" cy="6.2" r="3.8"/><path d="M10.4 10.4v1.6h3.2v-1.6"/><path d="M2.5 14.8c3.5-.8 6.5-.3 9.5 1.5 3-1.8 6-2.3 9.5-1.5V22c-3.5-.8-6.5-.3-9.5 1.5C9 21.7 6 21.2 2.5 22z"/><path d="M12 16.3v7"/>';
IC.robot='<rect x="5" y="8" width="14" height="11" rx="3.5"/><circle cx="9.5" cy="13" r="1.2" fill="currentColor"/><circle cx="14.5" cy="13" r="1.2" fill="currentColor"/><path d="M10 16.5h4"/><path d="M12 8V5"/><circle cx="12" cy="3.8" r="1.2"/><path d="M3 12v3M21 12v3"/>';
IC.boxdb='<path d="M1.5 6L7 3l5.5 3v6L7 15l-5.5-3z"/><path d="M1.5 6L7 9l5.5-3M7 9v6"/><ellipse cx="17.5" cy="13.5" rx="4" ry="1.7"/><path d="M13.5 13.5v6c0 1 1.8 1.7 4 1.7s4-.7 4-1.7v-6"/><path d="M13.5 17.5c0 1 1.8 1.7 4 1.7s4-.7 4-1.7"/>';
IC.penwave='<path d="M16.5 2.8l4.2 4.2L10.3 17.4l-4.6 1 1-4.6z"/><path d="M14 5.3l4.2 4.2"/><path d="M3 22c1.5-2 3 2 4.5 0s3 2 4.5 0 3 2 4.5 0 3 2 4.5 0"/>';
IC.roadmap='<circle cx="4" cy="4.5" r="3"/><path d="M3 3.2l2.4 1.3L3 5.8z" fill="currentColor"/><path d="M7 4.5h3M14 4.5h3.5a3.75 3.75 0 010 7.5H14M10 12H6.5a3.75 3.75 0 000 7.5H16"/><circle cx="12" cy="4.5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19.5" cy="19.5" r="3.5"/><circle cx="19.5" cy="19.5" r="1" fill="currentColor"/>';
IC.apps='<rect x="2.5" y="2.5" width="19" height="19" rx="4"/><rect x="6.5" y="6.5" width="4" height="4" rx="1.2"/><rect x="13.5" y="6.5" width="4" height="4" rx="1.2"/><rect x="6.5" y="13.5" width="4" height="4" rx="1.2"/><rect x="13.5" y="13.5" width="4" height="4" rx="1.2"/>';
var SECTIONS=[
 {id:'enablement',icon:'gearhand',rail:'Enablement',chip:'Enablement',title:'Enablement and Operations',intro:'How I would run product enablement for a team that talks to customers, and the tools that keep it running.',color:'#0f766e'},
 {id:'training',icon:'booklight',rail:'Training',chip:'Training',title:'Training',intro:'Courses I have designed and taught, with lesson plans, quizzes and scoring guides.',color:'#7c3aed'},
 {id:'test-automation',icon:'robot',rail:'Test Automation',chip:'Test Automation',title:'Test Automation',intro:'Browser, API, contract, performance, accessibility and AI-assisted testing, with a release gate and a live CI dashboard.',color:'#1d4ed8'},
 {id:'product',icon:'boxdb',rail:'Product',chip:'Product',title:'Product Management',intro:'Case studies that start with a problem, show the decisions and end with the numbers.',color:'#b45309'},
 {id:'apps',icon:'apps',rail:'Apps',chip:'Apps',title:'Apps',intro:'A home for small apps I build or direct.',color:'#0369a1',none:'The first apps will be added here soon.'},
 {id:'writing',icon:'penwave',rail:'Writing',chip:'Writing',title:'Writing',intro:'Plain-language samples, written for the reader who needs them.',color:'#be185d'},
 {id:'art',icon:'palette',rail:'Art',chip:'Art',title:'Art',intro:'Interactive art made with AI. Concept and direction are mine; code and sound by Claude.',color:'#374151'},
 {id:'roadmap',icon:'roadmap',rail:'Roadmap',chip:'Roadmap',title:'Roadmap',intro:'What I am building next, in the order I expect to do it.',color:'#475569'}
];
var P=[
 {s:'enablement',t:'Success Enablement Playbook',tags:[['Invented Product','b']],b:'Onboarding, release notes and troubleshooting guides, each with an owner and a review date.',shows:'Guides kept in Git',tools:'Markdown, GitHub Actions',a:'Open Playbook',u:'/enablement/playbook/'},
 {s:'enablement',t:'Release-to-Knowledge-Base Workflow',tags:[['Automation','b']],b:'A customer-facing change opens a review task for the enablement owner.',shows:'A change that triggers a review',tools:'GitHub Actions',a:'Open Workflow',u:'/enablement/release-to-kb/'},
 {s:'enablement',t:'Triage Simulator',tags:[['Live Site','g']],b:'Three practice scenarios: pick the right next step, then read why.',shows:'Practice before real cases',tools:'HTML, JavaScript',a:'Open Simulator',u:'https://rizvihiqrar.github.io/success-enablement-playbook/'},
 {s:'roadmap',g:'Next',t:'Training Operations Tools',tags:[['Coming Soon']],b:'Roster, intake, capacity and content-review tools for running training at scale.',shows:'Operations behind training',tools:'To be decided',soon:1},
 {s:'roadmap',g:'Next',t:'Moodle Course Build',tags:[['Coming Soon']],b:'A learning-management course, built end to end.',shows:'A full course in an LMS',tools:'Moodle',soon:1},
 {s:'training',t:'QA Automation Onboarding',tags:[['Course','g']],b:'Ten one-hour days from no code to a running Playwright test.',shows:'Plan, quiz, scoring guide',tools:'VS Code, Copilot, Playwright',a:'Open Course',u:'/training/qa-automation-onboarding/'},
 {s:'training',t:'Git for New Testers',tags:[['Course','g']],b:'Four 30-minute sessions from no version control to a pull request.',shows:'Sessions and quiz',tools:'Git',a:'Open Course',u:'/training/git-workflow-guide/'},
 {s:'training',t:'Jira for New Testers',tags:[['Course','g']],b:'Three sessions on writing tickets others can reproduce.',shows:'Sessions and quiz',tools:'Jira',a:'Open Course',u:'/training/jira-workflow-guide/'},
 {s:'test-automation',t:'Automation Platform',tags:[['Code'],['~3,300 Checks']],b:'38 test packages in one repo, a release gate and a dashboard that fills itself in from CI.',shows:'One gate across many test types',tools:'Playwright, Cypress, k6, JMeter',a:'Open on GitHub',u:'https://github.com/rizvihiqrar/qa-automation-platform'},
 {s:'test-automation',t:'Live CI Dashboard',tags:[['Live Data','g']],b:'Pass rates, run times and flaky counts per package, updated from every run on main.',shows:'Flaky tests found and named',tools:'GitHub Actions, JSON',a:'Open Dashboard',u:'https://rizvihiqrar.github.io/qa-automation-platform/'},
 {s:'test-automation',t:'CI/CD Pipeline',tags:[['Link Only']],b:'One five-stage pipeline written for three CI platforms.',shows:'Same pipeline, three platforms',tools:'GitHub Actions, GitLab CI, Azure DevOps',a:'Open on GitHub',u:'https://github.com/rizvihiqrar/cicd-pipeline-demo'},
 {s:'test-automation',t:'Program Management Pages',tags:[['Docs']],b:'Statement of work, document review and feedback synthesis, each with planted problems the tests catch.',shows:'5 of 5 planted problems caught',tools:'Node, test runner',a:'Open on GitHub',u:'https://github.com/rizvihiqrar/qa-automation-platform/tree/main/docs/program-management'},
 {s:'product',t:'Organizing Ideas',tags:[['Case Study','g']],b:'How a long idea list became a plan sized by effort.',shows:'Sizing and ordering decisions',tools:'Spreadsheet, tracker',a:'Open Case Study',u:'/product-management/organizing-ideas/'},
 {s:'product',t:'Testing Decisions',tags:[['Case Study','g']],b:'A risk-based way to choose the checks that matter most.',shows:'Risk ranking',tools:'Risk matrix',a:'Open Case Study',u:'/product-management/testing-decisions/'},
 {s:'product',t:'Triaging Tickets',tags:[['Case Study','g']],b:'Sorting rejected tickets into causes and fixes.',shows:'Causes counted, fixes chosen',tools:'Ticket data',a:'Open Case Study',u:'/product-management/triaging-tickets/'},
 {s:'product',t:'Changes to Release Notes',tags:[['Case Study','g']],b:'Which changes in a release does a customer need to hear about, and how?',shows:'One question decides',tools:'Brief template',a:'Open Case Study',u:'/product-management/changes-to-release-notes/'},
 {s:'roadmap',g:'Next',t:'Coordinator Tools',tags:[['Coming Soon']],b:'Small tools for project coordination and technical PM work.',shows:'Coordination made lighter',tools:'To be decided',soon:1},
 {s:'writing',t:'One Change, Three Readers',tags:[['Sample','g']],b:'One product change written for a customer, a support agent and a manager.',shows:'The same facts, shaped for each reader',tools:'Markdown',a:'Read Sample',u:'/writing/reminder-snooze/'},
 {s:'art',t:'Lost Tones',tags:[['Interactive']],b:'84 made-up phones from a 1983 brick to a folding phone. Tap one and it rings its own ringtone.',shows:'A quiet gallery wall',tools:'HTML, sound from plain waves',a:'Open Lost Tones',u:'https://rizvihiqrar.github.io/iqrar-ai-art/lost-tones/'},
 {s:'art',t:'Windows Hum',tags:[['Interactive']],b:'A paper-cut Toronto skyline that lives through a day. At night each lit window hums one note of a lullaby.',shows:'A skyline that sings',tools:'HTML, sound from plain waves',a:'Open Windows Hum',u:'https://rizvihiqrar.github.io/iqrar-ai-art/hum-of-windows/'}
];
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* animated card thumbnails: a small window that plays a short loop, like the training portfolio previews */
var TH=(function(){
 function win(title,inner){return '<svg viewBox="0 0 600 315" aria-hidden="true" focusable="false"><rect class="panel" x="16" y="16" width="568" height="283" rx="10"/><path class="bar" d="M16 26a10 10 0 0110-10h548a10 10 0 0110 10v14H16z"/><circle cx="32" cy="28" r="4" fill="#ff5f57"/><circle cx="46" cy="28" r="4" fill="#febc2e"/><circle cx="60" cy="28" r="4" fill="#28c840"/><text class="dimt" x="300" y="31" text-anchor="middle" font-size="9">'+esc(title)+'</text>'+inner+'</svg>'}
 function t(x,y,txt,cls,size,extra){return '<text class="'+cls+'" x="'+x+'" y="'+y+'" font-size="'+(size||12)+'" '+(extra||'')+'>'+esc(txt)+'</text>'}
 function rv(d,inner){return '<g class="rv" style="--t:'+d+'s">'+inner+'</g>'}
 function pop(d,inner){return '<g class="a pop" style="--t:'+d+'s">'+inner+'</g>'}
 function chk(cx,cy,r,d){return pop(d,'<circle class="gr" cx="'+cx+'" cy="'+cy+'" r="'+r+'"/><path class="ck" d="M'+(cx-r*.5)+' '+cy+' l'+(r*.4)+' '+(r*.45)+' l'+(r*.75)+' '+(-r*.85)+'"/>')}
 function chip(cx,y,w,txt,d){return pop(d,'<rect class="chip-ok" x="'+(cx-w/2)+'" y="'+y+'" width="'+w+'" height="26" rx="13"/>'+t(cx,y+17,txt,'okt',12,'text-anchor="middle" font-weight="600"'))}

 var F={
  code:function(o){var i,s='';for(i=0;i<o.lines.length;i++)s+=rv(.3+i*.4,t(40,76+i*24,o.lines[i],'ink mono',11.5));
   var y0=76+o.lines.length*24+8;
   s+='<path d="M16 '+y0+'h568v273H16z" fill="none"/><rect x="16" y="'+(y0+6)+'" width="568" height="'+(299-y0-6)+'" fill="#0f1a2a"/><path d="M16 290v-1h568v1a10 10 0 01-10 10H26a10 10 0 01-10-10z" fill="#0f1a2a"/>';
   s+=rv(.3+o.lines.length*.4+.3,t(40,y0+34,'$ '+o.cmd,'mono',12,'fill="#e8eaee"'))+pop(.3+o.lines.length*.4+1.2,t(40,y0+58,'✓ '+o.res,'mono',12,'fill="#4ade80"'));
   return win(o.file,s)},
  bars:function(o){var s='',i;for(i=0;i<o.rows.length;i++){var y=72+i*52;s+=rv(.2+i*.3,t(40,y+10,o.rows[i],'ink mono',11.5))+'<rect class="ln" x="230" y="'+y+'" width="260" height="12" rx="6"/><rect class="gr fill" style="--t:'+(.5+i*.5)+'s" x="230" y="'+y+'" width="260" height="12" rx="6"/>'+chk(530,y+6,11,1.3+i*.5)}
   return win(o.file,s)},
  pipe:function(o){var s='',i,n=o.st.length,w=92,g=(520-n*w)/(n-1);for(i=0;i<n;i++){var x=40+i*(w+g);
    if(i)s+='<path class="ln2" d="M'+(x-g)+' 150H'+x+'"/>';
    s+='<rect class="cell" style="animation:ok .4s '+(.4+i*.7)+'s both" x="'+x+'" y="122" width="'+w+'" height="56" rx="10"/>'+rv(.4+i*.7,t(x+w/2,155,o.st[i],'cardt',12,'text-anchor="middle" font-weight="600"'))}
   s+=chip(300,222,160,o.done,.4+n*.7+.2);return win(o.file,s)},
  docs:function(o){var s='',i;for(i=0;i<3;i++){var x=40+i*180;s+='<g class="a drop" style="--t:'+(.3+i*.5)+'s"><rect class="panel2" x="'+x+'" y="66" width="164" height="170" rx="10"/>'+t(x+14,94,o.t[i],'ink',12.5,'font-weight="600"')+'<rect class="ln" x="'+(x+14)+'" y="110" width="120" height="6" rx="3"/><rect class="ln" x="'+(x+14)+'" y="126" width="96" height="6" rx="3"/><rect class="ln" x="'+(x+14)+'" y="142" width="110" height="6" rx="3"/></g>'+chk(x+142,214,12,1.9+i*.4)}
   s+=chip(300,250,130,o.done,3.4);return win(o.file,s)},
  flow:function(o){var s='',i,xs=[44,226,408];for(i=0;i<3;i++){s+='<rect class="cell" style="animation:ok .4s '+(.4+i*1.1)+'s both" x="'+xs[i]+'" y="116" width="148" height="64" rx="10"/>'+rv(.4+i*1.1,t(xs[i]+74,152,o.n[i],'cardt',12,'text-anchor="middle" font-weight="600"'));if(i)s+='<path class="ln2" d="M'+(xs[i]-34)+' 148H'+(xs[i]-6)+'"/>'}
   s+='<circle class="dot" cx="48" cy="204" r="6"/>'+chip(300,234,170,o.done,3.6);return win(o.file,s)},
  quiz:function(o){var s=t(40,70,o.title,'ink',14,'font-weight="600"'),i;for(i=0;i<3;i++){var y=100+i*50;s+='<rect class="ln" x="40" y="'+y+'" width="'+(300-i*30)+'" height="9" rx="4.5"/><circle class="ring" cx="520" cy="'+(y+5)+'" r="14"/>'+chk(520,y+5,14,.9+i*.7)}
   s+=chip(470,60,150,o.done,3.2);return win(o.file,s)},
  outline:function(o){var s='',i;for(i=0;i<4;i++){var y=70+i*52;s+=rv(.2+i*.5,'<circle class="ring" cx="52" cy="'+(y+8)+'" r="14"/>'+t(52,y+13,String(i+1),'ink',12,'text-anchor="middle" font-weight="600"')+'<rect class="ln" x="84" y="'+y+'" width="'+(260-i*20)+'" height="8" rx="4"/><rect class="ln" x="84" y="'+(y+16)+'" width="'+(180-i*10)+'" height="6" rx="3"/>')+'<rect class="gr fill" style="--t:'+(.6+i*.5)+'s" x="420" y="'+(y+4)+'" width="130" height="10" rx="5"/><rect class="ln" x="420" y="'+(y+4)+'" width="130" height="10" rx="5" style="fill:none;stroke:var(--border)"/>'}
   return win(o.file,s)},
  sort:function(o){var s='',L=['S','M','L'],dx=[124,124,-248],i;for(i=0;i<3;i++){var x=54+i*168;s+='<g class="a slide1" style="--dx:'+(dx[i]*1.35)+'px;--t:1.2s"><rect class="panel2" x="'+x+'" y="76" width="150" height="150" rx="12"/>'+t(x+18,118,L[i],'ink',30,'font-weight="700"')+'<rect class="ln" x="'+(x+18)+'" y="138" width="100" height="7" rx="3.5"/><rect class="ln" x="'+(x+18)+'" y="156" width="'+(70+i*10)+'" height="7" rx="3.5"/></g>'}
   s+=chip(300,250,170,o.done,2.8);return win(o.file,s)},
  grid:function(o){var s='',q=[[110,70],[310,70],[110,166],[310,166]],i;for(i=0;i<4;i++)s+='<rect class="panel2" x="'+q[i][0]+'" y="'+q[i][1]+'" width="188" height="88" rx="10"/>';
   s+=t(300,285,'Likelihood','dimt',11,'text-anchor="middle"')+t(60,160,'Impact','dimt',11,'transform="rotate(-90 60 160)" text-anchor="middle"');
   var d=[[150,190],[240,210],[160,110],[390,200]];for(i=0;i<d.length;i++)s+=pop(.5+i*.4,'<circle class="dim-dot" cx="'+d[i][0]+'" cy="'+d[i][1]+'" r="9"/>');
   s+=pop(2.4,'<circle class="gr" cx="400" cy="108" r="12"/><path class="ck" d="M394 108 l4 5 l8 -10"/>')+chip(404,138,110,o.done,3,'');return win(o.file,s)},
  bins:function(o){var s='',i,x=[44,226,408];for(i=0;i<3;i++){s+='<rect class="panel2" x="'+x[i]+'" y="70" width="148" height="190" rx="10"/>'+t(x[i]+74,96,o.cols[i],'ink',12,'text-anchor="middle" font-weight="600"');
    var j;for(j=0;j<2;j++)s+='<g class="a drop" style="--t:'+(.4+i*.5+j*.7)+'s"><rect class="tk" x="'+(x[i]+14)+'" y="'+(112+j*52)+'" width="120" height="40" rx="8"/><rect class="ln" x="'+(x[i]+24)+'" y="'+(124+j*52)+'" width="80" height="6" rx="3"/><rect class="ln" x="'+(x[i]+24)+'" y="'+(136+j*52)+'" width="56" height="6" rx="3"/></g>'}
   return win(o.file,s)},
  write:function(o){var s=rv(.1,'<rect class="hd" x="44" y="66" width="170" height="14" rx="7"/>'),L=[500,450,490,360,430],i;for(i=0;i<L.length;i++)s+='<path class="wr" style="--t:'+(.4+i*.6)+'s;--len:'+L[i]+'" d="M44 '+(106+i*30)+'H'+(44+L[i]*.98)+'"/>';
   s+='<rect class="cursor" x="410" y="226" width="3" height="18" rx="1.5"/>';return win(o.file,s)},
  phones:function(o){var s='',i;for(i=0;i<5;i++){var x=70+i*104,y=i%2?150:80;s+='<rect class="panel2" x="'+x+'" y="'+y+'" width="62" height="100" rx="10"/><rect class="scr a lit" style="--t:'+(.4+i*.6)+'s" x="'+(x+7)+'" y="'+(y+10)+'" width="48" height="70" rx="5"/>'+pop(.6+i*.6,t(x+31,y-6,i%2?'♫':'♪','note',20,'text-anchor="middle"'))}
   return win(o.file,s)},
  skyline:function(o){var s='',i,j,B=[[40,150,90],[140,110,80],[230,170,70],[310,120,90],[410,160,70],[490,100,80]];
   for(i=0;i<B.length;i++){var b=B[i];s+='<rect class="panel2" x="'+b[0]+'" y="'+(260-b[1]+20)+'" width="'+b[2]+'" height="'+(b[1]-20)+'" rx="3"/>';
    for(j=0;j<6;j++){var wx=b[0]+12+(j%3)*Math.floor((b[2]-24)/3),wy=260-b[1]+36+Math.floor(j/3)*30;s+='<rect class="scr a lit" style="--t:'+(.4+((i*6+j)*.37)%3.2)+'s" x="'+wx+'" y="'+wy+'" width="14" height="16" rx="2"/>'}}
   s+='<rect class="panel2" x="292" y="60" width="6" height="140"/><ellipse class="scr" cx="295" cy="110" rx="13" ry="6"/>'+pop(1.4,t(330,92,'♪','note',20))+pop(2.6,t(262,80,'♪','note',16));
   return win(o.file,s+t(300,282,o.t,'dimt',12,'text-anchor="middle"'))},
  soon:function(o){return '<svg viewBox="0 0 600 315" aria-hidden="true" focusable="false"><rect x="16" y="16" width="568" height="283" rx="10" fill="none" stroke="var(--border)" stroke-width="2" stroke-dasharray="8 8"/>'+t(300,164,'Coming Soon','dimt',20,'text-anchor="middle" font-weight="600"')+t(300,190,o.t,'dimt',12,'text-anchor="middle"')+'</svg>'}
 };
 return F;
})();
var THUMBS={
 'Success Enablement Playbook':['docs',{file:'playbook/',t:['Onboarding','Release notes','Troubleshooting'],done:'All reviewed'}],
 'Triage Simulator':['quiz',{file:'triage practice',title:'Next step?',done:'Reason shown'}],
 'Release-to-Knowledge-Base Workflow':['flow',{file:'release-to-kb.yml',n:['PR merged','Label added','Review issue'],done:'Owner notified'}],
 'Training Operations Tools':['soon',{t:'Training operations'}],
 'QA Automation Onboarding':['outline',{file:'course outline'}],
 'Git for New Testers':['flow',{file:'git practice',n:['Branch','Commit','Pull request'],done:'Reviewed'}],
 'Jira for New Testers':['flow',{file:'bug ticket',n:['To do','In progress','Done'],done:'Reproducible'}],
 'Moodle Course Build':['soon',{t:'Moodle course'}],
 'Automation Platform':['code',{file:'login.spec.ts',lines:["// Test: a user can sign in","test('user can sign in', async ({ page }) => {","  await page.goto('/login');","  await expect(page.getByText('Dashboard')).toBeVisible();","});"],cmd:'npx playwright test',res:'1 passed'}],
 'Live CI Dashboard':['bars',{file:'ci dashboard',rows:['a11y-aoda-audit','ai-test-generator','banking-api-ui','contract-testing-demo']}],
 'CI/CD Pipeline':['pipe',{file:'ci-cd.yml',st:['Lint','Unit','Integration','Build','Deploy'],done:'Deployed'}],
 'Program Management Pages':['docs',{file:'docs/program-management',t:['Statement of work','Document review','Feedback themes'],done:'Problems caught'}],
 'Organizing Ideas':['sort',{file:'ideas plan',done:'Smallest first'}],
 'Testing Decisions':['grid',{file:'risk matrix',done:'Test first'}],
 'Changes to Release Notes':['flow',{file:'change-brief',n:['Release notes','Customer acts?','Brief'],done:'Actions first'}],
 'Triaging Tickets':['bins',{file:'ticket triage',cols:['Unclear','Duplicate','Out of scope']}],
 'Coordinator Tools':['soon',{t:'Coordinator tools'}],
 'One Change, Three Readers':['docs',{file:'reminder-snooze.md',t:['Customer','Support agent','Manager'],done:'Same facts'}],
 'Lost Tones':['phones',{file:'lost-tones'}],
 'Windows Hum':['skyline',{file:'hum-of-windows',t:'Toronto at night'}]
};
function thumb(title){var d=THUMBS[title];return d?'<div class="thumb">'+TH[d[0]](d[1])+'</div>':''}

var WHY={"One Change, Three Readers":"Each reader gets what they need to act on, without the rest.","QA Automation Onboarding":"A tester who has never written code gets to a first running test.","Git for New Testers":"Eight commands are enough to save, branch, share and fix a conflict.","Jira for New Testers":"A ticket another person can reproduce saves a round of questions.","Triage Simulator":"New hires practise the common problems before their first real cases.","Organizing Ideas":"One person with far more ideas than time got an order to build in.","Testing Decisions":"Time was fixed, so the order of checks, and what to tell the decider, was written down.","Triaging Tickets":"A rejected ticket gets one question, so its fix has an owner.","Changes to Release Notes":"Customers hear about the changes they must act on first.","Success Enablement Playbook":"A guide with an owner and a review date cannot quietly go stale.","Release-to-Knowledge-Base Workflow":"Customer-facing changes stop depending on someone remembering to update the guide.","Automation Platform":"One gate decides whether a release is safe, across every kind of test.","Live CI Dashboard":"Flaky tests get found and named instead of being re-run until they pass.","CI/CD Pipeline":"The same release checks run whichever CI platform a team uses.","Program Management Pages":"Planted problems show the tests catch real mistakes.","Lost Tones":"An abstract idea made into something anyone can tap and hear.","Windows Hum":"A concept I directed, built with Claude and checked by running it."};
var ONE={'One Change, Three Readers':'A product change for a customer, an agent and a manager.','QA Automation Onboarding':'From no code to a running test in ten days.','Git for New Testers':'Version control, from nothing to a pull request.','Jira for New Testers':'Tickets that others can reproduce.','Triage Simulator':'Practise choosing the next step, then see why.','Organizing Ideas':'How a long idea list became a plan sized by effort.','Testing Decisions':'What to test first when time is fixed.','Triaging Tickets':'Whose job is the fix when a ticket is rejected?','Changes to Release Notes':'Which changes does a customer need to hear about?','Windows Hum':'A skyline whose lit windows hum a lullaby.','Success Enablement Playbook':'Guides kept in Git, reviewed on a schedule.','Release-to-Knowledge-Base Workflow':'A product change opens a review task for the guide owner.','Training Operations Tools':'Tools for running training at scale.','Moodle Course Build':'A course built end to end in an LMS.','Automation Platform':'38 test packages behind one release gate.','Live CI Dashboard':'Pass rates and flaky tests, updated from every run.','CI/CD Pipeline':'One five-stage pipeline on three CI platforms.','Program Management Pages':'Planted problems in documents that the tests catch.','Coordinator Tools':'Small tools for project coordination.','Lost Tones':'84 phones that each ring their own ringtone.'};
