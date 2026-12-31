'use strict';

function isSourceDeleteField(field) {
 return /删除标[识记志]|删除时间|标记删除|^(?:detail_)?del(?:ete)?_?flag$|^(?:is_?)?deleted$/i.test(field);
}

function sourceValue(value) {
 return value == null || value === '' ? '—' : value;
}

const returnTypes={1:'退款退货',2:'退款不退货',3:'家享卡退货',4:'职能退货'};
const returnStatuses={
 1:'待发送',2:'待仓库审批',3:'仓库同意，待仓库收货',4:'仓库拒绝',
 5:'仓库同意，已收货退款',6:'同意，已退款',7:'同意，已补偿',8:'同意，已退款+补偿',
 9:'品质异常驳回状态',10:'职能退货待发送',11:'职能退货待门店审批',
 12:'职能退货门店已同意，SAP处理中',13:'职能退货门店已驳回',
 14:'职能退货门店已同意，推送SAP失败',15:'职能退货SAP处理完成'
};
const includedReturnStatuses=new Set(['5','6','7','8','15']);

const storeLogStatuses={0:'未完成',1:'已完成',2:'逾期补交',3:'已休息'};

function storeWorkLogUsesDemo(record){
 return !record._sourceDetailRefs?.['门店工作日志']&&!Array.isArray(record._sourceTabs?.['门店工作日志']);
}

function storeWorkLogRows(record){
 if(!storeWorkLogUsesDemo(record))return sourceDetailRows(record,'门店工作日志');
 const code=record['门店编码'];
 return Array.from({length:13},(_,i)=>{
  const date='2026-12-'+String(29-i).padStart(2,'0');
  return {'日志状态':String(i%4),'创建时间':date+' 08:00:00',ID:'LOG-DEMO-'+code+'-'+(i+1),
   '值班人员工ID':'EMP-DEMO-'+code+'-'+(i%3+1),'排班日期':date,'班次ID':'SHIFT-'+(i%3+1),
   '门店编码':code,'门店类型':record['门店类型']??record['经营类型']??'—',
   '更新时间':date+' 18:00:00','操作人名称':sample('操作人名称',i,page())};
 });
}

function returnDetailRows(record,rows){
 const demoIndex=/^return-demo-(\d+)$/.exec(record._key)?.[1];
 return rows.map((line,i)=>{
  const demo=demoIndex!=null;
  const value=(keys)=>keys.map(key=>sourceValue(line[key])).find(v=>v!=='—')??(demo?sample(keys[0],Number(demoIndex)+i,page()):'—');
  return {...line,
   '原料编码':value(['原料编码','物料编码']),
   '原料名称':value(['原料名称','物料名称']),
   '原料批次':value(['原料批次','原料批次号','物料批次','批次号','批次'])};
 });
}


function returnStatusCode(value) {
 const text=String(value??'').trim();
 if(Object.hasOwn(returnStatuses,text))return text;
 const normalize=label=>label.replace(/[,，.。\s]/g,'');
 return Object.keys(returnStatuses).find(code=>normalize(returnStatuses[code])===normalize(text));
}

function storeDemoGuid(group,index) {
 return `00000000-0000-4000-${group}-${String(index+1).padStart(12,'0')}`;
}

function appendReturnDemoRows(rows,sourceRevision) {
 if(rows.some(row=>returnStatusCode(row['处理状态'])))return;
 rows.push(...['5','6','7','8','15','3'].map((status,i)=>{
  const order='DEMO-TH-'+String(i+1).padStart(4,'0');
  const date='2026-11-'+(29-i);
  const record={_key:'return-demo-'+i,_sourceSample:true,_sourceRevision:sourceRevision,
   guid:storeDemoGuid('8001',i),'更新时间':date+' 18:00:00','确认时间':date+' 17:30:00',
   '删除标识':'N','采购凭证号':'DEMO-PO-'+(1001+i),'退货单号':order,'退货日期':date,
   'SAP退货交货单号':status==='3'?'—':'DEMO-SAP-TH-'+(1001+i),
   '退货类型':status==='15'?4:(i%3)+1,'处理状态':status,'门店编码':String(5141+i),'创建时间':date+' 10:00:00'};
  record._sourceTabs={'退货明细':[{
   '退货单号':order,'门店编码':record['门店编码'],'门店名称':storeNames[i],
   '退货原因编码':'DEMO-TH-R01','退货原因':'演示退货','退货单位编码':'KG','实退量':'2.5000',
   '发货仓编码':'DEMO-WH-01','发货仓名称':'演示仓储','门店备注':'演示数据','更新时间':record['更新时间']
  }]};
  return record;
 }));
}

