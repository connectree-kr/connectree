(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// 제목을 단어 단위로 나눠 아래에서 올라오게
$$('.rv').forEach(function(el){
  var i=0;
  (function walk(n){
    [].slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){
        var f=document.createDocumentFragment();
        c.nodeValue.split(/(\s+)/).forEach(function(p){
          if(!p.trim()){ if(p) f.appendChild(document.createTextNode(' ')); return; }
          var w=document.createElement('span'),s=document.createElement('span');
          w.className='w'; s.textContent=p; w.style.setProperty('--i',i++);
          if(n.classList.contains('goo')) w.classList.add('gw');
          w.appendChild(s); f.appendChild(w);
        });
        n.replaceChild(f,c);
      } else if(c.nodeType===1&&c.tagName!=='svg'&&c.tagName!=='BR') walk(c);
    });
  })(el);
});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.2});
$$('.rv').forEach(function(e){io.observe(e)});

// 스크롤 위치에 따른 흑백 전환 + 카드 스택
var darks=$$('[data-dark]'),slots=$$('.slot'),nav=$('.nav'),foot=$('.foot');
function onScroll(){
  var m=innerHeight*.5;
  document.body.classList.toggle('dark',darks.some(function(d){var r=d.getBoundingClientRect();return r.top<m&&r.bottom>m}));
  nav.classList.toggle('on-foot',foot.getBoundingClientRect().top<innerHeight-40);
  if(calm) return;
  slots.forEach(function(s,i){
    var h=s.offsetHeight,top=s.getBoundingClientRect().top,depth=0;
    for(var j=i+1;j<slots.length;j++) depth+=Math.max(0,Math.min(1,1-(slots[j].getBoundingClientRect().top-top)/h));
    s.firstElementChild.style.transform='translateY('+(-10*depth)+'px) scale('+(1-.03*depth)+')';
  });
}
addEventListener('scroll',onScroll,{passive:true}); addEventListener('resize',onScroll); onScroll();

// 히어로 브러시 단어 교체
var words=$$('.brush i'),k=0;
if(calm) words[0].classList.add('on');
else $('.goo-wrap').addEventListener('animationend',function next(){
  words.forEach(function(w,i){
    if(i===k){w.style.transition='none';w.classList.remove('off');w.offsetWidth;w.style.transition='';w.classList.add('on');}
    else if(w.classList.contains('on')){w.classList.remove('on');w.classList.add('off');}
  });
  k=(k+1)%words.length; setTimeout(next,2600);
},{once:true});

// 갤러리: 가운데로 올수록 커지는 드래그 캐러셀
var g=$('.gallery'),cards=$$('.g-card'),n=cards.length,off=0,vel=0,down=null,seen=false;
function layout(){
  var W=g.clientWidth,mob=W<=820,big=mob?250:W*.318,a=big*.16,b=big*.9,c=1.55,gap=mob?8:16;
  function X(t){return a*t+b*c*Math.atan(t/c)}
  cards.forEach(function(el,i){
    var d=((i-off)%n+n)%n; if(d>n/2) d-=n;
    var l=X(d-.5),r=X(d+.5),w=Math.max(8,r-l-gap),h=w*1.25;
    el.style.width=w+'px'; el.style.height=h+'px';
    el.style.transform='translate('+(W/2+l+gap/2)+'px,'+(-h/2)+'px)';
    el.style.borderRadius=Math.min(16,w*.06)+'px';
  });
}
new IntersectionObserver(function(e){seen=e[0].isIntersecting}).observe(g);
g.addEventListener('pointerdown',function(e){down=e.clientX;g.setPointerCapture(e.pointerId);g.classList.add('drag')});
g.addEventListener('pointermove',function(e){if(down===null)return;vel=-(e.clientX-down)/(g.clientWidth*.28);off+=vel;down=e.clientX;layout()});
['pointerup','pointercancel'].forEach(function(t){g.addEventListener(t,function(){down=null;g.classList.remove('drag')})});
addEventListener('resize',layout); layout();

