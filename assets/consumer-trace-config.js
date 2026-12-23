'use strict';

const consumerChainType='溯源链路';
const consumerChainIcons={
 gear:'加工',box:'仓储',truck:'配送',store:'门店',leaf:'原料',shield:'检验',report:'记录'
};
const defaultConsumerChain=[
 ['央厨加工过程','gear'],['门店原料仓储','box'],['门店原料配送','truck'],['门店原料收货','store']
];

function makeConsumerComponent(type){
 const config={scope:'dish'};
 if(type===consumerChainType){
  config.nodes=defaultConsumerChain.map(([name,icon],index)=>({id:'stage-'+(index+1),name,icon}));
  config.nextStage=defaultConsumerChain.length+1;
 }
 return {type,title:type,config};
}

function defaultConsumerComponents(){
 return [
  makeConsumerComponent('菜品图片'),makeConsumerComponent(consumerChainType),
  ...[
   ['动态信息块1','央厨加工','stage-1',{link:'央厨加工'}],
   ['动态信息块1','仓储入库','stage-2',{link:'仓储入库'}],
   ['温度','仓储温度','stage-2',{link:'仓储存储'}],
   ['温度','配送温度','stage-3',{link:'物流配送'}],
   ['动态信息块1','门店收货','stage-4',{link:'门店收货'}]
  ].map(([type,title,stageId,config])=>({type,title,config:{...config,scope:'material',stageId}}))
 ];
}

function consumerDishChoices(){
 return [...new Map(records(PAGES.find(p=>p.id==='dish'))
  .filter(dish=>dish['成品编码']&&dish['成品编码']!=='—')
  .map(dish=>[String(dish['成品编码']),dish])).values()];
}

function consumerBOM(values){
 const dish=consumerDishChoices().find(dish=>String(dish['成品编码'])===String(values['菜品编码']));
 return dish?dishMaterialRelations(dish):[];
}

function consumerBasicForm(values,isNew){
 const dishOptions=isNew?consumerDishChoices():[];
 const code=String(values['菜品编码']||'');
 const name=values['菜品名称'];
 const dish=isNew
  ?`<select name="菜品编码" id="consumer-dish" aria-label="菜品">`+
    `<option value="">请选择菜品</option>`+
    dishOptions.map(r=>`<option value="${esc(r['成品编码'])}" data-dish-name="${esc(r['成品名称'])}" ${String(r['成品编码'])===code?'selected':''}>${esc(r['成品名称'])} · ${esc(r['成品编码'])}</option>`).join('')+'</select>'
  :`<div class="consumer-dish-value">${esc(name||'—')} <span class="muted">${esc(code)}</span></div>`;
 return panel('基本信息',`<form id="editor-form" class="form-grid consumer-basic-form">
  <div class="field"><label for="consumer-dish">菜品</label>${dish}</div>
  <div class="field"><label>适用门店</label>${control({name:'适用门店',placeholder:'门店名称，多个门店以顿号分隔'},values['适用门店']||'',false,'form')}</div>
  <div class="field"><label>状态</label>${status(values['状态']||'草稿')}</div>
  <div class="field"><label>消费者评论</label><p class="note">由全局评价模板配置统一管理</p></div>
 </form>`);
}

function consumerChainNodes(components){
 return components.find(c=>c.type===consumerChainType)?.config?.nodes||[];
}

function consumerStageIcon(node){
 const image=String(node.image||'');
 if(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(image)){
  return `<img src="${esc(image)}" alt="" class="consumer-stage-icon">`;
 }
 return icon(Object.hasOwn(consumerChainIcons,node.icon)?node.icon:'box');
}

function consumerScopeTitle(c){
 return c.config?.scope==='material'?'原料组件':'菜品组件';
}