function lossDemoFields(i,dish=i%2===1) {
 const item=i%6,reason=i%3;
 return {
  guid:storeDemoGuid('8002',i),
  '损耗品项编码':String((dish?600000:100000)+item),
  '损耗品项名称':(dish?dishNames:materialNames)[item],
  '营业时段':['早餐','午餐','晚餐'][reason],
  '损耗原因编码':['LOSS-01','LOSS-02','LOSS-03'][reason],
  '损耗原因':['临期报废','备餐剩余','包装破损'][reason],
  '规格1编码':dish?'PORTION':'KG',
  '规格1损耗量':dish?String(1+i%5):((1+i%5)/2).toFixed(4)
 };
}

function normalizeLossRecord(row) {
 const aliases={guid:'记录标识','损耗日期':'损耗发生日期','损耗品项编码':'损耗物料编码',
  '损耗品项名称':'损耗物料名称','规格1损耗量':'损耗数量','更新时间':'最后更新时间','创建时间':'创建日期'};
 for(const [field,legacy] of Object.entries(aliases)){
  if(sourceValue(row[field])==='—'&&sourceValue(row[legacy])!=='—')row[field]=row[legacy];
 }
 const index=!row._sourceSample&&/^loss-(\d+)$/.exec(row._key);
 if(!index)return;
 const demo=lossDemoFields(Number(index[1]),/菜品损耗|成品损耗/.test(row['损耗类型']));
 for(const [field,value] of Object.entries(demo)){
  if(sourceValue(row[field])==='—')row[field]=value;
 }
}

function normalizeWarehouseOutboundRecord(row) {
 const aliases={'批次号':'批次','货主编码':'货主','仓库名称':'仓库'};
 for(const [field,alias] of Object.entries(aliases)){
  if(sourceValue(row[field])==='—'&&sourceValue(row[alias])!=='—')row[field]=row[alias];
 }
}

function transferListRows(orders) {
 return orders.flatMap(({_sourceTabs, _sourceDetailRefs, ...order})=>{
  const lines=_sourceTabs?.['调拨物料'];
  return (lines?.length?lines:[order]).map((line,index)=>({
   ...order,
   ...line,
   _key:`${order._key}-${index}`,
   'guid':line.guid??line['记录标识'],
   '更新时间':line['更新时间']??line['明细更新时间']
  }));
 }).sort((first,second)=>String(second['更新时间']??'').localeCompare(String(first['更新时间']??'')));
}

function businessNamePairs() {
 return [
  ['store','门店名称',['门店编码','收货门店编码','退货门店编码','所属门店编码']],
  ['store','拨出门店名称',['拨出门店编码']],
  ['store','拨入门店名称',['拨入门店编码']],
  ['store','所属门店名称',['所属门店编码']],
  ['store','收货门店名称',['收货门店编码']],
  ['store','退货门店名称',['退货门店编码']],
  ['product','物料名称',['物料编码','子项编码']],
  ['product','损耗物料名称',['损耗物料编码']],
  ['product','原料名称',['原料编码']],
  ['product','货品名称',['货品编码']],
  ['product','商品名称',['商品编码','商品编号']],
  ['product','成品名称',['成品编码']],
  ['product','产品名称',['产品编码']],
  ['product','菜品名称',['菜品编码']],
  ['supplier','供应商名称',['供应商编码','SAP供应商编码','SRM供应商编码']]
 ];
}

