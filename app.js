const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const fa = n => new Intl.NumberFormat('fa-IR').format(n);
const categories = {top:'لباس',bottom:'شلوار',shoes:'کفش',bag:'کیف',accessory:'اکسسوری'};
const catalog = [
 {id:'c1',name:'تی‌شرت سفید مینیمال',category:'top',emoji:'👕',color:'#e9e7df'},
 {id:'c2',name:'پیراهن مشکی کلاسیک',category:'top',emoji:'👔',color:'#292a29'},
 {id:'c3',name:'هودی کرم',category:'top',emoji:'🧥',color:'#c9bda7'},
 {id:'c4',name:'کت جین آبی',category:'top',emoji:'🧥',color:'#6b8394'},
 {id:'c5',name:'شلوار جین آبی',category:'bottom',emoji:'👖',color:'#657b91'},
 {id:'c6',name:'شلوار پارچه‌ای مشکی',category:'bottom',emoji:'👖',color:'#343431'},
 {id:'c7',name:'شلوار بژ راسته',category:'bottom',emoji:'👖',color:'#c4b69d'},
 {id:'c8',name:'کتانی سفید',category:'shoes',emoji:'👟',color:'#e7e3da'},
 {id:'c9',name:'بوت چرمی مشکی',category:'shoes',emoji:'🥾',color:'#292725'},
 {id:'c10',name:'کفش کلاسیک قهوه‌ای',category:'shoes',emoji:'👞',color:'#76543d'},
 {id:'c11',name:'کیف دوشی قهوه‌ای',category:'bag',emoji:'👜',color:'#9a7652'},
 {id:'c12',name:'کیف دستی مشکی',category:'bag',emoji:'👜',color:'#282725'},
 {id:'c13',name:'عینک آفتابی',category:'accessory',emoji:'🕶️',color:'#333331'},
 {id:'c14',name:'ساعت مینیمال',category:'accessory',emoji:'⌚',color:'#b69a63'},
 {id:'c15',name:'کلاه کپ',category:'accessory',emoji:'🧢',color:'#6e716c'},
 {id:'c16',name:'گردنبند ظریف',category:'accessory',emoji:'📿',color:'#c6a86b'}
];
let customItems = JSON.parse(localStorage.getItem('sv-custom')||'[]');
let savedLooks = JSON.parse(localStorage.getItem('sv-looks')||'[]');
let selected = [];
let currentCategory = 'all', currentMode = 'flat', activeView='studio';
const allItems = () => [...catalog,...customItems];
const itemById = id => allItems().find(x=>x.id===id);
const saveLocal = () => {localStorage.setItem('sv-custom',JSON.stringify(customItems));localStorage.setItem('sv-looks',JSON.stringify(savedLooks));};
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2300)}
function artFor(item){
 if(item.image) return `<img src="${item.image}" alt="${item.name}">`;
 return `<span class="emoji-art" style="color:${item.color||'#777'}">${item.emoji||'✳'}</span>`;
}
function renderProducts(target,items,withAdd=true){
 target.innerHTML=items.map(item=>`<article class="product-card">
 <div class="product-image">${artFor(item)}</div>
 <div class="product-name" title="${escapeHTML(item.name)}">${escapeHTML(item.name)}</div>
 <div class="product-meta"><span>${categories[item.category]||'شخصی'}</span>${withAdd?`<button class="add-btn" data-add="${item.id}" aria-label="افزودن ${escapeHTML(item.name)}">+</button>`:`<button class="add-btn" data-remove-custom="${item.id}" aria-label="حذف">×</button>`}</div></article>`).join('');
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderCatalog(){
 const q=$('#search-input').value.trim().toLowerCase();
 const items=allItems().filter(x=>(currentCategory==='all'||x.category===currentCategory)&&x.name.toLowerCase().includes(q));
 renderProducts($('#product-grid'),items,true);$('#item-total').textContent=`${fa(items.length)} آیتم`;
}
function renderCanvas(){
 const items=selected.map(itemById).filter(Boolean);
 $('#selected-count').textContent=fa(items.length);$('#empty-state').hidden=items.length>0;
 $('#flat-items').innerHTML=items.map(item=>`<div class="flat-item">${item.image?`<img src="${item.image}" alt="${escapeHTML(item.name)}">`:`<div style="font-size:clamp(38px,6vw,75px);filter:grayscale(.25)">${item.emoji}</div>`}<span class="item-label">${escapeHTML(item.name)}</span><button class="remove-item" data-remove="${item.id}" aria-label="حذف">×</button></div>`).join('');
 const model=$('#model-preview'),canvas=$('#outfit-canvas');
 model.hidden=currentMode!=='model';$('#flat-items').hidden=currentMode==='model';canvas.classList.toggle('model-canvas',currentMode==='model');
 const top=items.find(x=>x.category==='top'),bottom=items.find(x=>x.category==='bottom'),shoes=items.find(x=>x.category==='shoes'),bag=items.find(x=>x.category==='bag'),acc=items.find(x=>x.category==='accessory');
 $('#model-top').style.background=top?.color||'#b7aa91';$('#model-bottom').style.background=bottom?.color||'#5c5b55';
 $$('.model-shoes span').forEach(el=>el.style.background=shoes?.color||'#eee9dd');
 $('#model-bag').style.display=bag?'block':'none';if(bag)$('#model-bag').style.background=bag.color||'#c5a77b';
 $('#model-accessory').style.display=acc?'block':'none';
}
function renderWardrobe(){
 renderProducts($('#wardrobe-grid'),allItems(),false);
 $('#wardrobe-count').textContent=fa(allItems().length);$('#custom-count').textContent=fa(customItems.length);
}
function renderSaved(){
 const target=$('#saved-grid');
 if(!savedLooks.length){target.innerHTML='<div class="empty-state" style="grid-column:1/-1;padding:65px 10px;background:#fff;border:1px solid var(--line);border-radius:8px"><div class="empty-symbol">♡</div><h3>هنوز استایلی ذخیره نکردی</h3><p>اولین ترکیبت را در استایل‌ساز بساز و ذخیره کن.</p></div>';return}
 target.innerHTML=savedLooks.map((look,i)=>`<article class="saved-card"><div class="saved-preview">${look.ids.map(id=>itemById(id)).filter(Boolean).map(it=>it.image?`<img src="${it.image}" alt="">`:`<div style="display:grid;place-items:center;font-size:35px">${it.emoji||'✳'}</div>`).join('')}</div><h3>${escapeHTML(look.name)}</h3><p>${fa(look.ids.length)} آیتم · ${new Date(look.date).toLocaleDateString('fa-IR')}</p><div class="saved-actions"><button data-load-look="${i}">ویرایش استایل</button><button data-delete-look="${i}">حذف</button></div></article>`).join('');
}
function switchView(view){
 activeView=view;$$('.view').forEach(v=>v.classList.toggle('active',v.id===`${view}-view`));$$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 $('#page-title').textContent=({studio:'استایل خودت را خلق کن.',wardrobe:'کمد دیجیتال من.',saved:'استایل‌های ماندگار.'})[view];
 if(view==='wardrobe')renderWardrobe();if(view==='saved')renderSaved();
}
function addToOutfit(id){if(!selected.includes(id)){selected.push(id);renderCanvas();toast('به بوم استایل اضافه شد.')}else toast('این آیتم از قبل انتخاب شده است.')}
function openUpload(){ $('#upload-dialog').showModal(); }
$('#open-upload').onclick=$('#open-upload-2').onclick=$('#wardrobe-upload').onclick=openUpload;
$('#close-upload').onclick=()=>$('#upload-dialog').close();
$('#close-save').onclick=()=>$('#save-dialog').close();
$$('.nav-link').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));
$$('.mode-btn').forEach(b=>b.addEventListener('click',()=>{currentMode=b.dataset.mode;$$('.mode-btn').forEach(x=>x.classList.toggle('active',x===b));renderCanvas()}));
$$('.cat-tab').forEach(b=>b.addEventListener('click',()=>{currentCategory=b.dataset.category;$$('.cat-tab').forEach(x=>x.classList.toggle('active',x===b));renderCatalog()}));
$('#search-input').addEventListener('input',renderCatalog);
document.addEventListener('click',e=>{
 const add=e.target.closest('[data-add]');if(add)addToOutfit(add.dataset.add);
 const rem=e.target.closest('[data-remove]');if(rem){selected=selected.filter(x=>x!==rem.dataset.remove);renderCanvas()}
 const del=e.target.closest('[data-remove-custom]');if(del){customItems=customItems.filter(x=>x.id!==del.dataset.removeCustom);selected=selected.filter(x=>x!==del.dataset.removeCustom);saveLocal();renderCatalog();renderWardrobe();renderCanvas();toast('آیتم از کمد حذف شد.')}
 const load=e.target.closest('[data-load-look]');if(load){selected=savedLooks[+load.dataset.loadLook].ids.filter(id=>itemById(id));switchView('studio');renderCanvas();toast('استایل برای ویرایش بارگذاری شد.')}
 const deleteLook=e.target.closest('[data-delete-look]');if(deleteLook){savedLooks.splice(+deleteLook.dataset.deleteLook,1);saveLocal();renderSaved();toast('استایل حذف شد.')}
});
$('#clear-outfit').onclick=()=>{selected=[];renderCanvas();toast('بوم خالی شد.')};
$('#save-outfit').onclick=()=>{if(!selected.length){toast('اول چند آیتم انتخاب کن.');return}$('#save-dialog').showModal();};
$('#save-form').addEventListener('submit',e=>{e.preventDefault();const name=$('#outfit-name').value.trim();if(!name)return;savedLooks.unshift({name,ids:[...selected],date:new Date().toISOString()});saveLocal();$('#save-dialog').close();$('#outfit-name').value='';toast('استایلت ذخیره شد. ✦')});
let pendingImage='';
$('#image-file').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;if(file.size>2.5*1024*1024){toast('حجم تصویر باید کمتر از ۲.۵ مگابایت باشد.');e.target.value='';return}const reader=new FileReader();reader.onload=()=>{pendingImage=reader.result;$('#upload-preview').src=pendingImage;$('#upload-preview').hidden=false;$('.upload-zone b').textContent=file.name};reader.readAsDataURL(file)});
$('#upload-form').addEventListener('submit',e=>{e.preventDefault();const name=$('#item-name').value.trim();if(!name||!pendingImage)return;const item={id:'u'+Date.now(),name,category:$('#item-category').value,image:pendingImage,custom:true,color:'#b7aa91'};customItems.push(item);try{saveLocal()}catch(err){customItems.pop();toast('فضای ذخیره‌سازی دستگاه پر شده است. تصویر کوچک‌تری انتخاب کن.');return}$('#upload-dialog').close();$('#upload-form').reset();$('#upload-preview').hidden=true;pendingImage='';$('.upload-zone b').textContent='تصویر آیتم را انتخاب کن';renderCatalog();renderWardrobe();toast('به کمد دیجیتال اضافه شد.');});
renderCatalog();renderCanvas();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
