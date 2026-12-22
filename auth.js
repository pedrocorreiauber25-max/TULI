(function () {
  'use strict';
  const URL = window.TULI_SUPABASE_URL;
  const KEY = window.TULI_SUPABASE_PUBLISHABLE_KEY;
  const rootId = 'tuliAuthRoot';
  let client = null;
  let currentUser = null;
  let busy = false;
  let syncTimer = null;
  let syncingState = false;
  let syncPending = false;

  const style = document.createElement('style');
  style.textContent = `
    #${rootId}{position:fixed;inset:0;z-index:1000;display:none;overflow:auto;background:linear-gradient(160deg,#e1f3e9,#fffaf5 70%,#f0eafa);padding:18px 14px;place-items:center}
    #${rootId}.open{display:grid}
    #${rootId} .auth-card{width:min(100%,520px);max-height:calc(100vh - 36px);overflow:auto;background:#fff;border-radius:24px;padding:22px;box-shadow:0 12px 40px #315d4a20}
    #${rootId} h2{margin:8px 0;font-size:25px;color:#29443e}
    #${rootId} p{color:#6d827c;line-height:1.5}
    #${rootId} label{display:block;font-weight:800;margin:12px 0 5px;color:#29443e}
    #${rootId} input{width:100%;padding:13px;border:1px solid #dce8df;border-radius:12px;background:#fffefa;color:#29443e}
    #${rootId} .auth-actions{display:grid;gap:9px;margin-top:16px}
    #${rootId} button{border:0;border-radius:13px;padding:12px 15px;font:inherit;font-weight:800;cursor:pointer}
    #${rootId} .auth-primary{background:#34796e;color:#fff}
    #${rootId} .auth-secondary{background:#e1f3e9;color:#34796e}
    #${rootId} .auth-link{background:transparent;color:#34796e;text-decoration:underline}
    #${rootId} .auth-message{min-height:22px;font-size:13px;color:#34796e;overflow-wrap:anywhere}
    #${rootId} .auth-error{color:#a33}
    #${rootId} .auth-small{font-size:12px}
    #tuliAccountButton{margin-left:5px}
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = rootId;
  root.setAttribute('role','dialog');
  root.setAttribute('aria-modal','true');
  root.setAttribute('aria-labelledby','tuliAuthTitle');
  root.innerHTML = `
    <div class="auth-card">
      <div style="display:flex;align-items:center;gap:10px">
        <img src="./icon.svg" alt="" width="46" height="46" style="border-radius:15px">
        <div><strong style="font-size:20px;letter-spacing:1px;color:#29443e">TULI</strong><div class="auth-small" style="color:#6d827c">Descobrir, brincar e crescer.</div></div>
      </div>
      <div id="tuliAuthContent"></div>
    </div>`;
  document.body.appendChild(root);
  const content = root.querySelector('#tuliAuthContent');

  function message(text, isError=false) {
    const el = content.querySelector('.auth-message');
    if (el) { el.textContent = text || ''; el.classList.toggle('auth-error', !!isError); }
  }
  function page(title, description, body) {
    content.innerHTML = '<h2 id="tuliAuthTitle"></h2><p class="auth-description"></p>' + body;
    content.querySelector('h2').textContent = title;
    content.querySelector('.auth-description').textContent = description;
  }
  function open() { root.classList.add('open'); }
  function close() { root.classList.remove('open'); }
  function baseRedirect() { return window.location.origin + window.location.pathname; }
  function setBusy(value) {
    busy = value;
    content.querySelectorAll('button').forEach(b => b.disabled = value);
  }
  function showLogin(note='') {
    page('Entre na sua conta','A conta pertence ao adulto responsável. A mesma conta pode ser usada nos dispositivos da família.',`
      <form id="tuliLoginForm">
        <label for="tuliEmail">E-mail</label><input id="tuliEmail" type="email" autocomplete="email" required maxlength="254">
        <label for="tuliPassword">Palavra-passe</label><input id="tuliPassword" type="password" autocomplete="current-password" required>
        <div class="auth-actions"><button class="auth-primary" type="submit">Entrar</button><button class="auth-secondary" type="button" id="tuliCreate">Criar conta familiar</button><button class="auth-link" type="button" id="tuliForgot">Esqueci a senha</button></div>
        <p class="auth-message" aria-live="polite"></p>
      </form>
      <p class="auth-small">Os dados da família ficam protegidos por regras de acesso no servidor. Não use esta versão de demonstração com dados clínicos ou documentos pessoais.</p>`);
    if(note) message(note);
    content.querySelector('#tuliLoginForm').addEventListener('submit', async e => {
      e.preventDefault(); if(busy)return;
      const email=content.querySelector('#tuliEmail').value.trim();
      const password=content.querySelector('#tuliPassword').value;
      setBusy(true); message('Verificando seus dados…');
      const {data,error}=await client.auth.signInWithPassword({email,password});
      setBusy(false);
      if(error){message('Não foi possível entrar. Confira o e-mail e a senha e tente novamente.',true);return;}
      await completeLogin(data.user);
    });
    content.querySelector('#tuliCreate').onclick=showSignup;
    content.querySelector('#tuliForgot').onclick=showForgot;
    open();
  }
  function showSignup() {
    page('Criar conta familiar','Crie uma conta de adulto responsável. A criança não precisa de e-mail nem de senha.',`
      <form id="tuliSignupForm">
        <label for="tuliAdultName">Seu nome (opcional)</label><input id="tuliAdultName" autocomplete="name" maxlength="80">
        <label for="tuliEmail">E-mail</label><input id="tuliEmail" type="email" autocomplete="email" required maxlength="254">
        <label for="tuliPassword">Criar senha</label><input id="tuliPassword" type="password" autocomplete="new-password" minlength="12" required>
        <p class="auth-small">Use pelo menos 12 caracteres. Prefira uma senha exclusiva, que não use em outros sites.</p>
        <div class="auth-actions"><button class="auth-primary" type="submit">Criar conta</button><button class="auth-link" type="button" id="tuliBack">Voltar ao acesso</button></div>
        <p class="auth-message" aria-live="polite"></p>
      </form>`);
    content.querySelector('#tuliSignupForm').addEventListener('submit',async e=>{
      e.preventDefault();if(busy)return;
      const email=content.querySelector('#tuliEmail').value.trim();
      const password=content.querySelector('#tuliPassword').value;
      const name=content.querySelector('#tuliAdultName').value.trim();
      if(password.length<12){message('A senha precisa ter pelo menos 12 caracteres.',true);return;}
      setBusy(true);message('Criando sua conta…');
      const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:baseRedirect(),data:{display_name:name}}});
      setBusy(false);
      if(error){message('Não foi possível criar a conta. Verifique os dados ou tente novamente mais tarde.',true);return;}
      if(data.session && data.user){await completeLogin(data.user);}
      else message('Conta criada. Confira sua caixa de entrada e confirme o e-mail antes de entrar.');
    });
    content.querySelector('#tuliBack').onclick=()=>showLogin();
    open();
  }
  function showForgot() {
    page('Recuperar senha','Vamos enviar um link de recuperação para o endereço de e-mail associado à sua conta.',`
      <form id="tuliForgotForm">
        <label for="tuliEmail">E-mail</label><input id="tuliEmail" type="email" autocomplete="email" required maxlength="254">
        <div class="auth-actions"><button class="auth-primary" type="submit">Enviar link de recuperação</button><button class="auth-link" type="button" id="tuliBack">Voltar</button></div>
        <p class="auth-message" aria-live="polite"></p>
      </form>`);
    content.querySelector('#tuliForgotForm').addEventListener('submit',async e=>{
      e.preventDefault();if(busy)return;
      const email=content.querySelector('#tuliEmail').value.trim();
      setBusy(true);message('Enviando solicitação…');
      const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:baseRedirect()});
      setBusy(false);
      if(error){message('Não foi possível enviar agora. Confira o endereço e tente novamente.',true);return;}
      message('Se existir uma conta para esse endereço, você receberá um e-mail com as instruções.');
    });
    content.querySelector('#tuliBack').onclick=()=>showLogin();
    open();
  }
  function showRecovery() {
    page('Criar nova senha','Escolha uma senha exclusiva para proteger sua conta.',`
      <form id="tuliRecoveryForm">
        <label for="tuliNewPassword">Nova senha</label><input id="tuliNewPassword" type="password" autocomplete="new-password" minlength="12" required>
        <label for="tuliConfirmPassword">Confirmar senha</label><input id="tuliConfirmPassword" type="password" autocomplete="new-password" minlength="12" required>
        <div class="auth-actions"><button class="auth-primary" type="submit">Guardar nova senha</button></div>
        <p class="auth-message" aria-live="polite"></p>
      </form>`);
    content.querySelector('#tuliRecoveryForm').addEventListener('submit',async e=>{
      e.preventDefault();if(busy)return;
      const p=content.querySelector('#tuliNewPassword').value;
      const c=content.querySelector('#tuliConfirmPassword').value;
      if(p.length<12){message('Use pelo menos 12 caracteres.',true);return;}
      if(p!==c){message('As palavras-passe não coincidem.',true);return;}
      setBusy(true);message('Atualizando senha…');
      const {error}=await client.auth.updateUser({password:p});
      setBusy(false);
      if(error){message('Não foi possível atualizar. Solicite um novo link de recuperação.',true);return;}
      message('Palavra-passe atualizada. Sua conta está protegida com a nova senha.');
      setTimeout(()=>completeLogin(currentUser),700);
    });
    open();
  }
  function showAccount() {
    if(!currentUser){showLogin();return;}
    page('Segurança da conta','Conta familiar conectada: '+(currentUser.email||'e-mail confirmado'),`
      <div class="auth-actions">
        <button class="auth-secondary" id="tuliSignOutLocal">Sair deste dispositivo</button>
        <button class="auth-secondary" id="tuliSignOutOthers">Encerrar sessões nos outros dispositivos</button>
        <button class="auth-primary" id="tuliSignOutAll">Encerrar todas as sessões</button>
        <button class="auth-link" id="tuliCloseAccount">Voltar para a TULI</button>
      </div>
      <p class="auth-message" aria-live="polite"></p>
      <p class="auth-small">Nesta primeira etapa, a TULI permite encerrar as outras sessões ou todas as sessões. A lista e a identificação individual de cada aparelho exigem um serviço de gestão de dispositivos que ainda será construído.</p>`);
    content.querySelector('#tuliSignOutLocal').onclick=()=>signOut('local');
    content.querySelector('#tuliSignOutOthers').onclick=()=>signOut('others');
    content.querySelector('#tuliSignOutAll').onclick=()=>signOut('global');
    content.querySelector('#tuliCloseAccount').onclick=close;
    open();
  }
  async function signOut(scope) {
    if(busy)return;
    const label=scope==='local'?'deste dispositivo':scope==='others'?'dos outros dispositivos':'de todos os dispositivos';
    if(!window.confirm('Confirma encerrar a sessão '+label+'?'))return;
    setBusy(true);message('Encerrando sessão…');
    const {error}=await client.auth.signOut({scope});
    setBusy(false);
    if(error){message('Não foi possível encerrar as sessões. Tente novamente.',true);return;}
    if(scope==='local'||scope==='global'){currentUser=null;showLogin('Sessão encerrada.');}
    else message('Solicitação concluída. As outras sessões serão encerradas conforme a validade dos tokens de acesso.');
  }

  async function syncChildProfile(profile) {
    if(!currentUser||!profile||!profile.setupComplete)return;
    const interests=String(profile.interests||'').split(',').map(s=>s.trim()).filter(Boolean).slice(0,20);
    const row={
      parent_id:currentUser.id,
      nickname:String(profile.name||'Criança').trim().slice(0,40)||'Criança',
      age_band:profile.age&&String(profile.age).startsWith('2')?'2-3':(profile.age&&String(profile.age).startsWith('4')||profile.age&&String(profile.age).startsWith('5')||profile.age&&String(profile.age).startsWith('6')?'4-6':null),
      interests,
      grammar_preference:['feminino','masculino','neutro','nao-informar'].includes(profile.grammar)?profile.grammar:'nao-informar',
      communication_preference:['fala','algumas-palavras','sem-fala','gestos-imagens','variavel','nao-informar'].includes(profile.communication)?profile.communication:'nao-informar',
      sound_preference:['voz','sons','silencio','variavel'].includes(profile.sound)?profile.sound:'variavel'
    };
    const existingId=localStorage.getItem('tuli-cloud-child-id');
    let query;
    if(existingId) query=client.from('child_profiles').update(row).eq('id',existingId).eq('parent_id',currentUser.id).select('id').maybeSingle();
    else query=client.from('child_profiles').insert(row).select('id').single();
    let {data,error}=await query;
    if(error){console.error('TULI profile sync error',error);return;}
    if(existingId&&!data){
      const retry=await client.from('child_profiles').insert(row).select('id').single();
      data=retry.data;error=retry.error;
    }
    if(error){console.error('TULI profile sync error',error);return;}
    if(data?.id){localStorage.setItem('tuli-cloud-child-id',data.id);await syncAppState();}
  }
  async function syncAppState() {
    if(!currentUser||!window.tuliExportFamilyState)return;
    if(syncingState){syncPending=true;return;}
    const childId=localStorage.getItem('tuli-cloud-child-id');
    if(!childId)return;
    syncingState=true;
    try{
      const state=window.tuliExportFamilyState();
      const {error}=await client.from('child_app_state').upsert({parent_id:currentUser.id,child_id:childId,state},{onConflict:'child_id'});
      if(error)console.error('TULI app state sync error',error);
    }finally{
      syncingState=false;
      if(syncPending){syncPending=false;scheduleAppStateSync();}
    }
  }
  function scheduleAppStateSync(){
    if(!currentUser)return;
    if(syncTimer)clearTimeout(syncTimer);
    syncTimer=setTimeout(syncAppState,650);
  }
  async function loadAppState(){
    const childId=localStorage.getItem('tuli-cloud-child-id');
    if(!currentUser||!childId)return;
    const {data,error}=await client.from('child_app_state').select('state').eq('child_id',childId).maybeSingle();
    if(error){console.error('TULI app state load error',error);return;}
    if(data?.state&&window.tuliApplyFamilyState)window.tuliApplyFamilyState(data.state);
    else await syncAppState();
  }
  async function loadFamilyProfile() {
    const {data,error}=await client.from('child_profiles')
      .select('id,nickname,age_band,interests,grammar_preference,communication_preference,sound_preference')
      .order('created_at',{ascending:true}).limit(1);
    if(error){console.error('TULI family profile load error',error);return;}
    if(data&&data.length){
      const c=data[0];
      localStorage.setItem('tuli-cloud-child-id',c.id);
      const profile={
        name:c.nickname||'',age:c.age_band||'',
        interests:Array.isArray(c.interests)?c.interests.join(', '):'',
        grammar:c.grammar_preference||'nao-informar',
        communication:c.communication_preference||'nao-informar',
        sound:c.sound_preference||'variavel',setupComplete:true
      };
      if(window.tuliApplyCloudProfile)window.tuliApplyCloudProfile(profile);
      await loadAppState();
    } else if(window.tuliGetLocalProfile) {
      await syncChildProfile(window.tuliGetLocalProfile());
    }
  }
  async function completeLogin(user) {
    const previousOwner=localStorage.getItem('tuli-auth-owner');
    if(previousOwner && previousOwner!==user.id){
      ['tuli-child-profile','tuli-v2-profile','tuli-cloud-child-id','tuli-routine-steps','tuli-routine-done','tuli-custom-cards','tuli-favorites','tuli-daily-checkins','tuli-v2-activities'].forEach(k=>localStorage.removeItem(k));
      localStorage.setItem('tuli-auth-owner',user.id);
      window.location.reload();
      return;
    }
    localStorage.setItem('tuli-auth-owner',user.id);
    currentUser=user;
    const {error}=await client.from('parent_profiles').upsert({id:user.id,display_name:user.user_metadata?.display_name||null},{onConflict:'id'});
    if(error){message('A conta entrou, mas não foi possível preparar o perfil familiar. Tente novamente.',true);return;}
    await loadFamilyProfile();
    close();
    const button=document.getElementById('tuliAccountButton');
    if(button)button.textContent='👤 Conta';
    const local=window.tuliGetLocalProfile&&window.tuliGetLocalProfile();
    if(!local||!local.setupComplete){
      const setup=document.getElementById('setupScreen');
      const app=document.getElementById('appShell');
      if(setup)setup.classList.remove('hide');
      if(app)app.classList.add('hide');
    }
  }

  function start() {
    const button=document.createElement('button');
    button.id='tuliAccountButton';button.className='pill';button.type='button';button.textContent='👤 Conta';
    const sound=document.getElementById('soundToggle');
    if(sound&&sound.parentNode)sound.parentNode.insertBefore(button,sound.nextSibling);
    button.addEventListener('click',showAccount);

    if(!URL||!KEY||!window.supabase?.createClient){
      showLogin('Não foi possível carregar o serviço seguro de contas. Verifique sua conexão e tente novamente.');
      return;
    }
    client=window.supabase.createClient(URL,KEY,{
      auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}
    });
    window.TULI_AUTH={client,signOut};
    window.addEventListener('tuli:profile-saved',e=>syncChildProfile(e.detail));
    window.addEventListener('tuli:app-state-changed',scheduleAppStateSync);
    window.addEventListener('online',scheduleAppStateSync);
    client.auth.onAuthStateChange((event,session)=>{
      if(event==='PASSWORD_RECOVERY'){currentUser=session?.user||null;showRecovery();return;}
      if(event==='SIGNED_OUT'){currentUser=null;showLogin('Sua sessão foi encerrada.');return;}
      if(session?.user){currentUser=session.user;}
    });
    client.auth.getSession().then(async ({data,error})=>{
      if(error||!data.session){showLogin();return;}
      await completeLogin(data.session.user);
    });
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);
  else start();
})();