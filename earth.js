(async function(){
  var $=function(s,e){return (e||document).querySelector(s)},$$=function(s,e){return [].slice.call((e||document).querySelectorAll(s))};
  var people=window.INFLUENCERS||[],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(max-width:820px)');
  var CHANNELS=['인스타그램','유튜브','틱톡'];
  var TYPES={'스킨케어':['ng-serum','건성 피부 · 데일리 루틴'],'메이크업':['ng-face','발색 · 지속력'],'마스크팩':['ng-mask-packs','꾸준히 써보는 루틴'],'바디':['ng-hand','향 · 사용감'],'클렌징':['ng-cleansing','세안 · 메이크업 지우기'],'클린뷰티':['ng-cream','일상 속 장면'],
    '선케어':['photo-1737007516314-27508948ab4e','자외선 차단 · 야외 활동'],
    '헤어':['photo-1655892810227-c0cffe1d9717','두피 · 스타일링'],
    '향수':['photo-1622618991746-fe6004db3a47','향 · 분위기'],
    '네일':['photo-1759526997116-c8f4f2431869','컬러 · 손끝 관리'],
    '이너뷰티':['photo-1624362772755-4d5843e67047','먹는 뷰티 · 건강 습관'],
    '뷰티기기':['photo-1711563658804-b92581235e15','홈케어 · 사용법'],
    '남성 그루밍':['photo-1524230616393-d6229fcd2eff','면도 · 피부 관리'],
    '패션':['photo-1558769132-cb1aea458c5e','코디 · 데일리룩'],
    '일상·여행':['photo-1614427771426-50fa133eebcf','브이로그 · 여행 파우치']};
  var LEVEL=['','국가','권역','광역','시·군·구'];
  var state={at:'',type:'',channel:'',q:''},area={},kids={'':[]};

  var geo=await fetch('earth-areas.json?v=1').then(function(r){return r.json()});
  geo.features.forEach(function(f){
    var p=f.properties,up=p.id.split('/').slice(0,-1).join('/');
    area[p.id]={id:p.id,up:up,lv:p.lv,name:p.id.split('/').pop(),sub:p.sub,c:p.c,b:p.b,f:f};
    (kids[up]=kids[up]||[]).push(p.id);
  });
  kids['']=['대한민국','일본','베트남','아랍에미리트'];
  var open=function(id){return id.split('/')[0]==='대한민국'};

  // 조건에 맞는 사람
  function match(p,skipType){return (!state.channel||p.channel===state.channel)&&(skipType||!state.type||p.types.indexOf(state.type)>-1)}
  function within(id,skipType){return people.filter(function(p){return match(p,skipType)&&(!id||p.at===id||p.at.indexOf(id+'/')===0)})}

  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function face(p){return p.photo?'<img class="face" src="'+esc(p.photo)+'" alt="">':'<span class="face">'+esc(p.name.slice(0,1))+'</span>'}
  function stack(l){return '<span class="stack">'+l.slice(0,5).map(face).join('')+'</span>'}
  function count(n,id){return n?'<em>'+n+'</em>':(!id||open(id)?'<em class="wait">모집 중</em>':'<em class="wait soon">준비 중</em>')}
  function areaItem(id){
    var a=area[id],l=within(id),n=(kids[id]||[]).length;
    return '<li><button type="button" class="item" data-go="'+id+'">'+(l[0]?face(l[0]):'')+'<span class="tx"><strong>'+a.name+'</strong><small>'+(n?'지역 '+n+'곳':a.sub||area[a.up].name)+'</small></span>'+count(l.length,id)+'</button></li>';
  }
  function typeItem(t){
    var l=within(state.at,true).filter(function(p){return p.types.indexOf(t)>-1});
    return '<li><button type="button" class="item" data-type="'+t+'"><img class="face" src="'+(/^photo-/.test(TYPES[t][0])?'https://images.unsplash.com/'+TYPES[t][0]+'?w=144&h=144&fit=crop&q=70':'img/'+TYPES[t][0]+'.jpg?v=3')+'" alt=""><span class="tx"><strong>'+t+'</strong><small>'+TYPES[t][1]+'</small></span>'+(l.length?stack(l):'')+count(l.length,state.at)+'</button></li>';
  }
  function personItem(p){
    return '<li><a class="item" target="_blank" rel="noopener" href="'+esc(/^https:\/\//.test(p.url||'')?p.url:'#')+'">'+face(p)+'<span class="tx"><strong>'+esc(p.name)+'</strong><small>'+esc(p.handle)+' · '+esc(p.types.join(', '))+'</small></span></a></li>';
  }
  function section(t,items,cls){return items.length?'<h3>'+t+'<span>'+items.length+'</span></h3><ul class="'+cls+'">'+items.join('')+'</ul>':''}
  function empty(){
    return !state.at||open(state.at)
      ?'<div class="empty">아직 공개된 크리에이터가 없습니다.<br>'+(state.at?area[state.at].name+'의 ':'')+'첫 크리에이터로 합류해 주세요.<br><a href="./?type=creator#contact">인플루언서로 합류하기</a></div>'
      :'<div class="empty">'+area[state.at].name+' 크리에이터와의 연결을 준비하고 있습니다.</div>';
  }

  var list=$('.list'),input=$('.search input');
  function results(){
    var q=state.q.toLowerCase(),has=function(s){return String(s).toLowerCase().indexOf(q)>-1};
    return {areas:Object.keys(area).filter(function(id){return has(area[id].name)||has(area[id].sub)}).slice(0,30),types:Object.keys(TYPES).filter(has),
      people:people.filter(function(p){return match(p)&&(has(p.name)||has(p.handle))}).slice(0,30)};
  }
  function render(){
    var h='',a=area[state.at],l=within(state.at);
    if(state.q){
      var r=results();
      h=section('지역',r.areas.map(areaItem),'rows')+section('분야',r.types.map(typeItem),'rows')+section('크리에이터',r.people.map(personItem),'rows')||'<div class="empty">"'+esc(state.q)+'"에 맞는 결과가 없습니다.</div>';
    }else{
      if(a||state.type){
        var path=a?state.at.split('/').map(function(_,i,s){return s.slice(0,i+1).join('/')}):[];
        h='<div class="crumb"><button type="button" data-go="">지구</button>'+path.map(function(id,i){return '<span>›</span>'+(i<path.length-1?'<button type="button" data-go="'+id+'">'+area[id].name+'</button>':'<b>'+area[id].name+'</b>')}).join('')+(state.type?'<span>›</span><b>'+state.type+'</b>':'')+'</div>'+
          '<span class="badge">'+(a?LEVEL[a.lv]:'분야')+'</span><h2 tabindex="-1">'+(a?a.name:state.type)+'</h2><p class="sum">'+(l.length?'크리에이터 '+l.length+'명':!a||open(state.at)?'크리에이터 모집 중':'준비 중')+(a&&kids[state.at]?' · 지역 '+kids[state.at].length+'곳':'')+(a&&state.type?' · '+state.type:'')+'</p>';
      }
      h+=section(state.at?'지역':'나라',(kids[state.at]||[]).map(areaItem),'grid');
      if(!state.type) h+=section('분야',Object.keys(TYPES).map(typeItem),'rows');
      if(a||state.type) h+=l.length?section('크리에이터',l.map(personItem),'rows'):empty();
    }
    list.innerHTML=h;
    $('.tabs').innerHTML=['전체'].concat(CHANNELS).map(function(c,i){return '<button type="button" data-channel="'+(i?c:'')+'" aria-pressed="'+((i?c:'')===state.channel)+'">'+c+'</button>'}).join('');
    $('.finder .round').classList.toggle('on',!!state.type);
    [['channel',state.channel,'채널'],['type',state.type,'분야'],['area',a&&a.name,'지역']].forEach(function(c){var b=$('.chip[data-menu='+c[0]+']');b.classList.toggle('on',!!c[1]);b.firstChild.textContent=c[1]||c[2]});
    $('.wipe').hidden=!input.value;
    if(map) dots();
  }

  // 화면 이동: 주소에 남겨서 뒤로 가기가 됨
  function url(){var s=new URLSearchParams();['at','type','channel'].forEach(function(k){if(state[k])s.set(k,state[k])});s=s.toString();return location.pathname+(s?'?'+s:'')}
  function set(o,still){
    Object.assign(state,{q:''},o);input.value='';
    if(url()!==location.pathname+location.search) history.pushState(null,'',url());
    list.scrollTop=0;render();if(!still)fly();
  }
  function read(){
    var s=new URLSearchParams(location.search);
    state.at=area[s.get('at')]?s.get('at'):'';state.type=TYPES[s.get('type')]?s.get('type'):'';state.channel=CHANNELS.indexOf(s.get('channel'))>-1?s.get('channel'):'';
  }
  addEventListener('popstate',function(){read();state.q=input.value='';render();fly()});

  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-go],[data-type],[data-channel],[data-menu],.reset,.wipe');
    if(!e.target.closest('.menu,[data-menu]')) shut();
    if(!t) return;
    if(t.dataset.go!==undefined){set({at:t.dataset.go});if(phone.matches)sheet(1)}
    else if(t.dataset.type!==undefined) set({type:t.dataset.type},!state.q);
    else if(t.dataset.channel!==undefined) set({channel:t.dataset.channel},true);
    else if(t.dataset.menu) menu(t);
    else if(t.matches('.wipe')){input.value=state.q='';render();input.focus()}
    else set({at:'',type:'',channel:''});
  });
  input.addEventListener('input',function(){state.q=input.value.trim();render();if(state.q&&phone.matches)sheet(2)});
  input.addEventListener('focus',function(){if(!phone.matches)fold(false)});
  input.addEventListener('keydown',function(e){
    if(e.key==='Escape'){input.value=state.q='';render()}
    if(e.key!=='Enter'||e.isComposing) return;
    var f=$('.item',list);if(state.q&&f){f.click();input.blur()}
  });

  // 고르기 메뉴
  var pop=null,popFrom=null;
  function shut(){if(pop){pop.remove();popFrom.setAttribute('aria-expanded','false');pop=null}}
  function menu(b){
    var again=pop&&popFrom===b;shut();if(again) return;
    var k=b.dataset.menu,key=k==='area'?'at':k,opts=k==='type'?Object.keys(TYPES):k==='channel'?CHANNELS:kids[''].concat(kids['대한민국']);
    pop=document.createElement('div');pop.className='menu';pop.setAttribute('role','menu');popFrom=b;b.setAttribute('aria-expanded','true');
    pop.innerHTML=[''].concat(opts).map(function(o){return '<button type="button" role="menuitemradio" aria-checked="'+(state[key]===o)+'" data-v="'+o+'">'+(o?o.split('/').pop():'전체')+'</button>'}).join('');
    document.body.appendChild(pop);
    var r=b.getBoundingClientRect();pop.style.top=r.bottom+6+'px';pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pop.offsetWidth-8))+'px';
    pop.addEventListener('click',function(e){var v=e.target.closest('button');if(!v)return;var o={};o[key]=v.dataset.v;shut();set(o,key!=='at')});
    $('button',pop).focus();
  }
  addEventListener('keydown',function(e){
    if(!pop) return;
    if(e.key==='Escape'){shut();popFrom.focus()}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){var l=$$('button',pop),i=l.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);l[(i+l.length)%l.length].focus();e.preventDefault()}
  });

  // 목록 접기 (컴퓨터)
  function fold(on){
    if(document.body.classList.contains('fold-on')===on) return;
    document.body.classList.toggle('fold-on',on);
    var b=$('.fold');b.setAttribute('aria-expanded',!on);b.setAttribute('aria-label',on?'목록 펼치기':'목록 접기');
    if(map) map.resize();stars();
  }
  $('.fold').addEventListener('click',function(){fold(!document.body.classList.contains('fold-on'))});

  // 목록 끌어올리기 (휴대폰)
  var panel=$('#panel'),grab=$('.grab'),step=1,from=null;
  function heights(){return [104,innerHeight*.36,innerHeight-120]}
  function sheet(i){step=i;document.documentElement.style.setProperty('--sheet',heights()[i]+'px')}
  grab.addEventListener('pointerdown',function(e){from={y:e.clientY,h:panel.offsetHeight,move:false};grab.setPointerCapture(e.pointerId);panel.classList.add('drag')});
  grab.addEventListener('pointermove',function(e){
    if(!from) return;var d=from.y-e.clientY;if(Math.abs(d)>5)from.move=true;
    from.now=Math.max(90,Math.min(innerHeight-120,from.h+d));document.documentElement.style.setProperty('--sheet',from.now+'px');
  });
  function drop(){
    if(!from) return;panel.classList.remove('drag');
    var h=from.now,b=0;if(from.move) heights().forEach(function(v,i){if(Math.abs(v-h)<Math.abs(heights()[b]-h))b=i}); else b=step===1?2:1;
    from=null;sheet(b);
  }
  grab.addEventListener('pointerup',drop);grab.addEventListener('pointercancel',drop);
  grab.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();sheet(step===1?2:1)}});

  // 별
  function stars(){
    var c=$('#stars'),r=Math.min(devicePixelRatio||1,2),w=c.width=c.clientWidth*r,h=c.height=c.clientHeight*r,x=c.getContext('2d'),s=7;
    function rnd(){s=(s*16807)%2147483647;return s/2147483647}
    x.fillStyle='#07070a';x.fillRect(0,0,w,h);
    function band(t){return h*(.52+.3*t)+Math.sin(t*5)*h*.05}
    for(var i=0;i<90;i++){
      var t=rnd(),X=t*w,Y=band(t)+(rnd()-.5)*h*.2,R=(.05+rnd()*.13)*w,g=x.createRadialGradient(X,Y,0,X,Y,R);
      g.addColorStop(0,i%4?'rgba(150,132,118,.11)':'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(X-R,Y-R,R*2,R*2);
    }
    var n=w*h/(230*r*r);
    for(i=0;i<n;i++){t=rnd();var near=rnd()<.45;x.fillStyle='rgba(255,'+(235+rnd()*20|0)+','+(220+rnd()*35|0)+','+(.2+Math.pow(rnd(),4)*.8)+')';
      Y=near?band(t)+(rnd()+rnd()-1)*h*.26:rnd()*h;var d=(rnd()<.02?1.5:.75)*r;x.fillRect(t*w,Y,d,d)}
  }

  var map=null,marks=[],LAND=4.2;
  read();sheet(1);render();stars();

  var GIBS='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/';

  var RC=[104,24];
  function home(){
    var e=$('#map'),w=e.clientWidth,h=phone.matches?innerHeight*.64-110:e.clientHeight,r=Math.min(w*(phone.matches?.46:.4),h*(phone.matches?.46:.36))*1.19;
    return Math.log2(r*2*Math.PI*Math.cos(RC[1]*Math.PI/180)/512);
  }
  function pad(m){return phone.matches?{top:112+m,bottom:innerHeight*.36+m,left:m,right:m}:{top:m,bottom:m,left:m,right:m}}
  function fly(){
    if(!map) return;
    var a=area[state.at],d=calm?0:1700;
    if(!a) map.easeTo({center:RC,zoom:home(),padding:pad(0),bearing:0,pitch:0,duration:d});
    else{
      map.setPadding({top:0,bottom:0,left:0,right:0});
      map.fitBounds([[a.b[0],a.b[1]],[a.b[2],a.b[3]]],{padding:pad(phone.matches?22:64),maxZoom:13,bearing:0,pitch:0,duration:d,linear:false});
    }
  }

  // 지금 보여 줄 지역: 고른 곳의 아래 지역 + 거쳐 온 단계의 옆 지역
  function shown(){
    if(!state.at) return kids[''];
    var ids=[],p=state.at.split('/'),on=p.map(function(_,i){return p.slice(0,i+1).join('/')});
    kids[''].forEach(function(c){ids=ids.concat(kids[c])});
    on.slice(1).forEach(function(id){ids=ids.concat(kids[id]||[])});
    return ids.filter(function(id){return on.indexOf(id)<0||!kids[id]});
  }
  function dots(){
    marks.forEach(function(m){m.remove()});marks=[];
    var ids=state.q?kids['']:shown();
    ids.forEach(function(id){
      var a=area[id],l=within(id),n=l.length,e=document.createElement('button'),leaf=id===state.at,big=a.lv<4;
      e.type='button';e.dataset.go=id;
      if(leaf&&n){e.className='crew';e.innerHTML=stack(l)+'<span>'+a.name+'</span>';e._s=70}
      else{
        var s=n?(big?52+Math.min(34,Math.sqrt(n)*4):46):(a.lv===1?66:big?52:44),word=open(id)?'모집 중':'준비 중';
        e.className='dot'+(n&&big||!n&&a.lv===1&&open(id)?' full':n?' line':'');e.style.setProperty('--s',s+'px');e._s=s;
        e.innerHTML='<span>'+a.name+(a.sub&&a.lv>1?'<i>('+a.sub+')</i>':'')+'</span>'+(n?'<b>'+n+'</b>':a.lv<3?'<b class="w">'+word+'</b>':'<b>0</b>');
      }
      e.setAttribute('aria-label',a.name+', '+(n?'크리에이터 '+n+'명':open(id)?'모집 중':'준비 중')+', 누르면 확대');
      var m=new maplibregl.Marker({element:e,opacityWhenCovered:'0'}).setLngLat(a.c).addTo(map);m._size=e._s;marks.push(m);
    });
    spread();paint();
  }
  // 겹치는 동그라미를 서로 밀어냄
  function spread(){
    var p=marks.map(function(m){var q=map.project(m.getLngLat());return {x:q.x,y:q.y,ox:q.x,oy:q.y,r:m._size/2+3}});
    if(p.length>90) p.forEach(function(q){if(q.x<-80||q.y<-80||q.x>innerWidth+80||q.y>innerHeight+80)q.off=true});
    for(var k=0;k<40;k++) for(var i=0;i<p.length;i++) for(var j=i+1;j<p.length;j++){
      var a=p[i],b=p[j];if(a.off||b.off) continue;
      var dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.1,o=(a.r+b.r-d)/2;
      if(o>0){dx=dx/d*o*.6;dy=dy/d*o*.6;a.x-=dx;a.y-=dy;b.x+=dx;b.y+=dy}
    }
    marks.forEach(function(m,i){var q=p[i],x=q.x-q.ox,y=q.y-q.oy,l=Math.hypot(x,y),k=l>90?90/l:1;m.setOffset([x*k,y*k])});
  }
  // 고른 지역의 테두리와 바깥쪽 흐림
  function paint(){
    if(!map.getLayer('area-line')) return;
    var on=state.at,a=area[on];
    map.setFilter('area-line',['in',['get','id'],['literal',on?shown():[]]]);
    map.setFilter('area-on',['==',['get','id'],on]);
    var holes=a?a.f.geometry.coordinates.map(function(p){return p[0]}):[],b=a&&a.b;
    map.getSource('veil').setData(a&&a.lv>1?{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[b[0]-20,Math.max(-80,b[1]-20)],[b[2]+20,Math.max(-80,b[1]-20)],[b[2]+20,Math.min(80,b[3]+20)],[b[0]-20,Math.min(80,b[3]+20)],[b[0]-20,Math.max(-80,b[1]-20)]]].concat(holes)}}:{type:'FeatureCollection',features:[]});
  }

  var over,fade;
  try{
    var style=await fetch('https://tiles.openfreemap.org/styles/liberty').then(function(r){if(!r.ok)throw Error(r.status);return r.json()});
    fade=function(v){return ['interpolate',['linear'],['zoom'],LAND-.6,v,LAND+.4,0]};
    style.light={anchor:'viewport',position:[1.5,0,180],intensity:.3};
    style.projection={type:'globe'};
    style.sky={'atmosphere-blend':['interpolate',['linear'],['zoom'],0,.5,LAND,.4,LAND+1.5,0]};
    // 작은 사진 4장을 먼저 띄우고 선명한 사진(day)을 그 위에 덮음
    style.sources.base={type:'raster',tileSize:256,minzoom:1,maxzoom:1,tiles:[GIBS+'BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg']};
    style.sources.day={type:'raster',tileSize:256,maxzoom:6,tiles:[GIBS+'BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'],attribution:'위성 사진 NASA GIBS'};
    style.sources.areas={type:'geojson',data:geo,attribution:'경계 통계청, Natural Earth'};
    style.sources.veil={type:'geojson',data:{type:'FeatureCollection',features:[]}};
    style.layers=style.layers.filter(function(l){return !/^poi_|building-3d|us-interstate|shield_us/.test(l.id)});
    style.layers.forEach(function(l){
      if(l.id==='background') l.paint['background-color']=['interpolate',['linear'],['zoom'],LAND-.6,'#1d3f73',LAND+.4,'#f8f4f0'];
      if(l.id==='water') l.paint['fill-color']='#9cc4ea';
      if(l.id==='natural_earth') l.paint['raster-opacity']=['interpolate',['linear'],['zoom'],5,.75,7.5,0],l.minzoom=LAND-.6,l.maxzoom=7.5;
      var t=l.layout&&l.layout['text-field'];
      if(t&&/name/.test(JSON.stringify(t))) l.layout['text-field']=['case',['==',['get','name:ko'],'조선민주주의인민공화국'],'북한',['coalesce',['get','name:ko'],['get','name']]];
      if(/^label_(state|city|town|village|other)/.test(l.id)) l.minzoom=Math.max(l.minzoom||0,LAND+.8);
    });
    var at=style.layers.findIndex(function(l){return l.type==='symbol'});
    over=style.layers[at].id;
    style.layers.splice(at,0,
      {id:'veil',type:'fill',source:'veil',paint:{'fill-color':'#8d8388','fill-opacity':.3,'fill-antialias':false}},
      {id:'area-line',type:'line',source:'areas',filter:['==',['get','id'],''],paint:{'line-color':'#6b6b6b','line-width':1.1,'line-opacity':.8}},
      {id:'area-on',type:'line',source:'areas',filter:['==',['get','id'],''],layout:{'line-join':'round'},paint:{'line-color':'#111','line-width':2.4}},
      {id:'base',type:'raster',source:'base',maxzoom:LAND+.4,paint:{'raster-opacity':fade(1),'raster-brightness-min':.04,'raster-saturation':.3,'raster-contrast':.08,'raster-fade-duration':0}},
      {id:'day',type:'raster',source:'day',maxzoom:LAND+.4,paint:{'raster-opacity':fade(1),'raster-brightness-min':.04,'raster-saturation':.3,'raster-contrast':.08,'raster-fade-duration':200}});
    map=new maplibregl.Map({container:'map',style:style,center:RC,zoom:home(),minZoom:.4,maxZoom:16,attributionControl:{compact:true},localIdeographFontFamily:'"Pretendard Variable",sans-serif',maxPitch:0,dragRotate:false});
    map.touchZoomRotate.disableRotation();map.setPadding(pad(0));
  }catch(err){
    map=null;var m=document.createElement('p');m.className='fail';m.textContent='지도를 불러오지 못했습니다. 목록에서 지역을 골라 주세요.';$('#map').appendChild(m);return;
  }
  function mode(){document.body.classList.toggle('space',map.getZoom()<LAND)}
  map.on('zoom',mode);mode();
  map.on('moveend',spread);
  map.on('load',function(){paint();var a=$('.maplibregl-ctrl-attrib');a.classList.remove('maplibregl-compact-show');a.removeAttribute('open')});
  // 손으로 확대·축소해도 단계가 바뀜
  map.on('zoomend',function(e){
    if(!e.originalEvent) return;
    var z=map.getZoom(),c=map.getCenter();
    if(state.at&&z<LAND-.4) set({at:''},true);
    else if(!state.at&&z>LAND){var id=kids[''].find(function(i){var b=area[i].b;return c.lng>b[0]-2&&c.lng<b[2]+2&&c.lat>b[1]-2&&c.lat<b[3]+2});if(id)set({at:id},true)}
  });
  var z=$$('.zoom button');
  z[0].addEventListener('click',function(e){map.zoomIn({},{originalEvent:e})});z[1].addEventListener('click',function(e){map.zoomOut({},{originalEvent:e})});
  var last=innerWidth;
  addEventListener('resize',function(){stars();sheet(step);if(innerWidth!==last){last=innerWidth;fly()}});
  // 구름은 지구가 다 뜬 뒤에 얹음. 2026-10-08에 찍힌 실제 사진으로 한국·일본이 맑은 날
  map.once('idle',function(){
    map.addSource('cloud',{type:'raster',tileSize:256,maxzoom:6,tiles:[GIBS+'VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/2026-10-08/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpeg']});
    map.addLayer({id:'cloud',type:'raster',source:'cloud',maxzoom:LAND+.4,paint:{'raster-opacity':fade(.16),'raster-brightness-min':.04,'raster-saturation':.3,'raster-contrast':.08,'raster-fade-duration':200}},over);
  });
  window.earthMap=map;
  dots();if(state.at) fly();
})();
