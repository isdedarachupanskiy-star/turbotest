
export function mountRoad({items, watched, lang, open, select, icon, data, jump}) {
  const locale = {ru:0,uz:1,uz_cyrl:2}[lang] ?? 0;
  const say = (ru,uz,cy) => [ru,uz,cy][locale];
  const elem = (tag, name, value) => {
    const n = document.createElement(tag);
    if (name) n.className=name;
    if (value) n.textContent=value;
    return n;
  };
  const available = new Map(items.map(i=>[i.global,i]));
  const byNumber = new Map(data.lessons.map(item=>[item[0],item]));
  const out = elem('section','tt-prod-road');
  const lead = elem('div','tpr-lead');
  lead.append(elem('h2','',say('Темы видеоуроков','Videodars mavzulari','Видеодарс мавзулари')));
  const tools = elem('div','tpr-tools');
  const input = elem('input');input.type='search';
  input.placeholder=say('Номер или тема','Raqam yoki mavzu','Рақам ёки мавзу');input.setAttribute('aria-label',input.placeholder);
  const selectTopic = elem('select');
  selectTopic.setAttribute('aria-label',say('Перейти к теме','Mavzuga o‘tish','Мавзуга ўтиш'));
  const map = elem('div','tpr-map');
  tools.append(input,selectTopic);out.append(lead,tools,map);
  const groups = data.categories.map(x=>({key:x[0], title:x[locale+1], ids:x[4].filter(n=>available.has(n))})).filter(group=>group.ids.length);
  const covered=new Set(groups.flatMap(g=>g.ids));
  const rest=items.map(i=>i.global).filter(n=>!covered.has(n));
  if(rest.length) groups.push({key:'other',title:say('Другие уроки','Boshqa darslar','Бошқа дарслар'),ids:rest});
  const makeOption=(value,title)=>{const option=elem('option','',title);option.value=value;return option;};
  selectTopic.append(makeOption('',say('Перейти к теме…','Mavzuga o‘tish…','Мавзуга ўтиш…')),...groups.map(g=>makeOption(g.key,g.title)));
  selectTopic.addEventListener('change',()=>{if(!selectTopic.value)return;input.value='';render();jump(map.querySelector('[data-topic="'+selectTopic.value+'"]'));});
  const svg=(name)=>document.createElementNS('http://www.w3.org/2000/svg',name);
  function render(){
    const q = input.value.toLowerCase().trim();
    const found = /^(?:№|#)?\s*(\d+)$/.exec(q);
    const scenes = [];
    for(const [gi,group] of groups.entries()) {
      const ids=group.ids.filter(n=>{const m=byNumber.get(n);return !q || (found ? +found[1]===n : [m?.[locale+2], available.get(n)?.sourceId, group.title].join(' ').toLowerCase().includes(q));});
      if(!ids.length)continue;
      const chapter=elem('section','tpr-chapter');chapter.dataset.topic=group.key;
      const title=elem('header','tpr-chapter-title');title.append(elem('span','tpr-chapter-n',String(gi+1).padStart(2,'0')),elem('h3','',group.title),elem('span','tpr-count',String(ids.length)));
      const road=elem('div','tpr-track');const h=124+(ids.length-1)*102;road.style.height=h+'px';
      const curve=[45,56,63,60,50,40,35,39],pos=ids.map((_,i)=>[curve[(i+gi*2)%8],49+i*102]);
      let d='M50 0 C50 17 '+pos[0][0]+' 28 '+pos[0].join(' ');
      for(let j=1;j<pos.length;j++){const [x,y]=pos[j],[prev,y0]=pos[j-1];const mid=(y+y0)/2;d+=' C'+prev+' '+mid+' '+x+' '+mid+' '+x+' '+y;}
      d+=' C'+pos.at(-1)[0]+' '+(h-45)+' 50 '+(h-24)+' 50 '+h;
      const path=svg('svg');path.setAttribute('viewBox','0 0 100 '+h);path.setAttribute('preserveAspectRatio','none');path.setAttribute('aria-hidden','true');path.classList.add('tpr-line');
      for(const style of ['shoulder','asphalt','marking']){const line=svg('path');line.setAttribute('d',d);line.classList.add(style);path.append(line);}
      road.append(path);
      ids.forEach((n,i)=>{
        const item=available.get(n),m=byNumber.get(n);
        const [x,y]=pos[i],stop=elem('div','tpr-stop');
        stop.style.cssText='left:'+x+'%;top:'+y+'px';
        const index='№'+String(n).padStart(3,'0'), title=m?.[locale+2]||index,canPlay=item.free||open;
        const button=elem('button','tpr-node'+(item.free?' is-free':'')+(watched.has(n)?' is-watched':''));
        button.type='button';button.dataset.tprLesson=n;
        button.setAttribute('aria-label',[index,title,item.free?say('Бесплатно','Bepul','Бепул'):'PRO'].join(' · '));
        button.append(icon(watched.has(n)?'check':canPlay?'play':'lock'),elem('span','tpr-number',index));
        button.addEventListener('click',()=>select(item,button));stop.append(button);
        if(title!==index)stop.append(elem('span','tpr-title',title));
        const image=m?.[1]&&data.thumbs[m[1]];
        if(image){
          const fig=elem('figure','tpr-side '+(x>50?'to-left':'to-right')+(data.wide.includes(+m[1])?' is-wide':data.portrait.includes(+m[1])?' is-portrait':''));
          const photo=elem('img');photo.alt='';photo.loading='lazy';photo.decoding='async';photo.src='data:image/webp;base64,'+image;
          if(data.crop[m[1]]) photo.style.setProperty('--tpr-crop','inset('+data.crop[m[1]]+')');
          fig.append(photo);stop.append(fig);
        }
        road.append(stop);
      });
      chapter.append(title,road);scenes.push(chapter);
    }
    map.replaceChildren(...scenes.length?scenes:[elem('p','tpr-empty',say('Урок не найден','Dars topilmadi','Дарс топилмади'))]);
  }
  input.addEventListener('input',render);
  render();
  return out;
}

