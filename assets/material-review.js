'use strict';
// Structured PLM cards and consumer material visibility. Demo data only.
const traceCardFields=[
 ['id','溯源卡ID'],['source_type','来源类型'],['standard_id','原料验收标准ID'],['standard_release_id','发布版本ID'],
 ['wlmc','物料名称'],['wljc','物料简称'],['wlbm','物料编码'],['relation_id','SAP编码'],['wlfl','物料分类'],
 ['ccyq','存储要求'],['ysyq','运输要求'],['cd','产地'],['bzq','保质期'],['ysq','允收期'],
 ['sfgm','是否转基因'],['sftjfj','是否添加防腐剂'],['yt','用途'],
 ['gysxx','供应商信息'],['ggzb','感官指标'],['lhzb','理化指标'],['wswzb','微生物指标'],
 ['status','状态'],['remark','备注'],['create_user_id','创建人ID'],['create_time','创建时间'],
 ['update_user_id','更新人ID'],['update_time','更新时间'],['root_id','租户ID'],
 ['unit_id','单位ID'],['dept_id','部门ID'],['is_draft','是否草稿'],['ref_id','草稿对应正式行ID'],
 ['draft_data','草稿表单快照'],['data_state','数据状态']
];
const materialTraceColumns={
 ggzb:[
  ['xm','项目','指标名称'],['bz','标准','标准要求'],
  ['jcff','检查方法','检验方式','检验方法'],['jcpl','检查频率','检验频率']
 ],
 lhzb:[
  ['xm','项目','指标名称'],['xz','限值','限制','标准要求'],['zxbz','执行标准'],
  ['jcff','检测方法','检验方法'],['jypl','检验频率']
 ],
 wswzb:[
  ['xm','项目','指标名称'],['zbn','指标 n','n'],['zbc','指标 c','c'],
  ['zbm','指标 m','m'],['zbdm','指标大 M','指标 M','M'],
  ['zxbz','执行标准'],['jcff','检测方法','检验方法'],['jypl','检验频率']
 ],
 gysxx:[['gysmc','供应商名称','名称'],['lxr','联系人'],['lxdh','联系电话']]
};
const materialStandardConditions=[['xm','项目'],['yq','要求'],['rb','让步'],['js','拒收']];
const materialStandardPhotos=[['sm','说明'],['jsfw','可接受范围'],['tp','图片']];
const materialStandardTables=[
 ['ggyq','感官要求',materialTraceColumns.ggzb],
 ['lhzb','理化指标',materialTraceColumns.lhzb.map(column=>
  column[0]==='jcff'?['jcff','监测方法','检测方法','检验方法']:column)],
 ['wswzb','微生物指标',materialTraceColumns.wswzb],
 ['qtzb','其他指标',[['xm','项目'],['yq','要求']]],
 ['clyq','车辆要求',materialStandardConditions],
 ['bzyq','包装要求',materialStandardConditions],
 ['ysff','验收方法',materialStandardConditions],
 ['cybl','抽样比例',[['dwsm','单位数目'],['cjjs','抽检基数']]],
 ['clzy','测量指引',[['zbsm','步骤说明'],['jcpl','检测频率'],['tp','图片']]],
 ['blpzp','不良品产品照片',materialStandardPhotos],
 ['bhgpzp','不合格品产品照片',materialStandardPhotos]
];
const materialStandardChangeColumns=[
 ['businessKey','标准业务唯一编码'],['time','操作时间'],['user','操作人姓名'],
 ['bglx','操作类型'],['wlmc','物料名称'],['content','本次变更中文明细']
];
const materialStandardAttachmentColumns=[
 ['id','附件 ID'],['affairId','关联主信息 ID'],['title','附件原始名'],['fileName','附件存储名'],
 ['path','存放路径'],['url','文件地址'],['fileSize','附件大小'],['md5','MD5 值'],
 ['mimeType','文件类型'],['type','附件类别'],['sort','排序'],['classified','密级'],
 ['createUser','创建人姓名'],['createUserId','创建人 ID'],['createTime','创建时间']
];
function materialEntity(p=page(),r=row()){
 const prefix={material:'原料',semi:'半成品',dish:'成品'}[p.id]||'原料';
 return {name:r[prefix+'名称']||'—',code:r[prefix+'编码']||'—',category:r[prefix+'分类']||'—'};
}
function materialTraceCards(p=page(),r=row()){
 if(Array.isArray(r._traceCards))return r._traceCards.filter(c=>Number(c.deleted||0)!==1).sort((a,b)=>String(b.update_time||'').localeCompare(String(a.update_time||'')));
 if(r['是否有溯源卡']==='否')return [];
 const e=materialEntity(p,r);
 return (p.id==='material'?[0]:[0,1,2]).map(i=>({
  id:`TC-${p.id}-${e.code}-${i+1}`,source_type:i===2?'manual':'standard',standard_id:i===2?null:`YS-${e.code}`,
  standard_release_id:i===2?null:`YS-${e.code}-V${3-i}`,wlmc:e.name,wljc:e.name,wlbm:e.code,relation_id:e.code,wlfl:e.category,
  ccyq:p.id==='dish'?'制作后按门店出餐规范暂存':'按物料规定温层分区存放，保持包装完好',
  ysyq:'按规定温层运输，防止交叉污染',cd:'安徽合肥（演示）',bzq:p.id==='dish'?'以菜品现制要求为准':'以批次标签标识为准',
  ysq:'按已发布的原料验收标准核对',sfgm:i===2?0:2,sftjfj:i===2?0:2,yt:p.id==='dish'?'门店出餐':'门店及中央厨房加工使用',
  gysxx:[{供应商编码:'V10000',供应商名称:'老乡鸡农牧有限公司（演示）',生产商:'合肥食品工厂（演示）',供货物料:e.name}],
  ggzb:[{指标名称:'外观',标准要求:'外观正常，无可见异物',检验方式:'目视检查'},{指标名称:'气味',标准要求:'具有物料正常气味，无异味',检验方式:'感官检查'}],
  lhzb:[{指标名称:'理化检测项目',标准要求:'按对应正式验收标准执行',单位:'按检测项目',检验方法:'对应标准方法'}],
  wswzb:[{指标名称:'微生物检测项目',限量要求:'按对应正式验收标准执行',采样要求:'按标准抽样',检验方法:'对应标准方法'}],
  status:i?'历史版本':'已发布',remark:'原型演示记录，指标不作为实际验收依据。',create_user_id:'U1001',create_time:`2026-0${9-i}-01 09:00:00`,
  update_user_id:'U1002',update_time:`2026-${String(10-i).padStart(2,'0')}-01 10:30:00`,deleted:0,root_id:'LXJ-DEMO',unit_id:'UNIT-01',dept_id:'QA-01',
  is_draft:0,ref_id:null,draft_data:null,data_state:i===2?2:1
 }));
}
function traceCardListHTML(){
 const cards=materialTraceCards(),e=materialEntity();
 return `<div class="trace-card-context"><strong>${esc(e.name)}</strong><span class="code">${esc(e.code)}</span><span class="muted">共 ${cards.length} 张溯源卡 · 按更新时间倒序</span></div><div class="table-scroll"><table class="data-table trace-card-list"><thead><tr><th>序号</th><th>更新时间</th><th>查看</th></tr></thead><tbody>${cards.map((c,i)=>`<tr><td>${i+1}</td><td>${esc(c.update_time||'—')}</td><td>${btn('查看','trace-card-view','text',`data-num="${i}" aria-label="查看第${i+1}张溯源卡"`)}</td></tr>`).join('')||'<tr><td colspan="3" class="empty">暂无关联溯源卡</td></tr>'}</tbody></table></div>`;
}
function openTraceCards(){openOverlay('关联溯源卡',traceCardListHTML(),btn('关闭','close-overlay','plain'),'drawer','trace-card-list');}
function traceCardValue(key,v){
 if(v===null||v===undefined||v==='')return '—';
 if(key==='source_type')return ({manual:'手动填报',standard:'来自原料验收标准'})[v]||String(v);
 if(['sfgm','sftjfj'].includes(key))return ({1:'是',2:'否',0:'未明确'})[v]||'未明确';
 if(key==='is_draft')return Number(v)===1?'草稿':'正式';
 if(key==='data_state')return ({1:'正常',2:'废弃'})[v]||'未明确';
 return typeof v==='object'?JSON.stringify(v,null,2):String(v);
}
function traceCardInfo(card,keys){return `<div class="info-grid trace-card-info">${keys.map(k=>`<div class="info-item" data-card-field="${k}"><label>${esc(traceCardFields.find(f=>f[0]===k)[1])}</label><div class="value">${esc(traceCardValue(k,card[k]))}</div></div>`).join('')}</div>`;}
function traceCardJSON(card,key,columns,cellValue=(field,value)=>esc(traceCardValue(field,value))){
 let data=card[key],invalid=false;
 if(typeof data==='string'){
  try{data=JSON.parse(data.trim()||'null')}
  catch{
   if(!columns)return `<div data-card-field="${key}" class="trace-json-empty">数据格式待核验<pre>${esc(data)}</pre></div>`;
   invalid=true;
  }
 }
 let rows=Array.isArray(data)?data:data&&typeof data==='object'?[data]:[];
 const validRow=row=>row&&typeof row==='object'&&!Array.isArray(row);
 if(rows.some(row=>!validRow(row))){
  if(!columns)return `<pre data-card-field="${key}" class="trace-json-empty">${esc(JSON.stringify(data,null,2))}</pre>`;
  invalid=true;
  rows=rows.filter(validRow);
 }
 if(!rows.length&&!columns)return `<div data-card-field="${key}" class="trace-json-empty">暂无数据</div>`;
 const fields=columns||[...new Set(rows.flatMap(r=>Object.keys(r)))]
  .filter(field=>!isSourceDeleteField(field)).map(field=>[field,field]);
 const body=rows.map(row=>`<tr>${fields.map(([field,label,...aliases])=>{
  const value=[field,label,...aliases].map(name=>row[name]).find(value=>value!=null&&value!=='');
  return `<td>${cellValue(field,value)}</td>`;
 }).join('')}</tr>`).join('');
 const notice=invalid||!rows.length?`<tr><td colspan="${fields.length}" class="empty">${invalid?'数据格式待核验':'暂无数据'}</td></tr>`:'';
 return `<div class="table-scroll" data-card-field="${key}"><table class="data-table trace-json-table">
  <thead><tr>${fields.map(([,label])=>`<th ${columns?'data-literal-label':''}>${esc(label)}</th>`).join('')}</tr></thead><tbody>${body}${notice}</tbody></table></div>`;
}
function openTraceCard(index){
 const card=materialTraceCards()[index];if(!card)return;
 const parent=state.overlay;
 const basics=['id','source_type','standard_id','standard_release_id','wlmc','wljc','wlbm','relation_id','wlfl','status','update_time'];
 const quality=['ccyq','ysyq','cd','bzq','ysq','sfgm','sftjfj','yt','remark'];
 const meta=['create_user_id','create_time','update_user_id','root_id','unit_id','dept_id','is_draft','ref_id','data_state'];
 const body=`<p class="note">以下为结构化溯源卡数据；示例内容仅用于原型评审。</p>${panel('基本信息',traceCardInfo(card,basics))}${panel('存储、运输与物料要求',traceCardInfo(card,quality))}${['gysxx','ggzb','lhzb','wswzb'].map(k=>panel(traceCardFields.find(f=>f[0]===k)[1],traceCardJSON(card,k))).join('')}<details class="trace-card-meta"><summary>维护信息与草稿</summary>${traceCardInfo(card,meta)}${panel('草稿表单快照',traceCardJSON(card,'draft_data'))}</details>`;
 openOverlay('溯源卡详情 · '+(index+1),body,btn('返回溯源卡列表','close-overlay','plain'),'dialog trace-card-dialog','trace-card-detail',{returnOverlay:parent,returnCardIndex:index});
}
function overlayMarkup(o,body,background=false){return `<div class="overlay ${background?'overlay-underlay':''}" ${background?'aria-hidden="true" inert':''}><section ${background?'':'role="dialog" aria-modal="true"'} aria-label="${esc(o.title)}" class="${o.type}"><div class="overlay-header"><h2>${esc(o.title)}</h2><button class="close" data-act="close-overlay" aria-label="关闭">×</button></div><div class="overlay-body">${body}</div><div class="overlay-footer">${o.task==='template-link-import'?templateImportFooterHTML(o):o.footer||btn('关闭','close-overlay','plain')}</div></section></div>`;}
function dishMaterialCatalog(){
 const rows=records(PAGES.find(p=>p.id==='material')),map=new Map();
 rows.forEach(r=>{const code=r['原料编码'];if(code&&!map.has(code))map.set(code,{code,name:r['原料名称']})});return [...map.values()];
}
function dishMaterialRelations(r){
 const code=r['菜品编码']||r['成品编码'];
 if(Array.isArray(r._materialCodes))return dishMaterialCatalog().filter(m=>r._materialCodes.includes(m.code));
 const n=Number(String(code||'600000').slice(-1))%6,indices=r._bomMaterials||[[0,2],[1],[0,4],[0,2],[2,4],[0,2,3]][n]||[];
 const catalog=dishMaterialCatalog();return indices.map(i=>catalog.find(m=>m.code==='10000'+i)).filter(Boolean);
}
function visibleMaterialCodes(r){const materials=dishMaterialRelations(r);if(Array.isArray(r._displayMaterialCodes))return materials.filter(m=>r._displayMaterialCodes.includes(m.code)).map(m=>m.code);if(Array.isArray(r._displayMaterials))return materials.filter(m=>r._displayMaterials.includes(m.name)).map(m=>m.code);return materials.map(m=>m.code);}
function dishDisplayRows(){return records(PAGES.find(p=>p.id==='dish-display'));}
function relatedDishGroups(code){
 const groups=new Map();dishDisplayRows().forEach(r=>{if(!dishMaterialRelations(r).some(m=>m.code===code))return;const id=r['菜品编码'];if(!groups.has(id))groups.set(id,{code:id,name:r['菜品名称'],rows:[]});groups.get(id).rows.push(r)});
 return [...groups.values()].map(g=>({...g,visible:g.rows.some(r=>visibleMaterialCodes(r).includes(code))}));
}
function openSingleMaterialDisplay(){
 const r=row(),visible=visibleMaterialCodes(r),materials=dishMaterialRelations(r);
 openOverlay('原料显示配置',`<div class="trace-card-context"><strong>${esc(r['菜品名称'])}</strong><span class="code">${esc(r['菜品编码'])}</span></div><p class="note">勾选表示向消费者展示。仅列出当前菜品关联的原料。</p><div class="scope-list">${materials.map(m=>`<label><input type="checkbox" name="display-material" value="${esc(m.code)}" ${visible.includes(m.code)?'checked':''}>${esc(m.name)} <span class="code muted">${esc(m.code)}</span></label>`).join('')||'<p class="empty">暂无关联原料</p>'}</div>`,btn('取消','close-overlay','plain')+btn('保存','material-display-save','primary'),'dialog','single-material-display',{dishCode:r['菜品编码']});
}
function saveSingleMaterialDisplay(){
 const o=state.overlay;if(o?.task!=='single-material-display')return;
 const codes=$$('input[name="display-material"]:checked').map(x=>x.value);
 const next=dishDisplayRows().map(r=>r['菜品编码']!==o.dishCode?r:{...r,_displayMaterialCodes:codes,_displayMaterials:dishMaterialRelations(r).filter(m=>codes.includes(m.code)).map(m=>m.name)});
 if(!saveDishDisplayRows(next))return;closeOverlay();render();toast('原料显示配置已保存');
}
function saveDishDisplayRows(rows){const next={...dataStore,'dish-display':rows};try{localStorage.setItem('lxj-prototype-v1',JSON.stringify(next))}catch{toast('保存失败，请检查浏览器存储后重试');return false}dataStore=next;return true;}
function openMaterialBatch(){openOverlay('按原料批量关闭展示','',btn('取消','close-overlay','plain')+btn('下一步：确认影响范围','material-batch-review','primary'),'dialog material-batch-dialog','material-batch',{query:'',materialCode:'',selected:new Set()});}
function materialBatchHTML(o){
 const catalog=dishMaterialCatalog(),matches=catalog.filter(m=>!o.query||matchesDisplayText(`${m.code} ${m.name}`,o.query)),material=catalog.find(m=>m.code===o.materialCode),dishes=material?relatedDishGroups(material.code):[],available=dishes.filter(g=>g.visible);
 return `<p class="note">搜索并选择一个原料，勾选需要关闭展示的关联菜品。仅调整所选菜品中的该原料展示，不改变菜品溯源总开关或内部溯源数据。</p><div class="sub-filter"><input id="batch-material-query" aria-label="原料编码或名称" placeholder="搜索原料编码 / 原料名称" value="${esc(o.query)}">${btn('搜索','material-batch-search','primary')}${btn('重置','material-batch-reset','plain')}</div><div class="material-search-results">${matches.map(m=>`<button class="material-result ${m.code===o.materialCode?'active':''}" data-act="material-batch-pick" data-code="${esc(m.code)}"><strong>${esc(m.name)}</strong><span class="code">${esc(m.code)}</span></button>`).join('')||'<p class="empty">未找到匹配的原料</p>'}</div>${material?`<div class="material-batch-impact"><strong>已选原料：${esc(material.name)}（${esc(material.code)}）</strong><span>关联 ${dishes.length} 个菜品，${available.length} 个可关闭，已选 ${o.selected.size} 个</span></div><div class="table-scroll"><table class="data-table material-batch-table"><thead><tr><th><input type="checkbox" data-material-batch-all aria-label="选择全部可关闭的关联菜品" ${!available.length?'disabled':''} ${available.length&&available.every(g=>o.selected.has(g.code))?'checked':''} ${available.some(g=>o.selected.has(g.code))&&!available.every(g=>o.selected.has(g.code))?'data-indeterminate':''}></th><th>菜品编码</th><th>菜品名称</th><th>该原料消费者展示</th><th>本次调整</th></tr></thead><tbody>${dishes.map(g=>`<tr><td><input type="checkbox" data-material-batch-code="${esc(g.code)}" aria-label="选择${esc(g.name)}" ${o.selected.has(g.code)?'checked':''} ${g.visible?'':'disabled'}></td><td class="code">${esc(g.code)}</td><td>${esc(g.name)}</td><td>${status(g.visible?'展示中':'已关闭')}</td><td>${g.visible?'关闭该原料展示':'无需重复关闭'}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">该原料未关联任何菜品</td></tr>'}</tbody></table></div>`:'<div class="empty">选择原料后，查看关联菜品并勾选操作范围</div>'}`;
}
function reviewMaterialBatch(){
 const o=state.overlay;if(o?.task!=='material-batch')return;
 const material=dishMaterialCatalog().find(m=>m.code===o.materialCode),selected=material?relatedDishGroups(material.code).filter(g=>g.visible&&o.selected.has(g.code)):[];
 if(!material||!selected.length){toast('请先选择原料并勾选需要关闭展示的菜品');return}
 const body=`<div class="material-batch-impact"><strong>${esc(material.name)} · ${esc(material.code)}</strong><span>将关闭以下 ${selected.length} 个菜品中的该原料消费者展示</span></div><ul class="material-confirm-list">${selected.map(g=>`<li>${esc(g.name)} <span class="code muted">${esc(g.code)}</span></li>`).join('')}</ul><p>保存后按菜品统一生效，覆盖这些菜品适用的消费者展示入口。其他原料和未选菜品保持当前配置。</p><p class="note">菜品消费者溯源开关、单份报告开关及内部报告不受此操作影响。当前原型状态保存在本机浏览器。</p>`;
 openOverlay('确认批量关闭原料展示',body,btn('返回调整','close-overlay','plain')+btn('确认关闭 '+selected.length+' 个菜品中的原料展示','material-batch-confirm','primary'),'dialog material-confirm-dialog','material-batch-confirm',{returnOverlay:o,material,keys:selected.map(g=>g.code)});
}
function confirmMaterialBatch(){
 const o=state.overlay;if(o?.task!=='material-batch-confirm')return;
 const valid=new Set(relatedDishGroups(o.material.code).filter(g=>g.visible&&o.keys.includes(g.code)).map(g=>g.code));
 if(!valid.size){toast('所选原料展示状态已变化，请重新选择');return}
 const timestamp=new Date().toLocaleString('sv-SE'),next=dishDisplayRows().map(r=>{if(!valid.has(r['菜品编码']))return r;const codes=visibleMaterialCodes(r).filter(c=>c!==o.material.code);return {...r,_displayMaterialCodes:codes,_displayMaterials:dishMaterialRelations(r).filter(m=>codes.includes(m.code)).map(m=>m.name),'操作人':'食安管理员',_materialDisplayHistory:[...(r._materialDisplayHistory||[]),{materialCode:o.material.code,materialName:o.material.name,action:'关闭',time:timestamp,operator:'食安管理员'}]};});
 if(!saveDishDisplayRows(next))return;state.overlay=null;render();toast(`已关闭 ${valid.size} 个菜品中的“${o.material.name}”消费者展示`);
}
function consumerVisibleMaterials(r=row()){
 const config=dishDisplayRows().find(x=>x['菜品编码']===r['菜品编码']);
 if(config?.['消费者溯源开关']==='禁用')return [];
 const materials=dishMaterialRelations(config||r),visible=config?visibleMaterialCodes(config):materials.map(m=>m.code);
 return materials.filter(m=>visible.includes(m.code));
}
function consumerPreviewMaterial(){const available=consumerVisibleMaterials();return available.find(m=>String(m.code)===state.publicMaterial)||available[0]||null;}
function traceCardSections(sections){
 const valueOrDash=value=>value==null||value===''?'—':value;
 return '<div class="material-card-sections">'+sections.filter(([,entries])=>entries?.length).map(([title,entries,headers])=>{
  if(!headers)return panel(title,`<dl class="info-grid material-card-fields">${entries.map(([name,value,wide])=>`<div class="info-item${wide?' trace-card-wide':''}"><dt>${esc(name)}</dt><dd class="value">${esc(valueOrDash(value))}</dd></div>`).join('')}</dl>`);
  const fields=headers.map(name=>({name}));
  const rows=entries.map(values=>Object.fromEntries(headers.map((name,i)=>[name,valueOrDash(values[i])])));
  return panel(title,tableHTML(page(),rows,fields));
 }).join('')+'</div>';
}

function materialCardDetails(card){
 const details=traceCardSections([
  ['基本信息',card.basics],
  ['资质证件',card.credentials,['证件名称','收集与归档情况']],
  ['储运要求',card.storage],
  ['包装标签',card.label],
  ['营养成分表',card.nutrition,['项目','每100g','NRV%']]
 ]);
 const tables=Object.entries(materialTraceColumns).map(([key,columns])=>{
  const title=traceCardFields.find(([field])=>field===key)[1];
  return panel(title,traceCardJSON(card,key,columns));
 });
 return details+`<div class="material-card-sections">${tables.join('')}</div>`;
}

function dishTraceCardFor(record){
 const codes=[record['成品编码'],record['菜品编码'],record['SAP编码']].map(code=>String(code??''));
 return (window.LXJ_DISH_TRACE_CARDS||[]).find(card=>codes.includes(card.dishCode)||codes.includes(card.sapCode));
}

function addDishTraceCardSamples(rows){
 const cards=window.LXJ_DISH_TRACE_CARDS||[];
 if(!cards.length)return;
 const linked=new Set();
 for(const row of rows){
  const card=dishTraceCardFor(row);
  row['是否有溯源卡']=card?'是':'否';
  if(card)linked.add(card.dishCode);
 }
 rows.unshift(...cards.filter(card=>!linked.has(card.dishCode)).map(card=>({
  _key:'dish-plm-'+card.dishCode,_sourceSample:true,_dishTraceCardSample:true,_materialCodes:[],
  '成品编码':card.dishCode,'成品名称':card.dishName,'SAP编码':card.sapCode,'是否有溯源卡':'是',
  '关联物料':card.origins.map(origin=>origin.material).join('、'),'最后更新时间':card.updatedAt
 })));
}

function dishTraceCardHTML(r){
 const card=dishTraceCardFor(r);
 if(!card)return '<div class="empty">暂无菜品溯源卡</div>';
 const codedLabel=entry=>entry.code&&entry.name!==entry.code?`${entry.name}（${entry.code}）`:entry.name;
 const basics=[['菜品名称',card.dishName],['菜品编码',card.dishCode],['SAP编码',card.sapCode],['菜品图片',card.image],['菜品备注',card.remark]];
 if(card.productName&&card.productName!==card.dishName)basics.splice(1,0,['PLM名称',card.productName]);
 return traceCardSections([
  ['基本信息',basics],
  ['配料与制作',[['份数',card.portions],['烹饪方式',codedLabel(card.cooking)],['加工等级',codedLabel(card.level)],
   ['味型',codedLabel(card.flavour)],['最佳风味期',card.bestFlavour],['配料',card.ingredients,true],['制作工艺',card.craft,true]]],
  ['原料配送',[['原料配送方式',codedLabel(card.delivery)],['每24小时配送门店',card.delivery24],['每48小时配送门店',card.delivery48]]],
  ['营养成分',card.nutrition.map(({item,value,unit})=>[item,value,unit]),['项目','数值','单位']],
  ['原料来源',card.origins.map(({material,suppliers})=>[material,suppliers]),['原料','供应商']],
  ['原料加工',card.processing.map(({material,procedures})=>[material,procedures]),['原料','加工工序']],
  ['维护信息',[['溯源卡ID',card.id],['表单编码',card.formCode],['创建时间',card.createdAt],['更新时间',card.updatedAt]]]
 ]);
}

function materialTraceCardHTML(r){
 if(r._key==='material-black-layer')return materialCardDetails(blackLayerTraceCard());
 const card=materialTraceCards(page(),r)[0];
 if(!card)return '<div class="empty">暂无关联原料溯源卡</div>';
 const basics=[['产品名称',card.wlmc],['产品分类',card.wlfl],['用途',card.yt],['产地',card.cd],
  ['是否转基因',traceCardValue('sfgm',card.sfgm)],['是否添加防腐剂',traceCardValue('sftjfj',card.sftjfj)]];
 const storage=[['存储要求',card.ccyq],['运输要求',card.ysyq],['保质期',card.bzq],['允收期',card.ysq]];
 return materialCardDetails({...card,basics,storage});
}

function materialStandardRows(record){
 if(Object.hasOwn(record,'bgnr')||materialStandardTables.some(([key])=>Object.hasOwn(record,key)))return record;
 const legacy=record._sourceSample?record:{...detailDemoValues(state.index),...record};
 const valid=value=>value!=null&&value!==''&&value!=='—';
 const id=record['验收标准编号'];
 const sensory=legacy['感官要求'],packaging=legacy['包装要求'];
 return {
  ggyq:valid(sensory)?[{id:id+'-GG-01',xm:'感官',bz:sensory}]:[],
  bzyq:valid(packaging)?[{id:id+'-BZ-01',xm:'包装',yq:packaging}]:[],
  qtzb:['验收温度要求','随货资料要求']
   .filter(name=>valid(legacy[name])).map((name,index)=>({id:id+'-QT-0'+(index+1),xm:name,yq:legacy[name]}))
 };
}

function materialStandardCell(field,value){
 if(field==='tp'&&value!=null&&value!==''&&(!Array.isArray(value)||value.length)){
  return `<details><summary>查看图片附件${Array.isArray(value)?'（'+value.length+'）':''}</summary>
   ${traceCardJSON({tp:value},'tp',materialStandardAttachmentColumns,materialStandardCell)}</details>`;
 }
 if(field==='tp')return '—';
 if(field==='jcpl'||field==='jypl'){
  const frequencies={1:'每批',2:'每半年',3:'每年'};
  if(Object.hasOwn(frequencies,value))return frequencies[value];
 }
 if(field==='bglx'&&String(value)==='2')return '修改';
 if(field==='url'&&typeof value==='string'&&/^https?:\/\/[^\s]+$/i.test(value)){
  return `<a href="${esc(value)}" target="_blank" rel="noopener noreferrer">查看文件</a>`;
 }
 if(field==='createTime'&&/^\d{13}$/.test(String(value)))return esc(localTemperatureTime(Number(value)));
 return esc(traceCardValue(field,value)).replace(/\r\n?|\n/g,'<br>');
}

function materialStandardChangeHTML(value){
 const separator='@@MODIFY@@';
 const index=typeof value==='string'?value.indexOf(separator):-1;
 const text=typeof value==='string'?(index<0?value:value.slice(0,index)).trim():'';
 const changes=index>=0?value.slice(index+separator.length).trim():typeof value==='string'?[]:value;
 const note=text?`<div class="trace-json-empty"><strong>中文变更明细</strong><br>${materialStandardCell('content',text)}</div>`:'';
 return panel('变更内容',note+traceCardJSON({bgnr:changes||[]},'bgnr',materialStandardChangeColumns,materialStandardCell));
}

function materialAcceptanceStandardHTML(record,fields){
 const data=materialStandardRows(record);
 const tables=materialStandardTables.map(([key,title,columns])=>panel(title,
  traceCardJSON(data,key,[['id','当前记录唯一标识'],...columns],materialStandardCell)
 )).join('');
 return `<div class="material-card-sections">${panel('标准基本信息',infoHTML(fields,record))}
  ${tables}${materialStandardChangeHTML(data.bgnr)}</div>`;
}

function blackLayerTraceCard(){
 return {
  basics:[['产品名称','黑千层，600G/包'],['产品分类','速冻食品'],['用途',''],['产地',''],
   ['是否转基因',''],['是否添加防腐剂','']],
  ggzb:[
   ['规格','600G/包（固形物含量不低于500g）'],
   ['色泽','呈黑褐色、深棕褐色，色泽自然，无异常发白、发灰、发绿现象，无血点'],
   ['气味','具有牛毛肚特有的气味，无腐败、酸败、腥臭等异味'],
   ['形态','千层叶片层次清晰，肚丝完整，碎渣少；肉质紧实有弹性，手捏回弹好，无软烂、发黏现象'],
   ['固形物含量','解冻后拆袋倒入漏勺沥水3-5分钟，至滴水不成线，固形物重量不低于500G/包']
  ].map(([xm,bz])=>({xm,bz})),
  lhzb:[
   ['铅（以Pb计）/（mg/kg）','≤0.45','Q/HDSP 0001 S','GB 5009.12'],
   ['总砷（以As计）/（mg/kg）','≤0.5','Q/HDSP 0001 S','GB 5009.11'],
   ['镉（以Cd计）/（mg/kg）','≤0.1','Q/HDSP 0001 S','GB 5009.15'],
   ['铬（以Cr计）/（mg/kg）','≤1.0','Q/HDSP 0001 S','GB 5009.123'],
   ['N-二甲基亚硝胺/（μg/kg）','≤3','Q/HDSP 0001 S','GB 5009.26']
  ].map(([xm,xz,zxbz,jcff])=>({xm,xz,zxbz,jcff})),
  credentials:[['营业执照','SRM已收集审核归档'],['食品安全许可证',''],['型检报告',''],
   ['出厂检验报告','WMS已收集审核归档']],
  storage:[['存储要求','冷藏'],['运输要求','冷链运输'],['保质期','59天（10家门店使用测试）'],
   ['允收期','进货日期距离生产日期1/3期限']],
  gysxx:[],
  label:[['品名','黑千层'],['净含量','600g（固形物≥500g）'],['生产日期','2026/08/25'],
   ['保质期至','2026/10/23'],['配料','牛百叶、水、食品添加剂（碳酸钠、木瓜蛋白酶）'],
   ['贮存条件','0–4℃保存'],['产品执行标准代号','Q/HDSP 0001 S'],['产品编码','Q2000001S'],
   ['生产商','重庆恒都食品开发有限公司'],['食品生产许可证编号','SC11150023007972'],
   ['地址','重庆市丰都县高家镇新区（食品工业园区）'],['电话','400-696-5976'],
   ['产地','重庆市丰都县'],['食用方法','沥干后涮火锅、爆炒或烫熟后凉拌食用。']],
  nutrition:[['能量','425kJ','6%'],['蛋白质','10.2g','17%'],['脂肪','6.8g','11%'],
   ['碳水化合物','0g','0%'],['钠','547mg','27%']]
 };
}