function consumerMaterialComponents(components,stageId,material){
 if(!stageId||!material)return [];
 return components.filter(c=>c.config?.scope==='material'&&c.config.stageId===stageId&&
  (c.config.materialMode!=='selected'||(c.config.materialCodes||[]).includes(String(material.code))));
}

function consumerChainNav(nodes,active,action){
 return `<div class="consumer-chain-nav" role="group" aria-label="溯源链路">${nodes.map((node,index)=>
  `<button type="button" data-act="${action}" data-stage-id="${esc(node.id)}" aria-pressed="${node===active}">`+
  `${consumerStageIcon(node)}<span data-chain-label="${esc(node.id)}">${esc(node.name||'链路 '+(index+1))}</span></button>`
 ).join('')}</div>`;
}

function consumerEditorCanvas(components,bom){
 const nodes=consumerChainNodes(components);
 const material=bom.find(m=>String(m.code)===state.editor.canvasMaterial)||bom[0];
 const active=nodes.find(node=>node.id===state.editor.canvasStage)||nodes[0];
 const scoped=new Set(consumerMaterialComponents(components,active?.id,material));
 return components.map((c,index)=>{
  if(c.type!==consumerChainType){
   return c.config?.scope!=='material'?phoneContent(c,index):'';
  }
  const materials=bom.length?`<div class="consumer-material-nav" role="group" aria-label="画布原料">${bom.map(m=>
   btn(m.name,'consumer-canvas-material','plain',`data-code="${esc(m.code)}" title="${esc(m.code)}" aria-pressed="${m===material}"`)).join('')}</div>`
   :'<p class="note">当前菜品暂无 BOM 原料</p>';
  return `<div class="consumer-chain-canvas ${state.componentIndex===index?'selected':''}" data-component="${index}" draggable="true">
   ${btn(c.config?.title||c.title||c.type,'component-select','consumer-chain-title',`data-num="${index}"`)}
   ${materials}${consumerChainNav(nodes,active,'consumer-canvas-stage')}
   ${components.map((component,i)=>scoped.has(component)?phoneContent(component,i):'').join('')||
    '<p class="empty">此原料在当前链路下暂无组件</p>'}
  </div>`;
 }).join('');
}

function consumerComponentPlacement(c){
 const config=c.config||{};
 const material=config.scope==='material';
 if(!material)return settingField('组件归属',selectOpt('consumerScope',['菜品组件','原料组件'],'菜品组件'));
 const bom=consumerBOM(state.editor.values),nodes=consumerChainNodes(state.components);
 const selected=config.materialMode==='selected';
 const codes=new Set(config.materialCodes||[]);
 return settingField('组件归属',selectOpt('consumerScope',['菜品组件','原料组件'],'原料组件'))+
  settingField('关联溯源链路',`<select data-setting="consumerStage" aria-label="关联溯源链路">
   <option value="">请选择链路</option>${nodes.map((node,i)=>`<option value="${esc(node.id)}" ${config.stageId===node.id?'selected':''}>${esc(node.name||'链路 '+(i+1))}</option>`).join('')}
   </select>${nodes.length?'':'<p class="note">请先在画布中添加「溯源链路」。</p>'}`)+
  settingField('适用原料',selectOpt('consumerMaterialMode',['全部原料','指定原料'],selected?'指定原料':'全部原料')+
   (selected?`<div class="consumer-bom-list">${bom.map(m=>`<label>
    <input type="checkbox" data-consumer-material value="${esc(m.code)}" ${codes.has(String(m.code))?'checked':''}>
    <span>${esc(m.name)} <small class="muted">${esc(m.code)}</small></span></label>`).join('')||'<p class="note">所选菜品暂无 BOM 原料。</p>'}</div>`:
   `<p class="note">适用于当前菜品 BOM 的全部原料（${bom.length} 项）。</p>`));
}

