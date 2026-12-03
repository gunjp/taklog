export default {async fetch(request){
 const path=new URL(request.url).pathname.slice(1)||'index.html';
 if(Object.hasOwn(files,path))return new Response(files[path],{headers:{'Content-Type':types[path.split('.').pop()]}});
 const sheet=/^api\/sheet\/([012])$/.exec(path);
 if(sheet){const tab=['プレイ履歴','気になる','予定'][Number(sheet[1])];return fetch('https://docs.google.com/spreadsheets/d/1K9HapJ5P6Xvpvs0k0T-is2v-oNckiwakRXoBhN0d9Cc/gviz/tq?tqx=out:csv&sheet='+encodeURIComponent(tab))}
 const cover=/^api\/cover\/(\d+)$/.exec(path);
 if(cover){
   const page=await fetch('https://mdms.jp/scenarios/'+cover[1],{headers:{Accept:'text/html'}});
   if(page.ok){
     const html=await page.text();
     for(const tag of html.match(/<img\b[^>]*>/gi)||[]){
       const attr=name=>tag.match(new RegExp('(?:^|\\s)'+name+'=["\']([^"\']*)["\']','i'))?.[1]||'';
       const classes=attr('class').split(/\s+/);
       if(!attr('alt')||!classes.includes('aspect-video'))continue;
       const src=new URL(attr('src').replaceAll('&amp;','&'),'https://mdms.jp');
       if(src.origin!=='https://mdms.jp'||src.pathname!=='/_next/image')continue;
       src.searchParams.set('w','640');
       return new Response(null,{status:302,headers:{Location:src.href,'Cache-Control':'public,max-age=3600'}});
     }
   }
 }
 return new Response('',{status:404,headers:{'Cache-Control':'no-store'}})
}}
