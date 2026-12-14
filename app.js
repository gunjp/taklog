const $=s=>document.querySelector(s);
const element=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
const tabPaths = ['/', '/wish', '/plan'];
function tabFromLocation() {
  const path = location.pathname.replace('/index.html', '').replace(/\/$/, '') || '/';
  return Math.max(0, tabPaths.indexOf(path));
}
let lists=[[],[],[]],current=tabFromLocation(),genre='すべて',limit=24;
const genres=['すべて','マダミス','ストプレ','TRPG','オフライン'];
const messages=lists.map(()=>'読み込み中…');
const wishOrder=['マダミス','ストプレ','オフライン','TRPG'];
function rank(g){const i=wishOrder.indexOf(g);return i<0?wishOrder.length:i}
function domain(raw){try{const u=new URL(raw);if(u.protocol==='https:'){if(u.hostname==='mdms.jp')return 'mdms.jp';if(u.hostname==='booth.pm'||u.hostname.endsWith('.booth.pm'))return 'BOOTH'}}catch{}return ''}
function card(r){
 const article=element('article'),cover=element(domain(r.link)?'a':'div',r.title),body=element('div'),meta=element('div');article.className='card';cover.className='cover';body.className='body';meta.className='meta';
 if(domain(r.link)){cover.href=r.link;cover.target='_blank';cover.rel='noopener noreferrer';cover.setAttribute('aria-label',r.title+'の作品ページを開く')}
 if(r.image){const img=element('img');img.loading='lazy';img.alt='';img.onerror=()=>img.remove();img.src=r.image;cover.append(img)}
 if(r.score>=7){const badge=element('span',r.score>=9?'★':'☆');badge.title='評価 '+r.score+'/10';badge.setAttribute('aria-label',badge.title);badge.className='rec';cover.append(badge)}
 if(r.date)meta.append(element('time',r.date));
 if(r.genre && r.genre!=='その他'){
   const tag=element('span',r.genre);tag.dataset.genre=r.genre;meta.append(tag)
 }
 if(r.players){const tag=element('span',r.players+'人');tag.className='people';meta.append(tag)}
 const title=element('h2',r.title),character=element('div',r.character);
 title.title=r.title;character.title=r.character;character.className='character';
 if(meta.childElementCount)body.append(meta);body.append(title);if(r.character||current===0)body.append(character);article.append(cover,body);return article
}
let matchingRows=[];
function render(){
 $('#recommended').hidden=current!==0;
 $('.search').hidden=current!==0;$('#order').hidden=current!==0;
 const title=['プレイ履歴','気になる作品','プレイ予定'][current];$('h1').textContent=title;
 document.querySelectorAll('nav button').forEach((b,i)=>{b.classList.toggle('active',current===i);b.setAttribute('aria-pressed',current===i)});
 const term=$('#search').value.trim().normalize('NFKC').toLowerCase();
 const people=Number($('#players').value);
 const result=lists[current].filter(r=>(current!==0||$('#recommended').getAttribute('aria-pressed')!=='true'||r.score>=7)&&(!people||(people===8?r.players>=8:r.players===people))&&(genre==='すべて'||r.genre===genre)&&r.title.normalize('NFKC').toLowerCase().includes(term)).sort((a,b)=>{
   if(current===1)return rank(a.genre)-rank(b.genre)||(a.players||Infinity)-(b.players||Infinity);
   if(current===2)return (a.sortDate||Infinity)-(b.sortDate||Infinity);
   return (ratingFirst?b.score-a.score:0)||b.sortDate-a.sortDate
 });
 $('#genres').replaceChildren(...genres.map(g=>{const b=element('button',g);b.dataset.genre=g;b.classList.toggle('active',g===genre);b.setAttribute('aria-pressed',g===genre);b.onclick=()=>{genre=g;limit=24;render()};return b}));
 matchingRows=result;
 $('#count').textContent=result.length+' 作品';$('#status').textContent=messages[current];$('#grid').replaceChildren(...result.slice(0,limit).map(card));if(!result.length)$('#grid').append(element('p','作品がありません。'));$('#more').hidden=result.length<=limit
}
function switchTab(index) {
  current = index;
  genre = 'すべて';
  $('#search').value = '';
  $('#players').value = '';
  limit = 24;
  render();
}
$('nav').onclick = event => {
  const button = event.target.closest('button[data-list]');
  if (!button) return;
  const index = Number(button.dataset.list);
  if (index !== current) history.pushState(null, '', tabPaths[index] + location.search);
  switchTab(index);
};
window.addEventListener('popstate', () => switchTab(tabFromLocation()));
let ratingFirst=false;
$('#order').onclick=event=>{
  const selected=event.target.closest('button');
  if(!selected)return;
  ratingFirst=selected.value==='rating';
  for(const button of $('#order').children){
    button.setAttribute('aria-pressed',button===selected);
  }
  limit=24;
  render();
};
$('#players').onchange=$('#search').oninput=()=>{limit=24;render()};function appendNextPage(){
 if(limit>=matchingRows.length)return;
 const next=matchingRows.slice(limit,limit+24);
 $('#grid').append(...next.map(card));
 limit+=next.length;
 $('#more').hidden=limit>=matchingRows.length;
}
$('#more').onclick=appendNextPage;
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting))appendNextPage();
 });
 observer.observe($('#more'));
}
$('#recommended').onclick=e=>{
 const button=e.currentTarget;
 button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
 limit=24;render();
};
let prev=0;window.addEventListener('scroll',()=>{const y=Math.max(0,window.scrollY);if(Math.abs(y-prev)>4||y===0){$('header').classList.toggle('hiddenhead',y>60&&y>prev);prev=y}},{passive:true});
function csv(t){let out=[],row=[],v='',q=false;for(let i=0;i<t.length;i++){let c=t[i];if(c==='"'){if(q&&t[i+1]==='"'){v+='"';i++}else q=!q}else if(!q&&c===','){row.push(v);v=''}else if(!q&&c==='\n'){row.push(v.trim());out.push(row);row=[];v=''}else v+=c}row.push(v.trim());out.push(row);return out}
const sheetBase='https://docs.google.com/spreadsheets/d/1K9HapJ5P6Xvpvs0k0T-is2v-oNckiwakRXoBhN0d9Cc/gviz/tq?tqx=out:csv&sheet=';
async function read(tab,index){
 try{
 const direct=sheetBase+encodeURIComponent(tab);
 const res=await fetch(direct,{cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error();
 const [head,...data]=csv(await res.text());if(!head.includes('作品名'))throw Error();
 lists[index]=data.map(row=>Object.fromEntries(head.map((key,i)=>[key,(row[i]||'').trim()]))).filter(r=>r.作品名).map(r=>{
 const link=r.リンク;
 const date=r.プレイ日||'',parts=date.split('/').map(Number);
 const yearMonth=parts[0]>=1000 && parts[1]>=1 && parts[1]<=12;
 const shownDate=index===2 && yearMonth?parts[0]+'/'+String(parts[1]).padStart(2,'0'):date;
 const sortDate=parts.length===2 && yearMonth?Date.UTC(parts[0],parts[1]-1,1):parts.length===3?Date.UTC(parts[0],parts[1]-1,parts[2]):parts.length===2?Date.UTC(new Date().getFullYear(),parts[0]-1,parts[1]):0;
 return {title:r.作品名,character:r.キャラクター||'',date:shownDate,sortDate,genre:r.ジャンル||'その他',players:parseInt((r.人数||'').normalize('NFKC'),10)||0,score:Number(r.評価)||0,link,image:/^https?:\/\//.test(r.画像)?r.画像:''}
 });messages[index]='';
 }catch{messages[index]='作品を読み込めませんでした。再読み込みしてください。'}render()
}
$('#toggle').onclick=()=>{const open=$('#toggle').getAttribute('aria-expanded')!=='true';$('#toggle').setAttribute('aria-expanded',open);$('#filters').classList.toggle('open',open)};
async function start(){render();await Promise.all([read('プレイ履歴',0),read('気になる',1),read('予定',2)])}start();