function consumerChainSettings(c){
 const config=c.config,nodes=config.nodes;
 return `<div class="component-settings">
  ${settingField('组件归属','<div class="consumer-dish-value">菜品组件</div>')}
  ${settingField('组件标题',settingInput('title',config.title||c.title,'text','maxlength="20"'))}
  ${settingField('链路数量',`<select data-setting="consumerStageCount" aria-label="链路数量">${Array.from({length:Math.max(12,nodes.length+1)},(_,i)=>
   `<option ${nodes.length===i+1?'selected':''}>${i+1}</option>`).join('')}</select>`)}
  <div class="consumer-stage-list">${nodes.map((node,index)=>`<fieldset>
   <legend>链路 ${index+1}</legend>
   <div class="field"><label for="consumer-name-${index}">链路名称</label>
    <input id="consumer-name-${index}" data-chain-name="${esc(node.id)}" maxlength="20" value="${esc(node.name)}"></div>
   <div class="field"><label for="consumer-icon-${index}">链路图标</label><div class="consumer-icon-choice">
    ${consumerStageIcon(node)}<select id="consumer-icon-${index}" data-chain-icon="${esc(node.id)}">
     ${Object.entries(consumerChainIcons).map(([key,label])=>`<option value="${key}" ${node.icon===key?'selected':''}>${label}</option>`).join('')}
    </select></div></div>
   <div class="field"><label for="consumer-upload-${index}">自定义图标</label>
    <input type="file" id="consumer-upload-${index}" data-chain-upload="${esc(node.id)}" accept="image/png,image/jpeg,image/webp">
    ${node.image?btn('恢复内置图标','consumer-icon-reset','text',`data-stage-id="${esc(node.id)}"`):'<small class="muted">PNG / JPG / WebP，64 KB 以内</small>'}
   </div>
   ${nodes.length>1?btn('删除该链路','consumer-stage-remove','text',`data-stage-id="${esc(node.id)}"`):''}
  </fieldset>`).join('')}</div>
 </div>`;
}

function consumerTraceEditor(){
 const components=state.components,bom=consumerBOM(state.editor.values);
 return `<div class="editor-layout consumer-config-layout">
  <section class="panel consumer-palette-panel">
   <div class="section-title">基础组件</div>
   <div class="component-palette">${componentTypes.map((type,i)=>
    `<button type="button" draggable="true" data-palette="${i}" data-act="component-add" data-num="${i}">${icon(type===consumerChainType?'store':type==='温度'?'report':'template')}<span>${esc(type)}</span></button>`
   ).join('')}</div>
   <div class="section-title">已添加组件 <span class="right muted">${components.length}</span></div>
   <div class="consumer-component-list">${components.map((c,i)=>`<div class="consumer-component-item ${state.componentIndex===i?'selected':''}" data-component="${i}" draggable="true">
    ${btn(c.config?.title||c.title||c.type,'component-select','text',`data-num="${i}" aria-pressed="${state.componentIndex===i}"`)}
    <small>${esc(consumerScopeTitle(c))}</small>
    <div class="consumer-component-actions">
     ${btn('↑','component-up','text',`data-num="${i}" aria-label="上移组件" ${i===0?'disabled':''}`)}
     ${btn('↓','component-down','text',`data-num="${i}" aria-label="下移组件" ${i===components.length-1?'disabled':''}`)}
     ${btn('移除','component-remove','text',`data-num="${i}"`)}
    </div></div>`).join('')||'<p class="empty">暂无组件</p>'}</div>
  </section>
  <section class="panel consumer-canvas-panel">
   <div class="section-title">报告详情</div>
   <div class="phone consumer-config-phone" id="component-drop">
    <div class="phone-header">${esc(state.editor.values['菜品名称']||'菜品溯源详情')}</div>
    ${consumerEditorCanvas(components,bom)||'<p class="empty">点击或拖入基础组件</p>'}
   </div>
  </section>
  <section class="panel consumer-properties"><div class="section-title">组件设置</div>${componentSettingsHTML()}</section>
 </div>`;
}

