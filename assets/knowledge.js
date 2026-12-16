'use strict';

const knowledgeFormats = {
 PDF:['pdf'],
 Word:['doc','docx','docm','dot','dotx','rtf','odt','wps'],
 Excel:['xls','xlsx','xlsm','xlsb','ods','et'],
 PPT:['ppt','pptx','pptm','pps','ppsx','odp','dps'],
 图片:['jpg','jpeg','png','gif','bmp','webp','tif','tiff','heic','avif'],
 CSV:['csv'],
 TXT:['txt']
};
const knowledgeMimeFormats = {
 'application/pdf':'PDF',
 'application/msword':'Word',
 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':'Word',
 'application/vnd.ms-excel':'Excel',
 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'Excel',
 'application/vnd.ms-powerpoint':'PPT',
 'application/vnd.openxmlformats-officedocument.presentationml.presentation':'PPT',
 'text/plain':'TXT',
 'text/csv':'CSV'
};
function knowledgeFormat(filename,type='',fallback=''){
 const ext=/\.([^.\s/]+)$/.exec(String(filename||''))?.[1]||'';
 const lower=ext.toLowerCase();
 for(const [label,extensions] of Object.entries(knowledgeFormats)){
  if(extensions.includes(lower)||label.toLowerCase()===lower)return label;
 }
 if(ext&&ext!=='—')return ext.toUpperCase();
 if(Object.hasOwn(knowledgeMimeFormats,type))return knowledgeMimeFormats[type];
 if(type.startsWith('image/'))return '图片';
 if(fallback&&fallback!=='—')return knowledgeFormat('file.'+fallback);
 return '其他';
}

const knowledgeExamples=[
 ['食品安全管理制度.pdf','制度规范','门店食品安全岗位职责与检查要求'],
 ['餐饮服务操作规范.docx','制度规范','收货、加工与留样操作指引'],
 ['门店巡检记录表.xlsx','检查表单','巡检问题登记与整改跟踪'],
 ['食品安全培训课件.pptx','培训资料','新员工入职培训与案例分析'],
 ['冷藏温度记录示例.png','检查表单','冷藏设备每日温度记录示例'],
 ['食品安全法规汇编.pdf','法律法规','餐饮服务相关法律法规索引']
];
const knowledgeUpdateColumn='最后更新人 / 更新时间';
function knowledgeRecords(){
 if(!dataStore.knowledge){
  dataStore.knowledge=knowledgeExamples.map(([name,category,description],i)=>({
   _key:'knowledge-example-'+i,'文档名称':name,'文档分类':category,'文档说明':description,
   '文件格式':knowledgeFormat(name),'文件大小':['1.2 MB','236 KB','48 KB','2.4 MB','326 KB','1.8 MB'][i],
   '上传人':'食安管理员','上传时间':'2026-09-'+(28-i)+' 09:30:00'
  }));
 }
 const docs=dataStore.knowledge;
 if(!Array.isArray(dataStore.knowledgeCategories)){
  const defaults=knowledgeExamples.map(([,category])=>category);
  for(const doc of docs){
   // Migrate the former placeholder categories on generated samples only.
   if(!doc._file&&/^knowledge-\d+$/.test(doc._key)&&/^(禽肉类|蛋品类|蔬菜类|粮油类)$/.test(doc['文档分类'])){
    doc['文档分类']=doc['文档名称']==='食品安全规范.pdf'?'制度规范':'检查表单';
   }
  }
  const known=docs.map(doc=>doc['文档分类']).filter(v=>v&&v!=='—'&&v!=='未分类');
  dataStore.knowledgeCategories=[...new Set([...defaults,...known])];
 }
 for(const doc of docs){
  if(!doc['文档分类']||doc['文档分类']==='—')doc['文档分类']='未分类';
  doc['文件格式']=doc._file
   ?knowledgeFormat(doc._file.name,doc._file.type||'',doc['文件格式'])
   :knowledgeFormat('', '',doc['文件格式']||knowledgeFormat(doc['文档名称']));
 }
 return docs;
}
function knowledgeOptions(name){
 if(!dataStore.knowledgeCategories)knowledgeRecords();
 if(name==='文档分类')return [...dataStore.knowledgeCategories,'未分类'];
 if(name==='文件格式'){
  const used=dataStore.knowledge.map(doc=>doc['文件格式']);
  return [...new Set([...Object.keys(knowledgeFormats),...used])];
 }
 return [];
}
function commitKnowledge(docs,categories=dataStore.knowledgeCategories){
 const next={...dataStore,knowledge:docs,knowledgeCategories:categories};
 try{localStorage.setItem('lxj-prototype-v1',JSON.stringify(next))}
 catch{toast('本机存储空间不足或不可用，改动未保存');return false}
 dataStore=next;
 return true;
}

