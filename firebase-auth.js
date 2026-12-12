/* REDEEM STORE - Firebase Authentication + customer profile bootstrap */
(function () {
  'use strict';
  const auth = window.redeemFirebaseAuth;
  const db = window.redeemFirebaseDb;
  if (!auth || !db) { console.error('REDEEM Firebase: SDK غير جاهز'); return; }

  const state = { user: null, profile: null, ready: false, busy: false, mode: 'login' };
  window.redeemFirebase = {
    get currentUser() { return state.user; },
    get profile() { return state.profile; },
    get ready() { return state.ready; },
    async requireAuth() {
      if (state.user) return true;
      openAuth('login');
      return false;
    },
    openAuth,
    async signOut() { await auth.signOut(); },
    async getProfile() { return state.profile; }
  };

  const style = document.createElement('style');
  style.textContent = `
    #redeemAuthOverlay{position:fixed;inset:0;z-index:20000;background:rgba(8,20,40,.68);display:none;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:inherit}
    #redeemAuthOverlay.open{display:flex}
    #redeemAuthBox{width:min(100%,410px);background:#fff;border-radius:16px;padding:25px 21px;box-shadow:0 20px 70px rgba(0,0,0,.25);position:relative;color:#172033}
    #redeemAuthBox h2{margin:0 0 7px;text-align:center;font-size:22px;font-weight:800;color:#1877f2}
    #redeemAuthBox .ra-sub{margin:0 0 20px;text-align:center;color:#778195;font-size:13px}
    #redeemAuthBox label{display:block;font-size:13px;font-weight:700;margin:12px 0 6px}
    #redeemAuthBox input{width:100%;box-sizing:border-box;padding:13px 12px;border:1px solid #dce2ea;border-radius:8px;font:inherit;outline:none;background:#fff;color:#172033}
    #redeemAuthBox input:focus{border-color:#1877f2;box-shadow:0 0 0 3px rgba(24,119,242,.1)}
    #redeemAuthBox button{width:100%;border:0;border-radius:8px;padding:13px 12px;font:inherit;font-weight:700;cursor:pointer;margin-top:12px}
    #raSubmit{background:#1877f2;color:white} #raGoogle{background:#fff;border:1px solid #dce2ea!important;color:#263244}
    #raSwitch,#raForgot{background:transparent;color:#1877f2;padding:6px!important;margin-top:7px!important}
    #raClose{position:absolute;left:14px;top:10px;width:auto!important;background:transparent;color:#788397;font-size:24px;padding:2px 8px!important;margin:0!important}
    #raError{display:none;color:#c62828;background:#fff1f1;border-radius:7px;padding:9px;font-size:12px;margin-top:12px;line-height:1.6}
    #raNameWrap[hidden],#raForgot[hidden]{display:none!important}
    #redeemAuthOverlay button:disabled{opacity:.6;cursor:wait}
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'redeemAuthOverlay';
  overlay.innerHTML = `<section id="redeemAuthBox" role="dialog" aria-modal="true" aria-labelledby="raTitle">
    <button id="raClose" type="button" aria-label="إغلاق">×</button>
    <h2 id="raTitle">تسجيل الدخول</h2><p class="ra-sub">مرحباً بك في REDEEM STORE</p>
    <form id="raForm" novalidate>
      <div id="raNameWrap" hidden><label for="raName">الاسم</label><input id="raName" autocomplete="name" maxlength="70" placeholder="اسمك الكامل"></div>
      <label for="raEmail">البريد الإلكتروني</label><input id="raEmail" type="email" autocomplete="email" required placeholder="name@example.com">
      <label for="raPassword">كلمة المرور</label><input id="raPassword" type="password" autocomplete="current-password" minlength="6" required placeholder="6 أحرف على الأقل">
      <div id="raError" role="alert"></div>
      <button id="raSubmit" type="submit">تسجيل الدخول</button>
    </form>
    <button id="raForgot" type="button">نسيت كلمة المرور؟</button>
    <button id="raGoogle" type="button">المتابعة باستخدام Google</button>
    <button id="raSwitch" type="button">ليس لديك حساب؟ إنشاء حساب</button>
  </section>`;
  document.body.appendChild(overlay);
  const $ = id => document.getElementById(id);
  function openAuth(mode='login') { state.mode=mode; renderMode(); overlay.classList.add('open'); }
  function closeAuth() { overlay.classList.remove('open'); }
  function renderMode() {
    const signup=state.mode==='signup';
    $('raTitle').textContent=signup?'إنشاء حساب جديد':'تسجيل الدخول';
    $('raNameWrap').hidden=!signup;
    $('raPassword').autocomplete=signup?'new-password':'current-password';
    $('raSubmit').textContent=signup?'إنشاء الحساب':'تسجيل الدخول';
    $('raForgot').hidden=signup;
    $('raSwitch').textContent=signup?'لديك حساب بالفعل؟ تسجيل الدخول':'ليس لديك حساب؟ إنشاء حساب';
    $('raError').style.display='none'; $('raError').textContent='';
  }
  function showError(message) { $('raError').textContent=message; $('raError').style.display='block'; }
  function friendlyError(error) {
    const map={
      'auth/email-already-in-use':'هذا البريد مسجل بالفعل. سجّل الدخول بدلاً من ذلك.',
      'auth/invalid-email':'صيغة البريد الإلكتروني غير صحيحة.',
      'auth/weak-password':'كلمة المرور ضعيفة. استخدم 6 أحرف على الأقل.',
      'auth/user-not-found':'لا يوجد حساب بهذا البريد الإلكتروني.',
      'auth/wrong-password':'كلمة المرور غير صحيحة.',
      'auth/invalid-credential':'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      'auth/popup-closed-by-user':'تم إغلاق نافذة Google قبل إكمال الدخول.',
      'auth/operation-not-allowed':'طريقة تسجيل الدخول غير مفعّلة في Firebase Authentication.',
      'auth/network-request-failed':'تعذر الاتصال بالإنترنت. حاول مرة أخرى.',
      'permission-denied':'تم إنشاء الحساب، لكن Firestore رفض حفظ ملف العميل. تحقق من نشر قواعد Firestore الصحيحة.',
      'unavailable':'تم إنشاء الحساب، لكن قاعدة بيانات Firestore غير متاحة حالياً. تحقق من الاتصال وإعداد قاعدة البيانات.',
      'failed-precondition':'تم إنشاء الحساب، لكن إعداد قاعدة بيانات Firestore يحتاج إلى مراجعة.'
    };
    return map[error.code] || `تعذر إكمال العملية (${error.code || 'خطأ غير معروف'}). راجع إعدادات Firebase وحاول مرة أخرى.`;
  }
  async function saveProfile(user, extra={}) {
    const ref=db.collection('users').doc(user.uid);
    const displayName=extra.displayName||user.displayName||'';
    // A transaction prevents the auth-state listener and sign-up handler from
    // racing to create the same profile document and accidentally triggering
    // an update denied by the Firestore rules.
    await db.runTransaction(async transaction => {
      const snap=await transaction.get(ref);
      const stamp=firebase.firestore.FieldValue.serverTimestamp();
      if(!snap.exists) {
        transaction.set(ref,{
          uid:user.uid,
          email:user.email||'',
          displayName,
          photoURL:user.photoURL||'',
          createdAt:stamp,
          updatedAt:stamp
        });
      } else {
        const current=snap.data()||{};
        const updates={updatedAt:stamp};
        if(displayName && displayName!== (current.displayName||'')) updates.displayName=displayName;
        if((user.photoURL||'') !== (current.photoURL||'')) updates.photoURL=user.photoURL||'';
        transaction.update(ref,updates);
      }
    });
    const fresh=await ref.get(); state.profile=fresh.data()||null;
  }
  $('raClose').addEventListener('click',closeAuth);
  overlay.addEventListener('click',e=>{if(e.target===overlay)closeAuth();});
  $('raSwitch').addEventListener('click',()=>{state.mode=state.mode==='signup'?'login':'signup';renderMode();});
  $('raForm').addEventListener('submit',async e=>{
    e.preventDefault(); if(state.busy)return;
    const email=$('raEmail').value.trim().toLowerCase(), password=$('raPassword').value;
    const name=$('raName').value.trim();
    if(state.mode==='signup'&&!name){showError('يرجى إدخال الاسم.');return;}
    state.busy=true; $('raSubmit').disabled=true;
    try {
      let credential;
      if(state.mode==='signup') credential=await auth.createUserWithEmailAndPassword(email,password);
      else credential=await auth.signInWithEmailAndPassword(email,password);
      if(state.mode==='signup'&&name) await credential.user.updateProfile({displayName:name});
      await saveProfile(credential.user,{displayName:name}); closeAuth();
      document.dispatchEvent(new CustomEvent('redeem:auth-changed',{detail:{user:credential.user}}));
    } catch(err){showError(friendlyError(err));}
    finally{state.busy=false;$('raSubmit').disabled=false;}
  });
  $('raGoogle').addEventListener('click',async()=>{
    try {const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});const result=await auth.signInWithPopup(provider);await saveProfile(result.user);closeAuth();document.dispatchEvent(new CustomEvent('redeem:auth-changed',{detail:{user:result.user}}));}
    catch(err){showError(friendlyError(err));}
  });
  $('raForgot').addEventListener('click',async()=>{
    const email=$('raEmail').value.trim();if(!email){showError('أدخل بريدك الإلكتروني أولاً.');return;}
    try{await auth.sendPasswordResetEmail(email);showError('تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.');$('raError').style.color='#087443';$('raError').style.background='#edfff5';}
    catch(err){showError(friendlyError(err));}
  });

  auth.onAuthStateChanged(async user=>{
    state.user=user;state.ready=true;state.profile=null;
    if(user){try{await saveProfile(user);}catch(err){console.error('تعذر حفظ ملف العميل:',err);}}
    document.dispatchEvent(new CustomEvent('redeem:auth-ready',{detail:{user,profile:state.profile}}));
  });

  document.addEventListener('click',e=>{
    const accountNav=e.target.closest('.nav-item[data-page="page-account"]');
    if(accountNav&&!state.user){e.preventDefault();e.stopImmediatePropagation();openAuth('login');}
  },true);
})();