function nameFromBusinessCode(kind, code, demo) {
 let key=String(code??'').trim();
 if(!key||key==='—')return '';
 if(kind==='store')key=key.replace(/^1_/,'');
 const name=window.LXJ_SOURCE.names[kind][key];
 if(name)return name;
 if(demo){
  if(kind==='store'&&/^514[1-6]$/.test(key))return storeNames[Number(key)-5141];
  if(kind==='product'&&/^10000[0-5]$/.test(key))return materialNames[Number(key.at(-1))];
  if(kind==='product'&&/^60000[0-5]$/.test(key))return dishNames[Number(key.at(-1))];
  if(kind==='supplier'&&/^(?:V1000[0-5]|SUP00[1-3])$/.test(key)){
   const index=key.startsWith('SUP')?Number(key.at(-1))-1:Number(key.at(-1));
   return sample('供应商名称',index,page());
  }
 }
 return '名称未提供';
}

// The demo taxonomy is shared by material filtering and supplier supply records.
const materialSafetyDemoCategories=[
 [/鸡蛋/,'动物性原料-蛋类-禽蛋类-鲜蛋-鸡蛋'],
 [/活禽|活鸡/,'动物性原料-畜禽类-家禽类-鸡类-活鸡'],
 [/鸡/,'动物性原料-畜禽类-家禽类-鸡类-鸡肉'],
 [/黑千层|牛百叶/,'动物性原料-畜禽类-畜类-牛副产品-牛百叶'],
 [/香菇/,'植物性原料-蔬菜类-食用菌-菇类-香菇'],
 [/稻米|大米/,'植物性原料-粮油类-谷物类-稻米类-大米'],
 [/黄豆|大豆/,'植物性原料-粮油类-豆类-大豆类-黄豆']
];

function sourceMaterialSafetyPath(record){
 const value=record['食安分类'];
 const parts=Array.isArray(value)?value:String(value??'').split('-');
 return parts.map(label=>String(label).trim()).filter(label=>label&&label!=='—').slice(0,5);
}

function materialSafetyPath(record){
 const source=sourceMaterialSafetyPath(record);
 if(source.length)return source;
 const name=record['原料名称']||record['物料名称']||'';
 return materialSafetyDemoCategories.find(([pattern])=>pattern.test(name))?.[1].split('-')||[];
}

function supplierMaterialSafetyPath(record){
 const source=sourceMaterialSafetyPath(record);
 if(source.length)return source;
 const code=record['原料编码']||record['物料编码'];
 const master=code&&records(PAGES.find(p=>p.id==='material')).find(r=>r['原料编码']===code);
 return materialSafetyPath(master||record);
}

function businessFieldValue(p, fields, record, label) {
 const existing=sourceValue(record[label]);
 if(p.id==='supplier'&&label==='食安分类')return supplierMaterialSafetyPath(record).join('-')||'—';
 if(p.id==='store'&&label==='日志状态'){
  const code=existing==='—'?'0':String(existing);
  return Object.hasOwn(storeLogStatuses,code)?`${code} · ${storeLogStatuses[code]}`:existing;
 }
 if(p.id==='return'){
  if(label==='guid'&&existing==='—')return sourceValue(record['记录标识']);
  if(label==='发货仓'&&existing==='—')return sourceValue(record['发货仓编码']);
  if(label==='退货类型'&&Object.hasOwn(returnTypes,existing))return `${existing} · ${returnTypes[existing]}`;
  if(label==='处理状态'){
   const code=returnStatusCode(existing);
   return code?`${code} · ${returnStatuses[code]}`:existing;
  }
  if(label==='删除标识'){
   const key=String(existing).trim().toUpperCase();
   return key==='N'?'N · 未删除':key==='Y'?'Y · 删除':existing;
  }
 }
 if(['material','dish'].includes(p.id))return existing;
 const pair=businessNamePairs().find(([,name,codes])=>name===label&&codes.some(code=>fields.some(f=>f.name===code)));
 if(!pair)return existing;
 const [kind,name,codes]=pair;
 const codeField=codes.find(code=>record[code]&&record[code]!=='—');
 if(!codeField)return existing;
 if(record._sourceSample||window.LXJ_SOURCE.pages[p.id]){
  return existing!=='—'?existing:nameFromBusinessCode(kind,record[codeField],false)||existing;
 }
 if(existing!=='—')return existing;
 return nameFromBusinessCode(kind,record[codeField],true)||existing;
}

