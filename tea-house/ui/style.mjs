export const css=`
@font-face{font-family:"Archive Condensed";src:url("/fonts/archive-condensed.otf") format("opentype");font-weight:400;font-style:normal;font-display:swap}
:root{color-scheme:dark;--night:#101a20;--ink:#17262d;--deep:#0e1923;--paper:#e9e1ce;--copy:#c5cdc8;--soft:#9fafa9;--amber:#e4a363;--gold:#cc995f;--cyan:#8fc2c3;--rule:#3e5255;--serif:Georgia,"Times New Roman",serif;--body:"Arial Narrow","Helvetica Neue",Arial,sans-serif;--display:"Archive Condensed",var(--body)}
*{box-sizing:border-box}
html{scroll-padding-top:18px;overflow-wrap:anywhere}
body{margin:0;min-height:100vh;background:radial-gradient(at 80% 0,#2e41404d,transparent 45%),var(--night);color:var(--copy);font:16px/1.6 var(--body);-webkit-font-smoothing:antialiased}
[hidden]{display:none!important}
h1,h2,h3,p,figure,fieldset,form{margin:0}
h1,h2,h3{color:var(--paper);font-family:var(--serif);font-weight:400;line-height:1.19;text-wrap:balance}
h1{font-size:clamp(2.3rem,4vw,3.65rem);letter-spacing:-.035em}
h2{font-size:1.9rem}
h3{font-size:1.3rem}
a{color:var(--amber);text-underline-offset:.24em;text-decoration-thickness:1px}
a:hover{color:var(--paper)}
a:focus-visible,button:focus-visible,summary:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible,.stream:focus-visible{outline:2px solid var(--amber);outline-offset:3px}
button,.button,input,textarea,select{font:inherit;color:inherit;border-radius:5px}
button,.button{display:inline-flex;gap:8px;align-items:center;justify-content:center;min-height:40px;line-height:1.25;padding:9px 15px;border:1px solid #677e80;background:#1c333c;color:var(--paper);cursor:pointer;text-decoration:none;font-size:14px;touch-action:manipulation}
button:hover,.button:hover{border-color:var(--amber);background:#27414b}
button:disabled{opacity:.62;cursor:wait}
.primary{color:#132027;font-weight:600;letter-spacing:.03em;border:1px solid var(--amber);background:var(--amber);border-radius:3px}
.primary:hover{color:#132027;background:#f4ba7f}
.tiny,.bare{min-height:34px;padding:4px 9px;color:var(--amber);font-size:13px;background:transparent;border-color:#516b70}
.bare{border-color:transparent}
input,textarea,select{width:100%;background:var(--deep);border:1px solid #53696f;padding:11px 12px;min-width:0;line-height:1.5}
input::placeholder,textarea::placeholder{color:var(--soft);opacity:1}
textarea{resize:vertical;display:block}
select{padding-right:22px}
fieldset{padding:12px;border-radius:5px;border:1px solid var(--rule)}
legend{font-weight:600;font-size:14px;color:var(--soft)}
label.check{display:block;padding:5px 0}
label.check input{width:auto;margin-right:10px;accent-color:var(--amber)}
small{font:13px/1.6 var(--body);color:var(--soft)}
summary,.link,.add{cursor:pointer;display:flex;gap:9px;align-items:center;min-height:40px;color:var(--amber);font-size:14px;font-weight:530;text-decoration:none}
summary{list-style:none;padding:10px 0;justify-content:flex-start}
summary::-webkit-details-marker{display:none}
summary:after{content:'+';margin-left:auto;font-size:19px;font-weight:400;line-height:1}
details[open]>summary:after{content:'−'}
summary:hover,.link:hover,.add:hover{color:var(--paper)}
details[open]>summary{color:var(--paper)}
details[open]{padding-bottom:12px}
details[open]>details{margin-top:4px}
details+details{border-top:1px solid var(--rule)}
.inline{display:inline-flex}
.row,.actions,.downloads,.postrow{display:flex;flex-wrap:wrap;align-items:center;gap:11px}
.field,.stack{display:grid;gap:6px;font-size:14px;line-height:1.55}
.field input,.field select,.field textarea{font-size:16px}
.field+.field,.field+button{margin-top:9px}
.stack{gap:14px}
.stack .field+.field{margin-top:0}
.mark,.ico{flex-shrink:0;vertical-align:middle;display:inline-block}
.ico{width:17px;height:17px}
.mark{color:var(--amber)}
.primary .mark{color:inherit;width:23px;height:23px}
.wrap{width:min(1332px,100% - 108px);margin:auto}
.skip{position:fixed;left:12px;top:-200px;padding:10px 22px;background:var(--deep);z-index:8}
.skip:focus{top:10px}
.mast{padding-top:20px}
.mastin,.brand,.tools,.mast nav,.base{display:flex;align-items:center;gap:24px}
.mastin{min-height:100px;gap:25px;padding:15px 18px;border-block:1px solid var(--rule)}
.mast a,.base a{font-size:14px;color:var(--copy);text-decoration:none}
.brand-links{display:flex;align-items:center;gap:16px}
.mast .school-home{display:grid;align-items:center;min-height:44px;min-width:40px;color:var(--amber);letter-spacing:2.7px}
.school-home .seal{font:38px var(--serif);padding-right:14px;border-right:1px solid #67716b}
.mast .brand{color:var(--paper);font:400 27px/1.15 var(--display);gap:10px;letter-spacing:.1em;flex-shrink:0;text-transform:uppercase;white-space:nowrap}
.brand .mark{width:36px}
.mast nav{gap:clamp(12px,2vw,26px);margin-left:auto;padding-inline:3px}
.mast nav a{display:grid;place-items:center;min-height:44px;padding:11px 2px;border-bottom:2px solid transparent;color:#bcc7bf;font:400 16px/1.3 var(--display);letter-spacing:.07em;text-transform:uppercase}
.mast nav .current{border-bottom-color:var(--cyan);color:var(--paper)}
.mast a:hover,.base a:hover{color:var(--amber)}
.outbound{height:.95em;width:.95em;vertical-align:-.04em}
.tools{gap:18px}
.tools .who{border-left:1px solid var(--rule);padding-left:16px;font-size:14px;color:var(--cyan);max-width:170px}
.mast .signin{padding:6px 14px;border:1px solid #996d41;border-radius:5px;color:var(--amber)}
.base{border-top:1px solid var(--rule);justify-content:space-between;flex-wrap:wrap;padding:23px 0 42px;margin-top:40px}
.base a{font-size:13px;color:var(--soft)}
.notice,.toast{background:#203137;border:1px solid var(--amber);padding:15px 20px;margin:18px auto;color:var(--paper);border-radius:6px;white-space:pre-line}
#welcome-cards{max-width:48rem;margin:1.5rem auto}#welcome-cards h1{font-size:2rem}.invite{border-top:1px solid var(--rule);margin-top:1.4rem;padding-top:1.1rem}.invite .pair{overflow-wrap:anywhere;margin:.6rem 0}.invite summary{font-size:.9rem}.invite .secret{font-size:.95rem}.secret{display:block;word-break:break-all;user-select:all;color:var(--amber);font-size:1.1rem}
.toast{position:fixed;bottom:16px;right:4vw;max-width:min(500px,92vw);box-shadow:0 16px 45px #0006;z-index:20}
.kicker,.group>h3{font:600 11px/1.4 var(--body);letter-spacing:.15em;text-transform:uppercase;color:var(--amber);text-decoration:none}
.welcome{position:relative;display:grid;grid-template-columns:39% 61%;align-items:center;border:1px solid #67726a;overflow:hidden;background:#142329;margin:30px auto}
.intro{padding:24px clamp(24px,3vw,48px);padding-right:0}
.illustrated .intro .kicker{display:inline-block;border-left:3px solid var(--amber);color:#edb278;background:#a7623826;padding:6px 11px;letter-spacing:.13em}
.intro h1{margin-top:15px;font-size:clamp(42px,4vw,58px);font-weight:400;letter-spacing:-.045em;line-height:1.04}
.intro p{font:17px/1.65 var(--serif);color:#c5d0c8;margin-top:12px}
.intro .row{margin-top:23px;gap:24px}
.sign{border-left:2px solid var(--amber);padding:5px 12px;font-size:14px;color:#ffe0aa;margin-top:18px}
.sign .ico{margin-right:8px}
.scene{position:relative;height:100%;min-height:250px;aspect-ratio:unset}
.scene figure{width:100%;height:100%;aspect-ratio:2.54}
.hall{display:block;width:100%;height:100%;object-fit:cover}
.scene:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#142329 0%,#14232966 7%,transparent 21%);pointer-events:none}
#cat-button{position:absolute;inset:0;width:100%;height:100%;background:none;border:0;cursor:help;z-index:1}
#cat-button:focus-visible{outline-offset:-4px}
.cat{transform:translateY(68px);transition:transform .42s cubic-bezier(.25,.85,.51,1.4)}
.awake .cat{transform:translateY(0)}
#purr{position:absolute;right:18px;bottom:12px;font:italic 15px var(--serif);color:#fff3d7;background:#131b18db;border:1px solid #a0805e;border-radius:4px;padding:5px 9px;pointer-events:none}
@media(prefers-reduced-motion:no-preference){
.wisp{animation:waft 4.5s infinite ease-in-out}
.wisp.two{animation-delay:-2.3s;animation-duration:5.4s}
.glow{animation:warm 5.3s infinite alternate ease-in-out}
.curl{animation:vapor 6s infinite ease-in-out}
@keyframes waft{0%,100%{opacity:.1;transform:translate(-2px,1px) scale(.9,.8)}45%{opacity:.65;transform:translate(2px,-4px) scale(-1,1.1)}}
@keyframes warm{0%{opacity:.65}100%{opacity:1}}
@keyframes vapor{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px);opacity:.74}}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
.keyline{height:28px}
.layout{display:grid;grid-template-columns:minmax(178px,.85fr) minmax(0,2.75fr) minmax(226px,1.1fr);gap:clamp(16px,2vw,30px);align-items:start}
.layout>*{min-width:0}
.rail{padding:14px 0 10px}
.directory>h2{font-size:24px}
.group{margin-top:20px}
.group>h3{color:var(--soft);font-size:11px;letter-spacing:.1em;margin-bottom:7px}
.room{display:grid;gap:2px;border-left:2px solid transparent;text-decoration:none;color:var(--copy);padding:8px 10px;font-size:15px}
.room:hover{background:#203137}
.room.active{border-left-color:var(--cyan);background:#243941;color:var(--paper);border-radius:0 4px 4px 0}
.room small{font-size:12px}
.room span .ico{width:13px;height:13px;margin-right:6px}
.room i{display:inline-block;background:var(--cyan);width:6px;height:6px;margin:0 5px 2px 0;border-radius:50%}
.add,#past{margin-top:15px;border-top:1px solid var(--rule);padding-top:8px}
.mobile-rail,.quicktools{display:none}
.quicktools{justify-content:space-around;gap:8px;flex-wrap:wrap;padding:6px 12px;border-bottom:1px solid var(--rule)}
.quicktools a{text-decoration:none;display:flex;align-items:center;min-height:34px;gap:6px;font-size:14px}
.quicktools button{display:none}
.shelf{padding-top:3px}
.shelf>details,.shelf>.cup{border-bottom:1px solid var(--rule)}
.shelf>details+details{border-top:0}
.shelf summary,.cup summary{color:var(--paper);font:19px/1.27 var(--serif);padding:16px 0}
.shelf summary:after,.cup summary:after{font-family:var(--body);font-size:16px;color:var(--soft)}
.shelf summary .ico,.cup summary .mark{width:20px;height:20px;color:var(--amber)}
.shelf details details summary,.shelf .file form{font:14px var(--body)}
.shelf p,.tea-in{font-size:14px;margin-bottom:9px}
.pour,.person{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;padding:9px 0}
.pour{border-top:1px solid var(--rule);align-items:flex-start}
.pour small{display:block;margin-top:3px}
.pour strong{color:var(--paper)}
.person small{flex-shrink:0}
.person+.person{border-top:1px solid var(--rule)}
.actions{gap:6px;margin-top:6px}
.downloads a{font-size:14px}
.table{border:1px solid var(--rule);background:var(--ink);border-radius:8px;box-shadow:0 5px 25px #07151344;overflow:hidden}
.tablehead{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--rule);padding:22px 24px 19px}
.tablehead .kicker{font-size:11px;color:var(--cyan);letter-spacing:.12em}
.tablehead h2{margin:5px 0 1px}
.tablehead small{font-size:12px}
.refresh{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:5px 8px;font-size:12px;color:var(--cyan);max-width:57%}
.refresh button{white-space:nowrap}
.refresh a{display:inline-grid;align-items:center;justify-items:center;width:34px;height:34px;color:var(--soft)}
.refresh a:hover{color:var(--amber)}
#projector section{padding:18px;background:var(--deep)}
#projector img,#projector video{max-height:52vh;object-fit:contain}
.stream{max-height:clamp(330px,59vh,820px);overscroll-behavior:contain;overflow:auto;scrollbar-width:thin;scrollbar-color:#526d74 transparent;padding:0 24px}
.stream:focus-visible{outline-offset:-3px}
.day{display:flex;align-items:center;gap:10px;padding-top:13px;font-size:12px;color:var(--soft);font-variant-numeric:tabular-nums}
.day:before,.day:after{content:"";flex:1;height:1px;background:var(--rule)}
.older{display:block;text-align:center;padding:12px 0;font-size:14px}
.message{padding:17px 0 13px}
.message+.message{border-top:1px solid #b1c5c71c}
.message:target{background:#493b2777}
.message>header,.message>footer{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap}
.message>header{margin-bottom:4px}
.message>header strong{font-size:15px;color:var(--paper)}
.blend{font:italic 14px/1.4 var(--serif);color:var(--cyan)}
.message .stamp{font-size:12px;color:var(--soft);text-decoration:none;margin-left:auto}
.text{font-size:16px;line-height:1.72;white-space:pre-wrap;unicode-bidi:plaintext;overflow-wrap:anywhere}
.quoted{display:block;margin-bottom:7px;padding:5px 10px;color:var(--soft);font-size:13px;text-decoration:none;border-left:2px solid var(--gold);background:var(--deep)}
.message>footer{margin-top:3px;gap:16px}
.reply,.message summary{font:13px var(--body);display:inline-flex;align-items:center;gap:5px;padding:4px 0;min-height:30px;color:var(--soft);text-decoration:none}
.message summary:after{display:none}
.message details[open]{flex-basis:100%}
.message>footer a:hover,.message summary:hover{color:var(--amber)}
.file{display:block;max-width:100%;margin:11px 0;padding:10px;border-radius:5px;background:var(--deep);border:1px solid var(--rule)}
.file figcaption{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;font-size:13px;line-height:1.45;color:var(--soft)}
.file figcaption a{text-decoration:none;display:inline;max-width:100%}
.file figcaption .ico{margin-right:5px}
.file .inline{margin-left:auto}
.file img,.file audio,.file video{display:block;max-width:100%;max-height:350px;margin:0 auto 8px;object-fit:contain}
.thumb{display:block;cursor:zoom-in}
#gallery-list{max-height:65vh;overflow:auto}
#file-count{font:13px var(--body);color:var(--soft)}
dialog{padding:12px;background:var(--ink);color:var(--paper);border:1px solid #516b70;max-width:96vw;max-height:94vh;border-radius:8px}
dialog::backdrop{background:#051010da}
dialog img{max-width:90vw;max-height:74vh;display:block;margin:12px auto}
dialog form{text-align:right}
dialog button{font-size:22px}
.quiet{text-align:center;padding:56px 20px 66px}
.quiet .mark{width:50px;height:50px;opacity:.8}
.quiet h3,.quiet h2{font-size:24px;margin:10px 0 6px}
.quiet p,.paused{font-size:15px;color:var(--soft)}
#sign-in,.compose,.paused{border-top:1px solid var(--rule);padding:17px 22px;background:#15252c;scroll-margin-top:25px}
#sign-in>p{font:18px/1.5 var(--serif);color:var(--paper);margin-bottom:10px}
.login{display:flex;align-items:flex-end;gap:12px}
.login label{min-width:0;flex:1}
.login .primary{min-height:48px;margin:0;flex-shrink:0}
.compose textarea{min-height:74px}
.postrow{margin-top:8px;justify-content:space-between;align-items:flex-start}
.postrow details{flex:1;min-width:110px}
.postrow details[open]{flex-basis:100%}
.postrow details[open]+button{margin-left:auto}
.postrow summary{display:inline-flex}
.postrow summary:after{display:none}
.attach .field{margin-top:8px}
.replybar{display:flex;align-items:center;justify-content:space-between;font-size:14px}
#upload-info{color:var(--amber);font-size:14px}
.panel{padding:clamp(18px,3vw,40px);border:1px solid var(--rule);background:var(--ink);border-radius:7px;min-width:0}
.manage{max-width:1080px;margin:auto;display:grid;gap:24px;align-items:start;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)}
.manage h1,.journal h1{margin:8px 0 27px}
.manage .directory{margin-top:16px}
.manage .cup{border-bottom:1px solid var(--rule)}
.roster,#invite-list>fieldset{max-height:min(52vh,28rem);overflow:auto;overscroll-behavior:contain;padding:3px 8px 6px 3px}
#members>summary,#create-member>summary{min-height:46px}
.adminitem{padding:12px 0;border-top:1px solid var(--rule);margin-top:12px}
.journal{max-width:800px;margin:auto}
.recap-list{margin-top:16px;border-block:1px solid var(--rule)}
.recap-list details{scroll-margin-top:20px}
.recap-list summary{padding:18px 2px;color:var(--paper)}
.recap-list summary:after{color:var(--amber);font-size:24px}
.recap-list h2{margin:0;font:normal clamp(21px,3vw,28px)/1.2 var(--serif);overflow-wrap:anywhere}
.recap-list small{display:block;font:normal 13px/1.5 var(--body);color:var(--soft);margin-bottom:6px}
.recap-list .text{max-width:69ch;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}
.recap-list details[open]{padding-bottom:20px}
.recap-text p+p{margin-top:1em}
.recap-text h3{font:normal 1.34em/1.3 var(--serif);margin:1.3em 0 .45em;color:var(--amber)}
.journal .link{margin-top:20px}

@media(max-width:1160px){
.wrap{width:calc(100% - 60px)}
.mastin{padding-inline:6px;gap:18px}
}
@media(max-width:1080px){
.mast nav,.tools{gap:12px}
.mast .brand{font-size:23px;gap:7px;letter-spacing:.07em}
.brand .mark{display:none}
.layout{grid-template-columns:174px minmax(0,1fr)}
.shelf{grid-column:2}
.quicktools{display:flex}
.rail{grid-row:1/3}
.intro{padding:16px 0 16px 20px}
.intro .row{gap:13px;margin-top:14px}
.intro p{font-size:16px}
}
@media(max-width:895px){
.wrap{width:94%}
.mastin{flex-wrap:wrap;justify-content:space-between;padding:16px 0 6px;gap:6px}
.mast nav{order:3;width:100%;gap:23px}
.mast .brand{font-size:24px}
.mast .tools{gap:15px}
.scene{min-height:180px}
.intro .primary{font-size:13px;padding:7px 9px}
.intro .link{font-size:13px}
.welcome{grid-template-columns:42% 58%;margin:18px auto}
.intro h1{font-size:36px}
.manage{grid-template-columns:minmax(0,1fr)}
.layout{grid-template-columns:1fr;gap:12px}
.shelf{grid-column:1}
.rail{display:none}
.mobile-rail{display:block;background:var(--ink);border-radius:4px;border:1px solid var(--rule);padding:0 15px}
.mobile-rail summary{font-size:15px}
.mobile-rail h2{display:none}
.mobile-rail .group{margin-top:8px}
.keyline{height:16px}
}
@media(max-width:670px){
.mastin .tools{display:contents}
.brand-links{margin-right:auto}
.mast a,.mast .tools a{font-size:13px}
.mast .brand{font-size:22px}
.mastin{gap:10px}
.mast .signin{padding:5px 8px}
.tools .who{display:none}
.mast nav{justify-content:space-between;gap:16px}
.mast nav a{padding:11px 1px;font-size:15px;letter-spacing:.015em}
.welcome{display:flex;flex-direction:column-reverse;align-items:stretch;margin:14px 0}
.scene{min-height:0;height:auto;aspect-ratio:2.54}
.scene:after{background:linear-gradient(0deg,#142329,transparent 13%)}
.scene figure{height:100%}
.intro{padding:8px 18px 19px}
.intro h1{font-size:34px;margin-top:4px}
.intro p{font-size:16px;margin-top:6px}
.intro .row{gap:19px;margin-top:14px}
.intro .primary{font-size:14px;padding:8px 13px}
.intro .link{font-size:14px}
.kicker{font-size:10px}
.tablehead{padding:14px}
.tablehead h2{font-size:25px}
.refresh{gap:3px;max-width:52%}
#online{order:1;flex-basis:100%;text-align:right}
.stream{padding:0 15px;max-height:62svh;overscroll-behavior:auto}
.message>header strong{font-size:14px}
.quiet{padding:30px 16px 35px}
#sign-in,.compose,.paused{padding:15px}
.login{gap:9px}
.login button{padding:9px 11px}
.shelf{padding:0 9px}
.base{gap:14px 22px;margin-top:20px}
}
@media(max-width:580px){
.mast{padding-top:12px}
.mast .brand{font-size:clamp(15px,4vw,21px);letter-spacing:.035em}
.brand-links{gap:8px}
.mast .school-home{letter-spacing:.035em}
.school-home .seal{font-size:28px;padding-right:8px}
}
@media(max-width:405px){
.mastin{gap:8px}
.mast .tools a{font-size:12px}
.mast .signin,.mast .tiny{padding:5px 7px}
.quicktools .ico{display:none}
}
@media(max-width:348px){
.mastin{gap:4px}
.mast nav{gap:4px}
}
.plain{color-scheme:light dark;--display:var(--body);--night:Canvas;--ink:Canvas;--deep:Canvas;--paper:CanvasText;--copy:CanvasText;--soft:CanvasText;--amber:LinkText;--cyan:CanvasText;--rule:GrayText;--serif:serif;--body:system-ui,sans-serif}
.plain body,.plain .mast,.plain .notice,.plain .compose,.plain #sign-in,.plain .paused,.plain .table,.plain .welcome,.plain .room.active,.plain .room:hover,.plain .message:target,.plain .mobile-rail,.plain #projector section{background:Canvas;color:CanvasText;box-shadow:none}
.plain button,.plain .button{background:ButtonFace;color:ButtonText;border:1px solid}
.plain .hall,.plain .mark,.plain .thumb img,.plain .ico,.plain .rail{display:none}
.plain .mobile-rail,.plain .layout,.plain .thumb:before,.plain .welcome{display:block}
.plain .wrap{max-width:80ch}
.plain .stream,.plain #gallery-list{max-height:none;overflow:visible}
.plain .mast{padding-top:0}
.plain .mastin{flex-wrap:wrap;gap:10px;padding:8px 0}
.plain .school-home,.plain .mast nav a{color:LinkText}
.plain .mast .brand,.plain .mast nav a{text-transform:none;letter-spacing:normal}
.plain .intro p{color:CanvasText}
@media(max-width:348px){.plain .mastin{gap:4px}}
.plain .tools{margin:0}
.plain .mast nav{gap:12px}
.plain .table{margin-top:1em}
.plain a,.plain summary{color:LinkText;text-decoration:underline}
.plain .intro{padding:18px}
.plain .manage{display:block}
.plain .refresh a{width:auto}
.thumb.unavailable img,.thumb:not(.unavailable)>span{display:none}
.thumb.unavailable{padding:12px;text-align:center;background:#1d333b;border-radius:3px;font-size:14px}
#people>p{color:var(--soft)}
#bottom,#end{display:block}
@media screen{
html.chat-full{overflow:hidden;background:var(--ink)}
.chat-full body>:not(main,dialog,.toast),.chat-full #main>:not(.layout),.chat-full .layout>:not(.table){display:none}
.chat-full .layout{
 position:fixed;top:var(--view-top,0px);left:0;width:100%;height:100vh;height:var(--view-height,100dvh);
 grid-template: minmax(0,1fr) / minmax(0,1fr);align-items:stretch;gap:0;background:var(--night);
 padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)
}
.chat-full .table{display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain;border:0;border-radius:0}
.chat-full .table>*{flex:none;min-width:0}
.chat-full .tablehead{padding:9px 16px;gap:6px}
.chat-full .refresh{flex-shrink:0}
.chat-full .tablehead>div:first-child{min-width:0}
.chat-full .tablehead h2,.chat-full #small-cup{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chat-full .tablehead h2{font-size:23px;margin:2px 0}
.chat-full .tablehead small{display:none}
.chat-full .quicktools{display:flex;padding:0 12px}
.chat-full .quicktools a:not([data-open=gallery]){display:none}
.chat-full .quicktools button{display:flex;padding:0;background:none;border:0;color:var(--amber);min-height:36px}
.chat-full .quicktools button:hover{color:var(--paper)}
.chat-full .table>.stream{flex:1 1 0;max-height:none;min-height:min(90px,24%);overscroll-behavior:contain}
.chat-full #projector{max-height:25%;overflow:auto}
.chat-full #projector img,.chat-full #projector video{max-height:17dvh}
.chat-full .compose,.chat-full #sign-in,.chat-full .paused{padding:8px 15px;max-height:47%;overflow:auto;overscroll-behavior:contain}
.chat-full .compose textarea{min-height:44px;height:52px;padding:6px 10px}
.chat-full .postrow{margin-top:4px}
.drawer.shelf{padding:14px 18px;width:min(94vw,32rem);overscroll-behavior:contain}
.drawer>button{display:flex;margin-left:auto}
.drawer>.rail{display:block}
}
@media screen and (min-width:896px){
.chat-full .layout{grid-template-columns:clamp(180px,19vw,310px) minmax(0,1fr) clamp(235px,24vw,360px)}
.chat-full .layout>.rail,.chat-full .layout>.shelf{
 display:block;grid-row:1;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#526d74 transparent;
 padding:12px clamp(12px,1.5vw,24px) 24px
}
.chat-full .layout>.rail{grid-column:1;padding-top:21px}
.chat-full .layout>.shelf{grid-column:3}
.chat-full .layout>.shelf #gallery-list{max-height:none;overflow:visible}
.chat-full .table{grid-row:1;grid-column:2;border-inline:1px solid var(--rule)}
.chat-full .tablehead{padding:12px 22px}
.chat-full .tablehead small{display:block}
.chat-full .quicktools{display:none}
}
@media screen and (max-width:670px){
.chat-full .tablehead{padding:6px 10px}
.chat-full .tablehead h2{font-size:20px}
.chat-full .refresh{max-width:55%}
.chat-full .tablehead .kicker{font-size:10px}
.chat-full .compose{padding:6px 10px}
}
@media screen and (max-height:640px){
.chat-full .compose textarea{height:44px}
.chat-full .postrow summary{padding:5px 0}
.chat-full .tablehead{padding-block:4px}
}
@media print{
.mast,.base,.shelf,.rail,.mobile-rail,.welcome,.compose,#sign-in,.quicktools,.refresh,.message>footer{display:none!important}
body,.table,.layout,.stream{display:block;max-height:none;overflow:visible;background:white;color:black;box-shadow:none}
}
`