// 카테고리 줄: 마우스로 끌어 넘기기
$$('.slider').forEach(function(s){
  var x=null,hover=false;
  s.addEventListener('pointerenter',function(){hover=true});
  s.addEventListener('pointerleave',function(){hover=false});
  if(!calm) requestAnimationFrame(function auto(){
    if(!hover&&x===null){s.scrollLeft+=.6;if(s.scrollLeft>=s.scrollWidth-s.clientWidth-1)s.scrollLeft=0;}
    requestAnimationFrame(auto);
  });
  s.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'){x=e.clientX;s.setPointerCapture(e.pointerId)}});
  s.addEventListener('pointermove',function(e){if(x!==null){s.scrollLeft-=e.clientX-x;x=e.clientX}});
  ['pointerup','pointercancel'].forEach(function(t){s.addEventListener(t,function(){x=null})});
});

// 잉크처럼 번지는 글자 + 거친 로고
var blur=$('#goo feGaussianBlur'),disp=$('#goo feDisplacementMap'),turb=$('#rough feTurbulence'),last=0,gooOn=0,roughOn=0;
// 화면에 보일 때만 필터를 갱신
var fx=new IntersectionObserver(function(es){es.forEach(function(e){
  var d=e.isIntersecting?1:-1; if(d<0&&!e.target._on) return; e.target._on=d>0;
  if(e.target.classList.contains('goo')) gooOn+=d; else roughOn+=d;
})});
$$('.goo,.flogo,.loader img').forEach(function(e){fx.observe(e)});
$('.loader').addEventListener('animationend',function(){this.remove();roughOn--});
if(!calm) requestAnimationFrame(function tick(t){
  if(seen&&down===null){off+=.0036+vel;vel*=.92;layout();}
  if(t-last>50){
    var p=(Math.sin(t/1400)+1)/2;
    if(gooOn>0){blur.setAttribute('stdDeviation',(.6+1.2*p).toFixed(2));disp.setAttribute('scale',(3+5*p).toFixed(1));}
    if(roughOn>0) turb.setAttribute('seed',Math.floor(t/140)%9);
    last=t;
  }
  requestAnimationFrame(tick);
});

// 문의 양식
var type='brand',seg=$$('.seg button');
var copy={
  brand:['브랜드명 · 담당자 이름','예) ○○코스메틱 · 김○○','제품 소개와 원하는 협업','예) 건성 피부 타깃 수분 앰플 신제품입니다. 0원으로 광고를 시작해 수요를 확인하고 싶습니다'],
  creator:['이름 · 인스타그램 계정','예) 김○○ · @your.account','콘텐츠 소개와 원하는 협업','예) 건성 피부 스킨케어 루틴 릴스를 주로 올립니다. 어울리는 브랜드와 협업하고 싶습니다']
};
function setType(t){
  type=t; seg.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.type===t)});
  $('#nameLabel').textContent=copy[t][0]; $('#fName').placeholder=copy[t][1];
  $('#bodyLabel').textContent=copy[t][2]; $('#fBody').placeholder=copy[t][3];
}
seg.forEach(function(b){b.addEventListener('click',function(){setType(b.dataset.type)})});
$$('[data-intent]').forEach(function(a){a.addEventListener('click',function(){setType(a.dataset.intent)})});
$('#inquiryForm').addEventListener('submit',function(e){
  e.preventDefault();
  var name=$('#fName').value.trim(),email=$('#fEmail').value.trim(),body=$('#fBody').value.trim(),msg=$('#formMsg');
  var err=!name||!email||!body?'이름, 회신받을 이메일, 소개 내용을 모두 채워주세요':!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?'회신받을 이메일 형식을 확인해주세요':'';
  msg.classList.toggle('err',!!err);
  if(err){msg.textContent=err;return;}
  var label=type==='creator'?'인플루언서':'화장품 브랜드';
  var text='안녕하세요, connectree 협업 문의드립니다.\n\n구분: '+label+'\n'+(type==='creator'?'이름/인스타그램 계정: ':'브랜드명/담당자: ')+name+'\n회신받을 이메일: '+email+'\n\n소개 및 원하는 협업:\n'+body+'\n\n0원으로 광고를 시작해 수요를 확인하고, 수수료는 전체 판매금액의 30%로 정산하는 구조로 상담받고 싶습니다.';
  msg.textContent='메일 앱이 열립니다. 내용을 확인하고 보내기를 눌러주세요';
  location.href='mailto:ignitefk@gmail.com?subject='+encodeURIComponent('[connectree 협업 문의] '+label+' - '+name)+'&body='+encodeURIComponent(text);
});
})();
