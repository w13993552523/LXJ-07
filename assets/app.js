'use strict';
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>Array.from(root.querySelectorAll(s));
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={box:'M3 7l9-4 9 4v10l-9 4-9-4V7z M3 7l9 4 9-4 M12 11v10',report:'M6 3h9l4 4v14H6V3z M14 3v5h5 M9 12h7 M9 16h7',template:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',shield:'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3z M8 12l3 3 5-6',alert:'M12 3l10 18H2L12 3z M12 9v5 M12 17h.01',leaf:'M20 4C8 2 2 9 5 16s15 4 15-12z M4 21L16 9',farm:'M3 21V9l9-6 9 6v12 M8 21v-8h8v8 M12 3v5',truck:'M2 5h12v12H2V5z M14 9h4l4 4v4h-8 M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M18 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4',store:'M3 10h18l-2-7H5l-2 7z M4 10v11h16V10 M9 21v-7h6v7',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2a8 8 0 0 1 16 0v2',search:'M10 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14 M15 15l6 6',refresh:'M20 7a9 9 0 1 0 1 8 M20 3v5h-5',export:'M12 3v12 M8 11l4 4 4-4 M4 15v6h16v-6',plus:'M12 4v16 M4 12h16',gear:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',back:'M19 12H5 M10 7l-5 5 5 5',empty:'M4 5h16v16H4V5z M8 3v4 M16 3v4 M8 12h8 M8 16h5',file:'M6 3h9l4 4v14H6V3z M14 3v5h5 M9 13h7 M9 17h5'};
function icon(n){return `<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${paths[n]||paths.box}"/></svg></span>`}
function btn(t,a,cls='',extra=''){return `<button class="${cls}" data-act="${a}" ${extra}>${esc(t)}</button>`}
function ibtn(t,a,ic,cls='',extra=''){return `<button class="btn-icon ${cls}" data-act="${a}" ${extra}>${icon(ic)}${esc(t)}</button>`}
const groups=[...new Set(PAGES.filter(p=>!p.hiddenFromMenu).map(p=>p.group))];
const productionOrderReportTables=REPORT_DETAIL_MODEL.links.find(link=>link.name==='央厨加工').tables;
for(const tab of PAGES.find(p=>p.id==='production').tabs){
 tab.fields=reportVisibleFields(productionOrderReportTables.find(table=>table.id===tab.reportTable));
}
const canCreateListRecord=p=>['template','link','alert','consumer','consumer-link','editable','knowledge'].includes(p.kind);
const canCreateTemplateVersion=p=>p.kind==='template'&&!hasTemplateCoverage(p);
const groupIcons=['report','shield','template','alert','leaf','farm','box','box','gear','truck','store','user','gear'];
const state={routeContext:readTemplateRouteContext(),page:'forward',index:0,tab:0,stage:0,expanded:false,filters:{},pageNo:1,size:10,openGroups:new Set(['溯源报告查询中心']),selected:new Set(),overlay:null,detailTables:new Map(),reportTables:new Map(),navQuery:'',menuChannel:'TS01',relationStep:1,editor:null,components:[],componentIndex:0,conditions:[],stageDraft:[]};
let dataStore={};try{dataStore=JSON.parse((localStorage.getItem('lxj-prototype-v1')||'{}').replace(/蛋品出库/g,'牧场出库'))}catch{}
function persist(){try{localStorage.setItem('lxj-prototype-v1',JSON.stringify(dataStore))}catch{toast('当前浏览器无法保存演示数据')}}
const kitchenNames=['合肥中央厨房','南京中央厨房','上海中央厨房'];
const materialNames=['鸡腿肉','鲜鸡蛋','香菇','稻米','鸡胸肉','黄豆'];
const dishNames=['香菇炖鸡','农家蒸蛋','肥西老母鸡汤','毛豆烧鸡','鸡汁娃娃菜','香菇鸡腿饭'];
const storeNames=['合肥政务万达店','南京新仁里店','上海虹桥天地店','杭州西湖银泰店','合肥银泰中心店','南京建邺万达店'];
const incidentReportFields=['关联菜品溯源报告','关联原料正向溯源报告','关联原料逆向溯源报告'];
// Menu names follow the brand's public menu. The linked batches are prototype examples.
const dishReportMenuExamples=new Map([
 ['600000',{name:'葱油鸡',materials:[['100000','鸡腿肉'],['1200000094','香葱，0.5KG/包（毛菜），8包/筐']]}],
 ['600002',{name:'金牌老母鸡汤',materials:[['1200000076','肥西老母鸡（整只），10KG/筐']]}],
 ['600004',{name:'香辣鸡杂',materials:[['DEMO-RM-GIBLETS','鸡杂'],['DEMO-RM-CHILI','辣椒']]}],
 ['600005',{name:'西红柿炒鸡蛋',materials:[['DEMO-RM-TOMATO','西红柿'],['100001','鲜鸡蛋']]}]
]);
const maodouDishReportKey='reverse-3';
const maodouGingerName='生姜，半成品，300g/包（毛菜），21包/筐';
const maodouReportMaterials=[
 ['1200003082','毛豆烧鸡（鸡块），1.7KG/包，6包/筐'],
 ['1100002421','剁椒大师，6罐/件'],
 ['1200000096','冷冻毛豆米，4.8KG*2包/件'],
 ['1100002459','毛豆烧鸡调味料，150g*100包/箱'],
 ['1200001702','熟猪油，1KG/包，10包/筐'],
 ['1100000103','菜籽油，10L*2桶/箱'],
 ['1200003085','皮冻，120G/包，60包/筐'],
 ['1200000094','香葱，0.5KG/包（毛菜），8包/筐'],
 ['1200000543',maodouGingerName],
 ['1200000131','蒜子，1KG/包（毛菜），10包/筐']
].map(([code,name],i)=>({code,name,reverseKey:'material-reverse-maodou-'+(100+i)}));
const featuredMaodouMaterials=[maodouReportMaterials[0],maodouReportMaterials[2]];
const maodouMaterialsWithoutKitchen=new Set(['1100002421','1200000096','1100002459','1100000103']);
function options(name,page){
 if(page.id==='knowledge')return knowledgeOptions(name);
 if(page.id==='event'&&name==='报单状态')return Object.values(foodSafetyEnums[name]);
 const source=window.LXJ_SOURCE.pages[page.id];
 if(source&&/状态|经营类型|送货类型|配送方式/.test(name))return [...new Set(source.map(r=>r[name]).filter(Boolean))];
 if(name==='关联关系配置状态')return ['已配置','未配置','配置中'];
 if(name==='报告状态')return ['开放中','已关闭'];
 if(name==='是否加急')return ['不加急','应用内加急','短信加急','电话加急'];if(name==='消费者评论')return ['关闭','开启'];if(name==='环节适用类型'||name==='环节类型')return ['菜品','原料','供应商'];if(name==='配置状态')return ['启用','禁用'];if(name==='告警角色')return ['食安管理员','门店负责人','仓储食安人员'];if(name==='告警用户')return ['王敏','李晓','陈宁'];if(name.includes('是否'))return ['是','否'];
 if(name.includes('状态')){
  if(name.includes('营业'))return ['正常','重装','冻结(暂停营业)','关店','新店待开'];
  if(name.includes('配置')&&page.id==='overview')return ['已配置','未配置','部分配置'];
  if(page.id==='consumer')return ['待配置','草稿','生效中','禁用'];
  if(name.includes('质检')||name.includes('审核'))return ['审核通过','待审核','不合格'];
  if(name.includes('运行'))return ['正常','构建中','异常','未初始化'];
  if(name.includes('确认'))return ['已确认','待确认'];
  if(page.id==='storage')return ['已配置','未配置'];
  return ['启用','禁用',...(['template','link'].includes(page.kind)?['草稿']:[])];
 }
 if(name.includes('经营类型'))return ['直营店','特许加盟店','特许直营店'];
 if(name.includes('选餐方式'))return ['点餐式','选餐式','自选+称重','自选+体验','自选式'];
 if(name.includes('库存地点类型'))return ['冷藏库','冷冻库','常温库'];
 if(name.includes('告警类型'))return ['告警条件累加','多告警值对比','全局告警条件'];
 if(name.includes('告警方式'))return ['系统记录','IM通知'];
 if(name.includes('告警频率'))return ['不限制','1小时一次','12小时一次','24小时一次'];
 if(name.includes('是否加急'))return ['不加急','应用内加急','短信加急','电话加急'];
 if(name.includes('用户组类型'))return ['按角色','按用户'];
 if(name.includes('适配模板范围'))return ['按菜品模板','按原料模板','按供应商模板'];
 if(name==='菜品/供应商选择')return ['菜品','供应商'];
 if(name==='状态'&&page.id==='role')return ['启用','禁用'];if(name==='账号来源/状态')return ['外部同步 / 启用','外部同步 / 禁用','本地创建 / 启用','本地创建 / 禁用'];if(name==='告警级别')return ['一般告警','重要告警','紧急告警'];
 if(name==='告警用户组')return ['门店负责人组','仓储食安组','供应商质量组'];

 if(name==='告警环节')return ['到货验收','大仓存储','大仓出库','门店配送','门店收货','门店存储'];
 if(name==='告警信息'||name==='告警对象')return ['温度记录','收货记录','质检单'];
 if(name==='告警字段')return ['记录温度','采集时间','生产日期','整体数据集'];
 if(name==='告警条件')return ['大于','小于','等于','不等于','大于等于（≥）','小于等于（≤）','为空','不为空','包含','不包含'];
 if(name.includes('入库单类型'))return ['采购入库','调拨入库','退货入库'];
 if(name==='退货类型')return Object.values(returnTypes);
 if(name==='退货单类型')return ['正常退货单','OA 品质异常退货单'];
 if(name.includes('损耗类型'))return ['原料损耗','菜品损耗'];
 if(name==='配送类型'||name.includes('配送方式'))return ['ZC＝整车','ZT＝自提','KD＝快递'];
 if(name==='送货类型')return ['1＝直送','2＝代送'];
 if(name==='菜品类型')return ['单品','固定套餐','随心配套餐'];
 if(name.includes('分类')||name.includes('原料类型'))return ['禽肉类','蛋品类','蔬菜类','粮油类'];
 if(name==='角色'&&page.id==='user')return [...new Set([...permissionRoles().map(r=>r['角色名称']),'未分配'])];
 if(name==='用户组类型')return ['按角色','按用户'];
 if(name==='是否加急')return ['不加急','应用内加急','短信加急','电话加急'];
 return [];
}
function sample(name,i,p){
 const j=i%6,n=i+1,code=String(n).padStart(4,'0');
 if(['complaint','event'].includes(p.id)&&incidentReportFields.includes(name))return undefined;
 if(p.id==='loss'){
  const fields=lossDemoFields(i);
  if(Object.hasOwn(fields,name))return fields[name];
 }
 if(p.id==='material'&&name==='食安分类')return '';
 if(p.id==='reverse'&&name==='溯源报告编码')return 'DR20260928'+code;
 if(name==='关联菜品报告编码')return 'DR20260928'+code;
 if(name==='半成品编码')return '30000'+j;
 if(name==='半成品名称')return ['调理鸡腿肉','蛋液','香菇配料','米饭','调理鸡胸肉','豆浆基料'][j];
 const extra=detailDemoValues(i);if(name in extra)return extra[name];
 if(p.id==='complaint'){
  if(name==='涉及金额')return [38,0,68.5,128,25,56][j].toFixed(2);
  if(name==='处理反馈')return ['已联系门店核查，待补充调查结果','已回访顾客，门店持续跟进','已登记涉及批次，待食安人员核查'][i%3];
  if(name==='食安事件责任方')return '';
 }
 if(p.id==='event'&&name==='预计时间描述')return '预计当日完成现场核查';
 if(name==='序号'||name==='排序'||name==='站点顺序')return String(n);
 if(name.includes('版本'))return ['V1.0','V1.1','V2.0'][i%3];
 if(p.id==='driver'&&name==='状态')return i%4===3?'禁用':'启用';
 if(name==='状态')return ['template','link'].includes(p.kind)?['启用','启用','禁用','草稿'][i%4]:p.id==='consumer'?['生效中','草稿','待配置'][i%3]:p.id==='storage'?['已配置','未配置'][i%2]:'启用';
 if(name==='原料收货数量')return (Number(REPORT_MODEL.links.find(l=>l.name==='门店收货').tables.find(t=>t.id==='stb_storeReceiptDetail').fields.find(f=>f.key==='received_quantity').example)*(p.id==='forward'?12:1)).toFixed(4);
 if(name==='报告状态')return '开放中';
 if(name==='告警级别名称')return ['一级','二级','三级'][i%3];
 if(name==='告警用户组名称')return ['门店负责人组','仓储食安组','供应商质量组'][i%3];
 if(p.id==='user'&&name==='角色'){
  const labels=[...rolePermissionExamples.map(role=>role.name),'未分配'];
  return labels[i%labels.length];
 }
 const opts=options(name,p);if(opts.length)return opts[i%opts.length];
 if(name==='模板名称')return materialNames[j]+'溯源模板';if(name==='用户组类型')return '按角色';if(name==='告警角色')return '食安管理员';if(name==='消费者评论')return '关闭';if(name==='告警动作')return '系统记录；IM通知';if(name==='告警时间')return '00:00-24:00';if(name.includes('批次'))return 'B202609'+String(28-i%7).padStart(2,'0')+code;
 if(name.includes('数量')||name.includes('总数')||name.includes('存栏')||name.includes('产量'))return (120+i*15).toFixed(name.includes('4 位')||name.includes('4位')?4:0);
 if(name.includes('温度')||name==='报出值')return String((-18.4+i%5*.3).toFixed(1))+' ℃';
 if(name.includes('天数')||name==='最佳赏味期')return '7';
 if(name.includes('日期')||name.includes('时间')||name.includes('有效期')||name.includes('赏味'))return '2026-09-'+String(28-i%7).padStart(2,'0')+(name.includes('日期')?'':' 09:'+String(10+i%40).padStart(2,'0')+':00');
 if(name.includes('溯源报告')&&!name.includes('数量')&&!name.includes('模板'))return (name.includes('消费者')?'CR':name.includes('菜品')?'DR':'MR')+'20260928'+code;
 if(name.includes('溯源记录编码'))return 'TR20260928'+code;
 if(name.includes('消费者模板编码'))return 'CT20260928'+code;
 if(name.includes('模板编码'))return 'ST20260928'+code;
 if(name.includes('环节编码'))return 'TL20260928'+code;
 if(name.includes('告警配置编码')||name==='配置编码')return 'AC20260928'+code;
 if(name.includes('告警记录编码')||name==='告警编码')return 'AR20260928'+code;
 if(name.includes('单号')||name.includes('任务号')||name.includes('单编码'))return (name.includes('配送')?'8':name.includes('收货')?'GR':name.includes('生产')?'MO':'DOC')+'20260928'+code;
 if(name.includes('物料编码')||name.includes('原料编码')||name.includes('货品编码')||name==='对象编码')return '10000'+j;
 if(name.includes('菜品编码')||name.includes('成品编码')||name.includes('产品编码')||name==='POS编码')return '60000'+j;
 if(name.includes('原料名称')||name.includes('物料名称')||name.includes('货品名称'))return materialNames[j];
 if(name.includes('菜品名称')||name.includes('成品名称')||name.includes('产品名称')||name==='订单菜品'||name.includes('涉及菜品'))return dishNames[j];
 if(name.includes('关联原料')||name==='关联物料')return materialNames[j]+' - 10000'+j+'，鲜鸡蛋 - 100001';
 if(name.includes('关联菜品'))return dishNames[j]+' - 60000'+j;
 if(name.includes('门店编码')||name==='所属门店编码')return '51'+String(41+j);
 if(name.includes('门店名称')||name==='门店'||name==='收货门店'||name==='退货门店'||name==='安装门店'||name==='所属门店'||name==='适用门店')return storeNames[j];
 if(name.includes('地址')||name.includes('街道')||name.includes('地点')&&name.includes('发生'))return ['安徽省合肥市政务区','江苏省南京市秦淮区','上海市闵行区'][i%3]+'示范路 18 号';
 if(name.includes('公司')||name==='供应商'||name.includes('供应商名称')||name==='生厂商'||name.includes('生产商名称'))return ['老乡鸡农牧有限公司','安徽鲜食供应有限公司','合肥农产品供应有限公司'][i%3];
 if(name.includes('供应商编码')||name==='供应商ID')return 'V1000'+j;
 if(name.includes('工厂名称')||name.includes('仓库名称')||name==='仓库'||name==='出库仓库'||name==='发货仓')return ['合肥大仓','南京大仓','上海大仓'][i%3];
 if(name==='工厂'||name==='区域中心')return ['合肥食品工厂','南京食品工厂','上海食品工厂'][i%3];
 if(name.includes('库存地点编码')||name.includes('库区编码'))return '51'+String(41+j)+'0001';
 if(name.includes('库存地点名称')||name==='安装库存地点')return ['冷冻库 A01','冷藏库 B02','常温库 C03'][i%3];
 if(name.includes('设备编码')||name.includes('设备号')||name==='测温设备编号')return 'IOT-0'+code;
 if(name.includes('车牌'))return ['皖 A·L'+code,'苏 A·J'+code][i%2];
 if(name.includes('UID'))return 'u_9f2b****'+code;
 if(name.includes('联系方式'))return '138****'+code;
 if(name.includes('编号')||name.includes('编码')||name.includes('ID')||name.includes('工号'))return 'LXJ'+code;
 if(name.includes('创建人')||name.includes('更新人')||name.includes('审核用户')||name.includes('操作人')||name.includes('配置人')||name.includes('负责人')||name==='人员姓名'||name.includes('司机姓名')||name.includes('饲养员')||name==='上传人'||name==='姓名')return ['王敏','李晓','陈宁'][i%3];
 if(name.includes('文件名')||name==='文档名称'||name.includes('报告')&&name==='工序报告')return ['检验报告.pdf','随货票证.pdf','食品安全规范.pdf'][i%3];
 if(name.includes('格式'))return 'PDF';if(name.includes('大小'))return '1.2 MB';
 if(name.includes('单位')||name==='退货计量')return 'kg';if(name==='规格')return ['2kg / 袋','30枚 / 箱','5kg / 箱'][i%3];
 if(name==='保质日期'||name==='失效日期')return '2026-10-05';
 if(name==='评分'||name==='评价打分')return String(4+i%2);
 if(name.includes('得分')||name.includes('分值'))return '100';
 if(name.includes('检验结论')||name.includes('检查结果')||name.includes('检测结果')||name==='结论'||name==='评估结果')return '合格';
 if(name==='告警配置名称'||name==='配置名称'||name==='告警名称')return ['仓储温度超标预警','收货关键字段缺失','效期不足预警'][i%3];
 if(name==='环节名称')return ['到货验收','大仓存储','门店配送','门店收货'][i%4];
 if(name.includes('告警说明'))return '冷冻库存温度超过配置阈值';
 if(name.includes('温层'))return '冷冻';if(name==='表单类型'||name==='评估表目')return '健康评估-集团（直营）';
 if(name.includes('单元'))return '食品安全';if(name==='检视结果')return '优秀';
 if(name==='投诉内容')return '鸡汤口味反馈，已同步门店核查';
 if(name==='事件名称')return '收货包装异常核查';if(name==='事件描述')return '到货外包装破损，源系统已记录处理过程';
 if(name.includes('说明')||name.includes('原因')||name.includes('内容')||name.includes('备注'))return '原型演示记录';
 if(name==='基本单位')return 'kg';if(name==='用户组类型')return '按角色';
 if(name==='运行状态')return '正常';
 if(p.id==='role'&&name==='角色名称')return rolePermissionExamples[i%rolePermissionExamples.length].name;
 if(name==='角色名称'||name==='角色')return '食安管理员';if(name==='适用系统')return '溯源中台';
 if(name==='告警级别名称')return ['一般告警','重要告警','紧急告警'][i%3];if(name==='告警用户组名称')return ['门店负责人组','仓储食安组','供应商质量组'][i%3];
 return '—';
}
function records(p){
 if(p.id==='knowledge')return knowledgeRecords();
 if(p.id===warehouseMappingId)return warehouseMappingRecords();
 if(p.id==='kitchen'&&!dataStore.kitchen){
  dataStore.kitchen=kitchenNames.map((name,i)=>({
   _key:'kitchen-demo-'+i,'央厨ID':'CK00'+(i+1),'央厨名称':name,'创建人':'食安管理员',
   '创建时间':'2026-11-19 09:00:00','更新人':'食安管理员','更新时间':'2026-11-19 09:00:00'
  }));
 }
 const source=window.LXJ_SOURCE.pages[p.id];
 const storedRows=dataStore[p.id];
 const missingSupplierDetails=p.id==='supplier'&&storedRows?.some(r=>
  !Array.isArray(r._sourceTabs?.['供应商绩效'])||!Array.isArray(r._sourceTabs?.['生产商资质']));
 const sourceRevision=source?.[0]?._sourceRevision;
 const outdatedSourceRows=sourceRevision&&storedRows?.some(r=>r._sourceRevision!==sourceRevision);
 const groupedTransferRows=p.id==='transfer'&&storedRows?.some(r=>r._sourceTabs?.['调拨物料']);
 if(source&&(!storedRows?.length||!storedRows.every(r=>r._sourceSample)||missingSupplierDetails||outdatedSourceRows||groupedTransferRows)){
  dataStore[p.id]=p.id==='transfer'?transferListRows(source):structuredClone(source);
 }
 if(!dataStore[p.id]){
  if(p.id==='dish-template-detail'){dataStore[p.id]=overviewDishTemplates(p);return dataStore[p.id]}
  const fs=[...p.columns,...(p.reportDetailColumns||[]),...(p.detailFields||[]),...(p.healthFields||[]),...p.form,...p.tabs.flatMap(t=>t.fields),...p.filters];
  dataStore[p.id]=Array.from({length:p.id==='role'?rolePermissionExamples.length:24},(_,i)=>{const r={_key:p.id+'-'+i};if(!foodSafetyPageIds.has(p.id))fs.forEach(f=>r[f.name]=sample(f.name,i,p));return r});
  if(p.id==='material-reverse')dataStore[p.id].forEach((r,i)=>{
   const dish=Math.floor(i/4),bom=[[0,2],[1],[0,4],[0,2],[2,4],[0,2,3]][dish],material=bom[i%4%bom.length];
   r['原料编码']='10000'+material;r['原料名称']=materialNames[material];r['_dishCode']='60000'+dish;
   r['关联菜品']=dishNames[dish]+' - '+r['_dishCode'];r['门店编码']='51'+(41+dish);r['门店名称']=storeNames[dish];
  });
  if(p.id==='alert-config')dataStore[p.id].forEach((r,i)=>{
   const coverage=['原料','菜品','供应商'][i%3],templates=alertTemplateChoices(coverage);
   r['告警覆盖类型']=coverage;r['适配模板范围']=templates[i%templates.length]?.value||'';r['告警级别']=['一级','二级','三级'][i%3];
   r['配置状态']=r['状态'];r['是否只发送对应门店人员']='否';r['配置说明']=r['告警说明'];r['告警时间']='09:00-22:00';
   r['告警类型']=i%3===2?'全局告警条件':'告警条件累加';r['全局告警条件']=i%3===2?'保质期剩余不足':'';
  });
 }
 if(p.id==='role')rolePermissionExamples.slice(1).forEach((example,i)=>{
  const index=i+1;
  const role=dataStore[p.id].find(r=>r._key==='role-'+index);
  if(role?.['角色名称']===rolePermissionExamples[0].name&&!role._permissions&&!role._history?.length
    &&role['角色编码']===sample('角色编码',index,p))role['角色名称']=example.name;
 });
 if(p.id==='role')ensureExternalSupplierRole(dataStore[p.id]);
 if(p.id==='relation')dataStore[p.id].forEach(r=>{if(!['已配置','未配置','配置中'].includes(r['关联关系配置状态']))r['关联关系配置状态']=r._relations?.length?'已配置':'未配置'});
 if(p.id==='alert-level')dataStore[p.id].forEach((r,i)=>{if(!r['告警级别名称']||r['告警级别名称']==='—')r['告警级别名称']=['一级','二级','三级'][i%3]});
 if(p.id==='alert-group')dataStore[p.id].forEach((r,i)=>{if(!r['告警用户组名称']||r['告警用户组名称']==='—')r['告警用户组名称']=['门店负责人组','仓储食安组','供应商质量组'][i%3]});
 if(['forward','material-reverse'].includes(p.id))dataStore[p.id].forEach((r,i)=>{
  r['原料收货数量']??=sample('原料收货数量',i,p);
  // Older demo reports predate the supplier template version field.
  const demoIndex=Number(r._key?.slice(p.id.length+1));
  if(r['供应商模板版本号']==null&&Number.isInteger(demoIndex)&&demoIndex>=0&&r._key===`${p.id}-${demoIndex}`&&r['供应商模板编码']===sample('供应商模板编码',demoIndex,p)){
   r['供应商模板版本号']=sample('供应商模板版本号',demoIndex,p);
  }
 });
 if(p.id==='forward')featuredMaodouMaterials.forEach(({code,name},i)=>{
  const report=dataStore[p.id].find(row=>row._key==='forward-'+i);
  if(report)Object.assign(report,{'原料编码':code,'原料名称':name});
 });
 if(p.id==='material-reverse'){
  dataStore[p.id].forEach(normalizeDishReportMenuIngredient);
  appendSourceTraceReports(dataStore[p.id]);
  appendMaodouReverseReports(p,dataStore[p.id]);
 }
 if(p.id==='reverse')dataStore[p.id].forEach(normalizeDishReport);
 if(p.id==='public-report')dataStore[p.id].forEach(normalizeConsumerReport);
 if(['material','dish'].includes(p.id))normalizeMaterialMaster(p,dataStore[p.id]);
 if(['material','production','driver'].includes(p.id))dataStore[p.id].forEach((r,i)=>{const extra=detailDemoValues(i);[...(p.detailFields||[]),...(p.healthFields||[]),...p.tabs.filter(t=>t.name==='原料验收标准').flatMap(t=>t.fields)].forEach(f=>{if(r[f.name]==null)r[f.name]=extra[f.name]??'—'})});
 if(p.id==='semi')dataStore[p.id].forEach((r,i)=>{for(const name of ['半成品编码','半成品名称'])if(!r[name]||r[name]==='—')r[name]=sample(name,i,p)});
 if(p.id==='dish-display')dataStore[p.id].forEach(r=>r['关联原料数量']=dishMaterialRelations(r).length);
 if(p.id==='feedback'){ensureFeedbackExample(dataStore[p.id]);dataStore[p.id].forEach(normalizeFeedback);}
 if(foodSafetyPageIds.has(p.id))normalizeFoodSafetyRecords(p,dataStore[p.id]);
 if(['complaint','event'].includes(p.id))fillIncidentDemoReports(p,dataStore[p.id]);
 if(p.id==='return')appendReturnDemoRows(dataStore[p.id],sourceRevision);
 if(p.id==='loss')dataStore[p.id].forEach(normalizeLossRecord);
 if(p.id==='warehouse-out')dataStore[p.id].forEach(normalizeWarehouseOutboundRecord);
 return dataStore[p.id];
}
function page(){return PAGES.find(p=>p.id===state.page)||PAGES[0]}
function row(){const p=page(),ctx=state.routeContext;if(ctx&&location.hash.split('/')[1]==='detail'){const contextual=overviewContextRecord(p,ctx);if(contextual)return contextual}return records(p)[state.index]||records(p)[0]}
function displayTerms(value,p=page()){
 if(p.id==='knowledge'||p.id===warehouseMappingId)return String(value??'');
 const item=p.id==='dish'||p.id==='loss'?'菜品':'原料';
 let text=String(value??'');
 if(p.id==='dish')text=text.replace(/物料(?=类型|状态)/g,'菜品');
 // Keep the supplied ingredient description intact when normalizing interface terminology.
 return text.split(maodouGingerName).map(part=>part.replace(/成品(编码|名称)（SAP物料\1）/g,`${item}$1（SAP）`)
  .replace(/成品物料|半成品|原材料|物料|商品|货品/g,'原料')
  .replace(/成品|产品(?=编码|名称|分类|标签)/g,item)
  .replace(/产品品类/g,'品类').replace(/产品管理/g,'原料与菜品管理')).join(maodouGingerName);
}
function matchesDisplayText(value,query,exact=false,p=page()){
 const actual=displayTerms(value,p),expected=displayTerms(query,p);
 return exact?actual===expected:actual.toLowerCase().includes(expected.toLowerCase());
}
// Display labels are separate from source field names, option values and action identifiers.
function applyDisplayTerms(root,p=page()){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode,parent=node.parentElement;
  if(parent.matches('textarea,script,style,[data-literal-label]'))continue;
  const label=displayTerms(node.nodeValue,p);
  if(label===node.nodeValue)continue;
  if(parent.tagName==='OPTION'&&!parent.hasAttribute('value'))parent.value=parent.value;
  node.nodeValue=label;
 }
 for(const el of $$('[title],[placeholder],[aria-label],[alt]',root)){
  if(el.hasAttribute('data-literal-label'))continue;
  for(const attr of ['title','placeholder','aria-label','alt']){
   const value=el.getAttribute(attr);
   if(value===null)continue;
   const label=displayTerms(value,p);
   if(label!==value)el.setAttribute(attr,label);
  }
 }
}
function toast(msg){const el=$('#toast');el.textContent=displayTerms(msg);el.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.display='none',3000)}
function status(v,tone){const cls=tone??(/禁用|异常|不合格|停用/.test(v)?'danger':/草稿|待|未|部分|配置中/.test(v)?'warning':v==='—'||v==='已关闭'?'info':'');return `<span class="status ${cls}">${esc(v)}</span>`}
function valueCell(name,v,p,i){
 if(p.id==='event'&&name==='报单状态')return status(v,{'已提交':'warning','已撤回':'info','已作废':'info','已驳回':'danger'}[v]);
 if(p.id==='knowledge'&&name==='文件格式')return `<span class="knowledge-format">${esc(v)}</span>`;
 if(p.id==='reverse'&&name==='关联原料'&&v!=='—')return `<a class="text" href="#report-materials" data-act="report-materials" data-index="${i}"><span class="truncate" title="${esc(v)}">${esc(v)}</span></a>`;
 if(name==='构成原料说明'&&['reverse','public-report'].includes(p.id))return `<a class="text report-material-description" href="#report-materials" data-act="report-materials">查看 ${reportConstituentRows(p,row()).length} 条原料记录</a>`;
 if(p.id==='overview'&&['正向溯源开始环节','逆向溯源开始环节','非必要溯源环节'].includes(name))return traceDefinitionCell(records(p)[i],name,i);
 if(p.id==='user'&&name==='角色')return esc(userRoleLabels(records(p)[i]||{}).join('、'));
 if(p.id==='feedback'&&name==='评价内容')return `<span class="feedback-summary" title="${esc(v)}">${esc(v)}</span>`;
 if(name==='操作')return actionsCell(p,i);
 if(name==='供应商资质'&&['forward','material-reverse'].includes(p.id))return `<a href="#supplier-qualifications" class="text" data-act="report-qualifications">查看供应商资质（${reportQualificationContext().rows.length} 条）</a>`;
 if(foodSafetyPageIds.has(p.id)&&['图片链接','问题图片','整改照片'].includes(name)){
  const urls=foodSafetyJsonList(v).filter(url=>/^https?:\/\//i.test(url));
  if(!urls.length)return '—';
  return urls.map((url,index)=>`<a class="text" href="${esc(url)}" target="_blank" rel="noopener noreferrer">查看图片${urls.length>1?' '+(index+1):''}</a>`).join(' · ');
 }
 if(p.id==='complaint'&&name===complaintCategoryFilter)return esc(complaintCategoryPath({[name]:v}).join(' / ')||'—');
 if(Array.isArray(v))return multiValueHTML(v);
 if(p.id==='driver'&&name==='健康证图片')return btn('查看健康证','driver-health-preview','text');
 if(p.id==='complaint'&&name==='涉及金额')return v!==null&&v!==''&&Number.isFinite(Number(v))?'¥ '+Number(v).toFixed(2):'—';

 if(name==='消费者溯源开关')return switchHTML(v!=='禁用','toggle-switch',`data-index="${i}" data-field="${esc(name)}"`);
 if(name.includes('状态')||name==='是否有溯源卡'||name==='是否配置溯源模板')return status(v);
 if(v==='—'&&['营业执照','门店营业执照'].includes(name)&&['supplier','store'].includes(p.id))return '—';
 if(v==='—'&&window.LXJ_SOURCE.pages[p.id]?.[0]?._sourceRevision&&['附件地址','附件','预览','下载'].includes(name))return '—';
 if(['预览','附件查看','查看','详情','复制','下载','健康证图片','营业执照','门店营业执照','附件地址','附件','检测附件'].includes(name))return btn(name==='下载'?'下载':'预览',name==='下载'?'download':'attachment','text',`data-name="${esc(name)}"`);
 if(/编码|单号|任务号|ID/.test(name))return `<span class="code">${esc(v)}</span>`;
 if(name==='适用门店'||p.id!=='dish'&&['关联物料','关联原料'].includes(name))return `<button class="text" data-act="row-action" data-index="${i}" data-label="${esc(name)}"><span class="truncate" title="${esc(v)}">${esc(v)}</span></button>`;
 return `<span class="truncate" title="${esc(v)}">${esc(v)}</span>`;
}
function switchHTML(on,act,extra=''){return `<button class="switch ${on?'on':''}" data-act="${act}" role="switch" aria-checked="${on}" ${extra}><span class="switch-track"></span><span class="muted">${on?'启用':'禁用'}</span></button>`}
function actionsCell(p,i){
 const labels=templateRowActions(p,i);
 const publicReport=p.id==='public-report';
 const closed=publicReport&&records(p)[i]?.['报告状态']==='已关闭';
 const actions=publicReport?['查看','关闭溯源报告',...labels.filter(label=>!['查看','关闭溯源报告'].includes(label))]:labels;
 return `<div class="row-actions">${actions.map(label=>btn(label,'row-action','text',
  `data-index="${i}" data-label="${esc(label)}" ${closed&&label==='关闭溯源报告'?'disabled':''}`)).join('')}</div>`;
}
function tableHTML(p,rows,fields=p.columns,main=false){
 const hasAction=fields.some(f=>f.name==='操作');
 const ff=main&&!hasAction&&p.uiActions.length&&p.showActionColumn!==false?[...fields,{name:'操作'}]:fields;
 const all=main?dataStore[p.id]:null;
 const linkColumn=p.id==='public-report'?'消费者溯源报告编码':p.linkColumn||ff[0]?.name;
 const cell=(f,r,index)=>{
  if(f.imagePreview)return `<a class="text" href="#attachment-preview" data-act="batch-attachment-preview" data-src="${esc(r[f.name]??'')}" data-name="${esc(r['文件名']??'批检附件')}">预览</a>`;
  if(p.id==='production'&&f.relatedTable==='stb_materialInput'){
   return `<a class="text" href="#production-inputs" data-act="production-inputs" data-num="${r._productionProcessIndex}">投料明细（${r[f.name]}）</a>`;
  }
  return valueCell(f.name,businessFieldValue(p,ff,r,f.name),p,index);
 };
 return `<div class="table-scroll"><table class="data-table"><thead><tr>${main&&p.id==='public-report'?`<th class="check sticky-check"><input type="checkbox" data-public-select-page aria-label="选择本页可关闭报告" ${rows.every(r=>r['报告状态']==='已关闭')?'disabled':''} ${rows.some(r=>r['报告状态']!=='已关闭')&&rows.filter(r=>r['报告状态']!=='已关闭').every(r=>state.closedSelection?.has(r._key))?'checked':''}></th>`:main&&canCreateTemplateVersion(p)?'<th class="check">选择</th>':''}${ff.map((f,i)=>`<th class="${main&&i===0?'sticky-first':''} ${f.name==='操作'?'sticky-action':''}" ${f.literalLabel?'data-literal-label':''} title="${esc(f.description||f.note||f.label||f.name)}">${esc(f.label||f.name)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map((r,k)=>`<tr>${main&&p.id==='public-report'?`<td class="check sticky-check"><input type="checkbox" data-public-key="${esc(r._key)}" aria-label="选择报告 ${esc(r['消费者溯源报告编码'])}" ${state.closedSelection?.has(r._key)?'checked':''} ${r['报告状态']==='已关闭'?'disabled':''}></td>`:''}${main&&canCreateTemplateVersion(p)?`<td class="check"><input type="radio" name="template-choice" data-act="select-template" value="${all.indexOf(r)}" ${state.templateChoice===all.indexOf(r)?'checked':''} aria-label="选择模板"></td>`:''}${ff.map((f,i)=>`<td class="${main&&i===0?'sticky-first':''} ${f.name==='操作'?'sticky-action':''}">${main&&f.name===linkColumn&&p.uiActions.length&&p.linkFirstColumn!==false?`<button class="text code" data-act="row-action" data-index="${all.indexOf(r)}" data-label="查看">${esc(r[f.name])}</button>`:cell(f,r,main?all.indexOf(r):k)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${ff.length}" class="empty">暂无符合条件的数据</td></tr>`}</tbody></table></div>`;
}
function control(f,v='',readonly=false,scope='filter'){
 if(scope==='filter'&&page().id==='complaint'&&f.name===complaintCategoryFilter)return complaintCategoryControl(f,v);
 if(scope==='filter'&&page().id==='material'&&f.name==='食安分类')return materialSafetyCategoryControl(f,v);
 const name=f.name,opts=page().id==='event'&&name==='工单类型'
  ?[...new Set(records(page()).flatMap(r=>eventTypeLabels(r[name])))]
  :options(name,page());
 if(scope==='filter'&&f.detailField&&page().id==='inspection'){
  const values=Object.values(foodSafetyEnums[f.detailField]||{});
  return `<select data-field="${esc(name)}"><option value="">全部</option>${values.map(value=>`<option ${v===value?'selected':''}>${esc(value)}</option>`).join('')}</select>`;
 }
 const isSel=/下拉|选择|枚举|树/.test(f.type||'')||opts.length>0;
 const attr=`name="${esc(name)}" data-field="${esc(name)}" ${readonly?'disabled':''}`;
 if(/时间段|时间点|日期区间/.test(f.type||'')&&scope==='filter')return /段|区间/.test(f.type)?`<div class="date-range"><input type="date" ${attr} data-part="start" value="${esc(v?.start||'')}" aria-label="${esc(name)}开始"><span class="muted">至</span><input type="date" ${attr} data-part="end" value="${esc(v?.end||'')}" aria-label="${esc(name)}结束"></div>`:`<input type="date" ${attr} value="${esc(v)}">`;
 if(isSel){let oo=opts.length?opts:[...new Set(records(page()).flatMap(r=>hasTemplateCoverage(page())?r[name]??[]:[r[name]]).filter(x=>x&&x!=='—'))];if(v&&typeof v==='string'&&!oo.includes(v))oo=[v,...oo];return `<select ${attr} ${/多选/.test(f.type||'')?'multiple':''}><option value="">${scope==='filter'?'全部':'请选择'}</option>${oo.map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`}
 if(/说明|备注|变更说明/.test(name)&&scope==='form')return `<textarea ${attr} maxlength="${name==='配置说明'?100:500}" placeholder="请输入${esc(name)}">${esc(v)}</textarea>`;
 return `<input ${attr} ${readonly?'readonly':''} type="${/时间/.test(name)&&scope==='form'&&name!=='告警时间'?'datetime-local':/天数|数量|最佳赏味期/.test(name)?'number':'text'}" ${name==='配置名称'?'maxlength="20"':''} value="${esc(/时间/.test(name)&&scope==='form'&&name!=='告警时间'?String(v).replace(' ','T'):v==='—'?'':v)}" placeholder="${esc(f.placeholder||'请输入'+(f.label||name))}" autocomplete="off">`;
}
function filtersHTML(p){const visible=state.expanded||foodSafetyPageIds.has(p.id)?p.filters:p.filters.slice(0,6);return `<section class="panel filters"><form id="filters-form"><div class="filter-grid">${visible.map((f,i)=>`<div class="field"${i>=6&&!state.expanded?' hidden':''}><label for="f-${esc(f.name)}">${esc(f.label||f.name)}</label>${control(f,state.filters[f.name]||'')}</div>`).join('')}</div><div class="filter-footer">${ibtn('搜索','search','search','primary','type="submit"')}${btn('重置','reset','info','type="button"')}${p.filters.length>6?btn(state.expanded?'收起 ∧':'展开 ∨','expand','text','type="button"'):''}<span class="hint">${p.filters.length} 项查询条件 · 按更新时间倒序</span></div></form></section>`}
function filteredRows(p){
 const detailFilters=p.filters.filter(f=>f.detailField&&state.filters[f.name]);
 const listFilters=Object.entries(state.filters).filter(([name])=>!detailFilters.some(f=>f.name===name));
 return records(p).filter(r=>{
  if(p.id==='inspection'&&r['提交状态']!=='通过')return false;
  if(p.id==='return'&&!includedReturnStatuses.has(returnStatusCode(r['处理状态'])))return false;
  if(detailFilters.length&&!subRows(p.tabs[0],r).some(line=>detailFilters.every(f=>{
   const value=String(line[f.detailField]??'');
   const query=state.filters[f.name];
   return matchesDisplayText(value,query,f.match==='精准查询',p);
  })))return false;
  return listFilters.every(([name,val])=>{
   if(typeof val==='object'){const aliases={'生产日期时间段':'生产日期','收货时间':'收货日期','发生日期':'损耗发生日期','更新时间':'最后更新时间'};const rangeField=name.endsWith('日期时间段')?name.slice(0,-3):name.replace(/时间段$/,'时间');
    const field=p.filters.find(f=>f.name===name)?.field;
    const n=field||(window.LXJ_SOURCE.pages[p.id]?rangeField:name==='报告生成时间段'?'报告生成时间':name in r?name:aliases[name]||rangeField);
    const date=String(r[n]||'').slice(0,10);
    return (!val.start&&!val.end)||(date!==''&&(!val.start||date>=val.start)&&(!val.end||date<=val.end));}
   if(!val)return true;
   if(p.id===warehouseMappingId&&warehouseMappingAreaFields.includes(name))return warehouseMappingAreaMatches(r,state.filters);
   if(p.id==='complaint'&&name===complaintCategoryFilter){
    const actual=complaintCategoryPath(r);
    return readCategoryPath(val).every((label,i)=>actual[i]===label);
   }
   if(p.id==='material'&&name==='食安分类'){
    const actual=materialSafetyPath(r);
    return readCategoryPath(val).every((label,i)=>actual[i]===label);
   }
   if(p.id==='event'&&name==='工单类型')return eventTypeLabels(r[name]).includes(val);
   if(p.id==='public-report'&&['原料编码','原料名称','原料批次号','供应商编码','供应商名称','关联原料报告编码'].includes(name))return publicScopeMatches(r);
   if(p.id==='user'&&name==='角色')return userRoleLabels(r).includes(val);
   if(p.id==='reverse'&&['原料编码','原料名称','关联原料溯源报告编码'].includes(name)){
    const key=name==='关联原料溯源报告编码'?'溯源报告编码':name;
    return dishReverseReports(r).some(source=>matchesDisplayText(source[key],val,name!=='原料名称',p));
   }
   const composite=p.filters.find(f=>f.name===name);
   if(p.id==='inspection'&&composite?.field)return matchesDisplayText(r[composite.field],val.trim(),composite.match==='精准查询',p);
   if(composite?.searchFields){
    const query=val.trim(),exact=foodSafetyPageIds.has(p.id)&&/精准|精确/.test(composite.match||'');
    return !query||composite.searchFields.some(field=>matchesDisplayText(businessFieldValue(p,p.columns,r,field),query,exact,p));
   }
   const aliases={'原料批次号':'原料批次号','收货时间':'收货日期','发生日期':'损耗发生日期','数据更新时间':'最后更新时间','库存组织':'销售组织','门店/组织':'门店','门店':'适用门店'};if(!(name in r)&&aliases[name])name=aliases[name];const f=p.filters.find(f=>f.name===name);if(name==='菜品名称/编码')return String(r['菜品名称']).includes(val)||r['菜品编码']===val;
   if(name==='关联物料名称')return matchesDisplayText(r['关联物料'],val,false,p);
   const values=hasTemplateCoverage(p)&&Array.isArray(r[name])?r[name]:[r[name]];
   return values.some(value=>matchesDisplayText(value,val,/精准|精确|编码精准/.test(f?.match||'')||name==='损耗类型',p));
  });
 });
}
function headingHTML(p,title=p.name,description=p.description||'',tools=''){return `<div class="page-heading"><div><h1>${esc(title)}</h1><p>${esc(description)}</p></div><div class="heading-tools">${tools}</div></div>`}
function pageCount(total,size){return Math.max(1,Math.ceil(total/size))}
function pageRows(rows,view){
 view.pageNo=Math.min(view.pageNo,pageCount(rows.length,view.size));
 return rows.slice((view.pageNo-1)*view.size,view.pageNo*view.size);
}
function pagination(total,{pageNo,size}=state,scope='list',key=''){
 const max=pageCount(total,size);
 const start=Math.max(2,Math.min(pageNo-2,max-5));
 const pages=max<=9?Array.from({length:max},(_,i)=>i+1):[1,...Array.from({length:5},(_,i)=>start+i),max];
 const pageButtons=pages.map((n,i)=>{
  const gap=i>0&&n>pages[i-1]+1?'<span class="muted" aria-hidden="true">…</span>':'';
  return gap+btn(String(n),'go-page',pageNo===n?'primary':'',`data-num="${n}" ${pageNo===n?'aria-current="page"':''}`);
 }).join('');
 return `<div class="pagination" data-page-scope="${scope}" data-page-key="${esc(key)}">
 <span class="total">共 ${total} 条记录</span><select aria-label="每页条数" data-act="page-size">
 ${[10,20].map(n=>`<option value="${n}" ${n===size?'selected':''}>${n} 条 / 页</option>`).join('')}</select>
 ${btn('‹','go-page','',`aria-label="上一页" data-num="${pageNo-1}" ${pageNo===1?'disabled':''}`)}
 ${pageButtons}
 ${btn('›','go-page','',`aria-label="下一页" data-num="${pageNo+1}" ${pageNo===max?'disabled':''}`)}
 <span>前往</span><input type="number" aria-label="跳转页码" value="${pageNo}" min="1" max="${max}" data-act="jump-page"><span>页</span></div>`;
}
function tableView(views,key){
 if(!views.has(key))views.set(key,{pageNo:1,size:10,query:''});
 return views.get(key);
}
function renderDetailTable(control){
 const body=control.closest('.overlay-body');
 if(body){
  const scroll=body.scrollTop;
  renderOverlay();
  $$('.overlay-body').at(-1).scrollTop=scroll;
  return;
 }
 const expanded=$$('.report-material').map(el=>el.open);
 render();
 $$('.report-material').forEach((el,i)=>{el.open=expanded[i]??el.open});
}
function updatePagination(control,pageNo,size){
 const pager=control.closest('[data-page-scope]');
 const {pageScope,pageKey}=pager.dataset;
 const view=pageScope==='list'?state:pageScope==='subtable'?tableView(state.detailTables,pageKey):pageScope==='report'?tableView(state.reportTables,pageKey):state.overlay;
 const max=Number($('[data-act="jump-page"]',pager).max);
 view.pageNo=Math.max(1,Math.min(Math.trunc(pageNo)||1,max));
 if(size)view.size=size;
 if(pageScope==='list')render();
 else renderDetailTable(control);
}
function listHTML(p){
 if(p.id==='overview'){records(p).forEach(r=>{const graph=overviewGraph(r);const supplierCount=graph.branches.reduce((sum,b)=>sum+b.suppliers.length,0);r['供应商模板状态']=!graph.supplierTemplateCount?'未配置':graph.supplierTemplateCount===supplierCount?'已配置':'部分配置';r['原料模板状态']=graph.materialTemplateCount===graph.branches.length?'已配置':graph.materialTemplateCount===0?'未配置':'部分配置';r['原料模板配置状态']=r['原料模板状态'];r['关联原料名称']=graph.branches.map(b=>b.node.name).join('，');r['关联原料类型']=graph.branches.length>1?'多品类关联':'单一关联'})}
 const matches=filteredRows(p);
 let rows=p.id==='material-reverse'&&!window.LXJ_SOURCE.publicDemo?[...matches].sort((a,b)=>Number(!!b._sourceTrace)-Number(!!a._sourceTrace)):matches;
 if(foodSafetyPageIds.has(p.id)){
  const field=p.id==='complaint'?'修改时间':'更新时间';
  rows=[...rows].sort((a,b)=>String(b[field]??'').localeCompare(String(a[field]??'')));
 }
 if(p.id===warehouseMappingId)rows.sort((a,b)=>b['更新时间'].localeCompare(a['更新时间']));
 if(p.id==='knowledge'){
  const date=doc=>doc[knowledgeUpdateColumn]?.split(' / ')[1]||doc['上传时间']||'';
  rows.sort((a,b)=>date(b).localeCompare(date(a)));
 }
 const featuredKeys=p.id==='reverse'?[maodouDishReportKey]:p.id==='material-reverse'?featuredMaodouMaterials.map(m=>m.reverseKey):[];
 if(featuredKeys.length){
  const byKey=new Map(rows.map(r=>[r._key,r]));
  rows=[...featuredKeys.map(key=>byKey.get(key)).filter(Boolean),...rows.filter(r=>!featuredKeys.includes(r._key))];
 }
 const editable=canCreateListRecord(p);
 const add=p.kind==='knowledge'
  ?ibtn('分类管理','categories','gear','plain right')+ibtn('上传文档','new','plus','primary')
  :editable?ibtn('新增','new','plus','primary'):'';
 return headingHTML(p,p.name,p.description,ibtn('刷新','refresh','refresh','plain'))+
 (p.id==='knowledge'?`<section class="panel"><div class="section-title">外部平台入口</div><div class="external-links">${btn('法规知识库 · 待配置','external','plain')}${btn('风险评估 · 待配置','external','plain')}</div></section>`:'')+
 filtersHTML(p)+`<section class="panel ${p.id==='public-report'?'public-report-list':''}" data-list-page="${esc(p.id)}">${p.id==='public-report'?publicReportSelectionHTML():''}<div class="table-toolbar"><h2>${esc(p.kind==='report'?'溯源报告列表':p.name+'列表')}</h2><span class="muted">${window.LXJ_SOURCE.pages[p.id]?'按业务源表结构展示演示数据':p.kind==='report'?'按批次归集 · 仅供查看':p.kind==='readonly'?'源系统同步数据':''}</span>${add}${p.id==='consumer'?btn('评价模板配置','survey-open','plain'):''}${p.id==='dish-display'?btn('按原料批量关闭展示','material-batch-open','primary'):''}${p.id==='location'?btn('批量添加','batch-import','plain'):''}${p.id==='warehouse'&&window.LXJ_SOURCE.warehouseStorage?btn('仓储存储记录','warehouse-storage','plain'):''}${canCreateTemplateVersion(p)?btn('新增版本','new-version','plain'):''}</div>${tableHTML(p,pageRows(rows,state),p.columns,true)}${pagination(rows.length)}</section><p class="note">当前展示为原型演示数据；${['readonly','report','consumer-report'].includes(p.kind)?'业务事实以源系统数据为准。':'配置操作保存在本机浏览器，可用于交互评审。'}</p>`;
}
function infoHTML(fields,r){return `<div class="info-grid">${fields.filter(f=>f.name!=='操作').map(f=>`<div class="info-item"><label${foodSafetyPageIds.has(page().id)?` title="${esc(f.description||f.name)}"`:''}>${esc(f.name)}</label><div class="value">${valueCell(f.name,businessFieldValue(page(),fields,r,f.name),page(),state.index)}</div></div>`).join('')}</div>`}
function panel(title,body,tools=''){return `<section class="panel"><div class="section-title">${esc(title)}${tools?`<span class="right">${tools}</span>`:''}</div>${body}</section>`}
function subRows(t,r=row()){
 if(t.name==='巡检整改明细')return inspectionRectificationRows(t,r);
 if(page().id==='store'&&t.name==='门店工作日志')return storeWorkLogRows(r);
 if(r?._sourceSample){
  const rows=sourceDetailRows(r,t.name);
  if(page().id==='return'&&t.name==='退货明细')return returnDetailRows(r,rows);
  if(page().id==='delivery'&&t.name==='温度信息'){
   return rows.map(line=>({...line,'采集时间':[line['采集时间'],line['创建时间']].map(sourceValue).find(value=>value!=='—')??'—'}));
  }
  return rows;
 }
 return Array.from({length:13},(_,i)=>{
  const values={};
  t.fields.forEach(f=>values[f.name]=sample(f.name,i,page()));
  if(page().id===warehouseMappingId&&t.timeRange)values['IOT设备编码']='IOT-DEMO-'+r['节点编号']+'-01';
  return values;
 })}
const hourInMs=60*60*1000;
function localTemperatureTime(timestamp){
 return new Date(timestamp).toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
}
function temperatureTimestamp(value){
 const text=String(value??'').trim().replace(' ','T');
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(text))return NaN;
 return Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(text)?text:text+'+08:00');
}
function recentTemperatureRange(hours,end=Math.floor(Date.now()/60000)*60000){
 return {start:end-hours*hourInMs,end};
}
function subtableFilterHTML(t,key,view){
 if(t.search===false)return '';
 let channelFilter='';
 if(page().id==='store'&&t.name==='门店售卖菜单'){
  const channels=[['TS01','堂食'],['WX02','堂食扫码点餐'],['MT03','美团外卖'],['EL04','饿了么外卖']];
  channelFilter=`<select id="menu-channel" aria-label="售卖渠道">${channels.map(([code,name])=>
   `<option value="${code}" ${code===state.menuChannel?'selected':''}>${code}（${name}）</option>`).join('')}</select>`;
 }
 const range=t.timeRange;
 let controls;
 if(range)controls=`<span>${esc(range.field)}</span><div class="date-range">
  <input type="datetime-local" data-sub-time="start" aria-label="采集开始时间" value="${localTemperatureTime(view.timeRange.start).slice(0,16).replace(' ','T')}">
  <span class="muted">至</span><input type="datetime-local" data-sub-time="end" aria-label="采集结束时间" value="${localTemperatureTime(view.timeRange.end).slice(0,16).replace(' ','T')}"></div>`;
 else if(t.filters)controls=t.filters.map(({name})=>`<label>${esc(name)} <input data-sub-field="${esc(name)}" placeholder="请输入${esc(name)}" value="${esc(view.fields?.[name])}"></label>`).join('');
 else controls=`<input class="sub-query" aria-label="筛选${esc(t.name)}" placeholder="${esc(t.searchPlaceholder||(t.name==='BOM关系'?'物料编码 / 物料名称 / 批次':'输入关键词筛选明细'))}" value="${esc(view.query)}">`;
 return `<div class="sub-filter${range?' warehouse-temperature-filter':''}" data-detail-table="${esc(key)}" ${range?`data-time-max-hours="${range.maxHours}"`:''}>
 ${channelFilter}${controls}${btn('搜索','sub-search','primary')}${btn('重置','sub-reset','info')}
  ${range?`<span class="muted">单次最多查询 ${range.maxHours} 小时（北京时间）</span><p class="error" data-sub-time-error role="alert" hidden></p>`:`<span class="right muted">${t.fields.length} 个字段</span>`}
 </div>`;
}
function subtableHTML(t, sourceRows){
 if(t.mode==='material-trace-card')return materialTraceCardHTML(row());
 if(t.mode==='material-acceptance-standard')return materialAcceptanceStandardHTML(row(),t.fields);
 if(t.mode==='dish-trace-card')return dishTraceCardHTML(row());
 if(t.mode==='trace-cards')return traceCardListHTML();
 if(page().id==='dish'&&t.name==='BOM关系'){
  const dish=row(),storeTab=page().tabs.find(tab=>tab.name==='关联门店');
  const storeCodes=[...new Set(subRows(storeTab,dish).map(store=>String(store['门店编码']??'').trim())
   .filter(code=>code&&code!=='—'))];
  const visibleStoreCodes=storeCodes.slice(0,3);
  if(storeCodes.length>3)visibleStoreCodes.push('+'+(storeCodes.length-3));
  return tableHTML(page(),dishMaterialRelations(dish).map(m=>({
   '父项编码':dish['成品编码'],'子项编码':m.code,'物料编码':m.code,'物料名称':m.name,
   '数量':'按有效配方','单位':'kg','BOM版本':'V1.0','生效开始时间':'2026-09-01','生效结束时间':'—',
   '门店编码':visibleStoreCodes.length?visibleStoreCodes:'—','映射状态':'已关联'
  })),t.fields);
 }
 if(row()?._sourceSample&&t.mode==='info'&&!t.fields.some(f=>row()[f.name]))return '<div class="empty">暂无此项演示数据</div>';
 if(!t.fields.length)return `<div class="empty">${icon('empty')}<div>${row()?._sourceSample?'暂无此项演示数据':'暂无已接入数据'}</div><p class="note">${esc(t.note||'具体字段待源接口清单提供')}</p></div>`;
 if(t.mode==='info')return infoHTML(t.fields,row());
 if(t.mode==='remark')return `<div class="field"><label>食安备注</label><textarea id="food-remark">${esc(row()['食安备注']==='原型演示记录'?'':row()['食安备注']||'')}</textarea>${btn('保存','save-remark','primary')}</div>`;
 const key=t.records||page().id+'-'+state.index+'-'+t.name;
 const view=tableView(state.detailTables,key);
 const current=row();
 const demoTemperature=t.timeRange&&sourceRows==null&&!current?._sourceSample;
 // The store workbook contains master data only. Keep the menu example in the detail view.
 const demoStoreMenu=page().id==='store'&&t.name==='门店售卖菜单'&&sourceRows==null&&current?._sourceSample
  &&!current._sourceDetailRefs?.[t.name]&&!Array.isArray(current._sourceTabs?.[t.name]);
 let allRows=sourceRows??(t.reportTable?productionOrderTabRows(t,current):subRows(t,current));
 if(t.sortBy)allRows=[...allRows].sort((a,b)=>String(a[t.sortBy]??'').localeCompare(String(b[t.sortBy]??'')));
 if(demoStoreMenu)allRows=[...new Map(records(PAGES.find(p=>p.id==='dish')).map(dish=>[String(dish['成品编码']),dish])).values()]
  .filter(dish=>!dish._dishTraceCardSample).map((dish,i)=>({
  '菜品ID':sample('菜品ID',i,page()),'菜品编码':dish['成品编码'],'菜品名称':dish['成品名称'],
  '菜品类型':dish['菜品类型']||sample('菜品类型',i,page())
 }));
 if(t.timeRange){
  view.temperatureAnchor??=Math.floor(Date.now()/60000)*60000;
  view.timeRange??=recentTemperatureRange(t.timeRange.maxHours,view.temperatureAnchor);
  if(demoTemperature){
   allRows=allRows.map((record,i)=>({...record,[t.timeRange.field]:localTemperatureTime(view.temperatureAnchor-2*i*hourInMs)}));
  }
 }
 const rows=allRows.filter(record=>{
  if(t.timeRange){
   const stamp=temperatureTimestamp(record[t.timeRange.field]);
   return stamp>=view.timeRange.start&&stamp<=view.timeRange.end;
  }
  if(t.search===false)return true;
  if(t.filters)return t.filters.every(({name,match})=>{
   const query=view.fields?.[name];
   return !query||matchesDisplayText(businessFieldValue(page(),t.fields,record,name),query,match==='精准查询');
  });
  if(!view.query)return true;
  if(t.searchFields)return t.searchFields.some(field=>matchesDisplayText(businessFieldValue(page(),t.fields,record,field),view.query));
  return matchesDisplayText(Object.values(record).join(' '),view.query);
 });
 const demoStoreLog=page().id==='store'&&t.name==='门店工作日志'&&storeWorkLogUsesDemo(current);
 const note=[demoStoreLog?'门店工作日志为演示数据。':'',demoTemperature?'温度记录为演示数据。':'',demoStoreMenu?'当前菜单为演示数据。':'',t.note||(!allRows.length?t.emptyNote:'')].filter(Boolean).join(' ');
 const showDemoChart=!t.timeRange&&/温度/.test(t.name)&&sourceRows==null&&!current?._sourceRevision;
 return `${showDemoChart?chartHTML():''}${subtableFilterHTML(t,key,view)}
 ${tableHTML(page(),pageRows(rows,view),t.fields)}${pagination(rows.length,view,'subtable',key)}${note?`<p class="note">${esc(note)}</p>`:''}`;
}
function applySubtableSearch(control,reset){
 const filter=control.closest('[data-detail-table]');
 const view=tableView(state.detailTables,filter.dataset.detailTable);
 const maxHours=Number(filter.dataset.timeMaxHours);
 if(maxHours){
  const range=reset?recentTemperatureRange(maxHours):{
   start:temperatureTimestamp($('[data-sub-time="start"]',filter).value),
   end:temperatureTimestamp($('[data-sub-time="end"]',filter).value)
  };
  let error='';
  if(!Number.isFinite(range.start)||!Number.isFinite(range.end))error='请选择采集开始时间和结束时间';
  else if(range.start>range.end)error='结束时间须等于或晚于开始时间';
  else if(range.end-range.start>maxHours*hourInMs)error='单次查询时间范围不能超过 '+maxHours+' 小时';
  if(error){
   const message=$('[data-sub-time-error]',filter);
   message.hidden=false;
   message.textContent=error;
   return;
  }
  view.timeRange=range;
 }else{
  const fields=$$('[data-sub-field]',filter);
  if(fields.length)view.fields=reset?{}:Object.fromEntries(fields.map(input=>[input.dataset.subField,input.value.trim()]));
  else view.query=reset?'':$('.sub-query',filter).value.trim();
 }
 view.pageNo=1;
 renderDetailTable(control);
}
function warehouseStorageHTML(){
 return window.LXJ_SOURCE.warehouseStorage.map(t=>panel(t.name,subtableHTML(t,window.LXJ_SOURCE.details[t.records]))).join('');
}
function chartHTML(){return `<svg class="chart" viewBox="0 0 760 180" role="img" aria-label="演示温度曲线，温度在零下18.4至零下17.2摄氏度之间"><path d="M50 25H730 M50 65H730 M50 105H730 M50 145H730" stroke="rgba(144,147,153,.2)"/><text x="8" y="30">−16℃</text><text x="8" y="70">−17℃</text><text x="8" y="110">−18℃</text><text x="8" y="150">−19℃</text><path d="M50 118L115 103L180 114L245 97L310 108L375 82L440 103L505 105L570 118L635 104L730 108" stroke="#008042" stroke-width="2" fill="none"/><path d="M50 105H730" stroke="#e6a23c" stroke-dasharray="5 4"/><text x="50" y="174">09:00</text><text x="245" y="174">09:30</text><text x="440" y="174">10:00</text><text x="680" y="174">10:30</text></svg>`}
const foodSafetyPageIds=new Set(['complaint','inspection','event']);
const foodSafetyLegacyFields={
 complaint:{'门店名称':['门店名'],'餐总':['门店负责人'],'综合评分':['评分'],'投诉时间':['时间'],'POS订单编码':['哗啦啦订单编码']},
 inspection:{'巡检主记录ID':['检视单号'],'餐厅/检视单元编码':['门店编码'],'餐厅/检视单元名称':['门店名称','门店'],'营运战区':['营运战队'],'店老板/检视单元负责人编码':['店老板工号'],'检视人编码':['评估人工号'],'检视人':['评估人'],'检视部门':['评估部门'],'得分':['整体得分'],'得分率':['整体得分率'],'是否发生一票否决':['是否一票否决'],'更新时间':['最近同步时间']},
 event:{'工单ID':['事件编号'],'门店名称':['所属门店'],'工单类型':['事件类型'],'事件级别':['事件等级'],'提交时间':['发生时间','创建时间'],'上报人姓名':['上报人'],'任务状态':['任务中心状态'],'客户手机号':['联系方式']},
 rectification:{'检查项':['项目','检查项名称'],'问题说明':['问题备注'],'预整改日期':['整改日期'],'机会点分值':['机会点分数']}
};
const foodSafetyEnums={
 '删除标识':{'0':'正常','1':'删除'},
 '检查部门编码':{'01':'评估组','02':'安全部','03':'总经办'},
 '检视结果':{'01':'优秀','02':'合格','03':'不合格'},
 '提交状态':{'01':'保存','02':'提交','03':'店老板确认','04':'超时','05':'待审核','06':'通过','07':'驳回'},
 '整改状态':{'01':'无需','02':'待改','03':'待审核','04':'通过','05':'不通过'},
 '机会点状态':{'0':'未发生','1':'发生'},
 '计分方式':{'0':'加分','1':'减分'},
 '报单状态':{SUBMIT:'已提交',REVOKE:'已撤回',CANCEL:'已作废',COMPLETE:'已完成',REJECT:'已驳回'},
 '任务是否已创建':{'0':'未创建','1':'已创建'},
 '政府抽检提交类型':{'0':'部门','1':'门店'}
};
const foodSafetyBooleanFields=new Set(['是否发生一票否决','是否需要整改','是否24小时','突发事件来源是否加盟']);
const foodSafetyPresent=value=>value!=null&&value!==''&&value!=='—';
function foodSafetyEnumLabel(field,value){
 if(!foodSafetyPresent(value))return value;
 const lookup=foodSafetyBooleanFields.has(field)?{'0':'否','1':'是',false:'否',true:'是'}:foodSafetyEnums[field];
 if(!lookup)return value;
 const code=String(value).trim();
 if(field==='报单状态'){
  const labels=Object.values(lookup);
  return lookup[code.toUpperCase()]||labels.find(label=>label===code||label==='已'+code)||code;
 }
 const key=Object.hasOwn(lookup,code)?code:code.padStart(2,'0');
 return Object.hasOwn(lookup,key)?lookup[key]:value;
}
function foodSafetyJsonList(value){
 if(typeof value==='string'&&/^[\[{]/.test(value.trim())){
  try{return foodSafetyJsonList(JSON.parse(value));}catch{return [value];}
 }
 if(Array.isArray(value))return value.flatMap(foodSafetyJsonList);
 if(value&&typeof value==='object')return foodSafetyJsonList(value.name??value.label??value.title??JSON.stringify(value));
 return foodSafetyPresent(value)?[String(value)]:[];
}
function eventTypeLabels(value){return foodSafetyJsonList(value).flatMap(label=>label.split('、')).filter(Boolean);}
function applyFoodSafetyFields(record,fields,group){
 for(const {name,sourceField,dataKey} of fields){
  const aliases=foodSafetyLegacyFields[group][name]||[];
  const value=[record[name],record[dataKey],sourceField&&record[sourceField],...aliases.map(key=>record[key])].find(foodSafetyPresent);
  if(!foodSafetyPresent(value))continue;
  record[name]=['工单类型','解决方案'].includes(name)?foodSafetyJsonList(value).join('、'):foodSafetyEnumLabel(name,value);
 }
 return record;
}
function foodSafetyDemoRecord(id,i){
 const j=i%6, code=String(i+1).padStart(4,'0'), date='2026-09-'+String(28-i%7);
 const stamp=date+' 10:30:00', storeCode='51'+(41+j), storeName=storeNames[j];
 const name=['周值班','吴值班','徐值班'][i%3];
 const common={'门店编码':storeCode,'门店名称':storeName};
 if(id==='complaint'){
  const path=complaintDemoCategories[j];
  return {...common,'源记录ID':'COMMENT-'+code,'客诉编号':'KS-202609-'+code,'订单菜品':dishNames[j],
   'POS订单编码':'POS-202609-'+code,'会员订单编码':i%2?'':'MBR-202609-'+code,
   '餐总':'门店负责人','处理人':name,'配送方式':i%2?'自提':'平台配送','就餐方式':i%2?'堂食':'外卖',
   '投诉渠道':i%2?'门店反馈':'外卖平台','投诉日期':date,'投诉时间':stamp,
   '综合评分':1+i%3,'投诉内容':'顾客反馈'+path.at(-1)+'，门店已登记核查。',
   '处理反馈':'已联系门店核查，待补充调查结果','投诉类型ID':'CAT-'+(j+1),
   '投诉类型':path[0],'投诉类型树':path,'投诉明细ID':'CAT-D-'+(j+1),'投诉明细':path.at(-1),
   '三级分类ID':'CAT-L3-'+(j+1),'三级分类':path.at(-1),'营运区域':'区域 '+(1+j%3),
   '城市':storeName.slice(0,2),'差评涉及菜品':dishNames[j],'涉及金额':[38,0,68.5,128,25,56][j],
   '日报日期':date,'删除标识':'0','创建时间':stamp,'修改时间':stamp,'数据来源':'客诉系统',
   '负责人姓名':['周店长','刘店长','程店长'][j%3],'下单时间':date+' 09:50:00','菜品编码':'60000'+j};
 }
 if(id==='inspection'){
  return {'巡检主记录ID':'CHK-202609-'+code,'表编码':'CHECK-0'+(1+j%2),
   '表单类型':i%2?'门店食安巡检':'门店综合检视','检视日期':date,'餐厅/检视单元编码':storeCode,
   '餐厅/检视单元名称':storeName,'餐厅类型':i%2?'直营':'加盟','营运战区编码':'WAR-01','营运战区':'华东战区',
   '营运区域编码':'AREA-0'+(1+j%3),'营运区域':'区域 '+(1+j%3),'评估员编码':'EMP-001',
   '评估员名称':name,'店老板/检视单元负责人编码':'MGR-'+storeCode,'店老板':'门店负责人',
   '检视人编码':'EMP-001','检视人':name,'检查部门编码':'01','检视部门':'评估组','开业日期':'2022-06-01',
   '得分':[95,88,68][i%3],'得分率':['95%','88%','68%'][i%3],'是否发生一票否决':i%3===2?'1':'0',
   '检视结果':['01','02','03'][i%3],'提交状态':'06','创建时间':stamp,'更新时间':stamp,'是否24小时':'0'};
 }
 const codes=Object.keys(foodSafetyEnums['报单状态']);
 const statusCode=codes[i%codes.length];
 return {...common,'工单ID':'EV-202609-'+code,'工单类型':['设备异常','食材质量异常','政府抽检'][i%3],
  '提交时间':stamp,'事件级别':['一般','较重','严重'][i%3],'解决方案':'门店现场核查',
  '任务是否已创建':'1','事件描述':'门店已登记异常并提交食安复核。','报单状态':statusCode,
  '任务状态':{SUBMIT:'处理中',REVOKE:'已关闭',CANCEL:'已关闭',COMPLETE:'已完成',REJECT:'已关闭'}[statusCode],'任务ID':'TASK-202609-'+code,'战区名称':'华东战区','上报人姓名':name,
  '突发事件来源是否加盟':'0','政府抽检提交类型':i%3===2?'1':'','赔付金额':i%2?0:38,
  '渠道（任务）':'门店','更新时间':stamp};
}
function normalizeFoodSafetyRecords(p,rows){
 const fields=[...p.columns,...p.detailFields];
 for(const r of rows){
  applyFoodSafetyFields(r,fields,p.id);
  const index=Number(r._key?.slice(p.id.length+1));
  if(r._sourceSample||!Number.isInteger(index)||r._key!==p.id+'-'+index)continue;
  if(p.id==='complaint')normalizeComplaint(r);
  const demo=foodSafetyDemoRecord(p.id,index);
  // Refresh only the former generated examples, preserving source statuses.
  if(p.id==='event'&&r['工单ID']===demo['工单ID']&&r['任务ID']===demo['任务ID']&&!r.status&&!r.bdzt&&
    r['报单状态']===(index%2?'已完成':'已提交')&&r['任务状态']===(index%2?'已完成':'处理中')){
   r['报单状态']=demo['报单状态'];
   r['任务状态']=demo['任务状态'];
  }
  if(p.id==='complaint'&&!foodSafetyPresent(r['投诉类型树'])){
   const legacyPath=complaintCategoryFields.map(field=>r[field]).filter(foodSafetyPresent);
   if(legacyPath.length)demo['投诉类型树']=legacyPath;
  }
  for(const [name,value] of Object.entries(demo)){
   if(!foodSafetyPresent(r[name]))r[name]=value;
  }
  applyFoodSafetyFields(r,fields,p.id);
 }
}
function inspectionRectificationRows(t,parent){
 const parentId=parent?.['巡检主记录ID'];
 if(!foodSafetyPresent(parentId))return [];
 const tables=window.LXJ_SOURCE.details;
 const nested=parent._sourceTabs?.[t.name];
 const shared=tables?.cp_check_info_detail??tables?.basedata_cp_check_info_detail;
 const files=tables?.cp_check_file??tables?.basedata_cp_check_file??[];
 let rows=nested??shared;
 if(rows==null&&!parent._sourceSample&&/^inspection-\d+$/.test(parent._key)){
  const sampleStatus=parent['检视结果']==='不合格'?'02':'04', date=parent['检视日期'];
  rows=[
   {'整改明细ID':parentId+'-01','主信息编码':parentId,'项目编码':'CP-01','检查项':'冷藏温度记录',
    '检视细则':'核对冷藏设备温度及记录完整性','分值':5,'扣分':2,'是否发生一票否决':'0',
    '是否需要整改':'1','整改状态':sampleStatus,'预整改日期':date,'问题说明':'温度记录缺项，需补充并复核。',
    '机会点状态':'1','机会点说明':'规范每日温度记录','机会点分值':2,'计分方式':'1','创建时间':parent['创建时间'],'更新时间':parent['更新时间']},
   {'整改明细ID':parentId+'-02','主信息编码':parentId,'项目编码':'CP-02','检查项':'原料批次标识',
    '检视细则':'核对存放原料的批次标识','分值':5,'扣分':0,'是否发生一票否决':'0',
    '是否需要整改':'0','整改状态':'01','机会点状态':'0','计分方式':'1','创建时间':parent['创建时间'],'更新时间':parent['更新时间']}
  ];
 }
 return (rows??[]).map(r=>applyFoodSafetyFields({...r},t.fields,'rectification'))
  .filter(r=>String(r['主信息编码']??'')===String(parentId))
  .map(r=>{
   if(foodSafetyPresent(r['整改明细ID'])){
    const attachments=files.filter(f=>String(f.object_id??f.oi??'')===String(r['整改明细ID']));
    const urls=attachments.map(f=>f.url??f.u).filter(foodSafetyPresent);
    if(urls.length)r['问题图片']=urls;
   }
   return r;
  });
}

const complaintCategoryFilter='投诉类型树';
const complaintCategoryFields=['一级分类','二级分类','三级分类'];
const complaintDemoCategories=[
 ['食品质量','原料问题','原材料质量'],
 ['食品质量','原料问题','原料异味'],
 ['食品质量','菜品质量','菜品温度'],
 ['门店服务','出餐服务','等候时间'],
 ['门店服务','人员服务','服务态度'],
 ['配送服务','送达问题','配送超时']
];
function complaintCategoryPath(record){
 const tree=foodSafetyJsonList(record[complaintCategoryFilter]);
 if(tree.length)return tree.flatMap(value=>value.split(/\s*(?:\/|＞|>)\s*/)).map(value=>value.trim()).filter(Boolean);
 const values=complaintCategoryFields.map(field=>String(record[field]??'').trim());
 const missing=values.findIndex(value=>!value||value==='—');
 return missing<0?values:values.slice(0,missing);
}
function readCategoryPath(value){
 try{
  const path=JSON.parse(value);
  if(Array.isArray(path)&&path.every(label=>typeof label==='string'))return path;
 }catch{}
 return [];
}
function categoryTreeControl(field,value,paths,{label,action,separator=' / ',note=''}){
 const selected=readCategoryPath(value),selectedValue=JSON.stringify(selected),tree=new Map();
 for(const path of paths){
  let children=tree;
  for(const part of path){
   if(!children.has(part))children.set(part,new Map());
   children=children.get(part);
  }
 }
 const option=(name,path)=>{
  const key=JSON.stringify(path);
  return btn(name,action,'text',`type="button" data-category-path="${esc(key)}" aria-pressed="${key===selectedValue}"`);
 };
 const branches=(children,parent=[])=>`<ul>${Array.from(children,([name,nested])=>{
  const path=[...parent,name],expanded=path.every((part,i)=>part===selected[i]);
  return `<li>${nested.size?`<details ${expanded?'open':''}><summary>${esc(name)}</summary>
   <ul><li>${option('筛选全部'+name,path)}</li></ul>${branches(nested,path)}</details>`:option(name,path)}</li>`;
 }).join('')}</ul>`;
 const current=selected.join(separator)||'全部分类';
 return `<details class="complaint-category-picker ${field.name==='食安分类'?'material-safety-category-picker':''}" data-category-label="${esc(label)}" data-category-separator="${esc(separator)}">
  <summary id="f-${esc(field.name)}" class="complaint-category-trigger" aria-label="${esc(label)}，${esc(current)}"><span>${esc(current)}</span></summary>
  <input type="hidden" data-field="${esc(field.name)}" value="${esc(selectedValue)}">
  <div class="complaint-category-options" aria-label="${esc(label)}选项">
   ${note?`<p class="muted">${esc(note)}</p>`:''}
   ${option('全部分类',[])}${tree.size?branches(tree):`<p class="muted">暂无${esc(label)}</p>`}
  </div>
 </details>`;
}
function complaintCategoryControl(field,value){
 const rows=records(page());
 return categoryTreeControl(field,value,rows.map(complaintCategoryPath),{
  label:'客诉分类',action:'complaint-category-select',note:rows.length&&rows.every(row=>!row._sourceSample)?'演示分类':''
 });
}
function materialSafetyCategoryControl(field,value){
 const rows=records(page());
 return categoryTreeControl(field,value,rows.map(materialSafetyPath),{
  label:'食安分类',action:'material-safety-category-select',separator:'-',
  note:rows.some(r=>!sourceMaterialSafetyPath(r).length&&materialSafetyPath(r).length)?'演示分类，正式分类以源系统为准。':''
 });
}
function normalizeComplaint(r){
 // Replace the older generic demo classification values while preserving source categories.
 const demoIndex=/^complaint-(\d+)$/.exec(r._key)?.[1];
 if(demoIndex!=null&&!r._sourceSample){
  const current=complaintCategoryFields.map(field=>r[field]);
  const generated=current.every(value=>value===current[0])&&/^(禽肉类|蛋品类|蔬菜类|粮油类)$/.test(current[0]);
  if(generated||current.every(value=>!value||value==='—')){
   const path=complaintDemoCategories[Number(demoIndex)%complaintDemoCategories.length];
   complaintCategoryFields.forEach((field,i)=>{r[field]=path[i]});
  }
 }

}

function generalDetail(p,r){
 if(p.id==='feedback')return feedbackDetailHTML(p,r);
 if(p.id==='user')return userDetailHTML(p,r);
 const tabs=p.tabs;
 if(p.detailTableOnly){
  const table=tabs[0];
  return panel(table.name,`<div class="tab-body">${subtableHTML(table)}</div>`);
 }
 if(p.id==='driver')return panel('基本信息',infoHTML(p.columns.filter(f=>f.name!=='操作'),r))+panel('健康证信息',infoHTML(p.healthFields,r));
 if(p.id==='supplier'){const fields=[...new Map([...p.columns,...tabs.filter(t=>t.mode==='info').flatMap(t=>t.fields)].filter(f=>f.name!=='操作').map(f=>[f.name,f])).values()];return panel('基本信息与营业执照',infoHTML(fields,r))+tabs.filter(t=>t.mode!=='info').map(t=>panel(t.name,`<div class="tab-body">${subtableHTML(t)}</div>`)).join('')}
 const detail=p.showDetailTabs===false
  ?tabs.map(t=>panel(t.name,`<div class="tab-body">${subtableHTML(t)}</div>`)).join('')
  :(tabs.length?`<section class="panel"><div class="tabs">${tabs.map((t,i)=>btn(t.name,'tab',`tab ${state.tab===i?'active':''}`,`data-num="${i}" ${t.literalLabel?'data-literal-label':''}`)).join('')}</div><div class="tab-body">${subtableHTML(tabs[state.tab]||tabs[0])}</div></section>`:'');
 return (p.kind==='consumer-report'?reportSummaryHTML((p.reportDetailColumns||p.columns).filter(f=>f.name!=='操作'),r):panel('基本信息',infoHTML([...p.columns.filter(f=>!f.listOnly&&f.name!=='操作'),...(p.detailFields||[])],r)))+(p.id==='public-report'&&r._closedAt?panel('关闭记录',infoHTML([{name:'关闭时间'},{name:'关闭人'},{name:'关联事件'},{name:'关闭原因'}],{'关闭时间':r._closedAt,'关闭人':r._closedBy,'关联事件':r._closeEvent||'—','关闭原因':r._closeReason||'历史关闭记录'})):'')+detail;
}
function reportDisplayHTML(html){return ['report','consumer-report'].includes(page().kind)?html.replace(/主表|子表|孙表/g,'').replace(/大仓/g,'仓储'):html}
const reportLinkCache=new Map();
const reportWarehouseStageNames=new Set(['仓储入库','仓储存储','仓储出库']);
function reportLinks(p=page(),includeQualifications=false){
 const materialReport=isMaterialReport(p);
 const hideQualifications=!includeQualifications&&(materialReport||p.id==='reverse');
 const reverse=isReverseReport(p),cacheKey=[p.id,hideQualifications].join(':');
 if(reportLinkCache.has(cacheKey))return reportLinkCache.get(cacheKey);
 const links=structuredClone(REPORT_DETAIL_MODEL.links);
 if(materialReport||p.id==='reverse'){
  const storage=links.filter(link=>reportWarehouseStageNames.has(link.name));
  const upstream=storage.map(link=>({...link,id:'upstream_'+link.id,upstream:true,
   tables:link.tables.map(t=>({...t,id:'upstream_'+t.id,parent:t.parent?'upstream_'+t.parent:null,sourceTableId:t.id}))}));
  links.splice(links.findIndex(link=>link.name==='央厨加工'),0,...upstream);
 }
 if(hideQualifications)for(const link of links){
  link.tables=link.tables.filter(t=>!isSupplierQualification(t)&&!t.id.endsWith('stb_supplyCapabilityList'));
 }
 if(reverse)links.reverse();
 reportLinkCache.set(cacheKey,links);
 return links;
}

function dishReverseReports(r){
 const source=records(PAGES.find(p=>p.id==='material-reverse'));
 if(Array.isArray(r._reverseReportKeys))return [...new Set(r._reverseReportKeys)].map(key=>source.find(x=>x._key===key)).filter(Boolean);
 return source.filter(x=>!x._dishReportKey&&(x._dishCode===r['菜品编码']||String(x['关联菜品']||'').includes(r['菜品编码']))&&materialReverseContext(x).storeCode===r['门店编码']);
}
function reportMaterials(p,r){
 if(p.id==='reverse')return dishReverseReports(r).map(source=>({name:source['原料名称'],code:source['原料编码'],batch:source['原料批次号'],sourceReport:source}));
 return [rawReportMaterial(r)];
}
function rawReportMaterial(r){
 return {name:r['原料名称']||materialNames[state.index%materialNames.length],code:r['原料编码']||'100000',batch:r['原料批次号']||'B202609280001'};
}
const forwardProductCatalog={
 '鸡腿肉':[['CP-1001','香菇鸡腿饭'],['CP-1002','卤制鸡腿'],['CP-1003','照烧鸡腿肉']],
 '鲜鸡蛋':[['CP-2001','农家蒸蛋'],['CP-2002','卤鸡蛋']],
 '香菇':[['CP-3001','香菇炖鸡'],['CP-3002','香菇鸡腿饭']],
 '稻米':[['CP-4001','盒装米饭'],['CP-4002','鸡汤粥']],
 '鸡胸肉':[['CP-5001','调理鸡胸肉'],['CP-5002','卤制鸡丝']],
 '黄豆':[['CP-6001','豆浆'],['CP-6002','豆腐']]
};
function forwardReportProducts(r){
 const raw=rawReportMaterial(r);
 const items=Object.hasOwn(forwardProductCatalog,raw.name)?forwardProductCatalog[raw.name]:[[`CP-${raw.code}-1`,`${raw.name}加工品`],[`CP-${raw.code}-2`,`${raw.name}调理品`]];
 return items.map(([code,name],index)=>({code,name,batch:`CP-${raw.batch}-${index+1}`,orderNo:`MO-${raw.batch}-${index+1}`}));
}
function isReverseReport(p=page()){return p.singleStoreReceipt||p.id==='reverse'}
function isMaterialReport(p=page()){return p.id==='forward'||p.id==='material-reverse'}

function reportRecordFields(t){return t.fields.filter(f=>f.visible)}
function reportVisibleFields(t){return reportRecordFields(t).filter(f=>!f.hiddenInReport)}
function reportValue(f,record,p,r,material,reportIndex=state.index){
 const key=f.key,name=f.name;
 if(key==='sequenceNo')return String(record+1);
 if(key==='processNo')return 'OP'+String(record+1).padStart(2,'0');
 if(key==='processName')return ['原料预处理（演示）','调理（演示）','熟制（演示）','冷却包装（演示）'][record%4];
 if(key==='processReport')return '未接入';
 if(key==='team')return detailDemoValues(reportIndex)['班组'];
 if(key==='workShopName')return detailDemoValues(reportIndex)['车间'];
 if(key==='factoryId'||key==='factoryCode')return (key==='factoryId'?'CK':'PL')+'00'+(reportIndex%3+1);
 if(key==='factoryName')return kitchenNames[reportIndex%kitchenNames.length];
 if(key==='billNumber')return 'YC-RK'+String(reportIndex+1).padStart(4,'0')+'-'+(record+1);
 if(key==='itemName'||key==='productName'&&p.id==='forward')return material.name;
 if(key==='workshops'||key==='productionLines')return detailDemoValues(reportIndex)[key==='workshops'?'车间':'流水线'];
 if(/^(itemCode|merchandiseCode|material)$/.test(key))return material.code;
 if(f.name==='物料名称')return material.name;
 if(/^(lot|batchCode|batchNo|materialBatchNo|rawMaterialBatchCode|produceBatchNo)$/.test(key))return material.batch;
 if(/^(storeCode|sapStoreCode|consigneeUnitCode)$/.test(key))return r['门店编码']||'5141';
 if(key==='consigneeUnitName')return r['门店名称']||storeNames[0];
 if(key==='productBatchCode')return 'CP'+material.batch;
 if(f.masked||/Mobile|mobile|联系电话/.test(name+' '+key))return '138****1234';
 let ex=(f.example||'').trim();
 if(/^NULL|NULL 不允许|默认/.test(ex))return '—';
 if(ex===name||ex===key||ex===f.description||/需要增补|推测|物料ID|租户ID|通过逗号|用来处理锁/.test(ex))ex='';
 if(ex){ex=ex.replace(/["“”]/g,'').replace(/（[^）]*）/g,'').replace(/\([^)]*\)/g,'').trim();if(ex){if(record>0&&key==='temperature'&&Number.isFinite(Number(ex)))return (Number(ex)+(record%5)*0.15).toFixed(2);if(record>0&&(key==='id'||f.isPrimary)&&/^\d+$/.test(ex))return String(Number(ex)+record);if(record>0&&key==='guid')return ex.slice(0,-4)+String(record+1).padStart(4,'0');return ex;}}
 if(['pendingFieldDefinition','productionEndTimePending2'].includes(key))return '—';
 if(/attachment|dataUrl|mageId/.test(key))return '未接入';
 if(/No$|Code$|_code$|fbillno|dailyRecordNo/.test(key))return 'DEMO'+String(reportIndex+1).padStart(4,'0')+String(record+1).padStart(2,'0');
 if(/quantity|Qty|Stock|Count|fqty|Quantity|quantity|fdeathqty/.test(key))return /received|actual|closing/i.test(key)?'98.0000':'100.0000';
 if(/Date|date|Time|time|created|lastUpdated|fbizdate/.test(key))return '2026-09-28 09:'+String(10+record).padStart(2,'0')+':00';
 if(/temperature/i.test(key))return '-18.50';if(/humidity/i.test(key))return '55.00';
 if(/unitName/.test(key))return 'kg';
 const v=sample(name,record,p);return v==='原型演示记录'?'—':v;
}
function materialReverseContext(r){
 if(r._sourceTrace){
  const {receipt,line,production}=window.LXJ_SOURCE.chains[r._sourceTrace-1];
  return {receiptCode:receipt['收货单号'],receiptGuid:receipt['记录标识'],lineGuid:line['记录标识'],
   storeCode:receipt['门店编码'],storeName:receipt['门店名称'],receiptTime:receipt['确认时间']||receipt['收货日期'],
   expectedReceiptTime:'—',materialCode:line['物料编码'],materialName:line['物料名称']||'名称未提供',
   batchCode:line['批次号'],quantity:line['实收量'],productionDate:line['生产日期'],supplierCode:line['供应商编码'],
   productionOrderNo:production['生产订单号']};
 }

 const n=Number(String(r._key||'').match(/-(\d+)$/)?.[1]||state.index)+1,suffix=String(n).padStart(4,'0');
 const ctx={receiptGuid:'a8c71234-6b90-4e12-9d31-'+String(n).padStart(12,'0'),lineGuid:'b9d82345-7c01-4f23-8e42-'+String(n).padStart(12,'0'),receiptCode:'SH20260928'+suffix,storeCode:r['门店编码']||'51'+String(41+(n-1)%6),storeName:r['门店名称']||storeNames[(n-1)%6],deliveryOrderNo:'820260928'+suffix,purchaseOrderNo:'4500'+suffix,inboundCode:'RK20260923'+suffix,inboundId:String(100000+n),inboundDetailId:String(200000+n),outboundCode:'CK20260928'+suffix,outboundId:String(800000+n),outboundDetailId:String(800100+n),inventoryId:String(300000+n),taskId:String(900000+n),departCode:'FC20260928'+suffix,inspectionId:String(600000+n),warehouseCode:'WH00'+String(1+(n-1)%3),supplierCode:'SUP'+String(1+(n-1)%3).padStart(3,'0'),productionOrderNo:'MO20260926'+suffix,productionDate:String(r['原料生产日期']||'2026-09-15').slice(0,10),expectedReceiptTime:r['预计收货时间']||'2026-09-28 10:00:00',receiptTime:'2026-09-28 10:30:00',quantity:'98.0000'};
 ctx.materialCode=r['原料编码']||'100000';ctx.materialName=r['原料名称']||materialNames[(n-1)%6];ctx.batchCode=r['原料批次号']||'B202609280001';ctx.lineageKey=ctx.receiptGuid+'|'+ctx.materialCode+'|'+ctx.batchCode;return ctx;
}
function materialReverseLinkedValue(f,t,ctx){
 const id=t.id;
 if(id==='tb_storeRecvRecord'){
  return {guid:ctx.receiptGuid,purchaseCode:ctx.receiptCode,purchaseOrderNo:ctx.purchaseOrderNo,
   storeCode:ctx.storeCode,sapStoreCode:ctx.storeCode,confirmTime:ctx.receiptTime,deleteFlag:'N',dcCode:ctx.warehouseCode,
   purchaseDate:ctx.receiptTime.slice(0,10),confirmFlag:'2',shipDate:'2026-09-28 08:00:00'}[f.key];
 }
 if(id==='stb_storeRsecvRecord'){
  return {guid:ctx.lineGuid,purchaseCode:ctx.receiptCode,purchaseOrdeNo:ctx.purchaseOrderNo,
   storeCode:ctx.storeCode,sapStoreCode:ctx.storeCode,merchandiseCode:ctx.materialCode,batchCode:ctx.batchCode,
   receivedQuantity:ctx.quantity,receivableQuantity:'100.0000',differenceQuantity:'2.0000',deleteFlag:'N',
   makeDate:ctx.productionDate+' 00:00:00',supplier:ctx.supplierCode,unitName:'kg',purchaseUnitCode:'KG'}[f.key];
 }
 const shared={warehouseCode:ctx.warehouseCode,receiptCode:ctx.inboundCode,receiptId:ctx.inboundId,
  receiptDetailId:ctx.inboundDetailId,shipmentCode:ctx.outboundCode,shipmentId:ctx.outboundId,
  shipmentDetailId:ctx.outboundDetailId,inventoryId:ctx.inventoryId,taskId:ctx.taskId,
  orderId:ctx.outboundId,orderDetailId:ctx.outboundDetailId,departId:ctx.taskId,departCode:ctx.departCode,
  iqcId:ctx.inspectionId,iqcCode:'ZJ'+ctx.inboundCode.slice(2),productionOrderNo:ctx.productionOrderNo,
  itemCode:ctx.materialCode,itemName:ctx.materialName,lot:ctx.batchCode,batchNo:ctx.batchCode,
  materialBatchNo:ctx.batchCode,rawMaterialBatchCode:ctx.batchCode,produceBatchNo:ctx.batchCode,
  manufactureDate:ctx.productionDate+' 00:00:00',productionDate:ctx.productionDate,
  produceTimestamp:ctx.productionDate+' 08:00:00',shipFromCode:ctx.supplierCode,
  vendorCode:ctx.supplierCode,supplierNum:ctx.supplierCode,consigneeUnitCode:ctx.storeCode,
  consigneeUnitName:ctx.storeName,departTime:'2026-09-28 08:00:00',
  storeArrivalTime:ctx.receiptTime,purchaseOrderCode:ctx.purchaseOrderNo};
 if(id==='tb_whAcceptRecord'&&f.key==='code')return ctx.purchaseOrderNo;
 return shared[f.key];
}
function materialReverseReceiptHTML(p,r){if(!p.singleStoreReceipt)return '';const ctx=materialReverseContext(r),fields=[{name:'收货单号'},{name:'门店编码'},{name:'门店名称'},{name:'预计收货时间'},{name:'收货时间'},{name:'原料编码'},{name:'原料名称'},{name:'原料批次号'},{name:'实收数量'}];return reportSummaryHTML(fields,{'收货单号':ctx.receiptCode,'门店编码':ctx.storeCode,'门店名称':ctx.storeName,'预计收货时间':ctx.expectedReceiptTime,'收货时间':ctx.receiptTime,'原料编码':ctx.materialCode,'原料名称':ctx.materialName,'原料批次号':ctx.batchCode,'实收数量':ctx.quantity},'当前门店收货记录',5);}

function baseReportRecords(t,materialIndex=0,product){
 const p=page(),r=row(),materials=reportMaterials(p,r),material=product||materials[materialIndex]||materials[0],source=material?.sourceReport||r,ctx=isReverseReport(p)?materialReverseContext(source):null;
 const sourcePage=ctx?PAGES.find(x=>x.id==='material-reverse'):p,sourceIndex=ctx?records(sourcePage).indexOf(source):state.index,singleLine=t.id==='stb_storeRsecvRecord';
 return Array.from({length:t.type.startsWith('1-')||singleLine?1:12},(_,index)=>{const values={};reportRecordFields(t).forEach(f=>{const linked=ctx?materialReverseLinkedValue(f,t,ctx):undefined;values[f.key]=linked===undefined?reportValue(f,index,sourcePage,source,material,sourceIndex):linked});return {_index:index,values,...(ctx?{_lineageKey:ctx.lineageKey,_storeReceiptGuid:ctx.receiptGuid}:{})}});
}

function reportCell(f,v){
 if(f.key==='processReport'&&['未接入','—',''].includes(v))return '<span class="muted">未接入</span>';
 if(Array.isArray(v))return multiValueHTML(v);
 if(/attachmentUrl|dataUrl|processReport|filePath|businessLicenseUrl/.test(f.key)||/附件地址|报告$/.test(f.name)&&!/^检验|检测/.test(f.name))return `<span class="report-file-value">${esc(v==='未接入'||v==='—'?'暂无附件':v)}</span> ${btn('预览','report-attachment','text',`data-name="${esc(f.name)}"`)}`;
 if(/status|flag|result|conclusion/i.test(f.key)&&v!=='—')return status(v);
 return `<span class="${/编码|单号|编号|ID|主键/.test(f.name)?'code ':' '}report-field-value" title="${esc(v)}">${esc(v)}</span>`;
}
function reportInfoHTML(t,record,relatedFields=''){return `<div class="info-grid report-info-grid">${reportVisibleFields(t).map(f=>`<div class="info-item" data-field-key="${esc(f.key)}"><label title="${esc(f.description)}">${esc(f.name)}</label><div class="value">${reportCell(f,record?.values[f.key]??'—')}</div></div>`).join('')}${relatedFields}</div>`}
function reportTableKey(t,m,inputIndex){return [page().id,state.index,m,t.id,...(inputIndex==null?[]:[inputIndex])].join('-')}
function reportNestedTables(link,t){return link.tables.filter(child=>child.parent===t.id)}
function isInlineReportLink(link){return page().id==='forward'&&link.name==='央厨加工'||isReverseReport()&&['门店收货','物流配送','仓储出库','仓储存储','央厨加工'].includes(link.name)}
function reportInlinePaths(link,t,m,inputIndex){
 if(!t.parent)return [[]];
 const parent=link.tables.find(x=>x.id===t.parent);
 return reportInlinePaths(link,parent,m,inputIndex).flatMap(path=>reportRecords(parent,m,path,inputIndex).map(r=>r._path));
}
function reportTableRecords(link,t,m,path=[],inputIndex){
 if(t._summaryRecords)return t._summaryRecords;
 if(path.length)return reportRecords(t,m,path,inputIndex);
 return isInlineReportLink(link)?reportInlinePaths(link,t,m,inputIndex).flatMap(parentPath=>reportRecords(t,m,parentPath,inputIndex)):reportRecords(t,m,path,inputIndex);
}
const reportTableFilterModes=new Map([
 ['tb_whAcceptRecord','date'],
 ['stb_testResult','none'],
 ['stb_testResultFile','none'],
 ['stb_mfrQualInfo','none'],
 ['tb_whStorageRecord','date'],
 ['stb_hasTempRecord','date'],
 ['tb_whOutboundRecord','date'],
 ['stb_tempRouteRecord','date'],
 ['stb_tempRecord','date'],
 ['stb_routeRecord','date'],
 ['stb_shippingManagement','date'],
 ['tb_storeRecvRecord','date'],
 ['stb_storeRsecvRecord','date']
]);
const kitchenReportFilterOverrides={
 stb_materialInput:{material:true},
 stb_materialInputSummary:{material:true},
 stb_materialReceipt:{mode:'date'},
 ftb_productionInspection:{mode:'none'}
};
const reportDetailFilterOverrides={
 forward:{
  ...kitchenReportFilterOverrides,
  tb_whOutboundRecord:{date:{name:'出库日期',read(record,link,materialIndex){
   if(link.upstream)return record.values.outboundDate;
   const delivery=REPORT_DETAIL_MODEL.links.find(stage=>stage.name==='物流配送').tables.find(table=>table.id==='tb_distRecord');
   return reportRecords(delivery,materialIndex)[record._path[0]]?.values.outWmsTime;
  }}},
  tb_distRecord:{mode:'date'},
  tb_storeRecvRecord:{date:{name:'收货时间',key:'purchaseDate'}},
  stb_storeRsecvRecord:{date:{name:'确认时间',read(record,link,materialIndex){
   const receipt=link.tables.find(table=>table.id==='tb_storeRecvRecord');
   return reportRecords(receipt,materialIndex)[record._path[0]]?.values.confirmTime;
  }}}
 }
};
function reportMaterialMatches(link,t,record,keyword,materialIndex){
 if(t.id==='stb_materialReceipt'){
  const detail=link.tables.find(table=>table.id==='stb_materialReceipt_detail');
  return reportRecords(detail,materialIndex,record._path).some(({values})=>[values.material,values.name]
   .some(value=>matchesDisplayText(value,keyword)));
 }
 return [record.values.itemName,record.values.itemCode].some(value=>matchesDisplayText(value,keyword));
}
function reportRelatedLink(link,child,materialIndex,record,inputIndex){
 const name=child.name.replace(/主表|子表|孙表/g,'');
 const count=child.showRelatedCount===false?'':`（${reportRecords(child,materialIndex,record._path,inputIndex).length}）`;
 return `<a href="#report-related" data-act="report-related" data-link="${esc(link.id)}" data-table="${esc(child.id)}" data-material="${materialIndex}" ${inputIndex==null?'':`data-input-index="${inputIndex}"`} data-path="${esc(JSON.stringify(record._path))}">${esc(name)}${count}</a>`;
}
function reportDataTable(link,t,materialIndex,parentPath=[],inputIndex){
 const fields=reportVisibleFields(t),key=reportTableKey(t,materialIndex,inputIndex)+'/'+parentPath.join('.');
 if(!fields.length)return '<div class="empty">暂无已定义的展示字段</div>';
 const view=tableView(state.reportTables,key),{query,date={}}=view;
 const pageId=page().id,tableId=t.sourceTableId||t.id,reverseMaterial=isReverseReport();
 const overrides=reportDetailFilterOverrides[pageId]?.[tableId];
 const qualification=t.id==='summary_stb_suppQualInfo'||t.id==='summary_stb_supplyCapabilityList';
 const reverseMaterialSearch=reverseMaterial&&['stb_materialReceipt','stb_materialInput','stb_materialInputSummary','ftb_productionInspection'].includes(tableId);
 const materialSearch=overrides?.material||reverseMaterialSearch;
 const firstWarehouseReceipt=tableId==='tb_whAcceptRecord'&&(pageId==='forward'&&link.upstream||reverseMaterial&&!link.upstream);
 const hideFilters=firstWarehouseReceipt||reverseMaterial&&(link.name==='物流配送'||t.id==='stb_storeRsecvRecord');
 const filterMode=hideFilters?'none':overrides?.mode??reportTableFilterModes.get(tableId);
 const showKeyword=filterMode===undefined;
 const dateField=filterMode==='none'||t.id==='summary_stb_supplyCapabilityList'?null:overrides?.date||fields.find(f=>f.searchType.startsWith('3-'))||fields.find(f=>f.dataType.startsWith('6-'));
 const hasFilters=showKeyword||Boolean(dateField);
 const keyword=showKeyword?query:'';
 const records=reportTableRecords(link,t,materialIndex,parentPath,inputIndex).filter(record=>{
  const {values}=record;
  const searchable=qualification?[values.supplierNum,values.supplierName]:Object.values(values);
  if(keyword&&!(materialSearch?reportMaterialMatches(link,t,record,keyword,materialIndex):searchable.some(value=>matchesDisplayText(value,keyword))))return false;
  if(!dateField||!date.start&&!date.end)return true;
  const value=dateField.read?dateField.read(record,link,materialIndex):values[dateField.key];
  const day=String(value??'').slice(0,10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day)&&(!date.start||day>=date.start)&&(!date.end||day<=date.end);
 });
 const rows=pageRows(records,view);
 const nested=reportNestedTables(link,t);
 const children=nested.filter(child=>!reportSectionTables(link).includes(child)&&!fields.some(f=>f.relatedTable===child.id));
 const cell=(f,record)=>{
  const child=nested.find(table=>table.id===f.relatedTable);
  return child?reportRelatedLink(link,child,materialIndex,record,inputIndex):reportCell(f,record.values[f.key]??'—');
 };
 const exportKey=registerReportExport(key,{name:link.name+'-'+t.name,headers:fields.map(f=>f.name),literalHeaders:fields.some(f=>f.literalLabel),rows:records.map(r=>fields.map(f=>r.values[f.key]??'—'))});
 const keywordLabel=qualification?'供应商编码或名称':materialSearch?'原料编码或名称':t.name+'关键词';
 const keywordPlaceholder=qualification?'供应商编码 / 供应商名称':materialSearch?'原料编码 / 原料名称':'搜索'+t.name;
 const keywordInput=showKeyword?`<input class="report-query" value="${esc(query)}" placeholder="${esc(keywordPlaceholder)}" aria-label="${esc(keywordLabel)}">`:'';
 const dateInputs=dateField?`<label class="muted">${esc(dateField.name)}</label><div class="date-range"><input class="report-date-start" type="date" value="${esc(date.start||'')}" aria-label="开始日期"><span>至</span><input class="report-date-end" type="date" value="${esc(date.end||'')}" aria-label="结束日期"></div>`:'';
 const searchButtons=hasFilters?btn('搜索','report-search','primary')+btn('重置','report-reset','info'):'';
 return `<div class="${hasFilters?'sub-filter report-filter':'table-toolbar'}" ${hasFilters?`data-report-key="${esc(key)}"`:''}>
 ${keywordInput}${dateInputs}${searchButtons}${ibtn('导出','report-export','export','plain',`data-export-key="${esc(exportKey)}" ${records.length?'':'disabled'}`)}<span class="muted report-export-hint">${hasFilters?'导出当前筛选的全部':'共'} ${records.length} 条记录</span></div>
 <div class="table-scroll"><table class="data-table report-data-table"><thead><tr>${fields.map(f=>`<th data-field-key="${esc(f.key)}" ${f.literalLabel?'data-literal-label':''} title="${esc(f.description)}">${esc(f.name)}</th>`).join('')}${children.length?'<th class="sticky-action">关联记录</th>':''}</tr></thead><tbody>${rows.map(r=>`<tr data-record-key="${esc(r._recordKey)}">${fields.map(f=>`<td>${cell(f,r)}</td>`).join('')}${children.length?`<td class="sticky-action report-related-links">${children.map(c=>reportRelatedLink(link,c,materialIndex,r,inputIndex)).join('')}</td>`:''}</tr>`).join('')||`<tr><td colspan="${fields.length+(children.length?1:0)}" class="empty">暂无符合条件或可关联的记录</td></tr>`}</tbody></table></div>
 ${pagination(records.length,view,'report',key)}`;
}

function reportTemperatureChart(t,materialIndex,parentPath=[],inputIndex){const f=reportVisibleFields(t).find(f=>f.key==='temperature'),time=reportVisibleFields(t).find(f=>f.key==='collectTime')||reportVisibleFields(t).find(f=>f.key==='created');if(!f||!time)return '';const rows=reportRecords(t,materialIndex,parentPath,inputIndex).slice(0,8),values=rows.map(r=>parseFloat(r.values[f.key])).filter(Number.isFinite);if(!values.length)return '';const min=Math.min(...values)-1,max=Math.max(...values)+1;const points=values.map((v,i)=>[50+i*680/Math.max(1,values.length-1),145-(v-min)/(max-min)*120]);return `<svg class="chart" viewBox="0 0 760 180" role="img" aria-label="${esc(t.name)}演示温度曲线"><path d="M50 25H730 M50 85H730 M50 145H730" stroke="rgba(144,147,153,.2)"/><text x="4" y="30">${max.toFixed(1)}℃</text><text x="4" y="150">${min.toFixed(1)}℃</text><polyline points="${points.map(p=>p.join(',')).join(' ')}" stroke="#008042" stroke-width="2" fill="none"/><text x="50" y="174">${esc(rows[0].values[time.key])}</text><text x="580" y="174">${esc(rows[rows.length-1].values[time.key])}</text></svg>`}
function reportSectionTables(link){
 if(link.name==='央厨加工')return link.tables.filter(t=>!t.parent);
 return isInlineReportLink(link)?link.tables:link.tables.filter(t=>!t.parent);
}
const reportAnchorChildren=new Set(['stb_testResult','stb_testResultFile','stb_mfrQualInfo','stb_hasTempRecord',
 'stb_tempRouteRecord','stb_tempRecord','stb_routeRecord','stb_shippingManagement','stb_storeRsecvRecord',
 'stb_materialReceipt','stb_productionProcess','stb_materialInputSummary','ftb_productionInspection']);
function reportNavigation(link,sections,materialIndex){
 const anchors=link.tables.filter(t=>sections.includes(t)||reportAnchorChildren.has(t.sourceTableId||t.id));
 const labels={tb_distRecord:'物流配送',stb_materialReceipt:'原料收货'};
 return `<nav class="report-nav" aria-label="${esc(link.name)}信息定位"><div class="report-nav-caption">${esc(link.name)}</div>${anchors.map(t=>{
  const name=labels[t.id]||t.name;
  return `<button class="${t.parent?'report-nav-child':''}" data-act="report-anchor" data-num="${link.tables.indexOf(t)}" data-material="${materialIndex}" title="${esc(name)}">${esc(name)}</button>`;
 }).join('')}</nav>`;
}
function jumpToReportSection(index,materialIndex){
 const link=reportLinks()[state.stage],table=link.tables[index];
 const section=document.getElementById(`report-table-${materialIndex}-${index}`);
 const parent=link.tables.find(t=>t.id===table?.parent);
 const parentSection=parent&&document.getElementById(`report-table-${materialIndex}-${link.tables.indexOf(parent)}`);
 const target=section||parentSection;
 if(!target)return;
 const details=target.closest('details');
 if(details)details.open=true;
 const related=!section&&$$('[data-act="report-related"]',target).find(anchor=>anchor.dataset.table===table.id);
 (related||target).scrollIntoView({behavior:'smooth',block:related?'center':'start',inline:'nearest'});
 if(related)related.focus({preventScroll:true});
}
function reportSectionHTML(link,t,m,inputIndex){
 const records=reportTableRecords(link,t,m,[],inputIndex);
 const singleRoute=isReverseReport()&&t.id==='stb_routeRecord',inline=isInlineReportLink(link)&&!t.parent&&(!t.sourceTableId||records.length<=1);
 let body;
 if(!records.length&&(inline||singleRoute))body='<div class="empty">暂无可关联的演示记录</div>';
 else if(singleRoute)body=deliveryRouteMapHTML(link,m,records[0])+reportInfoHTML(t,records[0]);
 else if(inline){
  const relatedFields=t.id==='tb_kitchenProduction'?reportNestedTables(link,t).map(child=>`<div class="info-item" data-related-table="${esc(child.id)}"><label>${esc(child.name)}</label><div class="value">${reportRelatedLink(link,child,m,records[0],inputIndex)}</div></div>`).join(''):'';
  body=reportInfoHTML(t,records[0],relatedFields);
 }
 else body=`<div class="report-table-body">${reportTemperatureChart(t,m,reportInlinePaths(link,t,m,inputIndex)[0]||[],inputIndex)}${reportDataTable(link,t,m,[],inputIndex)}</div>`;
 return `<section id="report-table-${m}-${link.tables.indexOf(t)}" class="report-source-section" data-report-table="${esc(t.id)}"><div class="report-source-heading"><h3>${esc(t.name)}</h3><span class="muted">${records.length} 条记录 · ${reportVisibleFields(t).length} 个字段</span></div>${body}</section>`;
}

function reportChildOverlayHTML(o){
 const link=reportLinks().find(l=>l.id===o.linkId),t=link?.tables.find(t=>t.id===o.tableId);if(!t)return '<div class="empty">关联记录不存在</div>';
 const parent=link.tables.find(t=>t.id===o.parent),path=o.parentPath||[];
 return `<p class="report-context">${esc(link.name)} / ${esc(parent?.name||'关联记录')} 第 ${(path.at(-1)||0)+1} 条 / ${esc(t.name)}<br><span class="muted">仅展示当前选中记录的关联数据</span></p>${reportTemperatureChart(t,o.material,path,o.inputIndex)}${reportDataTable(link,t,o.material,path,o.inputIndex)}`;
}

function dishWarehouseStageTitle(link){
 return reportWarehouseStageNames.has(link.name)?(link.upstream?'央厨加工前':'央厨加工后')+' · '+link.name:link.name;
}
function dishMaterialHasStage(report,material,link){
 return !(report._key===maodouDishReportKey&&maodouMaterialsWithoutKitchen.has(material?.code)
  &&(link.id==='央厨加工环节'||link.upstream));
}
function dishReportMaterialOverview(report,links,materials,selectedIndex,view){
 const valid=value=>value!=null&&!['','—','未接入'].includes(String(value).trim());
 const statusLabel=hasRecord=>hasRecord?'有环节记录':'暂无环节记录';
 const status=hasRecord=>{
  const label=statusLabel(hasRecord);
  return `<span class="dish-stage-status ${hasRecord?'available':''}" data-stage-record="${hasRecord}" role="img" aria-label="${label}" title="${label}">${hasRecord?'✓':'–'}</span>`;
 };
 const switchAttrs=i=>`data-num="${i}" aria-pressed="${i===selectedIndex}" aria-controls="dish-report-detail"`;
 const display=materials.map((material,i)=>{
  const source=material.sourceReport;
  const production=[source['原料生产日期'],source['生产日期']].find(valid)||'—';
  const stages=links.map(link=>dishMaterialHasStage(report,material,link)&&link.tables.filter(t=>!t.parent)
   .some(table=>reportRecords(table,i).some(record=>Object.values(record.values).some(valid))));
  return {material,production,code:source['溯源报告编码']||'—',stages};
 });
 const rows=display.map(({material,production,code,stages},i)=>{
  return `<tr class="${i===selectedIndex?'dish-material-active':''}">
   <th scope="row">${btn(material.name||material.code,'dish-report-material','text dish-material-pick',switchAttrs(i))}
    <div class="muted code">${esc(material.code)}${valid(material.batch)?' · '+esc(material.batch):''}</div></th>
   <td><div>报告编码 <span class="code">${esc(code)}</span></div><div class="muted">生产日期 ${esc(production)}</div></td>
   ${stages.map(hasRecord=>`<td class="dish-stage-cell">${status(hasRecord)}</td>`).join('')}</tr>`;
 }).join('');
 return `<section class="panel dish-report-materials" aria-label="菜品构成原料报告">
  <details class="dish-report-matrix" data-dish-report-key="${esc(view.key)}" ${view.open?'open':''}>
   <summary><span class="dish-matrix-heading">菜品构成 · 原料报告</span><span class="status">${materials.length} 条</span></summary>
   ${rows?`<div class="table-scroll dish-matrix-scroll"><table class="data-table dish-matrix" aria-label="原料溯源环节总览">
    <thead><tr><th scope="col">原料信息</th><th scope="col">报告信息</th>${links.map(link=>`<th scope="col" class="dish-stage-cell" title="${esc(dishWarehouseStageTitle(link))}">${esc(link.name)}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody></table></div>`:'<p class="empty">暂无关联原料报告</p>'}
  </details>
  ${rows?`<div class="dish-material-tabs" role="group" aria-label="切换原料明细">${materials.map((material,i)=>{
   const duplicated=materials.some((other,j)=>i!==j&&other.name===material.name);
   const label=(material.name||material.code)+(duplicated?' · '+(material.batch||material.sourceReport['溯源报告编码']):'');
   return btn(label,'dish-report-material',`dish-material-tab ${i===selectedIndex?'primary':'plain'}`,switchAttrs(i));
  }).join('')}</div>`:''}
 </section>`;
}
function materialReportTabs(materials,selectedIndex,heading,panelId,showBatch){
 return `<section class="panel report-material-tabs">${heading?`<strong>${esc(heading)}</strong>`:''}
 <div role="tablist" aria-label="${esc(heading||'原料')}">${materials.map((material,index)=>{
  const selected=index===selectedIndex;
  const batch=showBatch&&materials.some((other,i)=>i!==index&&other.code===material.code)?` · ${material.batch}`:'';
  return btn(`${material.name} · ${material.code}${batch}`,'report-material-switch',selected?'primary':'plain',
   `id="report-material-tab-${index}" type="button" role="tab" data-num="${index}" aria-selected="${selected}" aria-controls="${panelId}" tabindex="${selected?0:-1}"`);
 }).join('')}</div></section>`;
}
function reverseWarehouseMaterials(sourceIndex=0){
 return kitchenWarehouseSource(sourceIndex).inputs.map(input=>({name:input.itemName==='—'?input.itemCode:input.itemName,code:input.itemCode,batch:input.rawMaterialBatchCode}));
}
function dishSourceIndex(materials){return Math.max(0,materials.findIndex(item=>item.sourceReport._key===state.dishReportView.materialKey))}
function reportStageBarHTML(stages,dishReport){
 const selected=stages.findIndex(({index})=>index===state.stage);
 const previous=stages[selected-1]?.index,next=stages[selected+1]?.index;
 return `<div class="stage-bar report-stage-bar">
 ${btn('‹','stage-prev','',`aria-label="上一环节" data-num="${previous??state.stage}" ${previous==null?'disabled':''}`)}
 ${stages.map(({link,index})=>`<button class="stage-button ${state.stage===index?'active':''}" data-act="stage" data-num="${index}" data-report-link="${esc(link.id)}" aria-pressed="${state.stage===index}" ${dishReport?`title="${esc(dishWarehouseStageTitle(link))}"`:''}><span class="stage-number">${index+1}</span><span class="report-stage-label">${esc(link.name)}</span></button>`).join('')}
 ${btn('›','stage-next','',`aria-label="下一环节" data-num="${next??state.stage}" ${next==null?'disabled':''}`)}
 </div>`;
}
function reportHTML(p,r){
 const links=reportLinks(p),materials=reportMaterials(p,r);
 const dishReport=p.id==='reverse',forwardReport=p.id==='forward';
 const reportKey=String(r._key||r['溯源报告编码']||state.index);
 if(dishReport&&state.dishReportView?.key!==reportKey)state.dishReportView={key:reportKey,open:true,inputIndexes:new Map()};
 if(forwardReport&&state.forwardReportView?.key!==reportKey)state.forwardReportView={key:reportKey};
 if(p.singleStoreReceipt&&state.reverseMaterialView?.key!==reportKey)state.reverseMaterialView={key:reportKey};
 const dishView=dishReport?state.dishReportView:null;
 const sourceIndex=dishReport?dishSourceIndex(materials):0;
 const source=dishReport?materials[sourceIndex]?.sourceReport:null;
 const stages=links.map((link,index)=>({link,index}))
  .filter(({link})=>!dishReport||dishMaterialHasStage(r,materials[sourceIndex],link));
 state.stage=Math.max(0,Math.min(state.stage,links.length-1));
 if(!stages.some(({index})=>index===state.stage))state.stage=stages[0].index;
 const current=links[state.stage],mainTables=reportSectionTables(current);
 const forwardOutputs=forwardReport&&!current.upstream,reverseInputs=isReverseReport(p)&&current.upstream&&(!dishReport||source);
 const splitMaterials=forwardOutputs?forwardReportProducts(r):reverseInputs?reverseWarehouseMaterials(sourceIndex):[];
 const tabs=splitMaterials.length?splitMaterials:dishReport?materials.slice(sourceIndex,sourceIndex+1):materials;
 const selectedInput=dishReport?dishView.inputIndexes.get(source?._key):state.reverseMaterialView?.inputIndex;
 const selectedIndex=forwardOutputs?Math.max(0,tabs.findIndex(product=>product.code===state.forwardReportView.productCode)):
  reverseInputs?Math.min(selectedInput||0,Math.max(0,tabs.length-1)):0;
 const dataIndex=dishReport?sourceIndex:selectedIndex;
 const activeMaterial=tabs[selectedIndex];
 const inputIndex=dishReport&&reverseInputs&&splitMaterials.length?selectedIndex:undefined;
 const detailId=dishReport?'dish-report-detail':'material-report-detail';
 const sourceTrace=r._sourceTrace||source?._sourceTrace;
 const overviewFields=[...(p.reportDetailColumns||p.columns),...(p.detailFields||[])].filter(f=>!f.listOnly&&!['操作','溯源报告'].includes(f.name));
 const overviewRow={...r};
 if(['forward','material-reverse'].includes(p.id))overviewFields.splice(3,0,{name:'供应商资质'});
 if(p.id==='forward'){
  overviewFields.splice(overviewFields.findIndex(f=>f.name==='报告生成时间'),0,{name:'仓储收货时间'});
  const receipt=links.find(l=>l.name==='仓储入库'&&!l.upstream)?.tables.find(t=>!t.parent);
  overviewRow['仓储收货时间']=r['仓储收货时间']|| (receipt?reportRecords(receipt)[0]?.values.checkInAt:'—');
 }
 return headingHTML(p,p.name+'详情',`${p.id==='forward'?'正向追溯 · 原料到门店':p.singleStoreReceipt?'逆向追溯 · 当前门店收货原料到来源':'逆向追溯 · 菜品到来源'} · 报告编码 ${r['溯源报告编码']}`,ibtn('返回','back','back','plain'))+
 reportSummaryHTML(overviewFields,overviewRow)+materialReverseReceiptHTML(p,r)+(sourceTrace?'<p class="note">本报告根据演示收货明细的原料编码和批次匹配生产订单。未匹配到演示记录的环节留空。</p>':current.upstream?'<p class="note">央厨原料仓储记录为演示数据，按生产订单投料批次展示。</p>':'')+
 (dishReport?dishReportMaterialOverview(r,links,materials,sourceIndex,dishView):'')+
 reportStageBarHTML(stages,dishReport)+
 (tabs.length?materialReportTabs(tabs,selectedIndex,forwardOutputs?'原料':'',detailId,!p.singleStoreReceipt):'')+
 `<div class="report-body" id="${detailId}" ${tabs.length?`role="tabpanel" aria-labelledby="report-material-tab-${selectedIndex}"`:''}>${activeMaterial?reportNavigation(current,mainTables,dataIndex):''}<div class="report-item">${activeMaterial?`<details open class="report-material"><summary>${esc(activeMaterial.name)} · ${esc(activeMaterial.code)}<span class="muted">${esc(activeMaterial.batch)}</span></summary><div class="report-section">${source?`<p class="report-context">来源逆向报告：${esc(source['溯源报告编码'])}</p>`:''}${mainTables.map(t=>reportSectionHTML(current,t,dataIndex,inputIndex)).join('')}</div></details>`:'<div class="empty">暂无关联原料逆向报告</div>'}</div></div>`;
}

function readTemplateRouteContext(){try{const raw=new URLSearchParams(location.search).get('templateContext');const ctx=raw?JSON.parse(raw.replace(/蛋品出库/g,'牧场出库')):null;return ctx&&typeof ctx==='object'&&['dish-template-detail','material-template','supplier-template','link'].includes(ctx.page)?ctx:null}catch{return null}}
function overviewDishTemplates(p){return Array.from({length:6},(_,i)=>({'_key':'dish-template-'+i,'模板编码':'DT20260928'+String(i+1).padStart(4,'0'),'模板名称':dishNames[i]+'溯源模板','菜品编码':'60000'+i,'菜品名称':dishNames[i],'溯源菜品范围':dishNames[i]+' - 60000'+i,'模板说明':'门店收货与存储环节配置','模板状态':i===5?'禁用':'启用','状态':i===5?'禁用':'启用','最后更新时间':'2026-09-28 09:00:00','创建时间':'2026-09-28 09:00:00','创建人':'食安管理员','版本号':'V1.0','_stages':[{name:'门店阶段',links:['门店收货','门店存储']}]}))}
function overviewIsActive(r){return /^(启用|开启|生效中)$/.test(r?.['状态']||r?.['模板状态']||'')}
function overviewLatestTemplate(id,predicate){const p=PAGES.find(p=>p.id===id);return records(p).filter(r=>overviewIsActive(r)&&predicate(r)).sort((a,b)=>String(b['最后更新时间']||b['创建时间']||'').localeCompare(String(a['最后更新时间']||a['创建时间']||''))||String(b['版本号']||'').localeCompare(String(a['版本号']||''),undefined,{numeric:true}))[0]||null}
function overviewDefaultStages(type){return type==='dish'?[{name:'门店阶段',links:['门店收货','门店存储']}]:type==='supplier'?[{name:'农牧阶段',links:['农场养殖','牧场出库']}]:[{name:'门店阶段',links:['门店存储','门店收货']},{name:'配送阶段',links:['门店配送']},{name:'仓储阶段',links:['大仓出库','大仓存储','到货验收']}]}
function overviewNode(type,name,code,material,template){
 const target=type==='dish'?'dish-template-detail':type==='supplier'?'supplier-template':'material-template';
 let stages=template?structuredClone(template._stages||overviewDefaultStages(type)):[];
 if(template&&type!=='dish'){
  const links=templateDirectionalLinks(stages.flatMap(stage=>stage.links));
  let index=0;
  stages=stages.map(stage=>({...stage,links:stage.links.map(()=>links[index++])}));
 }
 return {type,name,code,material,template,target,stages,active:!!template};
}
function overviewGraph(r){
 const n=Math.max(0,Number(String(r['菜品编码']||'600000').slice(-1))%6);
 const dishCode=r['菜品编码']||'60000'+n,dishName=r['菜品名称']||dishNames[n];
 const dish=overviewNode('dish',dishName,dishCode,null,overviewLatestTemplate('dish-template-detail',t=>t['菜品编码']===dishCode));
 const mapping=[[0,2],[1],[0,4],[0,2],[2,4],[0,2,3]],indices=r._bomMaterials||mapping[n];
 const materialPage=PAGES.find(p=>p.id==='material-template'),supplierPage=PAGES.find(p=>p.id==='supplier-template');
 const materialMatch=(p,t,code)=>templateAssociationRows(p,t,'原料').some(item=>String(item.code)===code);
 const branches=indices.map(i=>{
  const material={name:materialNames[i],code:'10000'+i};
  const template=overviewLatestTemplate(materialPage.id,t=>materialMatch(materialPage,t,material.code));
  const node=overviewNode('material',material.name,material.code,material,template);
  const candidates=records(supplierPage).filter(t=>materialMatch(supplierPage,t,material.code));
  const supplierMap=new Map();
  candidates.forEach(t=>templateAssociationRows(supplierPage,t,'供应商').forEach(({code,name})=>{
   if(!supplierMap.has(String(code)))supplierMap.set(String(code),name);
  }));
  const suppliers=[...supplierMap].map(([code,name])=>overviewNode('supplier',name,code,material,
   overviewLatestTemplate(supplierPage.id,t=>materialMatch(supplierPage,t,material.code)
    &&templateAssociationRows(supplierPage,t,'供应商').some(item=>String(item.code)===code))));
  return {node,suppliers,height:Math.max(150,suppliers.length*96+40)};
 });
 return {dish,branches,materialTemplateCount:branches.filter(b=>b.node.active).length,
  supplierTemplateCount:branches.reduce((total,b)=>total+b.suppliers.filter(n=>n.active).length,0)};
}
function overviewTemplateContext(node,mode=node.active?'detail':'new'){return {overviewIndex:state.index,page:node.target,mode,index:node.template?records(PAGES.find(p=>p.id===node.target)).indexOf(node.template):0,templateCode:node.template?.['模板编码']||'',entityType:node.type,entityName:node.name,entityCode:node.code,materialName:node.material?.name||'',materialCode:node.material?.code||'',stages:node.active?node.stages:overviewDefaultStages(node.type)}}
function overviewContextHref(ctx){const url=new URL(location.href);url.searchParams.set('templateContext',JSON.stringify(ctx));url.hash=ctx.page+'/'+ctx.mode+'/'+(ctx.index||0);return url.href}
function overviewNameHTML(node,root=false){const href=overviewContextHref(overviewTemplateContext(node));const name=`${esc(node.name)}${root?' · '+esc(node.code):''}`;return `<div class="tree-entity ${root?'tree-entity-root':''} ${node.active?'':'tree-entity-missing'}">${node.active?`<a class="tree-entity-name" href="${esc(href)}" target="_blank" rel="noopener" title="查看 ${esc(node.name)} 溯源模板">${name}</a>`:`<span class="tree-entity-name" tabindex="0">${name}</span>`}<small>${node.active?esc(node.template['版本号']||'V1.0')+' · 已启用':'未配置启用模板'}</small><div class="tree-entity-actions"><a class="tree-template-action" href="${esc(href)}" target="_blank" rel="noopener">${node.active?'查看溯源模板':'创建溯源模板'} ↗</a></div></div>`}
function overviewRingModel(name,type,version='V1.0'){const normal=name.replace('储存','存储'),pageLink=PAGES.find(p=>p.id==='link'),known=records(pageLink).filter(r=>overviewIsActive(r)&&r['环节名称']===normal&&r['版本号']===version&&r['环节类型']==={dish:'菜品',material:'原料',supplier:'供应商'}[type]).sort((a,b)=>String(b['版本号']).localeCompare(String(a['版本号']),undefined,{numeric:true}))[0];let hash=0;for(const ch of normal+type+version)hash=(hash*31+ch.charCodeAt(0))>>>0;return {name:normal,type:{dish:'菜品',material:'原料',supplier:'供应商'}[type],version:known?.['版本号']||version,code:known?.['环节编码']||'TL'+String(hash).padStart(10,'0'),record:known||null}}
function overviewStagesHTML(node){if(!node.active)return '<div class="tree-stage-empty">配置模板后展示环节</div>';return `<div class="tree-stages">${node.stages.flatMap(stage=>stage.links.map((name,i)=>{const ring=overviewRingModel(typeof name==='string'?name:name.name,node.type,typeof name==='string'?'V1.0':name.version||'V1.0'),ctx={overviewIndex:state.index,page:'link',mode:'detail',index:ring.record?records(PAGES.find(p=>p.id==='link')).indexOf(ring.record):0,ringName:ring.name,ringType:ring.type,ringVersion:ring.version,ringCode:ring.code,stageName:stage.name,templateCode:node.template['模板编码'],virtual:!ring.record},id='ring-'+state.overviewRings.length;state.overviewRings.push({...ring,id,stageName:stage.name,templateCode:node.template['模板编码']});return `<a class="tree-stage" href="${esc(overviewContextHref(ctx))}" target="_blank" rel="noopener" data-overview-ring="${id}" aria-label="查看${esc(ring.name)}环节详情"><span>${esc(ring.name)}</span><span class="ring-role-tags">${templateRoleTags(name)}</span></a>`})).join('')}</div>`}
function overviewHTML(p,r){const graph=overviewGraph(r);state.overviewRings=[];const height=graph.branches.reduce((sum,b)=>sum+b.height,0),rootWidth=390,branchX=rootWidth+24;let y=0;const middles=graph.branches.map(b=>{const mid=y+b.height/2;y+=b.height;return mid}),paths=[`M174 ${height/2}H${branchX}`,`M${branchX} ${middles[0]||0}V${middles[middles.length-1]||0}`,...middles.map(mid=>`M${branchX} ${mid}H${branchX+24}`)];const tree=`<div class="tree-scroll"><div class="template-tree" style="--tree-height:${height}px"><svg class="tree-connectors" viewBox="0 0 438 ${height}" aria-hidden="true"><path d="${paths.join(' ')}"/></svg><div class="tree-dish-lane">${overviewNameHTML(graph.dish,true)}</div><div class="tree-material-list">${graph.branches.map(branch=>`<div class="tree-material-branch" style="height:${branch.height}px"><div class="tree-material-lane"><div class="tree-material-title">${overviewNameHTML(branch.node)}</div>${overviewStagesHTML(branch.node)}</div><div class="tree-supplier-list">${branch.suppliers.map(supplier=>`<div class="tree-supplier-lane">${overviewNameHTML(supplier)}${overviewStagesHTML(supplier)}</div>`).join('')}<a class="tree-add-supplier" href="${esc(overviewContextHref({...overviewTemplateContext(overviewNode('supplier','', '',branch.node.material,null),'new')}))}" target="_blank" rel="noopener">＋ 新增供应商模板</a></div></div>`).join('')}</div></div></div>`;const info={'菜品编码':graph.dish.code,'菜品名称':graph.dish.name,'关联原料模板':graph.materialTemplateCount,'关联供应商模板':graph.supplierTemplateCount};
 return headingHTML(p,'关联溯源模板','查看当前菜品关联的模板及各模板中的环节信息',ibtn('返回','back','back','plain'))+panel('基础信息总览',infoHTML(Object.keys(info).map(name=>({name})),info))+panel('关联溯源模板',`<div class="tree-legend"><span><i class="tree-key active"></i>已配置启用模板</span><span><i class="tree-key missing"></i>未配置启用模板</span>${Object.keys(templateRoleLabels).map(templateRoleTag).join('')}<span class="right muted">标签来自对应模板；点击名称或环节查看详情</span></div>${tree}`);
}
function overviewContextRecord(p,ctx){if(ctx.page!==p.id)return null;if(p.id!=='link'){const selected=records(p).find(r=>r['模板编码']===ctx.templateCode);return selected||null}const known=records(p).find(r=>r['环节编码']===ctx.ringCode&&r['环节名称']===ctx.ringName);if(known)return known;
 const source=REPORT_MODEL.links.find(l=>l.name===({到货验收:'大仓入库',大仓存储:'大仓存储',大仓出库:'大仓出库',门店配送:'物流配送',门店收货:'门店收货'}[ctx.ringName]||ctx.ringName)),fields=source?.tables.find(t=>t.type.startsWith('1-'))?.fields.filter(f=>f.visible)||[];
 const record={'_key':'context-'+ctx.ringCode,'环节编码':ctx.ringCode,'环节名称':ctx.ringName,'环节说明':ctx.ringName+'环节的信息配置','环节适用类型':ctx.ringType,'环节类型':ctx.ringType,'环节状态':'启用','状态':'启用','创建时间':'2026-09-28 09:00:00','最后更新时间':'2026-09-28 09:00:00','版本号':ctx.ringVersion,'表英文名':source?.tables[0]?.id||'store_storage','表中文名':ctx.ringName,'_fields':fields.map((f,i)=>({'排序':i+1,'字段名':f.name,'字段英文名':f.key,'字段采集说明':f.description,'字段属性':f.attribute,'是否必填':f.required?'是':'否','是否可编辑':'否','字段类型':f.dataType,'列表显示':f.showLevel.startsWith('3-')?'是':'否','支持筛选':f.search?'是':'否','现场采集':'否','是否为主键':f.isPrimary?'是':'否'})),'_info':source?source.tables.filter(t=>!t.type.startsWith('1-')).map(t=>t.name.replace(/主表|子表|孙表/g,'')):['库存地点温度记录']};
 if(!fields.length&&ctx.ringName==='门店存储')record._fields=['门店编码','库存地点编码','设备编码','记录时间','记录温度'].map((name,i)=>({'排序':i+1,'字段名':name,'字段英文名':['store_code','storage_location_code','device_code','record_time','temperature'][i],'字段属性':'input','是否可编辑':'否','是否必填':'是','字段类型':i===4?'数字':'单行文本'}));return record;
}
function overviewApplyEditorContext(p,e){const ctx=state.routeContext;if(!ctx||ctx.page!==p.id)return;const values=e.values;if(p.kind==='template'){if(!e.isNew){if(!values['溯源原料范围']||values['溯源原料范围']==='—')values['溯源原料范围']=(ctx.materialName||ctx.entityName)+' - '+(ctx.materialCode||ctx.entityCode);if(ctx.entityType==='supplier'&&(!values['供应商范围']||values['供应商范围']==='—'))values['供应商范围']=ctx.entityName+' - '+ctx.entityCode;}if(e.isNew){values['模板名称']=ctx.entityName?ctx.entityName+'溯源模板':'';values['模板说明']='';values['状态']='草稿';values['模板状态']='启用';values['溯源菜品范围']=ctx.entityType==='dish'?ctx.entityName+' - '+ctx.entityCode:values['溯源菜品范围'];values['菜品编码']=ctx.entityType==='dish'?ctx.entityCode:values['菜品编码'];values['菜品名称']=ctx.entityType==='dish'?ctx.entityName:values['菜品名称'];values['溯源原料范围']=ctx.entityType==='material'?ctx.entityName+' - '+ctx.entityCode:ctx.materialName+' - '+ctx.materialCode;values['原料编码']=ctx.materialCode||ctx.entityCode;values['原料名称']=ctx.materialName||ctx.entityName;if(ctx.entityType==='supplier'){values['供应商编码']=ctx.entityCode;values['供应商名称']=ctx.entityName;values['供应商范围']=ctx.entityName||'';}}state.stageDraft=structuredClone(values._stages||ctx.stages||overviewDefaultStages(ctx.entityType));}}
function overviewShowRingTooltip(anchor){const ring=state.overviewRings?.find(r=>r.id===anchor.dataset.overviewRing);if(!ring)return;let tooltip=$('#overview-ring-tooltip');if(!tooltip){tooltip=document.createElement('div');tooltip.id='overview-ring-tooltip';tooltip.className='tree-ring-tooltip';tooltip.setAttribute('role','tooltip');document.body.appendChild(tooltip)}tooltip.innerHTML=`<strong>${esc(ring.name)}</strong><dl><dt>环节编码</dt><dd class="code">${esc(ring.code)}</dd><dt>适用类型</dt><dd>${esc(ring.type)}</dd><dt>版本号</dt><dd>${esc(ring.version)}</dd><dt>关联模板</dt><dd class="code">${esc(ring.templateCode)}</dd></dl><div class="muted">点击查看环节详情 ↗</div>`;tooltip.hidden=false;const rect=anchor.getBoundingClientRect(),width=284;tooltip.style.left=Math.max(10,Math.min(rect.left,window.innerWidth-width-10))+'px';const h=tooltip.offsetHeight||230;tooltip.style.top=(rect.bottom+h+12<window.innerHeight?rect.bottom+8:Math.max(10,rect.top-h-8))+'px';applyDisplayTerms(tooltip);anchor.setAttribute('aria-describedby','overview-ring-tooltip')}
function overviewHideRingTooltip(){const tooltip=$('#overview-ring-tooltip');if(tooltip)tooltip.hidden=true;}

function detailHTML(p,r){
 if(p.listOnly||p.id==='inspection'&&r?.['提交状态']!=='通过')return listHTML(p);
 if(p.kind==='report')return reportHTML(p,r);
 if(p.kind==='overview')return overviewHTML(p,r);
 if(p.kind==='consumer-report')return headingHTML(p,'消费者溯源报告详情','查看公开信息与熔断情况',ibtn('返回','back','back','plain'))+`<div class="tabs">${consumerVisibleMaterials(r).map(m=>btn(m.name,'public-material',`tab ${consumerPreviewMaterial()?.code===m.code?'active':''}`,`data-code="${esc(m.code)}"`)).join('')}</div>`+generalDetail(p,r)+consumerReportHTML();
 if(['template','link','alert','consumer','consumer-link'].includes(p.kind))return editorHTML(p,r,false);
 return headingHTML(p,p.name+'详情','',ibtn('返回','back','back','plain'))+generalDetail(p,r);
}
function shell(content){const p=page();return `<header class="topbar"><div class="brand"><div><div class="brand-logo">老乡鸡</div><small>产品溯源系统</small></div></div><span class="top-title">食品安全 · 全链路溯源</span><div class="top-right"><span class="prototype-tag">原型演示</span><span class="avatar">丁</span><span class="user-name">食安管理员</span></div></header><aside class="sidebar"><div class="nav-caption">溯源数据中台</div><div class="nav-search"><input id="nav-query" placeholder="搜索菜单" aria-label="搜索菜单" value="${esc(state.navQuery)}"></div>${groups.map((g,i)=>`<div class="nav-group ${state.openGroups.has(g)||state.navQuery?'open':''}"><button class="nav-heading ${p.group===g?'active':''}" data-act="nav-group" data-group="${esc(g)}">${icon(groupIcons[i])}<span>${esc(g)}</span><span class="chevron">${state.openGroups.has(g)?'⌃':'⌄'}</span></button><div class="nav-items">${PAGES.filter(x=>!x.hiddenFromMenu&&x.group===g&&(!state.navQuery||matchesDisplayText(x.name,state.navQuery,false,x))).map(x=>`<button class="nav-item ${x.id===p.id?'selected':''}" data-act="nav" data-page="${x.id}">${esc(x.name)}</button>`).join('')}</div></div>`).join('')}<div class="nav-footer">老乡鸡产品溯源系统<br>原型 V1.0 · ${PAGES.filter(p=>!p.hiddenFromMenu).length} 个业务菜单</div></aside><main><div class="workspace-bar"><span>溯源中台</span><span> / </span><span>${esc(p.group)}</span><span> / </span><span class="current">${esc(p.name)}</span><span class="right">${btn('恢复演示数据','reset-data','text')}</span></div><div class="content">${content}</div></main>`}
function render(){
 const matrix=$('.dish-report-matrix');
 const materialTabScroll=$('.report-material-tabs [role=tablist]')?.scrollLeft||0;
 if(matrix&&state.dishReportView?.key===matrix.dataset.dishReportKey){
  state.dishReportView.open=matrix.open;
  state.dishReportView.scroll=$('.dish-matrix-scroll',matrix)?.scrollTop||0;
 }
 state.reportExports=new Map();const sidebarScroll=$('.sidebar')?.scrollTop??state.sidebarScroll??0;const stageScroll=$('.report-stage-bar')?.scrollLeft??0;overviewHideRingTooltip();const p=page(),mode=(location.hash.split('/')[1]||'');$('#app').innerHTML=shell(reportDisplayHTML(mode==='detail'?detailHTML(p,row()):mode==='new'?editorHTML(p,{},true):listHTML(p)));state.sidebarScroll=sidebarScroll;$('.sidebar').scrollTop=sidebarScroll;const stageBar=$('.report-stage-bar');if(stageBar)stageBar.scrollLeft=stageScroll;const matrixScroll=$('.dish-matrix-scroll');if(matrixScroll)matrixScroll.scrollTop=state.dishReportView.scroll||0;
 const materialTabs=$('.report-material-tabs [role=tablist]');
 applyDisplayTerms($('#app'),p);
 if(materialTabs)materialTabs.scrollLeft=materialTabScroll;
 if(state.overlay)renderOverlay();else $('#overlay-root').innerHTML='';labelControls();startDeliveryRouteAnimation();
}
function labelControls(){
 $$('.field,.alert-field').forEach((f,i)=>{const l=$('label',f),c=$('input:not([type=hidden]),select,textarea,button[role=switch]',f);if(l&&c){if(!c.id)c.id='control-'+i;l.htmlFor=c.id;if(c.getAttribute('role')==='switch')c.setAttribute('aria-label',l.textContent)}});
 const selectPage=$('[data-public-select-page]'),selectable=$$('[data-public-key]:not(:disabled)');
 if(selectPage)selectPage.indeterminate=selectable.some(el=>el.checked)&&!selectable.every(el=>el.checked);
} 
function navigate(id,mode='',index=0){overviewHideRingTooltip();state.routeContext=null;if(id!==state.page){state.closedSelection=new Set();state.filters={};state.expanded=false;state.pageNo=1;state.tab=0;state.stage=0;state.editor=null;state.detailTables.clear();}state.overlay=null;state.page=id;state.index=index;if(mode==='detail'&&page().singleStoreReceipt)state.stage=0;state.openGroups.add(page().group);location.hash=id+(mode?'/'+mode+'/'+index:'');render();window.scrollTo(0,0)}
window.addEventListener('hashchange',()=>{const [id,mode,index]=location.hash.slice(1).split('/');if(PAGES.some(p=>p.id===id)){state.page=id;state.index=Number(index)||0;if(mode==='detail'&&page().singleStoreReceipt)state.stage=0;state.openGroups.add(page().group);render()}});
function initEditor(p,r,isNew){const key=p.id+'-'+(isNew?'new':state.index);if(state.editor?.key!==key){state.editor={key,isNew,values:{...r},readOnly:!isNew&&p.kind==='link'};state.conditions=r._conditions?structuredClone(r._conditions):[{link:'大仓存储',object:'温度记录',field:'记录温度',operator:'大于',value:'-18'}];state.stageDraft=r._stages?structuredClone(r._stages):overviewDefaultStages(p.id==='supplier-template'?'supplier':p.id==='dish-template-detail'?'dish':'material');state.components=r._components?structuredClone(r._components):p.kind==='consumer'?defaultConsumerComponents():[{type:'动态信息块1',title:'到货验收',config:{}},{type:'温度',title:'食材存放',config:{}},{type:'资质报告',title:'资质报告',config:{}}];state.componentIndex=0;if(p.kind==='link'&&!isNew&&!state.editor.values._fields){state.editor.values._fields=['收货记录编码','物料编码','采集温度'].map((n,i)=>({'排序':String(i+1),'字段名':n,'字段英文名':['receipt_id','material_code','temperature'][i],'字段采集说明':i===0?'系统自动生成，不可编辑':'来源系统同步','字段属性':'input','是否可编辑':'否','是否必填':'是','字段类型':i===2?'数字':'单行文本','长度限制':i===2?'10':'100','单位':i===2?'℃':'—','列表显示':'是','支持筛选':'是','现场采集':'否','是否为主键':i===0?'是':'否','是否唯一索引':i===0?'是':'否','ETL表达式':'源字段映射'}))}if(isNew){state.editor.values['配置状态']='启用';state.editor.values['模板状态']='启用';state.editor.values['环节状态']='启用';state.editor.values['告警时间']='00:00-24:00';state.editor.values['告警频率']='不限制';state.editor.values['用户组类型']='按角色'}overviewApplyEditorContext(p,state.editor);if(p.kind==='template')templateFlatDraft(p);if(p.kind==='alert')state.conditions=state.conditions.map(({stage,...condition})=>condition)}}
function formHTML(fields,values,readOnly=false){return `<form id="editor-form" class="form-grid">${fields.map(f=>{const conditionalStyle=page().id==='alert-group'&&((f.name==='告警用户'&&(values['用户组类型']||'按角色')!=='按用户')||(f.name==='告警角色'&&values['用户组类型']==='按用户'))?'display:none':'';const userRoleField=page().id==='user'&&f.name==='角色';const ro=readOnly||(!state.editor?.isNew&&['模板编码','配置编码','环节编码','创建时间','创建人','版本号','菜品名称'].includes(f.name));return `<div class="field ${userRoleField||/说明|备注/.test(f.name)?'wide':''}" style="${conditionalStyle}"><label>${!ro&&(f.required||/^(模板名称|环节名称|配置名称|门店名称|库存地点名称|角色名称|角色编码|告警级别名称|告警用户组名称|文档名称)$/.test(f.name))?'<span class="required">*</span>':''}${esc(f.name)}</label>${userRoleField?userRoleFieldHTML(values,ro):control(f,values[f.name]||'',ro,'form')}${f.note?`<div class="note">${esc(f.note).slice(0,160)}</div>`:''}</div>`}).join('')}</form>`}
function editorHTML(p,r,isNew){
 initEditor(p,r,isNew);const e=state.editor,editable=isNew||!e.readOnly;
 const title=(isNew?'新增':'详情 · ')+p.name;
 const top=headingHTML(p,title,isNew?(hasTemplateCoverage(p)?'存草稿后可在列表配置模板覆盖范围':'填写配置后保存或提交'):'当前版本 '+(r['版本号']||r['最新版本']||'V1.0'),ibtn('返回','back','back','plain'));
 if(p.kind==='template')return top+panel('模板基本信息',formHTML(p.form,e.values))+templateBuilder(p)+editorFooter(p);
 if(p.kind==='link')return top+panel('环节基本信息',formHTML(p.form,e.values,e.readOnly),!isNew&&!state.routeContext?.virtual?switchHTML(r['状态']==='启用','link-toggle'):'')+linkBuilder(p,e.readOnly)+editorFooter(p);
 if(p.kind==='alert')return top+alertConfigurationHTML(e.values)+editorFooter(p);
 if(p.kind==='consumer')return top+consumerBasicForm(e.values,isNew)+consumerTraceEditor()+editorFooter(p);
 if(p.kind==='consumer-link')return top+panel('基础信息',formHTML(p.form,e.values))+consumerBuilder()+editorFooter(p);
 return top+panel('基本信息',formHTML(p.form.length?p.form:p.columns.filter(f=>f.name!=='操作'),e.values))+editorFooter(p);
}
function editorFooter(p){if(p.kind==='link'&&state.editor.readOnly)return `<div class="bottom-actions">${btn('返回','back','plain')}<span class="right muted">已发布环节仅允许切换启停状态</span></div>`;return `<div class="bottom-actions">${btn(['consumer','consumer-link'].includes(p.kind)?'保存':p.kind==='template'?(templateEditable()?'存草稿':'保存'):p.kind==='link'?'存草稿':'保存','save-editor','primary')}${['consumer','consumer-link'].includes(p.kind)?btn('发布','publish-editor','primary'):['template','link','alert'].includes(p.kind)?btn('提交','publish-editor','primary'):''}${btn('取消','back','plain')}<span class="right muted">${p.id==='consumer'?'':['consumer','consumer-link'].includes(p.kind)?btn('页面预览','consumer-preview','plain')+btn('预览链路','chain-preview','text'):p.kind==='template'?'已发布结构保留历史版本':''}</span></div>`}
function templateType(p=page()){return p.id==='supplier-template'?'供应商':p.id==='dish-template-detail'?'菜品':'原料'}
function templateAssociationLabel(p=page()){return p.id==='supplier-template'?'供应商':'原料'}
function templateEditable(){return !!state.editor&&(state.editor.isNew||state.editor.values['状态']==='草稿')}
function templateNormalName(name){return String(name||'').replace('大仓储存','大仓存储')}
function templateNormalizeLink(value,p=page()){const raw=typeof value==='string'?{name:value}:value,name=templateNormalName(raw.name),version=raw.version||'V1.0',type=raw.type||templateType(p);const kind={菜品:'dish',原料:'material',供应商:'supplier'}[type],ring=overviewRingModel(name,kind,version);return {...raw,name,version,type,code:raw.code||ring.code,id:name+'|'+version+'|'+type,description:raw.description||ring.record?.['环节说明']||name+'环节的采集信息',updated:raw.updated||ring.record?.['最后更新时间']||'2026-09-28 09:00:00'}}
function templateSourceTables(ref){const aliases={到货验收:'大仓入库',大仓储存:'大仓存储',门店配送:'物流配送',供应商加工:'央厨加工',供应商出库:'牧场出库',雏鸡入栏:'农场养殖',养殖日报:'农场养殖'},source=REPORT_MODEL.links.find(l=>l.name===(aliases[ref.name]||ref.name));if(source){if(ref.name==='养殖日报'){const root=source.tables.find(t=>t.id==='stb_breedingDaily');return [{...root,type:'1-主表',parent:null},...source.tables.filter(t=>t.parent===root.id)]}return source.tables;}
 if(ref.name==='门店存储'){const field=(name,key,attribute='文本')=>({name,key,attribute,dataType:attribute==='日期'?'6-日期':'1-字符串',visible:true,required:true,isPrimary:false,search:false});return [{id:'tb_storeStorage',name:'库存地点信息',type:'1-主表',parent:null,fields:[field('安装门店','storeCode'),field('安装库存地点','storageLocationCode'),field('安装位置详情','locationDescription'),field('门店编码','storeCodeId')]},{id:'stb_storeStorageTemperature',name:'库存地点温度记录',type:'2-子表',parent:'tb_storeStorage',fields:[field('记录时间','recordTime','日期'),field('记录温度','temperature'),field('设备编码','deviceCode')]}]}
 const p=PAGES.find(p=>p.id==='link'),r=records(p).find(r=>r['环节编码']===ref.code);return [{id:ref.code+'_main',name:ref.name+'信息',type:'1-主表',parent:null,fields:(r?._fields||[]).map(f=>({name:f['字段名'],key:f['字段英文名'],attribute:f['字段属性'],dataType:f['字段类型'],visible:true,required:f['是否必填']==='是',isPrimary:f['是否为主键']==='是',structure:f}))}];}
function templateLinkCatalog(p=page()){const type=templateType(p),catalog=new Map();const active=records(PAGES.find(p=>p.id==='link')).filter(r=>overviewIsActive(r)&&r['环节类型']===type).sort((a,b)=>String(b['最后更新时间']).localeCompare(String(a['最后更新时间'])));active.forEach(r=>{const ref=templateNormalizeLink({name:r['环节名称'],version:r['版本号'],code:r['环节编码'],type,description:r['环节说明'],updated:r['最后更新时间']},p);if(!catalog.has(ref.id))catalog.set(ref.id,ref)});
 const names=type==='供应商'?['农场养殖','养殖日报','牧场出库','央厨加工','供应商加工','供应商出库']:type==='菜品'?['门店收货','门店存储','门店配送','到货验收','大仓存储','大仓出库']:['到货验收','大仓存储','大仓出库','央厨加工','门店配送','门店收货','门店存储','农场养殖','牧场出库'];
 names.forEach(name=>{const ref=templateNormalizeLink({name,version:'V1.0',type},p);if(!catalog.has(ref.id))catalog.set(ref.id,ref)});(state.stageDraft||[]).flatMap(s=>s.links).forEach(raw=>{const ref=templateNormalizeLink(raw,p);if(!catalog.has(ref.id))catalog.set(ref.id,ref)});return [...catalog.values()].sort((a,b)=>b.updated.localeCompare(a.updated)||a.name.localeCompare(b.name,'zh-CN')||b.version.localeCompare(a.version,undefined,{numeric:true}));}
function templateMasterAssociations(kind){const p=PAGES.find(p=>p.id===(kind==='供应商'?'supplier':'material'));const map=new Map();records(p).forEach(r=>{const code=r[kind==='供应商'?'SAP供应商编码':'原料编码'],name=r[kind==='供应商'?'供应商名称':'原料名称'];if(code&&!map.has(code))map.set(code,{code,name})});return [...map.values()];}
function hasTemplateCoverage(p){
 return ['material-template','supplier-template'].includes(p.id);
}
function templateRowActions(p,index){
 return hasTemplateCoverage(p)&&records(p)[index]?.['状态']!=='草稿'
  ?p.uiActions.filter(action=>action!=='删除'):p.uiActions;
}
function templateAssociationRows(p,values,kind=templateAssociationLabel(p)){
 if(p.id==='dish-template-detail')return overviewGraph(values).branches.map(({node})=>({code:node.code,name:node.name}));
 const supplier=kind==='供应商';
 const saved=values[supplier?'_associatedSuppliers':'_associatedMaterials'];
 if(Array.isArray(saved))return saved;
 const catalog=templateMasterAssociations(kind);
 const scope=String(values[supplier?'供应商范围':'溯源原料范围']||'');
 const names=catalog.filter(item=>item.name&&scope.includes(item.name));
 const codes=catalog.filter(item=>scope.includes(item.code));
 if(codes.length||names.length)return codes.length?codes:names;
 const raw=values[supplier?'供应商编码':'原料编码'];
 const direct=Array.isArray(raw)?raw:[raw];
 return direct.filter(code=>code&&code!=='—').map(code=>catalog.find(item=>String(item.code)===String(code))||
  {code,name:values[supplier?'供应商名称':'原料名称']||'—'});
}
function templateScopeValues(p,materials,supplier){
 const values={
  _associatedMaterials:materials,
  '原料编码':materials.length>1?materials.map(item=>String(item.code)):String(materials[0]?.code||'—'),
  '原料名称':materials.length>1?materials.map(item=>item.name):materials[0]?.name||'—',
  '溯源原料范围':materials.map(item=>item.name+' - '+item.code).join('，')
 };
 if(p.id==='supplier-template')Object.assign(values,{
  _associatedSuppliers:supplier?[supplier]:[],
  '供应商编码':String(supplier?.code||'—'),'供应商名称':supplier?.name||'—',
  '供应商范围':supplier?supplier.name+' - '+supplier.code:''
 });
 return values;
}
function templateScopeError(p,r,key,previous=null){
 const materials=templateAssociationRows(p,r,'原料');
 const bySupplier=p.id==='supplier-template';
 const suppliers=bySupplier?templateAssociationRows(p,r,'供应商'):[];
 if(!materials.length)return '请先在列表的「模板覆盖范围」选择原料';
 if(bySupplier&&suppliers.length!==1)return '请在「模板覆盖范围」选择一家供应商';
 const materialCodes=items=>[...new Set(items.map(item=>String(item.code)))].sort();
 const codes=materialCodes(materials);
 const supplierCode=String(suppliers[0]?.code||'');
 const oldCodes=previous?materialCodes(templateAssociationRows(p,previous,'原料')):[];
 const sameSupplier=record=>templateAssociationRows(p,record,'供应商').some(item=>String(item.code)===supplierCode);
 const newSupplierMaterials=bySupplier&&previous&&sameSupplier(previous)?codes.filter(code=>!oldCodes.includes(code)):codes;
 if(!bySupplier&&JSON.stringify(codes)===JSON.stringify(oldCodes))return '';
 const conflict=records(p).some(other=>{
  if(other._key===key||other['状态']!=='启用')return false;
  const otherCodes=materialCodes(templateAssociationRows(p,other,'原料'));
  return bySupplier?sameSupplier(other)&&otherCodes.some(code=>newSupplierMaterials.includes(code))
   :JSON.stringify(otherCodes)===JSON.stringify(codes);
 });
 return conflict?'所选覆盖范围已有启用模板，请调整覆盖范围':'';
}
function openTemplateCoverage(p,record){
 const saved=templateAssociationRows(p,record,'原料');
 const materials=new Map([...templateMasterAssociations('原料'),...saved].map(item=>[String(item.code),item]));
 const dishes=new Map(records(PAGES.find(menu=>menu.id==='dish')).filter(dish=>!dish._dishTraceCardSample).map(dish=>[String(dish['成品编码']),dish]));
 const groups=[...dishes].map(([code,dish])=>({code,name:dish['成品名称'],
  materials:[...new Set(dishMaterialRelations(dish).map(item=>String(item.code)))].filter(code=>materials.has(code))}));
 const groupedMaterials=new Set(groups.flatMap(group=>group.materials));
 const standalone=[...materials.keys()].filter(code=>!groupedMaterials.has(code));
 if(standalone.length)groups.push({code:'',name:'未关联菜品',materials:standalone});
 const savedSuppliers=p.id==='supplier-template'?templateAssociationRows(p,record,'供应商'):[];
 const suppliers=p.id==='supplier-template'?[...new Map([...templateMasterAssociations('供应商'),...savedSuppliers]
  .map(item=>[String(item.code),item])).values()]:[];
 const preferred=savedSuppliers.find(item=>String(item.code)===String(record['供应商编码']));
 const supplier=String((preferred||(savedSuppliers.length===1?savedSuppliers[0]:null))?.code||'');
 openOverlay('模板覆盖范围','',btn('取消','close-overlay','plain')+btn('保存','coverage-save','primary'),
  'dialog template-dialog template-coverage-dialog','template-coverage',{
   rowKey:record._key,templateName:record['模板名称'],templateCode:record['模板编码'],
   materials,groups,suppliers,supplier,withSupplier:p.id==='supplier-template',
   selected:new Set(saved.map(item=>String(item.code))),openGroups:null,error:''
  });
}
function templateCoverageHTML(o){
 const available=o.materials.size-o.selected.size;
 const renderList=(title,side,count)=>`<section class="coverage-panel">
  <div class="section-title">${title}<span class="right muted">${count} 种原料</span></div>
  <div class="coverage-options" data-coverage-panel="${side}">${o.groups.map((group,index)=>{
   const selected=side==='selected';
   const codes=group.materials.filter(code=>o.selected.has(code)===selected);
   if(selected&&!codes.length)return '';
   const key=side+':'+group.code;
   const open=o.openGroups?o.openGroups.has(key):index===0||selected;
   return `<details class="coverage-dish-group" data-coverage-group="${esc(key)}" ${open?'open':''}>
    <summary><span class="coverage-dish-name">${esc(group.name)} ${group.code?`<small class="muted">${esc(group.code)}</small>`:''}</span>
     <span class="muted coverage-dish-count">${codes.length} / ${group.materials.length}</span></summary>
    <div class="coverage-leaves">
     ${!selected&&group.code&&group.materials.length?`<div class="coverage-group-actions">${btn('全选','coverage-select-dish','text',`data-dish="${esc(group.code)}"`)}${btn('反选','coverage-invert-dish','text',`data-dish="${esc(group.code)}"`)}</div>`:''}
     ${codes.map(code=>{
      const item=o.materials.get(code);
      return `<label><input type="checkbox" data-coverage-${side} value="${esc(code)}"><span>${esc(item.name||'名称未提供')} <small class="muted">${esc(code)}</small></span></label>`;
     }).join('')||'<p class="muted">暂无可选原料</p>'}
    </div></details>`;
  }).join('')||'<p class="muted">暂无原料</p>'}</div></section>`;
 return `<p class="note">${esc(o.templateName)} · ${esc(o.templateCode)}</p>
  ${o.withSupplier?`<div class="sub-filter coverage-filters"><label for="coverage-supplier">供应商</label><select id="coverage-supplier"><option value="">请选择一家供应商</option>
   ${o.suppliers.map(item=>`<option value="${esc(item.code)}" ${String(item.code)===o.supplier?'selected':''}>${esc(item.name)}（${esc(item.code)}）</option>`).join('')}</select></div>`:''}
  <p class="note">展开菜品查看关联原料。同一原料可出现在多个菜品下，按原料编码统计。</p>
  <div class="coverage-transfer">
   ${renderList('可选原料','available',available)}
   <div class="coverage-transfer-actions">
    ${btn('加入已选 →','coverage-add','plain',available?'':'disabled')}
    ${btn('← 移出已选','coverage-remove','plain',o.selected.size?'':'disabled')}
   </div>
   ${renderList('已选原料','selected',o.selected.size)}
  </div><p class="error" id="template-coverage-error" role="alert">${esc(o.error)}</p>`;
}
function changeCoverageSelection(action,o,dishCode){
 if(action==='coverage-add'||action==='coverage-remove'){
  const side=action==='coverage-add'?'available':'selected';
  const marked=$$(`[data-coverage-${side}]:checked`,$('#overlay-root'));
  if(!marked.length)return;
  marked.forEach(input=>action==='coverage-add'?o.selected.add(input.value):o.selected.delete(input.value));
 }else{
  const group=o.groups.find(item=>item.code===dishCode);
  if(!group)return;
  for(const code of group.materials){
   if(action==='coverage-invert-dish'&&o.selected.has(code))o.selected.delete(code);
   else o.selected.add(code);
  }
 }
 o.error='';
 const paneScroll=new Map($$('[data-coverage-panel]').map(el=>[el.dataset.coveragePanel,el.scrollTop]));
 const existingGroups=new Set($$('[data-coverage-group]').map(el=>el.dataset.coverageGroup));
 o.openGroups=new Set($$('[data-coverage-group][open]').map(el=>el.dataset.coverageGroup));
 for(const group of o.groups){
  const key='selected:'+group.code;
  if(group.materials.some(code=>o.selected.has(code))&&!existingGroups.has(key))o.openGroups.add(key);
 }
 renderOverlay();
 $$('[data-coverage-panel]').forEach(el=>el.scrollTop=paneScroll.get(el.dataset.coveragePanel)||0);
}
function commitTemplateRows(p,updated,message){
 const next={...dataStore,[p.id]:updated};
 try{localStorage.setItem('lxj-prototype-v1',JSON.stringify(next));}
 catch{toast('浏览器保存失败，请重试');return false;}
 dataStore=next;state.editor=null;closeOverlay();render();toast(message);
 return true;
}
function saveTemplateCoverage(p,o){
 const rows=records(p),previous=rows.find(record=>record._key===o.rowKey);
 if(!previous){toast('模板已不存在');return;}
 const supplier=o.suppliers.find(item=>String(item.code)===o.supplier);
 const materials=[...o.selected].map(code=>o.materials.get(code));
 const updated={...previous,...templateScopeValues(p,materials,supplier)};
 const error=previous['状态']==='启用'?templateScopeError(p,updated,previous._key,previous):'';
 if(error){o.error=error;$('#template-coverage-error').textContent=displayTerms(error);return;}
 updated['最后更新时间']=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
 commitTemplateRows(p,rows.map(record=>record===previous?updated:record),'模板覆盖范围已保存');
}
function openTemplateDelete(record){
 if(record?.['状态']!=='草稿')return;
 openOverlay('删除草稿模板',`<p>确认删除「${esc(record['模板名称'])}」（${esc(record['模板编码'])}）的草稿？</p>`,
  btn('取消','close-overlay','plain')+btn('删除','template-draft-delete','danger'),'dialog','template-delete',{rowKey:record._key});
}
function deleteTemplateDraft(p,o){
 const rows=records(p),record=rows.find(item=>item._key===o.rowKey);
 if(record?.['状态']!=='草稿'){toast('该模板当前不可删除');return;}
 state.templateChoice=null;
 commitTemplateRows(p,rows.filter(item=>item!==record),'草稿模板已删除');
}
function templateRelatedObjects(ref,p=page()){const found=new Map();records(p).filter(overviewIsActive).forEach(r=>{const stages=r._stages||overviewDefaultStages(p.id==='supplier-template'?'supplier':p.id==='dish-template-detail'?'dish':'material');if(stages.some(s=>s.links.some(raw=>templateNormalizeLink(raw,p).id===ref.id)))templateAssociationRows(p,r).forEach(x=>found.set(x.code,x))});return [...found.values()];}
const templateRoleLabels={start:'正向溯源开始环节',end:'逆向溯源开始环节',optionalForward:'正向溯源非必要环节',optionalReverse:'逆向溯源非必要环节'};
const templateRoleShortLabels={start:'正向开始',end:'逆向开始',optionalForward:'正向非必要',optionalReverse:'逆向非必要'};
const templateRoleFields={start:'traceStart',end:'traceEnd',optionalForward:'traceOptionalForward',optionalReverse:'traceOptionalReverse'};
const templateOptionalStarts={optionalForward:'start',optionalReverse:'end'};
const templateRoleConflict='同一方向的开始环节不能设为非必要环节';

function templateDirectionalLinks(links){
 let updated=links;
 for(const [role,start] of Object.entries(templateOptionalStarts)){
  const field=templateRoleFields[role];
  const fromLegacy=ref=>ref[field]===undefined&&(ref.traceOptional??ref.skippable)===true;
  if(!updated.some(fromLegacy))continue;
  const selected=updated.some(ref=>ref[field]!==undefined)?-1:updated.findIndex(ref=>fromLegacy(ref)&&!ref[templateRoleFields[start]]);
  updated=updated.map((ref,index)=>fromLegacy(ref)?{...ref,[field]:index===selected}:ref);
 }
 return updated;
}
function templateRoleTag(role){
 return `<span class="ring-role-tag ring-role-${templateOptionalStarts[role]?'optional':role}">${templateRoleShortLabels[role]}</span>`;
}
function templateRoleTags(ref){
 return Object.keys(templateRoleLabels).filter(role=>ref[templateRoleFields[role]]===true).map(templateRoleTag).join('');
}
function templateRoleBlocked(ref,role){
 const related=templateOptionalStarts[role]||(role==='start'?'optionalForward':'optionalReverse');
 return ref[templateRoleFields[related]]===true;
}
function templateRoleControls(ref,k){
 return Object.entries(templateRoleLabels).map(([role,label])=>{
  const single=!!templateOptionalStarts[role],checked=ref[templateRoleFields[role]]===true;
  const disabled=templateRoleBlocked(ref,role);
  const clear=single&&checked?btn('清除','template-role-clear','text',`type="button" data-role="${role}" data-num="${k}" aria-label="清除${label}"`):'';
  return `<td><label class="ring-role-choice"><input ${single?`type="radio" name="template-${role}" value="${k}"`:'type="checkbox"'} data-template-role="${role}" data-link-index="${k}" aria-label="${esc(ref.name)}：${label}" ${checked?'checked':''} ${disabled?'disabled':''}><span>${templateRoleShortLabels[role]}</span></label>${clear}</td>`;
 }).join('');
}
function validateTemplateRoles(){
 const links=state.stageDraft[0].links;
 for(const [role,start] of Object.entries(templateOptionalStarts)){
  const selected=links.filter(ref=>ref[templateRoleFields[role]]===true);
  if(selected.length>1){toast(templateRoleLabels[role]+'最多选择一个');return false;}
  if(selected.some(ref=>ref[templateRoleFields[start]]===true)){toast(templateRoleConflict);return false;}
 }
 return true;
}
function setTemplateRole(role,index,checked){
 if(!hasTemplateCoverage(page()))return;
 const links=state.stageDraft[0]?.links,field=templateRoleFields[role];
 if(!field||!links?.[index])return;
 if(checked&&templateRoleBlocked(links[index],role)){toast(templateRoleConflict);return;}
 rememberEditor();
 if(checked&&templateOptionalStarts[role])links.forEach((ref,k)=>{if(k!==index&&ref[field]===true)links[k]={...ref,[field]:false};});
 const ref=links[index];
 links[index]={...(typeof ref==='string'?{name:ref}:ref),[field]:checked};
 const tableScroll=$('.template-stage-table').parentElement.scrollLeft,scroll=window.scrollY;
 render();
 $('.template-stage-table').parentElement.scrollLeft=tableScroll;
 $(`[data-template-role="${role}"][data-link-index="${index}"]`)?.focus({preventScroll:true});
 window.scrollTo(0,scroll);
}
document.addEventListener('change',e=>{
 const c=e.target.closest('[data-template-role]');
 if(c)setTemplateRole(c.dataset.templateRole,Number(c.dataset.linkIndex),c.checked);
});
function templateFlatDraft(p){
 const links=(state.stageDraft||[]).flatMap(group=>group.links||[]);
 state.stageDraft=[{links:hasTemplateCoverage(p)?templateDirectionalLinks(links):links}];
 return state.stageDraft[0].links;
}
function templateBuilder(p){
 const links=templateFlatDraft(p),i=0,readonly=!templateEditable(),label=templateAssociationLabel(p),rolesEnabled=hasTemplateCoverage(p);
 return panel('溯源环节配置',`${rolesEnabled?`<div class="template-role-note"><span>每个方向可选择一个非必要环节。${templateRoleConflict}。保存后同步到关联溯源模板总览。</span></div>`:''}
 <div class="table-toolbar"><strong>环节列表</strong><span class="muted">共 ${links.length} 个环节</span><span class="right">${btn('环节导入','import-links','primary','data-num="0"')}${rolesEnabled?'':btn('配置覆盖范围','scope','text')}</span></div>
 <div class="table-scroll"><table class="data-table template-stage-table"><thead><tr><th>排序</th><th>环节名称</th><th>版本号</th><th>环节主表</th><th>子表总数</th><th>关联${label}</th>${rolesEnabled?Object.values(templateRoleLabels).map(name=>`<th>${name}</th>`).join(''):''}${readonly?'':'<th>操作</th>'}</tr></thead><tbody>${links.map((raw,k)=>{const ref=templateNormalizeLink(raw,p),tables=templateSourceTables(ref),main=tables.find(t=>t.type.startsWith('1-')),children=tables.filter(t=>!t.type.startsWith('1-'));return `<tr><td>${k+1}</td><td>${esc(ref.name)}<div class="ring-role-tags">${templateRoleTags(ref)}</div></td><td>${esc(ref.version)}</td><td>${btn(main?.name.replace(/主表$/,'')||'查看主表','template-main-table','text',`data-stage="${i}" data-num="${k}"`)}</td><td>${btn(String(children.length)+' 个子表','template-child-tables','text',`data-stage="${i}" data-num="${k}" ${children.length?'':'disabled'}`)}</td><td>${btn('关联'+label,'template-associations','text',`data-stage="${i}" data-num="${k}"`)}</td>${rolesEnabled?templateRoleControls(ref,k):''}${readonly?'':`<td>${btn('↑','link-up','text',`aria-label="上移环节" data-stage="${i}" data-num="${k}"`)}${btn('移除','link-remove','text',`data-stage="${i}" data-num="${k}"`)}</td>`}</tr>`}).join('')||`<tr><td colspan="${6+(rolesEnabled?Object.keys(templateRoleLabels).length:0)+(readonly?0:1)}" class="empty">暂无环节，请导入</td></tr>`}</tbody></table></div>`);
}
function templateOpenAssociations(stageIndex,linkIndex){rememberEditor();const label=templateAssociationLabel(),ref=templateNormalizeLink(state.stageDraft[stageIndex].links[linkIndex]),associated=new Map([...templateRelatedObjects(ref),...templateAssociationRows(page(),state.editor.values)].map(r=>[r.code,r]));openOverlay('关联'+label,'',btn('确定','close-overlay','primary'),'dialog template-dialog','template-associations',{kind:label,rows:[...associated.values()],codeQuery:'',nameQuery:'',pageNo:0,size:10});}
function templateAssociationModalHTML(o){const filtered=o.rows.filter(r=>(!o.codeQuery||r.code===o.codeQuery)&&(!o.nameQuery||matchesDisplayText(r.name,o.nameQuery)));return `<div class="template-modal-filter"><div class="field"><label>${o.kind}编码</label><input id="association-code" value="${esc(o.codeQuery)}" placeholder="请输入${o.kind}编码"></div><div class="field"><label>${o.kind}名称</label><input id="association-name" value="${esc(o.nameQuery)}" placeholder="请输入${o.kind}名称"></div>${btn('搜索','association-search','primary')}${btn('重置','association-reset','info')}</div><div class="table-scroll"><table class="data-table association-table"><thead><tr><th>关联编码</th><th>关联名称</th></tr></thead><tbody>${filtered.slice(o.pageNo*o.size,(o.pageNo+1)*o.size).map(r=>`<tr><td class="code">${esc(r.code)}</td><td>${esc(r.name)}</td></tr>`).join('')||'<tr><td colspan="2" class="empty">暂无关联记录</td></tr>'}</tbody></table></div>${templateModalPagination(filtered.length,o)}`;}
function templateModalPagination(total,o){const max=Math.max(1,Math.ceil(total/o.size));o.pageNo=Math.min(o.pageNo,max-1);return `<div class="pagination"><span class="total">共 ${total} 条记录</span><select aria-label="弹框每页条数" data-template-page-size><option value="10" ${o.size===10?'selected':''}>10条/页</option><option value="20" ${o.size===20?'selected':''}>20条/页</option><option value="50" ${o.size===50?'selected':''}>50条/页</option></select>${btn('‹','template-modal-prev','',o.pageNo===0?'disabled':'')}${Array.from({length:max},(_,i)=>btn(String(i+1),'template-modal-page',o.pageNo===i?'primary':'',`data-num="${i}"`)).join('')}${btn('›','template-modal-next','',o.pageNo>=max-1?'disabled':'')}<span>跳至</span><input type="number" min="1" max="${max}" value="${o.pageNo+1}" aria-label="弹框跳转页" data-template-jump><span>页</span></div>`;}
function templateOpenLinkImport(index){rememberEditor();const catalog=templateLinkCatalog(),selected=new Set(state.stageDraft[index].links.map(raw=>templateNormalizeLink(raw).id));openOverlay('环节导入','', '', 'dialog template-dialog template-import-dialog','template-link-import',{catalog,selected,stageIndex:index,kind:templateAssociationLabel(),objectQuery:'',linkQuery:'',pageNo:0,size:10,readonly:!templateEditable()});}
function templateImportFiltered(o){return o.catalog.filter(r=>(!o.linkQuery||matchesDisplayText(r.name,o.linkQuery))&&(!o.objectQuery||templateRelatedObjects(r).some(x=>matchesDisplayText(x.name,o.objectQuery)||x.code===o.objectQuery)));}
function templateImportModalHTML(o){const filtered=templateImportFiltered(o),max=Math.max(1,Math.ceil(filtered.length/o.size));o.pageNo=Math.min(o.pageNo,max-1);const rows=filtered.slice(o.pageNo*o.size,(o.pageNo+1)*o.size),checked=rows.filter(r=>o.selected.has(r.id)).length;return `<div class="template-modal-filter"><div class="field"><label>${o.kind}名称</label><input id="import-object-name" value="${esc(o.objectQuery)}" placeholder="请输入${o.kind}名称"></div><div class="field"><label>环节名称</label><input id="import-link-name" value="${esc(o.linkQuery)}" placeholder="请输入环节名称"></div>${btn('搜索','import-link-search','primary')}${btn('重置','import-link-reset','info')}</div><div class="table-scroll"><table class="data-table template-import-table"><thead><tr><th class="check"><input type="checkbox" aria-label="全选当前页环节" data-import-select-page ${checked===rows.length&&rows.length?'checked':''} ${checked>0&&checked<rows.length?'data-indeterminate="true"':''} ${o.readonly?'disabled':''}></th><th>环节名称</th><th>版本号</th><th>环节说明</th><th>关联${o.kind}</th></tr></thead><tbody>${rows.map(ref=>{const objects=templateRelatedObjects(ref).map(r=>r.name+'（'+r.code+'）').join('，');return `<tr><td class="check"><input type="checkbox" data-import-link-id="${esc(ref.id)}" aria-label="选择${esc(ref.name)} ${esc(ref.version)}" ${o.selected.has(ref.id)?'checked':''} ${o.readonly?'disabled':''}></td><td>${esc(ref.name)}</td><td>${esc(ref.version)}</td><td><span class="template-long-text">${esc(ref.description)}</span></td><td><span class="template-long-text" title="${esc(objects)}">${esc(objects||'暂无关联对象')}</span></td></tr>`}).join('')||'<tr><td colspan="5" class="empty">暂无符合条件的环节</td></tr>'}</tbody></table></div>${templateModalPagination(filtered.length,o)}`;}
function templateImportFooterHTML(o){return `<span class="template-selection-count">已选择 ${o.selected.size} 项 / 共 ${o.catalog.length} 项${o.readonly?' · 当前模板已发布':''}</span>${btn('取消','close-overlay','plain')}${btn('确定','links-save','primary')}`;}
function templateOpenTableStructure(stageIndex,linkIndex,childrenOnly=false){rememberEditor();const ref=templateNormalizeLink(state.stageDraft[stageIndex].links[linkIndex]),all=templateSourceTables(ref),tables=all.filter(t=>childrenOnly?!t.type.startsWith('1-'):t.type.startsWith('1-'));if(!tables.length){toast('当前环节暂无'+(childrenOnly?'子表':'主表'));return}openOverlay((childrenOnly?'子表结构':'主表结构')+' · '+ref.name,'',btn('确定','close-overlay','primary'),'dialog template-dialog template-structure-dialog','template-table-structure',{ref,tables,allTables:all,childrenOnly,selectedTable:tables[0].id});}
function templateStructureRows(t){const yes=v=>v?'是':'否';return t.fields.map((f,i)=>f.structure?{...f.structure,'排序':i+1}:({'排序':i+1,'字段名':f.name,'字段英文名':f.key,'字段采集说明':f.collectionInstruction||f.description||'','字段属性':f.attribute||'文本','是否可编辑':yes(f.editable),'是否必填':yes(f.required),'字段类型':f.dataType||'1-字符串','长度限制':f.length||'—','枚举项':'—','单位':/温度/.test(f.name)?'℃':'—','列表显示':yes((f.showLevel||'').startsWith('3-')),'支持筛选':yes(f.search),'筛选类型':f.searchType||'—','现场采集':yes(f.collectedOnSite),'填写校验':'—','是否为主键':yes(f.isPrimary),'是否唯一索引':yes(f.unique),'绑定内容函数':f.function||'—','函数类型':f.functionType||'—','数据字典类型':f.dictionary||'—','ETL表达式':f.etl||'—','是否可关联':yes(f.refKey),'是否分片字段':'—','是否可追溯':'—','是否影响按钮':yes(f.influenceButton),'按钮展示规则':f.buttonRule||'—','下拉展示规则':f.valueRule||'—','字段简称':f.simpleName||f.key}));}
function templateStructureModalHTML(o){const t=o.tables.find(t=>t.id===o.selectedTable)||o.tables[0],fields=PAGES.find(p=>p.id==='link').tabs[0].fields;const selector=o.childrenOnly?`<div class="template-child-list"><table class="data-table"><thead><tr><th>子表名称</th><th>字段数量</th><th>上级表</th><th>操作</th></tr></thead><tbody>${o.tables.map(table=>`<tr class="${table.id===t.id?'selected':''}"><td>${esc(table.name)}</td><td>${table.fields.length}</td><td>${esc(o.allTables.find(parent=>parent.id===table.parent)?.name||'—')}</td><td>${btn('查看结构','template-select-table','text',`data-table="${esc(table.id)}"`)}</td></tr>`).join('')}</tbody></table></div>`:'';return `${selector}<div class="template-table-metadata"><strong>${esc(t.name)}</strong><span class="code">${esc(t.id)}</span><span class="muted">${esc(o.ref.version)} · ${t.fields.length} 个字段</span></div>${t.fields.some(f=>f.key==='pendingFieldDefinition')?'<div class="notice">该表含待补充的字段占位定义，实际字段清单待确认。</div>':''}${t.fields.length?tableHTML(page(),templateStructureRows(t),fields):'<div class="empty">暂无字段结构定义</div>'}`;}
function linkBuilder(p,readonly){const t=p.tabs[0],rows=state.editor.values._fields||[];return panel('环节溯源主表',`<div class="table-toolbar">${ibtn('新增字段','field-add','plus','primary',readonly?'disabled':'')}${btn('导入字段','field-import','plain',readonly?'disabled':'')}<span class="muted">字段结构 ${readonly?'只读':'可配置'}</span></div>${tableHTML(p,rows,t.fields)}${readonly?'':`<div style="padding:16px">${btn('编辑字段','field-edit','plain')}</div>`}`)+panel('环节溯源信息',`<div class="table-toolbar">${ibtn('增加溯源信息','add-info','plus','primary',readonly?'disabled':'')}${btn('溯源信息管理','manage-info','plain',readonly?'disabled':'')}</div>${tableHTML(p,(state.editor.values._info||['收货记录','批检报告（随货）']).map((n,i)=>({'信息名':n,'表英文名':'trace_info_'+i,'采集端icon':state.editor.values['_upload-icon']?.[0]?.name||'未上传'})),p.tabs[1].fields)}`)}
function selectOpt(name,arr,value=''){return `<select data-setting="${esc(name)}">${arr.map(a=>`<option ${a===value?'selected':''}>${esc(a)}</option>`).join('')}</select>`}
function alertBuilder(){const type=state.editor.values['告警类型']||'告警条件累加';return panel('配置详情',`<div class="rule-builder"><div class="radio-line">${['告警条件累加','多告警值对比','全局告警条件'].map(x=>`<label><input type="radio" name="alert-mode" value="${x}" ${type===x?'checked':''}>${x}</label>`).join('')}</div>${type==='全局告警条件'?`<div class="form-grid"><div class="field"><label>全局告警条件</label>${selectOpt('global',['溯源必填字段为空','IOT设备异常','保质期不足','门店IOT设备温度超标'],state.editor.values._global)}</div><div class="field"><label>保质期不足阈值（%）</label><input type="number" data-setting="global-threshold" value="33" min="1" max="100"></div></div>`:`${state.conditions.map((c,i)=>`<div class="condition" data-num="${i}"><div class="form-grid" style="padding:15px 0"><div class="field"><label>告警环节</label>${conditionSelect('link',['到货验收','大仓存储','大仓出库','门店配送','门店收货','门店存储'],c.link,i)}</div><div class="field"><label>告警信息 / 对象</label>${conditionSelect('object',['温度记录','收货记录','质检单'],c.object,i)}</div><div class="field"><label>告警字段</label>${conditionSelect('field',['记录温度','采集时间','生产日期','整体数据集'],c.field,i)}</div></div><div class="rule-row"><span>条件 ${i+1}</span>${conditionSelect('operator',['大于','小于','等于','不等于','大于等于（≥）','小于等于（≤）','为空','不为空','包含','不包含'],c.operator,i)}<input data-cond="value" data-num="${i}" aria-label="告警值" value="${esc(c.value)}" placeholder="告警值"><span class="muted">${type==='多告警值对比'?'参与算法对比':'与其他条件为 AND'}</span>${btn('×','condition-delete','text',`data-num="${i}" aria-label="删除告警值"`)}</div></div>`).join('')}${type==='多告警值对比'?`<div class="rule-row"><span>告警值一</span>${selectOpt('math',['+','−','×','÷'])}<span>告警值二</span><input data-setting="comparison" aria-label="对比值" placeholder="对比值" value="0"></div>`:''}${ibtn('添加告警值','condition-add','plus','plain')}`}</div>`)}
function conditionSelect(key,opts,val,i){return `<select data-cond="${key}" data-num="${i}">${opts.map(o=>`<option ${o===val?'selected':''}>${esc(o)}</option>`).join('')}</select>`}
const componentTypes=['视频','轮播图','表格1','表格2','温度','动态信息块1','动态信息块2','资质报告','安全检测','模块标题','分割线','菜品图片',consumerChainType];
function phoneContent(c,i,preview=false){const cfg=c.config||{};let body='';
 if(c.type==='菜品图片')body=consumerDishImageHTML();
 else if(c.type==='温度')body=chartHTML();
 else if(c.type.startsWith('表格'))body=`<div class="muted">物料名称　生产日期</div><div>${esc(page().kind==='consumer-report'?consumerPreviewMaterial()?.name||'—':materialNames[0])}　2026-09-28</div>`;
 else if(c.type==='资质报告')body=`<div style="display:flex;gap:8px">${['检验报告','批检报告','动检票'].map(n=>`<div class="file-thumb">${icon('file')}<small>${n}</small></div>`).join('')}</div>`;
 else if(c.type==='视频')body='<div style="background:var(--info-light);padding:26px;text-align:center">▷ 视频预览</div>';
 else if(c.type==='轮播图')body='<div style="background:var(--light);padding:30px;text-align:center;color:var(--primary)">轮播图展示区域</div>';
 else if(c.type==='安全检测')body='<span class="status">验收合格</span><p class="muted">显示已配置的检测数据</p>';
 else if(c.type==='分割线')body='<hr style="border:0;border-top:1px solid var(--line)">';
 else if(c.type.startsWith('动态'))body=`<span class="status">验收合格</span>${page().kind==='consumer-report'?`<p>原料名称　${esc(consumerPreviewMaterial()?.name||'—')}</p>`:''}<p class="muted">原料来源　老乡鸡农牧<br>生产日期　2026-09-28</p>`;
 return `<div class="phone-card ${!preview&&state.componentIndex===i?'selected':''}" ${!preview?`draggable="true" data-component="${i}" data-act="component-select" data-num="${i}"`:''}>${cfg.showTitle==='否'?'':`<h4>${esc(cfg.title||c.title||c.type)}</h4>`}${body}${!preview?`<div class="tools">${btn('↑','component-up','text',`data-num="${i}" aria-label="上移组件"`)}${btn('↓','component-down','text',`data-num="${i}" aria-label="下移组件"`)}${btn('移除','component-remove','text',`data-num="${i}"`)}</div>`:''}</div>`;
}
function consumerBuilder(){return `<div class="editor-layout"><section class="panel"><div class="section-title">基础组件</div><div class="component-palette">${componentTypes.slice(0,-2).map((c,i)=>`<button draggable="true" data-palette="${i}" data-act="component-add" data-num="${i}">${icon(c==='温度'?'report':c==='资质报告'?'file':'template')}<br>${c}</button>`).join('')}</div><p class="note" style="padding:0 16px">点击或拖入预览区域添加；拖动组件或使用箭头调整顺序。</p></section><section class="panel"><div class="section-title">样式预览<span class="right muted">${state.components.length} 个组件</span></div><div class="phone" id="component-drop"><div class="phone-header">${esc(state.editor.values['菜品名称']||dishNames[0])}</div>${state.components.map((c,i)=>phoneContent(c,i)).join('')}${!state.components.length?'<p class="empty">添加展示组件</p>':''}</div></section><section class="panel"><div class="section-title">内容设置</div>${componentSettingsHTML()}</section></div>`}
function settingField(label,controlHTML){return `<div class="field"><label>${esc(label)}</label>${controlHTML}</div>`}
function settingInput(key,value='',type='text',extra=''){return `<input data-setting="${esc(key)}" type="${type}" value="${esc(value)}" ${extra}>`}
function componentSettingsHTML(){const c=state.components[state.componentIndex];if(!c)return '<div class="empty">选择一个展示组件</div>';const cfg=c.config||{},ty=c.type;
 if(page().kind==='consumer'&&ty===consumerChainType)return consumerChainSettings(c);
 let html=(page().kind==='consumer'?consumerComponentPlacement(c):'')+settingField('组件标题是否展示',selectOpt('showTitle',['是','否'],cfg.showTitle))+settingField('组件名称',`<input readonly value="${ty}">`)+settingField('组件标题',settingInput('title',cfg.title||c.title,'text','maxlength="8"'));
 if(ty==='视频')html+=settingField('排布方式',selectOpt('layout',['一行1列','一行2列'],cfg.layout))+settingField('视频（MP4，≤100MB）','<input type="file" data-upload="video" accept="video/mp4">')+settingField('封面图（≤1MB）','<input type="file" data-upload="cover" accept="image/*">');
 else if(ty==='轮播图')html+=settingField('轮播图（1～8张，345×345，单张≤500KB）','<input type="file" data-upload="carousel" accept="image/jpeg,image/png" multiple>');
 else if(ty==='模块标题')html+=settingField('文本大小',selectOpt('fontSize',['大','中','小'],cfg.fontSize))+settingField('文本位置',selectOpt('align',['靠左','居中'],cfg.align))+settingField('文本颜色',settingInput('color',cfg.color||'#008042','color'));
 else if(ty==='分割线')html+=settingField('线条宽度',selectOpt('lineWidth',['大','中','小'],cfg.lineWidth))+settingField('线条颜色',settingInput('color',cfg.color||'#909399','color'));
 else if(ty==='菜品图片')html+='<p class="note">使用菜品显示配置中的溯源详情图片。</p>';
 else if(ty==='安全检测')html+=settingField('SQL代码（只读）','<textarea readonly>SELECT approved_inspection FROM source_inspection WHERE receipt_id = :receipt_id</textarea>');
 else{
  const isConsumer=page().kind==='consumer';
  const sourceLinks=isConsumer?['央厨加工','仓储入库','仓储存储','仓储出库','物流配送','门店收货','门店存储']:['门店收货','门店存储','到货验收','大仓存储','生产加工'];
  const sourceLink=isConsumer?(cfg.link==='生产加工'?'央厨加工':traceStageName(cfg.link)):cfg.link;
  html+=settingField('环节名称',selectOpt('link',sourceLinks,sourceLink))+settingField('环节版本',selectOpt('version',['V1.0','V1.1'],cfg.version))+settingField('环节表',selectOpt('table',['收货记录','温度记录','质检单'],cfg.table));
  if(ty.startsWith('表格')||ty==='资质报告')html+=settingField('排布方式',selectOpt('layout',ty==='资质报告'?['1行3列','1行4列']:['1行2列','1行3列','1行4列'],cfg.layout));
  if(ty!=='资质报告')html+=settingField('展示数据行（1～20）',settingInput('rows',cfg.rows||10,'number','min="1" max="20"'));
  if(ty==='温度')html+=settingField('组件icon','<input type="file" data-upload="icon" accept="image/*">')+settingField('横轴 · 时间取值',selectOpt('xField',['采集时间','记录时间'],cfg.xField))+settingField('纵轴 · 温度取值',selectOpt('yField',['记录温度','实测温度'],cfg.yField))+settingField('冷冻原料',`<select data-setting="frozen" multiple>${materialNames.map(x=>`<option ${cfg.frozen?.includes(x)?'selected':''}>${x}</option>`).join('')}</select>`)+settingField('冷藏原料',`<select data-setting="chilled" multiple>${materialNames.map(x=>`<option ${cfg.chilled?.includes(x)?'selected':''}>${x}</option>`).join('')}</select>`)+settingField('冷冻温度范围（−100～100℃）',settingInput('frozenRange',cfg.frozenRange||'-24～-18'))+settingField('冷藏温度范围（−100～100℃）',settingInput('chilledRange',cfg.chilledRange||'0～8'))+settingField('有效数据行少于此数量时隐藏组件',settingInput('minRows',cfg.minRows||1,'number','min="1" max="19"'));
  else html+=ty.startsWith('动态')?settingField('组件标签',selectOpt('tag',ty==='动态信息块1'?['不展示','日配送达','验收合格']:['不展示'],cfg.tag))+settingField('组件icon','<input type="file" data-upload="icon" accept="image/*">'):'';
  if(ty!=='温度')html+=settingField('展示字段 / 字段取值',`<div class="scope-list">${(cfg.fields||['原料名称','生产日期','供应商']).map((n,i)=>`<div class="field"><input data-setting="displayField-${i}" value="${esc(n)}" aria-label="展示名称">${selectOpt('sourceField-'+i,['原料名称','生产日期','供应商','记录温度','发车时间','送达时间'],cfg['sourceField-'+i]||n)}</div>`).join('')}</div>`)+btn('添加展示字段','display-field-add','plain')+btn('添加合格样式字段','qualified-field-add','text');
  html+=settingField('默认熔断',`<p class="note">${ty==='温度'?'有效数据行不足时隐藏组件':ty==='动态信息块1'&&cfg.tag==='日配送达'?'配送时长大于24h或时间字段为空时熔断':ty==='动态信息块1'&&cfg.tag==='验收合格'?'收货日期或检测时间为空时熔断组件':'任意展示字段为空时隐藏该字段或数据行；有效数据不足时隐藏组件'}</p>`)+settingField('补充熔断规则',selectOpt('fuse',['关闭','开启'],cfg.fuse));
  if(cfg.fuse==='开启')html+=settingField('熔断类型',selectOpt('fuseMode',['熔断条件累加','多熔断值对比'],cfg.fuseMode))+settingField('是否对比',selectOpt('compare',['否','是'],cfg.compare))+settingField('对比值',selectOpt('compareTo',['服务器时间','生产日期','采集时间'],cfg.compareTo))+settingField('规则关系',selectOpt('logic',['AND','OR'],cfg.logic))+`<div>${(cfg.rules||[{field:'生产日期',op:'为空',val:''}]).map((r,i)=>`<div class="field"><label>熔断条件 ${i+1}</label>${selectOpt('fuseField-'+i,['生产日期','采集时间','记录温度','发车时间','送达时间'],r.field)}${selectOpt('fuseOp-'+i,['等于','不等于','为空','不为空','大于','小于','大于等于（≥）','小于等于（≤）','包含','不包含'],r.op)}${settingInput('fuseValue-'+i,r.val)}${btn('删除熔断条件','fuse-delete','text',`data-num="${i}"`)}</div>`).join('')}</div>`+btn('添加熔断条件','fuse-add','plain')+settingField('熔断动作',selectOpt('fuseAction',['隐藏字段','隐藏数据行','隐藏组件','显示暂无数据'],cfg.fuseAction));
 }
 if(page().kind==='consumer-link'){html+=settingField('组件名称（自定义）',settingInput('componentName',cfg.componentName||c.type))+settingField('组件类型',selectOpt('componentType',componentTypes,c.type))+settingField('是否审核',selectOpt('approval',['是','否'],cfg.approval))+settingField('属性',selectOpt('attribute',['字段','数据表'],cfg.attribute))+settingField('字段/表名称',selectOpt('fieldTable',['收货记录/物料编码','温度记录/记录温度','质检单/检验结论'],cfg.fieldTable))+settingField('路径',settingInput('path',cfg.path||'温度记录/记录温度'))+settingField('小程序展示字段',settingInput('consumerField',cfg.consumerField||'记录温度'))+settingField('展示名称',settingInput('displayName',cfg.displayName||'温度'))+settingField('是否熔断',selectOpt('isFuse',['ON','OFF'],cfg.isFuse))+settingField('熔断值',selectOpt('fuseValue',['记录温度','采集时间','生产日期'],cfg.fuseValue))+settingField('对比阶段',selectOpt('compareStage',['仓储','配送','门店'],cfg.compareStage))+settingField('对比环节',selectOpt('compareLink',['大仓存储','门店配送','门店存储'],cfg.compareLink))+settingField('对比对象',selectOpt('compareObject',['温度记录','收货记录'],cfg.compareObject))+settingField('对比值',settingInput('compareReference',cfg.compareReference||'0'))+settingField('熔断动作',selectOpt('fuseAction',['隐藏字段','隐藏组件','显示暂无数据'],cfg.fuseAction));}
 return `<div class="component-settings">${html}</div>`;
}
function consumerReportHTML(){if(row()['报告状态']==='已关闭')return panel('消费者展示状态','<div class="empty">此溯源报告已关闭，消费者不可查看。</div>');if(!consumerVisibleMaterials().length)return panel('消费者展示状态','<div class="empty">当前菜品暂无可向消费者展示的原料信息。</div>');const comps=row()._components||[{type:'动态信息块1',title:'原料来源'},{type:'温度',title:'食材存放'},{type:'资质报告',title:'检验凭证'}];return panel('消费者页面预览',`<div class="mobile-preview"><div class="phone"><div class="phone-header">${esc(row()['菜品名称']||dishNames[0])}</div>${consumerReportComponentsHTML(comps)}<p class="muted" style="text-align:center;font-size:11px">演示公开信息</p></div></div>`)+panel('熔断情况',tableHTML(page(),[{'组件名称':'配送温度','熔断字段':'记录温度','熔断条件':'有效数据行不足','熔断动作':'隐藏组件','实际值':'暂无已接入数据','配置版本':'V1.0'}],['组件名称','熔断字段','熔断条件','熔断动作','实际值','配置版本'].map(name=>({name}))))}
function openOverlay(title,body,footer='',type='dialog',task='',meta={}){state.overlay={title,body,footer,type,task,...meta};renderOverlay()}
function renderOverlay(){const o=state.overlay;if(!o)return;let body=o.task==='report-materials'?reportConstituentsHTML(o):o.task==='trace-definition'?traceDefinitionHTML(o):o.task==='material-batch'?materialBatchHTML(o):o.task==='report-qualifications'?reportQualificationHTML():o.task==='detail'?generalDetail(page(),row()):o.task==='production-inputs'?productionInputOverlayHTML(o):o.task==='warehouse-storage'?warehouseStorageHTML():o.task==='warehouse-mapping-temperature'?warehouseMappingTemperatureHTML(o):o.task==='report-child'?reportChildOverlayHTML(o):o.task==='template-coverage'?templateCoverageHTML(o):o.task==='template-associations'?templateAssociationModalHTML(o):o.task==='template-link-import'?templateImportModalHTML(o):o.task==='template-table-structure'?templateStructureModalHTML(o):o.body;const parent=o.returnOverlay;const behind=parent?overlayMarkup(parent,parent.task==='detail'?generalDetail(page(),row()):parent.task==='material-batch'?materialBatchHTML(parent):parent.body,true):'';$('#overlay-root').innerHTML=reportDisplayHTML(behind+overlayMarkup(o,body));applyDisplayTerms($('#overlay-root'));$$('[data-indeterminate]', $('#overlay-root')).forEach(el=>el.indeterminate=true);labelControls()}

function closeOverlay(){const o=state.overlay;if(o?.previewURL)URL.revokeObjectURL(o.previewURL);if(o?.returnOverlay){state.overlay=o.returnOverlay;renderOverlay();if(o.returnCardIndex!=null)$('[data-act=trace-card-view][data-num="'+o.returnCardIndex+'"]')?.focus();return}state.overlay=null;$('#overlay-root').innerHTML=''}
function openProductionInputs(index){
 const record=row(),process=productionOrderProcessData(record).processes[index];
 if(!process)return;
 openOverlay('投料明细','',btn('关闭','close-overlay','plain'),'dialog report-record-dialog','production-inputs',
  {process,index,returnOverlay:state.overlay});
}
function productionInputOverlayHTML(overlay){
 const {process,index}=overlay;
 const table=productionOrderReportTables.find(table=>table.id==='stb_materialInput');
 const fields=reportVisibleFields(table);
 const tab={name:table.name,fields,searchFields:['物料编码','物料名称'],searchPlaceholder:'原料编码 / 原料名称',
  records:'production-inputs-'+state.index+'-'+index};
 const reference=[process.processName,process.processCode,process.inputs[0]?.processNo].find(v=>v&&v!=='—')||'—';
 return `<p class="report-context">生产订单号 ${esc(process.productionOrderNo)} · 工序 ${esc(reference)}</p>`+
  subtableHTML(tab,productionOrderFieldRows(fields,process.inputs));
}
function detailOverlay(index,tab=0){state.index=index;state.tab=tab;state.detailTables.clear();openOverlay(page().name+'详情','',page().id==='complaint'?btn('关闭','close-overlay','plain'):page().kind==='editable'?btn('编辑','overlay-edit','primary')+btn('关闭','close-overlay','plain'):'','drawer','detail')}
function quickTable(title,fields,rows,task=''){openOverlay(title,tableHTML(page(),rows,fields.map(name=>({name}))),btn('关闭','close-overlay','plain'),'drawer',task)}
function openBatchAttachmentPreview(link){
 const address=String(link.dataset.src||'').trim();
 const demo=!address||address==='—';
 const url=demo?'assets/batch-attachment-demo.png':address;
 const safe=/^(?:https?:\/\/|data:image\/|blob:)/i.test(url)||!/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url);
 const name=link.dataset.name==='—'||!link.dataset.name?'批检附件':link.dataset.name;
 const body=safe?`<div class="batch-attachment-preview">${demo?'<p class="note">源附件地址尚未提供，以下为演示图片。</p>':''}<img data-batch-image src="${esc(url)}" alt="${esc(demo?'批检附件演示图片':name)}"><p data-batch-image-error class="empty" hidden>图片无法加载，请核对附件地址或访问权限。</p></div>`:'<div class="empty">附件地址无效，无法预览图片。</div>';
 openOverlay('批检附件预览',body,btn('关闭','close-overlay','plain'),'dialog','',{returnOverlay:state.overlay});
}
document.addEventListener('error',event=>{
 if(!event.target.matches?.('[data-batch-image]'))return;
 event.target.hidden=true;
 $('[data-batch-image-error]',event.target.parentElement).hidden=false;
},true);
function attach(name='附件'){openOverlay('附件预览',`<div class="attachment-preview">${icon('file')}<h3>${esc(name)}</h3><p>原型演示预览</p><p>源附件尚未接入。选择本地文件后可预览实际内容。</p><input id="preview-upload" type="file" accept=".pdf,image/*,.txt"></div>`,btn('关闭','close-overlay','plain'))}
function editModal(p,isNew=false){state.editor={key:p.id+'-modal',isNew,values:isNew?{}:{...row()}};openOverlay((isNew?'新增':'编辑')+p.name,formHTML(p.form.length?p.form:p.columns.filter(f=>f.name!=='操作'),state.editor.values),btn('保存','save-modal','primary')+btn('取消','close-overlay','plain'),'dialog','edit')}
function formValues(){const form=$('#editor-form');if(!form)return {};const out={};$$('[name]',form).forEach(el=>{if(el.matches('[data-user-role]')||el.type==='radio'&&!el.checked)return;out[el.name]=el.multiple?Array.from(el.selectedOptions).map(o=>o.value).join('，'):el.type==='checkbox'?el.checked:el.value});const dish=$('#consumer-dish',form);
 if(dish)out['菜品名称']=dish.selectedOptions[0]?.dataset.dishName||'';
 if(page().id==='user')out['角色']=$$('[data-user-role]:checked',form).map(el=>el.value);return out}
function validate(values,p,publish=false){
 if(p.kind==='alert'&&!validateAlert(values))return false;
 const required={ 'dish-template-detail':['模板名称','溯源菜品范围'], 'alert-config':['配置名称','告警级别','告警用户组'], 'link':['环节名称'], 'material-template':['模板名称'], 'supplier-template':['模板名称'], 'alert-level':['告警级别名称'], 'alert-group':['告警用户组名称','用户组类型'], 'location':['库存地点名称','门店编码','库存地点类型','生效开始时间'], 'storage':['门店名称','库存地点名称','原料信息','生效开始时间'], 'role':['角色编码','角色名称'], 'user':['登录账号/工号','姓名'], 'consumer':['菜品编码','适用门店'], 'knowledge':['文档名称'] };
 if(publish||!['template','link'].includes(p.kind))for(const n of required[p.id]||[]){if(!values[n]||values[n]==='—'){toast('请填写'+n);return false}}
 for(const [n,v] of Object.entries(values)){if(/最佳赏味期|天数/.test(n)&&(!Number.isInteger(Number(v))||Number(v)<1)){toast(n+'必须为正整数');return false}}
 if(values['生效结束时间']&&values['生效开始时间']&&values['生效结束时间']<=values['生效开始时间']){toast('结束时间须晚于开始时间');return false}
 const uniqueField={'link':'环节名称','alert-level':'告警级别名称','alert-group':'告警用户组名称','role':'角色编码','location':'库存地点名称'}[p.id];
 if(uniqueField&&records(p).some((r,i)=>(state.editor?.isNew||i!==state.index)&&r[uniqueField]===values[uniqueField]&&(p.id!=='location'||r['门店编码']===values['门店编码']))){toast(uniqueField+'已存在，请使用其他名称');return false}
 if(publish&&p.kind==='template'&&(!state.stageDraft.some(s=>s.links.length))){toast('请至少导入一个环节');return false}
 if(publish&&p.kind==='alert'&&values['告警类型']!=='全局告警条件'&&(!state.conditions.length||state.conditions.some(c=>!c.field||!c.operator||(!['为空','不为空'].includes(c.operator)&&!c.value)))){toast('请配置至少一个完整告警条件');return false}
 if(p.kind==='alert'&&values['告警时间']&&!/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]|24):[0-5]\d$/.test(values['告警时间'])){toast('告警时间格式为 HH:mm-HH:mm');return false}
 const activeConsumer=p.kind==='consumer'&&!state.editor.isNew&&state.editor.values['状态']==='生效中';
 if((publish||activeConsumer)&&['consumer','consumer-link'].includes(p.kind)&&!state.components.length){toast('请添加至少一个展示组件');return false}
 if(p.kind==='consumer'&&(publish||activeConsumer)){
  const error=consumerConfigurationError(values,state.components);
  if(error){toast(error);return false;}
 }
 if(['consumer','consumer-link'].includes(p.kind))for(const c of state.components){const cfg=c.config||{};if((cfg.frozen||[]).some(n=>(cfg.chilled||[]).includes(n))){toast('同一原料不能同时配置为冷冻和冷藏');return false}if(cfg.minRows&&Number(cfg.minRows)>=Number(cfg.rows||10)){toast('温度熔断有效行数须小于展示行数');return false}if(c.type==='资质报告'&&(cfg.fields||['原料名称','生产日期','供应商']).length<3){toast('资质报告至少配置3个取值字段');return false}}
 if(p.id==='storage'&&records(p).some((r,i)=>(state.editor.isNew||i!==state.index)&&r['门店名称']===values['门店名称']&&r['库存地点名称']===values['库存地点名称']&&r['原料信息']===values['原料信息']&&(!r['生效结束时间']||r['生效结束时间']>values['生效开始时间'])&&(!values['生效结束时间']||values['生效结束时间']>r['生效开始时间']))){toast('同一地点与原料的有效期存在冲突');return false}
 if(publish&&hasTemplateCoverage(p)){
  const error=templateScopeError(p,values,state.editor?.isNew?null:row()._key);
  if(error){toast(error);return false;}
 }
 return true;
}
function commitKitchens(records,message){
 try{localStorage.setItem('lxj-prototype-v1',JSON.stringify({...dataStore,kitchen:records}));}
 catch{toast('当前浏览器无法保存央厨信息，请重试');return}
 dataStore.kitchen=records;
 state.editor=null;
 closeOverlay();
 render();
 toast(message);
}
function saveKitchen(p,values){
 const id=values['央厨ID'].trim(),name=values['央厨名称'].trim();
 if(!id||!name){toast('请填写央厨ID和央厨名称');return}
 const rows=records(p),isNew=state.editor.isNew,previous=isNew?null:rows.find(r=>r._key===values._key);
 if(!isNew&&!previous){toast('该央厨信息已不存在');return}
 if(rows.some(r=>r!==previous&&r['央厨ID']===id)){toast('央厨ID已存在');return}
 const timestamp=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}),operator='食安管理员';
 const next={
  _key:previous?._key??('kitchen-'+crypto.randomUUID()),'央厨ID':id,'央厨名称':name,
  '创建人':previous?.['创建人']??operator,'创建时间':previous?.['创建时间']??timestamp,
  '更新人':operator,'更新时间':timestamp
 };
 const updated=previous?rows.map(r=>r===previous?next:r):[next,...rows];
 commitKitchens(updated.sort((a,b)=>b['更新时间'].localeCompare(a['更新时间'])),'保存成功');
}
function saveEditor(p,publish=false,modal=false){const context=state.routeContext;const values={...(state.editor?.values||{}),...formValues()};if(p.id==='kitchen'){saveKitchen(p,values);return}
 if(hasTemplateCoverage(p)&&state.editor?.isNew){
  const materials=templateAssociationRows(p,values,'原料');
  const supplier=p.id==='supplier-template'?templateAssociationRows(p,values,'供应商')[0]:null;
  Object.assign(values,templateScopeValues(p,materials,supplier));
 }
 if(!validate(values,p,publish))return;
 if(p.kind==='template'){if(hasTemplateCoverage(p)&&!validateTemplateRoles())return;values._stages=structuredClone(state.stageDraft);}
 if(p.kind==='alert'){values._conditions=state.conditions.map(({stage,...condition})=>structuredClone(condition));delete values['告警阶段'];values['创建人']=state.editor.isNew?'食安管理员':row()['创建人'];values['创建时间']=state.editor.isNew?new Date().toLocaleString('sv-SE'):row()['创建时间'];values['配置编码']||='AC'+Date.now();values['告警配置编码']=values['配置编码'];}
 if(['consumer','consumer-link'].includes(p.kind))values._components=structuredClone(state.components);
 if(p.kind==='consumer'){
  const bom=new Set(consumerBOM(values).map(m=>String(m.code)));
  for(const c of values._components){
   if(c.config?.scope==='material'&&c.config.materialMode==='selected'){
    c.config.materialCodes=(c.config.materialCodes||[]).filter(code=>bom.has(code));
   }
  }
 }
 values['最后更新时间']=values['更新时间']=values['最近更新时间']='2026-10-12 18:30:00';values['更新人']=values['最近更新人']='食安管理员';if(p.kind!=='alert')values['创建人']='食安管理员';
 if(['template','link','consumer'].includes(p.kind))values['状态']=publish?(['consumer','consumer-link'].includes(p.kind)?'生效中':values['模板状态']||values['环节状态']||'启用'):(state.editor.isNew||state.editor.values['状态']==='草稿')?'草稿':values['模板状态']||values['环节状态']||values['状态']||'草稿';
 const rr=records(p),isNew=state.editor?.isNew;
 if(hasTemplateCoverage(p)&&!isNew&&!publish&&values['模板状态']===rr[state.index]['模板状态'])values['状态']=rr[state.index]['状态'];
 if(p.id==='user')applyUserRoleSelection(values,isNew?null:rr[state.index]);
 if(p.id==='role'&&!isNew){
  const previous=rr[state.index];
  if(['状态','角色名称'].some(field=>values[field]!==previous[field])){
   dataStore.user=retainUserDimensionsForRole(previous);
   values._permissions??={menuGrants:roleMenuGrants(previous)};
  }
 }
 if(isNew){if(state.editor?.sourceKey)values._sourceKey=state.editor.sourceKey;p.columns.forEach(f=>{if(!values[f.name])values[f.name]=sample(f.name,rr.length,p)});if(p.id==='user'){values['所属组织']='—';values['联系方式']='—'}values._key=p.id+'-'+Date.now();rr.unshift(values);state.index=0}else{const old=rr[state.index];values._history=[...(old._history||[]),{版本号:old['版本号']||'V1.0',创建时间:old['最后更新时间']||'2026-09-28',创建人:'食安管理员',变更说明:values['变更说明']||'配置更新',状态:old['状态'],_snapshot:JSON.parse(JSON.stringify({...old,_history:undefined}))}];rr[state.index]={...old,...values}}
 persist();state.editor=null;closeOverlay();navigate(context?.page===p.id?'overview':p.id,context?.page===p.id?'detail':'',context?.overviewIndex||0);toast(publish?'提交成功，已生成新的配置记录':isNew&&hasTemplateCoverage(p)?'草稿已保存，可在列表配置模板覆盖范围':'保存成功');
}
function download(content,name,type='text/csv;charset=utf-8'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function relationNames(){
 const all=[row()['环节名称'],'仓储出库','仓储存储','仓储入库','物流配送','门店收货','央厨加工',...records(PAGES.find(p=>p.id==='relation')).map(r=>r['环节名称'])];
 return [...new Set(all.filter(Boolean).map(traceStageName))];
}
function relationSavedRows(r){
 return (r._relations||[]).map(raw=>{
  if(!Array.isArray(raw))return {...raw,type:raw.type||'单向关联关系',source:traceStageName(raw.source||r['环节名称']),target:traceStageName(raw.target)};
  const fields=[];for(let i=4;i<raw.length;i+=2)fields.push({left:raw[i],right:raw[i+1]||''});
  return {source:traceStageName(raw[0]||r['环节名称']),target:traceStageName(raw[1]),type:'单向关联关系',sourceTable:raw[2],targetTable:raw[3],fields};
 });
}
function relationNew(){return {source:traceStageName(row()['环节名称']),target:state.upstream,type:'单向关联关系',sourceTable:'收货记录',targetTable:'出库记录',fields:[{left:'物料编码',right:'物料编码'}]}}
function relationRemember(){
 if(!$('#relation-lines'))return;
 state.relationDraft=$$('.relation-line').map(el=>{
  const get=key=>$(`[data-setting="${key}"]`,el)?.value||'';
  return {source:get('sourceLink'),target:get('associatedLink'),type:get('relationType'),sourceTable:get('selectedTable'),targetTable:get('associatedTable'),fields:$$('.rule-row',el).map(field=>({left:$('[data-setting="leftField"]',field)?.value||'',right:$('[data-setting="rightField"]',field)?.value||''}))};
 });
}
function relationWizard(step=1,reset=false){
 if(reset){state.relationDraft=relationSavedRows(row());state.upstream=state.relationDraft[0]?.target||relationNames().find(n=>n!==traceStageName(row()['环节名称']));}
 state.relationStep=step;
 const names=relationNames().filter(n=>n!==traceStageName(row()['环节名称']));
 if(step===2&&!state.relationDraft?.length)state.relationDraft=[relationNew()];
 const body=step===1?`<div class="step-line"><span class="active">① 选择上游环节</span><span>② 选择关联关系</span></div><p class="note">当前环节：${esc(traceStageName(row()['环节名称']))}</p><table class="data-table"><thead><tr><th>选择</th><th>上游环节名称</th><th>关联模板</th><th>环节引用次数</th><th>已配置关系</th></tr></thead><tbody>${names.map((name,i)=>`<tr><td><input type="radio" name="upstream" value="${esc(name)}" ${name===(state.upstream||names[0])?'checked':''} aria-label="选择${esc(name)}"></td><td>${esc(name)}</td><td>老乡鸡原料溯源模板</td><td>${i+1}</td><td>${esc((state.relationDraft||[]).filter(r=>r.target===name).map(r=>r.type).join('、')||'未配置')}</td></tr>`).join('')}</tbody></table>`:
 `<div class="step-line"><span>① 选择上游环节</span><span class="active">② 选择关联关系</span></div><div class="relation-type-note">单向关联关系按指定方向关联；循环关联关系用于两个环节往返关联。同一对环节最多配置一条单向关联关系和一条循环关联关系；多个匹配字段请在同一条关系中添加。</div><div id="relation-lines">${state.relationDraft.map((r,i)=>relationLineHTML(i,r)).join('')}</div>${btn('新增关联关系','relation-add','plain')}`;
 openOverlay('追溯关联关系维护',body,step===1?btn('下一步','relation-next','primary')+btn('取消','close-overlay','plain'):btn('上一步','relation-prev','plain')+btn('完成','relation-save','primary')+btn('取消','close-overlay','plain'),'drawer','relation');
}
function relationFieldsHTML(field={left:'物料编码',right:'物料编码'}){return `<div class="rule-row"><span>字段选择</span>${selectOpt('leftField',[...new Set(['物料编码','物料批次','配送单号',field.left].filter(Boolean))],field.left)}<span>＝</span>${selectOpt('rightField',[...new Set(['物料编码','物料批次','配送单号',field.right].filter(Boolean))],field.right)}${btn('×','relation-field-delete','text','aria-label="删除字段关联"')}</div>`}
function relationLineHTML(i,relation=relationNew()){
 const r=relation,opts=(values,value)=>[...new Set([...values,value].filter(Boolean))];
 return `<div class="relation-line"><div class="relation-line-head"><strong>关联关系 ${i+1}</strong>${btn('删除关系','relation-remove','danger')}</div><div class="form-grid"><div class="field"><label>关系类型</label>${selectOpt('relationType',['单向关联关系','循环关联关系'],r.type)}</div><div class="field"><label>选中环节</label>${i===0?`<input data-setting="sourceLink" readonly value="${esc(r.source)}">`:selectOpt('sourceLink',opts(relationNames(),r.source),r.source)}</div><div class="field"><label>关联环节</label>${selectOpt('associatedLink',opts(relationNames().filter(n=>n!==r.source),r.target),r.target)}</div><div class="field"><label>选中环节表</label>${selectOpt('selectedTable',opts(['收货记录','温度记录','主表'],r.sourceTable),r.sourceTable)}</div><div class="field"><label>关联环节表</label>${selectOpt('associatedTable',opts(['出库记录','收货记录','主表'],r.targetTable),r.targetTable)}</div></div><p class="relation-pair-preview">${esc(r.source)} ${r.type==='循环关联关系'?'⇄':'→'} ${esc(r.target)}</p>${(r.fields||[]).map(relationFieldsHTML).join('')}${btn('添加字段关联','relation-field-add','text')}</div>`;
}
function relationPairKey(r){return JSON.stringify([traceStageName(r.source),traceStageName(r.target)].sort())+'|'+r.type}
function saveRelations(){
 relationRemember();const draft=state.relationDraft||[];
 if(!draft.length){toast('至少配置一条关联关系');return}
 const seen=new Set(),other=records(page()).filter(r=>r!==row()).flatMap(relationSavedRows);
 for(const r of draft){
  if(!r.source||!r.target||r.source===r.target||!['单向关联关系','循环关联关系'].includes(r.type)){toast('请选择两个不同环节及有效的关系类型');return}
  if(!r.sourceTable||!r.targetTable||!r.fields.length||r.fields.some(f=>!f.left||!f.right)){toast('每条关系至少配置一组完整的字段关联');return}
  const key=relationPairKey(r);
  if(seen.has(key)||other.some(saved=>relationPairKey(saved)===key)){toast(r.source+' 与 '+r.target+' 已存在'+r.type+'，每种类型最多一条');return}
  seen.add(key);
 }
 const nextRows=records(page()).map(r=>r===row()?{...r,_relations:structuredClone(draft),'关联关系配置状态':'已配置'}:r),next={...dataStore,[page().id]:nextRows};
 try{localStorage.setItem('lxj-prototype-v1',JSON.stringify(next))}catch{toast('浏览器保存失败，请重试');return}
 dataStore=next;state.relationDraft=null;closeOverlay();render();toast('关联关系已保存');
}
document.addEventListener('change',e=>{
 const line=e.target.closest('.relation-line');if(!line)return;
 if(e.target.matches('[data-setting="relationType"],[data-setting="associatedLink"],[data-setting="sourceLink"]')){const get=key=>$(`[data-setting="${key}"]`,line).value;$('.relation-pair-preview',line).textContent=get('sourceLink')+(get('relationType')==='循环关联关系'?' ⇄ ':' → ')+get('associatedLink');}
});


function rowAction(label,index){const p=page();state.index=index;state.tab=0;state.detailTables.clear();
 if(p.id===warehouseMappingId){
  const record=records(p)[index];
  if(label==='查看温度')openWarehouseMappingTemperature(record);
  if(label==='修改'&&record)openWarehouseMappingEditor(record);
  if(label==='删除')confirmWarehouseMappingDelete(record);
  return;
 }
 if(['role','user'].includes(p.id)&&['查看授权记录','查看变更记录'].includes(label)){showPermissionHistory();return}
 if(p.id==='overview'&&label==='溯源环节定义'){return}
 if(['查看','详情','查看详情'].includes(label)){if(p.kind==='knowledge'&&row()._file){openKnowledgeFile(row(),true);return}if(p.detailMode==='page')navigate(p.id,'detail',index);else detailOverlay(index);return}
 if(label==='编辑'){if(p.kind==='knowledge'){knowledgeModal(false);return}if(['template','link','alert','consumer','consumer-link'].includes(p.kind)){state.editor=null;navigate(p.id,'detail',index)}else editModal(p);return}
 if(p.id==='material'&&['关联溯源卡','关联原料溯源卡'].includes(label)){detailOverlay(index,p.tabs.findIndex(t=>t.mode==='material-trace-card'));return}
 if(label==='关联溯源卡'&&p.id==='semi'){openTraceCards();return}
 if(['投料明细','工序报告','关联溯源卡','关联物料','关联门店','配置历史'].includes(label)){const target=label==='关联物料'?'BOM关系':label;detailOverlay(index,Math.max(0,p.tabs.findIndex(t=>t.name===target)));return}
 if(label==='关联溯源模板'){if(p.id==='overview'){navigate('overview','detail',index);return}navigate('material-template',records(p)[index]['是否配置溯源模板']==='否'?'new':'detail');return}
 if(label==='关联原料'){detailOverlay(index);if(p.id==='overview'){const tt=PAGES.find(p=>p.id==='dish').tabs.find(t=>t.name==='BOM关系');openOverlay('关联原料 · BOM关系',tableHTML(p,subRows(tt),tt.fields),btn('关闭','close-overlay','plain'),'drawer')}return}
 if(label==='复制模板'||label==='复制并添加'||label==='复制环节'||label==='复制'){const old={...row()};state.editor=null;navigate(p.id,'new');state.editor.values={...old};state.editor.isNew=true;state.stageDraft=structuredClone(old._stages||state.stageDraft);['模板编码','环节编码','创建时间','版本号','适用门店'].forEach(n=>state.editor.values[n]='');if(p.id==='role'){state.editor.values['角色编码']='';state.editor.values['角色名称']=old['角色名称']+'副本';state.editor.values['状态']='禁用';state.editor.values._permissions={menuGrants:roleMenuGrants(old)};delete state.editor.values._permissionHistory}if(p.kind==='consumer')state.components=structuredClone(old._components||defaultConsumerComponents());else if(p.kind==='consumer-link')state.components=(old._components||state.components).map(c=>({...c,config:['视频','轮播图','分割线','模块标题'].includes(c.type)?c.config:{}}));render();return}
 if(label==='版本管理'||label==='变更记录'||label.includes('变更记录')||label==='查看授权记录'){const hist=row()._history||[];openOverlay('版本与变更记录',hist.length?`<div class="table-scroll"><table class="data-table"><thead><tr><th>版本编码</th><th>适用门店</th><th>变更人</th><th>变更时间</th><th>变更说明</th><th>操作</th></tr></thead><tbody>${hist.map((r,i)=>`<tr><td>${esc(r['版本号'])}</td><td>${esc(row()['适用门店']||'—')}</td><td>${esc(r['创建人'])}</td><td>${esc(r['创建时间'])}</td><td>${esc(r['变更说明'])}</td><td>${btn('查看详情','history-detail','text',`data-num="${i}"`)}${p.kind==='template'?btn('复制','history-copy','text',`data-num="${i}"`):''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">暂无历史变更记录</div>',btn('关闭','close-overlay','plain'),'drawer','history');return}
 if(label==='模板覆盖范围'&&hasTemplateCoverage(p)){openTemplateCoverage(p,row());return;}
 if(label==='删除'&&hasTemplateCoverage(p)){openTemplateDelete(row());return;}
 if(label==='覆盖范围'||label==='适用门店'){const names=label==='适用门店'?storeNames:materialNames;openOverlay(label,`<div class="sub-filter"><input id="scope-query" placeholder="${label==='适用门店'?'门店编码 / 门店名称':'原料编码 / 原料名称'}">${btn('搜索','scope-search','primary')}</div><div class="scope-list">${names.map((n,i)=>`<label data-scope-name="${esc(n)}" data-scope-code="${label==='适用门店'?'51'+(41+i):'10000'+i}"><input type="checkbox" name="scope" value="${n}" ${i===0?'checked':''}>${n} <span class="muted">${label==='适用门店'?'51'+(41+i):'10000'+i}</span></label>`).join('')}</div>`,btn('确定','scope-save','primary')+btn('取消','close-overlay','plain'),'dialog','scope',{scopeField:label==='适用门店'?'适用门店':'溯源原料范围'});return}
 if(label==='预览链路'){openOverlay('溯源链路预览',`<div class="chain">${['原料信息','到货验收','大仓存储','大仓出库','门店配送','门店收货','门店存储'].map(n=>`<div class="chain-node">${n}<small>V1.0</small></div>`).join('')}</div>`,btn('关闭','close-overlay','plain'),'drawer');return}
 if(label==='配置'){relationWizard(1,true);return}if(label==='关联模板查看'){quickTable('关联模板',['模板编码','模板名称','模板状态'],[{'模板编码':'ST202609280001','模板名称':'鸡腿肉溯源模板','模板状态':'启用'}]);return}
 if(label==='最佳赏味期'){openOverlay('最佳赏味期设置',`<p>菜品名称：${esc(row()['菜品名称'])}</p><div class="field"><label><span class="required">*</span>最佳赏味期（天）</label><input id="taste-days" type="number" min="1" step="1" value="${esc(row()['最佳赏味期']||7)}"></div><p class="note">超出配置的赏味期后，消费者端隐藏对应菜品溯源信息。</p>`,btn('保存','taste-save','primary')+btn('取消','close-overlay','plain'),'dialog','taste');return}
 if(label==='原料显示配置'){openSingleMaterialDisplay();return}
 if(label==='菜品图片'){openOverlay('菜品图片',`<p>菜品名称：${esc(row()['菜品名称'])}</p><div class="field"><label>菜单图片（1:1，≤200KB）</label><input type="file" data-upload="menu-image" accept="image/jpeg,image/png,image/webp"></div><div class="field" style="margin-top:20px"><label>溯源详情图片（1:1，≤2MB）</label><input type="file" data-upload="detail-image" accept="image/jpeg,image/png,image/webp"></div><div id="image-previews"></div>`,btn('保存','images-save','primary')+btn('取消','close-overlay','plain'),'dialog','images');return}
 if(label==='配置权限'||label==='分配角色'){permissions(p);return}
 if(p.id==='user'&&label==='数据权限赋权'){openDataPermissions(row());return}
 if(label==='查看任务日志'){detailOverlay(index,0);return}
 if(label==='发起重建'||label==='重试失败任务'){if(label==='重试失败任务'&&row()['运行状态']!=='异常'){toast('当前无失败任务可重试');return}openOverlay(label,`<p>索引：${esc(row()['索引编码/名称'])}</p><div class="field"><label>重建范围</label><select id="rebuild-scope"><option>当前业务对象 · 增量</option><option>当前业务对象 · 全量</option></select></div><div class="field" style="margin-top:16px"><label>原因</label><textarea id="rebuild-reason"></textarea></div><p class="note">将生成演示任务，保留源业务数据。</p>`,btn('确认发起','rebuild-save','primary')+btn('取消','close-overlay','plain'));return}
 if(label==='重新生成'){openOverlay('重新生成消费者报告',`<p>按当前关联的消费者模板 ${esc(row()['消费者模板编码'])} / ${esc(row()['消费者模板版本'])} 重新生成演示报告？</p>`,btn('确认重新生成','regenerate-report','primary')+btn('取消','close-overlay','plain'));return}
 if(label==='关闭溯源报告'){openPublicClose([row()._key]);return}
 if(label==='二维码'&&row()['报告状态']==='已关闭'){toast('报告已关闭，消费者不可查看');return}
 if(label==='二维码'){openOverlay('报告二维码','<div class="empty">小程序入口待配置</div><p class="note">PRD 中二维码方式待小程序方案确认；配置入口前不生成无效二维码。</p>',btn('关闭','close-overlay','plain'));return}
 if(label==='下载'){if(p.kind==='knowledge'){openKnowledgeFile(row(),false);return}toast('源附件尚未接入，请上传本地文件后下载');return}if(label==='删除'&&p.id==='kitchen'){
  const kitchen=row();
  if(kitchen)openOverlay('删除央厨信息',`<p>确认删除「${esc(kitchen['央厨名称'])}」（${esc(kitchen['央厨ID'])}）？</p>`,btn('取消','close-overlay','plain')+btn('删除','kitchen-delete','danger'),'dialog','kitchen-delete',{recordKey:kitchen._key});
  return;
 }
 if(label==='删除'){openOverlay('删除文档',`<p>确认删除“${esc(row()['文档名称'])}”？</p>`,btn('删除','delete-record','danger')+btn('取消','close-overlay','plain'));return}
 attach(label);
}
function rememberEditor(){if(state.editor)state.editor.values={...state.editor.values,...formValues()}}
function settingsChanged(el){const c=state.components[state.componentIndex];if(!c)return;const k=el.dataset.setting,v=el.multiple?Array.from(el.selectedOptions).map(o=>o.value):el.value;c.config||={};
 if(page().kind==='consumer'&&consumerSettingChanged(el,c))return;
 if(k.startsWith('displayField-')){c.config.fields||=['原料名称','生产日期','供应商'];c.config.fields[Number(k.split('-')[1])]=v}
 else if(/^fuse(Field|Op|Value)-/.test(k)){c.config.rules||=[{field:'生产日期',op:'为空',val:''}];const [key,i]=k.split('-');c.config.rules[Number(i)]||={};c.config.rules[Number(i)][{fuseField:'field',fuseOp:'op',fuseValue:'val'}[key]]=v}
 else c.config[k]=v;
 if(['fuse','tag','logic','fuseMode','compare'].includes(k)){rememberEditor();render()}
 else if(k==='title'){
  const label=displayTerms(v||c.title||c.type),index=state.componentIndex;
  $$('[data-act="component-select"][data-num="'+index+'"]').forEach(el=>{
   const title=el.matches('.phone-card')?$('h4',el):el;
   if(title)title.textContent=label;
  });
 }
 else if(k==='showTitle'&&page().kind==='consumer'){rememberEditor();render()}
}
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='filters-form')doSearch();
 else if(e.target.id==='category-editor')saveKnowledgeCategory();
 else if(e.target.id==='warehouse-mapping-editor'&&state.overlay?.task==='warehouse-mapping-edit')saveWarehouseMapping(e.target);
});
function doSearch(){if(page().id==='public-report')state.closedSelection=new Set();state.filters={};$$('[data-field]',$('#filters-form')).forEach(el=>{const n=el.dataset.field;if(el.dataset.part){state.filters[n]||={};state.filters[n][el.dataset.part]=el.value}else state.filters[n]=el.value});state.pageNo=1;render()}
document.addEventListener('click',e=>{
 const categoryPicker=$('.complaint-category-picker[open]');
 if(categoryPicker&&!categoryPicker.contains(e.target))categoryPicker.open=false;
 const warehouseAreaPicker=$('.warehouse-area-picker[open]');
 if(warehouseAreaPicker&&!warehouseAreaPicker.contains(e.target))warehouseAreaPicker.open=false;
 const el=e.target.closest('[data-act]');if(!el)return;const act=el.dataset.act,p=page(),num=Number(el.dataset.num)||0;
 if(act==='categories'){openKnowledgeCategories();return}
 if(act==='category-rename'||act==='category-delete'){openKnowledgeCategories(act==='category-rename'?'rename':'delete',el.dataset.category);return}
 if(act==='category-confirm'){saveKnowledgeCategory();return}
 if(act==='complaint-category-select'||act==='material-safety-category-select'){
  const picker=el.closest('.complaint-category-picker');
  const trigger=$('.complaint-category-trigger',picker);
  const value=el.dataset.categoryPath;
  const label=displayTerms(readCategoryPath(value).join(picker.dataset.categorySeparator)||'全部分类');
  $('input[type=hidden]',picker).value=value;
  $('span',trigger).textContent=label;
  trigger.setAttribute('aria-label',picker.dataset.categoryLabel+'，'+label);
  $$('[data-category-path]',picker).forEach(option=>option.setAttribute('aria-pressed',String(option===el)));
  picker.open=false;
  trigger.focus();
  return;
 }
 if(act==='report-materials'){e.preventDefault();if(el.dataset.index!=null)state.index=Number(el.dataset.index);openReportConstituents();return}
 if(act==='constituents-search'||act==='constituents-reset'){const o=state.overlay;if(o?.task!=='report-materials')return;o.query=act==='constituents-reset'?'':$('#constituents-query').value.trim();o.pageNo=1;renderDetailTable(el);return}
 if(act==='constituents-export'){const o=state.overlay,rows=filteredConstituents(o),headers=reportConstituentFields();if(!rows.length){toast('暂无可导出的数据');return}download(reportCSV({headers,rows:rows.map(r=>headers.map(f=>r[f]))}),'构成原料说明.csv');return}
 if(act==='trace-definition-open'){return}
 if(act==='trace-definition-save'){return}

 if(act==='trace-card-view'){openTraceCard(num);return}
 if(act==='material-batch-open'){openMaterialBatch();return}
 if(act==='material-batch-search'||act==='material-batch-reset'){const o=state.overlay;if(o?.task!=='material-batch')return;o.query=act==='material-batch-reset'?'':$('#batch-material-query').value.trim();o.materialCode='';o.selected=new Set();renderOverlay();return}
 if(act==='material-batch-pick'){const o=state.overlay;if(o?.task!=='material-batch')return;o.materialCode=el.dataset.code;o.selected=new Set();renderOverlay();return}
 if(act==='material-batch-review'){reviewMaterialBatch();return}
 if(act==='material-batch-confirm'){confirmMaterialBatch();return}
 if(act==='route-play'||act==='route-restart'){controlDeliveryRoute(el,act);return}
 if(act==='production-inputs'&&p.id==='production'){e.preventDefault();openProductionInputs(num);return}
 if(act==='report-related'){e.preventDefault();openReportRelated(el);return}
 if(act==='report-related-back'){state.overlay=state.reportModalStack.pop();renderOverlay();return}
 if(act==='report-qualifications'){e.preventDefault();openOverlay('供应商资质','',btn('关闭','close-overlay','plain'),'dialog report-record-dialog','report-qualifications');return}
 if(act==='report-export'){exportReportTable(el.dataset.exportKey);return}
 if(act==='driver-health-back'){detailOverlay(state.index);return}
 if(act==='driver-health-preview'){openDriverHealth();return}
 if(act==='public-select-filtered'){state.closedSelection=new Set(filteredRows(p).filter(r=>r['报告状态']!=='已关闭').map(r=>r._key));render();return}
 if(act==='public-close-batch'){openPublicClose([...(state.closedSelection||[])]);return}
 if(act==='public-close-confirm'){confirmPublicClose();return}
 if(act==='public-clear-selection'){state.closedSelection=new Set();render();return}
 if(act==='alert-switch'){rememberEditor();const n=el.dataset.name;state.editor.values[n]=state.editor.values[n]===el.dataset.on?el.dataset.off:el.dataset.on;render();return}
 if(act==='nav'){navigate(el.dataset.page);return}if(act==='nav-group'){state.openGroups.has(el.dataset.group)?state.openGroups.delete(el.dataset.group):state.openGroups.add(el.dataset.group);render();return}
 if(act==='search'){e.preventDefault();doSearch();return}if(act==='reset'){if(p.id==='public-report')state.closedSelection=new Set();state.filters={};state.pageNo=1;render();return}if(act==='expand'){if(p.id==='public-report')state.closedSelection=new Set();state.filters={...state.filters};$$('[data-field]',$('#filters-form')).forEach(x=>{if(x.dataset.part){state.filters[x.dataset.field]||={};state.filters[x.dataset.field][x.dataset.part]=x.value}else state.filters[x.dataset.field]=x.value});state.expanded=!state.expanded;render();return}
 if(act==='warehouse-storage'){
  state.detailTables.clear();
  openOverlay('仓储存储记录','',btn('关闭','close-overlay','plain'),'drawer','warehouse-storage');
  return;
 }
 if(act==='refresh'){render();toast('演示数据已刷新，查询条件已保留');return}
 if(act==='go-page'){updatePagination(el,num);return}
 if(act==='back'){const ctx=state.routeContext;state.editor=null;if(ctx?.page===p.id){navigate('overview','detail',ctx.overviewIndex||0);return}navigate(p.id);return}if(act==='close-overlay'){closeOverlay();return}
 if(act==='select-template'){state.templateChoice=Number(el.value);return}
 if(act==='row-action'){closeOverlay();rowAction(el.dataset.label,Number(el.dataset.index)||0);return}
 if(act==='tab'){state.tab=num;render();return}
 if(act==='sub-search'||act==='sub-reset'){
  applySubtableSearch(el,act==='sub-reset');
  return;
 }
 if(act==='dish-report-material'&&p.id==='reverse'){
  const material=reportMaterials(p,row())[num];
  if(!material)return;
  state.dishReportView.materialKey=material.sourceReport._key;
  const triggerClass=el.classList.contains('dish-material-pick')?'dish-material-pick':'dish-material-tab';
  render();
  $(`.${triggerClass}[data-num="${num}"]`)?.focus({preventScroll:true});
  return;
 }
 if(act==='report-material-switch'&&(isMaterialReport(p)||p.id==='reverse')){
  const current=reportLinks()[state.stage];
  if(p.id==='forward'&&!current.upstream)state.forwardReportView.productCode=forwardReportProducts(row())[num]?.code;
  if(p.singleStoreReceipt&&current.upstream)state.reverseMaterialView.inputIndex=num;
  if(p.id==='reverse'&&current.upstream){
   const materials=reportMaterials(p,row()),source=materials[dishSourceIndex(materials)]?.sourceReport;
   if(source)state.dishReportView.inputIndexes.set(source._key,num);
  }
  render();
  const active=document.getElementById(`report-material-tab-${num}`);
  active?.focus({preventScroll:true});
  active?.scrollIntoView({block:'nearest',inline:'nearest'});
  return;
 }
 if(act==='public-material'){state.publicMaterial=el.dataset.code;render();return}
 if(act==='consumer-report-stage'){state.consumerReportStage=el.dataset.stageId;render();return}
 if(act==='report-anchor'){jumpToReportSection(num,Number(el.dataset.material)||0);return}
 if(act==='report-search'||act==='report-reset'){
  const filter=el.closest('[data-report-key]'),view=tableView(state.reportTables,filter.dataset.reportKey);
  view.query=act==='report-reset'?'':$('.report-query',filter)?.value.trim()||'';
  view.date=act==='report-reset'?{}:{start:$('.report-date-start',filter)?.value||'',end:$('.report-date-end',filter)?.value||''};
  view.pageNo=1;
  renderDetailTable(el);
  return;
 }
 if(act==='report-child-record'){const link=reportLinks()[state.stage],table=link.tables.find(t=>t.id===el.dataset.table),material=Number(el.dataset.material)||0,recordIndex=Number(el.dataset.record)||0;openOverlay(table.name+' · 关联明细','',btn('关闭','close-overlay','plain'),'drawer','report-child',{tableId:table.id,material,recordIndex});return}
 if(act==='report-attachment'){attach(el.dataset.name||'附件');return}

 if(['stage','stage-prev','stage-next'].includes(act)){state.stage=num;render();return}
 if(act==='anchor'){$('#report-section-0-'+num)?.scrollIntoView({behavior:'smooth',block:'start'});return}

 if(act==='new'&&p.id===warehouseMappingId){openWarehouseMappingEditor();return}
 if(act==='new'){state.editor=null;if(['template','link','alert','consumer','consumer-link'].includes(p.kind))navigate(p.id,'new');else if(p.kind==='knowledge')knowledgeModal(true);else editModal(p,true);return}
 if(act==='new-version'){if(state.templateChoice==null){toast('请先单选一个模板');return}const old=records(p)[state.templateChoice];state.editor=null;navigate(p.id,'new');state.editor.values={...old,'版本号':'V1.'+((Number((old['版本号']||'V1.0').split('.')[1])||0)+1),'状态':'草稿'};state.stageDraft=structuredClone(old._stages||state.stageDraft);state.editor.sourceKey=old._key;render();toast('以选中模板创建新版本，原版本保留');return}
 if(act==='overlay-edit'){closeOverlay();editModal(p);return}if(act==='save-modal'){const v=formValues();if(['role','user'].includes(p.id)&&!state.editor.isNew&&((v['状态']&&v['状态']!==row()['状态'])||(v['账号来源/状态']&&v['账号来源/状态']!==row()['账号来源/状态']))){rememberEditor();openOverlay('确认状态变更','<div class="field"><label>变更原因</label><textarea id="status-reason"></textarea></div>',btn('确认保存','status-save','primary')+btn('取消','close-overlay','plain'));return}saveEditor(p,false,true);return}
 if(act==='status-save'){const reason=$('#status-reason').value.trim();if(!reason){toast('请填写变更原因');return}state.editor.values['变更说明']=reason;saveEditor(p,false,true);return}
 if(act==='save-editor'||act==='publish-editor'){rememberEditor();saveEditor(p,act==='publish-editor');return}
 if(act==='batch-attachment-preview'){e.preventDefault();openBatchAttachmentPreview(el);return}
 if(act==='attachment'){attach(el.dataset.name);return}if(act==='download'){if(p.kind==='knowledge'){openKnowledgeFile(row(),false);return}if(row()._file){downloadDataURL(row()._file.content,row()._file.name)}else toast('源附件尚未接入');return}
 if(act==='toggle-switch'){state.index=Number(el.dataset.index)||0;openOverlay('消费者溯源开关',`<p>确认${row()[el.dataset.field]==='禁用'?'启用':'停用'}“${esc(row()['菜品名称'])}”的消费者溯源？</p><p class="note">该操作影响消费者可见信息。</p>`,btn('确认','confirm-switch','primary')+btn('取消','close-overlay','plain'),'dialog','toggle',{field:el.dataset.field});return}
 if(act==='confirm-switch'){const f=state.overlay.field;row()[f]=row()[f]==='禁用'?'启用':'禁用';persist();closeOverlay();render();toast('溯源开关已更新');return}
 if(act==='taste-save'){const days=Number($('#taste-days').value);if(!Number.isInteger(days)||days<1){toast('请输入正整数天数');return}row()['最佳赏味期']=String(days);persist();closeOverlay();render();toast('最佳赏味期已保存');return}
 if(act==='material-display-save'){saveSingleMaterialDisplay();return}
 if(act==='images-save'){if(!state.pendingImages){toast('请先选择图片');return}row()._images={...row()._images,...state.pendingImages};persist();closeOverlay();toast('菜品图片已保存');return}
 if(act==='save-remark'){row()['食安备注']=$('#food-remark').value;persist();toast('食安备注已保存');return}
 if(act==='template-role-clear'){setTemplateRole(el.dataset.role,num,false);return;}
 if(act==='import-links'){templateOpenLinkImport(num);return}
 if(act==='links-save'){const o=state.overlay;if(!o.readonly){const existing=state.stageDraft[o.stageIndex].links.map(raw=>templateNormalizeLink(raw)),ids=new Set(existing.map(r=>r.id));state.stageDraft[o.stageIndex].links=[...existing.filter(r=>o.selected.has(r.id)),...o.catalog.filter(r=>o.selected.has(r.id)&&!ids.has(r.id))].map(ref=>({...ref}));}closeOverlay();render();return}
 if(state.overlay?.task==='template-coverage'&&act.startsWith('coverage-')){
  if(act==='coverage-save')saveTemplateCoverage(p,state.overlay);
  else changeCoverageSelection(act,state.overlay,el.dataset.dish);
  return;
 }
 if(act==='template-draft-delete'&&state.overlay?.task==='template-delete'){deleteTemplateDraft(p,state.overlay);return;}
 if(act==='template-associations'){templateOpenAssociations(Number(el.dataset.stage),num);return}
 if(act==='template-main-table'||act==='template-child-tables'){templateOpenTableStructure(Number(el.dataset.stage),num,act==='template-child-tables');return}
 if(act==='template-select-table'){state.overlay.selectedTable=el.dataset.table;renderOverlay();return}
 if(act==='association-search'||act==='association-reset'){const o=state.overlay;o.codeQuery=act==='association-reset'?'':$('#association-code').value.trim();o.nameQuery=act==='association-reset'?'':$('#association-name').value.trim();o.pageNo=0;renderOverlay();return}
 if(act==='import-link-search'||act==='import-link-reset'){const o=state.overlay;o.objectQuery=act==='import-link-reset'?'':$('#import-object-name').value.trim();o.linkQuery=act==='import-link-reset'?'':$('#import-link-name').value.trim();o.pageNo=0;renderOverlay();return}
 if(act==='template-modal-prev'||act==='template-modal-next'||act==='template-modal-page'){const o=state.overlay;o.pageNo=act==='template-modal-page'?num:Math.max(0,o.pageNo+(act==='template-modal-next'?1:-1));renderOverlay();return}
 if(act==='link-remove'||act==='link-up'){rememberEditor();const links=state.stageDraft[Number(el.dataset.stage)].links;if(act==='link-remove')links.splice(num,1);else if(num>0)[links[num-1],links[num]]=[links[num],links[num-1]];render();return}
 if(act==='go-link'){navigate('link','detail',0);return}if(act==='go-supplier-template'){navigate('supplier-template','detail',0);return}if(act==='open-template'){navigate('material-template',num===2?'new':'detail',num);return}
 if(act==='scope'){rememberEditor();rowAction('覆盖范围',state.index);return}if(act==='scope-search'){const q=$('#scope-query').value;$$('[data-scope-name]').forEach(x=>x.style.display=matchesDisplayText(x.dataset.scopeName,q)||x.dataset.scopeCode.includes(q)?'':'none');return}
 if(act==='scope-save'){const names=$$('input[name="scope"]:checked').map(x=>x.value);if(!names.length){toast('请选择至少一项');return}const field=state.overlay.scopeField;if(state.editor){state.editor.values[field]=names.join('，')}else {row()[field]=names.join('，');persist()}closeOverlay();render();return}
 if(p.kind==='consumer'&&consumerEditorAction(act,el))return;
 if(act==='component-add'){rememberEditor();if(!addConfiguredComponent(componentTypes[num],state.components.length))return;state.componentIndex=state.components.length-1;render();return}
 if(act==='component-select'){
  rememberEditor();state.componentIndex=num;
  const config=state.components[num]?.config;
  if(p.kind==='consumer'&&config?.scope==='material'){
   if(config.stageId)state.editor.canvasStage=config.stageId;
   if(config.materialMode==='selected'){
    const included=consumerBOM(state.editor.values).find(m=>(config.materialCodes||[]).includes(String(m.code)));
    if(included)state.editor.canvasMaterial=String(included.code);
   }
  }
  render();return;
 }
 if(act==='component-remove'){
  rememberEditor();
  if(p.kind==='consumer'&&state.components[num]?.type===consumerChainType&&!canRemoveConsumerStages(consumerChainNodes(state.components)))return;
  state.components.splice(num,1);
  state.componentIndex=Math.max(0,Math.min(state.componentIndex-(num<state.componentIndex?1:0),state.components.length-1));
  render();return;
 }
 if(act==='component-up'||act==='component-down'){rememberEditor();const dest=num+(act==='component-up'?-1:1);if(dest>=0&&dest<state.components.length){[state.components[num],state.components[dest]]=[state.components[dest],state.components[num]];state.componentIndex=dest;render()}return}
 if(act==='display-field-add'||act==='qualified-field-add'){rememberEditor();const cfg=state.components[state.componentIndex].config;cfg.fields||=['原料名称','生产日期','供应商'];if(cfg.fields.length>=8){toast('每个组件最多8个展示字段');return}cfg.fields.push(act==='qualified-field-add'?'合格样式':'展示字段');render();return}
 if(act==='fuse-add'){rememberEditor();const cfg=state.components[state.componentIndex].config;cfg.rules||=[{field:'生产日期',op:'为空',val:''}];if(cfg.rules.length>=(cfg.logic==='OR'?2:5)){toast(cfg.logic==='OR'?'OR最多2个规则':'AND最多5个规则');return}cfg.rules.push({field:'生产日期',op:'为空',val:''});render();return}
 if(act==='fuse-delete'){rememberEditor();state.components[state.componentIndex].config.rules.splice(num,1);render();return}
 if(act==='consumer-preview'){openOverlay('消费者页面预览',`<div class="phone"><div class="phone-header">${esc(state.editor.values['菜品名称']||dishNames[0])}</div>${state.components.map((c,i)=>phoneContent(c,i,true)).join('')}</div>`,btn('关闭','close-overlay','plain'),'dialog');return}
 if(act==='chain-preview'){rowAction('预览链路',state.index);return}
 if(act==='condition-add'){rememberEditor();state.conditions.push({link:'大仓存储',object:'温度记录',field:'记录温度',operator:'大于',value:''});render();return}if(act==='condition-delete'){rememberEditor();state.conditions.splice(num,1);render();return}
 if(act==='relation-next'){
  const chosen=$('input[name="upstream"]:checked')?.value;if(!chosen){toast('请选择关联环节');return}
  if(state.relationDraft?.length&&chosen!==state.upstream&&!state.relationDraft.some(r=>r.target===chosen)){state.upstream=chosen;state.relationDraft.push(relationNew())}
  state.upstream=chosen;relationWizard(2);return;
 }
 if(act==='relation-prev'){relationRemember();relationWizard(1);return}
 if(act==='relation-add'){relationRemember();state.relationDraft.push(relationNew());relationWizard(2);return}
 if(act==='relation-remove'){el.closest('.relation-line').remove();relationRemember();return}
 if(act==='relation-field-add'){el.insertAdjacentHTML('beforebegin',relationFieldsHTML());return}
 if(act==='relation-field-delete'){el.closest('.rule-row').remove();return}
 if(act==='relation-save'){saveRelations();return}
 if(act==='link-toggle'){if(row()['状态']==='启用'){toast('请先在引用模板中移除当前环节，再进行禁用');return}row()['状态']='启用';persist();render();toast('环节已启用');return}
  if(act==='field-add'||act==='field-edit'){rememberEditor();state.fieldDraft={};openOverlay('字段编辑',`<form id="field-form" class="form-grid">${p.tabs[0].fields.map(f=>`<div class="field"><label>${esc(f.name)}</label><input name="${esc(f.name)}" placeholder="请填写${esc(f.name)}"></div>`).join('')}</form>`,btn('填写校验','validation','plain')+btn('保存','field-save','primary')+btn('取消','close-overlay','plain'),'drawer','field');return}
 if(act==='validation'){state.fieldDraft=Object.fromEntries(new FormData($('#field-form')));openOverlay('填写校验',`<div class="field"><label>校验类型</label><select id="validate-type"><option>常规条件运算符</option><option>正则表达式</option></select></div><div class="field" style="margin-top:16px"><label>运算方式</label><select id="validate-op"><option>等于</option><option>不等于</option><option>大于</option><option>小于</option></select></div><div class="field" style="margin-top:16px"><label>对比值 / 正则表达式</label><input id="validate-value"></div>`,btn('确定','validation-save','primary')+btn('取消','close-overlay','plain'));return}
 if(act==='validation-save'){state.fieldDraft['填写校验']=$('#validate-type').value+' '+$('#validate-op').value+' '+$('#validate-value').value;state.editor.values._fields||=[];state.editor.values._fields.push(state.fieldDraft);closeOverlay();render();return}
 if(act==='regenerate-report'){regenerateConsumerComponents(row());row()['更新时间']=row()['最近更新时间']='2026-10-12 18:30:00';row()['更新人']=row()['最近更新人']='食安管理员';persist();closeOverlay();render();toast('消费者演示报告已重新生成');return}
 if(act==='field-save'){const vals=Object.fromEntries(new FormData($('#field-form')));if(!vals['字段名']||!vals['字段英文名']){toast('字段名和字段英文名必填');return}const fields=state.editor.values._fields||[];if(fields.some(f=>f['字段名']===vals['字段名']||f['字段英文名']===vals['字段英文名'])){toast('字段名或英文名不能重复');return}fields.push(vals);state.editor.values._fields=fields;closeOverlay();render();return}
 if(act==='field-import'||act==='manage-info'){rememberEditor();openOverlay(act==='field-import'?'导入字段':'溯源信息管理',`<div class="scope-list">${(act==='field-import'?['物料编码','物料批次','采集时间','记录温度']:['收货记录','检测结果数据（自检）','批检报告（随货）','动检票（随货）']).map(n=>`<label><input type="checkbox" name="selected-info" value="${n}">${n}</label>`).join('')}</div>`,btn('确定','info-select-save','primary')+btn('取消','close-overlay','plain'),'dialog','field-import',{importKind:act});return}
 if(act==='info-select-save'){const names=$$('input[name="selected-info"]:checked').map(x=>x.value);if(state.overlay.importKind==='field-import'){state.editor.values._fields||=[];names.forEach((n,i)=>state.editor.values._fields.push({'字段名':n,'字段英文名':'field_'+i}))}else state.editor.values._info=names;closeOverlay();render();return}
 if(act==='add-info'){rememberEditor();openOverlay('增加溯源信息',`<div class="field"><label>信息名</label><input id="info-name"></div><div class="field" style="margin-top:16px"><label>表英文名</label><input id="info-english"></div><div class="field" style="margin-top:16px"><label>采集端icon</label><input type="file" accept="image/*"></div>`,btn('保存','info-add-save','primary')+btn('取消','close-overlay','plain'));return}
 if(act==='info-add-save'){if(!$('#info-name').value||!$('#info-english').value){toast('请填写信息名和表英文名');return}state.editor.values._info||=[];state.editor.values._info.push($('#info-name').value);closeOverlay();render();toast('溯源信息已添加');return}
 if(act==='history-detail'){const h=row()._history[num];const snap=h._snapshot||h;openOverlay('历史版本 · 只读',infoHTML([...p.columns,...p.form],snap),btn('关闭','close-overlay','plain'),'drawer','historical');return}
 if(act==='history-copy'){const snap=row()._history[num]._snapshot;closeOverlay();navigate(p.id,'new');state.editor.values={...snap};state.editor.values['模板编码']='';render();return}
 if(act==='permission-preview'){reviewPermissions();return}
 if(act==='permission-save'){savePermissions();return}
 if(act==='rebuild-save'){if(!$('#rebuild-reason').value.trim()){toast('请填写重建原因');return}if(row()['运行状态']==='构建中'){toast('同一范围已有执行中的任务');return}row()['运行状态']='构建中';row()._task={reason:$('#rebuild-reason').value,scope:$('#rebuild-scope').value};persist();closeOverlay();render();toast('演示重建任务已创建');return}
 if(act==='kitchen-delete'&&state.overlay?.task==='kitchen-delete'){
  commitKitchens(records(p).filter(r=>r._key!==state.overlay.recordKey),'央厨信息已删除');
  return;
 }
 if(act==='warehouse-mapping-delete'&&state.overlay?.task==='warehouse-mapping-delete'&&p.id===warehouseMappingId){
  commitWarehouseMappings(records(p).filter(record=>record._key!==state.overlay.recordKey),'仓库库区映射已删除');
  return;
 }
 if(act==='delete-record'&&p.kind==='knowledge'){
  const docs=records(p),doc=docs[state.index];
  if(!doc||!commitKnowledge(docs.filter(item=>item!==doc)))return;
  removeKnowledgeFiles([doc._file]);
  closeOverlay();render();toast('文档已删除');return;
 }
 if(act==='external'){toast('外部系统地址待客户提供');return}
 if(act==='batch-import'){openOverlay('批量添加库存地点',`<p class="note">下载模板、填写库存地点后上传CSV。必填门店编码、库存地点名称和库存地点类型。</p>${btn('下载模板','batch-template','plain')}<input id="batch-file" type="file" accept=".csv" style="margin-top:20px"><div id="batch-result"></div>`,btn('导入','batch-save','primary')+btn('取消','close-overlay','plain'));return}
 if(act==='batch-template'){download('\ufeff门店编码,门店名称,库存地点编码,库存地点名称,库存地点类型,库存地点说明\n5141,合肥政务万达店,51410001,冷冻库A01,冷冻库,冷冻原料存储\n','库存地点导入模板.csv');return}
 if(act==='batch-save'){if(!state.batchRows?.length){toast('请先上传有效CSV');return}records(p).unshift(...state.batchRows);persist();closeOverlay();render();toast('已导入 '+state.batchRows.length+' 条库存地点');return}
 if(act==='reset-data'){openOverlay('恢复演示数据','<p>将清除本原型保存在当前浏览器中的配置，重新生成演示记录。</p>',btn('恢复','confirm-reset','danger')+btn('取消','close-overlay','plain'));return}
 if(act==='confirm-reset'){removeKnowledgeFiles((dataStore.knowledge||[]).map(doc=>doc._file));dataStore={};localStorage.removeItem('lxj-prototype-v1');Object.keys(localStorage).filter(key=>key.startsWith(scopeStoragePrefix)).forEach(key=>localStorage.removeItem(key));state.editor=null;closeOverlay();navigate(p.id);toast('演示数据已恢复');return}
 if(act==='knowledge-save'){saveKnowledge();return}
});
document.addEventListener('input',e=>{const el=e.target;if(el.hasAttribute('data-route-progress')){controlDeliveryRoute(el,'seek');return}if(page().kind==='alert'&&['配置名称','配置说明'].includes(el.name)){const counter=$('[data-count-for="'+el.name+'"]');if(counter)counter.textContent=el.value.length+' / '+el.maxLength;}if(el.id==='nav-query'){state.navQuery=el.value;const pos=el.selectionStart;render();$('#nav-query').focus();$('#nav-query').setSelectionRange(pos,pos)}if(page().kind==='consumer')consumerEditorNameInput(el);if(el.dataset.setting)settingsChanged(el);if(el.dataset.cond)state.conditions[Number(el.dataset.num)][el.dataset.cond]=el.value;});
document.addEventListener('change',async e=>{const el=e.target,o=state.overlay;
 if(page().kind==='consumer'&&el.matches('#consumer-dish,[data-consumer-material],[data-chain-icon],[data-chain-upload]')){
  await handleConsumerEditorChange(el);return;
 }
 if(el.matches('#warehouse-mapping-editor select,#warehouse-mapping-editor [name=wmsArea]')){
  updateWarehouseMappingFields(el);
  return;
 }
 if(el.id==='knowledge-file'){showKnowledgeSelection(el);return}
 if(o?.task==='template-coverage'){
  if(el.id==='coverage-supplier'){
   o.supplier=el.value;
   o.error='';$('#template-coverage-error').textContent='';return;
  }
  if(el.matches('[data-coverage-available],[data-coverage-selected]')){
   const side=el.hasAttribute('data-coverage-available')?'available':'selected';
   $$('[data-coverage-'+side+']').filter(input=>input.value===el.value).forEach(input=>input.checked=el.checked);
   return;
  }
 }
 if(o?.task==='material-batch'&&el.hasAttribute('data-material-batch-code')){el.checked?o.selected.add(el.dataset.materialBatchCode):o.selected.delete(el.dataset.materialBatchCode);renderOverlay();return}
 if(o?.task==='material-batch'&&el.hasAttribute('data-material-batch-all')){o.selected=new Set(el.checked?relatedDishGroups(o.materialCode).filter(g=>g.visible).map(g=>g.code):[]);renderOverlay();return}
 if(el.hasAttribute('data-route-speed')){controlDeliveryRoute(el,'speed');return}
 if(el.hasAttribute('data-public-key')){state.closedSelection||=new Set();el.checked?state.closedSelection.add(el.dataset.publicKey):state.closedSelection.delete(el.dataset.publicKey);render();return}
 if(el.hasAttribute('data-public-select-page')){state.closedSelection||=new Set();filteredRows(page()).slice((state.pageNo-1)*state.size,state.pageNo*state.size).filter(r=>r['报告状态']!=='已关闭').forEach(r=>el.checked?state.closedSelection.add(r._key):state.closedSelection.delete(r._key));render();return}
 if(page().kind==='alert'&&['告警覆盖类型','告警类型','告警级别'].includes(el.name)){rememberEditor();if(el.name==='告警覆盖类型')state.editor.values['适配模板范围']='';render();return}

 if(el.hasAttribute('data-import-link-id')&&o?.task==='template-link-import'){if(!o.readonly){el.checked?o.selected.add(el.dataset.importLinkId):o.selected.delete(el.dataset.importLinkId);renderOverlay();}return}
 if(el.hasAttribute('data-import-select-page')&&o?.task==='template-link-import'){if(!o.readonly){templateImportFiltered(o).slice(o.pageNo*o.size,(o.pageNo+1)*o.size).forEach(r=>el.checked?o.selected.add(r.id):o.selected.delete(r.id));renderOverlay();}return}
 if(el.hasAttribute('data-template-page-size')){o.size=Number(el.value);o.pageNo=0;renderOverlay();return}
 if(el.hasAttribute('data-template-jump')){const total=o.task==='template-link-import'?templateImportFiltered(o).length:o.rows.filter(r=>(!o.codeQuery||r.code===o.codeQuery)&&(!o.nameQuery||matchesDisplayText(r.name,o.nameQuery))).length;o.pageNo=Math.max(0,Math.min((Number(el.value)||1)-1,Math.max(0,Math.ceil(total/o.size)-1)));renderOverlay();return}
 if(el.dataset.act==='page-size'){updatePagination(el,1,Number(el.value));return}
 if(el.dataset.act==='jump-page'){updatePagination(el,Number(el.value));return}
 if(el.name==='alert-mode'){rememberEditor();state.editor.values['告警类型']=el.value;render()}
 if(el.id==='menu-channel'){
  state.menuChannel=el.value;
  const view=tableView(state.detailTables,el.closest('[data-detail-table]').dataset.detailTable);
  view.pageNo=1;
  renderDetailTable(el);
  return;
 }
 if(el.name==='用户组类型'){const isRole=el.value==='按角色';$$('.field').forEach(f=>{const name=$('label',f)?.textContent;if(name==='告警角色')f.style.display=isRole?'':'none';if(name==='告警用户')f.style.display=isRole?'none':''})}
 if(el.dataset.upload){const files=Array.from(el.files);if(!files.length)return;const ty=el.dataset.upload,limit={video:100*1024*1024,cover:1024*1024,carousel:500*1024,'menu-image':200*1024,'detail-image':2*1024*1024}[ty]||10*1024*1024;if(files.some(f=>f.size>limit)||(ty==='carousel'&&files.length>8)){el.value='';toast('文件超过允许大小或数量');return}
 if(ty==='video'&&files[0].type!=='video/mp4'){toast('仅支持MP4视频');el.value='';return}
 if(ty.includes('image')){const file=files[0],url=await asDataURL(file);const img=new Image();img.onload=()=>{if(img.width!==img.height){toast('图片宽高必须为1:1');el.value='';return}state.pendingImages||={};state.pendingImages[ty]=url;$('#image-previews').insertAdjacentHTML('beforeend',`<img src="${url}" alt="已选图片" style="width:100px;height:100px;margin:15px">`)};img.src=url}
 else if(state.editor){state.editor.values['_upload-'+ty]=files.map(f=>({name:f.name,size:f.size}));toast('已选择 '+files.length+' 个文件')}
 }
 if(el.id==='preview-upload'){const f=el.files[0];if(!f)return;const url=URL.createObjectURL(f);const body=$('.attachment-preview');if(f.type.startsWith('image/'))body.innerHTML=`<img src="${url}" alt="${esc(f.name)}" style="max-width:100%">`;else if(f.type==='application/pdf')body.innerHTML=`<iframe src="${url}" title="${esc(f.name)}" style="width:100%;height:60vh;border:0"></iframe>`;else body.textContent=await f.text()}
 if(el.id==='batch-file'){const text=await el.files[0].text(),lines=text.trim().replace(/^\ufeff/,'').split(/\r?\n/),heads=lines.shift().split(',');const required=['门店编码','库存地点名称','库存地点类型'];if(required.some(x=>!heads.includes(x))){toast('CSV缺少必填列');return}state.batchRows=lines.map((line,i)=>{const rr={_key:'import-'+Date.now()+'-'+i};line.split(',').forEach((v,j)=>rr[heads[j]]=v.trim());rr['状态']='启用';rr['创建时间']=rr['最后更新时间']='2026-10-12 18:30:00';return rr});if(state.batchRows.some(r=>required.some(n=>!r[n]))){toast('存在必填字段为空的行');state.batchRows=[];return}$('#batch-result').textContent='已校验 '+state.batchRows.length+' 条记录，点击导入完成'}
});
function asDataURL(file){return new Promise((resolve,reject)=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.onerror=reject;f.readAsDataURL(file)})}
let dragItem=null;document.addEventListener('dragstart',e=>{const c=e.target.closest('[data-component],[data-palette]');if(!c)return;dragItem=c.dataset.palette!=null?{type:'new',index:Number(c.dataset.palette)}:{type:'move',index:Number(c.dataset.component)};e.dataTransfer.setData('text/plain',JSON.stringify(dragItem))});document.addEventListener('dragover',e=>{if(e.target.closest('#component-drop'))e.preventDefault()});document.addEventListener('drop',e=>{if(!e.target.closest('#component-drop')||!dragItem)return;e.preventDefault();rememberEditor();const dst=e.target.closest('[data-component]'),index=dst?Number(dst.dataset.component):state.components.length;if(dragItem.type==='new'){const added=addConfiguredComponent(componentTypes[dragItem.index],index);if(!added){dragItem=null;return}}else{const c=state.components.splice(dragItem.index,1)[0];state.components.splice(Math.min(index,state.components.length),0,c)}state.componentIndex=Math.min(index,state.components.length-1);dragItem=null;render()});
document.addEventListener('keydown',e=>{
 const el=e.target;
 if(el.dataset.act==='report-material-switch'&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
  e.preventDefault();
  const tabs=$$('[role="tab"]',el.closest('[role="tablist"]'));
  const index=tabs.indexOf(el),move=e.key==='ArrowLeft'?-1:1;
  tabs[e.key==='Home'?0:e.key==='End'?tabs.length-1:(index+move+tabs.length)%tabs.length].click();
  return;
 }
 if(e.key==='Escape'){
  const picker=el.closest('.complaint-category-picker[open]');
  if(picker){picker.open=false;$('.complaint-category-trigger',picker).focus();return}
  closeOverlay();return;
 }
 if(e.key!=='Enter')return;
 if(el.id==='batch-material-query'){e.preventDefault();$('[data-act=material-batch-search]').click()}
 if(['association-code','association-name'].includes(el.id)){e.preventDefault();$('[data-act="association-search"]').click()}
 if(['import-object-name','import-link-name'].includes(el.id)){e.preventDefault();$('[data-act="import-link-search"]').click()}
 if(el.matches('.sub-query,[data-sub-time],[data-sub-field]')){e.preventDefault();$('[data-act="sub-search"]',el.closest('[data-detail-table]')).click()}
 if(el.dataset.act==='jump-page'){e.preventDefault();updatePagination(el,Number(el.value))}
});

function reportSummaryHTML(fields,r,title='报告概要',visibleCount=4){
 if(title==='报告概要'&&['report','consumer-report'].includes(page().kind)){
  const combined=['reverse','public-report'].includes(page().id);
  const hidden=new Set(['操作','供应商模板编码',...(page().id==='forward'?['关联菜品']:[]),...(combined?['原料编码','原料名称','原料批次号','实收数量','原料收货数量','原料供应商','供应商名称','关联原料溯源报告','关联原料']:[])]);
  fields=fields.filter(f=>!hidden.has(f.name)&&f.name!=='构成原料说明');
  if(combined)fields.splice(Math.min(3,fields.length),0,{name:'构成原料说明'});
 }
 const bottomToggle=title==='报告概要'&&['reverse','forward','material-reverse'].includes(page().id);
 const toggleLabel=bottomToggle?'<span class="summary-expand-label">展开完整概要</span><span class="summary-collapse-label">收起完整概要</span>':'展开完整概要';
 return `<section class="panel report-summary"><div class="section-title">${title}<span class="right muted">${fields.length} 项信息</span></div>${infoHTML(fields.slice(0,visibleCount),r)}<details${bottomToggle?' class="report-summary-toggle-bottom"':''}><summary>${toggleLabel}</summary>${infoHTML(fields.slice(visibleCount),r)}</details></section>`;
}
function kitchenWarehouseSource(materialIndex){
 const kitchen=REPORT_DETAIL_MODEL.links.find(link=>link.name==='央厨加工');
 const order=reportRecords(kitchen.tables.find(t=>t.id==='tb_kitchenProduction'),materialIndex)[0];
 const intake=reportRecords(kitchen.tables.find(t=>t.id==='stb_materialInputSummary'),materialIndex,[0]);
 const batches=[...new Map(intake.map(({values})=>[[values.itemCode,values.rawMaterialBatchCode].join('|'),values])).values()];
 const inputs=isReverseReport()?representativeWarehouseInputs(batches):batches;
 const start=temperatureTimestamp(order?.values.productionStartTime);
 const day=String(order?.values.productionStartDate||order?.values.productionDate||'').slice(0,10);
 const source=page().id==='reverse'?reportMaterials(page(),row())[materialIndex]?.sourceReport:null;
 const reportIndex=source?records(PAGES.find(p=>p.id==='material-reverse')).indexOf(source):state.index;
 return {inputs,start:start||temperatureTimestamp(day+' 09:00')||temperatureTimestamp('2026-09-26 09:00'),reportIndex,materialIndex:source?0:materialIndex};
}
function representativeWarehouseInputs(batches){
 const ingredients=batches.filter(input=>input.itemCode&&input.itemCode!=='—'&&!/^(PET\/)|包材|包装袋/i.test(input.itemName));
 const byMaterial=new Map();
 for(const input of ingredients)if(!byMaterial.has(input.itemCode))byMaterial.set(input.itemCode,input);
 return [...byMaterial.values(),...ingredients.filter(input=>byMaterial.get(input.itemCode)!==input)].slice(0,3);
}
function applyKitchenWarehouseSource(values,t,source,index){
 const input=source.inputs[index];
 if(!input)return;
 const id=t.sourceTableId;
 const suffix=[source.reportIndex+1,source.materialIndex+1,index+1].join('-');
 const receiptTime=localTemperatureTime(source.start-24*hourInMs);
 const productionTime=localTemperatureTime(source.start-48*hourInMs);
 const expirationTime=localTemperatureTime(source.start+30*24*hourInMs);
 const actionTime=localTemperatureTime(source.start-(id==='tb_whOutboundRecord'?2:['tb_whStorageRecord','stb_hasTempRecord'].includes(id)?12:24)*hourInMs);
 const fields={
  itemCode:input.itemCode,itemName:input.itemName,lot:input.rawMaterialBatchCode,materialBatchNo:input.rawMaterialBatchCode,
  warehouseCode:'YC-WH'+String((source.reportIndex%3)+1).padStart(3,'0'),receiptCode:'YC-RK-'+suffix,receiptId:'YC-RID-'+suffix,
  receiptDetailId:'YC-RLINE-'+suffix,shipmentCode:'YC-CK-'+suffix,shipmentId:'YC-SID-'+suffix,shipmentDetailId:'YC-SLINE-'+suffix,
  inventoryId:'YC-INV-'+suffix,agingDate:receiptTime.slice(0,10),checkInAt:receiptTime,created:actionTime,lastUpdated:actionTime,collectTime:actionTime,
  manufactureDate:productionTime.slice(0,10),expirationDate:expirationTime.slice(0,10),quantity:input.totalInputQuantity
 };
 if(id==='tb_whAcceptRecord')fields.code='YC-PO-'+suffix;
 if(id==='tb_whAcceptRecord'||id==='tb_whOutboundRecord')fields.id='YC-WMS-'+id+'-'+suffix;
 if(id==='tb_whOutboundRecord')values.outboundDate=actionTime.slice(0,10);
 for(const [key,value] of Object.entries(fields))if(key in values&&value!=null)values[key]=value;
}
const kitchenInputTables=new Set(['stb_materialReceipt','stb_materialReceipt_detail']);
function applyForwardReportBranch(values,id,product,materialIndex,parentPath,index){
 const branch=String(materialIndex*3+(parentPath[0]??index)+1).padStart(3,'0');
 if(id==='tb_kitchenProduction')Object.assign(values,{productionOrderNo:product.orderNo,productCode:product.code,productName:product.name,productBatchCode:product.batch});
 if(id==='tb_whAcceptRecord')Object.assign(values,{receiptId:'RID'+branch,receiptDetailId:'RLINE'+branch,receiptCode:'RK20260928-'+branch,inventoryId:'INV'+branch});
 if(id==='tb_whOutboundRecord')Object.assign(values,{shipmentId:'SID'+branch,shipmentDetailId:'SLINE'+branch,shipmentCode:'CK20260928-'+branch});
 if(id==='tb_distRecord')Object.assign(values,{departCode:'FC20260928-'+branch,taskId:'TMS'+branch,orderId:'SID'+branch,orderDetailId:'SLINE'+branch});
 if(id==='tb_storeRecvRecord')Object.assign(values,{purchaseCode:'SH20260928-'+branch,purchaseOrderNo:'PO-'+product.batch,deleteFlag:'N'});
 if(id==='stb_storeRsecvRecord')Object.assign(values,{deleteFlag:'N',unitName:'kg',purchaseUnitCode:'KG'});
 if(id==='stb_materialReceipt')values.billNumber='YC-RK001-'+(index+1);
}

const kitchenProcessTableIds=new Set(['stb_productionProcess','stb_materialInput','stb_materialInputSummary']);
function kitchenDemoProcesses(materialIndex,order){
 const report=page().id==='reverse'?reportMaterials(page(),row())[materialIndex]?.sourceReport:row();
 const raw=rawReportMaterial(report||row());
 const alternate=((Number(String(raw.code).slice(-1))||0)+2)%materialNames.length;
 const ingredients=isReverseReport()
  ?[raw,{code:'10000'+alternate,name:materialNames[alternate],batch:raw.batch+'-YL2'}]:[raw];
 const start=temperatureTimestamp(order.productionStartTime);
 const end=temperatureTimestamp(order.productionEndTime);
 const finish=Number.isFinite(end)&&end>start?end:start+2*hourInMs;
 const middle=(start+finish)/2;
 const productionOrderNo=order.productionOrderNo;
 const processes=['原料预处理（演示）','调理（演示）'].map((processName,index)=>{
  const processCode='OP-'+String(index+1).padStart(2,'0');
  const processTime=index?middle:start;
  const inputs=ingredients.map((ingredient,ingredientIndex)=>{
   const quantity=((index+1)*(ingredientIndex+1)*8).toFixed(4);
   return {
    productionOrderNo,processCode,processNo:String(index+1),factoryCode:order.factoryCode,
    itemCode:ingredient.code,itemName:ingredient.name,rawMaterialBatchCode:ingredient.batch,
    actualQuantity:quantity,reportedQuantity:quantity,reportDetails:'演示报工 '+processCode+'-'+(ingredientIndex+1),
    unitName:'kg',unitCode:'KG',supplierName:sample('供应商名称',ingredientIndex,page()),producerName:'演示生产商'
   };
  });
  return {
   productionOrderNo,processName,processCode,processId:productionOrderNo+'-'+processCode,
   processStartTime:Number.isFinite(processTime)?localTemperatureTime(processTime):'—',
   processEndTime:Number.isFinite(start)?localTemperatureTime(index?finish:middle):'—',
   productCode:index?order.productCode:order.productCode+'-PRE',productName:index?order.productName:'预处理原料（演示）',
   outputQuantity:order.quantity,unitName:order.unitName,unitCode:'KG',
   created:order.productionStartDate,team:order.team,workShopName:order.workShopName,
   processReport:'未接入',attachmentUrl:'—',inputs
  };
 });
 return {processes,inputs:processes.flatMap(process=>process.inputs)};
}
function kitchenProcessRecords(table,materialIndex,path){
 const orderTable=REPORT_DETAIL_MODEL.links.find(link=>link.name==='央厨加工').tables[0];
 const order=reportRecords(orderTable,materialIndex)[path[0]??0];
 if(!order)return [];
 const source=reportSourceTrace(materialIndex);
 const data=source?kitchenSourceProcesses(source.chain,order.values):kitchenDemoProcesses(materialIndex,order.values);
 const currentProcess=data.processes[path[1]];
 const values=table.id==='stb_productionProcess'
  ?data.processes.map(({inputs,...process})=>({...process,materialInputs:inputs.length+' 条'}))
  :table.id==='stb_materialInput'?currentProcess?.inputs||[]:kitchenInputTotals(data.inputs);
 return values.map((record,index)=>{
  const recordPath=[...path,index];
  return {
   values:record,_index:index,_path:recordPath,
   _recordKey:order._recordKey+'-'+table.id+'-'+recordPath.join('-'),
   _parentKey:table.id==='stb_materialInput'
    ?order._recordKey+'-stb_productionProcess-'+path.join('-'):order._recordKey
  };
 });
}
function reportRecords(t,materialIndex=0,parentPath=[],inputIndex){
 if(kitchenProcessTableIds.has(t.id))return kitchenProcessRecords(t,materialIndex,parentPath);
 const sourceRecords=sourceTraceRecords(t,materialIndex,parentPath);
 if(sourceRecords!==null)return sourceRecords;
 const forward=page().id==='forward';
 if(forward&&t.sourceTableId)materialIndex=0;
 const sourceId=t.sourceTableId||t.id;
 const product=forward&&!t.sourceTableId?forwardReportProducts(row())[materialIndex]:null;
 const base=baseReportRecords({...t,id:sourceId},materialIndex,kitchenInputTables.has(sourceId)?null:product),isMain=t.type.startsWith('1-');
 const reverseMaterial=page().singleStoreReceipt;
 const upstream=t.sourceTableId?kitchenWarehouseSource(reverseMaterial?0:materialIndex):null;
 const warehouseInput=upstream?(inputIndex??(reverseMaterial?materialIndex:undefined)):undefined;
 const upstreamCount=warehouseInput!=null?Number(Boolean(upstream.inputs[warehouseInput])):upstream?.inputs.length;
 const count=isMain?(upstreamCount??(forward&&sourceId!=='tb_kitchenProduction'?3:1)):sourceId==='stb_storeRsecvRecord'||isReverseReport()&&sourceId==='stb_routeRecord'?1:4;
 const pathCode=parentPath.map(i=>i+1).join('-')||'root';
 return Array.from({length:count},(_,i)=>{
  const original=base[i%base.length],values={...original.values},suffix=pathCode+'-'+(i+1);let parentRecordKey=null;
  for(const f of reportRecordFields(t)){
   if(!isReverseReport()&&(/^(id|guid)$/.test(f.key)||f.isPrimary))values[f.key]=sourceId+'-'+materialIndex+'-'+suffix;
   if(forward&&/单号|单据编号/.test(f.name)&&!/采购订单/.test(f.name))values[f.key]=String(values[f.key]).replace(/-R\d+.*$/,'')+'-R'+suffix;
   if(forward&&/^(warehouseCode|dcCode)$/.test(f.key))values[f.key]='WH'+String((parentPath[0]??i)+1).padStart(3,'0');
   if(forward&&['storeCode','sapStoreCode','consigneeUnitCode'].includes(f.key))values[f.key]='51'+(41+(parentPath[0]??i)%3);
   if(forward&&f.key==='consigneeUnitName')values[f.key]=storeNames[(parentPath[0]??i)%3];
  }
  if(product)applyForwardReportBranch(values,sourceId,product,materialIndex,parentPath,i);
  if(upstream)applyKitchenWarehouseSource(values,t,upstream,warehouseInput??parentPath[0]??i);
  // Resolve child foreign keys from the selected parent record, including nested receipt details.
  if(parentPath.length){
   const link=reportLinks(page(),true).find(l=>l.tables.some(x=>x.id===t.id)),pt=link?.tables.find(x=>x.id===t.parent);
   if(pt){const pr=reportRecords(pt,materialIndex,parentPath.slice(0,-1),inputIndex)[parentPath.at(-1)];
    if(pr){parentRecordKey=pr._recordKey;const pv=pr.values;
    const shared=['billNumber','purchaseCode','storeCode','sapStoreCode','purchaseOrderNo','receiptCode','receiptId',
      'shipmentId','productionOrderNo','factoryCode','factoryName','warehouseCode','locationCode','departCode','taskId',
      'orderId','orderDetailId','lineNo','itemCode','itemName','lot','shipFromCode','shipFromName','vendorCode','carNumber',
      'driverName','supplyAbilityId'];
     for(const k of shared)if(k in values&&k in pv)values[k]=pv[k];
     if(sourceId==='stb_materialReceipt_detail'){
      const order=link.tables.find(table=>table.id===pt.parent);
      values.productionOrderNo=reportRecords(order,materialIndex)[parentPath[0]]?.values.productionOrderNo??'—';
     }
     if(sourceId==='stb_storeRsecvRecord')values.purchaseOrdeNo=pv.purchaseOrderNo??'—';
     if('supplierNum' in values&&pv.shipFromCode)values.supplierNum=pv.shipFromCode;
     if('supplierName' in values&&pv.shipFromName)values.supplierName=pv.shipFromName;
     if(sourceId==='stb_supplyCapabilityList')Object.assign(values,{supplierNum:pv.supplierNum,supplierName:pv.supplierName});
     if('purchaseOrderCode' in values&&pt.id.endsWith('tb_whAcceptRecord'))values.purchaseOrderCode=pv.code;
    }
   }
  }
  enrichReportNames(t,values);
  return {...original,_index:i,values,_recordKey:t.id+'-'+materialIndex+'-'+suffix,_parentKey:parentRecordKey,_path:[...parentPath,i]};
 });
}



function openReportRelated(el){
 const link=reportLinks().find(l=>l.id===el.dataset.link),table=link.tables.find(t=>t.id===el.dataset.table),parentPath=JSON.parse(el.dataset.path),material=Number(el.dataset.material);
 const inputIndex=el.hasAttribute('data-input-index')?Number(el.dataset.inputIndex):undefined;
 const pt=link.tables.find(t=>t.id===table.parent),pr=reportRecords(pt,material,parentPath.slice(0,-1),inputIndex)[parentPath.at(-1)];
 state.reportModalStack||=[];if(state.overlay?.task==='report-child')state.reportModalStack.push({...state.overlay});else state.reportModalStack=[];
 openOverlay(table.name,'',(state.reportModalStack.length?btn('返回上一级','report-related-back','plain'):'')+btn('关闭','close-overlay','plain'),'dialog report-record-dialog','report-child',{linkId:link.id,tableId:table.id,material,inputIndex,parentPath,parent:table.parent,parentRecordKey:pr._recordKey});
}

function publicRangeCounts(rows){return `${rows.length} 份报告 · ${new Set(rows.map(r=>r['菜品编码'])).size} 个菜品 · ${new Set(rows.map(r=>r['门店编码'])).size} 家门店`;}
function publicFilterSummary(){const items=Object.entries(state.filters).filter(([,v])=>typeof v==='object'?v.start||v.end:v);return items.length?items.map(([n,v])=>n+'：'+(typeof v==='object'?(v.start||'不限')+' 至 '+(v.end||'不限'):v)).join('；'):'全部报告（未设置筛选条件）';}
function publicReportSelectionHTML(){
 state.closedSelection||=new Set();const all=filteredRows(page()),available=all.filter(r=>r['报告状态']!=='已关闭'),selected=records(page()).filter(r=>state.closedSelection.has(r._key)&&r['报告状态']!=='已关闭');
 return `<div class="public-scope-summary"><strong>当前查询命中：${publicRangeCounts(all)}</strong><span>可关闭 ${available.length} 份 · 已关闭 ${all.length-available.length} 份</span><p>${esc(publicFilterSummary())}</p></div><div class="public-batch-bar"><span>已选择 ${publicRangeCounts(selected)}（支持跨页）</span>${btn('选择全部筛选结果（'+available.length+'）','public-select-filtered','plain',available.length?'':'disabled')}${btn('批量关闭溯源报告','public-close-batch','plain',selected.length?'':'disabled')}${btn('清空选择','public-clear-selection','text',selected.length?'':'disabled')}</div><p class="note public-selection-note">表头复选框仅选择本页；全部筛选结果会跨页选择。搜索或重置条件后将清空选择。批量关闭只影响确认清单中的既有报告。</p>`;
}
function openPublicClose(keys){
 const rows=records(page()).filter(r=>keys.includes(r._key)&&r['报告状态']!=='已关闭');if(!rows.length){toast('请选择尚未关闭的报告');return}
 const filters=publicFilterSummary();
 openOverlay('确认关闭消费者溯源报告',`<div class="public-close-impact"><strong>本次影响：${publicRangeCounts(rows)}</strong><p>${esc(filters)}</p></div><p>仅关闭以下固定清单中的报告；未选报告和未来新报告不受影响。内部证据保留，重新生成不会自动开启报告。</p><div class="field"><label>事件编号（选填）</label><input id="public-close-event" maxlength="60" placeholder="填写关联舆情或食安事件编号"></div><div class="field"><label>关闭原因 <span class="required">*</span></label><textarea id="public-close-reason" maxlength="500" placeholder="请填写本次关闭原因，便于核查与留痕"></textarea></div><p class="error" id="public-close-error" role="alert"></p><div class="close-report-list">${rows.map(r=>`<p><span class="code">${esc(r['消费者溯源报告编码'])}</span> · ${esc(r['门店名称'])} · ${esc(r['菜品名称'])}</p>`).join('')}</div><p class="note">当前为本地演示，关闭状态保存在本机浏览器。</p>`,btn('取消','close-overlay','plain')+btn('确认关闭 '+rows.length+' 份报告','public-close-confirm','primary'),'dialog','public-close',{keys:rows.map(r=>r._key),filterSummary:filters});
}
function confirmPublicClose(){
 if(state.overlay?.task!=='public-close')return;const reason=$('#public-close-reason').value.trim(),event=$('#public-close-event').value.trim();if(!reason){$('#public-close-error').textContent='请填写关闭原因后再确认。';$('#public-close-reason').focus();return}
 const keys=new Set(state.overlay.keys),time=new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}),filterSummary=state.overlay.filterSummary;let count=0;
 const updated=records(page()).map(r=>{if(!keys.has(r._key)||r['报告状态']==='已关闭')return r;count++;return {...r,'报告状态':'已关闭',_closedAt:time,_closedBy:'食安管理员',_closeReason:reason,_closeEvent:event,_closeHistory:[...(r._closeHistory||[]),{time,operator:'食安管理员',reason,event,filterSummary}]}});
 try{localStorage.setItem('lxj-prototype-v1',JSON.stringify({...dataStore,'public-report':updated}))}catch{toast('本地保存失败，尚未关闭报告');return}
 dataStore['public-report']=updated;state.closedSelection=new Set();state.pageNo=1;closeOverlay();render();openOverlay('批量关闭结果',`<div class="public-close-impact"><strong>成功 ${count} 份 · 失败 0 份 · 已关闭跳过 ${keys.size-count} 份</strong></div><p>报告已在当前原型中关闭。未选报告保持原状态。</p><div class="close-report-list">${updated.filter(r=>keys.has(r._key)).map(r=>`<p>${esc(r['消费者溯源报告编码'])} · ${esc(r['门店名称'])} · 已关闭</p>`).join('')}</div>`,btn('完成','close-overlay','primary'));toast('已关闭 '+count+' 条消费者溯源报告');
}

function alertSelect(name,choices,value,placeholder='请选择'){
 return `<select name="${esc(name)}"><option value="">${placeholder}</option>${choices.map(x=>{const v=typeof x==='string'?x:x.value,label=typeof x==='string'?x:x.label;return `<option value="${esc(v)}" ${v===value?'selected':''}>${esc(label)}</option>`}).join('')}</select>`;
}
function alertTemplateChoices(type){const id={'菜品':'dish-template-detail','原料':'material-template','供应商':'supplier-template'}[type]||'material-template';return records(PAGES.find(p=>p.id===id)).filter(r=>overviewIsActive(r)).map(r=>({value:r._key,label:(r['模板名称']||'溯源模板')+' '+(r['版本号']||'V1.0')+' · '+r['模板编码']}))}
function alertNamedRecords(id,field){return [...new Map(records(PAGES.find(p=>p.id===id)).filter(r=>r['状态']==='启用').map(r=>[r[field],r])).values()].filter(r=>r[field]&&r[field]!=='—')}
function alertConfigurationHTML(v){
 if(!['菜品','原料','供应商'].includes(v['告警覆盖类型']))v['告警覆盖类型']=({'按菜品模板':'菜品','按供应商模板':'供应商'}[v['适配模板范围']]||'原料');
 if(!['启用','禁用'].includes(v['配置状态']))v['配置状态']=v['状态']==='禁用'?'禁用':'启用';
 if(!['是','否'].includes(v['是否只发送对应门店人员']))v['是否只发送对应门店人员']='否';
 if(!['告警条件累加','多告警值对比','全局告警条件'].includes(v['告警类型']))v['告警类型']='告警条件累加';
 if(!v['配置名称']||v['配置名称']==='—')v['配置名称']=v['告警配置名称']||'';
 if(!v['配置说明']||v['配置说明']==='—')v['配置说明']=v['告警说明']||'';
 if(v._global==='保质期不足'&&!v['全局告警条件'])v['全局告警条件']='保质期剩余不足';
 const field=(name,control,required=false,cls='')=>`<div class="alert-field ${cls}"><label>${required?'<span class="required">*</span>':''}${esc(name)}</label><div class="alert-control">${control}</div></div>`;
 const switcher=(name,on,off)=>`<input type="hidden" name="${name}" value="${esc(v[name])}"><span class="muted">${off}</span><button type="button" class="switch ${v[name]===on?'on':''}" role="switch" aria-checked="${v[name]===on}" data-act="alert-switch" data-name="${name}" data-on="${on}" data-off="${off}"><span class="switch-track"></span></button><span>${on}</span>`;
 const radios=(name,choices)=>`<div class="alert-radio-options">${choices.map(x=>`<label><input type="radio" name="${name}" value="${x}" ${v[name]===x?'checked':''}>${x}</label>`).join('')}</div>`;
 const levels=alertNamedRecords('alert-level','告警级别名称'),groups=alertNamedRecords('alert-group','告警用户组名称'),level=levels.find(r=>r['告警级别名称']===v['告警级别']);
 const actions=level?level['告警方式']==='IM通知'?'IM通知、系统记录':'系统记录':'选择级别后显示';v['告警动作']=actions;
 const name=v['配置名称']||'',description=v['配置说明']||'';
 const basics=`<div class="alert-metadata"><span>配置编码：<b>${esc(state.editor.isNew?'保存后生成':v['配置编码']||v['告警配置编码'])}</b></span><span>创建时间：${esc(state.editor.isNew?'保存后生成':v['创建时间'])}</span><span>创建人：${esc(state.editor.isNew?'食安管理员':v['创建人'])}</span></div><div class="alert-form-fields">`+
 field('配置名称',`<div class="counted-control"><input name="配置名称" maxlength="20" value="${esc(name)}"><span data-count-for="配置名称">${name.length} / 20</span></div>`,true)+
 field('配置状态',switcher('配置状态','启用','禁用'))+
 field('配置说明',`<div class="counted-control"><textarea name="配置说明" maxlength="100" placeholder="请输入">${esc(description)}</textarea><span data-count-for="配置说明">${description.length} / 100</span></div>`)+`</div>`;
 const coverage=`<div class="alert-form-fields">${field('请选择',radios('告警覆盖类型',['菜品','原料','供应商']))}${field('适配模板范围',alertSelect('适配模板范围',alertTemplateChoices(v['告警覆盖类型']),v['适配模板范围']),true)}</div>`;
 const mode=v['告警类型'],condition=mode==='全局告警条件'?field('告警条件',alertSelect('全局告警条件',['保质期剩余不足','溯源必填字段为空','IOT设备异常','门店IOT设备温度超标'],v['全局告警条件']||v._global),true):alertConditionsHTML(mode);
 const range=(v['告警时间']||'09:00-22:00').split('-');if(v._alertStart!==undefined)range[0]=v._alertStart;if(v._alertEnd!==undefined)range[1]=v._alertEnd;
 const details=`<div class="alert-form-fields">${field('告警类型',radios('告警类型',['告警条件累加','多告警值对比','全局告警条件']),true)}${condition}
 ${field('告警级别',`<div class="alert-inline">${alertSelect('告警级别',levels.map(r=>r['告警级别名称']),v['告警级别'])}<span>告警动作：<strong>${esc(actions)}</strong></span><input type="hidden" name="告警动作" value="${esc(actions)}"><label>告警频率</label>${alertSelect('告警频率',['不限制','1小时一次','12小时一次','24小时一次'],v['告警频率']||'不限制')}</div>`,true)}
 ${field('告警用户组',alertSelect('告警用户组',groups.map(r=>r['告警用户组名称']),v['告警用户组']),true)}
 ${field('时间范围',`<div class="alert-inline"><input type="time" name="_alertStart" aria-label="告警开始时间" value="${esc(range[0])}"><span>至</span><input type="time" name="_alertEnd" aria-label="告警结束时间" value="${esc(range[1]==='24:00'?'23:59':range[1])}"></div>`)}
 ${field('是否只发送对应门店人员',switcher('是否只发送对应门店人员','是','否'))}</div>`;
 return `<form id="editor-form" class="alert-editor">${panel('配置基本信息',basics)}${panel('告警覆盖范围',coverage)}${panel('配置详情',details)}</form>`;
}
function alertConditionsHTML(mode){return `<div class="alert-condition-list">${state.conditions.map((c,i)=>`<div class="condition"><div class="form-grid">${[['link','告警环节',['到货验收','大仓存储','大仓出库','门店配送','门店收货','门店存储']],['object','告警信息',['温度记录','收货记录','质检单']],['field','告警字段',['记录温度','采集时间','生产日期','整体数据集']]].map(([key,label,opts])=>`<div class="field"><label>${label}</label>${conditionSelect(key,opts,c[key],i)}</div>`).join('')}</div><div class="rule-row"><span>条件 ${i+1}</span>${conditionSelect('operator',['大于','小于','等于','不等于','大于等于（≥）','小于等于（≤）','为空','不为空','包含','不包含'],c.operator,i)}<input data-cond="value" data-num="${i}" aria-label="告警值" value="${esc(c.value)}"><span>${mode==='多告警值对比'?'参与数值对比':'条件同时满足'}</span>${btn('×','condition-delete','text',`type="button" data-num="${i}" aria-label="删除条件"`)}</div></div>`).join('')}${mode==='多告警值对比'?`<div class="alert-inline"><span>告警值一</span>${alertSelect('对比算法',['+','−','×','÷'],state.editor.values['对比算法']||'+')}<span>告警值二，结果大于</span><input type="number" name="对比阈值" value="${esc(state.editor.values['对比阈值']??0)}"></div>`:''}${btn('添加告警值','condition-add','plain','type="button"')}</div>`}
function validateAlert(values){
 for(const n of ['配置名称','适配模板范围','告警级别','告警用户组','告警频率'])if(!values[n]||values[n]==='—'){toast('请选择或填写'+n);return false}
 if(values['配置名称'].trim().length===0||values['配置名称'].length>20||String(values['配置说明']||'').length>100){toast('配置名称限20字，配置说明限100字');return false}
 if(!alertTemplateChoices(values['告警覆盖类型']).some(x=>x.value===values['适配模板范围'])){toast('请选择当前覆盖类型下的有效模板');return false}
 if(values['告警类型']==='全局告警条件'&&!values['全局告警条件']){toast('请选择全局告警条件');return false}
 if(values['告警类型']!=='全局告警条件'&&(!state.conditions.length||state.conditions.some(c=>!c.field||!c.operator||(!['为空','不为空'].includes(c.operator)&&!String(c.value).trim())))){toast('请配置完整的告警条件');return false}
 if(values['告警类型']==='多告警值对比'&&(state.conditions.length<2||!Number.isFinite(Number(values['对比阈值'])))){toast('多告警值对比至少需要两个告警值和有效阈值');return false}
 if(!values._alertStart||!values._alertEnd||values._alertStart>=values._alertEnd){toast('请选择有效时间范围，结束时间须晚于开始时间');return false}
 values['告警时间']=values._alertStart+'-'+values._alertEnd;values['状态']=values['配置状态'];values['告警配置名称']=values['配置名称'];values['告警说明']=values['配置说明'];return true;
}

const init=location.hash.slice(1).split('/');if(PAGES.some(p=>p.id===init[0])){state.page=init[0];state.index=Number(init[2])||0}state.openGroups.add(page().group);render();

function downloadDataURL(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click()}

document.addEventListener('pointerover',e=>{const anchor=e.target.closest('[data-overview-ring]');if(anchor)overviewShowRingTooltip(anchor)});
document.addEventListener('pointerout',e=>{const anchor=e.target.closest('[data-overview-ring]');if(anchor&&!anchor.contains(e.relatedTarget))overviewHideRingTooltip()});
document.addEventListener('focusin',e=>{if(e.target.matches('[data-overview-ring]'))overviewShowRingTooltip(e.target)});
document.addEventListener('focusout',e=>{if(e.target.matches('[data-overview-ring]'))overviewHideRingTooltip()});
window.addEventListener('scroll',overviewHideRingTooltip,true);

function deliveryRouteMapHTML(link,materialIndex,record){
 const material=reportMaterials(page(),row())[materialIndex],source=material.sourceReport||row(),ctx=materialReverseContext(source);
 const key=page().id+':'+row()._key+':'+source._key,origin='发货仓储 '+ctx.warehouseCode,destination=ctx.storeName;
 const task=reportTableRecords(link,link.tables.find(t=>t.id==='tb_distRecord'),materialIndex)[0]?.values||{};
 const shipping=reportTableRecords(link,link.tables.find(t=>t.id==='stb_shippingManagement'),materialIndex)[0]?.values||{};
 const points=[[110,280],[250,280],[250,220],[410,220],[410,140],[600,140],[600,100],[840,100]];
 state.routePlayback||={};
 const model=state.routePlayback[key]||={progress:0,playing:!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,speed:1};
 Object.assign(model,{points,origin,destination,startTime:shipping.departTime||'2026-09-28 08:00:00',endTime:task.storeArrivalTime||ctx.receiptTime});
 return `<div class="delivery-route-map" data-route-map="${esc(key)}">
  <div class="route-map-heading"><div><h4>运输轨迹</h4><span class="muted">${esc(record.values.departCode)} · ${esc(task.carNumber||'—')}</span></div><span class="route-demo-tag">演示回放</span></div>
  <div class="route-endpoints"><div><span class="route-node start">起</span><div><strong>${esc(origin)}</strong><small>发车时间 ${esc(model.startTime)}</small></div></div><span class="route-direction">→</span><div><span class="route-node end">终</span><div><strong>${esc(destination)}</strong><small>到达时间 ${esc(model.endTime)}</small></div></div></div>
  <div class="route-map-canvas">
   <svg viewBox="0 0 960 380" role="img" aria-label="配送路线示意地图，从${esc(origin)}到${esc(destination)}">
    <rect width="960" height="380" fill="#f1f5f2"/>
    <g fill="#e5eee8" stroke="#dce6df"><rect x="24" y="26" width="174" height="124" rx="12"/><rect x="274" y="30" width="102" height="86" rx="8"/><rect x="442" y="24" width="118" height="86" rx="8"/><rect x="642" y="24" width="114" height="48" rx="8"/><rect x="790" y="144" width="140" height="82" rx="8"/><rect x="24" y="188" width="174" height="52" rx="8"/><rect x="280" y="254" width="92" height="98" rx="8"/><rect x="450" y="250" width="110" height="98" rx="8"/><rect x="26" y="316" width="174" height="42" rx="8"/></g>
    <path d="M490 380C550 300 650 330 680 255S690 190 760 160S870 150 960 176" fill="none" stroke="#d1e6ee" stroke-width="40"/>
    <g fill="none" stroke="#fff" stroke-width="18"><path d="M0 170H960 M0 280H960 M250 0V380 M410 0V380 M600 0V380 M840 0V380 M0 100H960 M0 220H960"/></g>
    <g fill="none" stroke="#dce5df" stroke-width="1"><path d="M0 170H960 M0 280H960 M250 0V380 M410 0V380 M600 0V380 M840 0V380 M0 100H960 M0 220H960"/></g>
    <g fill="#a7b9ab" font-size="13"><text x="88" y="82">仓储园区</text><text x="453" y="70">城市配送</text><text x="790" y="195">门店服务区</text><text x="700" y="330" fill="#87b0bf">水域</text></g>
    <polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round"/>
    <polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#99c9ae" stroke-width="6" stroke-linejoin="round" stroke-dasharray="7 5"/>
    <polyline data-route-completed fill="none" stroke="#008042" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(110 280)"><circle r="13" fill="#008042" stroke="#fff" stroke-width="3"/><text y="4" text-anchor="middle" font-size="12" fill="#fff">起</text></g>
    <g transform="translate(840 100)"><circle r="13" fill="#e6a23c" stroke="#fff" stroke-width="3"/><text y="4" text-anchor="middle" font-size="12" fill="#fff">终</text></g>
    <g font-size="12" fill="#333"><rect x="44" y="303" width="150" height="30" rx="5" fill="#fff"/><text x="119" y="323" text-anchor="middle">${esc(origin)}</text><rect x="724" y="44" width="204" height="30" rx="5" fill="#fff"/><text x="826" y="64" text-anchor="middle">${esc(destination)}</text></g>
    <g data-route-vehicle transform="translate(110 280)"><circle r="23" fill="#008042" fill-opacity=".12"/><circle r="17" fill="#008042" stroke="#fff" stroke-width="3"/><path d="M-10-7H3V5H-10Z M3-3H7L11 1V5H3 M-7 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M7 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></g>
    <g transform="translate(916 306)" fill="#7f9988"><path d="M0-18L-6 2L0-2L6 2Z"/><text y="18" text-anchor="middle" font-size="12">N</text></g>
   </svg>
   <div class="route-map-readout"><span data-route-status>待发车</span><strong data-route-time>08:00:00</strong><span data-route-percent>0%</span></div>
  </div>
  <div class="route-playback-controls">${btn('暂停','route-play','primary')}${btn('重新播放','route-restart','plain')}<label class="route-progress-control"><span class="sr-only">配送进度</span><input type="range" min="0" max="100" step="0.1" value="0" data-route-progress aria-label="配送轨迹回放进度"></label><label class="route-speed-control">速度<select data-route-speed aria-label="配送轨迹回放速度"><option value="1" ${model.speed===1?'selected':''}>1×</option><option value="2" ${model.speed===2?'selected':''}>2×</option><option value="4" ${model.speed===4?'selected':''}>4×</option></select></label></div>
  <p class="route-map-note">示意地图 · 轨迹为演示数据，未接入实时 GPS。</p>
 </div>`;
}
function routePosition(points,progress){
 const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
 let distance=lengths.reduce((a,b)=>a+b,0)*Math.max(0,Math.min(1,progress));const completed=[points[0]];
 for(let i=0;i<lengths.length;i++){
  if(distance<=lengths[i]){const ratio=lengths[i]?distance/lengths[i]:0,point=points[i].map((v,j)=>v+(points[i+1][j]-v)*ratio);return {point,completed:[...completed,point]}}
  distance-=lengths[i];completed.push(points[i+1]);
 }
 return {point:points.at(-1),completed};
}
function paintDeliveryRoute(root,model){
 const {point,completed}=routePosition(model.points,model.progress);
 $('[data-route-vehicle]',root).setAttribute('transform',`translate(${point[0]} ${point[1]})`);
 $('[data-route-completed]',root).setAttribute('points',completed.map(p=>p.join(',')).join(' '));
 const parse=t=>{const [h,m,s]=t.slice(11).split(':').map(Number);return h*3600+m*60+s},seconds=Math.round(parse(model.startTime)+(parse(model.endTime)-parse(model.startTime))*model.progress),time=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 $('[data-route-time]',root).textContent=time;$('[data-route-percent]',root).textContent=Math.round(model.progress*100)+'%';
 const status=model.progress>=1?'已到达':model.progress===0?'待发车':model.playing?'运输中':'已暂停';
 $('[data-route-status]',root).textContent=status;
 const play=$('[data-act="route-play"]',root);play.textContent=model.playing?'暂停':model.progress>=1?'再次播放':'播放';play.setAttribute('aria-pressed',String(model.playing));
 const range=$('[data-route-progress]',root);range.value=String(model.progress*100);range.setAttribute('aria-valuetext',Math.round(model.progress*100)+'%，'+time+'，'+status);
}
function startDeliveryRouteAnimation(){
 if(state.routeAnimationFrame&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(state.routeAnimationFrame);state.routeAnimationFrame=null;
 const roots=$$('[data-route-map]');roots.forEach(root=>paintDeliveryRoute(root,state.routePlayback[root.dataset.routeMap]));
 if(!roots.some(root=>state.routePlayback[root.dataset.routeMap].playing)||typeof requestAnimationFrame!=='function')return;
 let previous=null;
 const frame=now=>{const delta=previous===null?0:Math.min((now-previous)/1000,.2);previous=now;let playing=false;
  for(const root of roots){if(!root.isConnected)continue;const model=state.routePlayback[root.dataset.routeMap];if(model.playing){const bounds=$('.route-map-canvas',root).getBoundingClientRect();if(bounds.bottom>60&&bounds.top<innerHeight){model.progress=Math.min(1,model.progress+delta*model.speed/24);if(model.progress>=1)model.playing=false;paintDeliveryRoute(root,model)}}playing||=model.playing}
  state.routeAnimationFrame=playing?requestAnimationFrame(frame):null;
 };
 state.routeAnimationFrame=requestAnimationFrame(frame);
}
function controlDeliveryRoute(el,action){
 const root=el.closest('[data-route-map]'),model=state.routePlayback?.[root?.dataset.routeMap];if(!model)return;
 if(action==='route-play'){if(model.progress>=1)model.progress=0;model.playing=!model.playing;}
 if(action==='route-restart'){model.progress=0;model.playing=true;}
 if(action==='seek'){model.progress=Math.max(0,Math.min(1,Number(el.value)/100));model.playing=false;}
 if(action==='speed')model.speed=Number(el.value);
 startDeliveryRouteAnimation();
}

function detailDemoValues(i=0){return {
 '车间':i%2?['调理车间']:['调理车间','熟制车间'],
 '流水线':i%2?['调理一线']:['调理一线','熟制二线'],
 '班组':i%2?['调理一班']:['调理一班','熟制二班'],
 '验收标准编号':'YS-DEMO-'+String(i+1).padStart(4,'0'),'标准版本':'V1.0',
 '感官要求':'色泽、气味正常，无异物；以该原料正式标准为准',
 '包装要求':'包装完整、标识清晰，无破损或渗漏',
 '验收温度要求':'按物料温层及采购验收标准核对',
 '随货资料要求':'随货单、批次信息及对应检验凭证齐全',
 '标准说明':'原型示例字段与内容，非正式验收依据',
 '健康证图片':'演示凭证','有效日期起':'2026-09-01','有效日期止':'2027-08-31'
};}
function multiValueHTML(values){return `<div class="multi-value">${values.map(v=>`<span class="value-chip">${esc(v)}</span>`).join('')}</div>`;}
function openDriverHealth(){
 const image=String(row()['健康证图片']??'');
 const body=/^https?:\/\//i.test(image)
  ?`<div class="health-document"><img src="${esc(image)}" alt="健康证图片" style="max-width:100%"></div>`
  :'<div class="health-document">暂无健康证图片</div>';
 openOverlay('健康证图片',body,btn('返回司机详情','driver-health-back','plain'));
}
function registerReportExport(key,payload){state.reportExports||=new Map();state.reportExports.set(key,payload);return key;}
function reportCSVCell(value,literal=false){const text=Array.isArray(value)?value.join('；'):value;let s=(literal?String(text??''):displayTerms(text)).replace(/主表|子表|孙表/g,'').replace(/大仓/g,'仓储');if(/^[\s]*[=+@-]/.test(s)&&!/^[-+]\d+(\.\d+)?$/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function reportCSV(payload){
 const header=payload.headers.map(value=>reportCSVCell(value,payload.literalHeaders)).join(',');
 const body=payload.rows.map(row=>row.map(value=>reportCSVCell(value)).join(','));
 return '\uFEFF'+[header,...body].join('\r\n');
}
function exportReportTable(key){const payload=state.reportExports?.get(key);if(!payload?.rows.length){toast('暂无可导出的数据');return}const name=displayTerms(page().name+'-'+payload.name).replace(/主表|子表|孙表/g,'').replace(/大仓/g,'仓储').replace(/[\\/:*?"<>|]/g,'-');download(reportCSV(payload),name+'.csv');toast('已导出 '+payload.rows.length+' 条记录（含所有匹配分页）');}
// Resolve material criteria on the same reverse-report branch, never combine unrelated material/batch matches.
function publicScopeMatches(r){
 const names=['原料编码','原料名称','原料批次号','供应商编码','供应商名称','关联原料报告编码'];
 const criteria=Object.entries(state.filters).filter(([name,value])=>names.includes(name)&&value);
 if(!criteria.length)return true;
 return reportConstituentRows(page(),r).some(source=>criteria.every(([name,value])=>{
  const key=({'供应商名称':'原料供应商','关联原料报告编码':'关联原料溯源报告'})[name]||name;
  const actual=String(source[key]||'');
  return matchesDisplayText(actual,value,!name.endsWith('名称'));
 }));
}

// Qualification evidence is moved to the report overview; preserve its original document scope.
function isSupplierQualification(t){return /supplierQualification/i.test(t.id)||/供应商资质/.test(t.name);}
function reportQualificationContext(){
 const p=page(),r=row(),links=reportLinks(p,true),materials=reportMaterials(p,r);
 const products=p.id==='forward'?forwardReportProducts(r):materials;
 const upstreamMaterials=p.singleStoreReceipt?reverseWarehouseMaterials():materials;
 const tables=[];
 for(const id of ['stb_suppQualInfo','stb_supplyCapabilityList']){
  const definition=links.flatMap(l=>l.tables).find(t=>t.id===id),rows=[];
  for(const link of links)for(const table of link.tables.filter(t=>t.id===id||t.sourceTableId===id)){
   const scope=link.upstream?upstreamMaterials:products;
   scope.forEach((_,m)=>reportInlinePaths(link,table,m).forEach(path=>rows.push(...reportRecords(table,m,path))));
  }
  tables.push({...definition,id:'summary_'+id,parent:null,_summaryRecords:rows});
 }
 return {rows:tables[0]._summaryRecords,link:{id:'summary_supplierQualification',name:'供应商资质',tables}};
}
function reportQualificationHTML(){
 const {link}=reportQualificationContext();
 return link.tables.map(t=>panel(t.name,`<div class="tab-body">${reportDataTable(link,t,0)}</div>`)).join('');
}

// Report constituents are resolved from the report's linked reverse records, preserving batches and receipts.
function reportConstituentFields(){return ['原料编码','原料名称','原料批次号','实收数量','原料供应商','关联原料溯源报告']}
function reportConstituentRows(p,r,linkedDish=p.id==='public-report'?consumerLinkedDishReport(r):null){
 const owner=linkedDish||r;
 const sourcePage=PAGES.find(p=>p.id==='material-reverse'),all=records(sourcePage);
 const valid=v=>v!==undefined&&v!==null&&v!==''&&v!=='—';
 return [...new Map(dishReverseReports(owner).map(source=>[source._key,source])).values()].map(source=>{
  const ctx=materialReverseContext(source),supplier=[source['原料供应商'],source['供应商名称']].find(valid)||'—';
  return {'原料编码':ctx.materialCode,'原料名称':ctx.materialName,'原料批次号':ctx.batchCode,'实收数量':source['实收数量']??ctx.quantity,'原料供应商':supplier,'供应商编码':ctx.supplierCode,'门店收货时间':ctx.receiptTime,'关联原料溯源报告':source['溯源报告编码'],_sourceKey:source._key,_index:all.indexOf(source)};
 });
}
function openReportConstituents(){openOverlay('构成原料说明','',btn('关闭','close-overlay','plain'),'dialog report-record-dialog','report-materials',{rows:reportConstituentRows(page(),row()),query:'',pageNo:1,size:10})}
function filteredConstituents(o){return o.rows.filter(r=>!o.query||reportConstituentFields().some(f=>matchesDisplayText(r[f],o.query)))}
function reportConstituentsHTML(o){
 const all=filteredConstituents(o),rows=pageRows(all,o),fields=reportConstituentFields();
 return `<p class="note">按当前报告关联的原料收货记录展示，同一原料的不同批次或收货记录分别保留。点击报告编码可在新标签页查看对应原料逆向报告。</p><div class="sub-filter"><input id="constituents-query" aria-label="查询构成原料" value="${esc(o.query)}" placeholder="原料编码 / 名称 / 批次 / 供应商 / 报告编码">${btn('搜索','constituents-search','primary')}${btn('重置','constituents-reset','info')}<span class="right">${btn('导出','constituents-export','plain')}</span></div><div class="table-scroll"><table class="data-table report-constituents"><thead><tr>${fields.map(f=>`<th>${f}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${fields.map(f=>`<td>${f==='关联原料溯源报告'?`<a class="text code" href="${esc(reportConstituentHref(r._index))}" target="_blank" rel="noopener">${esc(r[f])}</a>`:esc(r[f])}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${fields.length}" class="empty">暂无关联原料记录</td></tr>`}</tbody></table></div>${pagination(all.length,o,'constituents')}`;
}
function reportConstituentHref(index){const url=new URL(location.href);url.searchParams.delete('templateContext');url.hash='material-reverse/detail/'+index;return url.href}
function traceStageName(name){const value=templateNormalName(name).replace(/储存$/,'存储').replace(/大仓/g,'仓储');return {'到货验收':'仓储入库','门店配送':'物流配送'}[value]||value}
function traceDefinitionValues(r){const list=Array.isArray(r['非必要溯源环节'])?r['非必要溯源环节']:[];return {forward:traceStageName(r['正向溯源开始环节']&&r['正向溯源开始环节']!=='—'?r['正向溯源开始环节']:'仓储入库'),reverse:traceStageName(r['逆向溯源开始环节']&&r['逆向溯源开始环节']!=='—'?r['逆向溯源开始环节']:'门店收货'),optional:[...new Set(list.map(traceStageName))]}}
// Build each material/supplier branch before deduplication; never union different paths.
function traceDefinitionChains(r){
 const graph=overviewGraph(r),chains=new Map();
 for(const branch of graph.branches){
  if(!branch.node.active||!branch.node.stages.some(stage=>stage.links.length))continue;
  const suppliers=branch.suppliers.filter(node=>node.active&&node.stages.some(stage=>stage.links.length));
  for(const supplier of suppliers.length?suppliers:[null]){
   const nodes=[graph.dish,branch.node,...(supplier?[supplier]:[])],choices=new Map(),sequence=[],priorNodes=new Set();
   const materialNamesInPath=new Set(branch.node.stages.flatMap(stage=>stage.links.map(raw=>traceStageName(typeof raw==='string'?raw:raw.name))));
   for(const node of nodes){
    const local=[];
    for(const stage of node.stages)for(const raw of stage.links){
     const ref=templateNormalizeLink(raw,PAGES.find(p=>p.id===node.target)),name=traceStageName(ref.name);if(!name)continue;
     if(!choices.has(name))choices.set(name,{name,sources:[]});
     const label=({dish:'菜品',material:'原料',supplier:'供应商'}[node.type])+' · '+node.name+' · '+stage.name+' · '+ref.version;
     if(!choices.get(name).sources.includes(label))choices.get(name).sources.push(label);
     // Shared rings in successive templates are one node; retain the configured order within each template.
     if(node===graph.dish&&materialNamesInPath.has(name))continue;
     if(!priorNodes.has(name))sequence.push(name);local.push(name);
    }
    local.forEach(name=>priorNodes.add(name));
   }
   if(!sequence.length)continue;
   const key='chain:'+JSON.stringify(sequence);
   if(!chains.has(key))chains.set(key,{key,sequence,choices:[...new Set(sequence)].map(name=>choices.get(name)),materials:[],suppliers:[]});
   const chain=chains.get(key),material=branch.node.material;
   if(!chain.materials.some(m=>m.code===material.code))chain.materials.push({...material});
   if(supplier&&!chain.suppliers.some(m=>m.code===supplier.code))chain.suppliers.push({name:supplier.name,code:supplier.code});
   for(const choice of choices.values()){
    const target=chain.choices.find(c=>c.name===choice.name);
    for(const source of choice.sources)if(!target.sources.includes(source))target.sources.push(source);
   }
  }
 }
 return [...chains.values()].map((chain,i)=>({...chain,label:'链路 '+(i+1)}));
}
function traceChainValues(r,chain){
 const names=new Set(chain.choices.map(c=>c.name)),saved=r._traceChainDefinitions?.[chain.key];
 // Legacy dish-level values migrate only once. New paths after migration use their own defaults.
 const input=saved||(!r._traceChainDefinitions?traceDefinitionValues(r):{forward:'仓储入库',reverse:'门店收货',optional:[]});
 const optional=[...new Set((input.optional||[]).map(traceStageName))].filter(n=>names.has(n));
 const start=n=>names.has(traceStageName(n))&&!optional.includes(traceStageName(n))?traceStageName(n):'';
 return {forward:start(input.forward),reverse:start(input.reverse),optional};
}
function traceDefinitionCell(r,field,index){
 const chains=traceDefinitionChains(r),key=field==='正向溯源开始环节'?'forward':field==='逆向溯源开始环节'?'reverse':'optional';
 const values=chains.map(chain=>{const v=traceChainValues(r,chain)[key];return Array.isArray(v)?v.join('、')||'未设置':v||'待定义'}),unique=[...new Set(values)];
 const text=!chains.length?'暂无链路':unique.length===1?unique[0]:'按链路配置（'+chains.length+' 条）';
 const title=chains.map((chain,i)=>chain.label+'：'+values[i]).join('；')||'暂无已启用的原料模板链路';
 return btn(text,'trace-definition-open','text',`data-index="${index}" title="${esc(title)}"`);
}
function traceDefinitionActivate(o,key){
 const chain=o.chains.find(c=>c.key===key);if(!chain)return;
 const draft=o.drafts[key];o.activeChainKey=key;o.choices=chain.choices;o.forward=draft.forward;o.reverse=draft.reverse;o.optional=new Set(draft.optional);
}
function traceDefinitionRemember(o){if(o.activeChainKey)o.drafts[o.activeChainKey]={forward:o.forward,reverse:o.reverse,optional:[...o.optional]}}
function openTraceDefinition(index){
 const r=records(PAGES.find(p=>p.id==='overview'))[index];if(!r)return;
 const chains=traceDefinitionChains(r),drafts=Object.fromEntries(chains.map(chain=>[chain.key,traceChainValues(r,chain)]));
 const meta={recordKey:r._key,dishCode:r['菜品编码'],dishName:r['菜品名称'],chains,drafts,dirtyKeys:new Set(),activeChainKey:'',choices:[],forward:'',reverse:'',optional:new Set(),legacy:!r._traceChainDefinitions&&!!r['正向溯源开始环节']&&r['正向溯源开始环节']!=='—'};
 if(chains.length)traceDefinitionActivate(meta,chains[0].key);
 openOverlay('溯源环节定义','',btn('取消','close-overlay','plain')+btn('保存修改','trace-definition-save','primary',chains.length?'':'disabled'),'dialog trace-definition-dialog','trace-definition',meta);
}
function traceDefinitionHTML(o){
 const chain=o.chains.find(c=>c.key===o.activeChainKey),invalid=[['正向',o.forward],['逆向',o.reverse]].filter(([,n])=>!o.choices.some(c=>c.name===n)||o.optional.has(n));
 const chooser=`<div class="trace-chain-picker field"><label for="trace-chain-select">选择链路</label><select id="trace-chain-select" data-trace-chain ${o.chains.length?'':'disabled'}>${o.chains.map(c=>`<option value="${esc(c.key)}" ${c.key===o.activeChainKey?'selected':''}>${esc(c.label+' · '+c.materials.map(m=>m.name).join('、')+' · '+c.choices.length+' 个环节'+(o.dirtyKeys.has(c.key)?' · 未保存':''))}</option>`).join('')||'<option>暂无可配置链路</option>'}</select><span class="muted">去重后共 ${o.chains.length} 条链路</span></div>`;
 const context=chain?`<div class="trace-chain-context"><div><label>关联原料</label>${chain.materials.map(m=>`<span class="value-chip">${esc(m.name)} · ${esc(m.code)}</span>`).join('')}</div>${chain.suppliers.length?`<div><label>关联供应商</label><span>${esc(chain.suppliers.map(m=>m.name+'（'+m.code+'）').join('、'))}</span></div>`:''}<div class="trace-chain-path" aria-label="当前链路环节顺序">${chain.sequence.map((name,i)=>`${i?'<span class="trace-chain-arrow" aria-hidden="true">→</span>':''}<span>${esc(name)}</span>`).join('')}</div><small>沿总览由菜品侧至来源侧展示；同一分支的公共环节合并。</small></div>`:'';
 return `<div class="trace-definition-summary"><strong>${esc(o.dishName)}</strong><span class="code">${esc(o.dishCode)}</span><p>${chain?esc(chain.label)+'　／　':''}正向开始：${esc(o.forward||'请选择')}　／　逆向开始：${esc(o.reverse||'请选择')}　／　非必要环节：${o.optional.size} 个</p></div>${chooser}${context}<p class="note">各原料及供应商分支先组成链路，按环节和排列顺序去重；相同链路的原料共用本条定义，不同链路独立配置。切换链路保留未保存修改，“保存修改”统一保存本次调整的 ${o.dirtyKeys.size||(chain?1:0)} 条链路。非必要环节不能作为任一方向起点。</p>${o.legacy?'<p class="note">原菜品级定义已按各链路的可用环节带入，保存后将按链路分别管理。</p>':''}${invalid.length&&chain?`<p class="trace-definition-warning">当前链路的${invalid.map(([label])=>label).join('、')}开始环节待定义，请从下表选择。</p>`:''}<div class="table-scroll"><table class="data-table trace-definition-table"><thead><tr><th>环节名称</th><th>关联模板来源</th><th>正向开始环节</th><th>逆向开始环节</th><th>非必要环节</th></tr></thead><tbody>${o.choices.map(c=>{const optional=o.optional.has(c.name),start=c.name===o.forward||c.name===o.reverse;return `<tr><td><strong>${esc(c.name)}</strong></td><td><span>${esc(c.sources[0])}</span>${c.sources.length>1?`<details><summary>另 ${c.sources.length-1} 个来源</summary>${c.sources.slice(1).map(source=>`<p>${esc(source)}</p>`).join('')}</details>`:''}</td>${['forward','reverse'].map((dir,i)=>`<td><label class="trace-definition-choice"><input type="radio" name="trace-definition-${dir}" data-trace-definition="${dir}" value="${esc(c.name)}" aria-label="${i?'逆向':'正向'}开始环节：${esc(c.name)}" ${o[dir]===c.name?'checked':''} ${optional?'disabled':''}><span>${optional?'不可选':'选择'}</span></label></td>`).join('')}<td><label class="trace-definition-choice" title="${start?'当前为开始环节，需先更换开始环节':'设为非必要环节'}"><input type="checkbox" data-trace-definition="optional" value="${esc(c.name)}" aria-label="非必要环节：${esc(c.name)}" ${optional?'checked':''} ${start?'disabled':''}><span>${start?'起点必需':'非必要'}</span></label></td></tr>`}).join('')||'<tr><td colspan="5" class="empty">暂无可配置链路，请先配置并启用菜品关联原料的模板。</td></tr>'}</tbody></table></div>`;
}
function saveTraceDefinition(){
 const o=state.overlay;if(o?.task!=='trace-definition'||!o.activeChainKey)return;
 const p=PAGES.find(p=>p.id==='overview'),rows=records(p),r=rows.find(r=>r._key===o.recordKey);if(!r)return;
 traceDefinitionRemember(o);
 const current=traceDefinitionChains(r),oldKeys=o.chains.map(c=>c.key).sort(),newKeys=current.map(c=>c.key).sort();
 if(JSON.stringify(oldKeys)!==JSON.stringify(newKeys)){toast('关联链路已变化，请重新打开后配置');return}
 const keys=o.dirtyKeys.size?[...o.dirtyKeys]:[o.activeChainKey];
 for(const key of keys){
  const chain=current.find(c=>c.key===key),draft=o.drafts[key],names=new Set(chain.choices.map(c=>c.name));
  let error='';
  if(!draft.forward||!draft.reverse||![draft.forward,draft.reverse].every(n=>names.has(n)))error='请选择有效的正向与逆向开始环节';
  else if(draft.optional.includes(draft.forward)||draft.optional.includes(draft.reverse))error='非必要溯源环节不能作为正向或逆向开始环节';
  else if(draft.optional.some(n=>!names.has(n)))error='非必要环节不属于当前链路';
  if(error){traceDefinitionActivate(o,key);renderOverlay();toast(chain.label+'：'+error);return}
 }
 const definitions={...(r._traceChainDefinitions||{})};
 // Preserve compatible legacy settings for every existing chain during the first migration.
 if(!r._traceChainDefinitions)for(const chain of current)definitions[chain.key]=traceChainValues(r,chain);
 for(const key of keys)definitions[key]={...o.drafts[key],optional:[...o.drafts[key].optional]};
 const updated=rows.map(item=>item['菜品编码']===o.dishCode?{...item,_traceChainDefinitions:definitions}:item),next={...dataStore,overview:updated};
 try{localStorage.setItem('lxj-prototype-v1',JSON.stringify(next))}catch{toast('保存失败，请检查浏览器存储后重试');return}
 dataStore=next;closeOverlay();render();toast('已保存 '+keys.length+' 条链路的溯源环节定义');
}
document.addEventListener('change',e=>{
 const o=state.overlay;if(o?.task!=='trace-definition')return;
 if(e.target.matches('[data-trace-chain]')){traceDefinitionRemember(o);traceDefinitionActivate(o,e.target.value);renderOverlay();return}
 const control=e.target.closest('[data-trace-definition]');if(!control)return;
 const field=control.dataset.traceDefinition,name=control.value;
 if(field==='optional'){
  if(control.checked&&(name===o.forward||name===o.reverse)){control.checked=false;toast('开始环节不能设置为非必要环节');return}
  if(control.checked)o.optional.add(name);else o.optional.delete(name);
 }else{
  if(o.optional.has(name)){toast('请先取消该环节的非必要设置');renderOverlay();return}
  o[field]=name;
 }
 o.dirtyKeys.add(o.activeChainKey);traceDefinitionRemember(o);
 const scroll=$('.overlay-body')?.scrollTop||0;renderOverlay();$('.overlay-body').scrollTop=scroll;
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='constituents-query'){e.preventDefault();$('[data-act="constituents-search"]').click()}});

// The overview is read-only and may be open in another tab while a template is saved.
window.addEventListener('storage',event=>{
 if(event.key!=='lxj-prototype-v1'||!event.newValue||page().id!=='overview'||state.overlay)return;
 try{const next=JSON.parse(event.newValue);if(next&&typeof next==='object'&&!Array.isArray(next)){dataStore=next;render()}}catch{}
});

function appendMaodouReverseReports(p,reports){
 const fields=[...new Set([...p.columns,...p.detailFields,...p.filters].map(field=>field.name))];
 const existingKeys=new Set(reports.map(r=>r._key));
 maodouReportMaterials.forEach(({code,name,reverseKey},i)=>{
  if(existingKeys.has(reverseKey))return;
  const report=Object.fromEntries(fields.map(field=>[field,sample(field,i,p)]));
  reports.push({...report,_key:reverseKey,_dishReportKey:maodouDishReportKey,
   '溯源报告编码':'MR-DEMO-MD-'+String(i+1).padStart(4,'0'),
   '原料编码':code,'原料名称':name,'关联菜品':'毛豆烧鸡 - 600003',
   '门店编码':'5144','门店名称':storeNames[3]});
 });
}

function normalizeDishReportMenuIngredient(r){
 const example=dishReportMenuExamples.get(r._dishCode);
 const index=/^material-reverse-(\d+)$/.exec(r._key)?.[1];
 if(!example||index==null)return;
 const [code,name]=example.materials[(Number(index)%4)%example.materials.length];
 r['关联菜品']=example.name+' - '+r._dishCode;
 r['原料编码']=code;
 r['原料名称']=name;
}

function normalizeDishReport(r,i){
 const example=/^reverse-\d+$/.test(r._key)?dishReportMenuExamples.get(r['菜品编码']):null;
 if(example){
  r['菜品名称']=r['门店菜品名称']=example.name;
  r['菜品类型']='单品';
 }
 const present=v=>v&&v!=='—';
 const code=[r['菜品溯源报告编码'],r['溯源报告编码']].find(present)
  ||'DR20260928'+String(i+1).padStart(4,'0');
 r['溯源报告编码']=r['菜品溯源报告编码']=code;
 if(!present(r['门店菜品名称']))r['门店菜品名称']=r['菜品名称']||'—';
 if(r._key===maodouDishReportKey)r._reverseReportKeys??=maodouReportMaterials.map(m=>m.reverseKey);
 const sources=dishReverseReports(r);
 r['关联原料数量']=new Set(sources.map(source=>source['原料编码']).filter(present)).size;
 r['关联原料']=r._key===maodouDishReportKey&&sources.length
  ?sources.map(source=>source['原料编码']+' '+source['原料名称']).join('、')
  :reportListValues(sources,'原料名称');
 r['关联原料溯源报告']=r['关联原料溯源报告编码']=reportListValues(sources,'溯源报告编码');
}

function reportListValues(rows,field){
 return [...new Set(rows.map(row=>row[field]).filter(value=>value&&value!=='—'))].join('、')||'—';
}

function fillIncidentDemoReports(p,rows){
 const requestedFields=p.id==='complaint'?incidentReportFields:incidentReportFields.slice(1);
 const pending=rows.flatMap(r=>{
  const i=Number(r._key?.slice(p.id.length+1));
  const missingBatch=p.id==='event'&&r['批次号']==null;
  return !r._sourceSample&&r._key===`${p.id}-${i}`&&(missingBatch||requestedFields.some(field=>r[field]==null))?[{r,i,missingBatch}]:[];
 });
 if(!pending.length)return;
 const [dishField,forwardField,reverseField]=incidentReportFields;
 const dishes=records(PAGES.find(page=>page.id==='reverse'));
 const forward=records(PAGES.find(page=>page.id==='forward'));
 for(const {r,i,missingBatch} of pending){
  const dish=r[dishField]
   ?dishes.find(report=>report['菜品溯源报告编码']===r[dishField])
   :dishes.find(report=>report._key==='reverse-'+i);
  const reverse=dish?dishReverseReports(dish):[];
  const matchingForward=forward.filter(report=>reverse.some(source=>
   source['原料编码']===report['原料编码']&&source['原料批次号']===report['原料批次号']));
  if(p.id==='complaint')r[dishField]??=dish?.['菜品溯源报告编码']??'—';
  if(p.id==='event'){
   const material=reverse[0];
   r['原料编码']??=material?.['原料编码']??'—';
   r['批次号']??=material?.['原料批次号']??'—';
   const sameBatch=report=>report['原料编码']===r['原料编码']&&report['原料批次号']===r['批次号'];
   const incidentForward=matchingForward.filter(sameBatch);
   const supplierCode=incidentForward[0]?.['供应商编码'];
   if(foodSafetyPresent(supplierCode))r['供应商编码']??=supplierCode;
   if(missingBatch||r[forwardField]==null)r[forwardField]=reportListValues(incidentForward,'溯源报告编码');
   if(missingBatch||r[reverseField]==null)r[reverseField]=reportListValues(reverse.filter(sameBatch),'溯源报告编码');
  }else{
   r[forwardField]??=reportListValues(matchingForward,'溯源报告编码');
   r[reverseField]??=reportListValues(reverse,'溯源报告编码');
  }
 }
}

function consumerLinkedDishReport(r){
 if(Array.isArray(r._reverseReportKeys))return null;
 const code=[r['关联菜品报告编码'],r['关联菜品溯源报告编码']].find(v=>v&&v!=='—');
 const matches=records(PAGES.find(p=>p.id==='reverse')).filter(d=>
  d['菜品编码']===r['菜品编码']&&d['门店编码']===r['门店编码']);
 const exact=matches.find(d=>code&&d['菜品溯源报告编码']===code);
 if(exact)return exact;
 // Older demo rows used DR numbers in this column and MR numbers on the linked dish report.
 const demoIndex=String(r._key||'').match(/^public-report-(\d+)$/)?.[1];
 if(demoIndex==null)return null;
 const legacyCode='DR20260928'+String(Number(demoIndex)+1).padStart(4,'0');
 return !code||code===legacyCode?matches.find(d=>d._key==='reverse-'+demoIndex)||null:null;
}

function normalizeConsumerReport(r,i){
 r['序号']||=String(i+1);
 r['报告状态']||='开放中';
 const associated=consumerLinkedDishReport(r);
 if(associated&&/^public-report-\d+$/.test(r._key)&&dishReportMenuExamples.has(associated['菜品编码'])){
  r['菜品名称']=associated['菜品名称'];
  r['菜品类型']=associated['菜品类型'];
 }
 r['关联菜品报告编码']=associated?.['菜品溯源报告编码']||r['关联菜品报告编码']||r['关联菜品溯源报告编码']||'—';
 r['关联菜品溯源报告编码']=r['关联菜品报告编码'];
 const sources=reportConstituentRows(PAGES.find(p=>p.id==='public-report'),r,associated);
 for(const field of ['原料编码','原料名称','供应商编码'])r[field]=reportListValues(sources,field);
 r['供应商名称']=reportListValues(sources,'原料供应商');
 r['关联原料数量']=new Set(sources.map(source=>source['原料编码']).filter(value=>value&&value!=='—')).size;
 r['关联原料报告编码']=r['关联原料溯源报告编码']=reportListValues(sources,'关联原料溯源报告');
 r['报告完整率']=r['报告完整率']&&r['报告完整率']!=='—'?r['报告完整率']:sources.length?['100%','95%','90%'][i%3]:'—';
 r['最近更新人']=r['最近更新人']||r['更新人']||'—';
 r['最近更新时间']=r['最近更新时间']||r['更新时间']||'—';
 r['更新人']=r['最近更新人'];
 r['更新时间']=r['最近更新时间'];
}

function normalizeMaterialMaster(p,rows){
 if(p.id==='dish')addDishTraceCardSamples(rows);
 if(p.id==='material'&&!rows.some(r=>r._key==='material-black-layer')){
  rows.push({_key:'material-black-layer','原料编码':'DEMO-HQC-001','原料名称':'黑千层，600G/包',
   '原料分类':'速冻食品','基本单位':'包','基本单位描述':'每包净含量600g','物料类型':'ROH','物料类型描述':'原料',
   '装载组':'—','物料状态':'—','装运条件':'冷链运输','批次管理':'—','是否有溯源卡':'是',
   '是否配置溯源模板':'否','状态':'启用','最后更新时间':'—'});
 }
 for(const r of rows){
  if(r._dishTraceCardSample)continue;
  const unit=r['基本单位']&&r['基本单位']!=='—'?r['基本单位']:p.id==='material'?'kg':'份';
  const demo={'基本单位':unit,'基本单位描述':({kg:'千克','份':'份','包':'包装单位'})[unit]||unit,
   '物料类型':p.id==='material'?'ROH':'FERT','物料类型描述':p.id==='material'?'原料':'成品',
   '装载组':p.id==='material'?'按温层装载':'门店出餐','物料状态':r['状态']||'启用',
   '装运条件':p.id==='material'?'按原料温层运输':'按菜品要求','批次管理':p.id==='material'?'是':'否'};
  for(const [field,value] of Object.entries(demo)){
   if(r[field]==null||r[field]===''||(r[field]==='—'&&r._key!=='material-black-layer'))r[field]=value;
  }
 }
}
