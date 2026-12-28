'use strict';

const warehouseMappingId='warehouse-area-mapping';
const warehouseMappingAreaFields=['关联WMS区域','关联WMS区域名称'];
const sapWarehouses=new Map([
 ['3000',{name:'肥西老母鸡食品有限公司'}],
 ['39HF',{name:'供应链合肥仓'}]
]);
const wmsAreas=new Map([
 ['E区原料3号冷库','E区原料3号冷库'],
 ['E原料3号库地堆区','E原料3号库地堆区'],
 ['E区原料2号冷库','E区原料2号冷库'],
 ['E原料2号库地堆区','E原料2号库地堆区'],
 ['D区冷藏地堆区','D区冷藏地堆区'],
 ['D区原料4号冷库','D区原料4号冷库'],
 ['D区冻库地堆区','D区冻库地堆区'],
 ['E区原料1号冷库','E区原料1号冷库'],
 ['E原料1号库地堆区','E原料1号库地堆区'],
 ['LK1','B区1号冷库'],
 ['BCQ','B区菜库'],
 ['LK5','B区4号冷藏库']
]);

function warehouseWmsValues(areaCodes){
 return {
  '关联WMS区域':areaCodes.length?areaCodes:null,
  '关联WMS区域名称':areaCodes.length?areaCodes.map(code=>wmsAreas.get(code)??code):null
 };
}

function warehouseAssociationValues(areaCodes,sapCode){
 const warehouse=sapWarehouses.get(sapCode);
 return {
  ...warehouseWmsValues(areaCodes),
  'SAP仓库编码':sapCode,
  'SAP仓库名称':warehouse?.name||''
 };
}

function warehouseMappingExamples(){
 const timestamp='2026-12-22 09:00:00';
 return [
  ['52060486','原料库速冻2号冷库','3000'],
  ['52060468','原料库速冻3号冷库','3000'],
  ['52071379','D区原料冷冻库平台','3000'],
  ['52060482','原料库速冻5号冷库','3000'],
  ['52078969','原料库冷藏库平台','3000'],
  ['52063813','D区原料速冻冷库1','3000'],
  ['52078993','原料库速冻1号冷库','3000'],
  ['52063811','D区原料速冻冷库2','3000'],
  ['52059206','E区原料3号冷库','3000',['E区原料3号冷库','E原料3号库地堆区']],
  ['52078982','D区原料速冻冷库4','3000'],
  ['52059188','E区原料2号冷库','3000',['E区原料2号冷库','E原料2号库地堆区']],
  ['52063809','D区冷藏地堆区','3000',['D区冷藏地堆区']],
  ['52078994','D区原料速冻冷库3','3000'],
  ['52063794','D区原料4号冷库','3000',['D区原料4号冷库','D区冻库地堆区']],
  ['52059205','E区原料1号冷库','3000',['E区原料1号冷库','E原料1号库地堆区']],
  ['52063802','B区1号冷库','39HF',['LK1']],
  ['52060516','物流冷冻库蔬菜库','39HF',['BCQ']],
  ['52059185','B区4号冷藏库','39HF',['LK5']],
  ['52060442','物流冷库2号库平台','39HF'],
  ['52060444','物流冷库3号库平台','39HF']
 ].map(([nodeCode,nodeName,sapCode,areaCodes=[]])=>({
  _key:'warehouse-mapping-example-'+nodeCode,
  '节点名称':nodeName,'节点编号':nodeCode,...warehouseAssociationValues(areaCodes,sapCode),
  '创建时间':timestamp,'更新时间':timestamp
 }));
}

function warehouseMappingRecords(){
 const rows=dataStore[warehouseMappingId]??=warehouseMappingExamples();
 for(const record of rows){
  const areaCode=record['关联WMS区域'];
  if(typeof areaCode==='string')Object.assign(record,warehouseWmsValues(areaCode?[areaCode]:[]));
 }
 return rows;
}

function warehouseMappingAreaMatches(record,filters){
 const code=filters['关联WMS区域']?.trim();
 const name=filters['关联WMS区域名称']?.trim();
 if(!code&&!name)return true;
 return (record['关联WMS区域']||[]).some((areaCode,index)=>
  (!code||areaCode===code)&&(!name||matchesDisplayText(record['关联WMS区域名称']?.[index],name)));
}