function openKnowledgeCategories(mode='add',selected=''){
 const counts=new Map();
 for(const doc of knowledgeRecords()){
  const category=doc['文档分类'];
  counts.set(category,(counts.get(category)||0)+1);
 }
 const categories=dataStore.knowledgeCategories;
 const editing=mode==='rename';
 const actions=(category)=>btn('重命名','category-rename','text',`data-category="${esc(category)}"`)+
  btn('删除','category-delete','text category-remove',`data-category="${esc(category)}"`);
 const entries=categories.map(category=>`<li>
  <span class="category-label">${esc(category)}</span><span class="muted">${counts.get(category)||0} 份文档</span>
  <div>${actions(category)}</div></li>`).join('');
 const editor=mode==='delete'
  ?`<div class="category-warning"><p>确认删除「${esc(selected)}」？${counts.get(selected)||0} 份文档将移至「未分类」，文件会保留。</p>
    ${btn('确认删除','category-confirm','danger')}${btn('取消','categories','')}</div>`
  :`<form id="category-editor" class="category-editor">
    <label for="category-name">${editing?'重命名分类':'新增分类'}</label>
    <input id="category-name" maxlength="40" value="${esc(selected)}" placeholder="请输入分类名称" autocomplete="off">
    <button type="submit" class="primary">${editing?'保存':'添加'}</button>
    ${editing?btn('取消','categories','','type="button"'):''}</form>`;
 const body=`${editor}<p class="error category-error" role="alert" id="category-error"></p>
  <ul class="category-list">${entries||'<li class="muted">暂无分类，请先添加。</li>'}</ul>`;
 openOverlay('文档分类管理',body,btn('完成','close-overlay','plain'),'dialog','categories',{mode,selected});
 if(mode!=='delete')$('#category-name').focus();
}
function saveKnowledgeCategory(){
 const {mode,selected}=state.overlay;
 const categories=dataStore.knowledgeCategories;
 const deleting=mode==='delete';
 const nextName=deleting?'未分类':$('#category-name').value.trim();
 const error=$('#category-error');
 if(!nextName){error.textContent='请输入分类名称';return}
 if(!deleting&&(['未分类','全部','—'].includes(nextName)||categories.some(c=>c!==selected&&c.toLowerCase()===nextName.toLowerCase()))){
  error.textContent='该分类名称已存在或已被系统使用，请换一个名称。';
  return;
 }
 let updated=categories.slice();
 if(mode==='add')updated.push(nextName);
 else if(deleting)updated=categories.filter(c=>c!==selected);
 else updated=categories.map(c=>c===selected?nextName:c);
 const docs=dataStore.knowledge.map(doc=>selected&&doc['文档分类']===selected?{...doc,'文档分类':nextName}:doc);
 if(!commitKnowledge(docs,updated))return;
 if(selected&&state.filters['文档分类']===selected)state.filters['文档分类']=deleting?'':nextName;
 state.overlay=null;
 render();
 openKnowledgeCategories();
 toast(deleting?'分类已删除，文档已保留':mode==='add'?'分类已添加':'分类已更新');
}

function knowledgeModal(isNew){
 const values=isNew?{'文档分类':state.filters['文档分类']||'未分类'}:{...row()};
 const autoName=values['文档名称']===values._file?.name?values['文档名称']:undefined;
 state.editor={isNew,values,autoName};
 const fileField=`<div class="knowledge-attachment field">
   <label for="knowledge-file">${isNew?'选择文件':'替换文件（可选）'}</label>
   <input id="knowledge-file" type="file" ${isNew?'multiple':''}>
   <p class="note">自动识别 PDF、Word、Excel、PPT、图片等格式。单个文件最多 5 MB${isNew?'，每次最多 10 份':''}。</p>
   <div id="knowledge-selection" aria-live="polite">${isNew?'':'当前格式 · '+esc(values['文件格式'])}</div>
  </div>`;
 openOverlay(isNew?'上传文档':'编辑文档',formHTML(page().form,values)+fileField,
  btn('保存','knowledge-save','primary')+btn('取消','close-overlay','plain'),'dialog','knowledge');
}
function showKnowledgeSelection(input){
 const files=Array.from(input.files);
 const name=$('#editor-form [name="文档名称"]');
 const previous=state.editor.autoName;
 const summary=$('#knowledge-selection');
 name.disabled=files.length>1;
 if(name.disabled){
  name.value='按各文件名分别保存';
  state.editor.autoName=name.value;
 }else if(!name.value.trim()||name.value===previous){
  name.value=files[0]?.name||state.editor.values['文档名称']||'';
  state.editor.autoName=name.value;
 }
 summary.innerHTML=files.map(file=>`<div><span>${esc(file.name)}</span><strong>${esc(knowledgeFormat(file.name,file.type))}</strong></div>`).join('');
 if(!files.length&&state.editor.values['文件格式'])summary.textContent='当前格式 · '+state.editor.values['文件格式'];
}