function enrichReportNames(table, values) {
 const pairs=[
  ['store','store_name',['store_code']],['store','storeName',['storeCode','storeCodeId']],
  ['product','item_name',['merchandise_code','item_code']],['product','itemName',['itemCode']],
  ['product','productName',['productCode']],['supplier','supplier_name',['supplier','supplier_code']],
  ['supplier','supplierName',['supplierCode','supplierNum','supplier']],['supplier','shipFromName',['shipFromCode']],
  ['supplier','vendorName',['vendorCode']]
 ];
 for(const [kind,name,keys] of pairs){
  if(!table.fields.some(f=>f.visible&&f.key===name))continue;
  const key=keys.find(k=>values[k]&&values[k]!=='—');
  if(!key)continue;
  const resolved=nameFromBusinessCode(kind,values[key],true);
  if(resolved!=='名称未提供'||!values[name]||values[name]==='—')values[name]=resolved;
 }
}

function appendSourceTraceReports(reports) {
 for(const [i,chain] of window.LXJ_SOURCE.chains.entries()){
  const {receipt,line}=chain;
  const key='source-trace-'+(i+1);
  if(reports.some(report=>report._key===key))continue;
  reports.push({_key:key,_sourceTrace:i+1,'溯源报告编码':'MR-SAMPLE-'+(i+1),
   '原料编码':line['物料编码'],'原料名称':line['物料名称'],'原料批次号':line['批次号'],
   '原料收货数量':line['实收量'],'原料生产日期':line['生产日期'],'生产日期':line['生产日期'],
   '原料供应商':line['供应商名称'],'供应商名称':line['供应商名称'],'供应商编码':line['供应商编码'],
   '收货单号':receipt['收货单号'],'门店编码':receipt['门店编码'],'门店名称':receipt['门店名称']});
 }
}

const traceSampleFields={
 tb_storeRecvRecord:{
  confirmFlag:'收货单确认状态',confirmUser:'确认人工号',createId:'创建人ID',guid:'记录标识',
  deliveryType:'WMS配送方式',tmsEvalutionStatus:'TMS单据评价状态',updateId:'更新人ID'
 },
 stb_storeRsecvRecord:{
  createId:'创建人ID',guid:'记录标识',purchaseOrdeNo:'物料采购订单号',unitName:'收货单位名称',updateId:'更新人ID'
 },
 tb_kitchenProduction:{
  team:'班组名称',productCode:'成品编码',productName:'成品名称',productBatchCode:'批号',unitName:'单位'
 }
};
function reportSourceTrace(materialIndex){
 const p=page();
 if(!['material-reverse','reverse'].includes(p.id))return null;
 const r=p.id==='reverse'?reportMaterials(p,row())[materialIndex]?.sourceReport:row();
 if(!r?._sourceTrace)return null;
 return {r,chain:window.LXJ_SOURCE.chains[r._sourceTrace-1]};
}
function sourceTraceRecords(table, materialIndex, parentPath) {
 const trace=reportSourceTrace(materialIndex);
 if(!trace)return null;
 const {r,chain}=trace;
 let matches=[];
 if(table.id==='tb_storeRecvRecord')matches=[chain.receipt];
 if(table.id==='stb_storeRsecvRecord'&&chain.receipt['收货单号']===chain.line['收货单号'])matches=[chain.line];
 if(table.id==='tb_kitchenProduction')matches=[chain.production];
 return matches.map((match,i)=>{
  const values={};
  for(const field of reportVisibleFields(table)){
   const alias=traceSampleFields[table.id]?.[field.key];
   const value=sourceValue(match[field.name]);
   values[field.key]=value==='—'&&alias?sourceValue(match[alias]):value;
  }
  if(table.id==='tb_kitchenProduction')values.productionStartDate=sourceValue(match['生产开始时间']?.slice(0,10));
  return {
   values,_index:i,_path:[...parentPath,i],_recordKey:r._key+'-'+table.id+'-'+i,
   ...(table.id==='stb_storeRsecvRecord'?{_parentKey:r._key+'-tb_storeRecvRecord-0'}:{})
  };
 });
}

