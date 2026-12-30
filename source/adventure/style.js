// Styles for the adventure shell, plus the bright look for the original screens.
export const CSS = `
:root{--tabs:64px}
#advHead{display:flex;gap:6px;margin-left:auto}
#advHead button{min-width:44px;font-weight:850;padding:8px 11px}
header{gap:6px}
body:not(.kids):not(.advOn) #advHead{display:none}
body:not(.kids):not(.advOn) #tabs{display:none}
.kids header{max-width:1350px}
.kids #kid,body.advOn{padding-bottom:calc(var(--tabs) + 10px)}
#kidback{display:none!important}
body:not(.kids):not(.advOn) #kidback{display:inline-block!important}
body.film #tabs{display:none}

#tabs{position:fixed;left:0;right:0;bottom:0;z-index:20;display:flex;flex-wrap:nowrap;gap:2px;margin:0;max-width:none;padding:6px 10px calc(6px + env(safe-area-inset-bottom));background:#102435;border-top:1px solid #ffffff22}
#tabs button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:50px;padding:4px 2px;border:0;box-shadow:none;border-radius:14px;background:none;color:#cfe8ee}
#tabs .ic{font-size:20px;line-height:1.1}
#tabs .nm{font:800 11px/1.2 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#tabs .nm br+*{display:block}
#tabs button.on{background:#66e6c3;color:#0d2f38}

body.advOn{background:#102435;color:#f2fcfa;font-family:ui-rounded,system-ui,sans-serif;min-height:100vh}
body.advOn>main,body.advOn>.bottom,body.advOn>#kid,body.advOn>#kidback{display:none}
body.advOn header{max-width:none;padding:8px 12px;margin:0;flex-wrap:nowrap}
body.advOn header strong{font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.advOn header select{max-width:118px}
body.advOn{padding:0 0 var(--tabs)}
#adv[hidden]{display:none}
#advStage{position:relative;overflow:hidden;touch-action:none;height:calc(100vh - 62px - var(--tabs));height:calc(100dvh - 62px - var(--tabs));min-height:380px;background:#cdeeff;user-select:none;-webkit-user-select:none}
#advStage>#screen,#advStage>#screen>*{position:absolute;inset:0;width:100%;height:100%}
#advHud{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}
#advHud button,#advHud #stick,#advHud #mapCard{pointer-events:auto}
#advHud button,#advPanel button,#advJournal button,#advDlg button,#advHead button{border-radius:14px;font-family:inherit;font-weight:800;font-size:14px;min-height:44px}
#adv button,#advDlg button{background:#fff;color:#17324a;border:1px solid #17324a26;box-shadow:0 3px 0 #17324a22}
#adv button:disabled,#advDlg button:disabled{opacity:.45;cursor:default}
#adv button.on,#advDlg button.on{background:#243f73;color:#fff;border-color:#243f73}
#adv button.go,#advDlg button.go{background:linear-gradient(#ffd879,#ffab40);color:#3a2307;border:0;box-shadow:0 4px 0 #c97420}
#adv button:focus-visible,#advDlg button:focus-visible,#tabs button:focus-visible{outline:3px solid #2f8fe8;outline-offset:2px}

[data-mode=map] #advPanel,[data-mode=map] #advJournal,[data-mode=island] #advPanel,[data-mode=island] #advJournal,[data-mode=bench] #advJournal,[data-mode=journal] #advStage,[data-mode=journal] #advPanel{display:none}
.mapTitle{position:absolute;left:12px;top:10px;background:#ffffffe8;color:#17324a;border-radius:16px;padding:8px 14px;box-shadow:0 6px 18px #0a2a4a30}
.mapTitle small,.mapTitle b{display:block;letter-spacing:0;font:800 11px/1.3 system-ui}
.mapTitle b{font-size:14px}
.pin{position:absolute;left:0;top:0;white-space:nowrap;min-height:34px!important;padding:4px 11px;font-size:12px!important;background:#ffffffee!important}
.pin.on{background:#243f73!important;color:#fff!important}
#mapCard{position:absolute;left:10px;right:10px;bottom:10px;max-width:520px;margin:auto;background:#fffffff4;color:#17324a;border-radius:22px;padding:10px 12px 14px;box-shadow:0 14px 40px #0a2a4a45}
#mapCard h2{margin:0;font-size:19px}
#mapCard small{font:800 10px system-ui;letter-spacing:1px;color:#2d7d72}
#mapCard p{margin:6px 0 10px;font-size:13.5px;line-height:1.45;color:#3d5a6e}
#mapCard .st{color:#e49a00;letter-spacing:3px}
.nav2{display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:center}
.nav2 button{width:44px;font-size:24px!important;padding:0}
#adv .row,#advDlg .row{display:flex;gap:7px;flex-wrap:wrap}
#adv .row>button,#advDlg .row>button{flex:1;padding:8px 10px}

.goal{position:absolute;left:10px;top:10px;background:#ffffffea;color:#17324a;border-radius:16px;padding:7px 13px;box-shadow:0 6px 18px #0a2a4a30;max-width:68%}
.goal b,.goal span{display:block;font:800 13px/1.45 system-ui}
.goal span{font-size:12px;color:#3d5a6e}
.home{position:absolute;right:10px;top:10px;font-size:12px!important}
.back{position:absolute;left:10px;top:10px;font-size:13px!important}
#stick{position:absolute;left:18px;bottom:18px;width:118px;height:118px;border-radius:50%;background:#ffffff66;border:3px solid #ffffffcc;box-shadow:0 8px 22px #0a2a4a40;touch-action:none}
#stick i{position:absolute;left:32px;top:32px;width:48px;height:48px;border-radius:50%;background:#fff;box-shadow:0 4px 0 #17324a44}
#act{position:absolute;left:150px;bottom:44px;max-width:calc(100% - 214px);min-height:56px!important;background:linear-gradient(#ffd879,#ffab40)!important;color:#3a2307!important;border:0!important;padding:8px 16px}
@media(min-width:640px){#act{left:50%;transform:translateX(-50%);max-width:340px}}

[data-mode=bench] #advStage{position:sticky;top:0;z-index:4;height:44vh;height:44dvh;min-height:280px;max-height:600px;box-shadow:0 8px 18px #0a2a4a26}
#advPanel{background:#fffaf0;color:#17324a;padding:12px 12px 22px;position:relative;z-index:3;min-height:30vh}
.bhead{display:flex;justify-content:space-between;align-items:center;gap:10px}
.bhead h2{margin:0;font-size:20px}
.bhead small{font:800 10px system-ui;letter-spacing:1px;color:#2d7d72}
.bhead button{min-width:46px;font-size:22px!important}
.seg{display:flex;gap:4px;background:#efe4cf;border-radius:16px;padding:4px;margin:10px 0}
#adv .seg button{flex:1;min-width:0;box-shadow:none;border:0;background:none;padding:6px 3px;font-size:13px}
#adv .seg button.on{background:#243f73;color:#fff}
.say{background:#e2f6ee;border-radius:14px;padding:10px 13px;margin:9px 0;font-weight:650;font-size:14.5px;color:#12483d}
.prog{margin:7px 0;font-size:13.5px;color:#4a6375}
.tray{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:9px 0}
#adv .tray button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 3px 7px;min-height:92px;touch-action:none}
.tray img{width:52px;height:52px;pointer-events:none;-webkit-user-drag:none}
.tray span{font-size:11px;line-height:1.2;overflow-wrap:anywhere}
.info{background:#fff;border:1px solid #17324a1c;border-radius:16px;padding:11px 13px;margin:9px 0}
.info p{margin:5px 0 9px;font-size:14px;line-height:1.5;color:#2f4a60}
.info.warn{background:#fff0df;border-color:#f0a35b}
.fixes,.choices{display:grid;gap:7px;margin:9px 0}
.choices{grid-template-columns:repeat(3,minmax(0,1fr))}
#adv .choices button{font-size:14px;padding:8px 4px}
#adv .fixes button{text-align:left;padding:10px 13px}
.go{width:100%;min-height:52px!important;font-size:17px!important;margin-top:6px}
.meter{font:900 26px/1.3 system-ui;text-align:center;margin:6px 0;min-height:34px;color:#c25a00}
.hill{width:100%;display:block;background:#e6f6ff;border-radius:16px}
.ebar{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:12px;font-weight:800}.ebar span{width:128px}.ebar .bar2{flex:1}.ebar .bar2 i{transition:none}
.slide{display:flex;align-items:center;gap:12px;font-weight:800}
.slide input{flex:1}
.seats{position:relative;width:min(270px,78vw);aspect-ratio:1;margin:8px auto;border-radius:50%;background:radial-gradient(circle,#fff 0 24%,#ffe8b8 25% 27%,#fff 28% 58%,#f7c7c0 59% 61%,#fff0 62%)}
#adv .seats button{position:absolute;transform:translate(-50%,-50%);width:56px;height:56px;border-radius:50%;font-size:24px;padding:0}
.seats span{position:absolute;inset:0;margin:auto;width:110px;height:24px;text-align:center;font-weight:900;font-size:13px}
@media(min-width:900px){
 [data-mode=bench]{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(330px,1fr)}
 [data-mode=bench] #advStage{position:relative;height:calc(100dvh - 62px - var(--tabs));max-height:none}
 #advPanel{margin:0;border-radius:0;height:calc(100dvh - 62px - var(--tabs));overflow:auto}
}

#advJournal{max-width:760px;margin:auto;padding:4px 12px 24px}
.card{background:#fff;color:#17324a;border-radius:20px;padding:14px 16px;margin:10px 0;box-shadow:0 5px 0 #0a2a4a22}
.card h1,.card h2,.card h3{margin:4px 0 8px}
.card h1{font-size:26px}.card h2{font-size:19px}.card h3{font-size:15px;color:#1f6f66;margin-top:16px}
.card p,.card li,.card dd{font-size:14px;line-height:1.55;color:#2f4a60;margin:5px 0}
.card small{font:800 10px system-ui;letter-spacing:1px;color:#2d7d72}
.jhead{font-size:18px;margin:18px 4px 4px}
.bar2{height:14px;background:#e7eef4;border-radius:9px;overflow:hidden}
.bar2 i{display:block;height:100%;background:linear-gradient(90deg,#ffc21c,#ff8a2a)}
.swatch{display:block;width:22px;height:22px;border-radius:50%;margin:0 auto 3px;border:2px solid #fff;box-shadow:0 0 0 1px #17324a55}
summary{display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer;min-height:36px}
summary span{color:#e49a00;letter-spacing:2px;white-space:nowrap}
.goals{list-style:none;padding:0}.goals li.ok{color:#14795f;font-weight:700}
dt{font-weight:800;font-size:14px;margin-top:8px}dd{margin-left:0}
li.hidden{color:#8a9aa8;font-style:italic}
.quiz{border-top:1px solid #17324a18;padding:6px 0}
.quiz button{display:block;width:100%;text-align:left;margin:6px 0;padding:9px 12px}
#adv .quiz button.right{background:#bff0d8;opacity:1}
#adv .quiz button.wrong{background:#ffd9d0}
.why{font-weight:700;color:#14795f!important}
.fine{font-size:12px!important;opacity:.75;text-align:center;line-height:1.5}

#advDlg{border:0;border-radius:24px;padding:20px 18px 18px;width:min(520px,94vw);max-height:84vh;max-height:84dvh;background:#fffdf6;color:#17324a;box-shadow:0 30px 80px #04142880}
#advDlg::backdrop{background:#06203588}
#advDlg h2{margin:2px 40px 10px 0;font-size:21px}
#advDlg p,#advDlg li{font-size:15px;line-height:1.55;color:#2f4a60}
#advDlg p.big{font-size:19px;font-weight:700;color:#17324a}
#advDlg .x{position:absolute;right:10px;top:10px;width:44px;padding:0;box-shadow:none}
#advDlg .set{margin:11px 0}#advDlg .set b{display:block;font-size:13px;margin-bottom:5px}
#advDlg .row{margin-top:8px}
.hello{font-size:52px;text-align:center}
.starline{font-weight:900;color:#c27800!important}
#toast{position:fixed;left:50%;transform:translateX(-50%);top:70px;z-index:30;margin:0;width:max-content;max-width:90vw;background:#17324a;color:#fff;border-radius:16px;padding:10px 16px;font:750 14px/1.4 system-ui;box-shadow:0 10px 30px #0006;text-align:center}
#toast[hidden]{display:none}

/* bright look (default) */
body.light{color-scheme:light}
body.light #tabs{background:#fff;border-top:1px solid #17324a1c}
body.light #tabs button{color:#35566c}
body.light #tabs button.on{background:#243f73;color:#fff}
body.light.advOn{background:#e9f6ff;color:#17324a}
body.light #advHead button{background:#fff;color:#17324a;border:1px solid #17324a26;box-shadow:0 2px 0 #17324a1c}
body.light.advOn header select{background:#fff;color:#17324a}
body.light.kids{background:radial-gradient(ellipse at 50% 0%,#c9ecff,transparent 65%),#fff7e8;color:#17324a}
body.light.kids header strong{color:#17324a}
body.light.kids header i{color:#e0631a}
body.light.kids button,body.light.kids select{color:#17324a;background:#fff;border:1px solid #17324a24}
body.light.kids #tabs button{background:none;border:0;color:#35566c}
body.light.kids #tabs button.on{background:#243f73;color:#fff}
body.light.kids dialog{background:#fffdf6;color:#17324a}
body.light.kids dialog p,body.light.kids dialog small{color:#3d5a6e}
body.light.kids #worlds button{background:#fff;color:#2a4866}
body.light.kids #worlds #resume{background:#7ee8c4;color:#07382f}
body.light.kids #worlds #journey{background:#243f73;color:#fff}
body.light.kids .kcard{background:#ffffff;border:1px solid #17324a14;box-shadow:0 14px 40px #2a5a8a24}
body.light.kids #level{color:#1f7a6c}
body.light.kids #points{background:#ffe08a;color:#533409;border-color:#e0b640}
body.light.kids #kidfoot button{background:#fff;color:#17324a}
body.light.kids #assembly button{background:#eef6fc;color:#17324a}
body.light.kids #assembly .fitpart{background:#ffd674;color:#0c2842}
body.light.kids #assembly button:disabled{color:#6d8496}
body.light.kids #kid #hint{color:#35566c}
body.light #kid #choices button{background:#e6f1fd;color:#17324a}
body.light #kid #choices .chosen{background:#243f73;color:#fff;outline:2px solid #243f73}
body.light.kids #launch{color:#331e11;background:linear-gradient(#ffdd8e,#ffae4b)}
body.light.kids #launch.win{background:#69e9c6}
body.light.kids #trophy{color:#d48b00}
body.light.kids #camUI button,body.light.kids #toy #stops button{background:#ffffffe6;color:#17324a;border:1px solid #17324a33}
body.light.kids #toy #trail{background:#fff8dff2;color:#232d37}
body.light #modes{background:#fffdf6}
body.light.kids #modes button:not(.chosen){background:#e6f1fd;color:#17324a}
body.light.kids #modes button.chosen{background:#243f73;color:#fff}
body.light.kids .route button{background:#eef6fc}
body.light.kids .route button.won,body.light.kids #album button,body.light.kids .route .won{background:#ffdb8a;color:#233845}
body.light.kids #title{color:#17324a}
@media(max-width:430px){body.advOn header strong,body.kids header strong{font-size:15px;letter-spacing:-.6px;white-space:nowrap}body.advOn header select,body.kids header select{max-width:100px;padding:6px 4px;font-size:13px}#advHead{gap:4px}#advHead button{min-width:40px;padding:6px 7px;white-space:nowrap}header{gap:5px}body.advOn header,body.kids header{padding-inline:9px}}
@media(max-width:380px){body.advOn header strong,.kids header strong{font-size:14px}#advHead button{min-width:40px;padding:6px 8px}body.advOn header select,.kids header select{max-width:96px}.tray{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:340px){body.advOn header strong,body.kids header strong{font-size:12.5px;letter-spacing:-.7px}body.advOn header select,body.kids header select{max-width:84px;font-size:12px;padding:5px 2px}body.advOn header,body.kids header{padding-inline:6px;gap:4px}#advHead button{min-width:36px;padding:5px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important}}
`