// Keep binary attachments out of the prototype's shared localStorage quota.
const knowledgeFileDB='lxj-knowledge-files-v1';
function knowledgeFiles(mode,operation){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(knowledgeFileDB,1);
  request.onupgradeneeded=()=>request.result.createObjectStore('files');
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const db=request.result;
   const tx=db.transaction('files',mode);
   let result;
   tx.oncomplete=()=>{db.close();resolve(result?.result)};
   tx.onabort=()=>{db.close();reject(tx.error)};
   try{result=operation(tx.objectStore('files'))}
   catch(error){tx.abort();reject(error)}
  };
 });
}
function removeKnowledgeFiles(attachments){
 const keys=attachments.map(file=>file?.key).filter(Boolean);
 if(!keys.length)return;
 knowledgeFiles('readwrite',store=>keys.forEach(key=>store.delete(key)))
  .catch(()=>toast('文档已更新，本机附件清理失败'));
}
async function saveKnowledge(){
 const modal=state.overlay;
 if(modal.saving)return;
 const {isNew,values:original}=state.editor;
 const files=Array.from($('#knowledge-file').files);
 const values=formValues();
 values['文档名称']=values['文档名称'].trim();
 if(files.length<=1&&!values['文档名称']){toast('请填写文档名称');return}
 if(isNew&&!files.length){toast('请选择文件');return}
 if(files.some(file=>file.size>5*1024*1024)||files.length>10){toast('单个文件最多 5 MB，每次最多 10 份');return}
 if(!values['文档分类'])values['文档分类']='未分类';
 const docs=dataStore.knowledge;
 const current=docs[state.index];
 const stamp=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
 const additions=files.map(file=>{
  const key=crypto.randomUUID?.()||crypto.getRandomValues(new Uint32Array(4)).join('-');
  return {
   ...values,'文档名称':files.length>1?file.name:values['文档名称'],
   '文件格式':knowledgeFormat(file.name,file.type),'文件大小':(file.size/1024).toFixed(1)+' KB',
   _file:{key,name:file.name,type:file.type},
   ...(isNew?{_key:'knowledge-'+key,'上传人':'食安管理员','上传时间':stamp}:{})
  };
 });
 modal.saving=true;
 const save=$('[data-act="knowledge-save"]');
 save.disabled=true;
 try{
  if(files.length)await knowledgeFiles('readwrite',store=>files.forEach((file,i)=>store.add(file,additions[i]._file.key)));
  if(state.overlay!==modal||docs!==dataStore.knowledge){
   removeKnowledgeFiles(additions.map(doc=>doc._file));
   return;
  }
  const updated=isNew?[...additions,...docs]:docs.map(doc=>doc===current
   ?{...original,...values,...additions[0],[knowledgeUpdateColumn]:'食安管理员 / '+stamp}:doc);
  if(!commitKnowledge(updated)){
   removeKnowledgeFiles(additions.map(doc=>doc._file));
   return;
  }
  if(!isNew&&files.length)removeKnowledgeFiles([current._file]);
  if(isNew){state.filters={};state.pageNo=1}
  closeOverlay();
  render();
  toast(isNew?'已上传 '+files.length+' 份文档':'文档已更新');
 }catch{
  toast('文件保存失败，请检查浏览器本机存储空间后重试。');
 }finally{
  modal.saving=false;
  save.disabled=false;
 }
}
async function openKnowledgeFile(doc,preview){
 const file=doc._file;
 if(!file){toast('此演示文档没有本地附件');return}
 const format=doc['文件格式'];
 if(preview&&!['PDF','图片'].includes(format)){
  openOverlay('文档信息',infoHTML(page().columns,doc)+'<p class="note">此格式请下载后查看。</p>',
   btn('下载','download','primary')+btn('关闭','close-overlay','plain'));
  return;
 }
 let url=file.content;
 if(file.key){
  try{
   const blob=await knowledgeFiles('readonly',store=>store.get(file.key));
   if(!blob)throw new Error('missing file');
   url=URL.createObjectURL(preview&&format==='PDF'?blob.slice(0,blob.size,'application/pdf'):blob);
  }catch{toast('读取本机附件失败，请重新选择文件。');return}
 }
 if(!url){toast('未找到附件');return}
 if(!preview){
  downloadDataURL(url,file.name);
  if(file.key)setTimeout(()=>URL.revokeObjectURL(url),30000);
  return;
 }
 if(page().id!=='knowledge'||row()!==doc){
  if(file.key)URL.revokeObjectURL(url);
  return;
 }
 const body=format==='图片'?`<img src="${esc(url)}" alt="${esc(file.name)}" style="max-width:100%">`
  :`<iframe src="${esc(url)}" title="文档预览" style="width:100%;height:60vh;border:0"></iframe>`;
 openOverlay('文档预览',body,btn('下载','download','primary')+btn('关闭','close-overlay','plain'),'drawer','knowledge-preview',{previewURL:file.key?url:null});
}