function kitchenSourceInput(line,order){
 return {
  productionOrderNo:order.productionOrderNo,
  processCode:sourceValue(line['工序编码']),processNo:sourceValue(line['工序号']),
  itemCode:sourceValue(line['物料编码']),itemName:sourceValue(line['物料名称']),
  factoryCode:sourceValue(line['央厨编码']??order.factoryCode),
  actualQuantity:sourceValue(line['实际投料数量']??line['实际投料量']??line['投料量']),
  reportedQuantity:sourceValue(line['报工量汇总']),rawMaterialBatchCode:sourceValue(line['原料批次']??line['批号']),
  reportDetails:sourceValue(line['报工明细']),unitName:sourceValue(line['单位名称']??line['单位']),
  unitCode:sourceValue(line['单位编码']),supplierName:sourceValue(line['供应商']??line['供应商名称']),
  producerName:sourceValue(line['生产商']??line['生产商名称'])
 };
}

function kitchenSourceProcesses(chain,order){
 const processes=new Map();
 const inputs=chain.inputs.map(line=>{
  const input=kitchenSourceInput(line,order);
  const key=[line['工序ID']??'',input.processCode,input.processNo].join('|');
  if(line['工序ID']||input.processCode!=='—'||input.processNo!=='—'){
   if(!processes.has(key))processes.set(key,{
    productionOrderNo:order.productionOrderNo,processName:sourceValue(line['工序名称']),
    processCode:input.processCode,processId:sourceValue(line['工序ID']),
    processStartTime:sourceValue(line['工序开始时间']),processEndTime:sourceValue(line['工序结束时间']),
    productCode:sourceValue(line['产出物料编码']),productName:sourceValue(line['产出物料名称']),
    outputQuantity:sourceValue(line['产出物料数量']),unitName:sourceValue(line['产出单位名称']),
    unitCode:sourceValue(line['产出单位编码']),created:sourceValue(line['创建日期']??line['创建时间']),
    team:sourceValue(line['班组']??chain.production['班组名称']),
    workShopName:sourceValue(line['车间']??chain.production['车间名称']),
    processReport:sourceValue(line['工序报告']),attachmentUrl:sourceValue(line['附件地址']),inputs:[]
   });
   processes.get(key).inputs.push(input);
  }
  return input;
 });
 return {processes:[...processes.values()],inputs};
}

function kitchenInputTotals(inputs){
 const groups=new Map();
 for(const line of inputs){
  const {productionOrderNo,itemCode,itemName,rawMaterialBatchCode,unitName,unitCode,supplierName,producerName}=line;
  const key=JSON.stringify([productionOrderNo,itemCode,rawMaterialBatchCode,unitCode,unitName,supplierName,producerName]);
  if(!groups.has(key))groups.set(key,{
   values:{productionOrderNo,itemCode,itemName,rawMaterialBatchCode,unitName,unitCode,supplierName,producerName},
   quantity:0,complete:true
  });
  const group=groups.get(key),actual=line.actualQuantity;
  const numeric=actual==null||String(actual).trim()===''?NaN:Number(actual);
  if(Number.isFinite(numeric))group.quantity+=numeric;
  else group.complete=false;
 }
 return [...groups.values()].map(({values,quantity,complete})=>({
  ...values,totalInputQuantity:complete?quantity.toFixed(4):'—'
 }));
}

function sourceDetailRows(record,tabName){
 const reference=record._sourceDetailRefs?.[tabName];
 return window.LXJ_SOURCE.details?.[reference]||record._sourceTabs?.[tabName]||[];
}

function productionOrderProcessData(record){
 return kitchenSourceProcesses(
  {production:record,inputs:sourceDetailRows(record,'投料明细')},
  {productionOrderNo:record['生产订单号'],factoryCode:record['央厨编码']}
 );
}

function productionOrderFieldRows(fields,rows){
 return rows.map(row=>Object.fromEntries(fields.map(field=>[field.name,sourceValue(row[field.key])])));
}

function productionOrderTabRows(tab,record){
 if(tab.reportTable==='ftb_productionInspection'){
  return sourceDetailRows(record,tab.name).map(line=>({...line,
   '生产订单号':sourceValue(line['生产订单号']??line['来源生产订单号'])
  }));
 }
 const {processes,inputs}=productionOrderProcessData(record);
 if(tab.reportTable==='stb_materialInputSummary'){
  return productionOrderFieldRows(tab.fields,kitchenInputTotals(inputs));
 }
 return productionOrderFieldRows(tab.fields,processes).map((line,index)=>({...line,
  _productionProcessIndex:index,'投料明细':processes[index].inputs.length
 }));
}