function addConfiguredComponent(type,index){
 if(!type)return false;
 if(page().kind==='consumer'&&type===consumerChainType&&state.components.some(c=>c.type===type)){
  toast('当前配置已有溯源链路组件');
  return false;
 }
 state.components.splice(index,0,page().kind==='consumer'?makeConsumerComponent(type):{type,title:type,config:{}});
 return true;
}

function canRemoveConsumerStages(nodes){
 const ids=new Set(nodes.map(node=>node.id));
 if(state.components.some(c=>c.config?.scope==='material'&&ids.has(c.config.stageId))){
  toast('仍有原料组件关联该链路，请先修改组件归属或关联链路');
  return false;
 }
 return true;
}

function consumerSettingChanged(el,c){
 const config=c.config,key=el.dataset.setting;
 if(key==='consumerScope'){
  config.scope=el.value==='原料组件'?'material':'dish';
  if(config.scope==='dish')delete config.stageId;
 }else if(key==='consumerStage'){
  config.stageId=el.value;
  if(el.value)state.editor.canvasStage=el.value;
 }else if(key==='consumerMaterialMode'){
  config.materialMode=el.value==='指定原料'?'selected':'all';
  if(config.materialMode==='all')delete config.materialCodes;
  if(config.materialMode==='selected'&&!Array.isArray(config.materialCodes)){
   config.materialCodes=consumerBOM(state.editor.values).map(m=>String(m.code));
  }
 }else if(key==='consumerStageCount'){
  const count=Number(el.value);
  if(!Number.isSafeInteger(count)||count<1||count>Math.max(12,config.nodes.length+1))return true;
  if(!canRemoveConsumerStages(config.nodes.slice(count))){el.value=config.nodes.length;return true;}
  config.nodes.splice(count);
  while(config.nodes.length<count){
   config.nodes.push({id:'stage-'+config.nextStage++,name:'',icon:'box'});
  }
 }else return false;
 rememberEditor();
 render();
 return true;
}

function consumerEditorAction(action,el){
 if(action==='consumer-canvas-material')state.editor.canvasMaterial=el.dataset.code;
 else if(action==='consumer-canvas-stage')state.editor.canvasStage=el.dataset.stageId;
 else if(action==='consumer-stage-remove'||action==='consumer-icon-reset'){
  const nodes=consumerChainNodes(state.components),node=nodes.find(n=>n.id===el.dataset.stageId);
  if(!node)return true;
  if(action==='consumer-stage-remove'){
   if(nodes.length<=1||!canRemoveConsumerStages([node]))return true;
   nodes.splice(nodes.indexOf(node),1);
  }else delete node.image;
 }else return false;
 rememberEditor();
 render();
 return true;
}

function consumerEditorNameInput(el){
 if(!el.hasAttribute('data-chain-name'))return;
 const nodes=consumerChainNodes(state.components),node=nodes.find(n=>n.id===el.dataset.chainName);
 if(!node)return;
 node.name=el.value;
 $$('[data-chain-label]').filter(label=>label.dataset.chainLabel===node.id).forEach(label=>{
  label.textContent=node.name||'链路 '+(nodes.indexOf(node)+1);
 });
}

async function loadConsumerStageIcon(el){
 const file=el.files[0];
 if(!file)return;
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>64*1024){
  el.value='';
  toast('请选择 64 KB 以内的 PNG、JPG 或 WebP 图标');
  return;
 }
 const editor=state.editor,nodes=consumerChainNodes(state.components);
 const node=nodes.find(n=>n.id===el.dataset.chainUpload);
 if(!node)return;
 try{
  const image=await asDataURL(file);
  if(state.editor!==editor||!consumerChainNodes(state.components).includes(node))return;
  node.image=image;
  rememberEditor();
  render();
 }catch{toast('图标读取失败，请重新选择')}
}

