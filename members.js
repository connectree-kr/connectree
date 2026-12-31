// 회원 서비스(Supabase) 연결 정보. 두 칸을 채우면 가입과 로그인이 작동합니다. key에는 공개용(publishable/anon) 키만 넣으세요.
window.MEMBERS_DB=window.MEMBERS_DB||{url:'',key:''};
(async function(){
  var TYPES=['스킨케어','메이크업','마스크팩','바디','클렌징','클린뷰티','선케어','헤어','향수','네일','이너뷰티','뷰티기기','남성 그루밍','패션','일상·여행'];
  var LINK={'인스타그램':'https://www.instagram.com/','유튜브':'https://www.youtube.com/@','틱톡':'https://www.tiktok.com/@'};
  var $=function(s){return document.querySelector(s)},db,user,people=[],failed=false,mode='login';
  var box=$('#login'),form=box.querySelector('form'),filter=$('.filter'),msg=$('.msg');
  filter.type.insertAdjacentHTML('beforeend',TYPES.map(function(t){return '<option>'+t+'</option>'}).join(''));

  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function link(p){
    if(/^https:\/\//.test(p.url||'')) return p.url;
    var h=String(p.handle||'').replace(/^@/,'');
    return h&&LINK[p.channel]?LINK[p.channel]+encodeURIComponent(h):'';
  }
  function card(p){
    var u=link(p),tag=u?'a':'div';
    return '<li><'+tag+' class="card"'+(u?' href="'+esc(u)+'" target="_blank" rel="noopener"':'')+'><span class="pic">'+(/^(https:\/\/|img\/)/.test(p.photo||'')?'<img src="'+esc(p.photo)+'" alt="" loading="lazy">':'')+'<b>'+p.no+'</b></span>'+
      '<span class="who"><small>'+esc(p.channel)+'</small><span>'+esc(p.name)+'</span></span><span class="tags">'+[p.handle].concat(p.types||[],String(p.area||'').split('/').pop()).filter(Boolean).map(function(t){return '<span>'+esc(t)+'</span>'}).join('')+'</span></'+tag+'></li>';
  }
  function slots(n){
    for(var i=1,h='';i<=n;i++) h+='<li>'+(user?'<a class="card" href="./?type=creator#contact"><span class="pic open">모집 중<b>'+i+'</b></span></a>':'<button type="button" class="card" data-login><span class="pic open">회원 공개<b>'+i+'</b></span></button>')+'</li>';
    return h;
  }
  function draw(){
    var q=filter.q.value.trim().toLowerCase(),c=filter.channel.value,t=filter.type.value;
    var l=people.filter(function(p){return (!c||p.channel===c)&&(!t||(p.types||[]).indexOf(t)>-1)&&(!q||(String(p.no)===q||[p.name,p.handle,p.area].concat(p.types||[]).join(' ').toLowerCase().indexOf(q)>-1))});
    $('#account').textContent=user?'로그아웃':'로그인';
    filter.hidden=!people.length;
    $('.note').textContent=!user?'가입한 회원만 멤버를 볼 수 있습니다.':failed?'명단을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.':!people.length?'아직 등록된 멤버가 없습니다. 첫 멤버로 합류해 주세요.':l.length?'멤버 '+l.length+'명. 카드를 누르면 채널로 이동합니다.':'조건에 맞는 멤버가 없습니다.';
    $('.cards').innerHTML=people.length?l.map(card).join(''):failed?'':slots(10);
  }
  async function enter(session){
    user=session&&session.user;people=[];failed=false;
    if(user){
      var r=await db.from('members').select('no,name,handle,channel,types,area,url,photo').order('no');
      failed=!!r.error;people=r.data||[];
    }
    draw();
  }
  function show(m){
    // 서버 연결 전에는 입력칸 없이 안내만
    if(!MEMBERS_DB.url){
      box.classList.add('soon');$('#login-title').textContent='회원가입 준비 중';msg.textContent='곧 이 페이지에서 가입하고 멤버를 볼 수 있습니다.';
      box.showModal();return;
    }
    mode=m;msg.textContent='';
    var t={login:'로그인',join:'회원가입',reset:'비밀번호 찾기',change:'새 비밀번호'}[m];
    $('#login-title').textContent=t;form.querySelector('.go').textContent={login:'로그인',join:'가입하기',reset:'재설정 메일 받기',change:'비밀번호 바꾸기'}[m];
    form.email.closest('label').hidden=form.email.disabled=m==='change';
    form.querySelector('.pw').hidden=form.password.disabled=m==='reset';
    form.password.autocomplete=m==='login'?'current-password':'new-password';
    form.querySelector('.agree').hidden=m!=='join';form.agree.required=m==='join';
    form.querySelectorAll('[data-mode]').forEach(function(b){b.hidden=m==='change'||b.dataset.mode===m||(b.dataset.mode==='reset'&&m==='join')});
    if(!box.open) box.showModal();
  }
  function why(e){
    return {invalid_credentials:'이메일 또는 비밀번호가 맞지 않습니다.',email_not_confirmed:'가입 확인 메일의 링크를 먼저 눌러 주세요.',user_already_exists:'이미 가입한 이메일입니다.',weak_password:'더 어려운 비밀번호를 써 주세요.',over_email_send_rate_limit:'메일을 너무 자주 보냈습니다. 잠시 뒤 다시 해 주세요.'}[e.code]||'처리하지 못했습니다. 잠시 뒤 다시 해 주세요.';
  }
  form.addEventListener('submit',async function(e){
    e.preventDefault();
    if(!db){msg.textContent='회원가입을 준비하고 있습니다. 입력한 내용은 전송되지 않았습니다.';return}
    var go=form.querySelector('.go'),back=location.origin+location.pathname,email=form.email.value.trim(),password=form.password.value,r;
    go.disabled=true;msg.textContent='';
    try{
      r=mode==='login'?await db.auth.signInWithPassword({email:email,password:password})
       :mode==='join'?await db.auth.signUp({email:email,password:password,options:{emailRedirectTo:back}})
       :mode==='reset'?await db.auth.resetPasswordForEmail(email,{redirectTo:back})
       :await db.auth.updateUser({password:password});
      if(r.error) msg.textContent=why(r.error);
      else if(mode==='reset') msg.textContent='가입한 이메일이면 재설정 메일이 도착합니다.';
      else if(mode==='join'&&!r.data.session) msg.textContent='확인 메일을 보냈습니다. 메일의 링크를 누르면 가입이 끝납니다.';
      else{form.reset();box.close()}
    }catch(x){msg.textContent=why({})}
    go.disabled=false;
  });
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-login],[data-mode],#account,.close');if(!b) return;
    if(b.classList.contains('close')) box.close();
    else if(b.dataset.mode) show(b.dataset.mode);
    else if(b.id==='account'&&user) db.auth.signOut();
    else show('login');
  });
  filter.addEventListener('input',draw);
  filter.addEventListener('submit',function(e){e.preventDefault()});

  draw();
  if(!MEMBERS_DB.url) return;
  if(!window.supabase) await new Promise(function(ok,no){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  db=supabase.createClient(MEMBERS_DB.url,MEMBERS_DB.key);
  // 콜백 안에서 바로 조회하면 멈출 수 있어 한 박자 뒤에 실행
  db.auth.onAuthStateChange(function(ev,session){setTimeout(function(){
    if(ev==='PASSWORD_RECOVERY') show('change');
    if(ev!=='TOKEN_REFRESHED'&&ev!=='USER_UPDATED'&&(ev!=='SIGNED_IN'||!user||user.id!==session.user.id)) enter(session);
  },0)});
})();
