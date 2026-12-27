const state = {
  scene: "start", memory: 0, trust: 0, fear: 0, history: [],
  voice: true, cinematicSound: true, textSpeed: 3, textSize: 18, highContrast: false, reduceMotion: false, player: "Артём", selected: false, minigameDone: {}, clues: []
};
const speakerEl=document.getElementById("speaker"), portraitEl=document.getElementById("portrait"), speakerWrap=document.querySelector(".speaker-wrap"),
voiceBtn=document.getElementById("voiceBtn"), dialogueEl=document.getElementById("dialogue"),
choicesEl=document.getElementById("choices"), nextBtn=document.getElementById("nextBtn"),
minigameScreen=document.getElementById("minigameScreen"), minigameHost=document.getElementById("minigameHost"),
chapterEl=document.getElementById("chapter"), captionEl=document.getElementById("sceneCaption"),
statusEl=document.getElementById("status"), sceneEl=document.getElementById("scene");
const portraits={"Артём":"artem.png","Костя":"kostya.png","Андрей":"andrey.png","Дрюн":"dryun.png","Соня":"sonya.png","Эдик":"edik.png","Хозяин":"host.png","Телефон":"phone.png","Деревня":"village.png"};
const backgrounds={"Станция · вечер":"station.jpg","Платформа":"station.jpg","Стеклянный выход":"station.jpg","Ночной город":"city.jpg","Утро · вокзал":"station.jpg","Дорога в деревню":"road.jpg","Дом у дороги":"house.jpg","Старая гостиная":"interior.jpg","Туман у реки":"river.jpg","Берег реки":"river.jpg","Дом в лесу":"forest_house.jpg","Рассвет над деревней":"village.jpg","Дорога на рассвете":"road.jpg","Дом в тумане":"house.jpg","Пустая дорога":"road.jpg","Туманная улица":"village.jpg"};
function speak(text,speaker){if(!state.voice||!("speechSynthesis"in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.replace(/\n/g," "));u.lang="ru-RU";u.rate=speaker==="Эдик"?.88:.96;window.speechSynthesis.speak(u);}
const sprites=[...document.querySelectorAll(".sprite")];
const sceneCast={"Артём":["Артём","Костя","Андрей","Дрюн","Соня"],"Костя":["Артём","Костя","Андрей","Дрюн","Соня"],"Андрей":["Артём","Костя","Андрей","Дрюн","Соня"],"Дрюн":["Артём","Костя","Андрей","Дрюн","Соня"],"Соня":["Артём","Костя","Андрей","Дрюн","Соня"],"Эдик":["Артём","Костя","Андрей","Дрюн","Соня"]};
const playerLines={
 "Артём":{start:"Поезд из Мурманска опаздывал почти на час. Я стоял под тусклой лампой и смотрел, как дождь стирает расписание с табло.\n\nВ кармане завибрировал телефон. Костя писал: «Я уже тут. Только не потеряйся».",glass:"— Там кто-то стоял. За стеклом.",walk:"Мы провели вместе весь день: гуляли, ели в маленьком кафе и вспоминали старую поездку."},
 "Костя":{start:"Поезд из Мурманска опаздывал почти на час. Я ждал Артёма под тусклой лампой и проверял телефон. Дождь размазывал расписание на табло.\n\nЯ написал ему: «Я уже тут. Только не потеряйся». Но почему-то мне казалось, что на вокзале нас должно быть больше.",glass:"— Там кто-то стоял. За стеклом. Я точно видел силуэт.",walk:"Мы провели вместе весь день: гуляли, ели в маленьком кафе и вспоминали старую поездку. Но разговор о деревне почему-то не давал мне покоя."},
 "Андрей":{start:"Я приехал на вокзал раньше остальных. Поезд из Мурманска опаздывал почти на час, а дождь стучал по крыше так, будто пытался что-то сказать.\n\nТелефон завибрировал: Костя написал, что уже встретил Артёма.",glass:"— Я тоже заметил движение за стеклом. Но там никого не было.",walk:"Весь день мы гуляли по городу и вспоминали старую поездку. Завтра должны были приехать остальные."},
 "Дрюн":{start:"На вокзале было холодно, скучно и подозрительно тихо. Поезд из Мурманска опаздывал почти на час.\n\nКостя написал, что уже встретил Артёма. Я решил, что приключения начнутся ещё до поездки.",glass:"— Если там кто-то был, то он явно не хотел знакомиться. Отличное начало отпуска.",walk:"Мы провели день в городе. Всё было почти нормально — а это обычно плохой знак."},
 "Соня":{start:"Я стояла на вокзале и смотрела на дождь за стеклом. Поезд из Мурманска опаздывал почти на час.\n\nКостя написал, что встретил Артёма. Я улыбнулась, но ощущение, что за стеклом кто-то наблюдает за нами, не исчезало.",glass:"— Я тоже видела силуэт. Он будто смотрел прямо на нас.",walk:"Мы гуляли по городу, ели в кафе и вспоминали прошлую поездку. Но странное чувство не отпускало меня."}
};
function adaptNode(node,id){
 const copy={...node};
 if(state.player!=="Артём" && playerLines[state.player]?.[id]) copy.text=playerLines[state.player][id];
 // Main plot remains fixed; chosen player gets customized protagonist narration/reactions.
 if(copy.speaker==="Артём" && state.player!=="Артём" && ["glass","morning","village","host_strange","inside","phone_group","river","figure","friends","house","finale","ending_home","ending_goodbye"].includes(id)){
   copy.speaker=state.player;
   copy.text=copy.text.replace(/Артём/g,state.player).replace(/я стоял/g,"я стоял").replace(/мы с Артёмом/g,"мы вместе");
 }
 return copy;
}
let typingTimer=null, fullDialogue="", typingIndex=0, typingActive=false, previousChapter=null, transitionTimer=null;
function revealDialogue(){ if(typingTimer){clearInterval(typingTimer);typingTimer=null;} typingActive=false; dialogueEl.textContent=fullDialogue; nextBtn.textContent="Далее →"; }
function playChapterAccent(){
 if(!state.cinematicSound)return;
 try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;const ctx=new AudioCtx();
 [[392,0],[523.25,.12],[659.25,.24]].forEach(([freq,delay])=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="sine";osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,ctx.currentTime+delay);gain.gain.exponentialRampToValueAtTime(.035,ctx.currentTime+delay+.04);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+delay+.48);osc.connect(gain);gain.connect(ctx.destination);osc.start(ctx.currentTime+delay);osc.stop(ctx.currentTime+delay+.5);});setTimeout(()=>ctx.close(),900);
 }catch(e){}
}
function showChapterTransition(chapterTitle){
  const overlay=document.getElementById("chapterTransition");
  if(!overlay)return;
  const match=chapterTitle.match(/^Глава\s+(\d+)\s*[·—-]?\s*(.*)$/);
  overlay.querySelector("span").textContent=match?`ГЛАВА ${match[1]}`:"ИСТОРИЯ ПРОДОЛЖАЕТСЯ";
  overlay.querySelector("strong").textContent=match&&match[2]?match[2]:chapterTitle;
  overlay.classList.remove("transition-show");
  void overlay.offsetWidth;
  overlay.classList.add("transition-show");
  if(transitionTimer)clearTimeout(transitionTimer);
  transitionTimer=setTimeout(()=>overlay.classList.remove("transition-show"),2500);
}
function render(){
 if(!state.selected){showSelection();return;}
 sceneEl.classList.remove("selecting-hero");
 const node=adaptNode(STORY[state.scene],state.scene);if(!node)return;
 // Persistent meta-memory: on later new games, the story quietly recalls the previous run.
 if(state.scene==="start"){
   const replayCount=Number(localStorage.getItem("village_replay_count")||0);
   let previousRun=null;try{previousRun=JSON.parse(localStorage.getItem("village_previous_run")||"null");}catch(e){}
   if(replayCount>1 && previousRun){
     const rememberedHero=previousRun.player||"кто-то из друзей";
     const metaLine=replayCount===2
       ? `\n\nНа секунду мне показалось, что табло уже видело меня раньше. В голове прозвучал чужой шёпот: «${rememberedHero}, ты ведь уже приезжал сюда». Я моргнул — и ощущение исчезло.`
       : `\n\nЯ снова здесь. И на этот раз я помню, что однажды уже пытался выбраться. Почему деревня помнит меня лучше, чем я её?`;
     node.text=(node.text||"")+metaLine;
   }
 }
 const currentChapter=node.chapter||"";
 // Показываем только крупные сюжетные главы; промежуточные названия не дробят историю.
 const chapterMatch=currentChapter.match(/^Глава\s+(\d+)/);
 const mainChapterTitles={"1":"Глава 1 · Встреча","2":"Глава 2 · Деревня","3":"Глава 3 · Звонок","4":"Глава 4 · Воспоминание","5":"Глава 5 · Заброшенный дом","6":"Глава 6 · Выбор"};
 const displayChapter=chapterMatch?(mainChapterTitles[chapterMatch[1]]||currentChapter):(currentChapter.startsWith("Пролог")?"Вступление":currentChapter.startsWith("Концовка")?"Концовка":currentChapter);
 const chapterChanged=previousChapter!==displayChapter;
 if(chapterChanged && displayChapter){
   showChapterTransition(displayChapter);
   playChapterAccent();
 }
 previousChapter=displayChapter;
 const glitchScenes=["glass","phone_group","river","figure","house","finale","ending_goodbye"];
 sceneEl.classList.toggle("reality-glitch",glitchScenes.includes(state.scene)&&!state.reduceMotion);
 speakerEl.textContent=node.speaker||"";// Show only the character who is currently speaking. For narration/non-character lines, show no cast.
 const moodText=(node.text||"").toLowerCase();
 const mood=moodText.match(/(страшно|ужас|дрож|тревог|не верю|исчез|пропал|шёпот|темно|не помню)/)?"tense":moodText.match(/(улыб|смеял|рад|счастлив|шут|смешно)/)?"warm":moodText.match(/(груст|слез|прощ|один|скуч|больно)/)?"sad":"neutral";
 speakerWrap.classList.remove("mood-tense","mood-warm","mood-sad","mood-neutral");speakerWrap.classList.add("mood-"+mood);
 sprites.forEach(s=>s.classList.remove("emotion-tense","emotion-warm","emotion-sad","emotion-neutral"));
 dialogueEl.classList.remove("dialogue-enter","dialogue-important");void dialogueEl.offsetWidth;dialogueEl.classList.add("dialogue-enter");
 const cinematicScenes=["glass","host_strange","inside","phone_group","river","figure","house","finale","ending_home","ending_goodbye"];
 sceneEl.classList.toggle("cinematic-scene",cinematicScenes.includes(state.scene));
 
 // Показываем говорящего и выбранного игроком героя как слушателя.
 const castNames=["Артём","Костя","Андрей","Дрюн","Соня","Эдик"];
 const specialSpeakers=["Хозяин","Телефон","Деревня"];

 const addressesAll = node.audience==="all" || node.to==="all" ||
   ["Все","Все герои","Всем","Обращается ко всем"].includes(node.speaker);
 const visible=addressesAll ? castNames.slice() : (castNames.includes(node.speaker)?[node.speaker]:[]);
 if(specialSpeakers.includes(node.speaker)) visible.push(node.speaker);
 if(!addressesAll && castNames.includes(state.player) && node.speaker!==state.player) visible.push(state.player);
 sprites.forEach(s=>{
   const n=s.dataset.name, shown=visible.includes(n), active=n===node.speaker;
   s.classList.toggle("hidden",!shown);
   s.hidden=!shown;
   s.classList.toggle("active",active);
   s.classList.toggle("listener",shown&&!active);
   // Сбрасываем старые координаты и масштабы: после смены сцены они не должны наследоваться.
   s.style.left=""; s.style.right=""; s.style.transform="";
 });
 // Говорящий занимает центр, остальные распределяются по бокам сцены.
 const shownSprites=sprites.filter(s=>visible.includes(s.dataset.name));
 const speakerSprite=shownSprites.find(s=>s.dataset.name===node.speaker);
 if(speakerSprite) speakerSprite.classList.add("emotion-"+mood);
 const sideSprites=shownSprites.filter(s=>s!==speakerSprite);
 if(speakerSprite){speakerSprite.style.left="54%";speakerSprite.style.transform="translateX(-50%) scale(1.015)";}
 // Расставляем всех присутствующих по симметричным центрам, с достаточным расстоянием.
 const sideSlots=sideSprites.length===1?["20%"]:sideSprites.length===2?["18%","82%"]:sideSprites.length===3?["12%","50%","88%"]:["10%","30%","70%","90%"];
 sideSprites.forEach((s,i)=>{s.style.left=sideSlots[i]||`${10+i*20}%`;s.style.transform="translateX(-50%) scale(.88)";});
 portraitEl.src="assets/characters/"+(portraits[node.speaker]||portraits[state.player]||"artem.png");
 const bg=backgrounds[node.bg]||"station.jpg";
 sceneEl.style.backgroundImage=`linear-gradient(180deg,rgba(7,8,12,.05),rgba(7,8,12,.35) 50%,rgba(7,8,12,.9)),url("assets/backgrounds/${bg}")`;
 fullDialogue=(node.text||"").replace(/\\n/g,"\n"); typingIndex=0; typingActive=!!fullDialogue; dialogueEl.textContent=""; nextBtn.textContent="Показать текст ▸";
 if(typingTimer)clearInterval(typingTimer);
 typingTimer=setInterval(()=>{typingIndex=Math.min(typingIndex+Math.max(1,state.textSpeed),fullDialogue.length);dialogueEl.textContent=fullDialogue.slice(0,typingIndex);if(typingIndex>=fullDialogue.length){clearInterval(typingTimer);typingTimer=null;typingActive=false;nextBtn.textContent="Далее →";}},Math.max(8,62-state.textSpeed*10));
 dialogueEl.classList.remove("fit-long","fit-medium");
 const textLen=(node.text||"").length;
 if(textLen>430) dialogueEl.classList.add("fit-long"); else if(textLen>260) dialogueEl.classList.add("fit-medium");
 chapterEl.textContent=displayChapter||"";captionEl.textContent=node.bg||"";
 statusEl.textContent=`Герой: ${state.player} · Память: ${state.memory} · Доверие: ${state.trust}`;
 sceneEl.style.filter=state.scene.startsWith("ending")?"saturate(.75)":"none";
 choicesEl.innerHTML=""; minigameHost.innerHTML=""; minigameScreen.hidden=true;
 const games={phone:{type:"input",title:"Сюжетная проверка · Разблокируй телефон",prompt:"На экране: «Пароль — две цифры: сколько нас было на старой фотографии и сколько осталось в памяти друзей». На снимке шестеро, но вы помните только пятерых. Введи код из двух цифр.",correct:"65",placeholder:"Пароль"},figure:{type:"picture",title:"Важное воспоминание · Обещание",prompt:"Силуэт спрашивает: «Что вы обещали сделать?»",answers:["Забыть деревню","Вернуться за ним","Никогда не приезжать"],correct:"Вернуться за ним"},house:{type:"picture",title:"Сюжетная загадка · Записка Эдика",prompt:"В тетради остались три фрагмента записи. Какой порядок складывает смысл обещания?",answers:["Встретимся у реки → Не забудьте меня → Нас было шестеро","Не забудьте меня → Нас было шестеро → Встретимся у реки","Нас было шестеро → Встретимся у реки → Не забудьте меня"],correct:"Встретимся у реки → Не забудьте меня → Нас было шестеро"},roadside_cache:{type:"picture",optional:true,title:"Необязательная мини-игра · Вещи у дороги",prompt:"В записке сказано: «Сначала свет, потом имя, потом дорога». Что нужно взять из ящика, чтобы выполнить подсказку?",answers:["Фонарик, записка с именем, карта","Верёвка, яблоко, чашка","Коробка, спички, пустой лист"],correct:"Фонарик, записка с именем, карта"},river_marks:{type:"picture",optional:true,title:"Необязательная мини-игра · Знаки на деревьях",prompt:"На коре повторяется узор: одна зарубка, две зарубки, одна зарубка. Какой вариант продолжает последовательность?",answers:["Две зарубки","Четыре зарубки","Ни одной зарубки"],correct:"Две зарубки"}};
 const challenge=games[state.scene], passed=!!state.minigameDone[state.scene];
 nextBtn.style.display=node.next&&!node.ending&&(!challenge||passed)?"block":"none";
 if(challenge&&!passed){const box=document.createElement("div");box.className="minigame";const h=document.createElement("strong");h.textContent=challenge.title;box.appendChild(h);const p=document.createElement("p");p.textContent=challenge.prompt;box.appendChild(p);const success=()=>{state.minigameDone[state.scene]=true;const msg=document.createElement("p");msg.className="game-success";msg.textContent="✓ Пройдено!";box.appendChild(msg);const cont=document.createElement("button");cont.className="next";cont.textContent="Продолжить сюжет →";cont.onclick=()=>{minigameScreen.hidden=true;nextBtn.style.display=node.next&&!node.ending?"block":"none";};box.appendChild(cont);};if(challenge.optional){const skip=document.createElement("button");skip.className="choice minigame-skip";skip.textContent="Пропустить задание";skip.onclick=()=>{state.minigameDone[state.scene]=true;minigameScreen.hidden=true;nextBtn.style.display=node.next&&!node.ending?"block":"none";};box.appendChild(skip);}if(challenge.type==="reaction"){const b=document.createElement("button");b.className="choice";b.textContent=challenge.button;b.onclick=()=>{b.disabled=true;b.textContent="Успел!";success();};box.appendChild(b);}else if(challenge.type==="input"){const field=document.createElement("input");field.className="minigame-input";field.type="password";field.inputMode="numeric";field.maxLength=8;field.placeholder=challenge.placeholder||"Введи ответ";field.setAttribute("aria-label",challenge.placeholder||"Ответ");const check=document.createElement("button");check.className="choice";check.textContent="Проверить пароль";check.onclick=()=>{if(field.value.trim()===challenge.correct){check.textContent="Пароль принят";field.disabled=true;success();}else{p.textContent="Не подходит. Вспомни подсказку на экране телефона и попробуй снова.";field.value="";field.focus();}};box.appendChild(field);box.appendChild(check);}else{challenge.answers.forEach(answer=>{const b=document.createElement("button");b.className="choice";b.textContent=answer;b.onclick=()=>{if(answer===challenge.correct){b.textContent="Верно!";success();}else{p.textContent=challenge.prompt+" Подсказка остаётся, попробуй ещё раз.";b.textContent=answer+" — не подходит";}};box.appendChild(b);});}minigameHost.appendChild(box);minigameScreen.hidden=false;}

 if(node.choices){nextBtn.style.display="none";node.choices.forEach(choice=>{const b=document.createElement("button");b.className="choice";b.textContent=choice.text;b.onclick=()=>{if(choice.condition==="good"&&(state.memory<4||state.trust<2)){showLockedGoodEnding();return;}applyChoice(choice);go(choice.next);};choicesEl.appendChild(b);});}
 speak(node.text||"",node.speaker||"");
 if(node.ending){
   unlockEnding(state.scene);
   const b=document.createElement("button");b.className="choice ending-return";b.textContent="Завершить и вернуться на начальную страницу";
   b.onclick=()=>{showMainMenu();};choicesEl.appendChild(b);
 }
}
function showSelection(){
 speakerEl.textContent="Выбор героя";chapterEl.textContent="Перед началом";captionEl.textContent="Выбери персонажа";
 dialogueEl.textContent="У каждого героя своё вступление и личная причина вернуться в деревню. Дальше история раскрывается постепенно: встреча, деревня, звонок и забытое обещание.";
 dialogueEl.classList.remove("fit-long","fit-medium");
 choicesEl.innerHTML="";nextBtn.style.display="none";
 sceneEl.style.backgroundImage="linear-gradient(180deg,rgba(7,8,12,.05),rgba(7,8,12,.72)),url('assets/backgrounds/station.jpg')";
 sceneEl.classList.add("selecting-hero");
 const selectableHeroes=["Артём","Костя","Андрей","Дрюн","Соня"];
 sprites.forEach(s=>{
   const allowed=selectableHeroes.includes(s.dataset.name);
   s.classList.toggle("hidden",!allowed);
   s.hidden=!allowed;
   s.classList.remove("active","listener");
 });
 const grid=document.createElement("div");grid.className="character-select-grid";
 selectableHeroes.forEach(name=>{const b=document.createElement("button");b.className="hero-name-button";b.textContent=name;b.setAttribute("aria-label","Выбрать героя: "+name);b.onclick=()=>{state.player=name;state.selected=true;state.scene="start";sceneEl.classList.remove("selecting-hero");render();};grid.appendChild(b);});choicesEl.appendChild(grid);
}
function showLockedGoodEnding(){dialogueEl.textContent+="\n\n(Для этой концовки нужно собрать больше воспоминаний и доверия. Пока вы не готовы вспомнить обещание.)";}
function applyChoice(c){state.memory+=c.memory||0;state.trust+=c.trust||0;state.fear+=c.fear||0;state.history.push(state.scene);}
const clueData={
 glass:{title:"Силуэт за стеклом",text:"На вокзале кто-то стоял за стеклом. Каждый видел его, но никто не смог описать лицо."},
 phone_group:{title:"Старая фотография",text:"На снимке шестеро друзей. В памяти компании осталось только пятеро."},
 river:{title:"Знак у реки",text:"Повторяющаяся последовательность: 1 — 2 — 3 — 2. Кажется, она что-то открывает."},
 figure:{title:"Забытое обещание",text:"Кто-то ждёт, что друзья вернутся. Само обещание почти стёрлось из памяти."},
 friends:{title:"Смех на фотографии",text:"Старая фотография помогает вернуть воспоминание о человеке, которого все забыли."},
 house:{title:"Записка Эдика",text:"«Встретимся у реки. Не забудьте меня. Нас было шестеро». Фрагменты складываются в просьбу."},
 finale:{title:"Шесть отметин",text:"Правильная тропа отмечена шестью следами на коре. Деревья будто помнят путь."}
};
function addClue(id){const clue=clueData[id];if(clue&&!state.clues.some(c=>c.id===id)){state.clues.push({id,title:clue.title,text:clue.text});}}
function go(id){state.scene=id;addClue(id);render();}
nextBtn.addEventListener("click",()=>{if(typingActive){revealDialogue();return;}const n=STORY[state.scene];if(n?.next)go(n.next);});
document.getElementById("saveBtn").addEventListener("click",()=>saveSlot(1));
document.getElementById("loadBtn").addEventListener("click",()=>{const s=localStorage.getItem("village_save");if(!s)return alert("Сохранение не найдено.");Object.assign(state,JSON.parse(s));render();});
document.getElementById("restartBtn").addEventListener("click",reset);
const journalScreen=document.getElementById("journalScreen"), journalEntries=document.getElementById("journalEntries");
function renderJournal(){journalEntries.innerHTML="";if(!state.clues.length){const empty=document.createElement("p");empty.className="journal-empty";empty.textContent="Пока здесь пусто. Внимательно следи за странностями вокруг — важные детали появятся в дневнике.";journalEntries.appendChild(empty);return;}state.clues.forEach((clue,i)=>{const card=document.createElement("article");card.className="journal-entry";const num=document.createElement("span");num.className="journal-number";num.textContent=String(i+1).padStart(2,"0");const body=document.createElement("div");const title=document.createElement("h3");title.textContent=clue.title;const text=document.createElement("p");text.textContent=clue.text;body.append(title,text);card.append(num,body);journalEntries.appendChild(card);});}
document.getElementById("journalBtn").addEventListener("click",()=>{renderJournal();journalScreen.hidden=false;});
document.getElementById("journalClose").addEventListener("click",()=>{journalScreen.hidden=true;});
journalScreen.addEventListener("click",e=>{if(e.target===journalScreen)journalScreen.hidden=true;});
function reset(){if(typingTimer){clearInterval(typingTimer);typingTimer=null;}if("speechSynthesis" in window)window.speechSynthesis.cancel();state.scene="start";state.memory=0;state.trust=0;state.fear=0;state.history=[];state.minigameDone={};state.clues=[];state.selected=false;sprites.forEach(s=>{s.classList.add("hidden");s.classList.remove("active","listener");s.style.left="";s.style.right="";s.style.transform="";});render();}
render();
voiceBtn.addEventListener("click",()=>{state.voice=!state.voice;voiceBtn.textContent=state.voice?"🔊 Озвучка: вкл.":"🔇 Озвучка: выкл.";if(!state.voice&&"speechSynthesis"in window)window.speechSynthesis.cancel();else{const n=adaptNode(STORY[state.scene],state.scene);speak(n.text||"",n.speaker||"");}});