function openWarehouseMappingEditor(record){
 const areaCodes=record?.['关联WMS区域']||[];
 const areaNames=record?.['关联WMS区域名称']||[];
 const sapCode=record?.['SAP仓库编码']||'';
 const body=`<form id="warehouse-mapping-editor" class="form-grid">
  <div class="field"><label><span class="required">*</span>节点名称</label>
   <input name="节点名称" value="${esc(record?.['节点名称'])}" required></div>
  <div class="field"><label><span class="required">*</span>节点编号</label>
   <input name="节点编号" value="${esc(record?.['节点编号'])}" required></div>
  <div class="field">
   <span class="warehouse-area-label" id="warehouse-area-label">关联WMS区域名称</span>
   <details class="warehouse-area-picker">
    <summary aria-labelledby="warehouse-area-label warehouse-area-selection">
     <span id="warehouse-area-selection">${esc(areaNames.join('、')||'请选择（可多选）')}</span>
    </summary>
    <div class="warehouse-area-options">${[...wmsAreas].map(([code,name])=>
     `<label><input type="checkbox" name="wmsArea" value="${esc(code)}" ${areaCodes.includes(code)?'checked':''}>
      <span>${esc(name)}</span></label>`).join('')}</div>
   </details>
  </div>
  <div class="field"><label>关联WMS区域</label>
   <input id="warehouse-wms-code" value="${esc(areaCodes.join('、'))}" placeholder="选择区域名称后自动带出" readonly></div>
  <div class="field"><label>SAP仓库名称</label>
   <select name="sapWarehouse"><option value="">请选择</option>${[...sapWarehouses].map(([code,{name}])=>
    `<option value="${esc(code)}" ${code===sapCode?'selected':''}>${esc(name)}</option>`).join('')}</select></div>
  <div class="field"><label>SAP仓库编码</label>
   <input id="warehouse-sap-code" value="${esc(sapCode)}" placeholder="选择仓库名称后自动带出" readonly></div>
 </form>`;
 const footer='<button type="submit" form="warehouse-mapping-editor" class="primary">保存</button>'+btn('取消','close-overlay','plain');
 openOverlay((record?'修改':'新增')+'仓库库区映射',body,footer,'dialog','warehouse-mapping-edit',{recordKey:record?._key});
}

function updateWarehouseMappingFields(control){
 const form=control.form;
 const {sapWarehouse}=form.elements;
 const areaCodes=new FormData(form).getAll('wmsArea');
 $('#warehouse-wms-code',form).value=areaCodes.join('、');
 $('#warehouse-area-selection',form).textContent=areaCodes.map(code=>wmsAreas.get(code)).join('、')||'请选择（可多选）';
 $('#warehouse-sap-code',form).value=sapWarehouse.value;
}

function saveWarehouseMapping(form){
 const values=new FormData(form);
 const nodeName=values.get('节点名称').trim(),nodeCode=values.get('节点编号').trim();
 if(!nodeName||!nodeCode){toast('请填写节点名称和节点编号');return}
 const rows=records(page()),key=state.overlay.recordKey;
 const previous=rows.find(record=>record._key===key);
 if(key&&!previous){toast('该仓库库区映射已不存在');return}
 if(rows.some(record=>record!==previous&&record['节点名称']===nodeName&&record['节点编号']===nodeCode)){
  toast('该节点名称和节点编号已存在，请修改对应记录');
  return;
 }
 const areaCodes=[...new Set(values.getAll('wmsArea'))].filter(code=>wmsAreas.has(code));
 const selectedSap=values.get('sapWarehouse');
 const timestamp=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
 const next={
  _key:previous?._key??('warehouse-mapping-'+crypto.randomUUID()),
  '节点名称':nodeName,'节点编号':nodeCode,
  ...warehouseAssociationValues(
   areaCodes,sapWarehouses.has(selectedSap)?selectedSap:''
  ),
  '创建时间':previous?.['创建时间']??timestamp,'更新时间':timestamp
 };
 commitWarehouseMappings([next,...rows.filter(record=>record!==previous)],'仓库库区映射已保存');
}

function openWarehouseMappingTemperature(record){
 if(!record)return;
 openOverlay('查看温度','',btn('关闭','close-overlay','plain'),'drawer','warehouse-mapping-temperature',
  {recordKey:record._key});
}

function warehouseMappingTemperatureHTML(overlay){
 const record=records(page()).find(item=>item._key===overlay.recordKey);
 if(!record)return '<div class="empty">节点记录已不存在</div>';
 const context=['节点名称','节点编号','关联WMS区域名称','SAP仓库名称'].map(name=>({name}));
 const tab=page().tabs[0];
 return panel('节点信息',infoHTML(context,record))+
  panel(tab.name,subtableHTML({...tab,records:'warehouse-node-temperature-'+record._key}));
}

function confirmWarehouseMappingDelete(record){
 if(!record)return;
 const body=`<p>确认删除节点「${esc(record['节点名称'])}」（${esc(record['节点编号'])}）的仓库库区映射？</p>`;
 openOverlay('删除仓库库区映射',body,btn('取消','close-overlay','plain')+btn('删除','warehouse-mapping-delete','danger'),
  'dialog','warehouse-mapping-delete',{recordKey:record._key});
}

function commitWarehouseMappings(mappings,message){
 try{
  localStorage.setItem('lxj-prototype-v1',JSON.stringify({...dataStore,[warehouseMappingId]:mappings}));
 }catch{
  toast('当前浏览器无法保存仓库库区映射，请重试');
  return;
 }
 dataStore[warehouseMappingId]=mappings;
 closeOverlay();
 render();
 toast(message);
}
