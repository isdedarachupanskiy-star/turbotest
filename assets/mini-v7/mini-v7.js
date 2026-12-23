import './mini-v7-art.js';
import {createMarathon, size, validateMarathonBank} from './marathon.js?v=answer-lang-1';
export {createMarathon, size, validateMarathonBank};
const art = globalThis.TurboTestV7Art;
const $ = id => document.getElementById(id);
const node = (tag, cls, value) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (value) el.textContent = value;
  return el;
};
const count = '1\u202f287';
const navPages = ['home', 'tickets', 'lessons', 'guides', 'profile'];
const labels = {
  ru: {
    nav:['Главная','Билеты','Уроки','Шпаргалки','Профиль'], route:'Маршрут подготовки', ticket:'Все билеты', practice:'Практика',
    names:['Экзамен','Случайный билет','Марафон','Видеоуроки','Работа над ошибками','Шпаргалки'],
    details:['20 вопросов · 25 мин','Из 65 билетов','Все '+count+' вопросов','550 уроков · 3 бесплатно','Повтор вопросов · PRO','9 тем · первая бесплатно'],
    filters:['Все','Не пройдены','Пройдены'], empty:['','Все билеты пройдены.','Здесь появятся пройденные билеты.'],
    ticketTitle:'БИЛЕТ', ticketInfo:'65 бесплатных билетов · '+count+' вопросов', ticketQuestions:'вопросов', done:'Пройден',
    section:['Видеоуроки','Шпаргалки','Профиль','Что даёт PRO'],
    sectionMeta:['550 уроков','9 тем','TurboTest','TurboTest'],
    sectionInfo:['Первые 3 урока бесплатно.','Первая тема бесплатна.','Учебный прогресс и результаты','Все 65 билетов и пробный экзамен остаются бесплатными.'],
    guides:['Скоростные ограничения','Скорость и реакция','Где запрещена остановка','Аварийные и предупреждающие знаки','Габариты транспорта','Размещение груза','Буксировка','Протектор шин','Руль и тормозная система'],
    me:'Мои занятия', free:'Бесплатно', until:'PRO до', access:'Доступ PRO', results:'Результат', resume:'Продолжить · вопрос ', back:'Назад',
    promo:'Видеоуроки, разборы и повтор ошибок', stats:'Прогресс',
    finished:'Марафон завершён', restart:'Пройти марафон заново', score:'верных ответов', marquee:'Банк вопросов временно недоступен. Попробуй ещё раз.',
    perks:[['ВИДЕО','550 видеоуроков','Открой урок к нужному вопросу. Первые три видео бесплатно.'],['РАЗБОР','Почему ответ верный','После ответа прочитай объяснение. Разборы первого билета открыты всем.'],['АУДИО','Озвучка вопросов','Слушай вопросы на узбекском. Озвучка первого билета бесплатна.'],['ПДД','9 шпаргалок','Правила по темам. Первая тема бесплатна.'],['ПОВТОР','Работа над ошибками','Решай заново только вопросы, в которых ошибся.']], preview:'Посмотреть первый урок', bookmarks:'Сохранённые уроки',
  },
  uz: {
    nav:['Asosiy','Biletlar','Darslar','Eslatmalar','Profil'], route:'Tayyorgarlik yo‘li', ticket:'Barcha biletlar', practice:'Mashq',
    names:['Imtihon','Tasodifiy bilet','Marafon','Video darslar','Xatolar ustida ishlash','Eslatmalar'],
    details:['20 savol · 25 daqiqa','65 biletdan biri','Barcha '+count+' savol','550 dars · 3 tasi bepul','Qayta yechish · PRO','9 mavzu · birinchisi bepul'],
    filters:['Barchasi','Tugallanmagan','Tugagan'], empty:['','Barcha biletlarni tugatdingiz.','Tugatgan biletlaringiz shu yerda ko‘rinadi.'],
    ticketTitle:'BILET', ticketInfo:'65 ta bepul bilet · '+count+' ta savol', ticketQuestions:'ta savol', done:'Tugatildi',
    section:['Video darslar','Eslatmalar','Profil','PRO imkoniyatlari'],
    sectionMeta:['550 ta dars','9 ta mavzu','TurboTest','TurboTest'],
    sectionInfo:['Dastlabki 3 ta dars bepul.','Birinchi mavzu bepul.','O‘quv jarayoni va natijalar','65 ta bilet va sinov imtihoni obunasiz ham bepul.'],
    guides:['Tezlik me’yorlari','Tezlik va reaksiya','To‘xtash mumkin bo‘lmagan masofalar','Avariya va ogohlantirish belgilari','Transport vositasi o‘lchamlari','Yukni joylashtirish','Shatakka olish','Shina protektori','Rul va tormoz tizimi'],
    me:'Mashqlarim', free:'Bepul', until:'PRO muddati', access:'PRO obunasi', results:'Natija', resume:'Davom etish · savol ', back:'Orqaga',
    promo:'Video darslar, izohlar va xatolarni takrorlash', stats:'Natijalar',
    finished:'Marafon yakunlandi', restart:'Marafonni qayta boshlash', score:'to‘g‘ri javob', marquee:'Savollar yuklanmadi. Qayta urinib ko‘ring.',
    perks:[['VIDEO','550 ta video dars','Kerakli savolning video darsini oching. Dastlabki uchta video bepul.'],['IZOH','Nega javob to‘g‘ri?','Javob bergach, izohni o‘qing. Birinchi bilet izohlari hamma uchun ochiq.'],['AUDIO','Savollarni ovozli o‘qib berish','Savollarni o‘zbekcha tinglang. Birinchi bilet ovozi bepul.'],['YHQ','9 ta eslatma','Qoidalar mavzular bo‘yicha. Birinchi mavzu bepul.'],['TAKROR','Xatolar ustida ishlash','Faqat xato javob bergan savollaringizni qaytadan yeching.']], preview:'Birinchi darsni ko‘rish', bookmarks:'Saqlangan video darslar',
  },
  uz_cyrl: {
    nav:['Асосий','Билетлар','Дарслар','Эслатмалар','Профил'], route:'Тайёргарлик йўли', ticket:'Барча билетлар', practice:'Машқ',
    names:['Имтиҳон','Тасодифий билет','Марафон','Видео дарслар','Хатолар устида ишлаш','Эслатмалар'],
    details:['20 савол · 25 дақиқа','65 билетдан бири','Барча '+count+' савол','550 дарс · 3 таси бепул','Қайта ечиш · PRO','9 мавзу · биринчиси бепул'],
    filters:['Барчаси','Тугалланмаган','Тугаган'], empty:['','Барча билетларни тугатдингиз.','Тугатган билетларингиз шу ерда кўринади.'],
    ticketTitle:'БИЛЕТ', ticketInfo:'65 та бепул билет · '+count+' та савол', ticketQuestions:'та савол', done:'Тугатилди',
    section:['Видео дарслар','Эслатмалар','Профил','PRO имкониятлари'],
    sectionMeta:['550 та дарс','9 та мавзу','TurboTest','TurboTest'],
    sectionInfo:['Дастлабки 3 та дарс бепул.','Биринчи мавзу бепул.','Ўқув жараёни ва натижалар','65 та билет ва синов имтиҳони обунасиз ҳам бепул.'],
    guides:['Тезлик меъёрлари','Тезлик ва реакция','Тўхташ мумкин бўлмаган масофалар','Авария ва огоҳлантириш белгилари','Транспорт воситаси ўлчамлари','Юкни жойлаштириш','Шатакка олиш','Шина протектори','Рул ва тормоз тизими'],
    me:'Машқларим', free:'Бепул', until:'PRO муддати', access:'PRO обунаси', results:'Натижа', resume:'Давом этиш · савол ', back:'Орқага',
    promo:'Видео дарслар, изоҳлар ва хатоларни такрорлаш', stats:'Натижалар',
    finished:'Марафон якунланди', restart:'Марафонни қайта бошлаш', score:'тўғри жавоб', marquee:'Саволлар юкланмади. Қайта уриниб кўринг.',
    perks:[['ВИДЕО','550 та видео дарс','Керакли саволнинг видео дарсини очинг. Дастлабки учта видео бепул.'],['ИЗОҲ','Нега жавоб тўғри?','Жавоб бергач, изоҳни ўқинг. Биринчи билет изоҳлари ҳамма учун очиқ.'],['АУДИО','Саволларни овозли ўқиб бериш','Саволларни ўзбекча тингланг. Биринчи билет овози бепул.'],['ЙҲҚ','9 та эслатма','Қоидалар мавзулар бўйича. Биринчи мавзу бепул.'],['ТАКРОР','Хатолар устида ишлаш','Фақат хато жавоб берган саволларингизни қайтадан ечинг.']], preview:'Биринчи дарсни кўриш', bookmarks:'Сақланган видео дарслар',
  },
};
export const v7Copy = lang => labels[lang];
const trustedSvg = (el, markup) => { el.innerHTML = markup; return el; };
const use = key => '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-' + key + '"/></svg>';
function button(cls, text, action) {
  const b = node('button', cls, text); b.type = 'button'; b.addEventListener('click', action); return b;
}
function row(title, detail, icon, handler) {
  const b = button('v7-row', '', handler);
  const tx = node('span', 'v7-row-copy'); tx.append(node('b','',title));
  if (detail) tx.append(node('small','',detail));
  b.append(trustedSvg(node('span','symbol'),icon),tx,node('span','v7-chev','›'));
  b.lastChild.setAttribute('aria-hidden','true');
  return b;
}
function makeBanner(key) {
  const header = node('header', 'section-banner banner-' + key);
  const body = node('div', 'section-banner-body');
  const ident = node('div', 'section-ident');
  ident.append(node('i'), node('span'));
  body.append(ident,node('h1'),node('p'));
  header.append(body, ...trustedSvg(node('template'),art.sections[key]).content.childNodes);
  return header;
}
export function loadV7Style() {
  if (!art || art.version !== 7) throw Error('Visual pack unavailable');
  return Promise.all(['mini-v7-art.css','mini-v7.css'].map(name => new Promise((resolve,reject) => {
    const link = node('link');
    link.rel = 'stylesheet';
    link.href = new URL(name+'?v=7-3',import.meta.url);
    link.onload = resolve; link.onerror = reject;
    document.head.append(link);
  })));
}
export function mountV7(api) {
  const root = document.documentElement;
  const text = () => v7Copy(api.lang());
  const home = $('view-home');
  for (const id of ['freeTickets','ticketsHead','ticketsGrid','searchResults','premiumStatus','miniTicketsTitle']) $(id).style.setProperty('display','none','important');
  home.querySelector('.toolbar').style.setProperty('display','none','important');
  const main = home.parentElement;
  const legacyNav = document.querySelector('.mobile-nav');
  const nav = node('nav','v7-nav'); nav.id='nav';
  const navin = node('div','navin'); nav.append(navin); legacyNav.after(nav);
  const navLinks = navPages.map(k => {
    const b = button('navbtn','', () => api.nav(k));
    b.dataset.v7Nav=k;
    b.append(trustedSvg(node('span','navrail'),art.nav[k]), node('span','navlabel'));
    navin.append(b); return b;
  });

  const brand = document.querySelector('.header .brand');
  for (const [className, name, alt] of [['brandmark','logo.svg',''],['brandword','wordmark.svg','TurboTest']]) {
    const img=node('img',className); img.src = new URL(name,import.meta.url); img.alt=alt;
    $('goHome').append(img);
  }
  brand.querySelector('.brand-icon').classList.add('v7-old-brand');
  const headerInner = document.querySelector('.header-inner'); headerInner.classList.add('bar');

  const legacyHome=home.querySelector('.mini-home');
  legacyHome.classList.add('v7-old-home');
  for (const el of [legacyHome,home.querySelector('.home-modes'),home.querySelector(':scope>.hero')]) el.style.setProperty('display','none','important');
  const dash=node('div','v7-dashboard');
  const hero=node('section','hero v7-hero');
  const heroBody=node('div');
  const heroKicker=node('div','kicker'),heroTitle=node('h1'),heroDetail=node('p');
  const start=$('miniPractice'); start.classList.add('primary');
  heroBody.append(heroKicker,heroTitle,heroDetail,start); hero.append(heroBody);
  const left=node('div','v7-dashleft'), right=node('section','v7-dashright');
  const all=home.querySelector('.mini-all-tickets');
  all.classList.add('v7-all');
  left.append(hero,all);
  const practiceTitle=node('h2');
  const grid=node('div','v7-modegrid');
  const handlers = [()=>$('btnExam').click(), ()=>$('btnRandomTicket').click(), api.marathon, ()=>api.nav('lessons'), ()=>$('btnMyErrors').click(), ()=>api.nav('guides')];
  const symbols = [use('clock'),use('shuffle'),'<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h8a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h8"/></svg>',art.perks.video,art.perks.mistakes,use('book')];
  const cards=handlers.map((action,i)=>{
    const b=button('v7-mode','',action); b.dataset.v7Mode=String(i);
    const words=node('span','v7-mode-copy'); words.append(node('b'),node('small'));
    b.append(trustedSvg(node('span','v7-glyph'),symbols[i]),words); grid.append(b);return b;
  });
  right.append(practiceTitle,grid);
  dash.append(left,right);
  legacyHome.before(dash);
  const promo=row('TurboTest PRO','','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 7 4 3 4-6 4 6 4-3-2 12H6Z"/></svg>',api.pro); promo.classList.add('v7-home-pro'); dash.after(promo);

  const ticketHeading=node('header','ticket-heading');
  ticketHeading.append(node('h1'),node('p'));
  ticketHeading.firstChild.id='v7-tickets-title';
  const ticketFilters=node('div','ticket-filterbar v7-ticket-filters');
  ticketFilters.setAttribute('role','group'); ticketFilters.setAttribute('aria-labelledby','v7-tickets-title');
  let selectedFilter=0;
  const filterButtons=Array.from({length:3},(_,i)=>button('', '', () => {
    selectedFilter=i;
    filterTickets();
  }));
  ticketFilters.append(...filterButtons);
  const ticketsEmpty=node('p','v7-ticket-empty');
  const ticketsList=node('div','v7-ticket-grid');
  $('freeTickets').before(ticketHeading,ticketFilters,ticketsList,ticketsEmpty);
  function filterTickets() {
    const c=text();
    filterButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===selectedFilter)));
    let visible=0;
    Array.from(ticketsList.children).forEach((button,i)=>{
      const {total,status,answered}=api.ticketStatus(i);
      const done=status==='perfect'||status==='errors';
      const statusNode=button.querySelector('.v7-ticket-status');
      statusNode.textContent=done?c.done:answered?answered+' / '+total:total+' '+c.ticketQuestions;
      button.querySelector('.cap').textContent=c.ticketTitle;
      button.querySelector('.v7-ticket-meter i').style.width=(100 * (answered || 0) / total)+'%';
      button.classList.toggle('ticketdone',done);
      button.classList.toggle('ticketdoing',!done&&answered>0);
      button.hidden=Boolean(selectedFilter===1&&done||selectedFilter===2&&!done);
      if (!button.hidden) visible++;
    });
    ticketsEmpty.hidden=visible>0; ticketsEmpty.textContent=c.empty[selectedFilter];
  }
  function restyleTickets() {
    ticketsList.replaceChildren(...Array.from({length:65}, (_,i)=> {
      const b=home.querySelector('#freeTicketsGrid #ticket-card-'+(i+1)+', #ticketsGrid #ticket-card-'+(i+1)); if (!b) return '';
      b.classList.add('v7-ticket');
      const cap=node('span','cap');
      const number=node('span','num',String(i+1).padStart(2,'0'));
      const meter=node('span','v7-ticket-meter'); meter.append(node('i'));
      b.replaceChildren(cap,number,node('small','v7-ticket-status'),meter);
      return b;
    }));
    filterTickets();
  }

  const banners={};
  for(const key of ['lessons','guides','profile','pro']) {
    const h=makeBanner(key); banners[key]=h;
  }
  banners.lessons.querySelector('h1').id='v7-lessons-title';
  $('view-lessons').setAttribute('aria-labelledby','v7-lessons-title');
  $('view-lessons').prepend(banners.lessons);
  const guide=node('section','view v7-view');guide.id='view-guides';guide.hidden=true;
  const backGuide=button('v7-back','',()=>api.nav('home'));
  const guideList=node('div','v7-guide-list');
  const guideRows=art.guideOrder.map((id,i)=>{
    const b=row('', '', art.guides[id],()=>api.guide(i+1));
    b.firstChild.classList.add('guide-symbol'); b.dataset.v7Guide=String(i+1);
    const chip=node('span','v7-chip'); b.insertBefore(chip,b.lastChild);
    guideList.append(b); return b;
  });
  guide.append(backGuide,banners.guides,guideList);
  const profile=node('section','view v7-view');profile.id='view-profile';profile.hidden=true;
  const profileProgress=home.querySelector('.home-progress');
  const profileMenu=node('div','v7-profile-menu');
  const profileName=node('p','v7-profile-name');
  const lastResult=node('p','v7-marathon-result'); lastResult.setAttribute('role','status');
  const crown='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 7 4 3 4-6 4 6 4-3-2 12H6Z"/></svg>';
  const profilePro=row('','',crown,api.pro);
  const profileErrors=row('','',art.perks.mistakes,()=> $('btnMyErrors').click());
  const profileBookmarks=row('','',art.perks.video,api.saved);
  const profileMenuTitle=node('h2');
  profileMenu.append(profileMenuTitle,profilePro,profileErrors,profileBookmarks,lastResult,$('miniReferral'));
  const licenses = node('a','v7-licenses-link');
  licenses.target = '_blank'; licenses.rel = 'noopener noreferrer';
  profile.append(banners.profile,profileName,profileProgress,profileMenu,licenses);
  main.append(guide,profile);
  const sub=$('subscriptionTitle');
  sub.before(banners.pro);

  function sectionCopy() {
    const c=text();
    const keys=['lessons','guides','profile','pro'];
    for(const [i,key] of keys.entries()){
      banners[key].querySelector('.section-ident span').textContent=c.sectionMeta[i];
      banners[key].querySelector('h1').textContent=c.section[i];
      banners[key].querySelector('p').textContent=c.sectionInfo[i];
    }
    if (!banners.pro.id) banners.pro.id='v7-pro-banner';
    banners.pro.querySelector('h1').id='v7-pro-title';
    $('subscriptionModal').querySelector('[role="dialog"]').setAttribute('aria-labelledby','v7-pro-title');
    profileName.textContent=api.name();
    const lang=api.lang();
    licenses.textContent={ru:'Лицензии',uz:'Litsenziyalar',uz_cyrl:'Лицензиялар'}[lang];
    licenses.href=new URL('licenses.html#'+({ru:'ru',uz:'uz',uz_cyrl:'uz-cyrl'})[lang],import.meta.url);
    guideRows.forEach((b,i)=>{
      const title=b.querySelector('b');
      title.textContent=c.guides[i]; b.querySelector('.v7-chip').textContent=i===0?c.free:'PRO';
    });
    backGuide.textContent='‹ '+c.back;
    profileMenuTitle.textContent=c.me;
    profilePro.querySelector('b').textContent=c.access;
    profilePro.querySelector('small')?.remove();
    if(api.proUntil()) profilePro.querySelector('.v7-row-copy').append(node('small','',c.until+' · '+api.proUntil()));
    profileErrors.querySelector('b').textContent=c.names[4];
    profileBookmarks.querySelector('b').textContent=c.bookmarks;
    const last=api.marathonData()?.last;
    lastResult.hidden=!last;
    lastResult.textContent=last ? c.names[2]+': '+last.correct.toLocaleString(api.lang()==='ru'?'ru':'uz')+' / '+count+' '+c.score : '';
    profileProgress.querySelector('h2').textContent=c.stats;
  }
  function paint() {
    const c=text();
    heroKicker.textContent=c.route;
    const num=String(api.homeTicket()).padStart(2,'0');
    heroTitle.textContent=api.lang()==='uz'?num+'-bilet':api.lang()==='uz_cyrl'?num+'-билет':'Билет '+num;
    heroDetail.textContent=$('miniPracticeDetail').textContent;
    const goText={ru:'Начать билет',uz:'Biletni boshlash',uz_cyrl:'Билетни бошлаш'};
    if(!api.draftExists()) $('miniPracticeAction').textContent=goText[api.lang()];
    practiceTitle.textContent=c.practice;
    $('miniAllTickets').textContent=c.ticket;
    promo.querySelector('.v7-row-copy').replaceChildren(node('b','','TurboTest PRO'),node('small','',c.promo));
    promo.hidden=api.hasAccess();
    cards.forEach((b,i)=>{
      b.querySelector('b').textContent=c.names[i];
      const run=i===2&&api.marathonData()?.run;
      b.querySelector('small').textContent=run?(run.done?c.results:c.resume+(run.index+1)):c.details[i];
    });
    navLinks.forEach((link,i)=>link.querySelector('.navlabel').textContent=c.nav[i]);
    nav.setAttribute('aria-label',c.nav.join(' · '));
    ticketHeading.querySelector('h1').textContent=c.nav[1];
    ticketHeading.querySelector('p').textContent=c.ticketInfo;
    filterButtons.forEach((b,i)=>b.textContent=c.filters[i]);
    sectionCopy();
    filterTickets();
  }
  function perks(list) {
    const c=text(), keys=['video','reason','audio','guides','mistakes'];
    list.classList.add('perks');
    list.replaceChildren(...c.perks.map(([meta,title,body],i)=>{
      const key=keys[i],li=node('li','perk perk-'+key+(i===0?' feature':''));
      const head=node('div','perkhead');
      head.append(trustedSvg(node('span','perkicon'),art.perks[key]),node('span','perkmeta',meta));
      li.append(head,node('h3','',title),node('p','',body));
      if(i===0) {
        li.prepend(trustedSvg(node('div','featurefilm'),art.perkFilm)); li.firstChild.setAttribute('aria-hidden','true');
        li.append(button('perklink',c.preview,api.preview));
      }
      if(i===1) {
        const link=node('a','v7-rule-link','Lex.uz');
        link.href=api.lang()==='ru'?'https://lex.uz/ru/docs/5953887':'https://lex.uz/uz/docs/-5953883';
        link.target='_blank'; link.rel='noopener noreferrer'; li.append(link);
      }
      return li;
    }));
  }
  function show(page, view) {
    guide.hidden=view!=='guides';
    profile.hidden=view!=='profile';
    navLinks.forEach(link=>{
      const selected=link.dataset.v7Nav===page;
      link.classList.toggle('active',selected);
      if(selected) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
    });
    if (view==='guides'||view==='profile') paint();
  }
  root.dataset.miniV7='';
  paint();
  show('home',root.dataset.miniView);
  return {paint, restyleTickets, perks, show};
}