// Pause menu and game controls
const pauseMenu=document.getElementById("pauseMenu"), pauseBtn=document.getElementById("pauseBtn");
function pause(){pauseMenu.hidden=false;document.getElementById("settingsPanel").hidden=true;document.getElementById("menuTitle").textContent="Пауза";}
function resume(){pauseMenu.hidden=true;}
pauseBtn.addEventListener("click",pause);document.getElementById("resumeBtn").addEventListener("click",resume);
document.getElementById("menuSaveBtn").addEventListener("click",()=>{resume();hideMenuPages();savesPanel.hidden=false;renderSaveSlots(true);});
document.getElementById("menuLoadBtn").addEventListener("click",()=>{resume();showMainMenu();hideMenuPages();savesPanel.hidden=false;renderSaveSlots(false);});
document.getElementById("settingsBtn").addEventListener("click",()=>{document.getElementById("settingsPanel").hidden=false;document.getElementById("menuTitle").textContent="Настройки";syncSettings();});
document.getElementById("settingsBackPauseBtn").addEventListener("click",()=>{document.getElementById("settingsPanel").hidden=true;document.getElementById("menuTitle").textContent="Пауза";});
document.getElementById("menuVoice").addEventListener("change",e=>{state.voice=e.target.checked;applySettings();if(!state.voice&&"speechSynthesis"in window)window.speechSynthesis.cancel();});
document.getElementById("pauseTextSpeed").addEventListener("input",e=>{state.textSpeed=+e.target.value;syncSettings();});
document.getElementById("pauseTextSize").addEventListener("input",e=>{state.textSize=+e.target.value;syncSettings();applySettings();});
document.getElementById("pauseHighContrast").addEventListener("change",e=>{state.highContrast=e.target.checked;applySettings();});
document.getElementById("pauseReduceMotion").addEventListener("change",e=>{state.reduceMotion=e.target.checked;applySettings();});
document.getElementById("mainMenuBtn").addEventListener("click",()=>{resume();showMainMenu();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){pauseMenu.hidden?pause():resume();}});