function handleConsumerEditorChange(el){
 if(el.id==='consumer-dish'){
  rememberEditor();
  state.editor.canvasMaterial='';
  return render();
 }
 const node=el.hasAttribute('data-chain-icon')?
  consumerChainNodes(state.components).find(n=>n.id===el.dataset.chainIcon):null;
 if(node){
  node.icon=el.value;
  delete node.image;
  rememberEditor();
  return render();
 }
 if(el.hasAttribute('data-chain-upload'))return loadConsumerStageIcon(el);
 if(el.hasAttribute('data-consumer-material')){
  const component=state.components[state.componentIndex];
  const codes=new Set(component.config.materialCodes||[]);
  if(el.checked)codes.add(el.value);else codes.delete(el.value);
  component.config.materialCodes=[...codes];
  rememberEditor();
  return render();
 }
 return false;
}

function consumerConfigurationError(values,components){
 if(!values['菜品编码']||values['菜品编码']==='—')return '请选择当前配置的菜品';
 const nodes=consumerChainNodes(components),names=nodes.map(node=>node.name.trim());
 if(names.some(name=>!name))return '请填写每条溯源链路的名称';
 if(new Set(names).size!==names.length)return '溯源链路名称不能重复';
 const bom=new Set(consumerBOM(values).map(m=>String(m.code)));
 for(const component of components.filter(c=>c.config?.scope==='material')){
  const config=component.config,title=config.title||component.title||component.type;
  if(!nodes.some(node=>node.id===config.stageId))return '请为「'+title+'」选择溯源链路';
  if(!bom.size)return '当前菜品没有 BOM 原料，无法发布原料组件';
  if(config.materialMode==='selected'&&!(config.materialCodes||[]).some(code=>bom.has(code))){
   return '请为「'+title+'」选择至少一项 BOM 原料';
  }
 }
 return '';
}

function consumerReportComponentsHTML(components){
 const nodes=consumerChainNodes(components);
 const material=consumerPreviewMaterial();
 const active=nodes.find(node=>node.id===state.consumerReportStage)||nodes[0];
 const scoped=new Set(consumerMaterialComponents(components,active?.id,material));
 return components.map((c,i)=>{
  if(c.type===consumerChainType)return `<div class="phone-card consumer-report-chain">
   <h4>${esc(c.config?.title||c.title||c.type)}</h4>${consumerChainNav(nodes,active,'consumer-report-stage')}
   ${components.map((component,index)=>scoped.has(component)?phoneContent(component,index,true):'').join('')||
   '<p class="note">此原料在当前链路下暂无组件</p>'}</div>`;
  return c.config?.scope==='material'?'':phoneContent(c,i,true);
 }).join('');
}

function consumerDishImageHTML(){
 const code=page().kind==='consumer'?state.editor.values['菜品编码']:row()['菜品编码'];
 const dish=dishDisplayRows().find(dish=>dish['菜品编码']===code);
 const image=dish?._images?.['detail-image']||'';
 if(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(image)){
  return `<img src="${esc(image)}" alt="菜品图片" class="consumer-dish-image">`;
 }
 return '<div class="consumer-dish-image">'+icon('leaf')+'<span>菜品图片</span></div>';
}

function regenerateConsumerComponents(report){
 const template=records(PAGES.find(p=>p.id==='consumer')).find(candidate=>{
  if(candidate['消费者模板编码']!==report['消费者模板编码']||candidate['菜品编码']!==report['菜品编码']||
     candidate['状态']!=='生效中'||!Array.isArray(candidate._components))return false;
  const stores=String(candidate['适用门店']||'').split(/[、，,；;\n]/).map(store=>store.trim());
  return stores.some(store=>store&&['全部门店','全部',report['门店名称'],report['门店编码']].includes(store));
 });
 if(!template)return;
 report._components=structuredClone(template._components);
 if(template['最新版本']&&template['最新版本']!=='—')report['消费者模板版本']=template['最新版本'];
}
