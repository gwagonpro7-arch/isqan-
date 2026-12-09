import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const supabase = createClient("https://bcsvoistoitupwsadgdt.supabase.co", "sb_publishable_pGGmbN0IMin5lNrHburPXg__eSGLNeo");
const view = document.getElementById("view");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = v => new Intl.NumberFormat("ar-OM",{maximumFractionDigits:2}).format(Number(v||0))+" ر.ع";
const wilayas = ["مسقط","مطرح","بوشر","السيب","العامرات","قريات","صحار","شناص","لوى","صحم","السويق","نزوى","بهلاء","إبراء","صور","صلالة","خصب","عبري","الرستاق","بركاء","أخرى"];
let user=null, profile=null, rows=[], edit=null, notice="", busy=false;
const css=document.createElement("style");
css.textContent=".mk{display:grid;gap:16px;color:var(--fg)}.mkbox{background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:18px;box-shadow:var(--shadow)}.mkgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}.mkform{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.mkfield{display:grid;gap:5px}.mkfield.full{grid-column:1/-1}.mkfield label{font-size:13px;color:var(--muted);font-weight:600}.mkfield input,.mkfield select,.mkfield textarea,.mkfilters input,.mkfilters select{width:100%;min-width:0;padding:10px;border:1px solid var(--line);border-radius:11px;background:var(--surface-strong);color:var(--fg);font:inherit}.mkfield textarea{min-height:85px}.mkbtn{border:0;border-radius:11px;padding:10px 15px;background:var(--accent);color:var(--accent-fg);font:600 14px var(--font-body);cursor:pointer}.mkbtn.alt{background:var(--accent-soft);color:var(--fg);border:1px solid var(--line)}.mkbtn.danger{background:var(--bad-soft);color:var(--bad)}.mkrow{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.mkprice{font:800 22px var(--font-display);color:var(--accent)}.mkmuted{color:var(--muted)}.mkimg{width:100%;height:165px;object-fit:cover;border-radius:12px}.mkfilters{display:grid;grid-template-columns:2fr 1fr 1fr;gap:9px;margin:14px 0}.mknotice{padding:11px;border-radius:11px;background:var(--accent-soft)}.mkstatus{font-size:12px;border-radius:99px;padding:3px 9px;background:var(--ok-soft);color:var(--ok)}.mkstatus.hidden,.mkstatus.paused{background:var(--warn-soft);color:var(--warn)}@media(max-width:600px){.mkform,.mkfilters{grid-template-columns:1fr}}";
document.head.appendChild(css);
const nav=document.querySelector(".nav");
if(nav&&!nav.querySelector('[data-nav="market"]')){const a=document.createElement("a");a.href="#market";a.dataset.nav="market";a.textContent="السوق العقاري";nav.insertBefore(a,nav.querySelector('[data-nav="favs"]'));}
function render(){
 if(location.hash!=="#market")return;
 document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav==="market"));
 const auth=user?'<div class="mkrow"><div><b>'+esc(user.email)+'</b><div class="mkmuted">'+(profile&&profile.account_type==="office"?"مكتب عقاري":"فرد")+(profile&&profile.role==="admin"?" · مدير":"")+'</div></div><button class="mkbtn alt" data-mk="logout">تسجيل الخروج</button></div>':
 '<h2>الدخول أو إنشاء حساب</h2><p class="mkmuted">سجّل كفرد أو مكتب عقاري لنشر إعلانك.</p><form id="mk-auth" class="mkform"><div class="mkfield"><label>البريد الإلكتروني</label><input name="email" type="email" required></div><div class="mkfield"><label>كلمة المرور</label><input name="password" type="password" minlength="6" required></div><div class="mkfield"><label>نوع الحساب</label><select name="account_type"><option value="individual">فرد</option><option value="office">مكتب عقاري</option></select></div><div class="mkfield full"><button class="mkbtn" name="mode" value="login">دخول</button> <button class="mkbtn alt" name="mode" value="signup">إنشاء حساب</button> <button type="button" class="mkbtn alt" data-mk="google">المتابعة باستخدام Google</button></div></form>';
 let form="";
 if(user){const x=edit||{};form='<section class="mkbox"><h2>'+(edit?"تعديل الإعلان":"أضف إعلاناً عقارياً")+'</h2><form id="mk-listing" class="mkform">'+
 '<div class="mkfield"><label>نوع العقار</label><select name="property_type"><option>أرض</option><option>منزل</option><option>شقة</option><option>مبنى</option><option>محل تجاري</option><option>مزرعة</option></select></div>'+
 '<div class="mkfield"><label>العملية</label><select name="transaction_type"><option value="sale">بيع</option><option value="rent">إيجار</option></select></div>'+
 '<div class="mkfield"><label>السعر بالريال العماني</label><input name="price" type="number" min="0" step=".001" required value="'+esc(x.price||"")+'"></div>'+
 '<div class="mkfield"><label>المساحة م²</label><input name="area" type="number" min="0" value="'+esc(x.area||"")+'"></div>'+
 '<div class="mkfield"><label>عدد الغرف</label><input name="rooms" type="number" min="0" value="'+esc(x.rooms||"")+'"></div>'+
 '<div class="mkfield"><label>الولاية</label><select name="wilaya">'+wilayas.map(w=>'<option '+(x.wilaya===w?"selected":"")+'>'+w+'</option>').join("")+'</select></div>'+
 '<div class="mkfield"><label>رقم التواصل</label><input name="contact_phone" required value="'+esc(x.contact_phone||"")+'"></div>'+
 '<div class="mkfield"><label>صورة (JPG/PNG/WEBP، حتى 5MB)</label><input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></div>'+
 '<div class="mkfield full"><label>العنوان أو الموقع</label><input name="address" value="'+esc(x.address||"")+'"></div>'+
 '<div class="mkfield full"><label>الوصف</label><textarea name="description">'+esc(x.description||"")+'</textarea></div>'+
 '<div class="mkfield full"><button class="mkbtn" '+(busy?"disabled":"")+'>'+(busy?"جارٍ الحفظ":edit?"حفظ التعديلات":"نشر الإعلان")+'</button> '+(edit?'<button type="button" class="mkbtn alt" data-mk="cancel">إلغاء</button>':"")+'</div></form></section>';}
 const cards=rows.map(x=>{
 const own=user&&x.owner_id===user.id,admin=profile&&profile.role==="admin",imgs=x.listing_images||[];
 return '<article class="mkbox">'+(imgs[0]?'<img class="mkimg" src="'+esc(imgs[0].image_url)+'" alt="صورة العقار">':"")+
 '<div class="mkrow"><span class="mkstatus '+(x.status==="active"?"":esc(x.status))+'">'+(x.status==="active"?"متاح":x.status==="hidden"?"مخفي":"متوقف")+'</span><span class="mkmuted">'+(x.transaction_type==="rent"?"للإيجار":"للبيع")+' · '+esc(x.property_type)+'</span></div>'+
 '<h3>'+esc(x.property_type)+' في '+esc(x.wilaya)+'</h3><div class="mkprice">'+money(x.price)+'</div><p class="mkmuted">'+(x.area?"المساحة: "+esc(x.area)+" م² · ":"")+(x.rooms?"الغرف: "+esc(x.rooms):"")+'</p><p>'+esc(x.description||"")+'</p><p class="mkmuted">'+esc(x.address||"")+'</p>'+
 '<div class="mkrow"><a class="mkbtn alt" target="_blank" rel="noopener" href="https://wa.me/'+encodeURIComponent(String(x.contact_phone).replace(/\\D/g,""))+'">تواصل واتساب</a><span class="mkmuted">'+new Date(x.created_at).toLocaleDateString("ar-OM")+'</span></div>'+
 ((own||admin)?'<div class="mkrow"><button class="mkbtn alt" data-mk="edit" data-id="'+x.id+'">تعديل</button><button class="mkbtn danger" data-mk="delete" data-id="'+x.id+'">حذف</button>'+(admin?'<button class="mkbtn alt" data-mk="status" data-status="'+(x.status==="active"?"hidden":"active")+'" data-id="'+x.id+'">'+(x.status==="active"?"إخفاء":"إظهار")+'</button>':"")+'</div>':"")+'</article>';
 }).join("");
 view.innerHTML='<div class="mk"><header class="head"><div><div class="hello">بوابة الإسكان والأوقاف</div><h1>السوق العقاري</h1><p class="mkmuted">إعلانات بيع وإيجار العقارات في سلطنة عُمان</p></div></header>'+
 (notice?'<div class="mknotice">'+esc(notice)+'</div>':"")+'<section class="mkbox">'+auth+'</section>'+form+
 '<section class="mkbox"><div class="mkrow"><div><h2>الإعلانات العقارية</h2><p class="mkmuted">تظهر الإعلانات النشطة للجميع.</p></div><button class="mkbtn alt" data-mk="refresh">تحديث</button></div>'+
 '<div class="mkfilters"><input id="mk-q" placeholder="ابحث في العقارات والولايات"><select id="mk-type"><option value="">كل الأنواع</option><option>أرض</option><option>منزل</option><option>شقة</option><option>مبنى</option><option>محل تجاري</option><option>مزرعة</option></select><select id="mk-deal"><option value="">بيع وإيجار</option><option value="sale">بيع</option><option value="rent">إيجار</option></select></div>'+
 '<div class="mkgrid" id="mk-results">'+(cards||'<p class="mkmuted">لا توجد إعلانات حالياً.</p>')+'</div></section></div>';
}
async function load(){
 const u=await supabase.auth.getUser();user=u.data.user||null;profile=null;
 if(user){const p=await supabase.from("profiles").select("id,account_type,role").eq("id",user.id).maybeSingle();profile=p.data||{role:"user",account_type:"individual"};}
 const q=await supabase.from("listings").select("*,listing_images(image_url,created_at)").order("created_at",{ascending:false});
 if(q.error){notice="تعذّر تحميل الإعلانات: "+q.error.message;rows=[];}else{rows=q.data||[];}
 render();
}
function filtered(){
 const q=(view.querySelector("#mk-q")?.value||"").toLowerCase(),t=view.querySelector("#mk-type")?.value||"",d=view.querySelector("#mk-deal")?.value||"";
 const arr=rows.filter(x=>(!q||[x.property_type,x.wilaya,x.address,x.description].some(v=>String(v||"").toLowerCase().includes(q)))&&(!t||x.property_type===t)&&(!d||x.transaction_type===d));
 const box=view.querySelector("#mk-results");if(box)box.innerHTML=arr.length?arr.map(x=>{const old=rows;rows=arr;const html=(()=>{render();return "";})();rows=old;return html;})().join(""):"لا توجد نتائج مطابقة.";
}
document.addEventListener("submit",async e=>{
 if(e.target.id==="mk-auth"){e.preventDefault();const f=new FormData(e.target),email=f.get("email"),password=f.get("password");const res=e.submitter?.value==="signup"?await supabase.auth.signUp({email,password,options:{data:{account_type:f.get("account_type")}}}):await supabase.auth.signInWithPassword({email,password});notice=res.error?res.error.message:(res.data.session?"تم تسجيل الدخول بنجاح.":"تم التسجيل. تحقق من بريدك الإلكتروني إن طُلب ذلك.");await load();}
 if(e.target.id==="mk-listing"){e.preventDefault();if(!user)return;const f=new FormData(e.target),file=f.get("photo");busy=true;render();const data={owner_id:edit?edit.owner_id:user.id,property_type:f.get("property_type"),transaction_type:f.get("transaction_type"),price:Number(f.get("price")),area:f.get("area")?Number(f.get("area")):null,rooms:f.get("rooms")?Number(f.get("rooms")):null,wilaya:f.get("wilaya"),address:f.get("address")||null,description:f.get("description")||null,contact_phone:f.get("contact_phone"),status:"active"};
 const res=edit?await supabase.from("listings").update(data).eq("id",edit.id).select().single():await supabase.from("listings").insert(data).select().single();
 if(res.error){busy=false;notice="تعذّر حفظ الإعلان: "+res.error.message;render();return;}
 if(file instanceof File&&file.size){if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5242880){busy=false;notice="الصورة يجب أن تكون JPG أو PNG أو WEBP وبحجم 5MB كحد أقصى.";render();return;}
 const path=user.id+"/"+res.data.id+"/"+Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
 const up=await supabase.storage.from("listing-images").upload(path,file,{contentType:file.type});
 if(up.error){busy=false;notice="تم حفظ الإعلان لكن تعذّر رفع الصورة: "+up.error.message;await load();return;}
 const url=supabase.storage.from("listing-images").getPublicUrl(path).data.publicUrl;
 const im=await supabase.from("listing_images").insert({listing_id:res.data.id,owner_id:user.id,image_url:url});
 if(im.error){busy=false;notice="تعذّر ربط الصورة بالإعلان: "+im.error.message;await load();return;}}
 edit=null;busy=false;notice="تم حفظ الإعلان وأصبح متاحاً للجميع.";await load();}
});
document.addEventListener("click",async e=>{
 const b=e.target.closest("[data-mk]");if(!b)return;const id=b.dataset.id;
 if(b.dataset.mk==="google"){const r=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin+window.location.pathname+"#market"}});if(r.error){notice="تعذّر بدء تسجيل Google: "+r.error.message;render();}return;}
 if(b.dataset.mk==="logout"){await supabase.auth.signOut();notice="تم تسجيل الخروج.";await load();}
 if(b.dataset.mk==="refresh")await load();
 if(b.dataset.mk==="cancel"){edit=null;render();}
 if(b.dataset.mk==="edit"){edit=rows.find(x=>x.id===id)||null;render();view.querySelector("#mk-listing")?.scrollIntoView({behavior:"smooth"});}
 if(b.dataset.mk==="delete"&&confirm("هل تريد حذف الإعلان؟")){const r=await supabase.from("listings").delete().eq("id",id);notice=r.error?r.error.message:"تم حذف الإعلان.";await load();}
 if(b.dataset.mk==="status"){const r=await supabase.from("listings").update({status:b.dataset.status}).eq("id",id);notice=r.error?r.error.message:"تم تحديث الحالة.";await load();}
});
document.addEventListener("input",e=>{if(e.target.id==="mk-q")filterCards();});
document.addEventListener("change",e=>{if(e.target.id==="mk-type"||e.target.id==="mk-deal")filterCards();});
function filterCards(){
 const q=(view.querySelector("#mk-q")?.value||"").toLowerCase(),t=view.querySelector("#mk-type")?.value||"",d=view.querySelector("#mk-deal")?.value||"";
 const arr=rows.filter(x=>(!q||[x.property_type,x.wilaya,x.address,x.description].some(v=>String(v||"").toLowerCase().includes(q)))&&(!t||x.property_type===t)&&(!d||x.transaction_type===d));
 const box=view.querySelector("#mk-results");if(box)box.innerHTML=arr.length?arr.map(cardHtml).join(""):'<p class="mkmuted">لا توجد نتائج مطابقة.</p>';
}
function cardHtml(x){
 const own=user&&x.owner_id===user.id,admin=profile&&profile.role==="admin",im=x.listing_images||[];
 return '<article class="mkbox">'+(im[0]?'<img class="mkimg" src="'+esc(im[0].image_url)+'" alt="صورة العقار">':"")+'<div class="mkrow"><span class="mkstatus">'+(x.status==="active"?"متاح":x.status==="hidden"?"مخفي":"متوقف")+'</span><span class="mkmuted">'+(x.transaction_type==="rent"?"للإيجار":"للبيع")+' · '+esc(x.property_type)+'</span></div><h3>'+esc(x.property_type)+' في '+esc(x.wilaya)+'</h3><div class="mkprice">'+money(x.price)+'</div><p>'+esc(x.description||"")+'</p><p class="mkmuted">'+esc(x.address||"")+'</p><a class="mkbtn alt" href="https://wa.me/'+encodeURIComponent(String(x.contact_phone).replace(/\\D/g,""))+'" target="_blank" rel="noopener">تواصل واتساب</a>'+(own||admin?'<div class="mkrow"><button class="mkbtn alt" data-mk="edit" data-id="'+x.id+'">تعديل</button><button class="mkbtn danger" data-mk="delete" data-id="'+x.id+'">حذف</button>'+(admin?'<button class="mkbtn alt" data-mk="status" data-id="'+x.id+'" data-status="'+(x.status==="active"?"hidden":"active")+'">تغيير الظهور</button>':"")+'</div>':"")+'</article>';
}
window.addEventListener("hashchange",()=>{if(location.hash==="#market"){notice="";load();}});
if(location.hash==="#market")load();
supabase.auth.onAuthStateChange(()=>{if(location.hash==="#market")load();});