// Main title screen actions
const startScreen=document.getElementById("startScreen");
const savesPanel=document.getElementById("savesPanel");
const startSettingsPanel=document.getElementById("startSettingsPanel"), aboutPanel=document.getElementById("aboutPanel");
function hideMenuPages(){savesPanel.hidden=true;startSettingsPanel.hidden=true;aboutPanel.hidden=true;endingsPanel.hidden=true;}
const endingsPanel=document.getElementById("endingsPanel");
const endingData=[{id:"ending_home",title:"Домой",kind:"Хорошая концовка"},{id:"ending_stay",title:"Остаться",kind:"Плохая концовка"},{id:"ending_goodbye",title:"Прощай, Эдик",kind:"Нейтральная концовка"},{id:"ending_village",title:"Деревня",kind:"Секретная плохая концовка"}];
function unlockedEndings(){try{return JSON.parse(localStorage.getItem("village_endings_unlocked")||"[]");}catch(e){return [];}}
function unlockEnding(id){const opened=unlockedEndings();if(!opened.includes(id)){opened.push(id);localStorage.setItem("village_endings_unlocked",JSON.stringify(opened));}}
function renderEndings(){const list=document.getElementById("endingsList");list.innerHTML="";const opened=unlockedEndings();endingData.forEach((ending,i)=>{const card=document.createElement("article");card.className="ending-card "+(opened.includes(ending.id)?"ending-open":"ending-locked");const mark=document.createElement("span");mark.className="ending-mark";mark.textContent=opened.includes(ending.id)?"✦":"?";const title=document.createElement("h3");title.textContent=opened.includes(ending.id)?ending.title:"Неизвестный финал";const desc=document.createElement("p");desc.textContent=opened.includes(ending.id)?ending.kind:"Концовка пока скрыта";card.append(mark,title,desc);if(opened.includes(ending.id)){const b=document.createElement("button");b.className="menu-option";b.textContent="Перечитать концовку";b.onclick=()=>openEnding(ending.id);card.appendChild(b);}list.appendChild(card);});}
function openEnding(id){const node=STORY[id];if(!node)return;document.getElementById("endingViewTitle").textContent=node.chapter||"Концовка";document.getElementById("endingViewText").textContent=node.text||"";document.getElementById("endingViewer").hidden=false;}
document.getElementById("endingViewBack").addEventListener("click",()=>{document.getElementById("endingViewer").hidden=true;});
document.getElementById("endingsBtn").addEventListener("click",()=>{hideMenuPages();endingsPanel.hidden=false;renderEndings();});
document.getElementById("endingsBackBtn").addEventListener("click",()=>{endingsPanel.hidden=true;});
document.getElementById("startSettingsBtn").addEventListener("click",()=>{hideMenuPages();startSettingsPanel.hidden=false;syncSettings();});
document.getElementById("aboutBtn").addEventListener("click",()=>{hideMenuPages();aboutPanel.hidden=false;});
document.getElementById("settingsBackBtn").addEventListener("click",()=>{startSettingsPanel.hidden=true;});
document.getElementById("aboutBackBtn").addEventListener("click",()=>{aboutPanel.hidden=true;});
function syncSettings(){const speedNames=["очень медленно","медленно","обычная","быстро","очень быстро"];document.getElementById("startVoice").checked=state.voice;document.getElementById("textSpeed").value=state.textSpeed;document.getElementById("speedValue").textContent=speedNames[state.textSpeed-1];document.getElementById("textSize").value=state.textSize;document.getElementById("fontValue").textContent=state.textSize+" px";document.getElementById("highContrast").checked=state.highContrast;document.getElementById("reduceMotion").checked=state.reduceMotion;document.getElementById("cinematicSound").checked=state.cinematicSound;document.getElementById("pauseCinematicSound").checked=state.cinematicSound;document.getElementById("menuVoice").checked=state.voice;document.getElementById("pauseTextSpeed").value=state.textSpeed;document.getElementById("pauseSpeedValue").textContent=speedNames[state.textSpeed-1];document.getElementById("pauseTextSize").value=state.textSize;document.getElementById("pauseFontValue").textContent=state.textSize+" px";document.getElementById("pauseHighContrast").checked=state.highContrast;document.getElementById("pauseReduceMotion").checked=state.reduceMotion;}
function applySettings(){document.documentElement.style.setProperty("--dialogue-size",state.textSize+"px");document.body.classList.toggle("high-contrast",state.highContrast);document.body.classList.toggle("reduce-motion",state.reduceMotion);voiceBtn.textContent=state.voice?"🔊 Озвучка: вкл.":"🔇 Озвучка: выкл.";}
document.getElementById("startVoice").addEventListener("change",e=>{state.voice=e.target.checked;applySettings();});
document.getElementById("textSpeed").addEventListener("input",e=>{state.textSpeed=+e.target.value;syncSettings();});
document.getElementById("textSize").addEventListener("input",e=>{state.textSize=+e.target.value;syncSettings();applySettings();});
document.getElementById("highContrast").addEventListener("change",e=>{state.highContrast=e.target.checked;applySettings();});
document.getElementById("reduceMotion").addEventListener("change",e=>{state.reduceMotion=e.target.checked;applySettings();});
document.getElementById("cinematicSound").addEventListener("change",e=>{state.cinematicSound=e.target.checked;});
document.getElementById("pauseCinematicSound").addEventListener("change",e=>{state.cinematicSound=e.target.checked;});
applySettings();
function showMainMenu(){startScreen.hidden=false;hideMenuPages();document.body.classList.add("menu-open");renderEndings();}
function beginNewGame(){
 const count=Number(localStorage.getItem("village_replay_count")||0);
 if(count>0){localStorage.setItem("village_previous_run",JSON.stringify({player:state.player,scene:state.scene,memory:state.memory,trust:state.trust,clues:state.clues}));}
 localStorage.setItem("village_replay_count",String(count+1));
 reset();startScreen.hidden=true;document.body.classList.remove("menu-open");
}
document.getElementById("newGameBtn").addEventListener("click",beginNewGame);
document.getElementById("continueBtn").addEventListener("click",()=>{
 const saved=localStorage.getItem("village_save");
 if(!saved){alert("Сохранение не найдено. Нажми «Новая игра», чтобы начать.");return;}
 try{Object.assign(state,JSON.parse(saved));startScreen.hidden=true;document.body.classList.remove("menu-open");render();}
 catch(e){alert("Не удалось прочитать сохранение. Начни новую игру или сохрани прогресс заново.");}
});
document.getElementById("savesBtn").addEventListener("click",()=>{hideMenuPages();savesPanel.hidden=false;renderSaveSlots(false);});
function slotKey(slot){return "village_save_slot_"+slot;}
function getSlot(slot){let data=localStorage.getItem(slotKey(slot));if(!data&&slot===1)data=localStorage.getItem("village_save");return data;}
function saveSlot(slot){const payload={...state,saveDate:new Date().toLocaleString("ru-RU"),saveSceneName:STORY[state.scene]?.chapter||STORY[state.scene]?.bg||state.scene};localStorage.setItem(slotKey(slot),JSON.stringify(payload));localStorage.setItem("village_save",JSON.stringify(payload));alert("Сохранение записано в слот "+slot+".");renderSaveSlots(true);}
function loadSlot(slot){const saved=getSlot(slot);if(!saved){alert("Этот слот пуст.");return;}try{Object.assign(state,JSON.parse(saved));startScreen.hidden=true;document.body.classList.remove("menu-open");savesPanel.hidden=true;render();}catch(e){alert("Не удалось прочитать это сохранение.");}}
function deleteSlot(slot){if(!getSlot(slot)){alert("Слот уже пуст.");return;}if(confirm("Удалить сохранение из слота "+slot+"?")){localStorage.removeItem(slotKey(slot));if(slot===1)localStorage.removeItem("village_save");renderSaveSlots(false);}}
function renderSaveSlots(showSavePrompt){const list=document.getElementById("saveSlotsList");list.innerHTML="";for(let slot=1;slot<=3;slot++){const raw=getSlot(slot);let info="Пустой слот · здесь можно сохранить текущий прогресс";if(raw){try{const data=JSON.parse(raw);info=(data.saveSceneName||data.scene||"Неизвестная глава")+"<br>Герой: "+(data.player||"—")+" · Память: "+(data.memory??0)+" · Доверие: "+(data.trust??0)+"<br>"+(data.saveDate||"Сохранение найдено");}catch(e){info="Сохранение повреждено";}}const card=document.createElement("article");card.className="save-slot-card";const heading=document.createElement("h3");heading.textContent="Слот 0"+slot;const desc=document.createElement("p");desc.innerHTML=info;const actions=document.createElement("div");actions.className="save-slot-actions";const save=document.createElement("button");save.className="menu-option save-primary";save.textContent="Сохранить сюда";save.onclick=()=>saveSlot(slot);const load=document.createElement("button");load.className="menu-option";load.textContent="Загрузить";load.disabled=!raw;load.onclick=()=>loadSlot(slot);const del=document.createElement("button");del.className="menu-option save-delete";del.textContent="Удалить";del.disabled=!raw;del.onclick=()=>deleteSlot(slot);actions.append(save,load,del);card.append(heading,desc,actions);list.appendChild(card);}}
document.getElementById("backSavesBtn").addEventListener("click",()=>{savesPanel.hidden=true;});
