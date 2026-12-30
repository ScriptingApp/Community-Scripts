var Df=Object.defineProperty;var LF=Object.getOwnPropertyDescriptor;var NF=Object.getOwnPropertyNames;var OF=Object.prototype.hasOwnProperty;var A=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(r){throw n=[r],r}};var Ko=(e,t)=>{for(var n in t)Df(e,n,{get:t[n],enumerable:!0})},MF=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of NF(t))!OF.call(e,o)&&o!==n&&Df(e,o,{get:()=>t[o],
enumerable:!(r=LF(t,o))||r.enumerable});return e};var ma=e=>MF(Df({},"__esModule",{value:!0}),e);var VS,US=A(()=>{VS=(e,t)=>{let n=new WeakMap,r=o=>{if(!o||typeof o!="object")return o;if(n.has(o))return n.get(o);let i=new Proxy(o,{get(s,a,c){let l=Reflect.get(s,a,c);return l&&
typeof l=="object"?r(l):l},set(s,a,c,l){let p=Reflect.get(s,a,l);if(p===c)return!0;let u=r(c),f=Reflect.set(s,a,u,l);return f&&t.set(s,a,u,p),f},deleteProperty(s,a){let c=Reflect.get(
s,a),l=Reflect.deleteProperty(s,a);return l&&t.set(s,a,void 0,c),l}});return n.set(o,i),i};return r(e)}});var Yn,ga=A(()=>{Yn=class{events={};on(t,n){return(this.events[t]??=new Set).add(n),this}emit(t,...n){return this.events[t]?.forEach(r=>r(...n)),this}off(t,n){return this.events[t]?.
delete(n),this.events[t]?.size||delete this.events[t],this}once(t,n){let r=(...o)=>{n(...o),this.off(t,r)};return this.on(t,r),this}hasEvent(t){return Object.hasOwn(this.events,t)}clear(t){
t!==void 0?(this.events[t]?.clear(),delete this.events[t]):(Object.values(this.events).forEach(n=>n.clear()),this.events={})}}});var Pl,BS,Cr,Ee,Hi,G,ha,HS,xe=A(()=>{Pl={apps:"ipa_apps.db",icons:"app_icon_assets.db"},BS={searchHistory:"searchHistory.json"},Cr=(e,t)=>({database:e,key:t}),Ee={appDatabase:Cr("a\
pps","db_apps_downloads"),appCardCache:Cr("apps","db_apps_card_cache"),purchasedDaapCache:Cr("apps","db_apps_purchased_daap_cache"),purchasedCommerceCache:Cr("apps","db_apps_purcha\
sed_commerce_cache"),testFlightCatalog:Cr("apps","db_apps_testflight_catalog"),downloadMaterials:Cr("apps","db_apps_download_materials"),appVersionHistory:Cr("apps","db_apps_versio\
n_cache"),tvVersionHistory:Cr("apps","db_apps_tv_version_history_cache"),appIconAssets:Cr("icons","db_icons_assets")},Hi={[Ee.appDatabase.key]:Ee.appDatabase.database,[Ee.appCardCache.
key]:Ee.appCardCache.database,[Ee.purchasedDaapCache.key]:Ee.purchasedDaapCache.database,[Ee.purchasedCommerceCache.key]:Ee.purchasedCommerceCache.database,[Ee.testFlightCatalog.key]:Ee.
testFlightCatalog.database,[Ee.downloadMaterials.key]:Ee.downloadMaterials.database,[Ee.appVersionHistory.key]:Ee.appVersionHistory.database,[Ee.tvVersionHistory.key]:Ee.tvVersionHistory.
database,[Ee.appIconAssets.key]:Ee.appIconAssets.database},G={downloadConfig:"storage_download_config",languagePreference:"storage_language_preference",downloadTasks:"storage_downl\
oad_tasks",appleStoreAccounts:"storage_apple_store_accounts",testFlightLogin:"storage_testflight_sessions",testFlightDownloadClientId:"storage_testflight_download_client_id",testFlightEnvironment:"\
storage_testflight_environment",rsdPairing:"keychain_rsd_pairing",rsdTarget:"storage_rsd_target",appleStoreMac:"storage_AppleMac",appleStoreAmdState:"keychain_apple_store_amd_state",
sapSignCache:"storage_sap_sign_cache",kbsyncCache:"storage_kbsync_cache",purchaseHistoryRequestCache:"keychain_purchase_history_request_cache",configurationSyncSnapshot:"keychain_c\
onfiguration_sync_snapshot",configurationSyncRestore:"storage_configuration_sync_restore",appDatabase:Ee.appDatabase.key,appIconAssets:Ee.appIconAssets.key,appCardCache:Ee.appCardCache.
key,purchasedDaapCache:Ee.purchasedDaapCache.key,purchasedCommerceCache:Ee.purchasedCommerceCache.key,testFlightCatalog:Ee.testFlightCatalog.key,downloadMaterials:Ee.downloadMaterials.
key,appVersionHistory:Ee.appVersionHistory.key,tvVersionHistory:Ee.tvVersionHistory.key},ha=[{id:"icons",resources:["appIconAssets"]},{id:"purchased",resources:["purchasedDaapCache",
"purchasedCommerceCache"]},{id:"versions",resources:["appVersionHistory","tvVersionHistory"]},{id:"appCards",resources:["appCardCache"]}],HS=["downloadConfig","configurationSyncRes\
tore","downloadTasks","appleStoreAccounts","testFlightLogin","testFlightDownloadClientId","testFlightEnvironment","rsdPairing","rsdTarget","testFlightCatalog","downloadMaterials","\
appleStoreMac","appleStoreAmdState","appIconAssets","sapSignCache","kbsyncCache","purchaseHistoryRequestCache","purchasedDaapCache","purchasedCommerceCache"]});var zS,ya,Ef=A(()=>{zS=require("scripting"),ya=zS.Script?.name==="IPA-Tool-Dev"});function Gi(e,t){let n=(r,o,i)=>{if(typeof r!="string"||!(r in q))return;let s=r;(t===void 0||s===t)&&e(s,o,i)};return Rl.on(G.downloadConfig,n),()=>{Rl.off(G.downloadConfig,n)}}var Rl,
Sa,Sn,xf,zi,Cl,wa,q,GS,KS,Re=A(()=>{US();ga();xe();Ef();Rl=new Yn,Sa=[{title:"Scripting",url:"https://api.scripting.fun/ipa-plist"},{title:"\u4EE3\u7406\u6A21\u5757",url:"https://x\
iaobai.app/install"}],Sn=Object.freeze({download:Object.freeze({maxTaskCount:10,maxDownloadingCount:3}),file:Object.freeze({folder:ya?"app-temp-dev":"app-temp"}),server:Object.freeze(
{host:"127.0.0.1",port:ya?18e3:8e3}),notification:Object.freeze({downloadSuccess:!0,downloadFailed:!0,serverNotification:!0}),appearance:Object.freeze({appIconAccent:!0}),experimental:Object.
freeze({sapSignCache:!0}),streamInstall:!0,install:Object.freeze({method:"itms-services",plistServer:Sa[0].url})}),xf=JSON.stringify(Storage.get(G.downloadConfig)),zi=xf?JSON.parse(
xf)??{}:{};delete zi.storageKeys;Cl=JSON.parse(JSON.stringify(Sn)),wa={...Cl,...zi,install:{...Cl.install,...zi.install,method:zi.install?.method==="loopback"?"loopback":Cl.install.
method},streamInstall:typeof zi.streamInstall=="boolean"?zi.streamInstall:Cl.streamInstall};JSON.stringify(wa)!==xf&&Storage.set(G.downloadConfig,wa);q=VS(wa,{set:(e,t,n,r)=>{Storage.
set(G.downloadConfig,wa),Rl.emit(G.downloadConfig,t,n,r)}}),GS=e=>{let t=Storage.get(G.downloadConfig);if(!t)return;let n=wa,r={...n};Object.assign(n,Object.fromEntries(e.map(o=>[o,
t[o]])));for(let o of e)Rl.emit(G.downloadConfig,o,q[o],r[o])};KS=()=>{let e=JSON.parse(JSON.stringify(Sn));Object.keys(e).forEach(t=>{let n=t;q[n]=e[n]})}});var to,kf=A(()=>{to={\u4E0B\u8F7D:["\u4E0B\u8F09","Downloads"],\u5E94\u7528\u8BED\u8A00:["\u61C9\u7528\u7A0B\u5F0F\u8A9E\u8A00","App Language"],\u8DDF\u968F\u7CFB\u7EDF:["\u8DDF\u96A8\u7CFB\u7D71",
"Follow System"],\u8BED\u8A00:["\u8A9E\u8A00","Language"],"\u8BF7\u6C42\u5931\u8D25\uFF08HTTP {0}\uFF09":["\u8981\u6C42\u5931\u6557\uFF08HTTP {0}\uFF09","The request failed (HTTP {\
0})."],\u786E\u8BA4:["\u78BA\u8A8D","OK"],\u7B7E\u540D\u5931\u8D25:["\u7C3D\u7F72\u5931\u6557","Signing Failed"],"\u65E0\u6CD5\u4FDD\u5B58\u8BED\u8A00\u8BBE\u7F6E\uFF0C\u8BF7\u91CD\u8BD5":[
"\u7121\u6CD5\u5132\u5B58\u8A9E\u8A00\u8A2D\u5B9A\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21","Could not save the language preference. Try again."],"\u65E0\u6CD5\u4FDD\u5B58\u8BBE\u5907\u73AF\u5883\uFF0C\u8BF7\u91CD\u8BD5":[
"\u7121\u6CD5\u5132\u5B58\u88DD\u7F6E\u74B0\u5883\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21","Could not save the device environment. Try again."],\u5386\u53F2:["\u6B77\u53F2","Version Hi\
story"],"\u7248\u672C ID":["\u7248\u672C ID","Version ID"],\u7248\u672C\u53F7:["\u7248\u672C\u865F","Version"],"tvOS \u5386\u53F2\u7248\u672C\u9700\u8981\u5148\u767B\u5F55":["tvOS \
\u6B77\u53F2\u7248\u672C\u9700\u8981\u5148\u767B\u5165","Sign in to view tvOS version history."],\u6682\u65E0\u5386\u53F2\u7248\u672C\u8BB0\u5F55:["\u66AB\u7121\u6B77\u53F2\u7248\u672C\u8A18\u9304",
"No version history"],TV\u5386\u53F2:["TV\u6B77\u53F2","tvOS History"],\u6B63\u5728\u52A0\u8F7D:["\u6B63\u5728\u8F09\u5165","Loading"],\u4EE3\u7406\u6A21\u5757:["\u4EE3\u7406\u6A21\u7D44",
"Proxy Module"],"\u672A\u6E05\u9664 TestFlight \u4E34\u65F6\u6587\u4EF6\uFF1A{0}":["\u672A\u6E05\u9664 TestFlight \u81E8\u6642\u6587\u4EF6\uFF1A{0}","Could not remove TestFlight te\
mporary files: {0}"],"\u672A\u6E05\u9664\u4E34\u65F6 ZIP\uFF1A{0}":["\u672A\u6E05\u9664\u66AB\u5B58 ZIP\uFF1A{0}","Could not remove temporary ZIP files: {0}"],"\u672A\u6062\u590D TestFlight \u4EFB\u52A1 {0\
}\uFF1A\u7F3A\u5C11\u6784\u5EFA\u7248\u672C ID\uFF0C\u672C\u5730\u6587\u4EF6\u672A\u6539\u52A8":["\u672A\u6062\u5FA9 TestFlight \u4EFB\u52D9 {0}\uFF1A\u7F3A\u5C11\u69CB\u5EFA\u7248\u672C ID\uFF0C\u672C\u5730\u6587\u4EF6\u672A\u6539\u52D5",
"Could not restore TestFlight task {0}: the build version ID is missing. Local files are unchanged."],"\u626B\u63CF\u7F13\u5B58\u6E05\u7406\u5931\u8D25\uFF1A{0}":["\u6383\u63CF\u5FEB\u53D6\u6E05\u7406\u5931\u6557\uFF1A{0}",
"Could not clear the scan cache: {0}"],"\u4E0B\u8F7D\u6750\u6599\u521D\u59CB\u5316\u5931\u8D25\uFF1A{0}":["\u4E0B\u8F09\u6750\u6599\u521D\u59CB\u5316\u5931\u6557\uFF1A{0}","Could n\
ot initialize download data: {0}"],"TestFlight \u4E0B\u8F7D\u4EFB\u52A1\u7F3A\u5C11\u6784\u5EFA\u7248\u672C ID\uFF0C\u672A\u4FDD\u5B58\u4EFB\u52A1":["TestFlight \u4E0B\u8F09\u4EFB\u52D9\u7F3A\u5C11\u69CB\u5EFA\u7248\u672C ID\uFF0C\u672A\u4FDD\u5B58\u4EFB\u52D9",
"The TestFlight task was not saved because the build version ID is missing."],"\u8BF7\u8F93\u5165\u7528\u6237\u540D\u3001\u5BC6\u7801":["\u8ACB\u8F38\u5165\u7528\u6236\u540D\u3001\u5BC6\u78BC",
"Enter your Apple Account and password."],"\u6B63\u5728\u51C6\u5907\u4E0B\u8F7D...":["\u6B63\u5728\u6E96\u5099\u4E0B\u8F09...","Preparing download\u2026"],\u5DF2\u52A0\u5165\u4E0B\u8F7D\u4EFB\u52A1:[
"\u5DF2\u52A0\u5165\u4E0B\u8F09\u4EFB\u52D9","Added to Downloads"],\u8BF7\u5148\u767B\u5F55:["\u8ACB\u5148\u767B\u5165","Sign in first."],\u672A\u767B\u5F55:["\u672A\u767B\u5165","\
Signed out"],"\u6E05\u7406\u4E0B\u8F7D\u6750\u6599\u5931\u8D25\uFF1A{0}":["\u6E05\u7406\u4E0B\u8F09\u6750\u6599\u5931\u6557\uFF1A{0}","Could not clean up download materials: {0}"],
\u5546\u5E97\u4E0B\u8F7D\u54CD\u5E94\u7F3A\u5C11\u6709\u6548\u6388\u6743\u6750\u6599:["\u5546\u5E97\u4E0B\u8F09\u56DE\u61C9\u7F3A\u5C11\u6709\u6548\u6388\u6B0A\u6750\u6599","The Ap\
p Store download response is missing valid authorization data."],"\u7F3A\u5C11\u6709\u6548\u7684\u5546\u5E97\u4E0B\u8F7D\u6388\u6743\uFF0C\u8BF7\u5220\u9664\u4EFB\u52A1\u540E\u91CD\u65B0\u4E0B\u8F7D":[
"\u7F3A\u5C11\u6709\u6548\u7684\u5546\u5E97\u4E0B\u8F09\u6388\u6B0A\uFF0C\u8ACB\u522A\u9664\u4EFB\u52D9\u5F8C\u91CD\u65B0\u4E0B\u8F09","Valid App Store download authorization is mi\
ssing. Delete the task and download it again."],\u8D26\u53F7:["\u5E33\u865F","Accounts"],"TestFlight \u6750\u6599\u73AF\u5883\u65E0\u6548":["TestFlight \u6750\u6599\u74B0\u5883\u7121\u6548",
"Invalid TestFlight download environment."],\u540D\u79F0:["\u540D\u7A31","name"],\u76EE\u5F55:["\u76EE\u9304","folder"],"\u6784\u5EFA ID":["\u69CB\u5EFA ID","build ID"],"TestFlight\
 \u5DF2\u4FDD\u5B58\u7684\u5143\u6570\u636E JSON \u635F\u574F":["TestFlight \u5DF2\u4FDD\u5B58\u7684\u4E2D\u7E7C\u8CC7\u6599 JSON \u640D\u58DE","The saved TestFlight metadata is co\
rrupted."],\u5DF2\u5B8C\u6210:["\u5DF2\u5B8C\u6210","Completed"],\u672A\u77E5\u9519\u8BEF:["\u672A\u77E5\u932F\u8AA4","Unknown error"],\u72B6\u6001\u66F4\u65B0\u8D85\u65F6:["\u72C0\u614B\u66F4\u65B0\u8D85\u6642",
"The state update timed out."],"\u6700\u591A\u53EA\u80FD\u6DFB\u52A0 {0} \u4E2A\u4EFB\u52A1":["\u6700\u591A\u53EA\u80FD\u6DFB\u52A0 {0} \u500B\u4EFB\u52D9","You can add up to {0} t\
asks."],"\u6700\u591A\u53EA\u80FD\u540C\u65F6\u4E0B\u8F7D {0} \u4E2A\u4EFB\u52A1":["\u6700\u591A\u53EA\u80FD\u540C\u6642\u4E0B\u8F09 {0} \u500B\u4EFB\u52D9","You can have up to {0}\
 simultaneous downloads."],"TestFlight \u4E0B\u8F7D\u672A\u8FD4\u56DE\u5B8C\u6574\u8D44\u6E90":["TestFlight \u4E0B\u8F09\u672A\u8FD4\u56DE\u5B8C\u6574\u8CC7\u6E90","TestFlight did \
not return a complete resource."],"TestFlight \u65AD\u70B9\u54CD\u5E94\u4E0D\u5339\u914D\uFF0C\u672A\u7EED\u5199\u672C\u5730\u6587\u4EF6":["TestFlight \u65B7\u9EDE\u56DE\u61C9\u4E0D\u5339\u914D\uFF0C\u672A\u7E8C\u5BEB\u672C\u5730\u6587\u4EF6",
"The resume response did not match. The local file was not modified."],"\u4E0B\u8F7D\u9519\u8BEF HTTP {0}":["\u4E0B\u8F09\u932F\u8AA4 HTTP {0}","Download failed (HTTP {0})."],"\u65AD\u70B9\u7EED\u4F20\
\u8BF7\u6C42\u5931\u8D25, \u8BF7\u5220\u9664\u4E0B\u8F7D\u6587\u4EF6\u540E\u91CD\u65B0\u4E0B\u8F7D":["\u65B7\u9EDE\u7E8C\u50B3\u8ACB\u6C42\u5931\u6557, \u8ACB\u522A\u9664\u4E0B\u8F09\u6587\u4EF6\u5F8C\u91CD\u65B0\u4E0B\u8F09",
"The download could not resume. Delete the partial download and try again."],\u4E0B\u8F7D\u5931\u8D25:["\u4E0B\u8F09\u5931\u6557","Download Failed"],"TestFlight \u4E0B\u8F7D\u957F\u5EA6\u8D85\u51FA\u9884\u671F":[
"TestFlight \u4E0B\u8F09\u9577\u5EA6\u8D85\u51FA\u9810\u671F","The TestFlight download exceeded the expected size."],"TestFlight \u4E0B\u8F7D\u672A\u5B8C\u6210":["TestFlight \u4E0B\u8F09\u672A\u5B8C\u6210",
"The TestFlight download did not finish."],"\u4E0B\u8F7D\u4EFB\u52A1\u53D6\u6D88\uFF1A":["\u4E0B\u8F09\u4EFB\u52D9\u53D6\u6D88\uFF1A","Download canceled:"],"\u4E0B\u8F7D\u4EFB\u52A1\u5931\u8D25\uFF1A":[
"\u4E0B\u8F09\u4EFB\u52D9\u5931\u6557\uFF1A","Download failed:"],"\u6E05\u7406\u4E0B\u8F7D\u5199\u5165\u5668\u5931\u8D25\uFF1A":["\u6E05\u7406\u4E0B\u8F09\u5BEB\u5165\u5668\u5931\u6557\uFF1A",
"Could not close the download writer:"],\u53D6\u6D88\u4E0B\u8F7D\u4EFB\u52A1:["\u53D6\u6D88\u4E0B\u8F09\u4EFB\u52D9","Cancel Download"],\u5220\u9664\u4E0B\u8F7D\u4EFB\u52A1:["\u522A\u9664\u4E0B\u8F09\u4EFB\
\u52D9","Delete Download Task"],"\u5220\u9664\u4E0B\u8F7D\u4EFB\u52A1\u5931\u8D25\uFF1A":["\u522A\u9664\u4E0B\u8F09\u4EFB\u52D9\u5931\u6557\uFF1A","Could not delete the download ta\
sk:"],"TestFlight \u5B89\u88C5\u5305":["TestFlight \u5B89\u88DD\u5305","TestFlight Package"],TF:["TF","TF"],Mac:["Mac","Mac"],"Mac \u5E94\u7528":["Mac \u61C9\u7528\u7A0B\u5F0F","Ma\
c App"],"\u4E0D\u652F\u6301\u4E0B\u8F7D Mac \u5E94\u7528":["\u4E0D\u652F\u63F4\u4E0B\u8F09 Mac \u61C9\u7528\u7A0B\u5F0F","Mac app downloads are not supported"],\u5B89\u88C5\u5305:[
"\u5B89\u88DD\u5305","Package"],\u4EFB\u52A1\u8FDB\u5EA6:["\u4EFB\u52D9\u9032\u5EA6","Task Progress"],\u5E94\u7528\u5217\u8868:["\u61C9\u7528\u5217\u8868","App List"],\u4E0B\u8F7D\u4E2D:[
"\u4E0B\u8F09\u4E2D","Downloading"],\u5DF2\u6682\u505C:["\u5DF2\u66AB\u505C","Paused"],\u8BF7\u5728\u4E3B\u5C4F\u5E55\u7EE7\u7EED:["\u8ACB\u5728\u4E3B\u756B\u9762\u7E7C\u7E8C","Res\
ume on the Home Screen"],\u6392\u961F\u4E2D:["\u6392\u968A\u4E2D","Queued"],\u5931\u8D25:["\u5931\u6557","Failed"],\u5B89\u88C5:["\u5B89\u88DD","Install"],"\u7248\u672C {0}":["\u7248\u672C {\
0}","Version {0}"],\u6B63\u5728\u5B89\u88C5:["\u6B63\u5728\u5B89\u88DD","Installing"],"\u6B63\u5728\u4E0A\u4F20 IPA":["\u6B63\u5728\u4E0A\u50B3 IPA","Uploading IPA"],\u6B63\u5728\u51C6\u5907\u8FDE\u63A5:[
"\u6B63\u5728\u6E96\u5099\u9023\u63A5","Connecting"],\u6B63\u5728\u9A8C\u8BC1:["\u6B63\u5728\u9A57\u8B49","Verifying"],\u7B49\u5F85\u8BBE\u5907\u66F4\u65B0:["\u7B49\u5F85\u8A2D\u5099\u66F4\u65B0",
"Waiting for Device"],"{0} \u5B89\u88C5\u5B8C\u6210":["{0} \u5B89\u88DD\u5B8C\u6210","{0} was installed."],\u5B89\u88C5\u5B8C\u6210:["\u5B89\u88DD\u5B8C\u6210","Installation Comple\
te"],"{0}\uFF0C\u4E0A\u4F20\u901F\u5EA6 {1}":["{0}\uFF0C\u4E0A\u50B3\u901F\u5EA6 {1}","{0}, upload speed {1}"],\u626B\u63CF\u5B89\u88C5\u5305\u5931\u8D25:["\u6383\u63CF\u5B89\u88DD\u5305\u5931\u6557",
"Could not scan installation packages."],"RSD\uFF1A\u5B89\u88C5\u672A\u5B8C\u6210":["RSD\uFF1A\u5B89\u88DD\u672A\u5B8C\u6210","RSD installation did not finish."],"\u5B89\u88C5\uFF1A\u542F\u52A8\u5931\u8D25":[
"\u5B89\u88DD\uFF1A\u5553\u52D5\u5931\u6557","Could not start installation."],\u6279\u91CF\u5220\u9664:["\u6279\u91CF\u522A\u9664","Delete Multiple Items"],\u786E\u8BA4\u5220\u9664:[
"\u78BA\u8A8D\u522A\u9664","Confirm Deletion"],"\u786E\u5B9A\u5220\u9664 {0} \u9879\u5417\uFF1F\u5220\u9664\u540E\u65E0\u6CD5\u6062\u590D\u3002":["\u78BA\u5B9A\u522A\u9664 {0} \u9805\u55CE\uFF1F\u522A\u9664\u5F8C\u7121\u6CD5\u6062\u5FA9\u3002",
"Delete {0} items? This cannot be undone."],"\u5220\u9664\u540E\u65E0\u6CD5\u6062\u590D\uFF0C\u662F\u5426\u7EE7\u7EED\uFF1F":["\u522A\u9664\u5F8C\u7121\u6CD5\u6062\u5FA9\uFF0C\u662F\u5426\u7E7C\u7E8C\uFF1F",
"Deletion cannot be undone. Continue?"],\u5220\u9664:["\u522A\u9664","Delete"],"\u5BFC\u51FA IPA":["\u5C0E\u51FA IPA","Export IPA"],"IPA \u6587\u4EF6\u4E0D\u5B58\u5728\uFF0C\u8BF7\u5237\u65B0\u4E0B\u8F7D\u5217\u8868":[
"IPA \u6587\u4EF6\u4E0D\u5B58\u5728\uFF0C\u8ACB\u5237\u65B0\u4E0B\u8F09\u5217\u8868","The IPA file is missing. Refresh Downloads and try again."],"IPA \u6587\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u4E0B\u8F7D\u5217\u8868":[
"IPA \u6A94\u6848\u5DF2\u8B8A\u66F4\uFF0C\u8ACB\u91CD\u65B0\u6574\u7406\u4E0B\u8F09\u5217\u8868","The IPA file has changed. Refresh Downloads and try again."],"\u5BFC\u51FA\u5931\u8D25\uFF1A{0}":[
"\u5C0E\u51FA\u5931\u6557\uFF1A{0}","Export failed: {0}"],APP\u4E0B\u8F7D\u7BA1\u7406:["\u4E0B\u8F09\u7BA1\u7406","Downloads"],"\u4E0B\u8F7D\u7684 App \u4F1A\u663E\u793A\u5728\u8FD9\u91CC":[
"\u4E0B\u8F09\u7684 App \u6703\u986F\u793A\u5728\u9019\u88E1","Downloaded apps will appear here."],"\u672A\u627E\u5230\u5DF2\u8D2D App":["\u672A\u627E\u5230\u5DF2\u8CFC App","No ma\
tching purchased apps"],\u6B63\u5728\u52A0\u8F7D\u5DF2\u8D2D\u9879\u76EE:["\u6B63\u5728\u8F09\u5165\u5DF2\u8CFC\u8CB7\u9805\u76EE","Loading purchases"],"\u767B\u5F55\u540E\u67E5\u770B\u5DF2\u8D2D App":[
"\u767B\u5165\u5F8C\u67E5\u770B\u5DF2\u8CFC App","Sign in to view your purchased apps."],"\u6682\u65E0\u5DF2\u8D2D App":["\u66AB\u7121\u5DF2\u8CFC App","No purchased apps"],\u52A0\u8F7D\u5931\u8D25:[
"\u8F09\u5165\u5931\u6557","Could Not Load"],\u91CD\u65B0\u52A0\u8F7D:["\u91CD\u65B0\u8F09\u5165","Reload"],"\u641C\u7D22\u540D\u79F0\u3001App ID \u6216\u7248\u672C":["\u641C\u5C0B\u540D\u7A31\u3001App ID \
\u6216\u7248\u672C","Search by name, app ID, or version"],\u5DF2\u8D2DAPP:["\u5DF2\u8CFC\u8CB7\u7684 App","Purchased Apps"],"{0}\u5E74{1}\u6708":["{0}\u5E74{1}\u6708","{1}/{0}"],\u5FEB\u901F\u5207\u6362\u5931\u8D25:[
"\u5FEB\u901F\u5207\u63DB\u5931\u6557","Could not switch accounts."],\u77E5\u9053\u4E86:["\u77E5\u9053\u4E86","OK"],\u5207\u6362\u8D26\u53F7:["\u5207\u63DB\u5E33\u865F","Switch Acc\
ount"],"\u8F93\u5165 App \u540D\u79F0\u6216 ID \u540E\u641C\u7D22":["\u8F38\u5165 App \u540D\u7A31\u6216 ID \u4F86\u641C\u5C0B","Search by app name or ID."],\u641C\u7D22\u5386\u53F2:[
"\u641C\u5C0B\u8A18\u9304","Search History"],\u6E05\u7A7A:["\u6E05\u7A7A","Clear"],\u6E05\u7A7A\u641C\u7D22\u8BB0\u5F55:["\u6E05\u9664\u641C\u5C0B\u8A18\u9304","Clear Search Histor\
y"],"\u641C\u7D22 {0}":["\u641C\u5C0B {0}","Search for {0}"],\u957F\u6309\u53EF\u5220\u9664\u8FD9\u6761\u8BB0\u5F55:["\u9577\u6309\u53EF\u522A\u9664\u9019\u689D\u8A18\u9304","Touch\
 and hold to delete this entry."],\u641C\u7D22:["\u641C\u5C0B","Search"],\u8BBE\u5907:["\u8A2D\u5099","Device"],\u6570\u91CF:["\u6578\u91CF","Limit"],"{0} \u6761":["{0} \u689D","{0\
} results"],\u5730\u533A:["\u5730\u5340","Region"],\u8BF7\u68C0\u67E5\u641C\u7D22\u5185\u5BB9\u662F\u5426\u6B63\u786E:["\u8ACB\u6AA2\u67E5\u641C\u5C0B\u5167\u5BB9\u662F\u5426\u6B63\u78BA",
"Check your search and try again."],"\u641C\u7D22 App \u540D\u79F0\u6216 ID":["\u641C\u5C0B App \u540D\u7A31\u6216 ID","Search by app name or ID"],\u672A\u627E\u5230\u5E94\u7528:["\
\u672A\u627E\u5230\u61C9\u7528","App Not Found"],\u5730\u533A\u672A\u77E5:["\u5730\u5340\u672A\u77E5","Unknown Region"],\u5F53\u524D\u8D26\u53F7:["\u76EE\u524D\u5E33\u865F","Curren\
t Account"],\u6B63\u5728\u5207\u6362:["\u6B63\u5728\u5207\u63DB","Switching"],\u5DF2\u4FDD\u5B58:["\u5DF2\u4FDD\u5B58","Saved"],\u5207\u6362\u5230\u6B64\u8D26\u53F7:["\u5207\u63DB\u5230\u6B64\u5E33\u865F",
"Switch to this account"],\u53D6\u6D88\u9009\u62E9\u6B64\u8D26\u53F7:["\u53D6\u6D88\u9078\u64C7\u6B64\u5E33\u865F","Deselect this account"],\u6B63\u5728\u5207\u6362\u8D26\u53F7:["\u6B63\
\u5728\u5207\u63DB\u5E33\u865F","Switching accounts"],\u53D6\u6D88\u9009\u62E9\u8D26\u53F7\u5931\u8D25:["\u53D6\u6D88\u9078\u64C7\u5E33\u865F\u5931\u6557","Could not deselect the a\
ccount."],\u5207\u6362\u8D26\u53F7\u5931\u8D25:["\u5207\u63DB\u5E33\u865F\u5931\u6557","Could not switch accounts."],\u5220\u9664\u8D26\u53F7\u5931\u8D25:["\u522A\u9664\u5E33\u865F\u5931\u6557",
"Could not delete the account."],"\u5220\u9664\u8D26\u53F7\uFF1F":["\u522A\u9664\u5E33\u865F\uFF1F","Delete Account?"],"\u5C06\u79FB\u9664 {0} \u53CA\u5176\u672C\u5730\u767B\u5F55\u6570\u636E\u3002":[
"\u5C07\u79FB\u9664 {0} \u53CA\u5176\u672C\u5730\u767B\u5165\u8CC7\u6599\u3002","{0} and its local sign-in data will be removed."],\u5220\u9664\u8D26\u53F7:["\u522A\u9664\u5E33\u865F",
"Delete Account"],\u4E0A\u4E00\u4E2A\u8D26\u53F7:["\u4E0A\u4E00\u500B\u5E33\u865F","Previous Account"],\u4E0B\u4E00\u4E2A\u8D26\u53F7:["\u4E0B\u4E00\u500B\u5E33\u865F","Next Accoun\
t"],\u5916\u89C2\u914D\u7F6E:["\u5916\u89C0\u8A2D\u5B9A","Appearance"],\u56FE\u6807\u4E3B\u8272\u6548\u679C:["\u5716\u6A19\u4E3B\u8272\u6548\u679C","App Icon Colors"],"\u6839\u636E App \u56FE\u6807\u4E3B\u8272\u6E32\
\u67D3\u5361\u7247\u80CC\u666F\u3001\u8FDB\u5EA6\u6761\u548C\u6309\u94AE\u989C\u8272":["\u6839\u64DA App \u5716\u6A19\u4E3B\u8272\u6E32\u67D3\u5361\u7247\u80CC\u666F\u3001\u9032\u5EA6\u689D\u548C\u6309\u9215\u984F\u8272",
"Use the app icon\u2019s colors for cards, progress bars, and buttons."],"\u5907\u4EFD\u65E0\u6CD5\u6062\u590D\uFF0C\u8BF7\u91CD\u65B0\u5907\u4EFD":["\u5099\u4EFD\u7121\u6CD5\u6062\u5FA9\uFF0C\u8ACB\u91CD\u65B0\u5099\u4EFD",
"This backup cannot be restored. Create a new backup."],\u6682\u672A\u8BFB\u53D6\u5230\u4E91\u7AEF\u5B58\u6863:["\u66AB\u672A\u8B80\u53D6\u5230\u96F2\u7AEF\u5B58\u6A94","No iCloud \
backup is available on this device yet."],\u65E0\u6CD5\u8BBF\u95EE\u94A5\u5319\u4E32:["\u7121\u6CD5\u8A2A\u554F\u9470\u5319\u5708","Cannot access Keychain."],"\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5 iCloud \u94A5\u5319\u4E32\u540E\u91CD\
\u8BD5":["\u64CD\u4F5C\u5931\u6557\uFF0C\u8ACB\u6AA2\u67E5 iCloud \u9470\u5319\u5708\u5F8C\u91CD\u8A66","The operation failed. Check iCloud Keychain and try again."],"\u5DF2\u5907\u4EFD\uFF0C\u7B49\u5F85 iCloud\
 \u540C\u6B65":["\u5DF2\u5099\u4EFD\uFF0C\u7B49\u5F85 iCloud \u540C\u6B65","Backup saved. Waiting for iCloud to sync."],\u5DF2\u6062\u590D\u5230\u672C\u673A:["\u5DF2\u6062\u5FA9\u5230\u672C\u6A5F",
"Restored to this device."],"\u6E05\u9664\u4E91\u7AEF\u5B58\u6863\uFF1F":["\u6E05\u9664\u96F2\u7AEF\u5B58\u6A94\uFF1F","Clear iCloud Backup?"],"\u53EA\u6E05\u9664\u4E91\u7AEF\u5B58\u6863\uFF0C\u4E0D\u5F71\u54CD\u5DF2\u6062\u590D\u5230\u672C\u673A\u7684\u8D26\u53F7\u6216\u8BBE\u7F6E\u3002":[
"\u53EA\u6703\u6E05\u9664\u96F2\u7AEF\u5099\u4EFD\uFF0C\u4E0D\u5F71\u97FF\u5DF2\u56DE\u5FA9\u5230\u672C\u6A5F\u7684\u5E33\u865F\u6216\u8A2D\u5B9A\u3002","Only the iCloud backup wil\
l be deleted. Accounts and settings already restored to this device are not affected."],\u6E05\u9664:["\u6E05\u9664","Clear"],\u7F13\u5B58\u6E05\u7406:["\u5FEB\u53D6\u6E05\u7406","\
Cache Cleanup"],\u6E05\u9664\u6240\u6709:["\u6E05\u9664\u6240\u6709","Clear All"],\u6E05\u7406:["\u6E05\u7406","Clear"],\u5E94\u7528\u56FE\u6807:["App \u5716\u6A19","App Icons"],\u5DF2\u8D2D\u5217\u8868:[
"\u5DF2\u8CFC\u6E05\u55AE","Purchased Lists"],\u7248\u672C\u7F13\u5B58:["\u7248\u672C\u5FEB\u53D6","Version Cache"],"App \u8D44\u6599\u7F13\u5B58":["App \u8CC7\u6599\u5FEB\u53D6","\
App Details Cache"],"{0} \u5F20\u56FE\u6807":["{0} \u5F35\u5716\u6A19","Icons: {0}"],"\u8D26\u53F7 {0} \xB7 App {1}":["\u8D26\u53F7 {0} \xB7 App {1}","\u8D26\u53F7 {0} \xB7 App {1}"],
"iOS {0} \xB7 tvOS {1}":["iOS {0} \xB7 tvOS {1}","iOS {0} \xB7 tvOS {1}"],"{0} \u6761\u8D44\u6599":["{0} \u7B46\u8CC7\u6599","Entries: {0}"],"\u6B63\u5728\u7EDF\u8BA1\u2026":["\u6B63\u5728\u7D71\u8A08\
\u2026","Counting\u2026"],\u65E0\u6CD5\u7EDF\u8BA1:["\u7121\u6CD5\u7D71\u8A08","Count unavailable"],"\u6E05\u7406{0}":["\u6E05\u7406{0}","Clear {0}"],"\u6E05\u7406{0}\uFF1F":["\u6E05\u7406{0\
}\uFF1F","Clear {0}?"],"\u6E05\u7406\u5168\u90E8\u7F13\u5B58\uFF1F":["\u6E05\u7406\u5168\u90E8\u5FEB\u53D6\uFF1F","Clear All Caches?"],"\u4EC5\u6E05\u7406\u672C\u673A\u7F13\u5B58\uFF0C\u4FDD\u7559\u8D26\u53F7\u3001\u914D\u5BF9\u3001\u8BBE\u7F6E\u548C\u5DF2\u4E0B\u8F7D\u7684\u5B89\u88C5\u5305\u3002":[
"\u53EA\u6703\u6E05\u7406\u672C\u6A5F\u5FEB\u53D6\uFF0C\u4FDD\u7559\u5E33\u865F\u3001\u914D\u5C0D\u3001\u8A2D\u5B9A\u53CA\u5DF2\u4E0B\u8F09\u7684\u5B89\u88DD\u5305\u3002","Only loc\
al caches are cleared. Accounts, pairing, settings, and downloaded packages are kept."],\u7F13\u5B58\u5DF2\u6E05\u7406:["\u5FEB\u53D6\u5DF2\u6E05\u7406","Cache cleared."],"\u65E0\u6CD5\u6E05\u7406\u7F13\u5B58\uFF0C\u8BF7\
\u91CD\u8BD5":["\u7121\u6CD5\u6E05\u7406\u5FEB\u53D6\uFF0C\u8ACB\u91CD\u8A66","Could not clear the cache. Try again."],\u5DF2\u8BF7\u6C42\u6E05\u9664\u4E91\u7AEF\u5B58\u6863:["\u5DF2\u8ACB\u6C42\u6E05\
\u9664\u96F2\u7AEF\u5B58\u6A94","iCloud backup removal requested."],"\u65E0\u6CD5\u6253\u5F00\u6E05\u9664\u786E\u8BA4\uFF0C\u8BF7\u91CD\u8BD5":["\u7121\u6CD5\u6253\u958B\u6E05\u9664\u78BA\u8A8D\uFF0C\u8ACB\u91CD\u8A66",
"Could not open the confirmation. Try again."],"iCloud \u914D\u7F6E\u540C\u6B65":["iCloud \u914D\u7F6E\u540C\u6B65","iCloud Configuration Sync"],\u5907\u4EFD:["\u5099\u4EFD","Back \
Up"],\u6062\u590D:["\u6062\u5FA9","Restore"],"\u5907\u4EFD\u542B\u5DF2\u4FDD\u5B58\u7684\u5BC6\u7801\u3002\u5907\u4EFD\u4F1A\u8986\u76D6\u4E91\u7AEF\u5B58\u6863\uFF1B\u6062\u590D\u4F1A\u8986\u76D6\u672C\u673A\u8D26\u53F7\u548C\u540C\u6B65\u8BBE\u7F6E\u3002":[
"\u5099\u4EFD\u5305\u542B\u5DF2\u5132\u5B58\u7684\u5BC6\u78BC\u3002\u5099\u4EFD\u6703\u8986\u5BEB\u96F2\u7AEF\u7248\u672C\uFF1B\u56DE\u5FA9\u6703\u8986\u5BEB\u672C\u6A5F\u7684\u5E33\u865F\u548C\u540C\u6B65\u8A2D\u5B9A\u3002",
"Backups include saved passwords. Backing up replaces the iCloud copy. Restoring replaces local accounts and synced settings."],\u4E0B\u8F7D\u4EFB\u52A1\u914D\u7F6E:["\u4E0B\u8F09\u8A2D\u5B9A",
"Download Settings"],\u6700\u5927\u4EFB\u52A1\u6570:["\u6700\u5927\u4EFB\u52D9\u6578","Maximum Tasks"],\u6700\u591A\u80FD\u6DFB\u52A0\u7684\u4EFB\u52A1\u6570\u91CF:["\u6700\u591A\u80FD\u6DFB\u52A0\u7684\u4EFB\u52D9\u6578\u91CF",
"Maximum number of tasks you can add"],\u6700\u5927\u4E0B\u8F7D\u6570:["\u6700\u5927\u4E0B\u8F09\u6578","Maximum Downloads"],\u6700\u591A\u80FD\u540C\u65F6\u8FDB\u884C\u7684\u4E0B\u8F7D\u6570\u91CF:[
"\u6700\u591A\u80FD\u540C\u6642\u9032\u884C\u7684\u4E0B\u8F09\u6578\u91CF","Maximum number of simultaneous downloads"],\u5B9E\u9A8C\u914D\u7F6E:["\u5BE6\u9A57\u529F\u80FD","Experim\
ental"],"SAP \u7B7E\u540D\u7F13\u5B58":["SAP \u7C3D\u540D\u5FEB\u53D6","SAP Signature Cache"],"\u590D\u7528 SAP \u7B7E\u540D\u7ED3\u679C":["\u5FA9\u7528 SAP \u7C3D\u540D\u7D50\u679C",
"Reuse SAP signatures."],\u5B89\u88C5\u914D\u7F6E:["\u5B89\u88DD\u8A2D\u5B9A","Installation"],\u6D41\u5F0F\u5B89\u88C5:["\u4E32\u6D41\u5B89\u88DD","Streaming Install"],\u6253\u5F00\u89E3\u5BC6\u8BE6\u60C5:[
"\u6253\u958B\u89E3\u5BC6\u8A73\u60C5","Open Decryption Details"],\u8D2D\u4E70:["\u8CFC\u8CB7","Purchase"],\u8D2D\u4E70\u4E2D:["\u8CFC\u8CB7\u4E2D","Purchasing"],\u8D2D\u4E70\u6210\u529F:[
"\u8CFC\u8CB7\u6210\u529F","Purchase successful"],\u5DF2\u8D2D\u4E70:["\u5DF2\u8CFC\u8CB7","Already purchased"],"\u8D2D\u4E70\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5":["\u8CFC\u8CB7\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21",
"Purchase failed. Try again."],"\u65E0\u6CD5\u8BC6\u522B\u6B64 App \u7684\u5546\u5E97 ID":["\u7121\u6CD5\u8FA8\u8B58\u6B64 App \u7684\u5546\u5E97 ID","Could not identify the App St\
ore ID for this app."],"\u65E0\u6CD5\u6253\u5F00 FairDecrypt \u5B89\u88C5\u94FE\u63A5\uFF0C\u8BF7\u91CD\u8BD5":["\u7121\u6CD5\u6253\u958B FairDecrypt \u5B89\u88DD\u9023\u7D50\uFF0C\u8ACB\u91CD\u8A66",
"Could not open the FairDecrypt installation link. Please try again."],"\u65E0\u6CD5\u6253\u5F00\u89E3\u5BC6\u8BE6\u60C5\uFF0C\u8BF7\u91CD\u8BD5":["\u7121\u6CD5\u6253\u958B\u89E3\u5BC6\u8A73\u60C5\uFF0C\u8ACB\u91CD\u8A66",
"Could not open decryption details. Please try again."],\u5B89\u88C5\u65B9\u5F0F:["\u5B89\u88DD\u65B9\u5F0F","Install Method"],OTA:["OTA","OTA"],\u7CFB\u7EDF\u5B89\u88C5:["\u7CFB\u7D71\u5B89\u88DD",
"System Install"],\u8BBE\u5907\u914D\u5BF9:["\u88DD\u7F6E\u914D\u5C0D","Device Pairing"],\u914D\u5BF9:["\u914D\u5C0D","Pair"],\u672C\u673A:["\u672C\u6A5F","Local"],"VPN \u56DE\u73AF":[
"VPN \u8FF4\u74B0","VPN Loopback"],"Classic \u76F4\u8FDE":["Classic \u76F4\u9023","Classic Direct"],\u5BFC\u5165:["\u532F\u5165","Import"],\u76F4\u63A5\u7C98\u8D34:["\u76F4\u63A5\u8CBC\u4E0A",
"Paste"],\u6587\u4EF6\u5BFC\u5165:["\u5F9E\u6A94\u6848\u532F\u5165","Import File"],\u5BFC\u51FA:["\u532F\u51FA","Export"],\u5BFC\u51FA\u6587\u4EF6:["\u532F\u51FA\u6A94\u6848","Expo\
rt File"],\u76F4\u63A5\u590D\u5236:["\u76F4\u63A5\u8907\u88FD","Copy"],\u914D\u5BF9\u914D\u7F6E\u5DF2\u590D\u5236:["\u914D\u5C0D\u8A2D\u5B9A\u5DF2\u8907\u88FD","Pairing configurati\
on copied"],"\u65E0\u6CD5\u590D\u5236\u914D\u5BF9\u914D\u7F6E\uFF0C\u8BF7\u91CD\u8BD5\u3002":["\u7121\u6CD5\u8907\u88FD\u914D\u5C0D\u8A2D\u5B9A\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002",
"Could not copy the pairing configuration. Try again."],"\u65E0\u6CD5\u5BFC\u51FA\u914D\u5BF9\u914D\u7F6E\uFF0C\u8BF7\u91CD\u8BD5\u3002":["\u7121\u6CD5\u532F\u51FA\u914D\u5C0D\u8A2D\u5B9A\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002",
"Could not export the pairing configuration. Try again."],\u8BBE\u5907\u5C1A\u672A\u914D\u5BF9:["\u88DD\u7F6E\u5C1A\u672A\u914D\u5C0D","Device Not Paired"],"\u914D\u5BF9\u6216\u5BFC\u5165\u540E\u5373\u53EF\u4F7F\u7528\u7CFB\u7EDF\u5B89\u88C5\u3002":[
"\u914D\u5C0D\u6216\u532F\u5165\u5F8C\u5373\u53EF\u4F7F\u7528\u7CFB\u7D71\u5B89\u88DD\u3002","Pair this device or import a pairing record to use System Install."],\u8BBE\u5907\u5DF2\u914D\u5BF9:[
"\u88DD\u7F6E\u5DF2\u914D\u5C0D","Device Paired"],\u8BBE\u5907\u914D\u5BF9\u5931\u8D25:["\u88DD\u7F6E\u914D\u5C0D\u5931\u6557","Device pairing failed"],\u914D\u5BF9\u6210\u529F:["\u914D\
\u5C0D\u6210\u529F","Pairing successful"],\u8BBE\u5907\u914D\u5BF9\u6210\u529F:["\u88DD\u7F6E\u914D\u5C0D\u6210\u529F","Device paired successfully"],"\u8BBE\u5907\u914D\u5BF9\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002":[
"\u88DD\u7F6E\u914D\u5C0D\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002","Device pairing failed. Try again."],"\u8BBE\u5907\u5DF2\u6709\u914D\u5BF9\u8D44\u6599\uFF0C\u8BF7\u5148\u5220\u9664\u914D\u5BF9\u3002":[
"\u88DD\u7F6E\u5DF2\u6709\u914D\u5C0D\u8CC7\u6599\uFF0C\u8ACB\u5148\u522A\u9664\u914D\u5C0D\u3002","A pairing record already exists. Delete it first."],"\u7B49\u5F85\u914D\u5BF9\u8D85\u65F6\uFF0C\u8BF7\u91CD\u8BD5\u5E76\u5728\u7CFB\u7EDF\u8BBE\u7F6E\u4E2D\u786E\u8BA4\u914D\u5BF9\u3002":[
"\u7B49\u5F85\u914D\u5C0D\u903E\u6642\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u4E26\u5728\u7CFB\u7D71\u8A2D\u5B9A\u4E2D\u78BA\u8A8D\u914D\u5C0D\u3002","Pairing timed out. Try again and\
 confirm pairing in system Settings."],"\u65E0\u6CD5\u542F\u52A8\u672C\u673A\u914D\u5BF9\uFF0C\u8BF7\u91CD\u8BD5\u3002":["\u7121\u6CD5\u555F\u52D5\u672C\u6A5F\u914D\u5C0D\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002",
"Could not start device pairing. Try again."],"\u8BBE\u7F6E \u2192 \u9690\u79C1\u4E0E\u5B89\u5168 \u2192 \u5F00\u53D1\u8005\u6A21\u5F0F":["\u8A2D\u5B9A \u2192 \u96B1\u79C1\u6B0A\u8207\u5B89\u5168\u6027 \u2192 \u958B\u767C\u8005\u6A21\u5F0F",
"Settings \u2192 Privacy & Security \u2192 Developer Mode"],\u914D\u5BF9\u5269\u4F59\u65F6\u95F4:["\u914D\u5C0D\u5269\u9918\u6642\u9593","Pairing Time Remaining"],"\u6B63\u5728\u5B8C\u6210\u8BBE\u5907\u914D\u5BF9\u2026":[
"\u6B63\u5728\u5B8C\u6210\u88DD\u7F6E\u914D\u5C0D\u2026","Pairing device\u2026"],"\u6B63\u5728\u9A8C\u8BC1\u65B0\u914D\u5BF9\u8D44\u6599\u2026":["\u6B63\u5728\u9A57\u8B49\u65B0\u914D\u5C0D\u8CC7\u6599\u2026",
"Verifying pairing\u2026"],"\u914D\u5BF9\u8D44\u6599\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u4E0D\u968F iCloud \u5907\u4EFD\u3002":["\u914D\u5C0D\u8CC7\u6599\u50C5\u5132\u5B58\u5728\u672C\u6A5F\uFF0C\u4E0D\u96A8 iCloud \u5099\u4EFD\u3002",
"Pairing stays on this device and is not backed up to iCloud."],"\u76F4\u8FDE\u4F18\u5148 \xB7 VPN \u56DE\u73AF\u5907\u63F4":["\u76F4\u9023\u512A\u5148 \xB7 VPN \u8FF4\u74B0\u5099\u63F4",
"Direct first \xB7 VPN loopback fallback"],"\u6B64\u8BBE\u5907\u4E0D\u652F\u6301\u8BBE\u5907\u914D\u5BF9\u5B89\u88C5\u3002":["\u6B64\u88DD\u7F6E\u4E0D\u652F\u63F4\u4F7F\u7528\u914D\u5C0D\u5B89\u88DD\u3002",
"Pairing-based installation is unavailable on this device."],\u6B63\u5728\u5904\u7406\u914D\u5BF9:["\u6B63\u5728\u8655\u7406\u914D\u5C0D","Processing Pairing"],"\u65E0\u6CD5\u5220\u9664\u914D\u5BF9\u8D44\u6599\uFF0C\u8BF7\u91CD\u8BD5\u3002":[
"\u7121\u6CD5\u522A\u9664\u914D\u5C0D\u8CC7\u6599\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002","Could not delete the pairing record. Try again."],\u914D\u5BF9\u6587\u4EF6\u5DF2\u5BFC\u5165:[
"\u914D\u5C0D\u6A94\u6848\u5DF2\u532F\u5165","Pairing File Imported"],\u5BFC\u5165\u6210\u529F:["\u532F\u5165\u6210\u529F","Import successful"],"\u5BFC\u5165 Classic":["\u532F\u5165 Classic",
"Import Classic"],\u5BFC\u51FA\u672C\u673A\u914D\u5BF9:["\u532F\u51FA\u672C\u6A5F\u914D\u5C0D","Export Local Pairing"],"\u5BFC\u51FA Classic":["\u532F\u51FA Classic","Export Classi\
c"],"\u5220\u9664 Classic \u914D\u5BF9":["\u522A\u9664 Classic \u914D\u5C0D","Delete Classic Pairing"],\u5220\u9664\u672C\u673A\u914D\u5BF9:["\u522A\u9664\u672C\u6A5F\u914D\u5C0D",
"Delete Local Pairing"],"\u5220\u9664 Classic \u914D\u5BF9\uFF1F":["\u522A\u9664 Classic \u914D\u5C0D\uFF1F","Delete Classic pairing?"],"\u5220\u9664\u672C\u673A\u914D\u5BF9\uFF1F":[
"\u522A\u9664\u672C\u6A5F\u914D\u5C0D\uFF1F","Delete local pairing?"],\u5F53\u524D\u8FDE\u63A5:["\u76EE\u524D\u9023\u7DDA","Current Connection"],"Plist \u670D\u52A1":["Plist \u670D\u52D9",
"Plist Server"],\u901A\u77E5\u914D\u7F6E:["\u901A\u77E5\u8A2D\u5B9A","Notifications"],\u4E0B\u8F7D\u6210\u529F\u901A\u77E5:["\u4E0B\u8F09\u6210\u529F\u901A\u77E5","Completed Downlo\
ads"],"\u5F00\u542F\u540E\uFF0C\u4E0B\u8F7D\u5B8C\u6210\u65F6\u4F1A\u53D1\u9001\u901A\u77E5":["\u958B\u5553\u5F8C\uFF0C\u4E0B\u8F09\u5B8C\u6210\u6642\u6703\u767C\u9001\u901A\u77E5",
"Notify when a download finishes."],\u4E0B\u8F7D\u5931\u8D25\u901A\u77E5:["\u4E0B\u8F09\u5931\u6557\u901A\u77E5","Failed Downloads"],"\u5F00\u542F\u540E\uFF0C\u4E0B\u8F7D\u5931\u8D25\u65F6\u4F1A\u53D1\u9001\u901A\u77E5":[
"\u958B\u5553\u5F8C\uFF0C\u4E0B\u8F09\u5931\u6557\u6642\u6703\u767C\u9001\u901A\u77E5","Notify when a download fails."],\u670D\u52A1\u901A\u77E5:["\u670D\u52D9\u901A\u77E5","Servic\
e Notifications"],"\u5F00\u542F\u540E\uFF0C\u63A5\u6536\u670D\u52A1\u76F8\u5173\u901A\u77E5":["\u958B\u5553\u5F8C\uFF0C\u63A5\u6536\u670D\u52D9\u76F8\u95DC\u901A\u77E5","Receive se\
rvice notifications."],\u662F\u5426\u91CD\u7F6E\u5E94\u7528:["\u8981\u91CD\u7F6E App \u55CE\uFF1F","Reset App?"],"\u91CD\u7F6E\u4F1A\u6E05\u9664\u672C\u673A\u8D26\u53F7\u3001\u914D\u7F6E\u3001\u8BBE\u5907\u914D\u5BF9\u3001\u4E0B\u8F7D\u4EFB\u52A1\u548C\u56FE\u6807\u7F13\u5B58\u3002\u5DF2\u4E0B\u8F7D\u5B8C\u6210\u7684\u5B89\u88C5\u5305\u3001\u7248\u672C\u5386\u53F2\u53CA iCloud \u5907\u4EFD\u4F1A\u4FDD\u7559\u3002":[
"\u91CD\u7F6E\u6703\u6E05\u9664\u672C\u6A5F\u5E33\u865F\u3001\u8A2D\u5B9A\u3001\u88DD\u7F6E\u914D\u5C0D\u3001\u4E0B\u8F09\u4EFB\u52D9\u548C\u5716\u793A\u5FEB\u53D6\u3002\u5DF2\u4E0B\u8F09\u5B8C\u6210\u7684\u5B89\u88DD\u5957\u4EF6\u3001\u7248\u672C\u8A18\u9304\u53CA iCloud \u5099\u4EFD\u6703\u4FDD\u7559\u3002",
"Reset clears local accounts, settings, device pairing, download tasks, and cached icons. Fully downloaded installation packages, version history, and the iCloud backup are kept."],
\u662F:["\u662F","Yes"],\u91CD\u7F6E\u4E2D:["\u91CD\u7F6E\u4E2D","Resetting"],\u91CD\u7F6E\u6210\u529F:["\u91CD\u7F6E\u6210\u529F","Reset Complete"],"\u91CD\u7F6E\u5931\u8D25 \u274C":[
"\u91CD\u7F6E\u5931\u6557 \u274C","Reset Failed"],\u91CD\u7F6E\u5E94\u7528:["\u91CD\u7F6E App","Reset App"],\u8BBE\u7F6E:["\u8A2D\u7F6E","Settings"],"\u6E05\u7A7A{0}":["\u6E05\u7A7A{0}",
"Clear {0}"],\u9690\u85CF\u5BC6\u7801:["\u96B1\u85CF\u5BC6\u78BC","Hide Password"],\u663E\u793A\u5BC6\u7801:["\u986F\u793A\u5BC6\u78BC","Show Password"],\u6B63\u5728\u767B\u5F55:["\
\u6B63\u5728\u767B\u5165","Signing In"],\u8BF7\u7A0D\u5019:["\u8ACB\u7A0D\u5019","Please Wait"],\u6682\u4E0D\u53EF\u7528:["\u66AB\u4E0D\u53EF\u7528","Unavailable"],\u5BC6\u7801:["\u5BC6\
\u78BC","Password"],\u9A8C\u8BC1\u5E76\u767B\u5F55:["\u9A57\u8B49\u4E26\u767B\u5165","Verify and Sign In"],\u767B\u5F55:["\u767B\u5165","Sign In"],\u9A8C\u8BC1\u7801:["\u9A57\u8B49\u78BC",
"Verification Code"],"\u8F93\u5165 6 \u4F4D\u9A8C\u8BC1\u7801":["\u8F38\u5165 6 \u4F4D\u9A57\u8B49\u78BC","Enter the 6-digit code"],"\u767B\u5F55 Apple \u8D26\u53F7":["\u767B\u5165 Apple \u5E33\u865F",
"Sign In to Your Apple Account"],\u8D26\u53F7\u6750\u8D28\u8BFB\u53D6\u5931\u8D25:["\u5E33\u865F\u6750\u8CEA\u8B80\u53D6\u5931\u6557","Could not load account card materials."],\u6DFB\u52A0\u8D26\u53F7:[
"\u6DFB\u52A0\u5E33\u865F","Add Account"],\u5173\u95ED:["\u95DC\u9589","Close"],\u91CD\u65B0\u767B\u5F55:["\u91CD\u65B0\u767B\u5165","Sign In Again"],"\u6DFB\u52A0 Apple \u8D26\u53F7":[
"\u6DFB\u52A0 Apple \u5E33\u865F","Add Apple Account"],\u5168\u90E8\u8D26\u53F7:["\u5168\u90E8\u5E33\u865F","All Accounts"],\u767B\u5F55\u8D26\u53F7:["\u767B\u5165\u5E33\u865F","Si\
gn In"],"\u6309 TestFlight \u8D26\u53F7\u7B5B\u9009":["\u6309 TestFlight \u5E33\u865F\u7BE9\u9078","Filter by TestFlight account"],"\u6709\u8D26\u53F7\u5C1A\u672A\u767B\u5F55 TestFlight":[
"\u6709\u5E33\u865F\u5C1A\u672A\u767B\u5165 TestFlight","Some accounts are not signed in to TestFlight"],"\u6B63\u5728\u52A0\u8F7D\u6D4B\u8BD5 App":["\u6B63\u5728\u8F09\u5165\u6E2C\u8A66 App",
"Loading beta apps"],\u9009\u62E9\u4E0B\u8F7D\u8D26\u53F7:["\u9078\u64C7\u4E0B\u8F09\u5E33\u865F","Choose a download account"],"\u6682\u65E0 Beta App":["\u66AB\u7121 Beta App","No \
beta apps"],"{0} \u5929":["{0} \u5929","{0} d"],"{0} \u7684\u6784\u5EFA\u5386\u53F2":["{0} \u7684\u69CB\u5EFA\u6B77\u53F2","Build history for {0}"],"{0}\uFF0C\u5B89\u88C5\u8D26\u53F7 {1}":[
"{0}\uFF0C\u5B89\u88DD\u5E33\u865F {1}","{0}, installation account: {1}"],"\u5C55\u5F00 {0} \u7684\u8BE6\u60C5":["\u5C55\u958B {0} \u7684\u8A73\u60C5","Expand details for {0}"],"\u6536\u8D77\
 {0} \u7684\u8BE6\u60C5":["\u6536\u8D77 {0} \u7684\u8A73\u60C5","Collapse details for {0}"],\u6536\u8D77:["\u6536\u8D77","Collapse"],\u5C55\u5F00:["\u5C55\u958B","Expand"],\u6D4B\u8BD5\u5185\u5BB9:[
"\u6E2C\u8A66\u5167\u5BB9","What to Test"],"{0} \u5230\u671F":["{0} \u5230\u671F","Expires {0}"],\u4E0D\u53EF\u4E0B\u8F7D:["\u4E0D\u53EF\u4E0B\u8F09","Unavailable for Download"],"\u65E0\
\u6CD5\u7FFB\u8BD1\uFF0C\u5DF2\u4FDD\u7559\u539F\u6587\u3002":["\u7121\u6CD5\u7FFB\u8B6F\uFF0C\u5DF2\u4FDD\u7559\u539F\u6587\u3002","Could not translate. The original text was kept\
."],\u5F00\u53D1\u8005\u672A\u63D0\u4F9B\u6D4B\u8BD5\u5185\u5BB9:["\u958B\u767C\u8005\u672A\u63D0\u4F9B\u6E2C\u8A66\u5167\u5BB9","The developer did not provide test notes."],\u6B63\u5728\u8BFB\u53D6\u6784\u5EFA\u4FE1\u606F:[
"\u6B63\u5728\u8B80\u53D6\u69CB\u5EFA\u8CC7\u8A0A","Loading build details"],\u6B63\u5728\u8BFB\u53D6\u6D4B\u8BD5\u5185\u5BB9:["\u6B63\u5728\u8B80\u53D6\u6E2C\u8A66\u5167\u5BB9","Lo\
ading test notes"],\u90E8\u5206\u6784\u5EFA\u4FE1\u606F\u65E0\u6CD5\u8BFB\u53D6:["\u90E8\u5206\u69CB\u5EFA\u8CC7\u8A0A\u7121\u6CD5\u8B80\u53D6","Some build details could not be loa\
ded."],\u65E0\u6CD5\u8BFB\u53D6\u6D4B\u8BD5\u5185\u5BB9:["\u7121\u6CD5\u8B80\u53D6\u6E2C\u8A66\u5167\u5BB9","Could not load test notes."],\u7CFB\u7EDF\u7FFB\u8BD1\u7B49\u5F85\u8D85\u65F6:[
"\u7CFB\u7D71\u7FFB\u8B6F\u7B49\u5F85\u8D85\u6642","System translation timed out."],\u6B63\u5728\u7FFB\u8BD1:["\u6B63\u5728\u7FFB\u8B6F","Translating"],\u65E0\u9700\u7FFB\u8BD1:["\u7121\
\u9700\u7FFB\u8B6F","No Translation Needed"],\u770B\u539F\u6587:["\u770B\u539F\u6587","Show Original"],\u770B\u8BD1\u6587:["\u770B\u8B6F\u6587","Show Translation"],\u7FFB\u8BD1:["\u7FFB\
\u8B6F","Translate"],\u6CA1\u6709\u53EF\u5220\u9664\u7684\u4E0B\u8F7D\u4EFB\u52A1:["\u6C92\u6709\u53EF\u522A\u9664\u7684\u4E0B\u8F09\u4EFB\u52D9","No download task to delete"],"\u53EA\u5220\u9664\
\u6B64\u8D26\u53F7\u3001\u73AF\u5883\u548C\u6784\u5EFA\u5BF9\u5E94\u7684\u672A\u5B8C\u6210\u4EFB\u52A1\u3002":["\u53EA\u522A\u9664\u6B64\u5E33\u865F\u3001\u74B0\u5883\u548C\u69CB\u5EFA\u5C0D\u61C9\u7684\u672A\u5B8C\u6210\u4EFB\u52D9\u3002",
"Only the unfinished download for this account, environment, and build will be deleted."],"App \u63CF\u8FF0":["App \u63CF\u8FF0","App Description"],"\u5F00\u53D1\u8005 \xB7 {0}":["\
\u958B\u767C\u8005 \xB7 {0}","Developer \xB7 {0}"],\u6700\u65B0\u6784\u5EFA:["\u6700\u65B0\u69CB\u5EFA","Latest Build"],\u6682\u65E0\u6700\u65B0\u6784\u5EFA\u4FE1\u606F:["\u66AB\u7121\u6700\u65B0\u69CB\u5EFA\u8CC7\u8A0A",
"No latest build available"],\u6784\u5EFA\u5386\u53F2:["\u69CB\u5EFA\u6B77\u53F2","Build History"],\u6682\u65E0\u7248\u672C:["\u66AB\u7121\u7248\u672C","No versions"],"App \u8BE6\u60C5":[
"App \u8A73\u60C5","App Details"],\u91CD\u8BD5:["\u91CD\u8A66","Retry"],"\u52A0\u8F7D\u5931\u8D25\uFF1A{0}":["\u8F09\u5165\u5931\u6557\uFF1A{0}","Could not load: {0}"],\u6B63\u5728\u52A0\u8F7D\u7248\u672C:[
"\u6B63\u5728\u8F09\u5165\u7248\u672C","Loading versions"],\u66F4\u65B0:["\u66F4\u65B0","Update"],\u6253\u5F00:["\u6253\u958B","Open"],"\u66F4\u65B0 {0}":["\u66F4\u65B0 {0}","Updat\
e {0}"],"\u67E5\u627E IPA {0}":["\u67E5\u627E IPA {0}","Find IPA for {0}"],"\u4E0B\u8F7D\u64CD\u4F5C {0}":["\u4E0B\u8F09\u64CD\u4F5C {0}","Download Options for {0}"],"\u5DF2\u53D6\u6D88 TestFligh\
t \u4E0B\u8F7D\u51C6\u5907":["\u5DF2\u53D6\u6D88 TestFlight \u4E0B\u8F09\u6E96\u5099","TestFlight download preparation canceled."],\u65E0\u6CD5\u51C6\u5907\u5B89\u88C5:["\u7121\u6CD5\u6E96\u5099\u5B89\u88DD",
"Could not prepare installation."],"{0} \u4E0D\u652F\u6301 IPA \u4E0B\u8F7D":["{0} \u4E0D\u652F\u6301 IPA \u4E0B\u8F09","IPA downloads are not available for {0}."],"\u53D6\u6D88 {0} \u7684\u4E0B\u8F7D\u51C6\u5907":[
"\u53D6\u6D88 {0} \u7684\u4E0B\u8F09\u6E96\u5099","Cancel download preparation for {0}"],"\u672A\u627E\u5230\u5339\u914D\u7684 App":["\u672A\u627E\u5230\u5339\u914D\u7684 App","No \
matching apps"],\u6682\u65E0\u6784\u5EFA:["\u66AB\u7121\u69CB\u5EFA","No builds"],\u9ED8\u8BA4:["\u9810\u8A2D","Default"],"\u6B63\u5728\u5237\u65B0 TestFlight":["\u6B63\u5728\u5237\u65B0 TestFlight",
"Refreshing TestFlight"],"\u5237\u65B0 TestFlight":["\u5237\u65B0 TestFlight","Refresh TestFlight"],"\u6D4B\u8BD5 App":["\u6E2C\u8A66 App","Beta Apps"],"{0} \u4E2A\u6D4B\u8BD5 App":[
"{0} \u500B\u6E2C\u8A66 App","{0} beta apps"],\u5207\u6362\u73AF\u5883:["\u5207\u63DB\u74B0\u5883","Switch Environment"],\u5907\u7528\u5730\u533A:["\u5099\u7528\u5730\u5340","Fallb\
ack Region"],\u4E0D\u4F7F\u7528\u5907\u7528\u5730\u533A:["\u4E0D\u4F7F\u7528\u5099\u7528\u5730\u5340","No Fallback Region"],"\u65E0\u6CD5\u4FDD\u5B58\u5907\u7528\u5730\u533A\uFF0C\u8BF7\u91CD\u8BD5":[
"\u7121\u6CD5\u5132\u5B58\u5099\u7528\u5730\u5340\uFF0C\u8ACB\u91CD\u8A66","Could not save the fallback region. Try again."],"\u767B\u5F55\u540E\u67E5\u770B\u6D4B\u8BD5 App":["\u767B\u5165\u5F8C\u67E5\
\u770B\u6E2C\u8A66 App","Sign in to view beta apps."],\u5DF2\u8D2D:["\u5DF2\u8CFC","Purchased"],"\u274CApple \u8D26\u53F7\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C":["\u274C\
Apple \u5E33\u865F\u5DF2\u5207\u63DB\uFF0C\u8ACB\u91CD\u65B0\u64CD\u4F5C","The Apple Account changed. Try again."],"\u65E0\u6CD5\u4FDD\u5B58 Apple \u8D26\u53F7\uFF0C\u8BF7\u91CD\u8BD5":[
"\u7121\u6CD5\u5132\u5B58 Apple \u5E33\u865F\uFF0C\u8ACB\u91CD\u8A66","Couldn't save the Apple Account. Try again."],"\u274C\u6307\u5B9A\u7248\u672C ID {0} \u4E0D\u5C5E\u4E8E\u5F53\u524D {1} \u5E73\u53F0":[
"\u274C\u6307\u5B9A\u7248\u672C ID {0} \u4E0D\u5C6C\u65BC\u7576\u524D {1} \u5E73\u53F0","Version ID {0} does not belong to the selected platform ({1})."],"\u274C\u672A\u80FD\u83B7\u53D6 App ID {0} \u7684 tvOS \u7248\
\u672C\u4FE1\u606F\uFF0C\u5982\u679C\u662F\u4E0B\u67B6 App \u8BF7\u6307\u5B9A\u7248\u672C ID \u641C\u7D22":["\u274C\u627E\u4E0D\u5230 App ID {0} \u7684 tvOS \u7248\u672C\u8CC7\u8A0A\u3002\u82E5 App \u5DF2\u4E0B\u67B6\uFF0C\u8ACB\u4F7F\u7528\u7248\u672C ID \u641C\u5C0B\u3002",
"Could not find tvOS versions for App ID {0}. If the app was removed, search with a version ID."],"\u274C\u8BF7\u5148\u767B\u5F55\uFF0C\u5B98\u65B9\u63A5\u53E3\u9700\u8981\u767B\u5F55\uFF1B\u672A\u767B\u5F55\u65F6\u4EC5\u652F\u6301\u67E5\u8BE2\u7B2C\u4E09\u65B9\u4FE1\u606F":[
"\u274C\u8ACB\u5148\u767B\u5165\uFF0C\u5B98\u65B9\u63A5\u53E3\u9700\u8981\u767B\u5165\uFF1B\u672A\u767B\u5165\u6642\u50C5\u652F\u6301\u67E5\u8A62\u7B2C\u4E09\u65B9\u8CC7\u8A0A","Si\
gn in to query Apple directly. Only third-party information is available while signed out."],"\u65E0\u6CD5\u8BC6\u522B\u5F53\u524D Apple \u8D26\u53F7\u7684\u5546\u5E97\u5730\u533A":[
"\u7121\u6CD5\u8B58\u5225\u7576\u524D Apple \u5E33\u865F\u7684\u5546\u5E97\u5730\u5340","Could not identify the current Apple Account\u2019s App Store region."],\u8BF7\u6C42\u5DF2\u53D6\u6D88:[
"\u8ACB\u6C42\u5DF2\u53D6\u6D88","Request canceled."],"{0} \u672A\u627E\u5230\u5E94\u7528":["{0} \u672A\u627E\u5230\u61C9\u7528","{0}: app not found."],\u5B98\u65B9\u4E0B\u8F7D\u63A5\u53E3:[
"\u5B98\u65B9\u4E0B\u8F09\u63A5\u53E3","Official Download API"],"Apple \u5E73\u53F0\u63A5\u53E3":["Apple \u5E73\u53F0\u63A5\u53E3","Apple Platform API"],"\u8BF7\u5148\u5230\u300C\u8D26\u53F7\u300D\u9875\u767B\u5F55":[
"\u8ACB\u5148\u5230\u300C\u5E33\u865F\u300D\u9801\u767B\u5165","Open Accounts and sign in first."],"\u5F53\u524D\u4EC5\u652F\u6301\u4E0B\u8F7D iOS \u683C\u5F0F\u7684 Beta \u5305":[
"\u7576\u524D\u50C5\u652F\u6301\u4E0B\u8F09 iOS \u683C\u5F0F\u7684 Beta \u5305","Only iOS-format beta packages can be downloaded."],"TestFlight \u6784\u5EFA\u7F3A\u5C11\u7248\u672C ID\uFF0C\u672A\u521B\u5EFA\u4E0B\u8F7D\u4EFB\u52A1":[
"TestFlight \u69CB\u5EFA\u7F3A\u5C11\u7248\u672C ID\uFF0C\u672A\u5275\u5EFA\u4E0B\u8F09\u4EFB\u52D9","The TestFlight build is missing its version ID. No download task was created."],
"TestFlight \u6784\u5EFA\u7684\u6587\u4EF6\u540D\u65E0\u6548":["TestFlight \u69CB\u5EFA\u7684\u6587\u4EF6\u540D\u7121\u6548","The TestFlight build has an invalid filename."],"TestF\
light \u6784\u5EFA\u7F3A\u5C11\u6709\u6548\u7684\u6784\u5EFA\u53F7\uFF0C\u672A\u521B\u5EFA\u4E0B\u8F7D\u4EFB\u52A1":["TestFlight \u69CB\u5EFA\u7F3A\u5C11\u6709\u6548\u7684\u69CB\u5EFA\u865F\uFF0C\u672A\u5275\u5EFA\u4E0B\u8F09\u4EFB\u52D9",
"The TestFlight build is missing a valid build number. No download task was created."],"\u6B64\u6784\u5EFA\u6709\u5176\u4ED6\u8D26\u53F7\u7684\u4E0B\u8F7D\u4EFB\u52A1\uFF0C\u8BF7\u5148\u5728\u300C\u4E0B\u8F7D\u300D\u9875\u5904\u7406":[
"\u6B64\u69CB\u5EFA\u6709\u5176\u4ED6\u5E33\u865F\u7684\u4E0B\u8F09\u4EFB\u52D9\uFF0C\u8ACB\u5148\u5728\u300C\u4E0B\u8F09\u300D\u9801\u8655\u7406","Another account is downloading t\
his build. Manage the task in Downloads first."],"\u6B64 TestFlight \u6784\u5EFA\u5DF2\u4E0D\u53EF\u4E0B\u8F7D":["\u6B64 TestFlight \u69CB\u5EFA\u5DF2\u4E0D\u53EF\u4E0B\u8F09","Thi\
s TestFlight build is no longer available to download."],"\u8BBE\u5907 GUID \u5DF2\u6539\u53D8\uFF0C\u672A\u4FDD\u5B58 TestFlight \u4E0B\u8F7D\u6750\u6599":["\u8A2D\u5099 GUID \u5DF2\u6539\u8B8A\uFF0C\u672A\u4FDD\u5B58 TestFl\
ight \u4E0B\u8F09\u6750\u6599","The device GUID changed. TestFlight download data was not saved."],"\u6B64\u6784\u5EFA\u5DF2\u6709\u4E0B\u8F7D\u4EFB\u52A1\uFF0C\u8BF7\u5728\u300C\u4E0B\u8F7D\u300D\u9875\u67E5\u770B":[
"\u6B64\u69CB\u5EFA\u5DF2\u6709\u4E0B\u8F09\u4EFB\u52D9\uFF0C\u8ACB\u5728\u300C\u4E0B\u8F09\u300D\u9801\u67E5\u770B","This build already has a download task. Open Downloads to view\
 it."],"\u5DF2\u6709\u540C\u540D TestFlight IPA\uFF0C\u8BF7\u5148\u79FB\u8D70\u65E7\u6587\u4EF6":["\u5DF2\u6709\u540C\u540D TestFlight IPA\uFF0C\u8ACB\u5148\u79FB\u8D70\u820A\u6587\u4EF6",
"A TestFlight IPA with this name already exists. Move the existing file first."],"\u5DF2\u6709\u540C\u540D\u4E34\u65F6 ZIP\uFF0C\u8BF7\u5148\u79FB\u8D70\u65E7\u6587\u4EF6":["\u5DF2\u6709\u540C\u540D\u66AB\u5B58\
 ZIP\uFF0C\u8ACB\u5148\u79FB\u8D70\u820A\u6A94\u6848","A temporary ZIP with this name already exists. Move the existing file first."],"\u6B64\u6784\u5EFA\u6B63\u5728\u4FDD\u5B58\u4E0B\u8F7D\u6750\u6599\uFF0C\u8BF7\u7A0D\u540E\u67E5\u770B":[
"\u6B64\u69CB\u5EFA\u6B63\u5728\u4FDD\u5B58\u4E0B\u8F09\u6750\u6599\uFF0C\u8ACB\u7A0D\u5F8C\u67E5\u770B","Download data for this build is being saved. Check again in a moment."],"\u4E0B\
\u8F7D\u4EFB\u52A1\u6216\u8F93\u51FA\u5DF2\u6539\u53D8\uFF0C\u672A\u521B\u5EFA TestFlight \u4EFB\u52A1":["\u4E0B\u8F09\u4EFB\u52D9\u6216\u8F38\u51FA\u5DF2\u6539\u8B8A\uFF0C\u672A\u5275\u5EFA TestFlight \u4EFB\u52D9",
"The download task or output changed. No TestFlight task was created."],"\u8BBE\u5907 GUID \u5DF2\u6539\u53D8\uFF0C\u672A\u521B\u5EFA TestFlight \u4EFB\u52A1":["\u8A2D\u5099 GUID \u5DF2\u6539\u8B8A\uFF0C\u672A\u5275\u5EFA Tes\
tFlight \u4EFB\u52D9","The device GUID changed. No TestFlight task was created."],\u8BF7\u5220\u9664\u8BE5\u8D26\u53F7\u540E\u91CD\u65B0\u767B\u5F55:["\u8ACB\u522A\u9664\u8A72\u5E33\u865F\u5F8C\u91CD\u65B0\u767B\u5165",
"Delete this account and sign in again."],"\u274C\u672A\u767B\u5F55, \u8BF7\u5148\u767B\u5F55":["\u274C\u672A\u767B\u5165, \u8ACB\u5148\u767B\u5165","You\u2019re signed out. Sign in to \
continue."],"\u274C\u8D26\u53F7\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11 Apple ID\uFF09\u3002{0}\u3002":["\u274C\u5E33\u865F\u767B\u5165\u8CC7\u8A0A\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11 Apple ID\uFF09\u3002{0}\u3002",
"Your saved sign-in data is incomplete (missing Apple ID). {0}"],"\u274CApple \u8FD4\u56DE\u7684\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11 Apple ID\uFF09\u3002{0}\u3002":[
"\u274CApple \u8FD4\u56DE\u7684\u767B\u5165\u8CC7\u8A0A\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11 Apple ID\uFF09\u3002{0}\u3002","Apple returned incomplete sign-in data (missing Apple ID\
). {0}"],"\u274CApple \u8FD4\u56DE\u7684\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11\u5546\u5E97\u5730\u533A\uFF09\u3002{0}\u3002":["\u274CApple \u8FD4\u56DE\u7684\u767B\u5165\u8CC7\u8A0A\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11\u5546\u5E97\u5730\u5340\uFF09\u3002{0}\u3002",
"Apple returned incomplete sign-in data (missing store region). {0}"],"\u274C\u672C\u5730\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u627E\u4E0D\u5230\u5DF2\u4FDD\u5B58\u7684\u767B\u5F55\u4F1A\u8BDD\uFF09\u3002{0}\u3002":[
"\u274C\u672C\u5730\u767B\u5165\u8CC7\u8A0A\u4E0D\u5B8C\u6574\uFF08\u627E\u4E0D\u5230\u5DF2\u4FDD\u5B58\u7684\u767B\u5165\u6703\u8A71\uFF09\u3002{0}\u3002","Your saved sign-in data\
 is incomplete (missing session). {0}"],"\u274C\u672C\u5730\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11\u5546\u5E97\u5730\u533A\uFF09\u3002{0}\u3002":["\u274C\u672C\u5730\u767B\u5165\u8CC7\u8A0A\u4E0D\u5B8C\u6574\uFF08\u7F3A\
\u5C11\u5546\u5E97\u5730\u5340\uFF09\u3002{0}\u3002","Your saved sign-in data is incomplete (missing store region). {0}"],"\u274C\u672A\u767B\u5F55,\u5237\u65B0Cookie\u5931\u8D25,\u8BF7\u91CD\u65B0\u767B\u5F55":[
"\u274C\u672A\u767B\u5165,\u5237\u65B0Cookie\u5931\u6557,\u8ACB\u91CD\u65B0\u767B\u5165","The sign-in session could not be refreshed. Sign in again."],"\u274C\u5237\u65B0 Cookie \u7684\u8D26\u53F7\u4E0E\u5F53\u524D\u8D26\u53F7\u4E0D\u4E00\u81F4":[
"\u274C\u5237\u65B0 Cookie \u7684\u5E33\u865F\u8207\u7576\u524D\u5E33\u865F\u4E0D\u4E00\u81F4","The refreshed session is for a different account."],"guid \u4E0D\u80FD\u4E3A\u7A7A":[
"guid \u4E0D\u80FD\u70BA\u7A7A","The GUID is required."],"Apple \u8D26\u53F7\u5C1A\u672A\u767B\u5F55":["Apple \u5E33\u865F\u5C1A\u672A\u767B\u5165","The Apple Account is not signed\
 in."],"\u7F13\u5B58\u7684 items request body \u65E0\u6CD5\u8FD8\u539F":["\u5FEB\u53D6\u7684 items request body \u7121\u6CD5\u9084\u539F","The cached purchase request could not be \
restored."],"items request body \u65E0\u6CD5\u8F6C\u6362\u4E3A Data":["items request body \u7121\u6CD5\u8F49\u63DB\u70BA Data","The purchase request body could not be converted to \
data."],"\u274CApple \u767B\u5F55\u4FE1\u606F\u7F3A\u5C11 DSID":["\u274CApple \u767B\u5165\u8CC7\u8A0A\u7F3A\u5C11 DSID","The Apple session is missing a DSID."],"\u274C\u4E0B\u8F7D\u4FE1\u606F\u91CD\u5B9A\u5411\u5730\u5740\u4E3A\u7A7A":[
"\u274C\u4E0B\u8F09\u8CC7\u8A0A\u91CD\u5B9A\u5411\u5730\u5740\u70BA\u7A7A","The download response is missing its redirect URL."],"\u274C\u5E94\u7528\u4FE1\u606F\u4E3A\u7A7A":["\u274C\u61C9\u7528\u8CC7\
\u8A0A\u70BA\u7A7A","App information is empty."],"\u274CApple \u5DF2\u786E\u8BA4\u8D2D\u4E70\u6210\u529F\uFF0C\u4F46\u4ECD\u672A\u8FD4\u56DE\u4E0B\u8F7D\u8BB8\u53EF":["\u274CApple \u5DF2\u78BA\u8A8D\u8CFC\u8CB7\
\u6210\u529F\uFF0C\u4F46\u4ECD\u672A\u8FD4\u56DE\u4E0B\u8F09\u8A31\u53EF","Apple confirmed the purchase but did not return a download license."],"\u274C\u8FD9\u4E2A\u7248\u672C ID \u7684\u5E94\u7528\u4FE1\u606F\u4E3A\u7A7A":[
"\u274C\u9019\u500B\u7248\u672C ID \u7684\u61C9\u7528\u8CC7\u8A0A\u70BA\u7A7A","No app information was returned for this version ID."],"\u274CApple \u672A\u786E\u8BA4\u8D2D\u4E70\u6210\u529F":[
"\u274CApple \u672A\u78BA\u8A8D\u8CFC\u8CB7\u6210\u529F","Apple did not confirm the purchase."],"{0} \u63A5\u53E3\u8BF7\u6C42\u5931\u8D25: {1}":["{0} \u63A5\u53E3\u8ACB\u6C42\u5931\u6557: {1}",
"{0} request failed: {1}"],"\u7B2C\u4E09\u65B9\u63A5\u53E3 {0} \u6682\u672A\u5B9E\u73B0":["\u7B2C\u4E09\u65B9\u63A5\u53E3 {0} \u66AB\u672A\u5BE6\u73FE","The third-party API {0} is \
not implemented."],\u6CA1\u6709\u53EF\u7528\u7684\u7248\u672C\u63A5\u53E3:["\u6C92\u6709\u53EF\u7528\u7684\u7248\u672C\u63A5\u53E3","No version information provider is available."],
"tvOS \u7248\u672C\u7F13\u5B58\u683C\u5F0F\u9519\u8BEF":["tvOS \u7248\u672C\u5FEB\u53D6\u683C\u5F0F\u932F\u8AA4","The tvOS version cache has an invalid format."],\u7248\u672C\u7F13\u5B58\u683C\u5F0F\u9519\u8BEF:[
"\u7248\u672C\u5FEB\u53D6\u683C\u5F0F\u932F\u8AA4","The version cache has an invalid format."],"\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u72B6\u6001\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u9A8C\u8BC1":[
"\u5546\u5E97\u8A2D\u5099\u9A57\u8B49\u72C0\u614B\u4E0D\u53EF\u7528\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165\u9A57\u8B49","App Store device verification is unavailable. Sign in again to\
 verify your device."],\u65E0\u6CD5\u4FDD\u5B58\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u72B6\u6001:["\u7121\u6CD5\u4FDD\u5B58\u5546\u5E97\u8A2D\u5099\u9A57\u8B49\u72C0\u614B","Could n\
ot save App Store device verification."],\u53D1\u751F\u672A\u77E5\u9519\u8BEF:["\u767C\u751F\u672A\u77E5\u932F\u8AA4","An unknown error occurred."],"\u5DF2\u8D2D\u4E70\u8FC7\uFF0C\u5DF2\u4E0B\u67B6":[
"\u5DF2\u8CFC\u8CB7\u904E\uFF0C\u5DF2\u4E0B\u67B6","The purchased app has been removed from the store."],"\u8BE5\u5E94\u7528\u6682\u65F6\u65E0\u6CD5\u4E0B\u8F7D\u3002":["\u8A72\u61C9\u7528\u7A0B\u5F0F\u66AB\u6642\u7121\u6CD5\u4E0B\
\u8F09\u3002","This app is temporarily unavailable for download."],\u8BE5\u5730\u533A\u672A\u4E0A\u67B6:["\u8A72\u5730\u5340\u672A\u4E0A\u67B6","The app is not available in this re\
gion."],"CK \u5931\u6548\uFF0C\u5DF2\u8FC7\u671F":["CK \u5931\u6548\uFF0C\u5DF2\u904E\u671F","The sign-in cookie expired."],"CK \u5931\u6548\uFF0C\u5DF2\u8FC7\u671F\u6216\u4E3A\u7A7A":[
"CK \u5931\u6548\uFF0C\u5DF2\u904E\u671F\u6216\u70BA\u7A7A","The sign-in cookie is missing or expired."],\u65E0\u6CD5\u76F4\u63A5\u8D2D\u4E70\u4ED8\u8D39\u8F6F\u4EF6:["\u7121\u6CD5\u76F4\u63A5\u8CFC\u8CB7\u4ED8\u8CBB\u8EDF\u9AD4",
"Paid apps cannot be purchased directly here."],"\u672A\u8D2D\u4E70\u8FC7\u6216\u5E94\u7528 ID \u9519\u8BEF":["\u672A\u8CFC\u8CB7\u904E\u6216\u61C9\u7528 ID \u932F\u8AA4","The app \
was not purchased, or the app ID is invalid."],apple\u672A\u8BC6\u522B\u7684\u9519\u8BEF\u7801:["apple\u672A\u8B58\u5225\u7684\u932F\u8AA4\u78BC","Unrecognized Apple error code"],"\
\u5546\u5E97\u767B\u5F55\u8BF7\u6C42\u5931\u8D25\uFF08HTTP {0}\uFF09":["\u5546\u5E97\u767B\u5165\u8ACB\u6C42\u5931\u6557\uFF08HTTP {0}\uFF09","App Store sign-in failed (HTTP {0})."],
\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u54CD\u5E94\u4E0D\u5B8C\u6574:["\u5546\u5E97\u8A2D\u5099\u9A57\u8B49\u56DE\u61C9\u4E0D\u5B8C\u6574","The App Store device verification response\
 was incomplete."],"\u5546\u5E97\u8BBE\u5907\u5C1A\u672A\u9A8C\u8BC1\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55":["\u5546\u5E97\u8A2D\u5099\u5C1A\u672A\u9A57\u8B49\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165",
"This device is not verified for the App Store. Sign in again."],\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u7F3A\u5C11\u6311\u6218\u53C2\u6570:["\u5546\u5E97\u8A2D\u5099\u9A57\u8B49\u7F3A\u5C11\u6311\u6230\u53C3\u6578",
"The App Store device verification challenge is incomplete."],"\u5546\u5E97\u8981\u6C42\u989D\u5916\u8BBE\u5907\u9A8C\u8BC1\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55":["\u5546\u5E97\u8981\u6C42\u984D\u5916\u8A2D\u5099\u9A57\u8B49\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165",
"Apple requires additional device verification. Sign in again."],\u5B58\u6863\u5185\u5BB9\u4E0D\u5B8C\u6574\u6216\u7248\u672C\u4E0D\u517C\u5BB9:["\u5B58\u6A94\u5167\u5BB9\u4E0D\u5B8C\u6574\u6216\u7248\u672C\u4E0D\u517C\u5BB9",
"The backup is incomplete or uses an unsupported format."],\u672A\u77E5\u8BBE\u5907:["\u672A\u77E5\u8A2D\u5099","Unknown Device"],"\u65E0\u6CD5\u4FDD\u5B58\u5907\u4EFD\uFF0C\u8BF7\u68C0\u67E5 iCloud \u94A5\u5319\u4E32\u540E\u91CD\u8BD5":[
"\u7121\u6CD5\u4FDD\u5B58\u5099\u4EFD\uFF0C\u8ACB\u6AA2\u67E5 iCloud \u9470\u5319\u5708\u5F8C\u91CD\u8A66","Could not save the backup. Check iCloud Keychain and try again."],\u672C\u673A\u6682\u672A\u8BFB\u53D6\u5230\u4E91\u7AEF\u5B58\u6863:[
"\u672C\u6A5F\u66AB\u672A\u8B80\u53D6\u5230\u96F2\u7AEF\u5B58\u6A94","No iCloud backup is available on this device yet."],\u65E0\u6CD5\u5199\u5165\u672C\u673A:["\u7121\u6CD5\u5BEB\u5165\u672C\u6A5F",
"Could not write data to this device."],\u65E0\u6CD5\u5199\u5165\u6062\u590D\u8BB0\u5F55:["\u7121\u6CD5\u5BEB\u5165\u6062\u5FA9\u8A18\u9304","Could not save the restore record."],"\
\u6062\u590D\u5931\u8D25\uFF0C\u672C\u673A\u6570\u636E\u672A\u66F4\u6539":["\u6062\u5FA9\u5931\u6557\uFF0C\u672C\u6A5F\u8CC7\u6599\u672A\u66F4\u6539","Restore failed. Local data di\
d not change."],"\u6062\u590D\u5931\u8D25\uFF0C\u90E8\u5206\u672C\u673A\u6570\u636E\u672A\u80FD\u8FD8\u539F":["\u6062\u5FA9\u5931\u6557\uFF0C\u90E8\u5206\u672C\u6A5F\u8CC7\u6599\u672A\u80FD\u9084\u539F",
"Restore failed and some local data could not be rolled back."],"\u65E0\u6CD5\u6E05\u9664\u4E91\u7AEF\u5B58\u6863\uFF0C\u8BF7\u91CD\u8BD5":["\u7121\u6CD5\u6E05\u9664\u96F2\u7AEF\u5B58\u6A94\uFF0C\u8ACB\u91CD\u8A66",
"Could not clear the iCloud backup. Try again."],"\u4E0B\u8F7D\u4EFB\u52A1\u6B63\u5728\u6E05\u7406\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5":["\u4E0B\u8F09\u4EFB\u52D9\u6B63\u5728\u6E05\u7406\uFF0C\u8ACB\u7A0D\u5F8C\u91CD\u8A66",
"This download task is being cleaned up. Try again shortly."],"{0} \u4E0B\u8F7D\u5B8C\u6210 \u2705":["{0} \u4E0B\u8F09\u5B8C\u6210 \u2705","{0} finished downloading."],"\u7B7E\u540D\u5931\u8D25\uFF1A{0}":[
"\u7C3D\u540D\u5931\u6557\uFF1A{0}","Signing failed: {0}"],"\u6587\u4EF6\u5DF2\u5728\u786E\u8BA4\u671F\u95F4\u6539\u53D8\uFF0C\u672A\u5220\u9664\u66FF\u6362\u540E\u7684\u5B89\u88C5\u5305":[
"\u6587\u4EF6\u5DF2\u5728\u78BA\u8A8D\u671F\u9593\u6539\u8B8A\uFF0C\u672A\u522A\u9664\u66FF\u63DB\u5F8C\u7684\u5B89\u88DD\u5305","The file changed during confirmation. The replacem\
ent package was not deleted."],"\u6587\u4EF6\u5DF2\u6539\u53D8\uFF0C\u672A\u5220\u9664\u66FF\u6362\u540E\u7684\u5B89\u88C5\u5305":["\u6587\u4EF6\u5DF2\u6539\u8B8A\uFF0C\u672A\u522A\u9664\u66FF\u63DB\u5F8C\u7684\u5B89\u88DD\u5305",
"The file changed. The replacement package was not deleted."],"{0} \u7684\u4E0B\u8F7D\u4EFB\u52A1\u5DF2\u6539\u53D8\uFF0C\u672A\u5220\u9664\u65B0\u4EFB\u52A1":["{0} \u7684\u4E0B\u8F09\u4EFB\u52D9\u5DF2\u6539\u8B8A\uFF0C\u672A\u522A\u9664\u65B0\u4EFB\u52D9",
"The download task for {0} changed. The new task was not deleted."],"\u5220\u9664 {0} \u5931\u8D25\uFF1A{1}":["\u522A\u9664 {0} \u5931\u6557\uFF1A{1}","Could not delete {0}: {1}"],
"\u5B89\u88C5\uFF1A\u65E0\u6CD5\u6253\u5F00 itms-services":["\u5B89\u88DD\uFF1A\u7121\u6CD5\u6253\u958B itms-services","Could not open itms-services."],"\u5F53\u524D\u7248\u672C\u4E0D\u652F\u6301 RSD \u5B89\u88C5\uFF0C\u8BF7\u4F7F\u7528tf\u6700\u65B0\u7248\u672CScr\
ipting \u540E\u91CD\u8BD5\u3002":["\u7576\u524D\u7248\u672C\u4E0D\u652F\u6301 RSD \u5B89\u88DD\uFF0C\u8ACB\u4F7F\u7528tf\u6700\u65B0\u7248\u672CScripting \u5F8C\u91CD\u8A66\u3002",
"This version does not support RSD installation. Update to the latest Scripting TestFlight build and try again."],"\u5F53\u524D Scripting \u65E0\u6CD5\u4F7F\u7528\u8FDB\u7A0B\u5185 OpenSSL\uFF0C\u4E0D\u80FD\u4F7F\u7528\u7CFB\u7EDF\u5B89\u88C5\u3002":[
"\u76EE\u524D\u7684 Scripting \u7121\u6CD5\u4F7F\u7528\u884C\u7A0B\u5167\u7684 OpenSSL\uFF0C\u4E0D\u80FD\u4F7F\u7528\u7CFB\u7D71\u5B89\u88DD\u3002","This Scripting build cannot acc\
ess its in-process OpenSSL. System installation is unavailable."],"\u8BF7\u5141\u8BB8 IPA-Tool \u4F7F\u7528 Python \u548C\u6587\u4EF6\u8BBF\u95EE\u540E\u91CD\u8BD5\u3002":["\u8ACB\u5141\u8A31 IPA\
-Tool \u4F7F\u7528 Python \u548C\u6A94\u6848\u5B58\u53D6\u5F8C\u518D\u8A66\u3002","Allow IPA-Tool to run Python and access files, then try again."],"\u8BF7\u5148\u5728\u8BBE\u7F6E\u7684\u300C\u8BBE\u5907\u914D\u5BF9\u300D\u4E2D\u914D\u5BF9\u6216\u5BFC\u5165\u914D\u5BF9\u6587\u4EF6\u3002":[
"\u8ACB\u5148\u5728\u8A2D\u5B9A\u7684\u300C\u88DD\u7F6E\u914D\u5C0D\u300D\u4E2D\u914D\u5C0D\u6216\u532F\u5165\u914D\u5C0D\u6A94\u6848\u3002","Pair this device or import its pairing\
 file in Settings \u2192 Device Pairing first."],"\u8BBE\u5907\u62D2\u7EDD\u4E86\u914D\u5BF9\uFF0C\u8BF7\u5728\u8BBE\u7F6E\u4E2D\u5220\u9664\u914D\u5BF9\u540E\u91CD\u65B0\u914D\u5BF9\u6216\u5BFC\u5165\u6587\u4EF6\u3002":[
"\u88DD\u7F6E\u62D2\u7D55\u4E86\u914D\u5C0D\uFF0C\u8ACB\u5728\u8A2D\u5B9A\u4E2D\u522A\u9664\u914D\u5C0D\u5F8C\u91CD\u65B0\u914D\u5C0D\u6216\u532F\u5165\u6A94\u6848\u3002","The devi\
ce rejected the pairing record. Delete it in Settings, then pair again or import a file."],"\u6B63\u5728\u5B89\u88C5\u53E6\u4E00\u4E2A\u672C\u5730\u5B89\u88C5\u5305\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002":[
"\u6B63\u5728\u5B89\u88DD\u53E6\u4E00\u500B\u672C\u6A5F\u5B89\u88DD\u5957\u4EF6\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","Another local package is installing. Try again when it f\
inishes."],"\u8BF7\u7B49\u5F53\u524D\u5B89\u88C5\u6216\u914D\u5BF9\u64CD\u4F5C\u7ED3\u675F\u540E\u518D\u8BD5\u3002":["\u8ACB\u7B49\u76EE\u524D\u7684\u5B89\u88DD\u6216\u914D\u5C0D\u64CD\u4F5C\u7D50\u675F\u5F8C\u518D\u8A66\u3002",
"Wait for the current installation or pairing operation to finish, then try again."],"\u914D\u5BF9\u6587\u4EF6\u65E0\u6CD5\u8BFB\u53D6\u6216\u683C\u5F0F\u65E0\u6548\uFF0C\u539F\u914D\u5BF9\u8D44\u6599\u672A\u6539\u52A8\u3002":[
"\u7121\u6CD5\u8B80\u53D6\u914D\u5C0D\u6A94\u6848\u6216\u683C\u5F0F\u7121\u6548\uFF0C\u539F\u6709\u7684\u914D\u5C0D\u8CC7\u6599\u672A\u8B8A\u66F4\u3002","The pairing file could not\
 be read or is invalid. The existing pairing record was not changed."],"\u65E0\u6CD5\u8FDE\u63A5\u672C\u673A\u914D\u5BF9\u670D\u52A1\uFF0C\u539F\u914D\u5BF9\u8D44\u6599\u672A\u6539\u52A8\u3002":[
"\u7121\u6CD5\u9023\u7DDA\u672C\u6A5F\u914D\u5C0D\u670D\u52D9\uFF0C\u539F\u6709\u7684\u914D\u5C0D\u8CC7\u6599\u672A\u8B8A\u66F4\u3002","Could not reach this device\u2019s pairing servic\
e. The existing pairing record was not changed."],"\u65E0\u6CD5\u4FDD\u5B58\u914D\u5BF9\u8D44\u6599\uFF0C\u8BF7\u91CD\u8BD5\u3002":["\u7121\u6CD5\u5132\u5B58\u914D\u5C0D\u8CC7\u6599\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002",
"Could not save the pairing record. Try again."],\u53D6\u6D88:["\u53D6\u6D88","Cancel"],"\u672A\u627E\u5230\u6709\u6548\u7684 IPA \u6587\u4EF6":["\u672A\u627E\u5230\u6709\u6548\u7684 IPA \u6587\u4EF6",
"No valid IPA file was found."],"IPA \u4E0A\u4F20\u4E3A\u7A7A\uFF0C\u672A\u63D0\u4EA4\u5B89\u88C5":["IPA \u4E0A\u50B3\u70BA\u7A7A\uFF0C\u672A\u63D0\u4EA4\u5B89\u88DD","No IPA data \
was uploaded. Installation was not submitted."],\u7CFB\u7EDF\u62D2\u7EDD\u5B89\u88C5:["\u7CFB\u7D71\u62D2\u7D55\u5B89\u88DD","The system rejected the installation."],\u5B89\u88C5\u5DF2\u53D6\u6D88:[
"\u5B89\u88DD\u5DF2\u53D6\u6D88","Installation canceled"],"RSD\uFF1A\u5B89\u88C5\u7ED3\u679C\u672A\u77E5\uFF0C\u4FDD\u7559\u6682\u5B58\u4E14\u4E0D\u56DE\u9000":["RSD\uFF1A\u5B89\u88DD\u7D50\u679C\u672A\u77E5\uFF0C\u4FDD\u7559\u66AB\u5B58\u4E14\u4E0D\u56DE\
\u9000","RSD: installation result unknown; keeping the staged file without falling back."],"\u5B89\u88C5\u7ED3\u679C\u672A\u77E5\uFF0C\u8BF7\u5148\u68C0\u67E5\u4E3B\u5C4F\u5E55\uFF0C\u4E0D\u8981\u91CD\u590D\u63D0\u4EA4\u3002":[
"\u5B89\u88DD\u7D50\u679C\u672A\u77E5\u3002\u8ACB\u5148\u6AA2\u67E5\u4E3B\u756B\u9762\uFF0C\u4E0D\u8981\u518D\u6B21\u63D0\u4EA4\u5B89\u88DD\u3002","The installation result is unkno\
wn. Check your Home Screen and do not submit the installation again."],"RSD\uFF1A\u6E05\u7406\u6682\u5B58 IPA \u5931\u8D25":["RSD\uFF1A\u6E05\u7406\u66AB\u5B58 IPA \u5931\u6557","R\
SD could not remove the staged IPA."],"RSD\uFF1A\u5173\u95ED AFC \u5931\u8D25":["RSD\uFF1A\u95DC\u9589 AFC \u5931\u6557","RSD could not close AFC."],"RSD\uFF1A\u5173\u95ED\u4F1A\u8BDD\u5931\u8D25":[
"RSD\uFF1A\u95DC\u9589\u6703\u8A71\u5931\u6557","RSD could not close the session."],"\u5DF2\u6709\u5176\u4ED6\u8D26\u53F7\u3001\u5E73\u53F0\u6216\u7248\u672C\u7684\u8BF7\u6C42\u6B63\u5728\u51C6\u5907\u4E0B\u8F7D":[
"\u5DF2\u6709\u5176\u4ED6\u5E33\u865F\u3001\u5E73\u53F0\u6216\u7248\u672C\u7684\u8ACB\u6C42\u6B63\u5728\u6E96\u5099\u4E0B\u8F09","A download is already being prepared for a differe\
nt account, platform, or version."],"\u5DF2\u6709\u5176\u4ED6\u8D26\u53F7\u3001\u5E73\u53F0\u6216\u7248\u672C\u7684\u4EFB\u52A1\uFF0C\u8BF7\u5728\u4E0B\u8F7D\u9875\u7EE7\u7EED\u6216\u5220\u9664\u8BE5\u4EFB\u52A1":[
"\u5DF2\u6709\u5176\u4ED6\u5E33\u865F\u3001\u5E73\u53F0\u6216\u7248\u672C\u7684\u4EFB\u52D9\uFF0C\u8ACB\u5728\u4E0B\u8F09\u9801\u7E7C\u7E8C\u6216\u522A\u9664\u8A72\u4EFB\u52D9","A \
task exists for a different account, platform, or version. Continue or delete it in Downloads."],\u4E0B\u8F7D\u51C6\u5907\u5DF2\u7ED3\u675F:["\u4E0B\u8F09\u6E96\u5099\u5DF2\u7D50\u675F",
"Download preparation has ended."],"Apple \u8D26\u53F7\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u4E0B\u8F7D":["Apple \u5E33\u865F\u5DF2\u5207\u63DB\uFF0C\u8ACB\u91CD\u65B0\u4E0B\u8F09",
"The Apple Account changed. Start the download again."],"TestFlight \u4E0B\u8F7D\u8BF7\u6C42\u5DF2\u53D6\u6D88":["TestFlight \u4E0B\u8F09\u8ACB\u6C42\u5DF2\u53D6\u6D88","The TestFl\
ight download request was canceled."],"TestFlight \u4F1A\u8BDD\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55":["TestFlight \u6703\u8A71\u5DF2\u5931\u6548\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165",
"The TestFlight session expired. Sign in again."],"TestFlight \u62D2\u7EDD\u8BBF\u95EE\uFF0C\u8BF7\u786E\u8BA4\u6B64\u8D26\u53F7\u7684 App \u6216\u6784\u5EFA\u6743\u9650":["TestFli\
ght \u62D2\u7D55\u8A2A\u554F\uFF0C\u8ACB\u78BA\u8A8D\u6B64\u5E33\u865F\u7684 App \u6216\u69CB\u5EFA\u6B0A\u9650","TestFlight denied access. Check this account\u2019s permissions for the\
 app or build."],"TestFlight \u8FD4\u56DE\u7684\u66F4\u65B0\u6784\u5EFA\u65E0\u6548":["TestFlight \u8FD4\u56DE\u7684\u66F4\u65B0\u69CB\u5EFA\u7121\u6548","TestFlight returned an in\
valid update build."],"\u6B64 TestFlight \u6784\u5EFA\u4E0D\u53EF\u4E0B\u8F7D":["\u6B64 TestFlight \u69CB\u5EFA\u4E0D\u53EF\u4E0B\u8F09","This TestFlight build is not available to \
download."],"TestFlight \u8FD4\u56DE\u4E86\u65E0\u7F13\u5B58\u7684\u672A\u4FEE\u6539\u76EE\u5F55":["TestFlight \u8FD4\u56DE\u4E86\u7121\u5FEB\u53D6\u7684\u672A\u4FEE\u6539\u76EE\u9304",
"TestFlight reported an unchanged catalog, but there is no cached copy."],"TestFlight \u76EE\u5F55\u7F3A\u5C11\u5DF2\u9A8C\u8BC1\u7684 App \u8BE6\u60C5":["TestFlight \u76EE\u9304\u7F3A\u5C11\u5DF2\u9A57\u8B49\u7684 App \u8A73\
\u60C5","The TestFlight catalog is missing verified app details."],"TestFlight \u76EE\u5F55\u8BF7\u6C42\u5DF2\u53D6\u6D88":["TestFlight \u76EE\u9304\u8ACB\u6C42\u5DF2\u53D6\u6D88",
"The TestFlight catalog request was canceled."],"TestFlight \u8D26\u53F7\u76EE\u5F55\u5DF2\u6E05\u7406\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D":["TestFlight \u5E33\u865F\u76EE\u9304\u5DF2\u6E05\u7406\uFF0C\u8ACB\u91CD\u65B0\u52A0\u8F09",
"The TestFlight account catalog was cleared. Reload it and try again."],"\u7F3A\u5C11\u5DF2\u4FDD\u5B58\u7684 Apple \u8BBE\u5907 GUID\uFF0C\u672A\u7EE7\u7EED TestFlight \u4E0B\u8F7D":[
"\u7F3A\u5C11\u5DF2\u4FDD\u5B58\u7684 Apple \u8A2D\u5099 GUID\uFF0C\u672A\u7E7C\u7E8C TestFlight \u4E0B\u8F09","The saved Apple device GUID is missing. The TestFlight download did \
not continue."],"\u65E0\u6CD5\u751F\u6210 TestFlight \u4E0B\u8F7D\u5BA2\u6237\u7AEF\u6807\u8BC6":["\u7121\u6CD5\u751F\u6210 TestFlight \u4E0B\u8F09\u5BA2\u6236\u7AEF\u6A19\u8B58","\
Could not generate a TestFlight download client ID."],"\u65E0\u6CD5\u4FDD\u5B58 TestFlight \u4E0B\u8F7D\u5BA2\u6237\u7AEF\u6807\u8BC6":["\u7121\u6CD5\u4FDD\u5B58 TestFlight \u4E0B\u8F09\u5BA2\u6236\u7AEF\u6A19\u8B58",
"Could not save the TestFlight download client ID."],"TestFlight \u8FD4\u56DE\u7684\u5217\u8868\u683C\u5F0F\u65E0\u6548":["TestFlight \u8FD4\u56DE\u7684\u5217\u8868\u683C\u5F0F\u7121\u6548",
"TestFlight returned a list in an invalid format."],"TestFlight App \u7D22\u5F15\u5305\u542B\u65E0\u6548\u6216\u91CD\u590D\u7F16\u53F7":["TestFlight App \u7D22\u5F15\u5305\u542B\u7121\u6548\u6216\u91CD\u5FA9\u7DE8\u865F",
"The TestFlight app index contains an invalid or duplicate ID."],"TestFlight App \u7D22\u5F15\u5305\u542B\u65E0\u6548 ETag":["TestFlight App \u7D22\u5F15\u5305\u542B\u7121\u6548 ETag",
"The TestFlight app index contains an invalid ETag."],"TestFlight \u8FD4\u56DE\u7684 App \u8BE6\u60C5\u4E0E\u5217\u8868\u4E0D\u5339\u914D":["TestFlight \u8FD4\u56DE\u7684 App \u8A73\u60C5\u8207\u5217\u8868\u4E0D\u5339\u914D",
"The app details returned by TestFlight do not match the catalog."],"TestFlight \u8FD4\u56DE\u7684 App \u5E73\u53F0\u8BE6\u60C5\u65E0\u6548":["TestFlight \u8FD4\u56DE\u7684 App \u5E73\u53F0\u8A73\u60C5\u7121\u6548",
"TestFlight returned invalid app platform details."],"TestFlight \u8FD4\u56DE\u7684 App \u8BE6\u60C5\u4E0D\u5B8C\u6574":["TestFlight \u8FD4\u56DE\u7684 App \u8A73\u60C5\u4E0D\u5B8C\u6574",
"TestFlight returned incomplete app details."],"TestFlight \u672A\u8FD4\u56DE\u5339\u914D\u7684 App":["TestFlight \u672A\u8FD4\u56DE\u5339\u914D\u7684 App","TestFlight did not retu\
rn a matching app."],"TestFlight \u672A\u8FD4\u56DE\u5339\u914D\u7684\u6784\u5EFA":["TestFlight \u672A\u8FD4\u56DE\u5339\u914D\u7684\u69CB\u5EFA","TestFlight did not return a match\
ing build."],"TestFlight \u4E0B\u8F7D\u54CD\u5E94\u7F3A\u5C11\u6709\u6548\u6388\u6743\u63CF\u8FF0":["TestFlight \u4E0B\u8F09\u56DE\u61C9\u7F3A\u5C11\u6709\u6548\u6388\u6B0A\u63CF\u8FF0",
"The TestFlight download response is missing a valid authorization descriptor."],"TestFlight \u4E0B\u8F7D\u5730\u5740\u65E0\u6548":["TestFlight \u4E0B\u8F09\u5730\u5740\u7121\u6548",
"The TestFlight download URL is invalid."],"Apple \u672A\u8FD4\u56DE\u6709\u6548\u7684 TestFlight \u8D26\u53F7\u7F16\u53F7":["Apple \u672A\u8FD4\u56DE\u6709\u6548\u7684 TestFlight \u5E33\u865F\u7DE8\u865F",
"Apple did not return a valid TestFlight account ID."],"TestFlight \u6807\u8BC6\u65E0\u6548":["TestFlight \u6A19\u8B58\u7121\u6548","Invalid TestFlight identifier."],"TestFlight \u8BF7\u6C42\
\u5730\u5740\u65E0\u6548":["TestFlight \u8ACB\u6C42\u5730\u5740\u7121\u6548","Invalid TestFlight request URL."],"\u8BF7\u5148\u5728\u5B98\u65B9 TestFlight \u63A5\u53D7\u65B0\u6761\u6B3E":[
"\u8ACB\u5148\u5728\u5B98\u65B9 TestFlight \u63A5\u53D7\u65B0\u689D\u6B3E","Accept the new terms in Apple\u2019s TestFlight app first."],"TestFlight \u5206\u9875\u5730\u5740\u4E0E\u5F53\u524D\u67E5\u8BE2\u4E0D\u5339\u914D":[
"TestFlight \u5206\u9801\u5730\u5740\u8207\u7576\u524D\u67E5\u8A62\u4E0D\u5339\u914D","The TestFlight pagination URL does not match this request."],"\u65E0\u6CD5\u751F\u6210 TestFlight \u4F1A\u8BDD\u7B7E\u540D":[
"\u7121\u6CD5\u751F\u6210 TestFlight \u6703\u8A71\u7C3D\u540D","Could not sign the TestFlight session request."],"TestFlight \u5206\u9875\u54CD\u5E94\u65E0\u6548":["TestFlight \u5206\u9801\u56DE\u61C9\
\u7121\u6548","The TestFlight pagination response is invalid."],"TestFlight \u6CE8\u518C\u8BBE\u5907\u6570\u5DF2\u8FBE\u4E0A\u9650\uFF08609\uFF09\u3002\u8BF7\u4F7F\u7528\u5F53\u524D\u4E0B\u8F7D\u8D26\u53F7\u6253\u5F00\u5B98\u65B9 TestFlight\uFF0C\u5728\u8BBE\u7F6E\u4E2D\u79FB\u9664\u4E0D\u518D\u4F7F\u7528\u7684\u8BBE\u5907\uFF0C\u7136\u540E\u8FD4\u56DE\u91CD\u8BD5\u4E0B\u8F7D\u3002":[
"TestFlight \u6CE8\u518A\u8A2D\u5099\u6578\u5DF2\u9054\u4E0A\u9650\uFF08609\uFF09\u3002\u8ACB\u4F7F\u7528\u7576\u524D\u4E0B\u8F09\u5E33\u865F\u6253\u958B\u5B98\u65B9 TestFlight\uFF0C\u5728\u8A2D\u7F6E\u4E2D\u79FB\u9664\u4E0D\u518D\u4F7F\u7528\u7684\u8A2D\u5099\uFF0C\u7136\u5F8C\u8FD4\u56DE\u91CD\u8A66\u4E0B\u8F09\u3002",
"The TestFlight device limit was reached (609). Open Apple\u2019s TestFlight app with this download account, remove unused devices in Settings, and try again."],"TestFlight \u4E34\u65F6\u6587\u4EF6\u957F\u5EA6\u5F02\
\u5E38\uFF0C\u672A\u7EED\u5199\u672C\u5730\u6587\u4EF6":["TestFlight \u81E8\u6642\u6587\u4EF6\u9577\u5EA6\u7570\u5E38\uFF0C\u672A\u7E8C\u5BEB\u672C\u5730\u6587\u4EF6","The TestFlig\
ht temporary file has an unexpected size. The file was not modified."],"\u65E0\u6CD5\u622A\u65AD TestFlight \u4E34\u65F6\u6587\u4EF6\uFF0C\u672A\u7EED\u5199":["\u7121\u6CD5\u622A\u65B7 TestFlight \u81E8\u6642\u6587\u4EF6\
\uFF0C\u672A\u7E8C\u5BEB","Could not truncate the TestFlight temporary file. The download did not resume."],"\u65E0\u6CD5\u4FDD\u5B58 TestFlight \u767B\u5F55\u72B6\u6001":["\u7121\u6CD5\u4FDD\u5B58 Te\
stFlight \u767B\u5165\u72C0\u614B","Could not save the TestFlight sign-in session."],"TestFlight \u672A\u767B\u5F55\u6216\u4F1A\u8BDD\u5DF2\u53D8\u66F4\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u6216\u91CD\u8BD5":[
"TestFlight \u672A\u767B\u5165\u6216\u6703\u8A71\u5DF2\u8B8A\u66F4\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165\u6216\u91CD\u8A66","The TestFlight session is missing or has changed. Sign in\
 again or retry."],"TestFlight \u8D26\u53F7\u6B63\u5728\u5220\u9664\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5":["TestFlight \u5E33\u865F\u6B63\u5728\u522A\u9664\uFF0C\u8ACB\u7A0D\u5F8C\u91CD\u8A66",
"This TestFlight account is being deleted. Try again shortly."],\u8BF7\u8F93\u5165\u516D\u4F4D\u6570\u5B57\u9A8C\u8BC1\u7801:["\u8ACB\u8F38\u5165\u516D\u4F4D\u6578\u5B57\u9A57\u8B49\u78BC",
"Enter a 6-digit verification code."],"TestFlight \u767B\u5F55\u5DF2\u53D6\u6D88":["TestFlight \u767B\u5165\u5DF2\u53D6\u6D88","TestFlight sign-in was canceled."],"\u8BBE\u5907\u8EAB\u4EFD\u5DF2\u91CD\u7F6E\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 Te\
stFlight":["\u8A2D\u5099\u8EAB\u4EFD\u5DF2\u91CD\u7F6E\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165 TestFlight","The device identity was reset. Sign in to TestFlight again."],"Apple \u672A\u63A5\u53D7 Tes\
tFlight \u767B\u5F55\uFF0C\u8BF7\u68C0\u67E5\u8D26\u53F7\u3001\u5BC6\u7801\u6216\u9A8C\u8BC1\u7801":["Apple \u672A\u63A5\u53D7 TestFlight \u767B\u5165\uFF0C\u8ACB\u6AA2\u67E5\u5E33\u865F\u3001\u5BC6\u78BC\u6216\u9A57\u8B49\u78BC",
"Apple rejected the TestFlight sign-in. Check the account, password, or verification code."],"Apple \u8FD4\u56DE\u7684\u8D26\u53F7\u4E0E\u8BF7\u6C42\u767B\u5F55\u7684 TestFlight \u8D26\u53F7\u4E0D\u5339\u914D":[
"Apple \u8FD4\u56DE\u7684\u5E33\u865F\u8207\u8ACB\u6C42\u767B\u5165\u7684 TestFlight \u5E33\u865F\u4E0D\u5339\u914D","Apple returned a different account from the one requested for \
TestFlight sign-in."],"TestFlight \u767B\u5F55\u7F3A\u5C11\u8BBE\u5907\u9A8C\u8BC1\u51ED\u636E\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55":["TestFlight \u767B\u5165\u7F3A\u5C11\u8A2D\u5099\u9A57\u8B49\u6191\u64DA\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165",
"TestFlight sign-in is missing device verification credentials. Sign in again."],"Apple \u672A\u8FD4\u56DE\u5339\u914D\u8D26\u53F7\u7684 TestFlight \u767B\u5F55 Cookie":["Apple \u672A\u8FD4\u56DE\
\u5339\u914D\u5E33\u865F\u7684 TestFlight \u767B\u5165 Cookie","Apple did not return a TestFlight sign-in cookie for this account."],"Apple \u672A\u8FD4\u56DE\u5B8C\u6574\u7684 TestFlight \u5546\u5E97\u5730\u533A\u6807\u8BC6":[
"Apple \u672A\u8FD4\u56DE\u5B8C\u6574\u7684 TestFlight \u5546\u5E97\u5730\u5340\u6A19\u8B58","Apple returned an incomplete TestFlight storefront identifier."],"Apple \u8FD4\u56DE\u7684\u8D26\u53F7\u4E0E\u5DF2\u4FDD\u5B58\u7684 Tes\
tFlight \u8D26\u53F7\u4E0D\u5339\u914D":["Apple \u8FD4\u56DE\u7684\u5E33\u865F\u8207\u5DF2\u4FDD\u5B58\u7684 TestFlight \u5E33\u865F\u4E0D\u5339\u914D","The Apple Account in the re\
sponse does not match the saved TestFlight account."],\u4EC5\u652F\u6301TF\u6700\u65B0\u7248scripting:["\u50C5\u652F\u6301TF\u6700\u65B0\u7248scripting","Requires the latest Script\
ing TestFlight build."],"TestFlight \u4EFB\u52A1\u7F3A\u5C11\u8D26\u53F7\u6216\u6784\u5EFA\u4FE1\u606F":["TestFlight \u4EFB\u52D9\u7F3A\u5C11\u5E33\u865F\u6216\u69CB\u5EFA\u8CC7\u8A0A",
"The TestFlight task is missing account or build information."],"TestFlight \u4EFB\u52A1\u7F3A\u5C11\u5DF2\u4FDD\u5B58\u7684\u4E0B\u8F7D\u4FE1\u606F\uFF0C\u8BF7\u5220\u9664\u4EFB\u52A1\u540E\u91CD\u65B0\u521B\u5EFA\uFF1B\u672C\u5730\u6587\u4EF6\u672A\u6539\u52A8":[
"TestFlight \u4EFB\u52D9\u7F3A\u5C11\u5DF2\u4FDD\u5B58\u7684\u4E0B\u8F09\u8CC7\u8A0A\uFF0C\u8ACB\u522A\u9664\u4EFB\u52D9\u5F8C\u91CD\u65B0\u5275\u5EFA\uFF1B\u672C\u5730\u6587\u4EF6\u672A\u6539\u52D5",
"Saved download information is missing. Delete this task and create it again. Local files are unchanged."],"\u7F3A\u5C11\u5DF2\u4FDD\u5B58\u7684 TestFlight \u4E0B\u8F7D\u6750\u6599\uFF0C\u672C\u5730\u6587\u4EF6\u672A\u6539\u52A8":[
"\u7F3A\u5C11\u5DF2\u4FDD\u5B58\u7684 TestFlight \u4E0B\u8F09\u6750\u6599\uFF0C\u672C\u5730\u6587\u4EF6\u672A\u6539\u52D5","Saved TestFlight download data is missing. Local files a\
re unchanged."],"TestFlight \u4E0B\u8F7D\u8F93\u51FA\u957F\u5EA6\u4E0D\u5339\u914D":["TestFlight \u4E0B\u8F09\u8F38\u51FA\u9577\u5EA6\u4E0D\u5339\u914D","The TestFlight download ou\
tput size did not match."],"TestFlight \u4E0B\u8F7D\u89E3\u5BC6\u53C2\u6570\u65E0\u6548":["TestFlight \u4E0B\u8F09\u89E3\u5BC6\u53C3\u6578\u7121\u6548","The TestFlight download has\
 invalid decryption parameters."],"TestFlight \u4E0B\u8F7D\u5DF2\u5B8C\u6574":["TestFlight \u4E0B\u8F09\u5DF2\u5B8C\u6574","The TestFlight download is already complete."],"\u7F3A\u5C11 TestF\
light \u4E0B\u8F7D\u6388\u6743":["\u7F3A\u5C11 TestFlight \u4E0B\u8F09\u6388\u6B0A","TestFlight download authorization is missing."],"\u672A\u627E\u5230\u552F\u4E00\u7684\u4E3B App":[
"\u672A\u627E\u5230\u552F\u4E00\u7684\u4E3B App","Could not identify a single main app in the package."],"TestFlight \u5305\u7F3A\u5C11\u4E3B App \u7684 Manifest.plist":["TestFligh\
t \u5957\u4EF6\u7F3A\u5C11\u4E3B App \u7684 Manifest.plist","The main app is missing Manifest.plist in the TestFlight package."],"SINF \u8DEF\u5F84\u6E05\u5355\u65E0\u6548\u6216\u4E3A\u7A7A":[
"SINF \u8DEF\u5F91\u6E05\u55AE\u7121\u6548\u6216\u70BA\u7A7A","The SINF path list is invalid or empty."],"TestFlight \u4E0B\u8F7D\u54CD\u5E94\u7F3A\u5C11\u6709\u6548 SINF":["TestFl\
ight \u4E0B\u8F09\u56DE\u61C9\u7F3A\u5C11\u6709\u6548 SINF","The TestFlight download response is missing valid SINF data."],\u76F4\u88C5\u5305\u683C\u5F0F\u65E0\u6548\u6216\u4E0D\u53D7\u652F\u6301:[
"\u76F4\u63A5\u5B89\u88DD\u5957\u4EF6\u683C\u5F0F\u7121\u6548\u6216\u4E0D\u53D7\u652F\u63F4","The package format is invalid or unsupported for direct installation."],\u76F4\u88C5\u5305\u4E0E\u76EE\u6807\u6784\u5EFA\u4E0D\u5339\u914D:[
"\u76F4\u63A5\u5B89\u88DD\u5957\u4EF6\u8207\u76EE\u6A19\u7D44\u5EFA\u4E0D\u7B26","The direct-install package does not match the requested build."],\u76F4\u88C5\u5305\u5DF2\u53D8\u66F4\u6216\u4E0D\u652F\u6301\u5B89\u5168\u7684\u5206\u6BB5\u8BFB\u53D6:[
"\u76F4\u63A5\u5B89\u88DD\u5957\u4EF6\u5DF2\u8B8A\u66F4\u6216\u4E0D\u652F\u63F4\u5B89\u5168\u7684\u5206\u6BB5\u8B80\u53D6","The direct-install package changed or does not support s\
afe range reads."],\u76F4\u88C5\u4E0B\u8F7D\u5DF2\u4E2D\u65AD:["\u76F4\u63A5\u5B89\u88DD\u4E0B\u8F09\u5DF2\u4E2D\u65B7","The direct-install download was interrupted."],"\u65E0\u6CD5\u8FDE\u63A5\u6D41\u5F0F\u5B89\u88C5\u6240\u9700\u7684\
\u8BBE\u5907\u670D\u52A1\uFF0C\u8BF7\u91CD\u8BD5\u3002":["\u7121\u6CD5\u9023\u63A5\u4E32\u6D41\u5B89\u88DD\u6240\u9700\u7684\u88DD\u7F6E\u670D\u52D9\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002",
"Could not connect to the services required for streaming installation. Try again."],"\u76F4\u63A5\u5B89\u88C5\u4EC5\u652F\u6301\u8BBE\u5907\u4E0A\u7684 iOS App":["\u76F4\u63A5\u5B89\u88DD\u50C5\u652F\u63F4\u88DD\u7F6E\u4E0A\u7684 iOS \
App","Direct installation is only available for iOS apps on iPhone or iPad."],"\u65E0\u6CD5\u63A8\u5BFC\u5546\u5E97\u5B89\u88C5\u5305\u7684 SINF \u8DEF\u5F84":["\u7121\u6CD5\u63A8\u5C0E\u5546\u5E97\u5B89\u88DD\u5957\u4EF6\u7684 SINF \u8DEF\u5F91",
"Could not determine the App Store package\u2019s SINF path."],\u76F4\u88C5\u4EFB\u52A1\u7F3A\u5C11\u6709\u6548\u7684\u8D26\u53F7\u6216\u6784\u5EFA\u4FE1\u606F:["\u76F4\u63A5\u5B89\u88DD\u4EFB\u52D9\u7F3A\u5C11\u6709\u6548\u7684\u5E33\u865F\u6216\u7D44\u5EFA\u8CC7\u8A0A",
"The direct-install task is missing valid account or build information."],\u8BF7\u5207\u56DE\u539F\u5546\u5E97\u8D26\u53F7\u540E\u91CD\u8BD5\u5B89\u88C5:["\u8ACB\u5207\u56DE\u539F\u5546\u5E97\u5E33\u865F\u5F8C\u91CD\u8A66\u5B89\u88DD",
"Switch back to the original App Store account and retry installation."],"\u6B64 App \u5DF2\u6709\u4E0B\u8F7D\u6216\u5B89\u88C5\u4EFB\u52A1\uFF0C\u8BF7\u5728\u300C\u4E0B\u8F7D\u300D\u9875\u67E5\u770B":[
"\u6B64 App \u5DF2\u6709\u4E0B\u8F09\u6216\u5B89\u88DD\u4EFB\u52D9\uFF0C\u8ACB\u5728\u300C\u4E0B\u8F09\u300D\u9801\u67E5\u770B","This app already has a download or installation tas\
k. Check Downloads."],\u5DF2\u4E2D\u65AD:["\u5DF2\u4E2D\u65B7","Interrupted"],\u6682\u505C:["\u66AB\u505C","Pause"],\u6B63\u5728\u51C6\u5907\u4E0B\u8F7D:["\u6B63\u5728\u6E96\u5099\u4E0B\u8F09",
"Preparing Download"],\u53D6\u6D88\u6392\u961F:["\u53D6\u6D88\u6392\u968A","Cancel Queued Task"],\u7EE7\u7EED:["\u7E7C\u7E8C","Resume"],\u76F4\u63A5\u5B89\u88C5:["\u76F4\u63A5\u5B89\u88DD",
"Install Directly"],"\u4E0B\u8F7D IPA":["\u4E0B\u8F09 IPA","Download IPA"],"\u53EF\u66F4\u65B0 {0} \u9879":["\u53EF\u66F4\u65B0 {0} \u9805","{0} Updates Available"],\u5168\u90E8\u66F4\u65B0:[
"\u5168\u90E8\u66F4\u65B0","Update All"],"{0} \u9879\u672A\u52A0\u5165\u66F4\u65B0\u961F\u5217\uFF0C\u8BF7\u68C0\u67E5\u5BF9\u5E94\u8D26\u53F7\u6216\u5728\u4E0B\u8F7D\u9875\u5904\u7406\u73B0\u6709\u4EFB\u52A1\u3002":[
"{0} \u9805\u672A\u52A0\u5165\u66F4\u65B0\u4F47\u5217\uFF0C\u8ACB\u6AA2\u67E5\u5C0D\u61C9\u5E33\u865F\u6216\u5728\u4E0B\u8F09\u9801\u8655\u7406\u73FE\u6709\u4EFB\u52D9\u3002","{0} \
updates were not queued. Check the associated accounts or manage existing tasks in Downloads."],"\u65E0\u6CD5\u751F\u6210 TestFlight IPA \u5143\u6570\u636E":["\u7121\u6CD5\u751F\u6210 TestFlight IPA \u4E2D\
\u7E7C\u8CC7\u6599","Could not generate TestFlight IPA metadata."],"\u672A\u5C55\u793A\u8EAB\u4EFD\u672A\u9A8C\u8BC1\u7684 TestFlight \u6587\u4EF6\uFF1A{0}\uFF0C{1}":["\u672A\u5C55\u793A\u8EAB\u4EFD\u672A\u9A57\u8B49\u7684 Te\
stFlight \u6587\u4EF6\uFF1A{0}\uFF0C{1}","Skipped TestFlight file with unverified identity: {0}, {1}"],\u65E0\u6CD5\u89E3\u6790\u5F53\u524D\u5305\u5143\u6570\u636E:["\u7121\u6CD5\u89E3\u6790\u7576\u524D\u5305\u4E2D\u7E7C\u8CC7\u6599",
"Could not parse package metadata."],"\u7F13\u5B58 IPA \u5143\u6570\u636E\u5931\u8D25\uFF1A{0}\uFF0C{1}":["\u5FEB\u53D6 IPA \u4E2D\u7E7C\u8CC7\u6599\u5931\u6557\uFF1A{0}\uFF0C{1}",
"Could not cache IPA metadata for {0}: {1}"],"\u8BFB\u53D6 IPA \u5143\u6570\u636E\u5931\u8D25\uFF1A{0}\uFF0C{1}":["\u8B80\u53D6 IPA \u4E2D\u7E7C\u8CC7\u6599\u5931\u6557\uFF1A{0}\uFF0C{1}",
"Could not read IPA metadata for {0}: {1}"],"\u5220\u9664 {0} \u6587\u4EF6\u5931\u8D25\uFF1A{1} \u274C":["\u522A\u9664 {0} \u6587\u4EF6\u5931\u6557\uFF1A{1} \u274C","Could not dele\
te file {0}: {1}"],"\u5220\u9664 {0} SQL \u5143\u6570\u636E\u5931\u8D25\uFF1A{1} \u274C":["\u522A\u9664 {0} SQL \u4E2D\u7E7C\u8CC7\u6599\u5931\u6557\uFF1A{1} \u274C","Could not del\
ete SQL metadata for {0}: {1}"],\u4E2D\u56FD\u5927\u9646:["\u4E2D\u570B\u5927\u9678","China Mainland"],\u4E2D\u56FD\u9999\u6E2F:["\u4E2D\u570B\u9999\u6E2F","Hong Kong"],\u4E2D\u56FD\u6FB3\u95E8:[
"\u4E2D\u570B\u6FB3\u9580","Macao"],\u4E2D\u56FD\u53F0\u6E7E:["\u4E2D\u570B\u53F0\u7063","Taiwan"],\u7F8E\u56FD:["\u7F8E\u570B","United States"],\u65E5\u672C:["\u65E5\u672C","Japan"],
\u97E9\u56FD:["\u97D3\u570B","South Korea"],\u82F1\u56FD:["\u82F1\u570B","United Kingdom"],\u5FB7\u56FD:["\u5FB7\u570B","Germany"],\u6CD5\u56FD:["\u6CD5\u570B","France"],\u52A0\u62FF\u5927:[
"\u52A0\u62FF\u5927","Canada"],\u6FB3\u5927\u5229\u4E9A:["\u6FB3\u5927\u5229\u4E9E","Australia"],\u65B0\u897F\u5170:["\u7D10\u897F\u862D","New Zealand"],\u4FC4\u7F57\u65AF:["\u4FC4\u7F85\u65AF",
"Russia"],\u5DF4\u897F:["\u5DF4\u897F","Brazil"],\u5370\u5EA6:["\u5370\u5EA6","India"],\u5370\u5EA6\u5C3C\u897F\u4E9A:["\u5370\u5C3C","Indonesia"],\u6CF0\u56FD:["\u6CF0\u570B","Tha\
iland"],\u9A6C\u6765\u897F\u4E9A:["\u99AC\u4F86\u897F\u4E9E","Malaysia"],\u65B0\u52A0\u5761:["\u65B0\u52A0\u5761","Singapore"],\u8D8A\u5357:["\u8D8A\u5357","Vietnam"],\u83F2\u5F8B\u5BBE:[
"\u83F2\u5F8B\u8CD3","Philippines"],\u610F\u5927\u5229:["\u7FA9\u5927\u5229","Italy"],\u897F\u73ED\u7259:["\u897F\u73ED\u7259","Spain"],\u8461\u8404\u7259:["\u8461\u8404\u7259","Po\
rtugal"],\u8377\u5170:["\u8377\u862D","Netherlands"],\u6BD4\u5229\u65F6:["\u6BD4\u5229\u6642","Belgium"],\u745E\u58EB:["\u745E\u58EB","Switzerland"],\u5965\u5730\u5229:["\u5967\u5730\u5229",
"Austria"],\u7231\u5C14\u5170:["\u611B\u723E\u862D","Ireland"],\u4E39\u9EA6:["\u4E39\u9EA5","Denmark"],\u745E\u5178:["\u745E\u5178","Sweden"],\u632A\u5A01:["\u632A\u5A01","Norway"],
\u82AC\u5170:["\u82AC\u862D","Finland"],\u6CE2\u5170:["\u6CE2\u862D","Poland"],\u6377\u514B:["\u6377\u514B","Czechia"],\u65AF\u6D1B\u4F10\u514B:["\u65AF\u6D1B\u4F10\u514B","Slovaki\
a"],\u5308\u7259\u5229:["\u5308\u7259\u5229","Hungary"],\u7F57\u9A6C\u5C3C\u4E9A:["\u7F85\u99AC\u5C3C\u4E9E","Romania"],\u4FDD\u52A0\u5229\u4E9A:["\u4FDD\u52A0\u5229\u4E9E","Bulgar\
ia"],\u5E0C\u814A:["\u5E0C\u81D8","Greece"],\u571F\u8033\u5176:["\u571F\u8033\u5176","T\xFCrkiye"],\u4E4C\u514B\u5170:["\u70CF\u514B\u862D","Ukraine"],\u4EE5\u8272\u5217:["\u4EE5\u8272\u5217",
"Israel"],\u963F\u62C9\u4F2F\u8054\u5408\u914B\u957F\u56FD:["\u963F\u62C9\u4F2F\u806F\u5408\u5927\u516C\u570B","United Arab Emirates"],\u6C99\u7279\u963F\u62C9\u4F2F:["\u6C99\u70CF\u5730\u963F\u62C9\u4F2F",
"Saudi Arabia"],\u5361\u5854\u5C14:["\u5361\u9054","Qatar"],\u79D1\u5A01\u7279:["\u79D1\u5A01\u7279","Kuwait"],\u963F\u66FC:["\u963F\u66FC","Oman"],\u5DF4\u6797:["\u5DF4\u6797","Ba\
hrain"],\u57C3\u53CA:["\u57C3\u53CA","Egypt"],\u6469\u6D1B\u54E5:["\u6469\u6D1B\u54E5","Morocco"],\u7A81\u5C3C\u65AF:["\u7A81\u5C3C\u65AF","Tunisia"],\u5357\u975E:["\u5357\u975E","\
South Africa"],\u5C3C\u65E5\u5229\u4E9A:["\u5C3C\u65E5\u5229\u4E9E","Nigeria"],\u58A8\u897F\u54E5:["\u58A8\u897F\u54E5","Mexico"],\u963F\u6839\u5EF7:["\u963F\u6839\u5EF7","Argentin\
a"],\u667A\u5229:["\u667A\u5229","Chile"],\u54E5\u4F26\u6BD4\u4E9A:["\u54E5\u502B\u6BD4\u4E9E","Colombia"],\u79D8\u9C81:["\u79D8\u9B6F","Peru"],\u4E4C\u62C9\u572D:["\u70CF\u62C9\u572D",
"Uruguay"],\u5DF4\u62FF\u9A6C:["\u5DF4\u62FF\u99AC","Panama"],\u54E5\u65AF\u8FBE\u9ECE\u52A0:["\u54E5\u65AF\u5927\u9ECE\u52A0","Costa Rica"],\u591A\u7C73\u5C3C\u52A0:["\u591A\u660E\u5C3C\u52A0",
"Dominican Republic"],\u5DF4\u62C9\u572D:["\u5DF4\u62C9\u572D","Paraguay"],\u73BB\u5229\u7EF4\u4E9A:["\u73BB\u5229\u7DAD\u4E9E","Bolivia"],\u59D4\u5185\u745E\u62C9:["\u59D4\u5167\u745E\u62C9",
"Venezuela"],\u51B0\u5C9B:["\u51B0\u5CF6","Iceland"],\u5362\u68EE\u5821:["\u76E7\u68EE\u5821","Luxembourg"],\u5217\u652F\u6566\u58EB\u767B:["\u5217\u652F\u6566\u65AF\u767B","Liecht\
enstein"],\u9A6C\u8033\u4ED6:["\u99AC\u8033\u4ED6","Malta"],\u585E\u6D66\u8DEF\u65AF:["\u585E\u6D66\u8DEF\u65AF","Cyprus"],\u7ACB\u9676\u5B9B:["\u7ACB\u9676\u5B9B","Lithuania"],\u62C9\u8131\u7EF4\u4E9A:[
"\u62C9\u812B\u7DAD\u4E9E","Latvia"],\u7231\u6C99\u5C3C\u4E9A:["\u611B\u6C99\u5C3C\u4E9E","Estonia"],\u585E\u5C14\u7EF4\u4E9A:["\u585E\u723E\u7DAD\u4E9E","Serbia"],\u6CE2\u65AF\u5C3C\u4E9A\u548C\u9ED1\u585E\u54E5\u7EF4\u90A3:[
"\u6CE2\u58EB\u5C3C\u4E9E\u8207\u8D6B\u585E\u54E5\u7DAD\u7D0D","Bosnia & Herzegovina"],\u5317\u9A6C\u5176\u987F:["\u5317\u99AC\u5176\u9813","North Macedonia"],\u963F\u5C14\u5DF4\u5C3C\u4E9A:[
"\u963F\u723E\u5DF4\u5C3C\u4E9E","Albania"],\u6469\u5C14\u591A\u74E6:["\u6469\u723E\u591A\u74E6","Moldova"],\u9ED1\u5C71:["\u9ED1\u5C71","Montenegro"],\u5B89\u9053\u5C14:["\u5B89\u9053\u723E",
"Andorra"],\u6469\u7EB3\u54E5:["\u6469\u7D0D\u54E5","Monaco"],\u5723\u9A6C\u529B\u8BFA:["\u8056\u99AC\u529B\u8AFE","San Marino"],"\u4E0D\u652F\u6301\u7684 Plist \u683C\u5F0F":["\u4E0D\u652F\u6301\
\u7684 Plist \u683C\u5F0F","Unsupported plist format."],"\u63D0\u53D6\u5E76\u89E3\u6790 Plist \u6587\u4EF6\u5931\u8D25: {0}":["\u63D0\u53D6\u4E26\u89E3\u6790 Plist \u6587\u4EF6\u5931\u6557: {0}",
"Could not extract or parse the plist: {0}"],IPA\u5BFC\u5165\u5931\u8D25:["IPA\u5C0E\u5165\u5931\u6557","Could not import IPA."],\u4E0B\u8F7D\u5B8C\u6210:["\u4E0B\u8F09\u5B8C\u6210",
"Download Complete"],"\u627E\u4E0D\u5230: ":["\u627E\u4E0D\u5230: ","Not found: "],'\u671F\u671B "<"':['\u671F\u671B "<"','Expected "<".'],"\u672A\u77E5\u6807\u7B7E: ":["\u672A\u77E5\u6A19\u7C64: ",
"Unknown tag: "],"\u4E8C\u8FDB\u5236 plist \u6587\u4EF6\u592A\u5C0F\uFF0C\u683C\u5F0F\u65E0\u6548":["\u4E8C\u9032\u5236 plist \u6587\u4EF6\u592A\u5C0F\uFF0C\u683C\u5F0F\u7121\u6548",
"The binary plist is too small or has an invalid format."],"\u65E0\u6548\u7684\u504F\u79FB\u5927\u5C0F: {0}":["\u7121\u6548\u7684\u504F\u79FB\u5927\u5C0F: {0}","Invalid offset size\
: {0}"],"\u65E0\u6548\u7684\u5BF9\u8C61\u5F15\u7528\u5927\u5C0F: {0}":["\u7121\u6548\u7684\u5C0D\u8C61\u5F15\u7528\u5927\u5C0F: {0}","Invalid object reference size: {0}"],"\u5BF9\u8C61\u6570\u91CF\u8FC7\u591A: \
{0}":["\u5C0D\u8C61\u6578\u91CF\u904E\u591A: {0}","Too many objects: {0}"],"\u5BF9\u8C61\u7D22\u5F15\u8D8A\u754C: {0}":["\u5C0D\u8C61\u7D22\u5F15\u8D8A\u754C: {0}","Object index ou\
t of bounds: {0}"],"\u504F\u79FB\u503C\u8D8A\u754C: {0}":["\u504F\u79FB\u503C\u8D8A\u754C: {0}","Offset out of bounds: {0}"],"\u672A\u77E5\u7684\u7B80\u5355\u7C7B\u578B: 0x{0}":["\u672A\
\u77E5\u7684\u7C21\u55AE\u985E\u578B: 0x{0}","Unknown simple type: 0x{0}"],"\u4E0D\u652F\u6301\u7684\u6D6E\u70B9\u7C7B\u578B: {0}":["\u4E0D\u652F\u6301\u7684\u6D6E\u9EDE\u985E\u578B: {0}",
"Unsupported floating-point type: {0}"],"\u4E0D\u652F\u6301\u7684\u65E5\u671F\u683C\u5F0F: {0}":["\u4E0D\u652F\u6301\u7684\u65E5\u671F\u683C\u5F0F: {0}","Unsupported date format: {\
0}"],"\u5B57\u5178\u952E\u5FC5\u987B\u662F\u5B57\u7B26\u4E32\uFF0C\u5F97\u5230: {0}":["\u5B57\u5178\u9375\u5FC5\u9808\u662F\u5B57\u7B26\u4E32\uFF0C\u5F97\u5230: {0}","Expected a st\
ring dictionary key, got {0}."],"\u4E0D\u652F\u6301\u7684\u5BF9\u8C61\u7C7B\u578B: 0x{0} (marker: 0x{1})":["\u4E0D\u652F\u6301\u7684\u5C0D\u8C61\u985E\u578B: 0x{0} (marker: 0x{1})",
"Unsupported object type: 0x{0} (marker: 0x{1})"],"\u4E0D\u652F\u6301\u7684\u6574\u6570\u957F\u5EA6: {0}":["\u4E0D\u652F\u6301\u7684\u6574\u6578\u9577\u5EA6: {0}","Unsupported inte\
ger length: {0}"],"\u671F\u671B\u957F\u5EA6\u6807\u8BB0\u4E3A\u6574\u6570\u7C7B\u578B\uFF0C\u5F97\u5230: 0x{0}":["\u671F\u671B\u9577\u5EA6\u6A19\u8A18\u70BA\u6574\u6578\u985E\u578B\uFF0C\u5F97\u5230: 0x{0}",
"Expected an integer length marker, got 0x{0}."],"\u5305\u5185\u5143\u6570\u636E\u7F3A\u5931\u6216\u8FC7\u5927\uFF1A{0}":["\u5305\u5167\u4E2D\u7E7C\u8CC7\u6599\u7F3A\u5931\u6216\u904E\u5927\uFF1A{0}",
"Package metadata is missing or too large: {0}"],"\u5305\u5185\u5143\u6570\u636E\u4E3A\u7A7A\uFF1A{0}":["\u5305\u5167\u4E2D\u7E7C\u8CC7\u6599\u70BA\u7A7A\uFF1A{0}","Package metadat\
a is empty: {0}"],"TestFlight \u5305\u5185 Plist \u7F3A\u5931\u6216\u8FC7\u5927\uFF1A{0}":["TestFlight \u5305\u5167 Plist \u7F3A\u5931\u6216\u904E\u5927\uFF1A{0}","The TestFlight p\
ackage plist is missing or too large: {0}"],"\u65E0\u6CD5\u8BFB\u53D6 TestFlight LZFSE Plist\uFF1A{0}":["\u7121\u6CD5\u8B80\u53D6 TestFlight LZFSE Plist\uFF1A{0}","Could not read t\
he TestFlight LZFSE plist: {0}"],"TestFlight \u5305\u5185 Plist \u957F\u5EA6\u6216 CRC \u6821\u9A8C\u5931\u8D25\uFF1A{0}":["TestFlight \u5305\u5167 Plist \u9577\u5EA6\u6216 CRC \u6821\u9A57\u5931\u6557\uFF1A{0}",
"The TestFlight package plist failed size or CRC validation: {0}"],"TestFlight \u5305\u5185 Plist \u957F\u5EA6\u65E0\u6548\uFF1A{0}":["TestFlight \u5305\u5167 Plist \u9577\u5EA6\u7121\u6548\uFF1A{0}",
"The TestFlight package plist has an invalid size: {0}"],"TestFlight \u5305\u5185 Plist \u4E3A\u7A7A\uFF1A{0}":["TestFlight \u5305\u5167 Plist \u70BA\u7A7A\uFF1A{0}","The TestFligh\
t package plist is empty: {0}"],"TF \u5305\u7F3A\u5C11\u4E3B App \u7684 Info.plist":["TF \u5305\u7F3A\u5C11\u4E3B App \u7684 Info.plist","The TestFlight package lacks the main app\u2019\
s Info.plist."],"TF \u56FE\u6807\u957F\u5EA6\u5F02\u5E38":["TF \u5716\u6A19\u9577\u5EA6\u7570\u5E38","The TestFlight icon has an invalid size."],\u8BA1\u7B97\u5F15\u64CE\u54CD\u5E94\u8D85\u65F6:[
"\u8A08\u7B97\u5F15\u64CE\u56DE\u61C9\u903E\u6642","The computation engine timed out."],\u65E0\u6CD5\u542F\u52A8\u8BA1\u7B97\u5F15\u64CE:["\u7121\u6CD5\u555F\u52D5\u8A08\u7B97\u5F15\u64CE",
"Could not start the computation engine."],\u65E0\u6CD5\u52A0\u8F7D\u8BA1\u7B97\u5F15\u64CE:["\u7121\u6CD5\u8F09\u5165\u8A08\u7B97\u5F15\u64CE","Could not load the computation engi\
ne."],\u8BA1\u7B97\u5F15\u64CE\u5DF2\u5173\u95ED:["\u8A08\u7B97\u5F15\u64CE\u5DF2\u95DC\u9589","The computation engine is closed."],"SAP \u63E1\u624B\u54CD\u5E94\u4E0D\u5B8C\u6574":[
"SAP \u4EA4\u63E1\u56DE\u61C9\u4E0D\u5B8C\u6574","The SAP setup response is incomplete."],"SAP \u7B7E\u540D body \u4E0D\u80FD\u4E3A\u7A7A":["SAP \u7C3D\u540D body \u4E0D\u80FD\u70BA\u7A7A",
"The SAP signing request body is required."],"SAP \u7B7E\u540D\u4F1A\u8BDD\u5DF2\u5173\u95ED":["SAP \u7C3D\u540D\u6703\u8A71\u5DF2\u95DC\u9589","The SAP signing session is closed."],
"\u4E0B\u8F7D\u521D\u59CB\u5316\u8FD4\u56DE\u7684 kbsync \u4E3A\u7A7A":["\u4E0B\u8F09\u521D\u59CB\u5316\u8FD4\u56DE\u7684 kbsync \u70BA\u7A7A","Download setup returned an empty kbs\
ync."],"GUID \u548C DSID \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32":["GUID \u548C DSID \u5FC5\u9808\u70BA\u5B57\u7B26\u4E32","GUID and DSID must be strings."],"GUID \u5FC5\u987B\u4E3A 6 \u5B57\u8282\u5341\u516D\u8FDB\u5236\u8BBE\u5907\u6807\u8BC6":[
"GUID \u5FC5\u9808\u70BA 6 \u5B57\u7BC0\u5341\u516D\u9032\u5236\u8A2D\u5099\u6A19\u8B58","The GUID must be a 6-byte hexadecimal device identifier."],"DSID \u5FC5\u987B\u4E3A\u975E\u96F6 uint64 \u5341\u8FDB\u5236\u5B57\u7B26\u4E32":[
"DSID \u5FC5\u9808\u70BA\u975E\u96F6 uint64 \u5341\u9032\u5236\u5B57\u7B26\u4E32","The DSID must be a nonzero uint64 decimal string."],\u7F51\u5740\u65E0\u6548:["\u7DB2\u5740\u7121\u6548",
"Invalid URL"],\u514D\u8D39:["\u514D\u8CBB","Free"],"\u5171 {0} \u9879":["\u5171 {0} \u9805","Total: {0}"],"\u5907\u4EFD\u4E8E {0}":["\u5099\u4EFD\u65BC {0}","Backed up {0}"],"\u6062\u590D\u4E8E \
{0}":["\u6062\u5FA9\u65BC {0}","Restored {0}"],"\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5":["\u64CD\u4F5C\u5931\u6557\uFF0C\u8ACB\u91CD\u8A66","The operation failed. Try aga\
in."],\u8D26\u53F7\u6216\u5BC6\u7801\u4E0D\u6B63\u786E:["\u5E33\u865F\u6216\u5BC6\u78BC\u4E0D\u6B63\u78BA","The account or password is incorrect."],"\u4E0B\u8F7D\u6216\u6388\u6743\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5":[
"\u4E0B\u8F09\u6216\u6388\u6B0A\u5931\u6557\uFF0C\u8ACB\u91CD\u8A66","The download or authorization failed. Try again."],"\u5B89\u88C5\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5":["\u5B89\u88DD\u5931\u6557\uFF0C\u8ACB\
\u91CD\u8A66","Could not install. Try again."],"TestFlight \u5B89\u88C5\u5305\u635F\u574F\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6\u5B89\u88C5\u5305\u3002":["TestFlight \u5B89\u88DD\u5305\u640D\u58DE\uFF0C\u8ACB\u91CD\u65B0\u53D6\u5F97\u5B89\u88DD\u5305\u3002",
"The TestFlight package is damaged. Download it again."],"\u4E0D\u652F\u6301\u6B64 TestFlight \u5B89\u88C5\u5305\u7684\u538B\u7F29\u683C\u5F0F\u3002":["\u4E0D\u652F\u63F4\u6B64 TestFlight \u5B89\u88DD\u5305\u7684\u58D3\u7E2E\u683C\u5F0F\u3002",
"This TestFlight package uses an unsupported compression format."],"\u6B64 TestFlight \u5B89\u88C5\u5305\u9700\u8981 ZIP64\uFF0C\u65E0\u6CD5\u4F7F\u7528\u7CFB\u7EDF\u5B89\u88C5\u3002":[
"\u6B64 TestFlight \u5B89\u88DD\u5305\u9700\u8981 ZIP64\uFF0C\u7121\u6CD5\u4F7F\u7528\u7CFB\u7D71\u5B89\u88DD\u3002","This TestFlight package requires ZIP64 and cannot use system i\
nstallation."],"\u5F53\u524D\u8BBE\u5907\u65E0\u6CD5\u89E3\u538B\u6B64 TestFlight \u5B89\u88C5\u5305\u3002":["\u76EE\u524D\u88DD\u7F6E\u7121\u6CD5\u89E3\u58D3\u7E2E\u6B64 TestFlight \u5B89\u88DD\u5305\u3002",
"This device cannot decompress the TestFlight package."],"\u65E0\u6CD5\u8FDE\u63A5\u7CFB\u7EDF\u5B89\u88C5\u6240\u9700\u7684\u8BBE\u5907\u670D\u52A1\uFF0C\u8BF7\u91CD\u8BD5\u3002":[
"\u7121\u6CD5\u9023\u63A5\u7CFB\u7D71\u5B89\u88DD\u6240\u9700\u7684\u88DD\u7F6E\u670D\u52D9\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002","Could not connect to the services required f\
or system installation. Try again."],"\u5BFC\u51FA\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5":["\u7121\u6CD5\u532F\u51FA\uFF0C\u8ACB\u91CD\u8A66","Could not export. Try again."],"\u65E0\u6CD5\u52A0\u8F7D Te\
stFlight\uFF0C\u8BF7\u91CD\u8BD5":["\u7121\u6CD5\u8F09\u5165 TestFlight\uFF0C\u8ACB\u91CD\u8A66","Could not load TestFlight. Try again."],"\u65E0\u6CD5\u767B\u5F55 TestFlight\uFF0C\u8BF7\u91CD\u8BD5":[
"\u7121\u6CD5\u767B\u5165 TestFlight\uFF0C\u8ACB\u91CD\u8A66","Could not sign in to TestFlight. Try again."],"\u767B\u5F55\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u8D26\u53F7\u4FE1\u606F\u540E\u91CD\u8BD5":[
"\u767B\u5165\u5931\u6557\uFF0C\u8ACB\u6AA2\u67E5\u5E33\u865F\u8CC7\u8A0A\u5F8C\u91CD\u8A66","Could not sign in. Check your account details and try again."],"\u539F\u59CB\u9519\u8BEF\uFF1A{0}":[
"\u539F\u59CB\u932F\u8AA4\uFF1A{0}","Original error: {0}"],"\u65E0\u6CD5\u52A0\u8F7D\u8D2D\u4E70\u8BB0\u5F55\uFF0C\u8BF7\u91CD\u8BD5":["\u7121\u6CD5\u8F09\u5165\u8CFC\u8CB7\u8A18\u9304\uFF0C\u8ACB\u91CD\u8A66",
"Could not load purchases. Try again."],\u6B63\u5728\u540C\u6B65\u5386\u53F2\u8D2D\u4E70:["\u6B63\u5728\u540C\u6B65\u6B77\u53F2\u8CFC\u8CB7","Syncing purchase history"],"\u5546\u5E97\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\
\u65B0\u767B\u5F55":["\u5546\u5E97\u5DE5\u4F5C\u968E\u6BB5\u7121\u6CD5\u4F7F\u7528\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165","The App Store session is unavailable. Sign in again."],"\u65E0\u6CD5\u5BFC\
\u5165 IPA\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u540E\u91CD\u8BD5":["\u7121\u6CD5\u532F\u5165 IPA\uFF0C\u8ACB\u6AA2\u67E5\u6A94\u6848\u5F8C\u91CD\u8A66","Could not import the IPA. C\
heck the file and try again."],"{0}\uFF1A{1}":["{0}\uFF1A{1}","{0}: {1}"],"{0}\uFF08\u4EE3\u7801 {1}\uFF09":["{0}\uFF08\u4EE3\u78BC {1}\uFF09","{0} (code {1})"],"Apple \u8BF7\u6C42\u5931\u8D25\uFF08\u4EE3\u7801 {0}\uFF09":[
"Apple \u8981\u6C42\u5931\u6557\uFF08\u4EE3\u78BC {0}\uFF09","Apple request failed (code {0})."],"\u65E0\u6CD5\u52A0\u8F7D\u7248\u672C\uFF0C\u8BF7\u91CD\u8BD5":["\u7121\u6CD5\u8F09\u5165\u7248\u672C\uFF0C\u8ACB\u91CD\u8A66",
"Could not load versions. Try again."],"\u641C\u7D22\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5":["\u641C\u5C0B\u5931\u6557\uFF0C\u8ACB\u91CD\u8A66","Search failed. Try again."],\u8BF7\u6C42\u8D85\u65F6:[
"\u8981\u6C42\u903E\u6642","The request timed out."],\u8FDE\u63A5\u8D85\u65F6:["\u9023\u7DDA\u903E\u6642","The connection timed out."],\u5237\u65B0\u8D85\u65F6:["\u91CD\u65B0\u6574\u7406\u903E\u6642",
"The refresh timed out."],\u6CA1\u6709\u8BBF\u95EE\u6743\u9650:["\u6C92\u6709\u5B58\u53D6\u6B0A\u9650","Permission denied."],"\u672C\u5730\u6587\u4EF6\u670D\u52A1\u65E0\u6CD5\u542F\u52A8\uFF0C\u8BF7\u91CD\u8BD5":[
"\u7121\u6CD5\u555F\u52D5\u672C\u6A5F\u6A94\u6848\u670D\u52D9\uFF0C\u8ACB\u91CD\u8A66","Could not start the local file server. Try again."],\u6682\u505C\u9009\u4E2D\u7684\u4E0B\u8F7D:[
"\u66AB\u505C\u9078\u53D6\u7684\u4E0B\u8F09","Pause Selected Downloads"],\u5F00\u59CB\u9009\u4E2D\u7684\u4E0B\u8F7D:["\u958B\u59CB\u9078\u53D6\u7684\u4E0B\u8F09","Start Selected Do\
wnloads"],\u5168\u9009:["\u5168\u9078","Select All"],\u53D6\u6D88\u5168\u9009:["\u53D6\u6D88\u5168\u9078","Deselect All"],\u9000\u51FA\u7F16\u8F91:["\u7D50\u675F\u7DE8\u8F2F","Exit\
 Edit Mode"],"\u5BFC\u5165 IPA":["\u532F\u5165 IPA","Import IPA"],\u7F16\u8F91\u4E0B\u8F7D:["\u7DE8\u8F2F\u4E0B\u8F09","Edit Downloads"],\u6B64\u9879\u76EE\u5DF2\u4E0D\u53EF\u7528:[
"\u6B64\u9805\u76EE\u5DF2\u7121\u6CD5\u53D6\u5F97","This item is no longer available."],\u5B89\u88C5\u5305\u7B7E\u540D\u65E0\u6548:["\u5B89\u88DD\u5957\u4EF6\u7684\u7C3D\u7AE0\u7121\u6548",
"The installation package signature is invalid."],\u5237\u65B0\u7248\u672C\u5217\u8868:["\u91CD\u65B0\u6574\u7406\u7248\u672C\u5217\u8868","Refresh Version List"],\u641C\u7D22\u7248\u672C:[
"\u641C\u5C0B\u7248\u672C","Search versions"],\u6CA1\u6709\u5339\u914D\u7684\u7248\u672C:["\u6C92\u6709\u76F8\u7B26\u7684\u7248\u672C","No matching versions"]}});var $S,_F,VF,WS,Lf,Ki,vl,Ff,Dl,Rt,qS,jS,Wi,ZS,YS,d,v=A(()=>{xe();kf();$S=G.languagePreference,_F=e=>e==="system"||e==="zh-Hans"||e==="zh-Hant"||e==="en",VF=()=>{let e=typeof Storage>
"u"?void 0:Storage.get($S);return _F(e)?e:"system"},WS=e=>{let[t,...n]=e.toLowerCase().split(/[-_]/);if(t==="en")return"en";if(t==="zh")return n.includes("hans")?"zh-Hans":n.includes(
"hant")||n.some(r=>["tw","hk","mo"].includes(r))?"zh-Hant":"zh-Hans"},Lf=()=>{if(typeof Device>"u")return"zh-Hans";let e=Device.preferredLanguages?.filter(Boolean);if(e?.length)return e.
map(WS).find(Boolean)??"en";let t=Device.systemLanguageTag||Device.systemLocale;return t?WS(t)??"en":"zh-Hans"},Ki=VF(),vl=Lf(),Ff=new Set,Dl=()=>Ki,Rt=()=>Ki==="system"?vl:Ki,qS=()=>{
let e=Rt();for(let t of Ff)t(e)},jS=()=>{let e=Lf();e!==vl&&(vl=e,Ki==="system"&&qS())},Wi=e=>(Ff.add(e),()=>{Ff.delete(e)}),ZS=e=>e===Ki?!0:Storage.set($S,e)?(Ki=e,e==="system"&&(vl=
Lf()),qS(),!0):!1,YS=["\u514D\u8D39",...to.\u514D\u8D39],d=(e,...t)=>{let n=Rt(),r=n==="zh-Hans"?e:to[e][n==="zh-Hant"?0:1];return t.length?r.replace(/\{(\d+)\}/g,(o,i)=>String(t[Number(
i)])):r}});var Rr,UF,Nf,le,El,Wo,sn,no,an=A(()=>{v();Rr={CK_EXPIRED:"2034",CK_EMPTY_OR_EXPIRED:"2042",LICENSE_ALREADY_EXISTS:"5002",DOWNLOAD_TEMPORARILY_UNAVAILABLE:"2059",LICENSE_NOT_FOUND:"\
9610"},UF={[Rr.LICENSE_ALREADY_EXISTS]:"\u53D1\u751F\u672A\u77E5\u9519\u8BEF",2040:"\u5DF2\u8D2D\u4E70\u8FC7\uFF0C\u5DF2\u4E0B\u67B6",[Rr.DOWNLOAD_TEMPORARILY_UNAVAILABLE]:"\u8BE5\u5E94\u7528\u6682\u65F6\u65E0\u6CD5\
\u4E0B\u8F7D\u3002",1010:"\u8BE5\u5730\u533A\u672A\u4E0A\u67B6",2034:"CK \u5931\u6548\uFF0C\u5DF2\u8FC7\u671F",2042:"CK \u5931\u6548\uFF0C\u5DF2\u8FC7\u671F\u6216\u4E3A\u7A7A",2019:"\
\u65E0\u6CD5\u76F4\u63A5\u8D2D\u4E70\u4ED8\u8D39\u8F6F\u4EF6",9610:"\u672A\u8D2D\u4E70\u8FC7\u6216\u5E94\u7528 ID \u9519\u8BEF"},Nf=e=>{if(!e)return;let t=UF[e];return`(code: ${e})\
: ${d(t??"apple\u672A\u8BC6\u522B\u7684\u9519\u8BEF\u7801")}`},le=class extends Error{constructor(n,r){super(n);this.appleFailure=r}appleFailure;name="LoginError"},El=({failureType:e,
customerMessage:t},{appleId:n,password:r,code:o})=>{let i=[n,r,o].filter(p=>!!p).sort((p,u)=>u.length-p.length),s=typeof e=="string"?e.trim():Number.isSafeInteger(e)?String(e):"",a=/^[+-]?[\w.][\w.-]{0,79}$/.
test(s)&&!i.includes(s)?s:void 0,c=typeof t=="string"?t.trim():"",l=i.reduce((p,u)=>p.replaceAll(u,"***"),c);return{code:a,message:l||void 0}},Wo=class extends le{name="LoginVerifi\
cationRequiredError"},sn=class extends Error{name="AppInfoError"},no=class extends Error{constructor(n,r){super(n);this.failureType=r}failureType;name="PurchaseError"}});function xl(e){let t=e&&typeof e=="object"&&"message"in e?e.message:e;switch(t){case"AFC_INVALID_TF_ARCHIVE":return d("TestFlight \u5B89\u88C5\u5305\u635F\u574F\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6\u5B89\u88C5\u5305\u3002");case"\
AFC_UNSUPPORTED_TF_ARCHIVE":return d("\u4E0D\u652F\u6301\u6B64 TestFlight \u5B89\u88C5\u5305\u7684\u538B\u7F29\u683C\u5F0F\u3002");case"AFC_TF_ARCHIVE_ZIP64_REQUIRED":return d("\u6B64 T\
estFlight \u5B89\u88C5\u5305\u9700\u8981 ZIP64\uFF0C\u65E0\u6CD5\u4F7F\u7528\u7CFB\u7EDF\u5B89\u88C5\u3002");case"AFC_LZFSE_UNAVAILABLE":return d("\u5F53\u524D\u8BBE\u5907\u65E0\u6CD5\u89E3\u538B\u6B64 TestFlight \u5B89\u88C5\u5305\u3002")}
let n=typeof t=="string"?t.match(/^\w+：(.+)$/s):void 0;return n?Q(n[1],"\u7CFB\u7EDF\u62D2\u7EDD\u5B89\u88C5"):Q(e,"\u5B89\u88C5\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5")}function Q(e,t="\
\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"){let n=e&&typeof e=="object"&&"message"in e?e.message:e;if(typeof n=="string"){let o=XS(n);if(o)return o;let i=n.split(/\n|; /);if(i.
length>1){let s=i.map(XS).filter(Boolean);if(s.length)return[...new Set(s)].join(`
`)}}let r=e&&typeof e=="object"&&"status"in e?e.status:typeof n=="string"?n.trim().match(/^HTTP (\d{3})\b/)?.[1]:void 0;return/^[1-5]\d{2}$/.test(String(r))?d("\u8BF7\u6C42\u5931\u8D25\uFF08HTTP {0}\uFF09",
r):d(t)}var BF,HF,zF,GF,Mf,KF,Of,XS,kl,We,Xn,Se=A(()=>{kf();v();an();BF=Object.keys(to),HF=new Map(BF.filter(e=>!e.includes("{0}")).flatMap(e=>[e,...to[e]].map(t=>[t,e]))),zF=["\u4E0B\u8F7D\u9519\
\u8BEF HTTP {0}","\u5546\u5E97\u767B\u5F55\u8BF7\u6C42\u5931\u8D25\uFF08HTTP {0}\uFF09","\u8BF7\u6C42\u5931\u8D25\uFF08HTTP {0}\uFF09","\u6700\u591A\u53EA\u80FD\u6DFB\u52A0 {0} \u4E2A\u4EFB\u52A1",
"\u6700\u591A\u53EA\u80FD\u540C\u65F6\u4E0B\u8F7D {0} \u4E2A\u4EFB\u52A1","Apple \u8BF7\u6C42\u5931\u8D25\uFF08\u4EE3\u7801 {0}\uFF09","\u7B7E\u540D\u5931\u8D25\uFF1A{0}","{0} \u672A\u627E\u5230\u5E94\
\u7528","\u274C\u672A\u80FD\u83B7\u53D6 App ID {0} \u7684 tvOS \u7248\u672C\u4FE1\u606F\uFF0C\u5982\u679C\u662F\u4E0B\u67B6 App \u8BF7\u6307\u5B9A\u7248\u672C ID \u641C\u7D22","\u274C\u8D26\u53F7\
\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11 Apple ID\uFF09\u3002{0}\u3002","\u274CApple \u8FD4\u56DE\u7684\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11 Apple ID\uFF09\u3002{0}\u3002",
"\u274CApple \u8FD4\u56DE\u7684\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11\u5546\u5E97\u5730\u533A\uFF09\u3002{0}\u3002","\u274C\u672C\u5730\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u627E\u4E0D\u5230\u5DF2\u4FDD\u5B58\u7684\u767B\u5F55\u4F1A\u8BDD\uFF09\u3002{0}\u3002",
"\u274C\u672C\u5730\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11\u5546\u5E97\u5730\u533A\uFF09\u3002{0}\u3002"],GF=zF.flatMap(e=>[e,...to[e]].map(t=>{let[n,r]=t.split(
"{0}");return{key:e,start:n,end:r}})),Mf="\u274C\u6307\u5B9A\u7248\u672C ID {0} \u4E0D\u5C5E\u4E8E\u5F53\u524D {1} \u5E73\u53F0",KF=[Mf,...to[Mf]].map(e=>{let t=e.replace(/[.*+?^${}()|[\]\\]/g,
"\\$&").replace("\\{0\\}","(\\d+)").replace("\\{1\\}","(iOS|tvOS)");return new RegExp(`^${t}$`)}),Of=e=>{let t=HF.get(e);return t?d(t):void 0},XS=e=>{let t=e.trim().replace(/^[A-Za-z]*Error:\s*/,
""),n=Of(t);if(n)return n;let r=t.match(/^\(code: (-?\d+)\): (.+)$/);if(r){let i=Of(r[2]);return i?d("{0}\uFF08\u4EE3\u7801 {1}\uFF09",i.replace(/\.$/,""),r[1]):d("Apple \u8BF7\u6C42\u5931\u8D25\uFF08\u4EE3\u7801 {0\
}\uFF09",r[1])}for(let{key:i,start:s,end:a}of GF){if(!t.startsWith(s)||!t.endsWith(a))continue;let c=t.slice(s.length,a?-a.length:void 0),l=/^-?\d+$/.test(c)?c:Of(c);if(l)return d(
i,l);if(i==="\u7B7E\u540D\u5931\u8D25\uFF1A{0}")return d("\u7B7E\u540D\u5931\u8D25")}let o=KF.map(i=>t.match(i)).find(Boolean);if(o)return d(Mf,o[1],o[2]);if(/^this item is (?:no longer available|unavailable)\.?$/i.
test(t))return d("\u6B64\u9879\u76EE\u5DF2\u4E0D\u53EF\u7528");if(/^invalid signature\.?$/i.test(t))return d("\u5B89\u88C5\u5305\u7B7E\u540D\u65E0\u6548");if(/^(?:timed out|(?:request |connection )?timeout|the request timed out\.?)$/i.
test(t))return d("\u8BF7\u6C42\u8D85\u65F6");if(/^(?:denied|permission denied|access denied)$/i.test(t))return d("\u6CA1\u6709\u8BBF\u95EE\u6743\u9650")};kl=(e,t="\u767B\u5F55\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u8D26\u53F7\u4FE1\u606F\u540E\u91CD\u8BD5")=>{
let n=Q(e,t),r=e instanceof le?e.appleFailure:void 0,{code:o,message:i}=r??{};if(!i&&!o)return n;let s=o?i?d("{0}\uFF08\u4EE3\u7801 {1}\uFF09",i,o):d("Apple \u8BF7\u6C42\u5931\u8D25\uFF08\u4EE3\u7801 {0}\uFF09",
o):i;return`${n}
${d("\u539F\u59CB\u9519\u8BEF\uFF1A{0}",s)}`},We=e=>Dialog.alert({buttonLabel:d("\u786E\u8BA4"),...e}),Xn=async e=>{let t=e.actions.length,n=await Dialog.actionSheet({...e,cancelButton:!1,
actions:[...e.actions,{label:d("\u53D6\u6D88")}]});return n===t?null:n}});var $i,Fl,_f=A(()=>{$i=require("scripting");Re();v();Se();Fl=async(e,t="documentsDirectory",n="rename")=>{try{let r=e.filter(s=>s.endsWith(".ipa"));if(!r.length)return;let o=$i.Path.
join(FileManager[t],q.file.folder);await FileManager.createDirectory(o,!0);let i=[];for(let s of r){let a=$i.Path.join(o,$i.Path.basename(s));i.push(a),await FileManager[n](s,a)}return i}catch(r){
$i.Notification.schedule({title:d("IPA\u5BFC\u5165\u5931\u8D25"),body:Q(r,"\u65E0\u6CD5\u5BFC\u5165 IPA\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u540E\u91CD\u8BD5")})}}});var JS={};Ko(JS,{redirectIpaToApp:()=>WF});var ba,WF,QS=A(()=>{ba=require("scripting");_f();WF=async e=>{let t=await Fl(e,"appGroupDocumentsDirectory","copyFile");if(!t?.length)return ba.Script.
exit();let n=ba.Script.createRunSingleURLScheme(ba.Script.name,{fileURLs:JSON.stringify(t)});Safari.openURL(n).then(()=>ba.Script.exit())}});var Ll,eb,Vf,tb,Nl=A(()=>{Ll={frame:{maxHeight:"infinity",maxWidth:"infinity",alignment:"leading"},shadow:{color:"rgba(72,88,120,0.16)",radius:12,y:5}},eb={type:"rect",cornerRadius:20},
Vf={...Ll,glassEffect:{glass:UIGlass.clear(),shape:eb}},tb={...Ll,glassEffect:{glass:UIGlass.clear().interactive(!0),shape:eb}}});var _e,nb,bn=A(()=>{_e={IOS:"itunes",TV:"atv9"},nb="CN"});var rb,Uf=A(()=>{rb=(e,t)=>{let n=/[\u3400-\u9FFF\uF900-\uFAFF]/.test(`${e??""}${t??""}`);return(n?[t,e]:[e,t]).filter(Boolean).join(n?"":" ")}});var $F,ob,Bf=A(()=>{$F={USD:"$",EUR:"\u20AC",GBP:"\xA3",JPY:"\xA5",CNY:"\xA5",KRW:"\u20A9",CAD:"C$",AUD:"A$",CHF:"CHF",SEK:"kr",NOK:"kr",DKK:"kr",PLN:"z\u0142",CZK:"K\u010D",HUF:"F\
t",RUB:"\u20BD",TRY:"\u20BA",ILS:"\u20AA",AED:"\u062F.\u0625",SAR:"\uFDFC",QAR:"\uFDFC",KWD:"\u062F.\u0643",OMR:"\uFDFC",BHD:".\u062F.\u0628",EGP:"\xA3",MAD:"\u062F.\u0645.",TND:"\u062F\
.\u062A",ZAR:"R",NGN:"\u20A6",MXN:"$",BRL:"R$",ARS:"$",CLP:"$",COP:"$",PEN:"S/",UYU:"$U",PAB:"B/.",CRC:"\u20A1",DOP:"RD$",PYG:"\u20B2",BOB:"Bs.",VES:"Bs.S",ISK:"kr",INR:"\u20B9",IDR:"\
Rp",THB:"\u0E3F",MYR:"RM",SGD:"S$",VND:"\u20AB",PHP:"\u20B1",HKD:"HK$",TWD:"NT$",MOP:"MOP$",NZD:"NZ$"},ob=e=>{if(!e)return"";let t=e.trim().toUpperCase();return $F[t]||t}});var ib,sb=A(()=>{ib=e=>{let t=-1;return Promise.any(e.map(({promise:n},r)=>n.then(o=>(t===-1&&(t=r,e.forEach(({controller:i},s)=>{s!==r&&i.abort()})),o))))}});var Aa,Ta,Ia,Ol,$o=A(()=>{Aa=["iphone","ipad","mac"],Ta=["default",...Aa],Ia="iphone",Ol=e=>Ta.some(t=>t===e)});var qi,Ml,Hf,ji,qF,ab,qo=A(()=>{$o();qi=e=>Array.isArray(e)&&e.length===1&&Ol(e[0])?e[0]:void 0,Ml=e=>qi(e.tfEnvironment)==="default",Hf=({id:e,externalVersionId:t,buildNumber:n,tfEnvironment:r})=>e&&
t&&n&&r?`tf:${JSON.stringify([e,t,n,Ta.filter(o=>r.includes(o))])}`:void 0,ji=e=>qi(e.tfEnvironment)&&Hf(e),qF=e=>{if(typeof e=="string"){if(/^(iPhone|iPod)\d/.test(e))return"iphon\
e";if(/^iPad\d/.test(e))return"ipad";if(/^(Mac|iMac)\w*\d/.test(e))return"mac"}},ab=e=>{if(Array.isArray(e.UISupportedDevices)&&e.UISupportedDevices.length){let t=e.UISupportedDevices.
map(qF);return Aa.filter(n=>t.includes(n))}return Array.isArray(e.CFBundleSupportedPlatforms)&&e.CFBundleSupportedPlatforms.includes("MacOSX")?["mac"]:e.UISupportedDevices==null||Array.
isArray(e.UISupportedDevices)?["default"]:[]}});var zf,gt,kt,Zi,jF,cb,Ft,ot,An=A(()=>{zf=require("scripting");qo();$o();v();gt=e=>e.tf?ji(e)??"":e.id,kt=({name:e,displayVersion:t="",tf:n,ipaFileKey:r})=>n&&r||`${e}${n?"_tf_":"_"}${t}`,
Zi=e=>{if(!e.tf)return`${e.id}-${e.name}.zip`;let t=qi(e.tfEnvironment);if(!t||!e.externalVersionId)throw new Error(d("TestFlight \u6750\u6599\u73AF\u5883\u65E0\u6548"));return`tf-${e.
id}-${encodeURIComponent(e.externalVersionId)}-${t}-${e.name}.zip`},jF=new RegExp(String.raw`^(?:\d+|tf-\d+-(?:[A-Za-z0-9_.!~*'()-]|%[0-9A-F]{2})+-(?:${Ta.join("|")}))-[^/\\\x00-\x1f]+\.zip$`),
cb=e=>e.endsWith(".zip")&&jF.test(e),Ft=e=>zf.Path.join(FileManager.documentsDirectory,e.folder,Zi(e)),ot=e=>zf.Path.join(FileManager.documentsDirectory,e.folder,`${kt(e)}.ipa`)});function _l(e,t={}){let n=t.format||"xml";if(n==="binary")return tL(e);if(n==="xml")return ZF(e,t);throw new Error(`Unknown format: ${n}`)}function ZF(e,t={}){let n=t.pretty!==!1,r=t.
indent||"  ",o=n?`
`:"",i='<?xml version="1.0" encoding="UTF-8"?>'+o;return i+='<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">'+o,i+='<plist ve\
rsion="1.0">'+o,i+=Kf(e,n?1:0,r,o),i+="</plist>"+o,i}function Kf(e,t,n,r){let o=n.repeat(t);switch(lb(e)){case"object":return YF(e,t,n,r);case"array":return XF(e,t,n,r);case"string":
return o+"<string>"+db(e)+"</string>"+r;case"number":return JF(e,o,r);case"boolean":return o+(e?"<true/>":"<false/>")+r;case"date":return o+"<date>"+QF(e)+"</date>"+r;case"buffer":
return o+"<data>"+r+eL(e,t+1,n,r)+o+"</data>"+r;default:return""}}function YF(e,t,n,r){let o=n.repeat(t),i=o+"<dict>"+r;for(let s in e)e.hasOwnProperty(s)&&(i+=o+n+"<key>"+db(s)+"<\
/key>"+r,i+=Kf(e[s],t+1,n,r));return i+=o+"</dict>"+r,i}function XF(e,t,n,r){let o=n.repeat(t),i=o+"<array>"+r;for(let s=0;s<e.length;s++)i+=Kf(e[s],t+1,n,r);return i+=o+"</array>"+
r,i}function JF(e,t,n){return Number.isInteger(e)?t+"<integer>"+e+"</integer>"+n:t+"<real>"+e+"</real>"+n}function lb(e){return e==null?"null":Array.isArray(e)?"array":e instanceof
Date?"date":typeof Buffer<"u"&&Buffer.isBuffer(e)||e instanceof Uint8Array||e instanceof ArrayBuffer?"buffer":typeof e}function db(e){return String(e).replace(/&/g,"&amp;").replace(
/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}function QF(e){let t=n=>n<10?"0"+n:n;return e.getUTCFullYear()+"-"+t(e.getUTCMonth()+1)+"-"+t(e.getUTCDate())+
"T"+t(e.getUTCHours())+":"+t(e.getUTCMinutes())+":"+t(e.getUTCSeconds())+"Z"}function eL(e,t,n,r){let o;if(typeof btoa<"u")if(e instanceof Uint8Array){let a="";for(let c=0;c<e.length;c++)
a+=String.fromCharCode(e[c]);o=btoa(a)}else o=btoa(String(e));else if(typeof Buffer<"u")o=Buffer.from(e).toString("base64");else throw new Error("Base64 encoding not supported in t\
his environment");let i=n.repeat(t),s=[];for(let a=0;a<o.length;a+=68)s.push(i+o.substr(a,68));return s.join(r)+r}function tL(e){return new Gf().build(e)}var Gf,Wf=A(()=>{Gf=class{constructor(){
this.objects=[],this.objectMap=new Map,this.stringCache=new Map}build(t){this.collectObjects(t);let n=this.calculateRefSize(this.objects.length),r=[],o=[],i=8;for(let g of this.objects){
o.push(i);let y=this.serializeObject(g,n);r.push(y),i+=y.length}let s=this.calculateRefSize(i),a=[];for(let g of o)a.push(...this.writeInteger(g,s));let c=i,l=new Uint8Array(32),p=new DataView(
l.buffer);p.setUint8(6,s),p.setUint8(7,n),this.writeUInt64(p,8,this.objects.length),this.writeUInt64(p,16,0),this.writeUInt64(p,24,c);let u=new TextEncoder().encode("bplist00"),f=u.
length+r.reduce((g,y)=>g+y.length,0)+a.length+l.length,m=new Uint8Array(f),h=0;m.set(u,h),h+=u.length;for(let g of r)m.set(g,h),h+=g.length;return m.set(a,h),h+=a.length,m.set(l,h),
m}collectObjects(t){let n=JSON.stringify(t);if(this.objectMap.has(n))return this.objectMap.get(n);let r=this.objects.length;if(this.objectMap.set(n,r),this.objects.push(t),t!==null&&
typeof t=="object"&&!(t instanceof Date)&&!(t instanceof Uint8Array))if(Array.isArray(t))for(let o of t)this.collectObjects(o);else for(let o in t)t.hasOwnProperty(o)&&(this.collectObjects(
o),this.collectObjects(t[o]));return r}serializeObject(t,n){let r=lb(t);switch(r){case"null":return new Uint8Array([0]);case"boolean":return new Uint8Array([t?9:8]);case"number":return this.
serializeNumber(t);case"string":return this.serializeString(t);case"date":return this.serializeDate(t);case"buffer":return this.serializeData(t);case"array":return this.serializeArray(
t,n);case"object":return this.serializeDict(t,n);default:throw new Error(`Cannot serialize type: ${r}`)}}serializeNumber(t){if(Number.isInteger(t)){if(t>=0&&t<256)return new Uint8Array(
[16,t]);if(t>=0&&t<65536){let n=new Uint8Array(3);return n[0]=17,new DataView(n.buffer).setUint16(1,t),n}else if(t>=0&&t<4294967296){let n=new Uint8Array(5);return n[0]=18,new DataView(
n.buffer).setUint32(1,t),n}else{let n=new Uint8Array(9);n[0]=19;let r=new DataView(n.buffer),o=Math.floor(t/4294967296),i=t>>>0;return r.setUint32(1,o),r.setUint32(5,i),n}}else{let n=new Uint8Array(
9);return n[0]=35,new DataView(n.buffer).setFloat64(1,t),n}}serializeString(t){let n=!0;for(let r=0;r<t.length;r++)if(t.charCodeAt(r)>127){n=!1;break}if(n)if(t.length<15){let r=new Uint8Array(
1+t.length);r[0]=80|t.length;for(let o=0;o<t.length;o++)r[1+o]=t.charCodeAt(o);return r}else{let r=this.serializeInteger(t.length),o=new Uint8Array(1+r.length+t.length);o[0]=95,o.set(
r,1);for(let i=0;i<t.length;i++)o[1+r.length+i]=t.charCodeAt(i);return o}else if(t.length<15){let r=new Uint8Array(1+t.length*2);r[0]=96|t.length;let o=new DataView(r.buffer);for(let i=0;i<
t.length;i++)o.setUint16(1+i*2,t.charCodeAt(i));return r}else{let r=this.serializeInteger(t.length),o=new Uint8Array(1+r.length+t.length*2);o[0]=111,o.set(r,1);let i=new DataView(o.
buffer);for(let s=0;s<t.length;s++)i.setUint16(1+r.length+s*2,t.charCodeAt(s));return o}}serializeDate(t){let n=new Uint8Array(9);n[0]=51;let r=new Date("2001-01-01T00:00:00Z").getTime(),
o=(t.getTime()-r)/1e3;return new DataView(n.buffer).setFloat64(1,o),n}serializeData(t){let n=t instanceof Uint8Array?t:new Uint8Array(t);if(n.length<15){let r=new Uint8Array(1+n.length);
return r[0]=64|n.length,r.set(n,1),r}else{let r=this.serializeInteger(n.length),o=new Uint8Array(1+r.length+n.length);return o[0]=79,o.set(r,1),o.set(n,1+r.length),o}}serializeArray(t,n){
let r=t.length,o=t.map(c=>this.objectMap.get(JSON.stringify(c))),i;if(r<15)i=new Uint8Array([160|r]);else{let c=this.serializeInteger(r);i=new Uint8Array(1+c.length),i[0]=175,i.set(
c,1)}let s=new Uint8Array(r*n);for(let c=0;c<r;c++){let l=this.writeInteger(o[c],n);s.set(l,c*n)}let a=new Uint8Array(i.length+s.length);return a.set(i,0),a.set(s,i.length),a}serializeDict(t,n){
let r=Object.keys(t).filter(p=>t.hasOwnProperty(p)),o=r.length,i=r.map(p=>this.objectMap.get(JSON.stringify(p))),s=r.map(p=>this.objectMap.get(JSON.stringify(t[p]))),a;if(o<15)a=new Uint8Array(
[208|o]);else{let p=this.serializeInteger(o);a=new Uint8Array(1+p.length),a[0]=223,a.set(p,1)}let c=new Uint8Array(o*2*n);for(let p=0;p<o;p++){let u=this.writeInteger(i[p],n);c.set(
u,p*n)}for(let p=0;p<o;p++){let u=this.writeInteger(s[p],n);c.set(u,(o+p)*n)}let l=new Uint8Array(a.length+c.length);return l.set(a,0),l.set(c,a.length),l}serializeInteger(t){if(t<
256)return new Uint8Array([16,t]);if(t<65536){let n=new Uint8Array(3);return n[0]=17,new DataView(n.buffer).setUint16(1,t),n}else{let n=new Uint8Array(5);return n[0]=18,new DataView(
n.buffer).setUint32(1,t),n}}calculateRefSize(t){return t<256?1:t<65536?2:4}writeInteger(t,n){let r=new Uint8Array(n);for(let o=n-1;o>=0;o--)r[o]=t&255,t>>=8;return r}writeUInt64(t,n,r){
let o=Math.floor(r/4294967296),i=r>>>0;t.setUint32(n,o),t.setUint32(n+4,i)}}});var Qe,jo,Yi,ub,$f,Vl,Ra,nL,rL,pb,Pa,Ca,Ul=A(()=>{Qe=class extends Error{constructor(n,r=[]){super(n);this.key=n;this.parameters=r}key;parameters},jo=(e,t=n=>n)=>{let n=0,r=l=>{let p=e.
indexOf(l,n);if(p===-1)throw new Qe("PLIST_TOKEN_NOT_FOUND",[l]);n=p},o=()=>{for(;n<e.length&&/\s/.test(e[n]);)n++},i=()=>{let l="";for(;n<e.length&&e[n]!==">"&&e[n]!==" "&&e[n]!==
"/";)l+=e[n++];return l},s=l=>{let p=n,u=e.indexOf(l,n);if(u===-1)throw new Qe("PLIST_TOKEN_NOT_FOUND",[l]);return n=u,e.substring(p,u)},a=l=>l.replace(/&lt;/g,"<").replace(/&gt;/g,
">").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&apos;/g,"'"),c=()=>{if(o(),e[n]!=="<")throw new Qe("PLIST_EXPECTED_TAG");n++;let l=i();if(e[n]==="/"||e[n]===" "&&e.indexOf(
"/>",n)<e.indexOf(">",n))return r(">"),n++,l==="true"?!0:l==="false"?!1:null;r(">"),n++;let p;switch(l){case"dict":{let u={};for(;o(),e.substr(n,7)!=="</dict>";){r("<key>"),n+=5;let f=s(
"</key>");n+=6,u[f]=c()}n+=7,p=u;break}case"array":{let u=[];for(;o(),e.substr(n,8)!=="</array>";)u.push(c());n+=8,p=u;break}case"string":p=a(s("</string>")),n+=9;break;case"intege\
r":p=parseInt(s("</integer>").trim(),10),n+=10;break;case"real":p=parseFloat(s("</real>").trim()),n+=7;break;case"date":p=new Date(s("</date>").trim()),n+=7;break;case"data":p=t(s(
"</data>").trim()),n+=7;break;case"true":p=!0;break;case"false":p=!1;break;case"plist":return p=c(),r("</plist>"),n+=8,p;default:throw new Qe("PLIST_UNKNOWN_TAG",[l])}return p};return r(
"<plist"),r(">"),n++,c()},Yi=e=>{let t=e,n=t.length;if(n<40)throw new Qe("PLIST_BINARY_TOO_SMALL");let r=n-32,o=t[r+6],i=t[r+7],s=Vl(t,r+8),a=Vl(t,r+16),c=Vl(t,r+24);if(o<1||o>8)throw new Qe(
"PLIST_INVALID_OFFSET_SIZE",[o]);if(i<1||i>8)throw new Qe("PLIST_INVALID_REFERENCE_SIZE",[i]);if(s>1e6)throw new Qe("PLIST_TOO_MANY_OBJECTS",[s]);let l=[];for(let f=0;f<s;f++){let m=Ra(
t,c+f*o,o);l.push(m)}let p=new Map,u=f=>{if(f>=s)throw new Qe("PLIST_OBJECT_OUT_OF_RANGE",[f]);if(p.has(f))return p.get(f);let m=l[f];if(m>=n)throw new Qe("PLIST_OFFSET_OUT_OF_RANG\
E",[m]);let h=t[m],g=(h&240)>>4,y=h&15,w;switch(g){case 0:if(y===0)w=null;else if(y===8)w=!1;else if(y===9)w=!0;else throw new Qe("PLIST_UNKNOWN_SIMPLE_TYPE",[y.toString(16)]);break;case 1:
w=nL(t,m+1,1<<y);break;case 2:if(y===2)w=rL(t,m+1);else if(y===3)w=pb(t,m+1);else throw new Qe("PLIST_UNSUPPORTED_FLOAT",[y]);break;case 3:if(y===3){let z=pb(t,m+1),x=9783072e5;w=new Date(
x+z*1e3)}else throw new Qe("PLIST_UNSUPPORTED_DATE",[y]);break;case 4:let b=Pa(t,m,y),S=m+1+(y===15?Ca(b.length):0);w=t.slice(S,S+b.length);break;case 5:let T=Pa(t,m,y),P=m+1+(y===
15?Ca(T.length):0);w=String.fromCharCode(...t.slice(P,P+T.length));break;case 6:let I=Pa(t,m,y),R=m+1+(y===15?Ca(I.length):0),C=[];for(let z=0;z<I.length;z++)C.push(ub(t,R+z*2));w=
String.fromCharCode(...C);break;case 10:let F=Pa(t,m,y),O=m+1+(y===15?Ca(F.length):0),M=[];p.set(f,M);for(let z=0;z<F.length;z++){let x=Ra(t,O+z*i,i);M.push(u(x))}w=M;break;case 13:
let D=Pa(t,m,y),k=m+1+(y===15?Ca(D.length):0),N={};p.set(f,N);for(let z=0;z<D.length;z++){let x=Ra(t,k+z*i,i),V=Ra(t,k+(D.length+z)*i,i),B=u(x);if(typeof B!="string")throw new Qe("\
PLIST_DICTIONARY_KEY_TYPE",[typeof B]);N[B]=u(V)}w=N;break;default:throw new Qe("PLIST_UNSUPPORTED_OBJECT",[g.toString(16),h.toString(16)])}return p.set(f,w),w};return u(a)},ub=(e,t)=>e[t]<<
8|e[t+1],$f=(e,t)=>e[t]<<24|e[t+1]<<16|e[t+2]<<8|e[t+3],Vl=(e,t)=>{let n=$f(e,t),r=$f(e,t+4);return n*4294967296+r},Ra=(e,t,n)=>{if(n<1||n>8)throw new Qe("PLIST_UNSUPPORTED_INTEGER",
[n]);let r=0;for(let o=0;o<n;o++)r=r*256+e[t+o];return r},nL=(e,t,n)=>{if(n===1)return e[t];if(n===2)return ub(e,t);if(n===4)return $f(e,t);if(n===8)return Vl(e,t);throw new Qe("PL\
IST_UNSUPPORTED_INTEGER",[n])},rL=(e,t)=>{let n=new ArrayBuffer(4),r=new DataView(n);for(let o=0;o<4;o++)r.setUint8(o,e[t+o]);return r.getFloat32(0,!1)},pb=(e,t)=>{let n=new ArrayBuffer(
8),r=new DataView(n);for(let o=0;o<8;o++)r.setUint8(o,e[t+o]);return r.getFloat64(0,!1)},Pa=(e,t,n)=>{if(n<15)return{length:n};let r=e[t+1],o=(r&240)>>4,i=r&15;if(o!==1)throw new Qe(
"PLIST_LENGTH_TYPE",[o.toString(16)]);let s=1<<i;return{length:Ra(e,t+2,s)}},Ca=e=>e<256?2:e<65536?3:e<16777216?4:9});var oL,iL,be,fb=A(()=>{v();Wf();Ul();oL={PLIST_TOKEN_NOT_FOUND:e=>d("\u627E\u4E0D\u5230: ")+e,PLIST_EXPECTED_TAG:()=>d('\u671F\u671B "<"'),PLIST_UNKNOWN_TAG:e=>d("\u672A\u77E5\u6807\u7B7E: ")+
e,PLIST_BINARY_TOO_SMALL:()=>d("\u4E8C\u8FDB\u5236 plist \u6587\u4EF6\u592A\u5C0F\uFF0C\u683C\u5F0F\u65E0\u6548"),PLIST_INVALID_OFFSET_SIZE:e=>d("\u65E0\u6548\u7684\u504F\u79FB\u5927\u5C0F: {0}",
e),PLIST_INVALID_REFERENCE_SIZE:e=>d("\u65E0\u6548\u7684\u5BF9\u8C61\u5F15\u7528\u5927\u5C0F: {0}",e),PLIST_TOO_MANY_OBJECTS:e=>d("\u5BF9\u8C61\u6570\u91CF\u8FC7\u591A: {0}",e),PLIST_OBJECT_OUT_OF_RANGE:e=>d(
"\u5BF9\u8C61\u7D22\u5F15\u8D8A\u754C: {0}",e),PLIST_OFFSET_OUT_OF_RANGE:e=>d("\u504F\u79FB\u503C\u8D8A\u754C: {0}",e),PLIST_UNKNOWN_SIMPLE_TYPE:e=>d("\u672A\u77E5\u7684\u7B80\u5355\u7C7B\u578B: 0x{0}",
e),PLIST_UNSUPPORTED_FLOAT:e=>d("\u4E0D\u652F\u6301\u7684\u6D6E\u70B9\u7C7B\u578B: {0}",e),PLIST_UNSUPPORTED_DATE:e=>d("\u4E0D\u652F\u6301\u7684\u65E5\u671F\u683C\u5F0F: {0}",e),PLIST_DICTIONARY_KEY_TYPE:e=>d(
"\u5B57\u5178\u952E\u5FC5\u987B\u662F\u5B57\u7B26\u4E32\uFF0C\u5F97\u5230: {0}",e),PLIST_UNSUPPORTED_OBJECT:(e,t)=>d("\u4E0D\u652F\u6301\u7684\u5BF9\u8C61\u7C7B\u578B: 0x{0} (marker: 0x{1})",
e,t),PLIST_UNSUPPORTED_INTEGER:e=>d("\u4E0D\u652F\u6301\u7684\u6574\u6570\u957F\u5EA6: {0}",e),PLIST_LENGTH_TYPE:e=>d("\u671F\u671B\u957F\u5EA6\u6807\u8BB0\u4E3A\u6574\u6570\u7C7B\u578B\uFF0C\u5F97\u5230: 0x{0}",
e)},iL=e=>{try{if(typeof e=="string")return jo(e);let t=e instanceof Uint8Array?e:new Uint8Array(e);return String.fromCharCode(...t.subarray(0,8)).startsWith("bplist")?Yi(t):jo(new TextDecoder().
decode(t))}catch(t){if(!(t instanceof Qe))throw t;let n=oL[t.key];throw n?new Error(n(...t.parameters),{cause:t}):t}},be={build:_l,parse:iL}});var Tn=A(()=>{fb()});var Bl,Hl,sL,aL,cL,zl,qf=A(()=>{Tn();v();Bl=1024*1024,Hl=(e,t)=>{let n=e.getEntry(t);if(!n||n.uncompressedSize>Bl)throw new Error(d("\u5305\u5185\u5143\u6570\u636E\u7F3A\u5931\u6216\u8FC7\u5927\uFF1A{0}",
t));let r=[];e.extractSync(t,i=>r.push(i));let o=Data.combine(r).toUint8Array();if(!o)throw new Error(d("\u5305\u5185\u5143\u6570\u636E\u4E3A\u7A7A\uFF1A{0}",t));return be.parse(o)},
sL=`
import base64, io, json, os, struct, zipfile

class BoundedReader(io.BufferedReader):
    def read(self, size=-1):
        if size < 0:
            size = os.fstat(self.fileno()).st_size - self.tell()
        if not 0 <= size <= 16 * 1024 * 1024:
            raise ValueError("ZIP directory is too large")
        return super().read(size)

params = json.loads(os.environ["SCRIPTING_QUERY_PARAMETERS"])
with BoundedReader(io.FileIO(params["path"])) as source, zipfile.ZipFile(source) as archive:
    member = archive.getinfo(params["member"])
    if member.compress_type != 99 or member.flag_bits & 65 or not (
        0 < member.compress_size <= params["limit"]
        and member.file_size == params["size"]
    ):
        raise ValueError("Invalid Apple LZFSE member")
    source.seek(member.header_offset)
    header = source.read(30)
    flags, method = struct.unpack_from("<HH", header, 6)
    name_size, extra_size = struct.unpack_from("<HH", header, 26)
    name = member.filename.encode("utf-8" if flags & 2048 else "cp437")
    if header[:4] != b"PK\\x03\\x04" or method != 99 or flags & 65 or source.read(name_size) != name:
        raise ValueError("Invalid local ZIP header")
    source.seek(extra_size, os.SEEK_CUR)
    compressed = source.read(member.compress_size)
    if len(compressed) != member.compress_size:
        raise ValueError("Truncated Apple LZFSE member")
    print(json.dumps({"data": base64.b64encode(compressed).decode("ascii"), "crc": member.CRC}))
`,aL=e=>{let t=4294967295;for(let n of e){t^=n;for(let r=0;r<8;r++)t=t>>>1^(t&1?3988292384:0)}return(t^4294967295)>>>0},cL=async(e,t)=>{let n=e.getEntry(t)?.uncompressedSize;if(!n||
n>Bl)throw new Error(d("TestFlight \u5305\u5185 Plist \u7F3A\u5931\u6216\u8FC7\u5927\uFF1A{0}",t));let r=await Python.run(sL,{queryParameters:{path:e.path,member:t,size:n,limit:Bl}});
if(r.exitCode!==0)throw new Error(d("\u65E0\u6CD5\u8BFB\u53D6 TestFlight LZFSE Plist\uFF1A{0}",t));let{data:o,crc:i}=JSON.parse(r.output),s=Data.fromBase64String(o)?.decompressed(CompressionAlgorithm.
lzfse).toUint8Array();if(s?.length!==n||aL(s)!==i)throw new Error(d("TestFlight \u5305\u5185 Plist \u957F\u5EA6\u6216 CRC \u6821\u9A8C\u5931\u8D25\uFF1A{0}",t));return be.parse(s)},
zl=async(e,t)=>{if(typeof e.extractStream=="function"){let n=e.getEntry(t)?.uncompressedSize;if(!n||n>Bl)throw new Error(d("TestFlight \u5305\u5185 Plist \u7F3A\u5931\u6216\u8FC7\u5927\uFF1A{0}",
t));let r=[],o=0;for await(let s of e.extractStream(t)){if(o+=s.size,o>n)throw new Error(d("TestFlight \u5305\u5185 Plist \u957F\u5EA6\u65E0\u6548\uFF1A{0}",t));r.push(s)}if(o!==n)
throw new Error(d("TestFlight \u5305\u5185 Plist \u957F\u5EA6\u65E0\u6548\uFF1A{0}",t));let i=Data.combine(r).toUint8Array();if(!i)throw new Error(d("TestFlight \u5305\u5185 Plist \u4E3A\u7A7A\uFF1A{0}",
t));return be.parse(i)}try{return Hl(e,t)}catch{return cL(e,t)}}});var lL,Gl,Xi,jf,Zf,Yf,vr,mb,Ji,gb,ro=A(()=>{An();qf();qo();v();lL=e=>{try{return Hl(Archive.openForMode(e,"read"),"iTunesMetadata.plist")}catch{return}},Gl=e=>{let t=e?.betaExternalVersionIdentifier,
n=typeof t=="string"&&/^\d+$/.test(t)?Number(t):t;return typeof n=="number"&&Number.isSafeInteger(n)&&n>0||e?.tf===!0},Xi=e=>Gl(lL(e)),jf=e=>typeof e=="string"||typeof e=="number"?
String(e):void 0,Zf=async e=>{let t=e.getEntryPaths().find(n=>/^Payload\/[^/]+\.app\/(?:Contents\/)?Info\.plist$/.test(n));if(!t)throw new Error(d("TF \u5305\u7F3A\u5C11\u4E3B App \u7684 Info.plist"));
return{path:t,info:await zl(e,t)}},Yf=(e,t)=>({tf:!0,tfAppId:jf(t.itemId),externalVersionId:jf(t.externalVersionId),buildNumber:jf(e.CFBundleVersion)?.trim(),tfEnvironment:ab(e)}),
vr=e=>Hf({...e,id:e.tfAppId}),mb=async(e,t)=>{if(!t||!FileManager.existsSync(e))return!1;try{let n=Archive.openForMode(e,"read"),r=Hl(n,"iTunesMetadata.plist");return Gl(r)&&vr(Yf(
(await Zf(n)).info,r))===t}catch{return!1}},Ji=(e,t=ot(e))=>mb(t,ji(e)),gb=(e,t)=>mb(t,vr(e))});var Kl,Wl,Xf=A(()=>{v();Kl=e=>{let t=new Set;for(let n of e){let r=/^(Payload\/[^/\\\x00-\x1f]+\.app\/)(?:Contents\/)?Info\.plist$/.exec(n);r&&t.add(r[1])}if(t.size!==1)throw new Error(
d("\u672A\u627E\u5230\u552F\u4E00\u7684\u4E3B App"));return[...t][0]},Wl=(e,t)=>{let n=()=>new Error(d("SINF \u8DEF\u5F84\u6E05\u5355\u65E0\u6548\u6216\u4E3A\u7A7A"));if(!t||typeof t!=
"object"||Array.isArray(t))throw n();let r=new Set;for(let o of["SinfPaths","SinfReplicationPaths"]){let i=t[o];if(i!==void 0){if(!Array.isArray(i))throw n();for(let s of i){if(typeof s!=
"string"||!s.endsWith(".sinf")||/[\\\x00-\x1f]/.test(s)||s.split("/").some(a=>!a||a==="."||a===".."))throw n();r.add(e+s)}}}if(!r.size)throw n();return r}});var Qf,hb,Jf,em,yb,tm=A(()=>{Tn();qf();v();Xf();Qf=e=>{if(!e.trimStart().startsWith("<"))return Data.fromBase64String(e.replace(/\s/g,""));let t=be.parse(e),n=t.sinfs?.length===1?t.
sinfs[0].sinf:void 0;return typeof n=="string"?Data.fromBase64String(n.replace(/\s/g,"")):n instanceof Uint8Array?Data.fromUint8Array(n):null},hb=async(e,t,n,r)=>{t.has(n)&&await e.
removeEntry(n),await e.addFileEntry(n,r.size,(o,i)=>r.slice(o,o+i))},Jf=e=>Array.isArray(e)?e.filter(t=>t!=null).map(Jf):!e||typeof e!="object"?e:Object.fromEntries(Object.entries(
e).flatMap(([t,n])=>n==null?[]:[[t,Jf(n)]])),em=(e,t)=>{let n=t?.betaExternalVersionId,r=typeof n=="number"||typeof n=="string"&&/^\d+$/.test(n)?Number(n):0;return Jf({...t,...Number.
isSafeInteger(r)&&r>0?{betaExternalVersionIdentifier:r}:{},tf:!0,itemId:Number(e.id),externalVersionId:e.externalVersionId,bundleDisplayName:e.name,bundleShortVersionString:e.displayVersion,
softwareVersionBundleId:e.bundleId,softwareIcon57x57URL:e.icon??"",appleId:e.accountEmail})},yb=async(e,t,n)=>{let r=new Set(e.getEntryPaths()),o=Kl(r),i=`${o}SC_Info/Manifest.plis\
t`;if(!r.has(i))throw new Error(d("TestFlight \u5305\u7F3A\u5C11\u4E3B App \u7684 Manifest.plist"));let s=Wl(o,await zl(e,i)),a=Qf(n.sinf);if(!a?.size)throw new Error(d("TestFlight\
 \u4E0B\u8F7D\u54CD\u5E94\u7F3A\u5C11\u6709\u6548 SINF"));let c=Data.fromRawString(String(be.build(em(t,n.iTunesMetadata))));if(!c)throw new Error(d("\u65E0\u6CD5\u751F\u6210 TestFlight IPA \u5143\u6570\u636E"));
for(let l of s)await hb(e,r,l,a);await hb(e,r,"iTunesMetadata.plist",c)}});var nm,$l,rm=A(()=>{nm=require("scripting");An();ro();tm();v();$l=async(e,t,n,r)=>{let o=Ft(e),i=ot(e),s=Archive.openForMode(o,"update");if(e.tf){if(!t||"metadata"in t)throw new Error(
d("\u7F3A\u5C11 TestFlight \u4E0B\u8F7D\u6388\u6743"));if(await yb(s,e,t),n?.(),FileManager.existsSync(i))throw new Error(d("\u5DF2\u6709\u540C\u540D TestFlight IPA\uFF0C\u8BF7\u5148\u79FB\u8D70\u65E7\u6587\u4EF6"));
return FileManager.renameSync(o,i),r?.(),i}if(!t||!("metadata"in t))throw new Error(d("\u7F3A\u5C11\u6709\u6548\u7684\u5546\u5E97\u4E0B\u8F7D\u6388\u6743\uFF0C\u8BF7\u5220\u9664\u4EFB\u52A1\u540E\u91CD\u65B0\u4E0B\u8F7D"));
if(FileManager.existsSync(i)&&Xi(i))throw new Error(d("\u5DF2\u6709\u540C\u540D TestFlight IPA\uFF0C\u8BF7\u5148\u79FB\u8D70\u65E7\u6587\u4EF6"));let a=s.getEntryPaths(),c=a.find(f=>f.
includes("app/SC_Info/")&&f.endsWith(".supp"))?.replace("supp","sinf")?.replace(/\.v\d+(?=\.sinf$)/,"");if(!c)throw new Error("SC_Info not found in IPA");let l=Data.fromRawString(t.
metadata),p=nm.Path.join("iTunesMetadata.plist"),u=nm.Path.join(c);for(let[f,m]of[[p,l],[u,t.sinf]])a.includes(f)&&await s.removeEntry(f),await s.addFileEntry(f,m.size,(h,g)=>m.slice(
h,h+g));return FileManager.renameSync(o,i),i}});var om=A(()=>{Uf();Bf();sb();rm()});var ql,Qi,im,es,Dr=A(()=>{ql=e=>e==="software"||e==="mac-software"||e==="unknown",Qi=e=>{if(e==="software"||e==="iosSoftware")return"software";if(e==="mac-software")return"mac-soft\
ware"},im=e=>"id"in e,es="software,tvSoftware"});var am,dL,sm,pL,ts,jl=A(()=>{am=require("scripting");Ef();dL=ya?"ipa-tool-dev":"ipa-tool",sm=am.Path.join(FileManager.appGroupDocumentsDirectory,dL),pL=()=>(FileManager.existsSync(
sm)||FileManager.createDirectorySync(sm,!0),sm),ts=(...e)=>{let t=pL();return e.length?am.Path.join(t,...e):t}});var Ab={};Ko(Ab,{cleanupOrphanRows:()=>um,getAllAppsByIds:()=>pm,getDB:()=>et,putMeta:()=>dm,remove:()=>Yl});var cm,Sb,Er,lm,uL,Zl,bb,et,dm,wb,pm,Yl,um,xr=A(()=>{cm=require("scripting");
jl();xe();Sb=ts(Pl.apps),Er=G.appDatabase,lm="id,name,version,bundle_id,icon,account_email,tf_identity",Zl=null,bb=()=>uL??=SQLite.open(Sb,{foreignKeysEnabled:!1,readonly:!1,label:null,
busyMode:"immediateError",journalMode:"default",maximumReaderCount:3}),et=()=>(Zl||(Zl=Promise.try(async()=>{let e=bb();await e.execute("DROP TABLE IF EXISTS db_apps_testflight_mat\
erials");let t=await e.fetchAll(`PRAGMA table_info(${Er})`);return t.length&&t.map(n=>n.name).join(",")!==lm&&await e.execute(`DROP TABLE ${Er}`),await e.execute(`CREATE TABLE IF N\
OT EXISTS ${Er} (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        version TEXT NOT NULL,
        bundle_id TEXT,
        icon TEXT,
        account_email TEXT,
        tf_identity TEXT
      )`),e})),Zl),dm=async(e,t,n,r,o,i,s,a)=>{let c=await et();a&&!a()||await c.execute(`INSERT INTO ${Er} (id, name, version, bundle_id, icon, account_email, tf_identity)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, version = excluded.version,
     bundle_id = excluded.bundle_id, icon = excluded.icon,
     account_email = COALESCE(excluded.account_email, account_email),
     tf_identity = COALESCE(excluded.tf_identity, tf_identity)`,[e,t,n,r,o??null,i??null,s??null])},wb=(e,t,n=!1)=>{let r=t.map(()=>"?").join(","),o=n?" AND (SELECT group_concat(na\
me) FROM (SELECT name FROM pragma_table_info(?) ORDER BY cid)) = ?":"";return e.fetchAll(`SELECT ${lm} FROM ${Er} WHERE id IN (${r})${o}`,n?[...t,Er,lm]:t)},pm=async(e,t=!1)=>{if(e.
length===0)return{};let n=()=>et().then(i=>wb(i,e)),r=t&&!Zl&&FileManager.existsSync(Sb)?await Promise.try(()=>wb(bb(),e,!0)).catch(n):await n(),o={};for(let i of r)o[i.id]={name:i.
name,version:i.version,bundle_id:i.bundle_id,icon:i.icon,account_email:i.account_email,tf_identity:i.tf_identity};return o},Yl=async e=>{await(await et()).execute(`DELETE FROM ${Er}\
 WHERE id = ?`,[e])},um=async(e,t=[])=>{let n=await et(),r=new Set(t),o=await n.fetchAll(`SELECT id FROM ${Er}`),i=cm.Path.join(FileManager.documentsDirectory,e);for(let s of o){if(r.
has(s.id))continue;let a=cm.Path.join(i,`${s.id}.ipa`);FileManager.existsSync(a)||await n.execute(`DELETE FROM ${Er} WHERE id = ?`,[s.id])}}});var Xl,fm,Cb,Rb,vb,Tb,Db,Eb,fL,xb,kb,oo,mL,gL,Ib,Pb,Jl,mm=A(()=>{xe();Dr();xr();Xl=G.appCardCache,fm=1,Cb=["name","icon","category","price"],Rb=["size","averageUserRating","userRat\
ingCount"],vb=new Set(["format","id","lookupKind",...Cb,...Rb]),Tb=null,Db=e=>e.trim().toUpperCase(),Eb=(e,t)=>{let n={id:e};for(let r of Cb){let o=t[r];typeof o=="string"&&o.trim()&&
(n[r]=o)}for(let r of Rb){let o=t[r];typeof o=="number"&&Number.isFinite(o)&&(r!=="size"||o>0)&&(n[r]=o)}return ql(t.lookupKind)&&(n.lookupKind=t.lookupKind),n},fL=(e,t)=>{try{let n=JSON.
parse(t);return n?.format!==fm||n.id!==e||Object.keys(n).some(r=>!vb.has(r))?void 0:Eb(e,n)}catch{return}},xb=()=>Tb??=et().then(e=>e.execute(`CREATE TABLE IF NOT EXISTS ${Xl} (
  app_id TEXT NOT NULL,
  country TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (app_id, country)
)`)).catch(e=>{throw Tb=null,e}),kb=async(e,t)=>{let n=new Map;if(!e.length||!t.trim())return n;await xb();let o=await(await et()).fetchAll(`SELECT app_id, data FROM ${Xl}
      WHERE country = ? AND app_id IN (SELECT value FROM json_each(?))`,[Db(t),JSON.stringify(e)]);for(let i of o){let s=fL(i.app_id,i.data);s&&n.set(s.id,s)}return n},oo=`${Xl}.da\
ta`,mL=Array.from(vb,e=>`'${e}'`).join(", "),gL=`SELECT json_group_object(key, value) FROM json_each(excluded.data)
  WHERE json_extract(${oo}, '$.' || key) IS NULL
    OR (key = 'lookupKind' AND json_extract(${oo}, '$.lookupKind') = 'unknown'
      AND value IN ('software', 'mac-software'))`,Ib=`CASE
  WHEN NOT json_valid(${oo}) THEN excluded.data
  WHEN json_extract(${oo}, '$.format') IS NOT ${fm}
    OR json_extract(${oo}, '$.id') IS NOT excluded.app_id
    OR EXISTS (SELECT 1 FROM json_each(${oo}) WHERE key NOT IN (${mL}))
    THEN excluded.data
  ELSE json_patch(${oo}, (${gL}))
END`,Pb=`INSERT INTO ${Xl} (app_id, country, data, updated_at)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(app_id, country) DO UPDATE SET data = ${Ib}, updated_at = excluded.updated_at
  WHERE ${oo} IS NOT ${Ib}`,Jl=async(e,t,n)=>{let r=Db(t);if(!e.length||!r)return;await xb();let o=await et(),i=Date.now(),s=e.map(a=>({sql:Pb,args:[a.id,r,JSON.stringify({format:fm,
...Eb(a.id,a)}),i]}));n?.throwIfAborted(),s.length===1?await o.execute(Pb,s[0].args):await o.transaction(s)}});var gm,Fb,Lb,hm=A(()=>{gm=["pearl","ice","violet","mint","sand","rose"],Fb=e=>gm.some(t=>t===e),Lb=e=>{let t=new Map(gm.map(n=>[n,0]));for(let{cardColor:n}of e)n&&t.set(n,(t.get(n)??
0)+1);return gm.reduce((n,r)=>t.get(r)<t.get(n)?r:n)}});var $t,Ql=A(()=>{xe();$t=()=>{let e=G.appleStoreMac,t=Storage.get(e);if(t)return t;let n=Array.from({length:6},()=>Math.floor(Math.random()*256).toString(16).padStart(2,"0")).join(
"").toUpperCase();return Storage.set(e,n),n}});var Vn,va,Nb,ym,wm,kr=A(()=>{Vn={"user-agent":"Configurator/2.21 (Macintosh; OS X 15.2; 24C5089c) AppleWebKit/0620.1.16.11.6","content-type":"application/x-www-form-urlencoded"},va=
{...Vn,"content-type":"application/x-apple-plist",Accept:"*/*","Accept-Language":"zh-Hans-SG","X-Apple-Tz":"28800","X-Apple-Client-Application":"com.apple.TestFlight","X-Apple-Prod\
uct-Type":"Mac16,12"},Nb={...va,"user-agent":"MacAppStore/3.0 com.apple.TestFlight/4.4.0 (Macintosh; OS X 27.2; 26B123) AppleWebKit/2625.2.8.11.9 AMS/1 (dt:1)"},ym=e=>({Accept:"app\
lication/json","Content-Type":"application/json","Accept-Language":"en-US","User-Agent":e.userAgent,"X-Apple-Store-Front":e.storeFrontIdentifier,[e.deviceModel.startsWith("Mac")?"X\
-Apple-Device-Model":"X-Apple-TA-Device"]:e.deviceModel}),wm=e=>e.filter(t=>t.domain===".apple.com"&&t.path==="/"&&(!t.expiresDate||t.expiresDate.getTime()>Date.now())).map(t=>`${t.
name}=${t.value}`).join("; ")||void 0});var hL,Ob,Sm,yL,bm,Mb=A(()=>{xe();hL=50,Ob=(e,t)=>Crypto.md5(Data.fromRawString(`${e}\0${t}`)).toHexString(),Sm=class{get(t,n){return(Storage.get(G.sapSignCache)??{})[Ob(t,n)]??null}set(t,n,r){
let o=Storage.get(G.sapSignCache)??{};for(o[Ob(t,n)]=r;Object.keys(o).length>hL;)delete o[Object.keys(o)[0]];Storage.set(G.sapSignCache,o)}},yL=new Sm,bm=yL});var _b,Vb,Ub,io,ns=A(()=>{_b=require("scripting"),Vb=()=>`${_b.Script.directory}/resources`,Ub=e=>FileManager.readAsDataSync(`${Vb()}/${e}`),io=async()=>Vb()});var rs,Am,Bb,wL,Zo,Hb,Da=A(()=>{v();ns();Bb=!1,wL=async()=>{let e=new HttpServer,t=new WebViewController({ephemeral:!0,settings:{inactiveSchedulingPolicy:"none"}}),n=!1,r=()=>{if(!n){
n=!0,rs=void 0,Am=void 0;try{t.dispose()}catch{}try{e.stop()}catch{}}};Am=r;let o=async i=>{let s;try{return await Promise.race([i,new Promise((a,c)=>{s=setTimeout(()=>c(new Error(
d("\u8BA1\u7B97\u5F15\u64CE\u54CD\u5E94\u8D85\u65F6"))),2e4)})])}finally{s!==void 0&&clearTimeout(s)}};try{let i=`${await io()}/web-sap-signer/runtime`;if(n)throw new Error(d("\u8BA1\u7B97\u5F15\u64CE\
\u5DF2\u5173\u95ED"));e.listenAddressIPv4="127.0.0.1";for(let s of["apple-auth-bridge.mjs","apple-auth.mjs"])e.registerAsyncHandler(`/${s}`,async()=>HttpResponse.raw(200,"OK",{headers:{
"Content-Type":"text/javascript","Cache-Control":"no-store"},body:await FileManager.readAsData(`${i}/${s}`)}));if(e.registerFile("/apple-auth.wasm",`${i}/apple-auth.wasm`),e.registerAsyncHandler(
"/",async()=>HttpResponse.ok(HttpResponseBody.html("<!doctype html><meta charset=utf-8>"))),e.start({port:0,forceIPv4:!0,maxRequestBodySize:1024}))throw new Error(d("\u65E0\u6CD5\u542F\u52A8\u8BA1\u7B97\u5F15\u64CE"));
if(!await o(t.loadURL(`http://127.0.0.1:${e.port}/`)))throw new Error(d("\u65E0\u6CD5\u52A0\u8F7D\u8BA1\u7B97\u5F15\u64CE"));await o(t.callAsyncJavaScript("window.auth = await (awa\
it import('/apple-auth-bridge.mjs')).open(); return true;"))}catch(i){throw r(),i}return{get closed(){return n},call:async(i,s=[])=>{if(n)throw new Error(d("\u8BA1\u7B97\u5F15\u64CE\u5DF2\u5173\u95ED"));
let a=await o(t.callAsyncJavaScript(`
        if (!window.auth) throw new Error("WASM runtime is unavailable")
        try { return { ok: true, value: window.auth[method](...args) ?? null } }
        catch (error) { return { ok: false, error: error instanceof Error ? error.message : String(error) } }
      `,{method:i,args:s})).catch(c=>{throw r(),c});if(!a.ok)throw new Error(a.error);return a.value}}},Zo=()=>{if(Bb)return Promise.reject(new Error(d("\u8BA1\u7B97\u5F15\u64CE\u5DF2\u5173\u95ED")));
if(!rs){let e=wL();rs=e,e.catch(()=>{rs===e&&(rs=void 0)})}return rs},Hb=()=>{Bb=!0,Am?.()}});var zb,vt,$e,Un=A(()=>{zb=require("scripting"),vt=class extends Error{constructor(n,r,o){super(r);this.status=n;this.retryAfter=o}status;retryAfter},$e=async(e,{maxStatus:t=307,...n}={})=>{
let r=await(0,zb.fetch)(e,n);if(r.status>=200&&r.status<=t)return r;let o=r.statusText?` ${r.statusText}`:"";throw new vt(r.status,`HTTP ${r.status}${o}: ${e}`,r.headers.get("retry\
-after"))}});var ed=A(()=>{Un();Ql()});var Gb,SL,bL,os,Kb,Ea,Wb,$b,xa,td,AL,ka,nd,TL,Tm=A(()=>{Gb=e=>{if(e.length!==4)throw new Error("DMAP tag must contain 4 characters");for(let t of e){let n=t.charCodeAt(0);if(n<32||
n>126)throw new Error(`DMAP tag contains an invalid character: ${e}`)}},SL=e=>{if(!Number.isInteger(e)||e<0||e>4294967295)throw new RangeError(`DMAP integer is outside uint32: ${e}`)},
bL=e=>new Uint8Array(e),os=(e,t)=>{Gb(e);let n=t??new Uint8Array,r=new Uint8Array(8+n.length);for(let i=0;i<4;i+=1)r[i]=e.charCodeAt(i);let o=n.length;return r[4]=o>>>24&255,r[5]=o>>>
16&255,r[6]=o>>>8&255,r[7]=o&255,r.set(n,8),r},Kb=(e,t)=>{if(!Number.isInteger(t)||t<0||t>255)throw new RangeError(`DMAP integer is outside uint8: ${t}`);return os(e,new Uint8Array(
[t]))},Ea=(e,t)=>(SL(t),os(e,new Uint8Array([t>>>24&255,t>>>16&255,t>>>8&255,t&255]))),Wb=(e,t)=>{let n=Data.fromRawString(t);if(!n)throw new Error("DMAP string cannot be converted\
 to Data");let r=n.toUint8Array();if(!r)throw new Error("DMAP string cannot be converted to bytes");return os(e,r)},$b=(...e)=>{let t=e.reduce((o,i)=>o+i.length,0),n=new Uint8Array(
t),r=0;for(let o of e)n.set(o,r),r+=o.length;return n},xa=e=>{let t=Data.fromArrayBuffer(e.slice().buffer);if(!t)throw new Error("DMAP payload cannot be converted to Data");return t.
toRawString()??""},td=(e,t)=>{if(e.length===4)return e[0]*16777216+e[1]*65536+e[2]*256+e[3];if(e.length===8)return AL(e,t);throw new Error(`DMAP tag ${t} has invalid integer length\
 ${e.length}`)},AL=(e,t)=>{if(e.length!==8)throw new Error(`DMAP tag ${t} has invalid uint64 length ${e.length}`);let n=0;for(let r of e)if(n=n*256+r,n>Number.MAX_SAFE_INTEGER)throw new Error(
`DMAP tag ${t} exceeds JavaScript safe integer range`);return n},ka=(e,t,n=0)=>{if(n>16)throw new Error("DMAP nesting is too deep");for(let r=0;r<e.length;){if(e.length-r<8)throw new Error(
`truncated DMAP tag header at byte ${r}`);let o=String.fromCharCode(e[r],e[r+1],e[r+2],e[r+3]);try{Gb(o)}catch{throw new Error(`invalid DMAP tag at byte ${r}`)}let i=e[r+4]*16777216+
e[r+5]*65536+e[r+6]*256+e[r+7],s=r+8,a=s+i;if(a>e.length)throw new Error(`DMAP tag ${o} exceeds remaining response length`);let c={name:o,payload:bL(e.slice(s,a))};t(c),TL.has(o)&&
ka(c.payload,t,n+1),r=a}},nd=(e,t)=>{let n;return ka(e,r=>{n!==void 0||r.name!==t||(n=td(r.payload,t))}),n},TL=new Set(["adbs","adsr","aply","avdb","mbcl","mccr","mcty","mdcl","mlc\
l","mlit","mlog","msrv","mupd"])});var IL,qb,PL,Im,jb=A(()=>{xe();IL=50,qb=(e,t)=>`${e}:${t}`,PL={get(e,t){return(Storage.get(G.kbsyncCache)??{})[qb(e,t)]??null},set(e,t,n){let r=Storage.get(G.kbsyncCache)??{};for(r[qb(
e,t)]=n;Object.keys(r).length>IL;)delete r[Object.keys(r)[0]];Storage.set(G.kbsyncCache,r)}},Im=PL});var Zb,CL,Fa,Yb=A(()=>{jb();Da();v();Zb=Promise.resolve(),CL=async(e,t,n)=>{let r=n?Im.get(e,t):null;if(r!==null)return r;let i=await(await Zo()).call("kbsync",[t,e]);if(!i)throw new Error(
d("\u4E0B\u8F7D\u521D\u59CB\u5316\u8FD4\u56DE\u7684 kbsync \u4E3A\u7A7A"));return n&&Im.set(e,t,i),i},Fa=async(e,t,n={})=>{if(typeof e!="string"||typeof t!="string")throw new TypeError(
d("GUID \u548C DSID \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32"));let r=e.trim().replace(/:/g,"").toUpperCase(),o=t.trim();if(!/^[0-9A-F]{12}$/.test(r))throw new TypeError(d("GUID \u5FC5\u987B\u4E3A 6 \
\u5B57\u8282\u5341\u516D\u8FDB\u5236\u8BBE\u5907\u6807\u8BC6"));if(!/^[0-9]{1,20}$/.test(o))throw new TypeError(d("DSID \u5FC5\u987B\u4E3A\u975E\u96F6 uint64 \u5341\u8FDB\u5236\u5B57\u7B26\u4E32"));
let i=BigInt(o);if(i===0n||i>0xffffffffffffffffn)throw new TypeError(d("DSID \u5FC5\u987B\u4E3A\u975E\u96F6 uint64 \u5341\u8FDB\u5236\u5B57\u7B26\u4E32"));let s=n.useCache===!0,a=Zb.
then(()=>CL(r,String(i),s));return Zb=a.catch(()=>{}),a}});var Xb,Jb,Pm,Qb,Cm,Rm,eA=A(()=>{v();Da();Xb=Promise.resolve(),Jb=()=>new Error(d("\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u72B6\u6001\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u9A8C\u8BC1")),
Pm=(e,t)=>{let n=t();if(!n)return null;if(n.version!==1||n.guid!==e.guid||n.hostUUID!==e.hostUUID||n.filesystem?.hostUUID!==e.hostUUID)throw Jb();let{hardware:r,profile:o}=n.filesystem;
if(typeof r!="string"||!r||typeof o!="string"||!o)throw Jb();return{hardware:r,profile:o}},Qb=(e,t)=>new Promise((n,r)=>{t?.throwIfAborted();let o=()=>{t?.removeEventListener("abor\
t",o),r(t?.reason)};t?.addEventListener("abort",o);let i=Xb.then(async()=>{t?.removeEventListener("abort",o),t?.throwIfAborted();let s=await e();return t?.throwIfAborted(),s});Xb=i.
catch(()=>{}),i.then(n,r)}),Cm=(e,t,n)=>Qb(async()=>{if(!Pm(e,t))return null;let r=await Zo();n?.throwIfAborted();let o=Pm(e,t);if(!o)return null;let{hardware:i,profile:s}=o;return r.
call("amdHeaders",[i,s])},n),Rm=(e,t,n,r,o,i)=>Qb(async()=>{let s=await Zo();i?.throwIfAborted();let a=Pm(e,t)?.hardware??null,c,l;try{let p=await s.call("amdBegin",[n,a]);c=p.hardware,
i?.throwIfAborted();let u=await r(p.request);i?.throwIfAborted(),l=await s.call("amdFinish",[c,u.settingInfoBase64,u.transportKeyBase64])}catch(p){throw await s.call("amdClose").catch(
()=>{}),p}i?.throwIfAborted(),o({version:1,...e,filesystem:{hostUUID:e.hostUUID,hardware:c,profile:l}})},i)});var RL,tA,vL,La,DL,nA,Na=A(()=>{Mb();Da();ed();Un();Tn();v();Tm();Yb();eA();RL=e=>{let t=typeof e=="string"?Data.fromRawString(e):e instanceof Uint8Array?Data.fromUint8Array(e):e;if(!t)
throw new Error(d("SAP \u7B7E\u540D body \u4E0D\u80FD\u4E3A\u7A7A"));return t.toBase64String()},tA=async(e,t)=>{let n=await $e(e,{method:t===void 0?"GET":"POST",headers:{"User-Agen\
t":"Configurator/2.17 (Macintosh; OS X 15.2; 24C5089c) AppleWebKit/0620.1.16.11.6","Content-Type":"application/x-plist"},body:t===void 0?void 0:String(be.build({"sign-sap-setup-buf\
fer":Data.fromBase64String(t).toUint8Array()})),timeout:30,maxStatus:200,handleRedirect:async()=>null}),o=be.parse(await n.arrayBuffer())?.[t===void 0?"sign-sap-setup-cert":"sign-s\
ap-setup-buffer"],i=typeof o=="string"?o.replace(/\s/g,""):o instanceof Uint8Array&&o.length?Data.fromUint8Array(o)?.toBase64String():void 0;if(!i||!/^[A-Za-z0-9+/]+={0,2}$/.test(i))
throw new Error(d("SAP \u63E1\u624B\u54CD\u5E94\u4E0D\u5B8C\u6574"));return i},vL=async()=>{let e=await Zo(),t=await tA("https://s.mzstatic.com/sap/setupCert.plist"),n=await e.call(
"sapBegin",[t]);try{let r=await tA("https://fpinit.itunes.apple.com/v1/signSapSetup/legacy",n.request);return await e.call("sapFinish",[n.id,r]),{runtime:e,id:n.id}}catch(r){throw await e.
call("sapClose",[n.id]).catch(()=>{}),r}},La=class e{guid;useCache;context;queue=Promise.resolve();closing;constructor(t,n){if(!t.trim())throw new TypeError(d("guid \u4E0D\u80FD\u4E3A\u7A7A"));
this.guid=t,this.useCache=n.useCache===!0}static initialize(t=$t(),n={}){return new e(t,n)}async signNow(t){let n=this.useCache?bm.get(this.guid,t):null;if(n!==null)return n;(!this.
context||this.context.runtime.closed)&&(this.context=await vL());let{runtime:r,id:o}=this.context,i=await r.call("sapSign",[o,t]);return this.useCache&&bm.set(this.guid,t,i),i}sign(t){
if(this.closing)return Promise.reject(new Error(d("SAP \u7B7E\u540D\u4F1A\u8BDD\u5DF2\u5173\u95ED")));let n=RL(t),r=this.queue.then(()=>this.signNow(n));return this.queue=r.catch(()=>{}),
r}close(){return this.closing??=this.queue.then(async()=>{let t=this.context;t&&await t.runtime.call("sapClose",[t.id]).catch(()=>{})}),this.closing}},DL=async(e,t=!1,n=$t())=>{let r=La.
initialize(n,{useCache:t});try{return await r.sign(e)}finally{await r.close()}},nA=DL});var rA,EL,Yo,oA,iA,vm,rd,sA,aA=A(()=>{xe();v();rA=G.appleStoreAmdState,EL=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,Yo=()=>new Error(d("\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u72B6\u6001\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u9A8C\u8BC1")),
oA=()=>{let e=Keychain.get(rA);if(!e)return null;try{let t=JSON.parse(e);if(t.version!==1||!/^[0-9A-F]{12}$/.test(t.guid)||!EL.test(t.hostUUID)||t.filesystem?.hostUUID!==t.hostUUID)
throw Yo();return t}catch{throw Yo()}},iA=e=>Storage.get(G.appleStoreMac)===e,vm=(e,t=!1)=>{if(!iA(e))throw Yo();let n=oA();if(n?.guid===e)return{guid:e,hostUUID:n.hostUUID};if(n||
!t)throw Yo();return{guid:e,hostUUID:UUID.string().toLowerCase()}},rd=e=>{if(!iA(e.guid))throw Yo();let t=oA();if(t&&(t.guid!==e.guid||t.hostUUID!==e.hostUUID))throw Yo();return t},
sA=(e,t)=>{if(rd(e),t.version!==1||t.guid!==e.guid||t.hostUUID!==e.hostUUID||t.filesystem?.hostUUID!==e.hostUUID)throw Yo();if(!Keychain.set(rA,JSON.stringify(t)))throw new Error(d(
"\u65E0\u6CD5\u4FDD\u5B58\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u72B6\u6001"))}});var cA,xL,lA,dA,pA,Dm=A(()=>{Tn();Na();aA();kr();an();Un();v();cA=e=>{let t=typeof e=="string"?e.replace(/\s/g,""):e instanceof Uint8Array?Data.fromUint8Array(e)?.toBase64String():
void 0;if(!t||!/^[A-Za-z0-9+/]+={0,2}$/.test(t))throw new le(d("\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u54CD\u5E94\u4E0D\u5B8C\u6574"));return t},xL=async(e,t,n,r)=>{r?.throwIfAborted();
let o=await $e("https://auth.itunes.apple.com/auth/v1/otp/1.5/finish",{method:"POST",body:String(be.build({clientData:t,guid:e})),headers:n,timeout:30,signal:r,handleRedirect:async()=>null});
if(o.status!==200)throw new le(d("\u5546\u5E97\u767B\u5F55\u8BF7\u6C42\u5931\u8D25\uFF08HTTP {0}\uFF09",o.status));let i=be.parse(await o.arrayBuffer());return{settingInfoBase64:cA(
i?.settingInfo),transportKeyBase64:cA(i?.transportKey)}},lA=async(e,t)=>{let n=()=>rd(e);if(!n())return null;let r=await Cm(e,n,t);if(!r||!n())throw new Error(d("\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u72B6\u6001\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u9A8C\
\u8BC1"));return r},dA=async(e,t,n)=>{if(!/^https:\/\/(?:downloaddispatch|p\d+-buy)\.itunes\.apple\.com\/WebObjects\/DownloadDispatch\.woa\/wa\/ent\/download\/?(?:\?|$)/i.test(e))return;
let r=await lA(vm(t),n);if(!r)throw new sn(d("\u5546\u5E97\u8BBE\u5907\u5C1A\u672A\u9A8C\u8BC1\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"));return r},pA=async(e,t,n=va,r)=>{let o=vm(e,!0),
i=()=>rd(o),s=()=>lA(o,r),a=await t(s);if(r?.throwIfAborted(),a.headers.get("x-apple-amd-action")==="SP"){let c=a.headers.get("x-apple-amd-data");if(!c)throw new le(d("\u5546\u5E97\u8BBE\u5907\u9A8C\u8BC1\u7F3A\u5C11\u6311\u6218\u53C2\u6570"));
await Rm(o,i,c,l=>xL(e,l,n,r),l=>sA(o,l),r),a=await t(s)}if(a.headers.get("x-apple-amd-action"))throw new le(d("\u5546\u5E97\u8981\u6C42\u989D\u5916\u8BBE\u5907\u9A8C\u8BC1\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"));
return a}});var od,Em=A(()=>{Tn();Na();kr();an();Un();Dm();v();od=async({appleId:e,password:t,code:n},{guid:r,useSignatureCache:o=!1,headers:i=va,signal:s})=>{s?.throwIfAborted();let a=String(
be.build({appleId:e,password:`${t}${n??""}`,guid:r,createSession:!0,credentialSource:2,isSilentAuthentication:!1,rmp:"0",passwordSettings:{free:"always",paid:"always"}})),c=!1,l=await pA(
r,async p=>{s?.throwIfAborted();let u=await nA(a,o,r);s?.throwIfAborted();let f=await p();s?.throwIfAborted(),c=!!f?.["X-Apple-AMD"]&&!!f?.["X-Apple-AMD-M"];let m=await $e("https:/\
/auth.itunes.apple.com/auth/v1/native",{method:"POST",body:a,headers:{...i,...f,"X-Apple-ActionSignature":u},timeout:30,signal:s,handleRedirect:async()=>null});if(m.status!==200)throw new le(
d("\u5546\u5E97\u767B\u5F55\u8BF7\u6C42\u5931\u8D25\uFF08HTTP {0}\uFF09",m.status));return m},i,s);return{response:l,parsed:be.parse(await l.arrayBuffer()),hasAmd:c}}});var uA,fA,ze,is,kL,mA,id,dt,In,xm,FL,sd,cn,ht,Oa,Lt=A(()=>{xe();v();hm();an();uA=G.appleStoreAccounts,fA=0,ze=()=>fA,is=()=>{fA++},kL=new Set(["account","username","password","last\
Login","storefrontId","cardColor","Cookie","dsPersonId","passwordToken"]),mA=e=>!!e&&typeof e=="object"&&!Array.isArray(e),id=e=>typeof e=="string"&&!!e.trim(),dt=e=>e.trim().toLowerCase(),
In=e=>e.split("-",1)[0],xm=e=>typeof e=="string"&&/^\d+(?:-\d+(?:,\d+)?)?$/.test(e),FL=e=>mA(e)&&Object.keys(e).every(t=>kL.has(t))&&id(e.account)&&id(e.username)&&id(e.password)&&
id(e.lastLogin)&&xm(e.storefrontId)&&Fb(e.cardColor)&&(e.Cookie===void 0||typeof e.Cookie=="string")&&(e.passwordToken===void 0||typeof e.passwordToken=="string")&&(e.dsPersonId===
void 0||typeof e.dsPersonId=="string"&&/^[1-9]\d{0,19}$/.test(e.dsPersonId)&&BigInt(e.dsPersonId)<=0xffffffffffffffffn),sd=e=>!mA(e)||Object.keys(e).length!==2||!Array.isArray(e.accounts)||
!e.accounts.every(FL)?!1:new Set(e.accounts.map(t=>dt(t.account))).size===e.accounts.length&&(e.currentAccountId===null||e.accounts.some(t=>t.account===e.currentAccountId)),cn=()=>{
let e=Storage.get(uA);return sd(e)?e:{accounts:[],currentAccountId:null}},ht=({accounts:e,currentAccountId:t}=cn())=>e.find(n=>n.account===t),Oa=e=>{if(!sd(e)||!Storage.set(uA,e))throw new le(
d("\u65E0\u6CD5\u4FDD\u5B58 Apple \u8D26\u53F7\uFF0C\u8BF7\u91CD\u8BD5"))}});var km,ad,cd,Jn,hA,LL,gA,je,ss=A(()=>{xe();Re();hm();Uf();Ql();kr();an();Em();Lt();v();km=0,ad=new Set,cd=()=>d("\u8BF7\u5220\u9664\u8BE5\u8D26\u53F7\u540E\u91CD\u65B0\u767B\u5F55"),
Jn=()=>new le(d("\u274CApple \u8D26\u53F7\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C")),hA=()=>{km++,is()},LL=(e,t)=>{let n=Object.hasOwn(e,"failureType");if(!e.accountInfo&&
!n&&!e.customerMessage)throw new le(d("\u274C\u8D26\u53F7\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11 Apple ID\uFF09\u3002{0}\u3002",cd()));if(e.accountInfo&&!n)return;
let r=El(e,t),o=d("\u767B\u5F55\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u8D26\u53F7\u4FE1\u606F\u540E\u91CD\u8BD5");throw!t.code&&[e.failureType,e.customerMessage].some(i=>typeof i=="s\
tring"&&i.includes("MZFinance.BadLogin.Configurator_message"))?new Wo(o,r):new le(o,r)},gA=async(e,t,n)=>{let{response:r,parsed:o}=await od(e,{guid:t,useSignatureCache:q.experimental.
sapSignCache,signal:n});n?.throwIfAborted();let i=o??{};LL(i,e);let s=i.accountInfo?.appleId?.trim();if(!s)throw new le(d("\u274CApple \u8FD4\u56DE\u7684\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11 Apple ID\uFF09\u3002{0}\u3002",
cd()));return{response:r,parsed:i,account:s}},je=class{static async#e(t,n,r){let{response:o,parsed:i,account:s}=await gA(t,n,r),a=o.headers.get("x-set-apple-store-front")??o.headers.
get("x-apple-request-store-front");if(!xm(a))throw new le(d("\u274CApple \u8FD4\u56DE\u7684\u767B\u5F55\u4FE1\u606F\u4E0D\u5B8C\u6574\uFF08\u7F3A\u5C11\u5546\u5E97\u5730\u533A\uFF09\u3002{0}\u3002",
cd()));let c=i.dsPersonId??i.dsId??i.accountInfo?.dsPersonId,{firstName:l,lastName:p}=i.accountInfo?.address??{};return{account:s,password:t.password,storefrontId:a,username:rb(l,p)||
s,lastLogin:new Date().toLocaleString("zh-CN"),dsPersonId:c===void 0?void 0:String(c),passwordToken:i.passwordToken,Cookie:wm(o.cookies)}}static async login(t){if(!t){let p=ht();if(!p)
throw new le(d("\u274C\u672A\u767B\u5F55, \u8BF7\u5148\u767B\u5F55"));return p}let n=ze(),r=dt(t.appleId);if(ad.has(r))throw Jn();let o=$t(),i=await this.#e(t,o);if(n!==ze()||Storage.
get(G.appleStoreMac)!==o||dt(i.account)!==r)throw Jn();let s=cn(),a=s.accounts.findIndex(p=>dt(p.account)===dt(i.account)),c={...i,account:s.accounts[a]?.account??i.account,cardColor:s.
accounts[a]?.cardColor??Lb(s.accounts)},l=[...s.accounts];return a<0?l.push(c):l[a]=c,Oa({accounts:l,currentAccountId:c.account}),is(),c}static assertActiveAccount(t,n=ze()){if(n!==
ze()||t!==void 0&&ht()?.account!==t)throw Jn()}static switchSession(t){let n=cn();if(n.currentAccountId!==t){if(t!==null&&!n.accounts.some(r=>r.account===t))throw new le(d("\u274C\u672C\u5730\u767B\u5F55\u4FE1\u606F\
\u4E0D\u5B8C\u6574\uFF08\u627E\u4E0D\u5230\u5DF2\u4FDD\u5B58\u7684\u767B\u5F55\u4F1A\u8BDD\uFF09\u3002{0}\u3002",cd()));Oa({...n,currentAccountId:t}),is()}}static async removeSession(t,n){
let r=dt(t);if(ad.has(r))throw Jn();let o=km;is(),ad.add(r);try{if(await n(),o!==km)throw Jn();let i=cn(),s=i.accounts.filter(c=>c.account!==t);if(s.length===i.accounts.length)return;
let a=i.currentAccountId===t?s[0]?.account??null:i.currentAccountId;Oa({accounts:s,currentAccountId:a}),is()}finally{ad.delete(r)}}static async fetchFreshCookie(t,n,r=ze()){let o=ht();
if(o?.account!==t||r!==ze())throw Jn();let i=$t(),{account:s,response:a}=await gA({appleId:o.account,password:o.password},i,n);if(this.assertActiveAccount(t,r),Storage.get(G.appleStoreMac)!==
i)throw Jn();if(dt(s)!==dt(o.account))throw new le(d("\u274C\u5237\u65B0 Cookie \u7684\u8D26\u53F7\u4E0E\u5F53\u524D\u8D26\u53F7\u4E0D\u4E00\u81F4"));let c=wm(a.cookies);if(!c)throw new le(
d("\u5546\u5E97\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"));return c}static async refreshCookie(t,n){n?.throwIfAborted(),this.assertActiveAccount(t);let r=ht();
if(!r)throw new le(d("\u274C\u672A\u767B\u5F55,\u5237\u65B0Cookie\u5931\u8D25,\u8BF7\u91CD\u65B0\u767B\u5F55"));let o=ze(),i=$t(),s=await this.#e({appleId:r.account,password:r.password},
i,n);if(n?.throwIfAborted(),o!==ze()||Storage.get(G.appleStoreMac)!==i)throw Jn();if(dt(s.account)!==dt(r.account))throw new le(d("\u274C\u5237\u65B0 Cookie \u7684\u8D26\u53F7\u4E0E\u5F53\u524D\u8D26\u53F7\u4E0D\u4E00\u81F4"));
if(!s.Cookie)throw new le(d("\u5546\u5E97\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"));let a=cn(),c=ht(a);if(!c||c.account!==r.account)throw Jn();if(c.Cookie!==
r.Cookie||c.password!==r.password)return c;let l={...c,Cookie:s.Cookie,passwordToken:s.passwordToken,dsPersonId:s.dsPersonId,storefrontId:s.storefrontId};return Oa({...a,accounts:a.
accounts.map(p=>p.account===l.account?l:p)}),l}}});var Ma,Xo,yA,NL,OL,ML,bA,ld,_L,VL,UL,BL,HL,wA,SA,zL,AA,TA=A(()=>{v();kr();Un();Ma=e=>e&&typeof e=="object"&&!Array.isArray(e)?e:void 0,Xo=e=>typeof e=="string"?e.trim():typeof e=="\
number"&&Number.isSafeInteger(e)?String(e):"",yA=e=>{if(!e)return;let t=e.replace(/[\u00a0\u202f]/g," "),n=/^\d{10,13}$/.test(t)?Number(t)*(t.length===10?1e3:1):Date.parse(t.replace(
/^(\d{4})年(\d{1,2})月(\d{1,2})日$/,"$1/$2/$3"));return Number.isFinite(n)?new Date(n):void 0},NL=(e,t)=>{let n=Ma(e);if(!n)throw new Error("COMMERCE_PURCHASE_INVALID_ITEM");let r=Xo(
n.kind).toLowerCase();if(r!=="app"&&!r.endsWith(" app"))return;let o=Xo(n["item-id"]??n.itemId);if(!/^\d+$/.test(o))throw new Error("COMMERCE_PURCHASE_INVALID_APP_ID");let i=Xo(n["\
item-name"]??n.itemName)||Xo(n["item-title"]??n.itemTitle),s=yA(Xo(n["purchase-date"]??n.purchaseDate))??yA(t);return{id:o,bundleID:"",name:i,version:"",purchaseDate:s}},OL=e=>{let t=Ma(
Ma(Ma(e)?.data)?.attributes),n=t?.["is-complete"]??t?.isComplete,r=t?.purchases;if(typeof n!="boolean"||!Array.isArray(r))throw new Error("COMMERCE_PURCHASE_INVALID_RESPONSE");let o=[],
i=[];for(let s of r){let a=Ma(s);if(!a||!Array.isArray(a.items))throw new Error("COMMERCE_PURCHASE_INVALID_INVOICE");let c=Xo(a["order-id"]??a.orderId),l=Xo(a["invoice-date"]??a.invoiceDate);
o.push(c||JSON.stringify([l,a.items]));for(let p of a.items){let u=NL(p,l);u&&i.push(u)}}return{complete:n,orders:o,apps:i}},ML=async e=>{let t;if(await Thread.runInBackground(()=>{
t=OL(JSON.parse(e))}),!t)throw new Error("COMMERCE_PURCHASE_INVALID_RESPONSE");return t},bA="buy.itunes.apple.com",ld="/commerce/account/purchases",_L=/^(?:p\d+-)?buy\.itunes\.apple\.com$/,
VL=/^\d{1,6}$/,UL=[301,302,303,307,308],BL=e=>e.protocol==="https:"&&_L.test(e.hostname)&&!e.port&&!e.username&&!e.password&&!e.hash&&e.pathname===ld,HL=(e,t,n)=>{let r=e.searchParams.
getAll("range"),o=e.searchParams.getAll("page");return r.length===1&&r[0]===t&&(o.length===0?n===1:o.length===1&&o[0]===String(n))},wA=e=>VL.test(e)?`p${e}-${bA}`:void 0,SA=(e,t)=>{
let n=t.toLowerCase();return n.startsWith(".")?e===n.slice(1)||e.endsWith(n):e===n},zL=e=>e===ld||ld.startsWith(e.endsWith("/")?e:`${e}/`),AA=(e,t,n,r)=>{let o=new Map,i=e.split(";").
map(l=>l.trim()).filter(l=>l.indexOf("=")>0),s=i.find(l=>l.startsWith("itspod="))?.slice(7)??"",a=wA(s)??bA,c=l=>{let p=new Map(i.map(u=>[u.split("=",1)[0],u]));for(let u of o.values())
SA(l,u.domain)&&(!u.value||u.expiresDate&&u.expiresDate.getTime()<=Date.now()?p.delete(u.name):p.set(u.name,`${u.name}=${u.value}`));return{"User-Agent":Vn["user-agent"],Accept:"ap\
plication/json","Accept-Language":"en-us",...t,...p.size&&{Cookie:Array.from(p.values()).join("; ")}}};return async(l,p)=>{let u=`${l}-all`,f=new URL(ld,`https://${a}`);f.searchParams.
set("isDeepLink","false"),f.searchParams.set("isJsonApiFormat","true"),f.searchParams.set("range",u),p>1&&f.searchParams.set("page",String(p));let m;for(let h=0;h<=4;h++){n.throwIfAborted(),
r();let g=await $e(f.href,{method:"GET",maxStatus:399,signal:n,timeout:30,headers:c(f.hostname),handleRedirect:async()=>null}).catch(b=>{throw b instanceof vt&&(b.status===401||b.status===
403)?new Error(d("\u5546\u5E97\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"),{cause:b}):b});for(let b of g.cookies)!SA(f.hostname,b.domain)||!zL(b.path)||o.set(
`${b.domain}:${b.path}:${b.name}`,b);if(m=wA(g.headers.get("pod")?.trim()??"")??m,g.status<300){let b=await ML(await g.text());return n.throwIfAborted(),a=m??f.hostname,b}let y=g.headers.
get("location");if(!UL.includes(g.status)||!y||h===4)throw new Error("COMMERCE_PURCHASE_INVALID_REDIRECT");let w=new URL(y,f.href);if(!BL(w)||!HL(w,u,p))throw new Error("COMMERCE_P\
URCHASE_INVALID_REDIRECT");f=w}throw new Error("COMMERCE_PURCHASE_INVALID_REDIRECT")}}});var Fm,IA,GL,Lm,Nm,KL,WL,$L,qL,jL,ZL,PA,CA,RA,vA=A(()=>{Un();kr();Tm();v();Fm="https://pd.itunes.apple.com/WebObjects/MZPurchaseDaap.woa/purchase",IA="('com.apple.itunes.extended\\-\
media\\-kind:131072')",GL=e=>new Date(Math.floor(e.getTime()/1e3)*1e3),Lm=(e,t,n)=>{let r=GL(n),o={...Vn,Accept:"*/*","Accept-Language":"en-us","Client-Cloud-DAAP-Request-Reason":"\
5","Client-Cloud-Purchase-Daap-Version":"1.1/Configurator-2.0","Client-DAAP-Version":"3.12",Date:r.toUTCString(),"iCloud-DSID":String(e.dsPersonId??""),"X-Apple-I-Client-Time":r.toISOString().
replace(".000Z","Z"),"X-Apple-I-Locale":"en_US","X-Apple-I-TimeZone":"Local","X-Apple-Store-Front":e.storefrontId,"X-Apple-TZ":String(-r.getTimezoneOffset()),"X-Dsid":String(e.dsPersonId??
""),"X-Guid":t,"X-Token":String(e.passwordToken??"")};return e.Cookie&&(o.Cookie=e.Cookie),o},Nm=(e,t)=>{let n=nd(t,"mstt");if(n!==void 0&&n!==200)throw new Error(`${e} returned DA\
AP status ${n}`)},KL=e=>{let t=Data.fromRawString(e);if(!t)throw new Error("URL-form body cannot be converted to Data");return t},WL=e=>`session-id=${e}&revision-number=(null)&quer\
y=${IA}`,$L=(e,t,n)=>{let r=$b(Ea("mstc",Math.floor(n.getTime()/1e3)),Ea("mlid",e),Kb("mikd",2),Ea("musr",t),Ea("mder",0),Wb("mque",IA),os("aetl"));return os("adsr",r)},qL=e=>{let t={
id:"",bundleID:"",name:"",version:""};return ka(e,n=>{switch(n.name){case"aeSI":t.id=String(td(n.payload,n.name));break;case"aeBI":t.bundleID=xa(n.payload);break;case"aeLN":t.name=
xa(n.payload);break;case"minm":t.name||(t.name=xa(n.payload));break;case"aePd":t.version=xa(n.payload);break;case"asdp":t.purchaseDate=new Date(td(n.payload,n.name)*1e3);break}}),t},
jL=e=>{let t=[],n=new Set;return ka(e,r=>{if(r.name!=="mlit")return;let o=qL(r.payload);!o.id||n.has(o.id)||(n.add(o.id),t.push(o))}),t.sort((r,o)=>(o.purchaseDate?.getTime()??0)-(r.
purchaseDate?.getTime()??0)),t},ZL=async e=>{let t=[];return await Thread.runInBackground(()=>{Nm("purchase history items",e),t=jL(e)}),t},PA=async(e,t,n,r,o,i)=>{let s=await $e(n.
url,{method:"POST",headers:{...Lm(e,t,o),"content-type":"application/x-dmap-tagged","X-Apple-ActionSignature":n.signature},body:r,signal:i});return ZL(await s.bytes())},CA=async(e,t,n,r)=>{
let i=await(await $e(`${Fm}/login`,{method:"POST",headers:Lm(e,t,new Date),signal:r})).bytes();Nm("purchase history login",i);let s=nd(i,"mlid");if(s===void 0||s>4294967295)throw new Error(
"purchase history login response did not contain a valid session ID");let a=WL(s),c=await n.sign(a),p=await(await $e(`${Fm}/update`,{method:"POST",headers:{...Lm(e,t,new Date),"con\
tent-type":"application/x-www-form-urlencoded","X-Apple-ActionSignature":c},body:KL(a),signal:r})).bytes();Nm("purchase history update",p);let u=nd(p,"musr");if(u===void 0||u>4294967295)
throw new Error("purchase history update response did not contain a valid revision");let f=new Date,m=$L(s,u,f),h=await n.sign(m),g=Data.fromUint8Array(m);if(!g)throw new Error(d("\
items request body \u65E0\u6CD5\u8F6C\u6362\u4E3A Data"));let y={url:`${Fm}/databases/${u}/items`,bodyBase64:g.toBase64String(),signature:h,revision:u};return{apps:await PA(e,t,y,g,
f,r),items:y}},RA=async(e,t,n,r)=>{let o=Data.fromBase64String(n.bodyBase64);if(!o)throw new Error(d("\u7F13\u5B58\u7684 items request body \u65E0\u6CD5\u8FD8\u539F"));return PA(e,
t,n,o,new Date,r)}});var YL,DA,EA,xA,kA,FA=A(()=>{xe();Lt();YL=50,DA=(e,t)=>{let n=e.trim().replace(/:/g,"").toUpperCase();return Crypto.md5(Data.fromRawString(`${n}\0${dt(t)}`)).toHexString()},EA=()=>{
let e=Keychain.get(G.purchaseHistoryRequestCache);if(typeof e!="string")return{};let t;try{t=JSON.parse(e)}catch{t=null}let n=t?.byDeviceAccount;return n&&typeof n=="object"&&!Array.
isArray(n)?n:(Keychain.remove(G.purchaseHistoryRequestCache),{})},xA=(e,t)=>EA()[DA(e,t)]??null,kA=(e,t,n)=>{let r=EA(),o=DA(e,t);for(r[o]=n;Object.keys(r).length>YL;){let i=Object.
keys(r)[0];delete r[i]}Keychain.set(G.purchaseHistoryRequestCache,JSON.stringify({byDeviceAccount:r}))}});var as,dd=A(()=>{as=e=>e?e.replace(/\{w\}/g,String(240)).replace(/\{h\}/g,String(240)).replace(/\{c\}/g,"").replace(/\{f\}/g,"jpg").replace(/\/\d+x\d+bb\.[^/?#]+(?=$|[?#])/,"/240x2\
40bb.jpg"):""});var XL,LA,NA=A(()=>{Tn();Dr();dd();XL=e=>typeof e!="string"?e:Data.fromBase64String(e.replace(/\s/g,""))??e,LA=(e,t,n)=>{let{metrics:{currency:r}}=e,{songId:o,URL:i,"artwork-urls":{
default:{url:s}},sinfs:[{sinf:a}],"asset-info":{"file-size":c},metadata:l}=e.songList[0],{bundleDisplayName:p,softwareVersionBundleId:u,bundleShortVersionString:f,bundleVersion:m,softwareVersionExternalIdentifier:h,
softwareVersionExternalIdentifiers:g=[],"software-platform":y,rating:{label:w}}=l;return{name:p,appId:String(o),url:i,icon:as(s),sinf:XL(a),bundleId:u,displayVersion:f,buildVersion:m,
externalVersionId:String(h),externalVersionIdList:g.map(String),softwarePlatform:y,lookupKind:Qi(l.kind),storefrontId:n,fileSize:c,metadata:be.build({...l,appleId:t}),minimumOsVersion:String(
w).replace("+",""),currency:r}}});var Om,JL,pd,ud=A(()=>{xr();Om=()=>new Date().toLocaleDateString("sv-SE"),JL=async(e,t)=>{await(await et()).execute(`DELETE FROM ${e}
     WHERE app_id NOT IN (
       SELECT app_id FROM ${e}
       ORDER BY updated_at DESC
       LIMIT ?
     )`,[t])},pd=({tableName:e,invalidVersionMessage:t})=>{let r=null,o=async()=>(r||(r=Promise.try(async()=>{let s=await et(),a=["app_id","versions","cache_date","updated_at"],c=await s.
fetchAll(`PRAGMA table_info(${e})`);c.length&&c.map(({name:l})=>l).join(",")!==a.join(",")&&await s.execute(`DROP TABLE ${e}`),await s.execute(`CREATE TABLE IF NOT EXISTS ${e} (
          app_id TEXT PRIMARY KEY,
          versions TEXT NOT NULL,
          cache_date TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        )`),await s.execute(`CREATE INDEX IF NOT EXISTS idx_${e}_updated_at ON ${e}(updated_at)`)})),r),i=async(s,a)=>{if(!a)return[];try{let c=JSON.parse(a);if(!Array.isArray(c))throw new Error(
t());return c.map(l=>{if(!Array.isArray(l)||l.length<2)throw new Error(t());return[String(l[0]),String(l[1])]})}catch{return await(await et()).execute(`DELETE FROM ${e} WHERE app_i\
d = ?`,[String(s)]),[]}};return{init:o,async get(s){return await o(),(await et()).fetchOne(`SELECT * FROM ${e} WHERE app_id = ?`,[String(s)])},async read(s){let a=await this.get(s),
c=await i(s,a?.versions);return{cacheDate:a?.cache_date,versions:c}},async set(s,a){await o();let c=a.map(([p,u])=>[String(p),u||"????"]);await(await et()).execute(`INSERT OR REPLA\
CE INTO ${e} (app_id, versions, cache_date, updated_at)
         VALUES (?, ?, ?, ?)`,[String(s),JSON.stringify(c),Om(),Date.now()]),await JL(e,100)}}}});var OA,MA=A(()=>{xe();ud();v();OA=pd({tableName:G.appVersionHistory,invalidVersionMessage:()=>d("\u7248\u672C\u7F13\u5B58\u683C\u5F0F\u9519\u8BEF")})});var _A,VA=A(()=>{xe();ud();v();_A=pd({tableName:G.tvVersionHistory,invalidVersionMessage:()=>d("tvOS \u7248\u672C\u7F13\u5B58\u683C\u5F0F\u9519\u8BEF")})});var UA,Mm,Bn,fd,BA,so=A(()=>{UA=new Map,Mm=e=>{let t=UA.get(e);if(t)return t;let n={revision:0,clearing:!1,writes:new Set,listeners:new Set};return UA.set(e,n),n},Bn=e=>{let t=Mm(e),
n=t.clearing?-1:t.revision,r=()=>n===t.revision&&!t.clearing;return{isCurrent:r,write:async i=>{if(!r())return;let s=Promise.try(i);t.writes.add(s);try{return await s}finally{t.writes.
delete(s)}}}},fd=(e,t)=>{let{listeners:n}=Mm(e);return n.add(t),()=>{n.delete(t)}},BA=async(e,t)=>{let n=e.map(Mm);if(n.some(r=>r.clearing))throw new Error("CACHE_CLEANUP_IN_PROGRE\
SS");for(let r of n)r.revision++,r.clearing=!0;try{await Promise.allSettled(n.flatMap(r=>[...r.writes])),await t()}finally{for(let r of n)r.clearing=!1;n.forEach(r=>r.listeners.forEach(
o=>{Promise.try(o).catch(()=>{})}))}}});var _a,_m=A(()=>{ed();v();_a=class{static async fetchThirdPartyData(t,n){try{let r=await $e(t);return n(await r.text())}catch(r){let o=r instanceof Error?r.message:String(r);throw new Error(
d("{0} \u63A5\u53E3\u8BF7\u6C42\u5931\u8D25: {1}",t,o))}}}});var Qn,HA,Vm=A(()=>{_m();v();Qn=class extends _a{static async getTimbrdVersions(t){let n=`https://api.timbrd.com/apple/app-version/index.php?id=${t}`;return this.fetchThirdPartyData(
n,r=>(typeof r=="string"?JSON.parse(r):r).reverse().map(({external_identifier:o,bundle_version:i})=>[String(o),String(i)]))}static async getBilinVersions(t){let n=`https://apis.bil\
in.eu.org/history/${t}`;return this.fetchThirdPartyData(n,r=>(typeof r=="string"?JSON.parse(r):r).data.map(({external_identifier:o,bundle_version:i})=>[String(o),String(i)]))}static async getAppVersionList(t,n){
let r=HA[n];if(!r)throw new Error(d("\u7B2C\u4E09\u65B9\u63A5\u53E3 {0} \u6682\u672A\u5B9E\u73B0",n));return r(t)}static async concurrentGetVersionList(t,n=Number.MAX_SAFE_INTEGER){
let r=Object.values(HA).slice(0,n);if(!r.length)throw new Error(d("\u6CA1\u6709\u53EF\u7528\u7684\u7248\u672C\u63A5\u53E3"));return Promise.any(r.map(o=>o(t)))}},HA={Timbrd:e=>Qn.getTimbrdVersions(
e),Bilin:e=>Qn.getBilinVersions(e)}});var QL,e1,t1,n1,it,md=A(()=>{Dr();bn();ed();Re();Na();Tn();ss();Lt();TA();vA();FA();NA();kr();Dm();an();MA();VA();so();Vm();ud();dd();v();QL=e=>e===_e.TV?_A:OA,e1=(e,t)=>{let n=e.offers?.[0],
r=n?.version,o=e.userRating?.value;return{id:String(e.id??t),name:e.name??"",lookupKind:Qi(e.kind),description:e.description?.standard??"",icon:as(e.artwork?.url),category:e.genreNames?.
join(" \u2022 ")??"",version:r?.display??"",size:n?.assets?.[0]?.size,price:n?.priceFormatted,averageUserRating:o==null?void 0:Number(o.toFixed(1)),userRatingCount:e.userRating?.ratingCount,
minimumOsVersion:e.minimumOSVersion??"",currency:"",externalVersionId:r?.externalId?String(r.externalId):void 0}},t1=(e,t)=>e.map(([n,r])=>{let o=t.find(i=>i[0]===n);return[n,r==="\
????"&&o?o[1]:r]}),n1=e=>{let{externalVersionIdList:t,externalVersionId:n,displayVersion:r}=e;return t.length?[...t].reverse().map(o=>[String(o),String(n)===String(o)?r:"????"]):[[
String(n),r]]},it=class{static getAppInfo(t){return this.#e(t,!1)}static async#e(t,n,r,o=ze()){let{salableAdamId:i,externalVersionId:s,options:a,rootUrl:c="https://downloaddispatch\
.itunes.apple.com/WebObjects/DownloadDispatch.woa/wa/ent/download"}=t;a?.signal?.throwIfAborted(),je.assertActiveAccount(r,o);let{dsPersonId:l,Cookie:p,storefrontId:u,account:f}=await je.
login(),m=$t(),h=c.includes("WebObjects/DownloadDispatch.woa/wa/ent/download");if(h&&!l)throw new sn(d("\u274CApple \u767B\u5F55\u4FE1\u606F\u7F3A\u5C11 DSID"));let g={guid:m,salableAdamId:i,
[h?"externalVersionId":"appExtVrsId"]:s,...h?{kbsync:await Fa(m,l,{useCache:q.experimental.sapSignCache}),serialNumber:Data.fromHexString(`54c8b0a988${m.trim().replace(/:/g,"").slice(
4)}`).toBase64String()}:{serialNumber:"0"}},y=String(be.build(g)),w={...Vn,Cookie:String(p??""),"X-Apple-Store-Front":In(u),"X-Dsid":String(l??""),"iCloud-DSID":String(l??"")},b=`${c}\
?guid=${g.guid}`,S=F=>h?dA(F,m,a?.signal):void 0,T,P={method:"POST",body:y,signal:a?.signal,headers:{...w,...await S(b)},handleRedirect:async F=>(T=F,null)},I=await $e(b,P);if(I.status===
302){if(!T?.url)throw new sn(d("\u274C\u4E0B\u8F7D\u4FE1\u606F\u91CD\u5B9A\u5411\u5730\u5740\u4E3A\u7A7A"));let F=await S(T.url);I=await $e(T.url,{method:P.method,body:y,signal:a?.
signal,headers:{...w,...F},...F?{handleRedirect:async()=>null}:{}})}let R=await I.text(),C=be.parse(R);return je.assertActiveAccount(f,o),this.#r(C,t,n,{account:f,revision:o,storefrontId:w["\
X-Apple-Store-Front"]})}static async#r(t,n,r,{account:o,revision:i,storefrontId:s}){let{salableAdamId:a,rootUrl:c,options:l}=n;if(l?.signal?.throwIfAborted(),!t)throw new sn(d("\u274C\u5E94\u7528\
\u4FE1\u606F\u4E3A\u7A7A"));let{failureType:p}=t,u=Nf(t.failureType);if(p===Rr.CK_EXPIRED||p===Rr.CK_EMPTY_OR_EXPIRED)return await je.refreshCookie(o),this.#e(n,r,o,i);if(p===Rr.LICENSE_NOT_FOUND&&
l?.allowPurchase!==!1){if(r)throw new sn(d("\u274CApple \u5DF2\u786E\u8BA4\u8D2D\u4E70\u6210\u529F\uFF0C\u4F46\u4ECD\u672A\u8FD4\u56DE\u4E0B\u8F7D\u8BB8\u53EF"));return await this.
purchaseApp(a,l?.signal,o,i),this.#e(n,!0,o,i)}if(u)throw new sn(u);let f="https://downloaddispatch.itunes.apple.com/up/backgroundUpdateProduct";if(!t.songList?.length&&c!==f)return this.#e(
{...n,rootUrl:f},r,o,i);if(!t.songList?.length)throw new sn(d("\u274C\u8FD9\u4E2A\u7248\u672C ID \u7684\u5E94\u7528\u4FE1\u606F\u4E3A\u7A7A"));return LA(t,o,s)}static async searchApps({
term:t,country:n,entity:r,limit:o},i){let s=`entity=${encodeURIComponent(r)}`,a=r===es?`${s}&explicit=no`:`media=software&${s}`,c=`https://itunes.apple.com/search?term=${encodeURIComponent(
t)}&country=${encodeURIComponent(n)}&${a}&limit=${o}`;return(await(await $e(c,{headers:Vn,signal:i})).json()).results??[]}static async lookupApp(t,n,r){let o=`https://itunes.apple.\
com/lookup?id=${encodeURIComponent(t)}&country=${encodeURIComponent(n)}`;return(await(await $e(o,{headers:Vn,signal:r})).json()).results??[]}static async getPlatformApp({appId:t,store:n,
signal:r}){let{country:o,platform:i}=n,s=`https://uclient-api.itunes.apple.com/WebObjects/MZStorePlatform.woa/wa/lookup?version=2&id=${encodeURIComponent(t)}&p=mdm-lockup&caller=MD\
M&platform=${i}&cc=${encodeURIComponent(o)}`,l=(await(await $e(s,{headers:Vn,signal:r})).json()).results?.[t];return l?e1(l,t):null}static async getVersions({salableAdamId:t,getAppInfo:n,
store:r}){let o=Bn("versions"),i=QL(r.platform),{cacheDate:s,versions:a}=await i.read(t);if(a.length&&s===Om())return a;let[c,l]=await Promise.all([n().then(n1),this.#o(t,r.platform)]),
p=c.length>=l.length?t1(c,l):l;return await o.write(()=>i.set(t,p)),p}static async#o(t,n){if(n===_e.TV)return[];try{return await Qn.concurrentGetVersionList(t)}catch(r){let{errors:o=[],
error:i}=r;return console.log(...o,i),[]}}static async queryPurchasedApps(t,n){let r=$t();if(!r.trim())throw new TypeError(d("guid \u4E0D\u80FD\u4E3A\u7A7A"));let o=q.experimental.
sapSignCache,i=o&&!!t.Cookie,s=i?xA(r,t.account):null;if(s)return RA(t,r,s,n);let a=La.initialize(r,{useCache:o});try{let{apps:c,items:l}=await CA(t,r,a,n);return i&&kA(r,t.account,
l),c}finally{await a.close()}}static createCommercePurchaseReader(t,n,r,o){return AA(n,{"X-Apple-Store-Front":t.storefrontId,"X-Dsid":t.dsPersonId??"",...t.passwordToken?{"X-Token":t.
passwordToken}:{}},r,()=>je.assertActiveAccount(t.account,o))}static async purchaseApp(t,n,r,o=ze()){n?.throwIfAborted(),je.assertActiveAccount(r,o);let i=await je.refreshCookie(r,
n),s=i.Cookie;if(!s)throw new no(d("\u5546\u5E97\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"));let a=$t(),c=async w=>{n?.throwIfAborted(),je.assertActiveAccount(
i.account,o);let b=await $e("https://buy.itunes.apple.com/WebObjects/MZFinance.woa/wa/buyProduct",{method:"POST",body:String(be.build({appExtVrsId:"0",buyWithoutAuthorization:"true",
guid:a,hasAskedToFulfillPreorder:"true",hasDoneAgeCheck:"true",price:"0",pricingParameters:w,productType:"C",salableAdamId:t})),signal:n,headers:{...Vn,Cookie:s,"X-Token":String(i.
passwordToken??""),"X-Dsid":String(i.dsPersonId??""),"iCloud-DSID":String(i.dsPersonId??""),"X-Apple-Store-Front":In(i.storefrontId)}});return be.parse(await b.text())},l=await c("\
STDQ"),p=l?.failureType===Rr.DOWNLOAD_TEMPORARILY_UNAVAILABLE?await c("GAME"):l,{failureType:u,jingleDocType:f,customerMessage:m,status:h=0}=p??{},g=Nf(u);if(g)throw new no(g,u);if(f===
"purchaseSuccess"&&h===0)return t;let y=typeof m=="string"?m.trim():"";throw new no(y||d("\u274CApple \u672A\u786E\u8BA4\u8D2D\u4E70\u6210\u529F"))}}});var cs,gd,zA,$A,qA,GA,KA,WA,Va,jA,Um=A(()=>{xe();xr();v();cs=G.testFlightCatalog,gd=new Map,zA=Promise.resolve(),$A=e=>{let t=zA.then(e);return zA=t.then(()=>{},()=>{}),t},qA=(e,t)=>JSON.
stringify([e,t]),GA=e=>e===null||typeof e=="string",KA=e=>{if(e)try{let t=JSON.parse(e);return!t||t.format!==1||!Number.isSafeInteger(t.indexRevision)||t.indexRevision<0||!GA(t.etag)||
!Array.isArray(t.entries)||!t.entries.every(n=>n&&typeof n.id=="string"&&GA(n.etag)&&(n.builds===void 0||Array.isArray(n.builds))&&Array.isArray(n.apps)&&n.apps.every(r=>r?.id===n.
id&&typeof r.name=="string"&&typeof r.platform=="string"))?void 0:t}catch{return}},WA=(e,t)=>{let n=new Set(e.apps.map(o=>o.latest?.id)),r=new Map(t.filter(o=>(o?.available||o?.deviceIncompatible)&&
!n.has(o.id)).map(o=>[o.id,o]));return{...e,builds:r.size?[...r.values()].slice(-8):void 0}},Va=async e=>{let[t,n]=JSON.parse(e),r=qA(t,n),o=gd.get(r),i=await et();await i.execute(
`CREATE TABLE IF NOT EXISTS ${cs} (
    scope TEXT PRIMARY KEY NOT NULL,
    snapshot TEXT NOT NULL
  )`);let s=()=>i.fetchOne(`SELECT snapshot FROM ${cs} WHERE scope = ?`,[e]),a=KA((await s())?.snapshot),c=l=>$A(async()=>{let p=await s();if(gd.get(r)!==o)throw new Error(d("TestF\
light \u8D26\u53F7\u76EE\u5F55\u5DF2\u6E05\u7406\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D"));let u=l(KA(p?.snapshot));return u?(await(p?i.execute(`UPDATE ${cs} SET snapshot = ? WHERE sc\
ope = ? AND snapshot = ?`,[JSON.stringify(u),e,p.snapshot]):i.execute(`INSERT INTO ${cs} (scope, snapshot) VALUES (?, ?) ON CONFLICT(scope) DO NOTHING`,[e,JSON.stringify(u)])),!0):
!1});return{read:()=>a,write:(l,p)=>c(u=>{if(p(),(u?.indexRevision??0)!==(a?.indexRevision??0))return;let f=new Map(a?.entries.map(g=>[g.id,g])),m=new Map(u?.entries.map(g=>[g.id,g])),
h=l.entries.map(g=>{let y=m.get(g.id),w=f.get(g.id);m.delete(g.id);let b=y&&g.apps===w?.apps?{...g,apps:y.apps}:g,S=y?.apps.flatMap(T=>T.latest?[T.latest]:[])??[];return WA(b,[...y?.
builds??[],...S])});return h.push(...[...m.values()].filter(g=>g.listed===!1)),{...l,format:1,indexRevision:(u?.indexRevision??0)+1,entries:h}}),mergeDetails:(l,p)=>c(u=>{p();let f=new Map(
u?.entries.map(m=>[m.id,m]));for(let{id:m,apps:h,build:g}of l){let y=f.get(m),w=y?.apps.some(S=>S.platform.toLowerCase()==="ios")&&((u?.indexRevision??0)!==(a?.indexRevision??0)||!h.
some(S=>S.latest?.id===g.id)),b=y?{...y,apps:w?y.apps:h}:{id:m,etag:null,apps:h,listed:!1};f.set(m,WA(b,[...b.builds??[],g]))}return{etag:null,format:1,indexRevision:0,...u,entries:[
...f.values()]}})}},jA=(e,t)=>{let n=qA(e,t);gd.set(n,(gd.get(n)??0)+1);let r=`${n.slice(0,-1)},`;return $A(async()=>{let o=await et();await o.execute(`CREATE TABLE IF NOT EXISTS ${cs}\
 (
      scope TEXT PRIMARY KEY NOT NULL,
      snapshot TEXT NOT NULL
    )`),await o.execute(`DELETE FROM ${cs} WHERE substr(scope, 1, length(?)) = ?`,[r,r])})}});var Ua,Ba,hd,yd,ZA,YA,Bm=A(()=>{Un();v();Ua=class extends Error{},Ba=class extends vt{},hd=e=>e&&typeof e=="object"&&!Array.isArray(e)?e:{},yd=e=>String(e)==="609"?d("TestFlight \u6CE8\u518C\
\u8BBE\u5907\u6570\u5DF2\u8FBE\u4E0A\u9650\uFF08609\uFF09\u3002\u8BF7\u4F7F\u7528\u5F53\u524D\u4E0B\u8F7D\u8D26\u53F7\u6253\u5F00\u5B98\u65B9 TestFlight\uFF0C\u5728\u8BBE\u7F6E\u4E2D\u79FB\u9664\u4E0D\u518D\u4F7F\u7528\u7684\u8BBE\u5907\uFF0C\u7136\u540E\u8FD4\u56DE\u91CD\u8BD5\u4E0B\u8F7D\u3002"):
void 0,ZA=e=>String(e)==="0"||String(e)==="100",YA=async(e,t,n)=>{if(n&&e.status===304)return{data:void 0,link:null,etag:null,notModified:!0,url:t};let r=e.status<200||e.status>299,
o=await e.text(),i;try{i=JSON.parse(o)}catch(u){throw r?new vt(e.status,o||`HTTP ${e.status} ${e.statusText}`,e.headers.get("retry-after")):u}let s=hd(i),a=Array.isArray(s.messages)?
s.messages.map(hd):[],c=[...s.error&&!ZA(hd(s.error).code)?[hd(s.error)]:[],...a.filter(u=>u.messageType==="ERROR"||!u.messageType&&(r&&!ZA(u.code)||!!yd(u.code)))],p=c.map(u=>yd(u.
code)||(typeof u.message=="string"?u.message:"")).filter(Boolean).join(`
`)||(typeof s.message=="string"?s.message:"")||(typeof s.error=="string"?s.error:"")||o;if(r){let u=e.headers.get("retry-after");throw e.status===404&&a.some(f=>f.messageType==="ER\
ROR"&&(f.code===200||f.code==="200"))?new Ba(e.status,p,u):![401,403].includes(e.status)&&c.some(f=>!!yd(f.code))?new Error(p):new vt(e.status,p,u)}if(c.length)throw c.some(u=>!!yd(
u.code))?new Error(p):new Ua(p);return{data:s.data??i,link:e.headers.get("link"),etag:e.headers.get("etag"),notModified:!1,url:t}}});var er,Ha,Jo,XA,wd,r1,Hm,JA,za=A(()=>{xe();v();er={deviceModel:"Mac16,12",deviceName:"IPA-Tool",userAgent:"MacAppStore/3.0 OasisBuild/692.1 Oasis/4.4.0 (Macintosh; OS X 27.2; 26B12\
3) AppleWebKit/2625.2.8.11.9 AMS/1 (dt:1) TSE/0"},Ha=()=>{let e=Storage.get(G.appleStoreMac);if(typeof e!="string"||!/^[0-9a-f]{12}$/i.test(e.replace(/:/g,"")))throw new Error(d("\u7F3A\
\u5C11\u5DF2\u4FDD\u5B58\u7684 Apple \u8BBE\u5907 GUID\uFF0C\u672A\u7EE7\u7EED TestFlight \u4E0B\u8F7D"));return e},Jo=(e,t)=>{if(e.replace(/:/g,"").toUpperCase()!==Ha().replace(/:/g,
"").toUpperCase())throw new Error(t)},XA=()=>{let e=G.testFlightDownloadClientId,t=Storage.get(e);if(t&&/^[0-9a-f]{40}$/.test(t))return t;let n=Data.fromRawString(UUID.string()+UUID.
string());if(!n)throw new Error(d("\u65E0\u6CD5\u751F\u6210 TestFlight \u4E0B\u8F7D\u5BA2\u6237\u7AEF\u6807\u8BC6"));let r=Crypto.sha256(n).toHexString().slice(0,40).toLowerCase();
if(!Storage.set(e,r))throw new Error(d("\u65E0\u6CD5\u4FDD\u5B58 TestFlight \u4E0B\u8F7D\u5BA2\u6237\u7AEF\u6807\u8BC6"));return r},wd={deviceModel:"iPhone16,1",userAgent:"Oasis/4.\
4.0 OasisBuild/692.1 iOS/27.2 model/iPhone16,1 hwp/t8130 build/24B5110a (6; dt:310) AMS/1 TSE/0",target:"iPhone16,1 iPhone15,2",ios:"1"},r1={default:{target:"MacBookPro18,3",ios:"1"},
iphone:wd,ipad:{target:"iPad14,9 iPad14,8",ios:"1"},mac:{target:er.deviceModel,ios:"0"}},Hm=({target:e,ios:t})=>({"X-Apple-TestFlight-iOS":t,"X-Apple-TA-Device":e}),JA=e=>({"User-A\
gent":"MacAppStore/3.0 OasisBuild/692.1 Oasis/4.4.0 (Macintosh; OS X 27.2; 26B5112a) AppleWebKit/2625.2.8.11.6 AMS/1 (dt:1) TSE/0","X-Apple-Product-Type":er.deviceModel,"X-Apple-De\
vice-Model":er.deviceModel,"X-Apple-Rosetta-Available":"1",...Hm(r1[e])})});var zm,o1,Qo,ke,ge,Gm,qt,ei,i1,eT,Km,tT,QA,Sd,ti=A(()=>{kr();an();Un();Bm();za();v();zm="https://testflight.apple.com",o1="LWzxL71nAUJTbK9X54DDQU5KC6oTcBFuibEJXIZglPRkhCSmh68PREebi\
NDZXctOKXpIcOfbnndI2FjMveKfRYOLPfYFRTgua1vg",Qo=class extends le{},ke=e=>e&&typeof e=="object"&&!Array.isArray(e)?e:{},ge=e=>typeof e=="string"&&e.trim()?e:typeof e=="number"&&Number.
isSafeInteger(e)?String(e):void 0,Gm=e=>{let t=ge(e);if(!t||!/^[1-9]\d{0,19}$/.test(t)||BigInt(t)>0xffffffffffffffffn)throw new le(d("Apple \u672A\u8FD4\u56DE\u6709\u6548\u7684 TestFlight \u8D26\u53F7\u7F16\u53F7"));
return t},qt=e=>{if(!/^[A-Za-z0-9_.~-]{1,256}$/.test(e)||e==="."||e==="..")throw new Error(d("TestFlight \u6807\u8BC6\u65E0\u6548"));return e},ei=(e,t,n=2)=>`/v${n}/accounts/${qt(e.
accountId)}/apps/${qt(t)}`,i1=()=>new Qo(d("TestFlight \u4F1A\u8BDD\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55")),eT=async(e,t,n,r)=>{if(e.origin!==zm||e.username||e.password||
e.hash)throw new Error(d("TestFlight \u8BF7\u6C42\u5730\u5740\u65E0\u6548"));let o=await $e(e.href,{...n,headers:{...t,...n.headers,...r&&{"If-None-Match":r}},maxStatus:599,timeout:30,
handleRedirect:async()=>null});return YA(o,e,r)},Km=async(e,t)=>{let n=Gm(e.dsId),r=JSON.stringify({deviceModel:er.deviceModel,deviceName:er.deviceName,deviceVendorId:e.deviceVendorId,
storeFrontIdentifier:e.storeFrontIdentifier,storeCookies:e.storeCookies}),o=ym({...er,storeFrontIdentifier:e.storeFrontIdentifier}),i=await eT(new URL("/v1/session/authenticate",zm),
o,{method:"POST",body:`{"dsId":${n},${r.slice(1)}`}).catch(l=>{throw l instanceof Ua||l instanceof vt&&[401,403].includes(l.status)?new Qo(l.message):l}),s=ke(i.data);if(s.hasNewTermsAndConditions===
!0)throw new Qo(d("\u8BF7\u5148\u5728\u5B98\u65B9 TestFlight \u63A5\u53D7\u65B0\u6761\u6B3E"));let{sessionId:a,accountId:c}=s;if(typeof a!="string"||!a.trim()||/[\r\n\0]/.test(a)||
typeof c!="string"||!c||t&&t!==c)throw i1();return{sessionId:a,accountId:qt(c)}},tT=(e,t,{ifNoneMatch:n,useQueryProfile:r,...o}={},i)=>{let s=i??new URL(t,zm);if(s.pathname!==t)throw new Error(
d("TestFlight \u5206\u9875\u5730\u5740\u4E0E\u5F53\u524D\u67E5\u8BE2\u4E0D\u5339\u914D"));let a=UUID.string().toUpperCase(),c=Data.fromRawString(e.sessionId+a+e.dsId+o1);if(!c)throw new Error(
d("\u65E0\u6CD5\u751F\u6210 TestFlight \u4F1A\u8BDD\u7B7E\u540D"));let l=r||!o.method||o.method==="GET",u=ym({...l?wd:er,storeFrontIdentifier:e.storeFrontIdentifier});return eT(s,u,
{...o,headers:{...l?Hm(wd):void 0,...o.headers,"X-Session-Id":e.sessionId,"X-Request-Id":a,"X-Session-Digest":Crypto.sha1(c).toHexString().toLowerCase()}},n)},QA=(e,t)=>{let n=e?.match(
/<([^>]+)>\s*;\s*rel\s*=\s*(?:"next"|next)(?=\s*[,;]|\s*$)/i);return n?new URL(n[1],t.href):void 0},Sd=async(e,t)=>{let n=[],r=new Set;for(let o=QA(e.link,e.url);o;){if(r.has(o.href)||
r.size>=100)throw new Error(d("TestFlight \u5206\u9875\u54CD\u5E94\u65E0\u6548"));r.add(o.href);let i=await t(o);n.push(i),o=QA(i.link,i.url)}return n}});var ls,oT,Pn,tr,ln,Fr,bd,s1,nT,rT,a1,iT,sT,aT,cT,lT,dT,pT,ds=A(()=>{ti();$o();v();ls=(e,t)=>{let n=Array.isArray(e)?e:ke(e)[t];if(!Array.isArray(n))throw new Error(d("TestFlight \u8FD4\u56DE\
\u7684\u5217\u8868\u683C\u5F0F\u65E0\u6548"));return n},oT=e=>{let t=Number(ge(e));return Number.isSafeInteger(t)&&t>0?t:0},Pn=e=>e!==void 0&&!(Date.parse(e)>Date.now()),tr=e=>!e.buildExpired&&
!Pn(e.buildExpiration??e.latest?.expiration),ln=e=>e.platform.toLowerCase()==="ios",Fr=(e,t)=>!Pn(e.expiration)&&(e.available||e.deviceIncompatible===!0&&t!==Ia),bd=(e,t)=>{let n=ke(
e),r=ge(n.id);if(!r)return;let o=ge(n.expiration),i=oT(n.fileSize),s=!Pn(o)&&!n.buildRemovalType&&n.launchProhibited!==!0&&n.available!==!1,a=[n.compatible,n.platformCompatible,n.hardwareCompatible,
n.osCompatible].every(c=>c!==!1);return{id:r,version:ge(n.cfBundleShortVersion)??t??"",number:ge(n.cfBundleVersion)??"",size:i,available:i>0&&s&&a,...s&&!a?{deviceIncompatible:!0}:
{},...s&&a&&!i?{availabilityPending:!0}:{},notes:typeof n.whatsNew=="string"&&n.whatsNew.trim()||void 0,expiration:o}},s1=(e,t)=>{let n=ke(t.iconAsset),r=ge(n.lgToken)??ge(n.token),
o=ke(ke(t.iconSet).primaryIcon);return[ge(n.url),ge(n.templateUrl),ge(t.iconUrl),ge(o.url),ge(e.iconUrl),r&&`https://is1-ssl.mzstatic.com/image/thumb/${r}/180x180bb.png`].map(i=>i?.
replace(/\{w\}|\{h\}/g,"180").replace(/\{f\}/g,"png")).find(i=>i?.startsWith("https://"))},nT=["ios","osx","macos","appletvos","tvos","watchos","xros","visionos"],rT=e=>{let t=nT.indexOf(
e.toLowerCase());return t<0?nT.length:t},a1=e=>{if(!(typeof e!="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i.test(e)||!Number.isFinite(Date.parse(
e))))return e},iT=e=>{let t=ke(e),r=(Array.isArray(t.platforms)&&t.platforms.length?t.platforms:[t]).map(s=>{let a=ke(s),c=ke(a.build),l=ge(s===t?a.platform:a.name)??ge(c.platform)??
"unknown";return{build:c,platform:l,latest:bd(c),updatedAt:a1(a.lastUpdated)}}).sort((s,a)=>+!!a.latest?.available-+!!s.latest?.available||rT(s.platform)-rT(a.platform)),o=ge(t.appAdamId)??
ge(t.appId)??r.map(s=>ge(s.build.appAdamId)).find(Boolean);if(!o)return[];let i=ge(t.bundleId)??r.map(s=>ge(s.build.bundleId)).find(Boolean)??"";return r.map(({build:s,platform:a,latest:c,
updatedAt:l})=>({id:o,name:ge(t.name)??(i||o),bundleId:i,providerName:typeof s.providerName=="string"&&s.providerName.trim()||void 0,description:typeof s.description=="string"&&s.description.
trim()||void 0,icon:s1(t,s),platform:a,updatedAt:l,buildExpiration:c?.expiration,buildExpired:ge(s.buildRemovalType)?.toLowerCase()==="expired"||void 0,latest:c?.available?c:void 0,
unavailableLatest:c?.available===!1?c:void 0}))},sT=e=>{let t=new Set,n=[];for(let r of e){let o=ke(r),i=ge(o.appId),s=Number(i);if(!i||!/^[1-9]\d*$/.test(i)||!Number.isSafeInteger(
s)||t.has(i))throw new Error(d("TestFlight App \u7D22\u5F15\u5305\u542B\u65E0\u6548\u6216\u91CD\u590D\u7F16\u53F7"));if(t.add(i),o.etag!==void 0&&o.etag!==null&&(typeof o.etag!="st\
ring"||!o.etag.trim()||/[\r\n\0]/.test(o.etag)))throw new Error(d("TestFlight App \u7D22\u5F15\u5305\u542B\u65E0\u6548 ETag"));o.isTester!==!1&&ge(o.name)&&n.push({id:i,appId:s,etag:typeof o.
etag=="string"?o.etag:null})}return n},aT=(e,t)=>{let n=new Set(t),r=new Map;for(let o of ls(e,"apps")){let i=ke(o),s=ge(i.appAdamId);if(!s||!n.delete(s)||!Array.isArray(i.platforms))
throw new Error(d("TestFlight \u8FD4\u56DE\u7684 App \u8BE6\u60C5\u4E0E\u5217\u8868\u4E0D\u5339\u914D"));let a=new Set;for(let c of i.platforms){let l=ke(c),p=ke(l.build),u=ge(l.name)??
ge(p.platform),f=ge(p.appAdamId);if(!u||a.has(u.toLowerCase())||f&&f!==s)throw new Error(d("TestFlight \u8FD4\u56DE\u7684 App \u5E73\u53F0\u8BE6\u60C5\u65E0\u6548"));a.add(u.toLowerCase())}
r.set(s,i.previouslyTested===!0||!i.platforms.length?[]:iT(i))}if(n.size)throw new Error(d("TestFlight \u8FD4\u56DE\u7684 App \u8BE6\u60C5\u4E0D\u5B8C\u6574"));return r},cT=e=>{let t=ke(
e);return ge(e)??ge(t.trainVersion)??ge(t.cfBundleShortVersion)??ge(t.version)??ge(t.name)},lT=(e,t)=>{let n=(Array.isArray(e)?e:[ke(e).app??e]).flatMap(iT).find(r=>r.id===t);if(!n)
throw new Error(d("TestFlight \u672A\u8FD4\u56DE\u5339\u914D\u7684 App"));return n},dT=(e,t,n)=>{let r=ke(e),o=ge(r.appAdamId),i=[r.build,r.currentBuild,...Array.isArray(r.builds)?
r.builds:[],e];if(!o||o===t)for(let s of i){let a=ge(ke(s).appAdamId);if(a&&a!==t)continue;let c=bd(s);if(c?.id===n)return c}throw new Error(d("TestFlight \u672A\u8FD4\u56DE\u5339\u914D\u7684\u6784\u5EFA"))},
pT=(e,t,n=Ia)=>{let r=ke(e),o={...r,...ke(ke(r.packages).full)},{url:i,sinf:s,dpInfo:a,iTunesMetadata:c}=o,l=oT(o.packageSizeBytes??o.packageSize),p=n==="default"||n==="mac"&&a===null,
u=typeof a=="string"&&a&&/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(a)?a:null;if(typeof i!="string"||!/^https:\/\//i.test(i)||/[\\\u0000-\u0020\u007f]/.
test(i)||typeof s!="string"||!s.trim()||!p&&!u||!l)throw new Error(d("TestFlight \u4E0B\u8F7D\u54CD\u5E94\u7F3A\u5C11\u6709\u6548\u6388\u6743\u63CF\u8FF0"));let f=new URL(i);if(!f.
hostname||f.username||f.password||f.hash)throw new Error(d("TestFlight \u4E0B\u8F7D\u5730\u5740\u65E0\u6548"));let m=ke(c);return{url:i,totalSize:l,dpInfo:p?null:u,guid:t,sinf:s,...Object.
keys(m).length?{iTunesMetadata:m}:{}}}});var c1,Wm,ps,$m,Ad,Ga,l1,d1,uT,fT=A(()=>{Un();v();c1=10,Wm=0,ps=[],$m=0,Ga=()=>{if(Ad!==void 0&&clearTimeout(Ad),Ad=void 0,!ps.length)return;let e=$m-Date.now();if(e>0){Ad=setTimeout(
Ga,Math.min(e,2147483647));return}for(;Wm<c1&&ps.length;)ps.shift().grant()},l1=e=>{if(!e?.trim())return;let t=e.trim(),n=Date.now(),r=/^\d+$/.test(t)?n+Number(t)*1e3:/^[A-Za-z]{3,9},?\s/.
test(t)?Date.parse(t):NaN;!Number.isFinite(r)||r<=n||r<=$m||($m=r,Ga())},d1=e=>(e?.throwIfAborted(),new Promise((t,n)=>{let r=()=>{let i=ps.indexOf(o);i<0||(ps.splice(i,1),e?.removeEventListener(
"abort",r),n(e?.reason??new Error(d("TestFlight \u76EE\u5F55\u8BF7\u6C42\u5DF2\u53D6\u6D88"))),Ga())},o={grant:()=>{e?.removeEventListener("abort",r),Wm++;let i=!1;t(()=>{i||(i=!0,
Wm--,Ga())})}};ps.push(o),e?.addEventListener("abort",r),e?.aborted&&r(),Ga()})),uT=async(e,t,n)=>{let r=await d1(t);try{return t?.throwIfAborted(),await e()}catch(o){throw o instanceof
vt&&o.status===429&&l1(o.retryAfter),n?.(o),o}finally{r()}}});var us,Td=A(()=>{us=async(e,t,n)=>{if(!t)return e;let r,o=new Promise((i,s)=>{r=()=>s(t.reason??n()),t.addEventListener("abort",r),t.aborted&&r()});return Promise.race([e,o]).finally(
()=>t.removeEventListener("abort",r))}});var hT,qm,p1,yT,Cd,Pd,wT,jm,Rd,ST,Zm,Ym,Xm,bT,u1,AT,f1,Id,mT,m1,gT,TT,g1,Jm,IT,PT,h1,vd=A(()=>{hT=require("scripting");Um();ds();fT();Td();ti();$o();v();qm=50,p1=10,yT=()=>new Error(
d("TestFlight \u76EE\u5F55\u8BF7\u6C42\u5DF2\u53D6\u6D88")),Cd=e=>JSON.stringify([e.accountId,e.dsId,Ia]),Pd=new Set,wT=async e=>{let t=(await Va(Cd(e))).read();if(t?.indexRevision)
return Zm(t)},jm=e=>{let t=new Map,n=e?.entries.flatMap(r=>r.listed===!1?[]:r.apps)??[];for(let r of n){if(r.platform.toLowerCase()!=="ios"||typeof r.bundleId!="string"||!r.bundleId||
!/^[1-9]\d*$/.test(r.id))continue;let o=Number(r.id);if(!Number.isSafeInteger(o))continue;let i=r.bundleId.toLowerCase(),s=t.get(i);t.set(i,s===void 0||s===o?o:null)}return t},Rd=e=>(Pd.
add(e),()=>{Pd.delete(e)}),ST=async(e,t)=>{if(!t.length)return[];let n=(await Va(Cd(e))).read();if(!n?.indexRevision)return[];let r=jm(n);return t.flatMap(o=>{let i=r.get(o.bundleId.
toLowerCase());return i?[{...o,appAdamId:i}]:[]})},Zm=e=>e.entries.flatMap(t=>t.listed===!1?[]:t.apps.filter(tr)),Ym=e=>e?.find(t=>t.platform.toLowerCase()==="ios"),Xm=e=>e?.latest??
(e?.unavailableLatest?.deviceIncompatible?e.unavailableLatest:void 0),bT=(e,t)=>e&&t&&(t.available||t.deviceIncompatible)&&t.version&&t.number&&!Pn(t.expiration)?{...e,latest:t,unavailableLatest:void 0,
buildExpired:void 0,buildExpiration:t.expiration}:void 0,u1=(e,t)=>{let n=Ym(e?.apps),r=Xm(n),o=r?.id===t?r:e?.builds?.find(i=>i?.id===t);return bT(n,o)},AT=e=>new Map(e?.entries.map(
t=>[t.id,t])),f1=(e,t)=>e.replace(/^W\//,"")===t?.replace(/^W\//,""),Id={count:0,requests:new Map},mT=({id:e,etag:t,buildId:n})=>n?JSON.stringify([e,n]):t?JSON.stringify([e,t]):void 0,
m1=e=>e?.length&&e.every(t=>t.latest?.available&&t.latest.version&&t.latest.number&&tr(t))?e.map(t=>({...t,latest:t.latest&&{...t.latest,notes:void 0}})):void 0,gT=async(e,t,n,r,o,i)=>{
let s=new Map;if(o?.throwIfAborted(),!t.length)return s;let a=Array.from({length:Math.ceil(t.length/qm)},(w,b)=>t.slice(b*qm,(b+1)*qm)),c=i&&a.map(i),l=new hT.AbortController,p=0,u=!1,
f,m=w=>{u||(u=!0,f=w,c?.forEach(b=>b()),l.abort(w))},h=()=>m(o?.reason??yT());o?.addEventListener("abort",h),o?.aborted&&h();let g=()=>{l.signal.throwIfAborted(),r()},y=async()=>{try{
for(;p<a.length;){g();let w=p++,b=a[w],S=await uT(async()=>{g();let{data:T}=await n(`${e}/appDetails`,{method:"POST",useQueryProfile:!0,signal:l.signal,body:JSON.stringify({apps:b.
map(({appId:P})=>({appId:P}))})});return g(),aT(T,b.map(P=>P.id))},l.signal,m);g();for(let[T,P]of S)s.set(T,P);c?.[w](S)}}catch(w){m(w)}};try{if(await Promise.all(Array.from({length:Math.
min(p1,a.length)},y)),u)throw f;return g(),s}finally{o?.removeEventListener("abort",h)}},TT=async(e,t,n,r,o,i)=>{let s=[],a=[];for(let h of t){let g=mT(h),y=g?o.get(g):void 0;y?a.push(
{entry:h,request:y}):s.push(h)}let l=gT(e,s,n,r,i,h=>{let g,y=new Promise(w=>{g=w});for(let w of h){let b=mT(w);b&&o.set(b,y.then(S=>{let T=m1(S?.get(w.id));return!w.buildId||Xm(Ym(
T))?.id===w.buildId?T:void 0}))}return w=>g(w)});if(!a.length)return l;let p=Promise.all(a.map(async({entry:h,request:g})=>({entry:h,apps:await g}))),[u,f]=await us(Promise.all([l,
p]),i,yT);i?.throwIfAborted(),r();let m=[];for(let{entry:h,apps:g}of f)g?.every(tr)?u.set(h.id,g):m.push(h);if(m.length)for(let[h,g]of await gT(e,m,n,r,i))u.set(h,g);return u},g1=async(e,t,n)=>{
if(!n)return t(e).catch(()=>{});let r=JSON.stringify([e.appId,e.buildId]),o=n.builds.get(r);if(o){let s=await o;return s||t(e).catch(()=>{})}let i=t(e).catch(()=>{});return n.builds.
set(r,i.then(s=>s?.available&&!Pn(s.expiration)?{...s,notes:void 0}:void 0)),i},Jm=async(e,t,n,r,o)=>{if(!t.length)return[];let i=await Va(Cd(e));n();let s=AT(i.read()),a=t.map(({appId:m,
buildId:h})=>u1(s.get(m),h)),c=t.filter((m,h)=>!a[h]),l=a.filter(m=>m!==void 0);if(!r||!c.length)return l;let p=await TT(`/v4/accounts/${qt(e.accountId)}`,c.map(({appId:m,buildId:h})=>({
id:m,appId:Number(m),buildId:h})),r.page,n,o?.requests??new Map,r.signal).catch(m=>{if(n(),!l.length)throw m});if(!p)return l;let u=await Promise.all(c.map(async m=>{let h=p.get(m.
appId)??s.get(m.appId)?.apps,g=Ym(h);if(!g||!h)return;let y=g.latest??g.unavailableLatest;if(y?.id===m.buildId&&(g.buildExpired||Pn(y.expiration)))return;let w=Xm(g),b=w?.id===m.buildId?
w:await g1(m,r.build,o),S=bT(g,b);if(S&&b)return{id:m.appId,apps:h,build:b,card:S}}));n();let f=u.filter(m=>m!==void 0);return f.length&&await i.mergeDetails(f,n),n(),[...l,...f.map(
m=>m.card)]},IT=()=>{let e={requests:new Map,builds:new Map};return(t,n,r,o)=>Jm(t,n,r,o,e)},PT=async(e,t,n,r)=>{Id.count++;try{return await h1(e,t,n,Id.requests,r)}finally{--Id.count===
0&&Id.requests.clear()}},h1=async(e,t,n,r,o)=>{let i=()=>{o?.throwIfAborted(),n()};i();let s=`/v4/accounts/${qt(e.accountId)}`,a=`${s}/apps`,c=await Va(Cd(e));i();let l=c.read(),p=l?.
indexRevision?l:void 0,u=await t(a,{signal:o,ifNoneMatch:p?.etag??void 0});if(i(),u.notModified&&!p?.etag)throw new Error(d("TestFlight \u8FD4\u56DE\u4E86\u65E0\u7F13\u5B58\u7684\u672A\u4FEE\u6539\u76EE\u5F55"));
if(p?.etag&&(u.notModified||!u.link&&f1(p.etag,u.etag)))return Zm(p);let f=await Sd(u,async S=>{i();let T=await t(a,{signal:o},S);return i(),T});i();let m=sT([u,...f].flatMap(S=>ls(
S.data,"apps"))),h=AT(p),g=m.filter(S=>!S.etag||h.get(S.id)?.etag!==S.etag),y=await TT(s,g,t,n,r,o),w={etag:f.length?null:u.etag,entries:m.map(({id:S,etag:T})=>{let P=y.get(S)??h.get(
S)?.apps;if(!P)throw new Error(d("TestFlight \u76EE\u5F55\u7F3A\u5C11\u5DF2\u9A8C\u8BC1\u7684 App \u8BE6\u60C5"));return{id:S,etag:T,apps:P}})};i();let b=await c.write(w,i);if(i(),
b&&Pd.size){let S=jm(p),T=jm(w);(S.size!==T.size||[...T].some(([P,I])=>S.get(P)!==I))&&Pd.forEach(P=>P(e.account))}return Zm(w)}});var Ed,CT,Dd,Nt,nr,jt=A(()=>{v();Ed=[{code:"CN",name:"\u4E2D\u56FD\u5927\u9646"},{code:"HK",name:"\u4E2D\u56FD\u9999\u6E2F"},{code:"MO",name:"\u4E2D\u56FD\u6FB3\u95E8"},{code:"TW",
name:"\u4E2D\u56FD\u53F0\u6E7E"},{code:"US",name:"\u7F8E\u56FD"},{code:"JP",name:"\u65E5\u672C"},{code:"KR",name:"\u97E9\u56FD"},{code:"GB",name:"\u82F1\u56FD"},{code:"DE",name:"\u5FB7\u56FD"},
{code:"FR",name:"\u6CD5\u56FD"},{code:"CA",name:"\u52A0\u62FF\u5927"},{code:"AU",name:"\u6FB3\u5927\u5229\u4E9A"},{code:"NZ",name:"\u65B0\u897F\u5170"},{code:"RU",name:"\u4FC4\u7F57\u65AF"},
{code:"BR",name:"\u5DF4\u897F"},{code:"IN",name:"\u5370\u5EA6"},{code:"ID",name:"\u5370\u5EA6\u5C3C\u897F\u4E9A"},{code:"TH",name:"\u6CF0\u56FD"},{code:"MY",name:"\u9A6C\u6765\u897F\u4E9A"},
{code:"SG",name:"\u65B0\u52A0\u5761"},{code:"VN",name:"\u8D8A\u5357"},{code:"PH",name:"\u83F2\u5F8B\u5BBE"},{code:"IT",name:"\u610F\u5927\u5229"},{code:"ES",name:"\u897F\u73ED\u7259"},
{code:"PT",name:"\u8461\u8404\u7259"},{code:"NL",name:"\u8377\u5170"},{code:"BE",name:"\u6BD4\u5229\u65F6"},{code:"CH",name:"\u745E\u58EB"},{code:"AT",name:"\u5965\u5730\u5229"},{code:"\
IE",name:"\u7231\u5C14\u5170"},{code:"DK",name:"\u4E39\u9EA6"},{code:"SE",name:"\u745E\u5178"},{code:"NO",name:"\u632A\u5A01"},{code:"FI",name:"\u82AC\u5170"},{code:"PL",name:"\u6CE2\u5170"},
{code:"CZ",name:"\u6377\u514B"},{code:"SK",name:"\u65AF\u6D1B\u4F10\u514B"},{code:"HU",name:"\u5308\u7259\u5229"},{code:"RO",name:"\u7F57\u9A6C\u5C3C\u4E9A"},{code:"BG",name:"\u4FDD\u52A0\u5229\u4E9A"},
{code:"GR",name:"\u5E0C\u814A"},{code:"TR",name:"\u571F\u8033\u5176"},{code:"UA",name:"\u4E4C\u514B\u5170"},{code:"IL",name:"\u4EE5\u8272\u5217"},{code:"AE",name:"\u963F\u62C9\u4F2F\u8054\u5408\u914B\u957F\u56FD"},
{code:"SA",name:"\u6C99\u7279\u963F\u62C9\u4F2F"},{code:"QA",name:"\u5361\u5854\u5C14"},{code:"KW",name:"\u79D1\u5A01\u7279"},{code:"OM",name:"\u963F\u66FC"},{code:"BH",name:"\u5DF4\u6797"},
{code:"EG",name:"\u57C3\u53CA"},{code:"MA",name:"\u6469\u6D1B\u54E5"},{code:"TN",name:"\u7A81\u5C3C\u65AF"},{code:"ZA",name:"\u5357\u975E"},{code:"NG",name:"\u5C3C\u65E5\u5229\u4E9A"},
{code:"MX",name:"\u58A8\u897F\u54E5"},{code:"AR",name:"\u963F\u6839\u5EF7"},{code:"CL",name:"\u667A\u5229"},{code:"CO",name:"\u54E5\u4F26\u6BD4\u4E9A"},{code:"PE",name:"\u79D8\u9C81"},
{code:"UY",name:"\u4E4C\u62C9\u572D"},{code:"PA",name:"\u5DF4\u62FF\u9A6C"},{code:"CR",name:"\u54E5\u65AF\u8FBE\u9ECE\u52A0"},{code:"DO",name:"\u591A\u7C73\u5C3C\u52A0"},{code:"PY",
name:"\u5DF4\u62C9\u572D"},{code:"BO",name:"\u73BB\u5229\u7EF4\u4E9A"},{code:"VE",name:"\u59D4\u5185\u745E\u62C9"},{code:"IS",name:"\u51B0\u5C9B"},{code:"LU",name:"\u5362\u68EE\u5821"},
{code:"LI",name:"\u5217\u652F\u6566\u58EB\u767B"},{code:"MT",name:"\u9A6C\u8033\u4ED6"},{code:"CY",name:"\u585E\u6D66\u8DEF\u65AF"},{code:"LT",name:"\u7ACB\u9676\u5B9B"},{code:"LV",
name:"\u62C9\u8131\u7EF4\u4E9A"},{code:"EE",name:"\u7231\u6C99\u5C3C\u4E9A"},{code:"RS",name:"\u585E\u5C14\u7EF4\u4E9A"},{code:"BA",name:"\u6CE2\u65AF\u5C3C\u4E9A\u548C\u9ED1\u585E\u54E5\u7EF4\u90A3"},
{code:"MK",name:"\u5317\u9A6C\u5176\u987F"},{code:"AL",name:"\u963F\u5C14\u5DF4\u5C3C\u4E9A"},{code:"MD",name:"\u6469\u5C14\u591A\u74E6"},{code:"ME",name:"\u9ED1\u5C71"},{code:"AD",
name:"\u5B89\u9053\u5C14"},{code:"MC",name:"\u6469\u7EB3\u54E5"},{code:"SM",name:"\u5723\u9A6C\u529B\u8BFA"}],CT=e=>{if(!e)return"";let t=e.trim().toUpperCase();if(t==="UK"&&(t="GB"),
!/^[A-Z]{2}$/.test(t))return"";let n=65,r=127462,o=r+(t.charCodeAt(0)-n),i=r+(t.charCodeAt(1)-n);return String.fromCodePoint(o)+String.fromCodePoint(i)},Dd={AE:"143481",AG:"143540",
AI:"143538",AL:"143575",AM:"143524",AO:"143564",AR:"143505",AT:"143445",AU:"143460",AZ:"143568",BB:"143541",BD:"143490",BE:"143446",BG:"143526",BH:"143559",BM:"143542",BN:"143560",
BO:"143556",BR:"143503",BS:"143539",BW:"143525",BY:"143565",BZ:"143555",CA:"143455",CH:"143459",CI:"143527",CL:"143483",CN:"143465",CO:"143501",CR:"143495",CY:"143557",CZ:"143489",
DE:"143443",DK:"143458",DM:"143545",DO:"143508",DZ:"143563",EC:"143509",EE:"143518",EG:"143516",ES:"143454",FI:"143447",FR:"143442",GB:"143444",GD:"143546",GE:"143615",GH:"143573",
GR:"143448",GT:"143504",GY:"143553",HK:"143463",HN:"143510",HR:"143494",HU:"143482",ID:"143476",IE:"143449",IL:"143491",IN:"143467",IS:"143558",IT:"143450",JM:"143511",JO:"143528",
JP:"143462",KE:"143529",KN:"143548",KR:"143466",KW:"143493",KY:"143544",KZ:"143517",LB:"143497",LC:"143549",LI:"143522",LK:"143486",LT:"143520",LU:"143451",LV:"143519",MD:"143523",
MG:"143531",MK:"143530",ML:"143532",MN:"143592",MO:"143515",MS:"143547",MT:"143521",MU:"143533",MV:"143488",MX:"143468",MY:"143473",NE:"143534",NG:"143561",NI:"143512",NL:"143452",
NO:"143457",NP:"143484",NZ:"143461",OM:"143562",PA:"143485",PE:"143507",PH:"143474",PK:"143477",PL:"143478",PT:"143453",PY:"143513",QA:"143498",RO:"143487",RS:"143500",RU:"143469",
SA:"143479",SE:"143456",SG:"143464",SI:"143499",SK:"143496",SN:"143535",SR:"143554",SV:"143506",TC:"143552",TH:"143475",TN:"143536",TR:"143480",TT:"143551",TW:"143470",TZ:"143572",
UA:"143492",UG:"143537",US:"143441",UY:"143514",UZ:"143566",VC:"143550",VE:"143502",VG:"143543",VN:"143471",YE:"143571",ZA:"143472"},Nt=e=>{let t=e;return Object.keys(Dd).find(n=>Dd[n]===
t)},nr=e=>Object.hasOwn(Dd,e)?Dd[e]:void 0});var Qm,Cn,eg,Hn,Ka=A(()=>{Qm=e=>e.startsWith("storage_"),Cn=e=>Qm(e)?Storage.get(e)??null:Keychain.get(e)??null,eg=e=>Qm(e)?Storage.remove(e):Keychain.remove(e),Hn=(e,t)=>t===null?
(eg(e),Cn(e)===null):Qm(e)?Storage.set(e,t):typeof t=="string"&&Keychain.set(e,t)});var vT,RT,fs,DT,tg=A(()=>{xe();$o();jt();Ka();vT=G.testFlightEnvironment,RT={environment:"default",fallbackRegion:"US"},fs=()=>{let e=Cn(vT);if(!e||typeof e!="object"||Array.isArray(
e)||Object.keys(e).length!==2)return RT;let{environment:t,fallbackRegion:n}=e;return!Ol(t)||n!==null&&(typeof n!="string"||!nr(n))?RT:{environment:t,fallbackRegion:n}},DT=e=>Hn(vT,
{...fs(),...e})});var y1,ng,ao,w1,Wa,rg=A(()=>{Lt();y1=new Set(["account","generation","accountId","sessionId","needsLogin","dsId","deviceVendorId","storeFrontIdentifier","storeCookies"]),ng=e=>!!e&&
typeof e=="object"&&!Array.isArray(e),ao=(e,t)=>typeof e=="string"&&t.test(e),w1=e=>ng(e)&&Object.keys(e).every(t=>y1.has(t))&&ao(e.account,/\S/)&&ao(e.generation,/\S/)&&ao(e.accountId,
/^(?!\.{1,2}$)[A-Za-z0-9_.~-]{1,256}$/)&&ao(e.sessionId,/^(?!\s*$)[^\r\n\0]+$/)&&ao(e.dsId,/^[1-9]\d{0,19}$/)&&BigInt(e.dsId)<=0xffffffffffffffffn&&ao(e.deviceVendorId,/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i)&&
ao(e.storeFrontIdentifier,/^\d+-\d+(?:,\d+)?$/)&&ng(e.storeCookies)&&Object.values(e.storeCookies).every(t=>typeof t=="string")&&(e.needsLogin===void 0||typeof e.needsLogin=="boole\
an"),Wa=(e,t)=>ng(e)&&Object.keys(e).length===2&&ao(e.deviceGuid,/^(?:[0-9a-f]{12}|[0-9a-f]{2}(?::[0-9a-f]{2}){5})$/i)&&e.deviceGuid===t&&Array.isArray(e.sessions)&&e.sessions.every(
w1)&&new Set(e.sessions.map(n=>dt(n.account))).size===e.sessions.length});var xT,S1,b1,ni,og,ms,ig,ET,Lr,$a,Te,kT,xd,sg,ag,A1,FT,T1,Ot,LT,gs,NT,cg,OT,MT,hs=A(()=>{Re();xe();kr();Ql();an();Em();Um();ti();Lt();rg();v();xT=G.testFlightLogin,S1=new Set([void 0,
null,"",0,"0",!1]),b1=new Set([!1,0,"0","false"]),ni=new Map,og=new Map,ms=new Map,ig=new Set,ET=Promise.resolve(),Lr=()=>ig.forEach(e=>e()),$a=()=>{let e=Storage.get(xT);return Wa(
e,Storage.get(G.appleStoreMac))?e.sessions:[]},Te=dt,kT=(e=!1)=>$a().filter(t=>e||!t.needsLogin).map(t=>t.account),xd=e=>$a().find(t=>Te(t.account)===Te(e)),sg=e=>{let t=Storage.get(
G.appleStoreMac),n={deviceGuid:t,sessions:e};if(!Wa(n,t)||!Storage.set(xT,n))throw new le(d("\u65E0\u6CD5\u4FDD\u5B58 TestFlight \u767B\u5F55\u72B6\u6001"))},ag=e=>{let t=$a(),n=t.
findIndex(r=>Te(r.account)===Te(e.account));n<0?t.push(e):t[n]=e,sg(t)},A1=(e,t)=>{let n=Te(e);ni.delete(n);let r=$a(),o=r.filter(i=>Te(i.account)!==n||!t.some(s=>i.generation===s.
generation));o.length!==r.length&&sg(o)},FT=e=>{let t=Te(e),n=ms.get(t);if(n)return n;ni.delete(t);let r=Promise.resolve().then(async()=>{let o=$a(),i=o.filter(a=>Te(a.account)===t);
i.length&&(sg(o.map(a=>Te(a.account)===t?{...a,needsLogin:!0}:a)),Lr());let s=new Map(i.map(a=>[JSON.stringify([a.accountId,a.dsId]),a]));for(let a of s.values())await jA(a.accountId,
a.dsId);A1(t,i)}).finally(()=>{ms.delete(t)});return ms.set(t,r),r},T1=e=>Storage.get(G.appleStoreMac)===e,Ot=(e,t)=>{let n=xd(e);if(ms.has(Te(e))||!n||n.needsLogin||t&&n.generation!==
t)throw new le(d("TestFlight \u672A\u767B\u5F55\u6216\u4F1A\u8BDD\u5DF2\u53D8\u66F4\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u6216\u91CD\u8BD5"));return n},LT=e=>{let t=xd(e);return t&&
!t.needsLogin?t.generation:void 0},gs=e=>(ig.add(e),()=>{ig.delete(e)}),NT=()=>ni.clear(),cg=e=>{if(ms.has(Te(e.account)))return;let t=xd(e.account);t?.generation!==e.generation||t.
sessionId!==e.sessionId||t.needsLogin||(ag({...t,needsLogin:!0}),Lr())},OT=async({appleId:e,password:t,code:n},r)=>{let o=Te(e);if(ms.has(o))throw new le(d("TestFlight \u8D26\u53F7\u6B63\u5728\u5220\u9664\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"));
let i=n?.trim();if(!o||!t)throw new le(d("\u8BF7\u8F93\u5165\u7528\u6237\u540D\u3001\u5BC6\u7801"));if(i&&!/^\d{6}$/.test(i))throw new le(d("\u8BF7\u8F93\u5165\u516D\u4F4D\u6570\u5B57\u9A8C\u8BC1\u7801"));
let s=$t(),a={};ni.set(o,a);let c=()=>{if(r?.throwIfAborted(),ni.get(o)!==a)throw new le(d("TestFlight \u767B\u5F55\u5DF2\u53D6\u6D88"));if(!T1(s))throw new le(d("\u8BBE\u5907\u8EAB\u4EFD\u5DF2\u91CD\u7F6E\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 Tes\
tFlight"))},l=ET.then(async()=>{c();let p=xd(o),{parsed:u,response:f,hasAmd:m}=await od({appleId:e.trim(),password:t,code:i},{guid:s,headers:Nb,useSignatureCache:q.experimental.sapSignCache});
c();let h=ke(u),g=ke(h.accountInfo);if(typeof g.appleId!="string"||!g.appleId.trim()||!S1.has(h.failureType)||b1.has(h["m-allowed"]))throw new le(d("Apple \u672A\u63A5\u53D7 TestFlight \u767B\u5F55\uFF0C\u8BF7\u68C0\u67E5\u8D26\u53F7\u3001\u5BC6\
\u7801\u6216\u9A8C\u8BC1\u7801"),El(h,{appleId:e.trim(),password:t,code:i}));if(Te(g.appleId)!==o)throw new le(d("Apple \u8FD4\u56DE\u7684\u8D26\u53F7\u4E0E\u8BF7\u6C42\u767B\u5F55\u7684 TestFlight \u8D26\u53F7\u4E0D\u5339\u914D"));
if(!m)throw new le(d("TestFlight \u767B\u5F55\u7F3A\u5C11\u8BBE\u5907\u9A8C\u8BC1\u51ED\u636E\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"));let y=Object.fromEntries(f.cookies.filter(I=>I.
domain===".apple.com"&&I.path==="/"&&I.value&&(!I.expiresDate||I.expiresDate.getTime()>Date.now())).map(I=>[I.name,I.value])),w=Object.entries(y).find(([I])=>/^(?:x-)?dsid$/i.test(
I))?.[1],b=Gm(h.dsPersonId??h.dsId??g.dsPersonId??f.headers.get("x-dsid")??w);if(w&&w!==b||!Object.keys(y).some(I=>I.toLowerCase()===`mz_at_ssl-${b}`))throw new le(d("Apple \u672A\u8FD4\u56DE\u5339\u914D\u8D26\u53F7\
\u7684 TestFlight \u767B\u5F55 Cookie"));let S=f.headers.get("x-set-apple-store-front")??f.headers.get("x-apple-request-store-front");if(!S||!/^\d+-\d+(?:,\d+)?$/.test(S))throw new le(
d("Apple \u672A\u8FD4\u56DE\u5B8C\u6574\u7684 TestFlight \u5546\u5E97\u5730\u533A\u6807\u8BC6"));if(p&&b!==p.dsId)throw new le(d("Apple \u8FD4\u56DE\u7684\u8D26\u53F7\u4E0E\u5DF2\u4FDD\u5B58\u7684 TestFlight \u8D26\u53F7\u4E0D\u5339\u914D"));
let T={dsId:b,storeCookies:y,storeFrontIdentifier:S,deviceVendorId:p?.deviceVendorId??UUID.string().toUpperCase()};c();let P=await Km(T,p?.accountId);c(),ag({...T,...P,account:e.trim(),
generation:UUID.string()}),Lr()});ET=l.catch(()=>{});try{await l}finally{ni.get(o)===a&&ni.delete(o)}},MT=async e=>{let t=Ot(e.account,e.generation);if(t.sessionId!==e.sessionId)return t;
let n=JSON.stringify([t.account,t.generation,t.sessionId]),r=og.get(n);if(r)return r;let o=Km(t,t.accountId).then(i=>{let s=Ot(t.account,t.generation);if(s.sessionId!==t.sessionId)
return s;let a={...s,...i};return ag(a),a}).catch(i=>{throw i instanceof Qo&&cg(t),i});og.set(n,o);try{return await o}finally{og.delete(n)}}});var I1,qa,lg,ja,co,dg,P1,rr,Za,kd=A(()=>{v();an();Un();Td();ti();hs();I1=100,qa=new Map,lg=()=>new Error(d("TestFlight \u4E0B\u8F7D\u8BF7\u6C42\u5DF2\u53D6\u6D88")),ja=(e,t)=>{let n=Te(
e);(t===void 0||qa.get(n)?.sessionId===t)&&qa.delete(n)},co=(e,t)=>{t?.throwIfAborted(),Ot(e.account,e.generation)},dg=async(e,t,n,r)=>{let o=n?.signal;o?.throwIfAborted();let i=await tT(
e,t,n,r);return co(e,o),i},P1=(e,t,n)=>{throw e instanceof vt?(n?.throwIfAborted(),e.status===401?(cg(t),new le(d("TestFlight \u4F1A\u8BDD\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"))):
e.status===403?new Error(d("TestFlight \u62D2\u7EDD\u8BBF\u95EE\uFF0C\u8BF7\u786E\u8BA4\u6B64\u8D26\u53F7\u7684 App \u6216\u6784\u5EFA\u6743\u9650")):e):e},rr=async(e,t,n,r)=>{let o=n?.
signal,i=Ot(e.account,e.generation),s=a=>dg(a,t,n,r);return s(i).catch(async a=>{if(!(a instanceof vt)||![401,403].includes(a.status))throw a;o?.throwIfAborted(),a.status===401&&ja(
i.account,i.sessionId);let c=await us(MT(i),o,lg);return s(c).catch(l=>P1(l,c,o))})},Za=async(e,t,n)=>{let r=Ot(e),o=JSON.stringify(t),i=qa.get(e);(i?.generation!==r.generation||i.
sessionId!==r.sessionId)&&(i={generation:r.generation,sessionId:r.sessionId,entries:new Map},qa.set(e,i));let s=i.entries.get(o);if(s!==void 0)return JSON.parse(s);let a=await n(r);
if(Ot(r.account,r.generation).sessionId!==r.sessionId||qa.get(e)!==i)return a;if(i.entries.delete(o),i.entries.size>=I1){let l=i.entries.keys().next();l.done||i.entries.delete(l.value)}
return i.entries.set(o,JSON.stringify(a)),a}});var _T,VT=A(()=>{Re();jt();tg();Na();Td();za();ds();ti();Bm();kd();hs();_T=async(e,t,n,r,o)=>{let i=`${ei(e,t)}/builds/${qt(n)}/install`,s=XA(),a=Ha(),c=await us(Fa(a,e.dsId,{useCache:q.
experimental.sapSignCache}),o,lg),{fallbackRegion:l}=fs(),p=m=>({method:"POST",headers:JA(r),body:JSON.stringify({kbSync:c,udid:s,deviceGuid:a,deviceName:er.deviceName,storefrontId:m,
isFromAutoUpdate:!1}),signal:o}),u=e.storeFrontIdentifier,{data:f}=await rr(e,i,p(u)).catch(m=>{if(!(m instanceof Ba)||!l)throw m;let h=nr(l);if(!h)throw m;let g=u.replace(/^\d+/,h);
if(g===u)throw m;return o?.throwIfAborted(),dg(Ot(e.account,e.generation),i,p(g))});return pT(f,a,r)}});var UT,BT,HT,zT,GT,KT,WT,$T,qT,jT=A(()=>{v();vd();ds();ti();kd();UT=(e,t)=>PT(e,(n,r,o)=>rr(e,n,r,o),()=>co(e,t),t),BT=(e,t)=>{let n=new Map;for(let r of e){if(!r)continue;let o=t(
r);n.has(o)||n.set(o,r)}return[...n.values()]},HT=async(e,t,n)=>{let r=await rr(e,t),o=await Sd(r,i=>rr(e,t,void 0,i));return[r,...o].flatMap(i=>ls(i.data,n))},zT=(e,t)=>Za(e,["app",
t],async n=>lT((await rr(n,ei(n,t,3))).data,t)),GT=(e,t,n)=>Za(e,["versions",t,n],async r=>{let o=`${ei(r,t)}/platforms/${qt(n)}/trains`,i=(await HT(r,o,"trains")).map(cT);return[...new Set(
i.filter(s=>!!s))]}),KT=(e,t,n,r)=>Za(e,["builds",t,n,r],async o=>{let i=`${ei(o,t)}/platforms/${qt(n)}/trains/${qt(r)}/builds`,s=await HT(o,i,"builds");return BT(s.map(a=>bd(a,r)),
a=>a.id)}),WT=async(e,t,n,r)=>{let o=`${ei(e,t)}/builds/${qt(n)}`,{data:i}=await rr(e,o,r?{signal:r}:void 0);return dT(i,t,n)},$T=(e,t,n)=>Za(e,["build",t,n],r=>WT(r,t,n)),qT=async(e,t,n,r)=>{
let o=()=>co(e,n),i=new Set(t.map(p=>String(p.appAdamId))),s=t.map(({appAdamId:p,bundleId:u,version:f,build:m})=>({appAdamId:p,bundleId:u,cfShortVersion:f,cfBundleVersion:m,appPlatform:"\
ios"})),a=`/v4/accounts/${qt(e.accountId)}/updatableApps`,{data:c}=await rr(e,a,{method:"POST",useQueryProfile:!0,signal:n,body:JSON.stringify({installedApps:s})}),l=BT(ls(c,"updat\
ableApps").map(p=>{let{appAdamId:u,buildId:f}=ke(p),m=ge(u),h=ge(f);if(!m||!h||!/^[1-9]\d*$/.test(h))throw new Error(d("TestFlight \u8FD4\u56DE\u7684\u66F4\u65B0\u6784\u5EFA\u65E0\u6548"));
return i.has(m)?{appId:m,buildId:h}:void 0}),p=>p.appId);return r(e,l,o,{signal:n,page:(p,u,f)=>rr(e,p,u,f),build:({appId:p,buildId:u})=>WT(e,p,u,n)})}});var ZT,st,YT=A(()=>{v();vd();VT();ds();jT();kd();hs();ZT=e=>Pn(e.expiration)?{...e,available:!1}:e,st=class{static async login(t,n){await OT(t,n),ja(t.appleId)}static accounts(t=!1){
return kT(t)}static accountRevision(t){return LT(t)}static async deleteAccount(t){await FT(t),ja(t)}static createUpdateBatch(t){let n=IT();return async(r,o)=>{t.throwIfAborted();let i=Ot(
r),s=await ST(i,o);return co(i,t),s.length?qT(i,s,t,n):[]}}#e;constructor(t){this.#e=Te(t)}async readCachedApps(t){t?.throwIfAborted();let n=Ot(this.#e),r=await wT(n);return co(n,t),
r}async listApps(t,n=!1){t?.throwIfAborted();let r=Ot(this.#e);return n&&ja(this.#e),UT(r,t)}async readCachedUpdates(t,n){if(n.throwIfAborted(),!t.length)return[];let r=Ot(this.#e);
return Jm(r,t,()=>co(r,n))}async getAppInfo(t){let n=await zT(this.#e,t);return n.latest&&Pn(n.latest.expiration)?{...n,latest:void 0}:n}listVersions(t,n){return GT(this.#e,t,n)}async listBuilds(t,n,r){
return(await KT(this.#e,t,n,r)).map(ZT)}async getBuildInfo(t,n){let r=await $T(this.#e,t,n);return ZT(r)}async getDownloadInfo(t,n,r,o){o?.throwIfAborted();let i=Ot(this.#e);if(!ln(
t))throw new Error(d("\u5F53\u524D\u4EC5\u652F\u6301\u4E0B\u8F7D iOS \u683C\u5F0F\u7684 Beta \u5305"));if(!Fr(n,r))throw new Error(d("\u6B64 TestFlight \u6784\u5EFA\u4E0D\u53EF\u4E0B\u8F7D"));
return _T(i,t.id,n.id,r,o)}}});var C1,R1,Fe,Mt,Nr,Or=A(()=>{C1=/^(?:(?:RSD|AFC|ERR|CDTUNNEL|TUNNEL|BRIDGE|XPC)_[A-Z0-9_]{1,48}|SCRIPT_API_ACCESS_DENIED|E(?:ACCES|PERM|NOENT|IO|NOTDIR|ADDRINUSE|ADDRNOTAVAIL|CONNABORTED|CONNREFUSED|CONNRESET|HOSTUNREACH|NETDOWN|NETUNREACH|PIPE|TIMEDOUT))$/,
R1=/^(?:(?:Abort|Syntax|Type|Range|Reference|Timeout|IncompleteRead|ConnectionRefused|ConnectionReset|Connection|BrokenPipe|JSONDecode|Value|Key|Import|ModuleNotFound|FileNotFound|Permission|Indentation|Runtime|OS)Error)$/,
Fe=e=>{let t=e,n=[t?.code,t?.message,e].find(r=>typeof r=="string"&&C1.test(r));return n!==void 0?n:typeof t?.code=="number"&&Number.isSafeInteger(t.code)?t.code:[t?.name,e].find(r=>typeof r==
"string"&&R1.test(r))??"unknown"},Mt=class{constructor(t,n,r={}){this.phase=t;this.context=r;this.reason=Fe(n)}phase;context;reason},Nr=(e,t,n,r)=>{let o=e?.cause,i=o instanceof Mt?
o:void 0,s=i?.context.attempts??r;return{phase:i?.phase??t,code:Fe(e),...i&&{reason:i.reason,...i.context},...s!==void 0&&{attempts:s},...n!==void 0&&{elapsedMs:Math.max(0,Date.now()-
n)}}}});var se,_t,dn=A(()=>{se=(e,t,n)=>new Promise((r,o)=>{let i=()=>{c!==void 0&&clearTimeout(c),n?.removeEventListener("abort",a)},s=l=>{i(),o(l)},a=()=>s(n?.reason??new Error("RSD_TRAN\
SPORT_ABORTED")),c=t===void 0?void 0:setTimeout(()=>s(new Error("RSD_TRANSPORT_TIMEOUT")),t);n?.addEventListener("abort",a),n?.aborted&&a(),e.then(l=>{i(),r(l)},s)}),_t=async(e,t)=>{
let n=new Uint8Array(t);for(let r=0;r<t;){let o=await e.read(t-r);if(!o?.length||o.length>t-r)throw new Error("RSD_TRANSPORT_EOF");n.set(o,r),r+=o.length}return n}});var v1,XT,Ya,Xa,pg=A(()=>{Wf();Ul();dn();v1=new TextEncoder,XT=new TextDecoder,Ya=e=>!!e&&typeof e=="object"&&!Array.isArray(e)&&!(e instanceof Date)&&!(e instanceof Uint8Array),Xa=
async(e,t,n=1e4,r=65536)=>{let o=(s,a,c)=>{let l=v1.encode(_l(s)),p=new Uint8Array(4+l.length);return new DataView(p.buffer).setUint32(0,l.length),p.set(l,4),c?.throwIfAborted(),se(
e.write(p),a,c)},i=(s,a)=>(a?.throwIfAborted(),se((async()=>{let c=new DataView((await _t(e,4)).buffer).getUint32(0);if(c<1||c>r)throw new Error("RSD_PLIST_FRAME_SIZE");let l=await _t(
e,c);return XT.decode(l.subarray(0,8))==="bplist00"?Yi(l):jo(XT.decode(l),p=>new Uint8Array(Buffer.from(p.replace(/\s/g,""),"base64")))})(),s,a));try{await o({Label:"IPA-Tool",ProtocolVersion:"\
2",Request:"RSDCheckin"},n,t);for(let s of["RSDCheckin","StartService"]){let a=await i(n,t);if(!Ya(a)||a.Request!==s||a.Error)throw new Error("RSD_SERVICE_CHECKIN_FAILED")}return{writePlist:o,
readPlist:i}}catch(s){throw await e.close(),s}}});var ug,JT,D1,E1,Ja,QT,eI,fg=A(()=>{pg();ug=8e3,JT=1e4,D1=3e5,E1=["CFBundleIdentifier","CFBundleDisplayName","CFBundleName","CFBundleShortVersionString","CFBundleVersion","iTunesMet\
adata"],Ja=e=>typeof e=="string"?e:void 0,QT=async(e,t)=>{let n=await Xa(e,t,ug,8388608);await n.writePlist({Command:"Browse",ClientOptions:{ApplicationType:"User",ReturnAttributes:E1}},
ug,t);let r=Date.now()+ug,o=[];for(;Date.now()<r;){let i=await n.readPlist(Math.max(1,r-Date.now()),t);if(!Ya(i)||"Error"in i)return;let s=Array.isArray(i.CurrentList)?i.CurrentList:
[];for(let a of s)Ya(a)&&o.push({bundleId:Ja(a.CFBundleIdentifier),displayName:Ja(a.CFBundleDisplayName),name:Ja(a.CFBundleName),version:Ja(a.CFBundleShortVersionString),build:Ja(a.
CFBundleVersion),storeMetadata:a.iTunesMetadata instanceof Uint8Array?a.iTunesMetadata:void 0});if(i.Status==="Complete")return o}},eI=async(e,t,n,r,o)=>{let i=await Xa(e,n,JT);n.throwIfAborted(),
r({}),await o?.(),n.throwIfAborted();try{await i.writePlist({Command:"Install",PackagePath:t,ClientOptions:{PackageType:"Customer"}},JT);let s=Date.now()+D1;for(;Date.now()<s;){let a=await i.
readPlist(Math.max(1,s-Date.now()));if(!Ya(a))return{kind:"unknown",cause:new Error("RSD_INSTALL_INVALID_REPLY")};if(a.Error)return{kind:"rejected",code:String(a.Error),description:a.
ErrorDescription==null?void 0:String(a.ErrorDescription)};if(a.Status==="Complete")return{kind:"complete"};let c=typeof a.PercentComplete=="number"&&Number.isFinite(a.PercentComplete)&&
a.PercentComplete>=0&&a.PercentComplete<=100?a.PercentComplete:void 0,l=typeof a.Status=="string"?a.Status:void 0;n.aborted||r({percent:c,status:l})}return{kind:"unknown",cause:new Error(
"RSD_INSTALL_RESULT_TIMEOUT")}}catch(s){return{kind:"unknown",cause:s}}}});var Fd,ri,Ld,Qa,tI,ec,nI,lo=A(()=>{Fd={classic:"direct",remote:"wireless"},ri="com.apple.mobile.installation_proxy.shim.remote",Ld="com.apple.remote.installcoordination_proxy",Qa="\
com.apple.syslog_relay.shim.remote",tI={installationProxy:{backend:"rsd",service:ri},installCoordination:{backend:"rsd",service:Ld},homeInstall:{backend:"rsd",service:Qa}},ec={direct:{
...tI,afc:{backend:"classic",service:"com.apple.afc"}},wireless:{...tI,afc:{backend:"rsd",service:"com.apple.afc.shim.remote"}}},nI=e=>Object.values(ec[e]).flatMap(({backend:t,service:n})=>t===
"rsd"?[n]:[])});var x1,Dt,po=A(()=>{Dt=()=>x1??=require("node:crypto")});var oi,tc,mg=A(()=>{oi=(...e)=>{let t=[];for(let[n,r]of e){if(!Number.isInteger(n)||n<0||n>255)throw new Error("RSD_PAIRING_REPLY");r.length||t.push(Uint8Array.of(n,0));for(let o=0;o<
r.length;o+=255){let i=r.subarray(o,o+255);t.push(Uint8Array.of(n,i.length),i)}}return new Uint8Array(Buffer.concat(t))},tc=e=>{let t=new Map,n;for(let r=0;r<e.length;){let o=e[r],
i=e[r+1];if(r+2>e.length||r+2+i>e.length||t.has(o)&&n!==o)throw new Error("RSD_PAIRING_REPLY");let s=e.subarray(r+2,r+2+i);t.set(o,new Uint8Array(Buffer.concat([t.get(o)??new Uint8Array,
s]))),n=o,r+=i+2}return t}});var uo,rI,nc,iI,k1,Nd,Rn,or,gg,oI,Od,sI=A(()=>{dn();mg();uo=new TextEncoder,rI=new TextDecoder("utf-8",{fatal:!0}),nc=uo.encode("RPPairing"),iI=new Uint8Array,k1=new Uint8Array(Buffer.
from("302e020100300506032b657004220420","hex")),Nd=(...e)=>new Uint8Array(Buffer.concat(e)),Rn=e=>new Uint8Array(e).buffer,or=e=>new Error(e),gg=async(e,t,n=iI)=>{let r=await crypto.
subtle.importKey("raw",Rn(e),"HKDF",!1,["deriveBits"]);return new Uint8Array(await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-512",salt:Rn(n),info:Rn(uo.encode(t))},r,256))},oI=
async(e,t,n)=>new Uint8Array(await crypto.chacha20Poly1305.encrypt({key:Rn(e),nonce:Rn(t)},Rn(n))),Od=class{constructor(t){this.connection=t}connection;sequence=0;secret=iI;async exchange(t){
let n=uo.encode(JSON.stringify({message:t,originatedBy:"host",sequenceNumber:this.sequence++}));if(n.length>65535)throw or("RSD_PAIRING_FRAME");return await this.connection.write(Nd(
nc,Uint8Array.of(n.length>>>8,n.length&255),n)),this.receive()}async receive(){let t=await _t(this.connection,nc.length+2);if(!nc.every((o,i)=>o===t[i]))throw or("RSD_PAIRING_FRAME");
let n=new DataView(t.buffer).getUint16(nc.length),r=JSON.parse(rI.decode(await _t(this.connection,n)))?.message;return r?.plain?._0??r}async probe(){let n=(await this.exchange({plain:{
_0:{request:{_0:{handshake:{_0:{hostOptions:{attemptPairVerify:!0},wireProtocolVersion:19}}}}}}}))?.response?._1?.handshake?._0;if(!n||n.deviceOptions?.allowsIncomingTunnelConnections===
!1)throw or("RSD_PAIRING_UNREACHABLE")}async verify(t,n){let r=await this.exchange({plain:{_0:{event:{_0:{pairingData:{_0:{data:Buffer.from(t).toString("base64"),kind:"verifyManual\
Pairing",startNewSession:n===2}}}}}}}),o=r?.event?._0??r,i=o?.pairingData?._0?.data??o?.pairingData?.data;if(typeof i!="string")throw or("RSD_PAIRING_REPLY");let s=tc(new Uint8Array(
Buffer.from(i,"base64"))),a=s.has(7);if(a&&n===4&&await this.sendFailure().catch(()=>{}),a)throw or("RSD_PAIRING_REJECTED");let c=s.get(6);if(c?.length!==1||c[0]!==n)throw or("RSD_\
PAIRING_REPLY");return s}async sendFailure(){let t=uo.encode(JSON.stringify({message:{plain:{_0:{event:{_0:{pairVerifyFailed:{}}}}}},originatedBy:"host",sequenceNumber:this.sequence++}));
await this.connection.write(Nd(nc,Uint8Array.of(t.length>>>8,t.length&255),t))}async validate({identifier:t,privateKey:n}){let r=await crypto.subtle.generateKey("X25519",!1,["deriv\
eBits"]),o=new Uint8Array(await crypto.subtle.exportKey("raw",r.publicKey)),s=(await this.verify(oi([6,Uint8Array.of(1)],[3,o]),2)).get(3);if(s?.length!==32)throw or("RSD_PAIRING_R\
EPLY");let a=await crypto.subtle.importKey("raw",Rn(s),"X25519",!1,[]);if(this.secret=new Uint8Array(await crypto.subtle.deriveBits({name:"X25519",public:a},r.privateKey,256)),this.
secret.every(u=>u===0))throw or("RSD_PAIRING_REPLY");let c=await gg(this.secret,"Pair-Verify-Encrypt-Info",uo.encode("Pair-Verify-Encrypt-Salt")),l=new Uint8Array(Buffer.from(n,"he\
x")),p=Nd(k1,l);try{let u=await crypto.subtle.importKey("pkcs8",Rn(p),"Ed25519",!1,["sign"]),f=uo.encode(t),m=new Uint8Array(await crypto.subtle.sign("Ed25519",u,Rn(Nd(o,f,s)))),h=new Uint8Array(
12);h.set(uo.encode("PV-Msg03"),4);let g=await oI(c,h,oi([1,f],[10,m]));await this.verify(oi([6,Uint8Array.of(3)],[5,g]),4)}finally{c.fill(0),l.fill(0),p.fill(0)}}async openTunnel(){
let t=await gg(this.secret,"ClientEncrypt-main"),n=await gg(this.secret,"ServerEncrypt-main"),r=new Uint8Array(12);try{let o=Buffer.from(this.secret).toString("base64"),i=uo.encode(
JSON.stringify({request:{_0:{createListener:{key:o,transportProtocolType:"tcp"}}}})),s=await oI(t,r,i),c=(await this.exchange({streamEncrypted:{_0:Buffer.from(s).toString("base64")}}))?.
streamEncrypted?._0;if(typeof c!="string")throw or("RSD_PAIRING_REPLY");let l=await crypto.chacha20Poly1305.decrypt({key:Rn(n),nonce:Rn(r)},Rn(new Uint8Array(Buffer.from(c,"base64")))),
p=JSON.parse(rI.decode(l))?.response?._1?.createListener?.port;if(!Number.isInteger(p)||p<=0||p>65535)throw or("RSD_PAIRING_REPLY");return{port:p,key:this.secret}}finally{t.fill(0),
n.fill(0)}}close(){return this.secret.fill(0),this.connection.close()}}});var aI,ii,rc,ys=A(()=>{aI=require("node:net");dn();ii=e=>{let t=[],n=0,r=!1,o,i,s=a=>{o??=a,r=!0,i?.()};return e.on("error",s),e.on("end",()=>s()),e.on("close",()=>s()),e.on("data",
a=>{if(!r){if(n+a.length>256*1024){e.destroy(new Error("RSD_TRANSPORT_CONTROL_OVERFLOW"));return}t.push(new Uint8Array(a)),n+=a.length,i?.()}}),{async read(a){for(;!t.length&&!r;){
if(i)throw new Error("RSD_TRANSPORT_CONCURRENT_READ");await new Promise(p=>{i=p}),i=void 0}if(!t.length&&o)throw o;if(!t.length)return null;let c=t[0],l=c.subarray(0,a);return l.length===
c.length?t.shift():t[0]=c.subarray(l.length),n-=l.length,l},write:a=>new Promise((c,l)=>{if(r){l(o??new Error("RSD_TRANSPORT_CONNECTION_LOST"));return}e.write(a,p=>p?l(p):c())}),close:async()=>{
s(),e.destroy()}}},rc=async(e,t,n,r)=>{r.throwIfAborted();let o=(0,aI.createConnection)({host:e,port:t,noDelay:!0}),i=ii(o);try{return await se(new Promise((s,a)=>{o.once("connect",
s),o.once("error",a),o.once("close",()=>a(new Error("RSD_TRANSPORT_CONNECTION_LOST")))}),n,r),i}catch(s){throw await i.close(),s}}});var oc,ws,cI,lI,hg=A(()=>{Or();ys();oc={primaryHost:"10.7.0.1",alternateHost:"10.7.0.2",pairingPorts:{first:49152,last:51200}},ws=e=>({kind:"wireless",host:e,...e===oc.primaryHost&&
{alternateHosts:[oc.alternateHost]}}),cI=()=>ws(oc.primaryHost),lI=async(e,t,n)=>{for(let r of e.alternateHosts??[]){n.throwIfAborted();try{return{path:ws(r),connection:await rc(r,
t,350,n)}}catch(o){if(n.throwIfAborted(),["SCRIPT_API_ACCESS_DENIED","RSD_PERMISSION_DENIED","ERR_PRO_REQUIRED"].includes(String(Fe(o))))throw o}}}});var fI,Ud,dI,F1,pI,L1,N1,wg,O1,uI,ic,Ss,Md,Sg,mI,gI,_d,hI,yg,Vd,yI,wI,SI,sc=A(()=>{po();fI=require("node:net");Or();sI();dn();ys();hg();Ud=(e,t)=>e?.host===t.host&&e.port===t.port,
dI="_remotepairing._tcp",F1=1500,pI=64,L1=200,N1=500,wg=new Set(["SCRIPT_API_ACCESS_DENIED","RSD_PERMISSION_DENIED","ERR_PRO_REQUIRED"]),O1=new TextEncoder,uI=new TextDecoder,ic=(1n<<
64n)-1n,Ss=(e,t)=>(e<<t|e>>64n-t)&ic,Md=e=>e.reduceRight((t,n)=>t*256n+BigInt(n),0n),Sg=(e,t)=>{let n=O1.encode(t);if(n.length>255)throw new Error("RSD_PAIRING_IDENTITY");let r=Md(
e.subarray(0,8)),o=Md(e.subarray(8)),i=0x736f6d6570736575n^r,s=0x646f72616e646f6dn^o,a=0x6c7967656e657261n^r,c=0x7465646279746573n^o,l=()=>{i=i+s&ic,s=Ss(s,13n)^i,i=Ss(i,32n),a=a+c&
ic,c=Ss(c,16n)^a,i=i+c&ic,c=Ss(c,21n)^i,a=a+s&ic,s=Ss(s,17n)^a,a=Ss(a,32n)},p=m=>{c^=m,l(),l(),i^=m},u=0;for(;u+8<=n.length;u+=8)p(Md(n.subarray(u,u+8)));p(BigInt(n.length)<<56n|Md(
n.subarray(u))),a^=255n,l(),l(),l(),l();let f=i^s^a^c;return Uint8Array.from([5,4,3,2,1,0],m=>Number(f>>BigInt(m*8)&255n))},mI=e=>{let t=e;return!!t&&typeof t=="object"&&Object.keys(
t).length===2&&Object.hasOwn(t,"host")&&Object.hasOwn(t,"port")&&typeof t.host=="string"&&!t.host.includes("%")&&!!(0,fI.isIP)(t.host)&&typeof t.port=="number"&&Number.isInteger(t.
port)&&t.port>0&&t.port<=65535},gI=(e,t)=>{if(!e||typeof Bonjour>"u"||!Bonjour.supportedServiceTypes?.some(r=>r.toLowerCase().replace(/\.$/,"")===dI))return Promise.resolve(void 0);
let n=new Uint8Array(Buffer.from(e,"hex"));return new Promise((r,o)=>{let i,s=!1,a=new Set,c=new Map,l=(h,g)=>{s||(s=!0,c.clear(),clearTimeout(f),t.removeEventListener("abort",u),i?.
stop(),n.fill(0),g?o(g):r(h))},p=(h,g=!1)=>{let y=wg.has(Fe(h));(y||g)&&l(void 0,y?new Error("RSD_PERMISSION_DENIED",{cause:h}):void 0)},u=()=>l(),f=setTimeout(u,5e3),m=()=>{if(s||
a.size>=8)return;let h=c.entries().next().value;if(!h)return;let[g,y]=h;c.delete(g),a.add(g),Promise.try(()=>Bonjour.resolve(y,{timeout:3e3,includePeerToPeer:!0})).then(w=>{if(s)return;
let{port:b,txtRecord:S}=w,T=S.authTag&&Buffer.from(uI.decode(S.authTag),"base64");if(T?.length!==6||!Number.isInteger(b)||b<1||b>65535)return;let P=S.identifier?uI.decode(S.identifier):
y.name;Dt().timingSafeEqual(T,Sg(n,P))&&l({port:b})}).catch(w=>p(w)).finally(()=>{a.delete(g),m()})};if(t.addEventListener("abort",u),t.aborted)return u();try{i=Bonjour.browse({type:dI,
includePeerToPeer:!0,onError:h=>p(h,!0),onFound:h=>{s||a.has(h.name)||c.has(h.name)||c.size>=64||(c.set(h.name,h),m())}}),s&&i.stop()}catch(h){p(h,!0)}})},_d={tcp:0,probe:1,verification:2},
hI=new Set(["ENETDOWN","ENETUNREACH","EHOSTUNREACH"]),yg=(e,t)=>e===void 0?t:Math.max(1,Math.min(t,e-Date.now())),Vd=async(e,t,n,r,{connection:o,deadline:i,probeTimeout:s=6e3,verifyAfterConnect:a}={})=>{
let c,l="tcp";try{if(c=new Od(o??await rc(t.host,t.port,yg(i,4e3),n)),a&&!await a()){await c.close();return}return l="probe",await se(c.probe(),yg(i,s),n),n.throwIfAborted(),l="ver\
ification",await se(c.validate(e),yg(i,2e4),n),n.throwIfAborted(),{channel:c,target:t}}catch(p){if(await c?.close(),r(l,p),n.throwIfAborted(),p?.message==="RSD_PAIRING_REJECTED")throw p}},
yI=async(e,t,n,r,o=ws(t.host))=>{let i=(a,c)=>{throw n.throwIfAborted(),new Error("RSD_TRANSPORT_ROUTE_UNAVAILABLE",{cause:new Mt(a,c)})},s=await lI(o,t.port,n).catch(a=>i("tcp",a));
if(s)return Vd(e,{host:s.path.host,port:t.port},n,i,{deadline:Date.now()+1200,connection:s.connection,verifyAfterConnect:r})},wI=async(e,t,n)=>{let r=0,o=t?"cache":"bonjour",i,s=(c,l)=>{
if(wg.has(Fe(l)))throw new Error("RSD_PERMISSION_DENIED",{cause:l});i&&_d[c]<_d[i.step]||(i={step:c,error:l,source:o})},a=(c,l)=>{r++;let p=l===void 0?void 0:Date.now()+l;return Vd(
e,c,n,s,{deadline:p})};try{let c=t?await a(t,F1):void 0;if(c)return{...c,attempts:r};n.throwIfAborted();let{host:l}=cI();if(t?.host===l&&i?.step==="tcp"&&hI.has(String(Fe(i.error))))
throw new Error("RSD_PAIRING_UNREACHABLE");o="bonjour";let p=await gI(e.altIrk,n);if(n.throwIfAborted(),!p)throw new Error("RSD_PAIRING_UNREACHABLE");let u={host:l,port:p.port},f=Ud(
t,u)?void 0:await a(u);if(f)return{...f,attempts:r};throw new Error("RSD_PAIRING_UNREACHABLE")}catch(c){let l=c?.message;if(l!=="RSD_PAIRING_UNREACHABLE"&&l!=="RSD_PAIRING_REJECTED"&&
l!=="RSD_TRANSPORT_TIMEOUT")throw c;let p=l==="RSD_PAIRING_REJECTED"?"verification":i?.step??"discovery",u=l==="RSD_PAIRING_REJECTED"?c:n.aborted?"RSD_TRANSPORT_TIMEOUT":i?.error??
"RSD_PAIRING_ENDPOINT_NOT_FOUND";throw new Error(l,{cause:new Mt(p,u,{attempts:r,source:i?.source??o})})}},SI=async(e,t)=>{let{primaryHost:n,pairingPorts:{first:r,last:o}}=oc,i=0,s="\
scan",a,c=(g,y)=>{let w=Fe(y);if(wg.has(w))throw new Error("RSD_PERMISSION_DENIED",{cause:y});if(w==="RSD_PAIRING_REJECTED"||g==="tcp"&&hI.has(String(w)))throw new Error(w==="RSD_P\
AIRING_REJECTED"?w:"RSD_PAIRING_UNREACHABLE",{cause:new Mt(g,y,{attempts:i,source:s})});a&&_d[g]<_d[a.step]||(a={step:g,error:y,source:s})},l=async g=>{t.throwIfAborted(),i+=g.length;
let y=await Promise.allSettled(g.map(async b=>({port:b,connection:await rc(n,b,L1,t)}))),w=y.flatMap(b=>b.status==="fulfilled"?[b.value]:[]);try{t.throwIfAborted();for(let b of y)b.
status==="rejected"&&c("tcp",b.reason);for(let b=w.shift();b;b=w.shift()){let{port:S,connection:T}=b,P=await Vd(e,{host:n,port:S},t,c,{connection:T,probeTimeout:N1});if(P)return P}}finally{
await Promise.allSettled(w.map(({connection:b})=>b.close()))}},p=await l([r]);if(p)return p;let u=a?.step!=="verification"&&["RSD_TRANSPORT_TIMEOUT","ETIMEDOUT"].includes(String(Fe(
a?.error)));s="bonjour";let f=await gI(e.altIrk,t);t.throwIfAborted();let m=f&&(f.port!==r||u)?{host:n,port:f.port}:void 0;i+=m?1:0;let h=m&&await Vd(e,m,t,c);if(h)return h;s="scan";
for(let g=r+1;g<=o;g+=pI){let y=Math.min(pI,o-g+1),w=Array.from({length:y},(S,T)=>g+T).filter(S=>S!==f?.port),b=await l(w);if(b)return b}throw new Error("RSD_PAIRING_UNREACHABLE",{
cause:new Mt(a?.step??"discovery",a?.error??"RSD_PAIRING_ENDPOINT_NOT_FOUND",{attempts:i,source:a?.source??s})})}});var Mr,Ag,M1,Bd,bI,AI,bg,TI,Tg,II,PI,CI,RI,zn,Hd,vI,zd,Gd,ac,cc=A(()=>{xe();Ka();Ul();sc();Mr=128*1024,Ag=64*1024,M1=new TextDecoder("utf-8",{fatal:!0}),Bd=e=>typeof e=="string"&&/^[\x21-\x7e]{1,128}$/.
test(e),bI=/^[0-9a-f]{64}$/,AI=/^[0-9a-f]{32}$/,bg="302e020100300506032b657004220420",TI=e=>e&&typeof e=="object"&&!Array.isArray(e)&&!(e instanceof Uint8Array)?e:void 0,Tg=e=>{if(e instanceof
Uint8Array)return Buffer.from(e).toString("hex");if(typeof e!="string")return;let t=e.replace(/\s/g,"");if(/^(?:[0-9a-f]{2})+$/i.test(t))return t.toLowerCase();if(/^(?:[a-z0-9+/]{4})*(?:[a-z0-9+/]{2}==|[a-z0-9+/]{3}=)?$/i.
test(t))return Buffer.from(t,"base64").toString("hex")},II=e=>{if(e.length<8||e.length>Mr)throw new Error;let t=String.fromCharCode(...e.subarray(0,8))==="bplist00",n=t?"":M1.decode(
e).trim();if(!t&&!n.startsWith("{")&&!n.endsWith("</plist>"))throw new Error;return TI(t?Yi(e):n.startsWith("{")?JSON.parse(n):jo(n))},PI=e=>!!e&&Bd(e.HostID)&&Bd(e.SystemBUID)&&["\
DeviceCertificate","HostCertificate","HostPrivateKey"].every(t=>!!Tg(e[t])),CI=e=>{if(typeof e!="string"||e.length>Math.ceil(Ag/3)*4)return!1;let t=Buffer.from(e,"base64");return t.
length<=Ag&&t.toString("base64")===e&&PI(II(new Uint8Array(t)))},RI=(e,t)=>{try{let n=II(e);if(!n)throw new Error;if(t!=="remote"&&PI(n)&&e.length<=Ag)return{classic:Buffer.from(e).
toString("base64")};let r=t==="remote"?void 0:n.classic;if(r!==void 0&&!CI(r))throw new Error;if(t==="classic"&&!r)throw new Error;if(t==="classic"&&r)return{classic:r};if(r&&n.identifier===
void 0&&n.private_key===void 0&&n.privateKey===void 0&&n.alt_irk===void 0&&n.altIrk===void 0)return{classic:r};let o=n.identifier,i=Tg(n.private_key??n.privateKey),s=i?.startsWith(
bg)&&i.length===bg.length+64?i.slice(bg.length):i?.length===128?i.slice(0,64):i,a=n.alt_irk??n.altIrk,c=a===void 0||a===""?void 0:Tg(a);if(!Bd(o)||!s||!bI.test(s)||a!==void 0&&a!==
""&&(!c||!AI.test(c)))throw new Error;return{identifier:o,privateKey:s,...c&&{altIrk:c},...r&&{classic:r}}}catch{throw new Error("RSD_PAIRING_FILE_INVALID")}},zn=()=>{let e=Cn(G.rsdPairing);
if(!(typeof e!="string"||e.length>Mr))try{let t=TI(JSON.parse(e));if(!t||Object.keys(t).some(s=>!["identifier","privateKey","altIrk","classic"].includes(s)))return;let{identifier:n,
privateKey:r,altIrk:o,classic:i}=t;if(i!==void 0&&!CI(i))return;if(i&&n===void 0&&r===void 0&&o===void 0)return{classic:i};if(Bd(n)&&typeof r=="string"&&bI.test(r)&&(o===void 0||typeof o==
"string"&&AI.test(o)))return{identifier:n,privateKey:r,...o&&{altIrk:o},...i&&{classic:i}}}catch{return}},Hd=e=>{if(!Hn(G.rsdPairing,JSON.stringify(e)))throw new Error("RSD_PAIRING\
_STORE_FAILED")},vI=()=>Hn(G.rsdPairing,null),zd=()=>{let e=Cn(G.rsdTarget);return mI(e)?e:void 0},Gd=e=>Hn(G.rsdTarget,e),ac=()=>Hn(G.rsdTarget,null)});var DI,_1,V1,U1,EI,xI=A(()=>{DI=require("scripting");Or();lo();sc();dn();cc();_1=8*1024**2,V1=64*1024**2,U1=async(e,t,n,r,o)=>{let{path:i,target:s,worker:a}=e,c=zn();if(c?.identifier===
void 0)return;let l,p="pairing",u=!1,f,m=()=>f??=a.detachRoute().catch(()=>{}),h=new DI.AbortController,{signal:g}=h,y=()=>h.abort(o.reason);o.addEventListener("abort",y);let w=Date.
now(),b=setTimeout(()=>h.abort(new Error("RSD_TRANSPORT_TIMEOUT")),3500);try{o.throwIfAborted();let S=await yI(c,s,g,async()=>{l={};let R=await se(FileManager.stat(n),1200,g).then(
C=>C.size,()=>0);return g.throwIfAborted(),R>0&&R<_1&&(l.compact=!0),R>V1},i);if(!S)return l;p="tunnel-request",await(async()=>{let{port:R,key:C}=await se(S.channel.openTunnel(),1200,
g);u=!0,await a.attachRoute(S.target.host,R,C,g)})().finally(()=>S.channel.close()),p="rsd-discovery";let T=await a.connect({operation:"discovery",alternate:!0},2500,g),I=(await r(
T,g,i.kind).finally(()=>T.close()))[t];if(!I)throw new Error("RSD_SERVICE_UNAVAILABLE");return await a.register({[t]:I},g,!0),{close:m}}catch(S){return(!g.aborted||Fe(g.reason)==="\
RSD_TRANSPORT_TIMEOUT")&&console.warn("[AFC alternate]","fallback",Nr(S,p,w)),u&&await m(),l}finally{clearTimeout(b),o.removeEventListener("abort",y)}},EI=async(e,t,n,r)=>{let{backend:o,
service:i}=ec[e.path.kind].afc;if(o==="rsd"&&!Object.hasOwn(e.services,i))throw new Error("RSD_SERVICE_UNAVAILABLE");let s=await e.worker.connect({operation:"invoke",service:i,input:t},
15e3,n);if(o==="classic"||e.kind!=="remote"||!e.path.alternateHosts?.length)return{channel:s};let a,c;return{channel:{...s,close:()=>c??=s.close().finally(()=>a?.close?.())},prepareWriters:async l=>(a=
await U1(e,i,t,r,l),l.throwIfAborted(),a?.compact===!0)}}});var Kd,Ig=A(()=>{Kd=()=>{let e=Device;return e.isMac===!0||e.isiOSAppOnMac}});var LI,bs,lc,B1,kI,H1,z1,FI,G1,K1,W1,$1,q1,j1,NI,OI=A(()=>{LI=require("node:net");po();bs=5,lc=256*1024,B1=8,kI=3*lc,H1=8*1024*1024,z1=0,FI=1,G1=2,K1=3,W1=5,$1=6,q1=7,j1=8,NI=async({
port:e,token:t,maxBatchFrames:n=1,bufferedWrite:r=!1,preferredWriteSize:o,drainOnClose:i=!1})=>{let s=Number.isInteger(n)&&n>0?Math.min(n,B1):1,a=r===!0,c=new Uint8Array(Buffer.from(
t,"hex")),{createHash:l,createHmac:p,randomBytes:u}=Dt(),f=new Uint8Array(u(16)),m=j=>p("sha256",c).update(`IPA-Tool/RSD/1/${j}`).update(f).digest(),h=new Uint8Array(80);h.set(new Uint8Array(
l("sha256").update(c).digest())),h.set(f,32),h.set(new Uint8Array(m("client")),48);let g=new Uint8Array(m("server")),y=(0,LI.createConnection)({host:"127.0.0.1",port:e,noDelay:!0}),
w=Promise.withResolvers(),b=i?Promise.withResolvers():void 0,S=[],T=new Uint8Array,P=0,I=!1,R=!1,C,F,O,M=[],D=Promise.resolve(),k,N=j=>{if(R)return;R=!0,C=j,M.length=0;let H=j??new Error(
"RSD_TRANSPORT_CONNECTION_LOST");I||w.reject(H),O?.reject(H),F?.(),y.destroy()},z=j=>new Promise((H,Y)=>y.write(j,re=>re?Y(re):H())),x=async(j,H,Y,re)=>{for(let fe=H;fe<Y;fe+=kI){if(R)
throw C??new Error("RSD_TRANSPORT_CONNECTION_LOST");let E=Math.min(fe+kI,Y),_=E-fe,W=new Uint8Array(_+bs*Math.ceil(_/lc)),L=new DataView(W.buffer);for(let K=fe,X=0;K<E;){let te=Math.
min(K+lc,E),oe=j.subarray(K,te);W[X]=te===Y?re:W1,L.setUint32(X+1,oe.length),W.set(oe,X+bs),X+=bs+oe.length,K=te}await z(W)}};y.on("error",N),b&&y.on("end",()=>N()),y.on("close",()=>{
N(new Error("RSD_TRANSPORT_CONNECTION_LOST")),b?.resolve()}),y.on("connect",()=>{z(h).catch(N)}),y.on("data",j=>{if(R)return;let H=new Uint8Array(T.length+j.length);H.set(T),H.set(
j,T.length);let Y=new DataView(H.buffer),re=0;for(;H.length-re>=bs&&!R;){let fe=H[re],E=Y.getUint32(re+1);if(E>lc){N(new Error("RSD_TRANSPORT_INVALID_FRAME"));return}let _=re+bs+E;
if(_>H.length)break;let W=H.subarray(re+bs,_);if(re=_,fe===z1&&!I&&E===g.length&&Dt().timingSafeEqual(W,g))I=!0,w.resolve();else if(fe===FI&&E&&I&&P+E<=H1)S.push(W),P+=E,F?.();else if(fe===
G1&&!E&&O){let L=O;O=void 0,L.resolve()}else fe===j1&&!E&&M.length?Promise.try(()=>M.shift()?.()).catch(N):fe===K1&&!E&&I?N():N(new Error("RSD_TRANSPORT_CONNECTION_LOST"))}T=H.subarray(
re)});let V=setTimeout(()=>N(new Error("RSD_TRANSPORT_OPEN_TIMEOUT")),1e4);try{await w.promise}finally{clearTimeout(V)}let B=j=>{let H=D.then(j);return D=H.catch(()=>{}),H},ee=async j=>{
if(R)throw C??new Error("RSD_TRANSPORT_CONNECTION_LOST");let H=O=Promise.withResolvers(),Y=setTimeout(()=>N(new Error("RSD_TRANSPORT_WRITE_TIMEOUT")),35e3);try{await Promise.all([j(),
H.promise])}catch(re){throw N(re instanceof Error?re:new Error("RSD_TRANSPORT_CONNECTION_LOST")),re}finally{clearTimeout(Y)}},ie=async()=>{if(!b)return N();let j=setTimeout(()=>b.reject(
new Error("RSD_TRANSPORT_CLOSE_TIMEOUT")),15e3);try{if(R||y.end(),await b.promise,C)throw C}finally{clearTimeout(j),N()}};return{bufferedWrite:a,preferredWriteSize:o,async read(j){
if(!Number.isSafeInteger(j)||j<1)throw new Error("RSD_TRANSPORT_READ_SIZE");for(;!S.length&&!R;){if(F)throw new Error("RSD_TRANSPORT_CONCURRENT_READ");await new Promise(re=>{F=re}),
F=void 0}if(!S.length&&C)throw C;if(!S.length)return null;let H=S[0],Y=H.subarray(0,j);return Y.length===H.length?S.shift():S[0]=H.subarray(Y.length),P-=Y.length,Y},write(j,H){return B(
async()=>{let Y=(H?.batch?s:1)*lc,re=H?.buffered===!0&&a;for(let fe=0;fe<j.length;fe+=Y){let E=Math.min(fe+Y,j.length),_=re&&E===j.length?H.onDelivered:void 0;await ee(()=>(_&&M.push(
_),x(j,fe,E,_?q1:re?$1:FI)))}})},close:()=>k??=ie()}}});var _I,VI,Z1,Y1,X1,Pg,Cg,MI,Rg,dc,UI=A(()=>{po();_I=require("node:net");Or();ns();lo();OI();dn();ys();VI=128*1024,Z1=e=>typeof e=="number"&&Number.isInteger(e)&&e>0&&e<=65535,Y1=new TextDecoder(
"utf-8",{fatal:!0}),X1=new TextEncoder,Pg=async e=>{let t=new DataView((await _t(e,4)).buffer).getUint32(0);if(!t||t>VI)throw new Error("RSD_TRANSPORT_CONTROL_SIZE");let n=JSON.parse(
Y1.decode(await _t(e,t)));if(!n||typeof n!="object"||Array.isArray(n))throw new Error("RSD_TRANSPORT_CONTROL_REPLY");return n},Cg=(e,t)=>{let n=X1.encode(JSON.stringify(t));if(n.length>
VI)throw new Error("RSD_TRANSPORT_CONTROL_SIZE");let r=new Uint8Array(4+n.length);return new DataView(r.buffer).setUint32(0,n.length),r.set(n,4),e.write(r)},MI=async(e,t)=>{await se(
Cg(e,{operation:"stop"}),1e3),await t},Rg=()=>typeof Python<"u"&&typeof Python.runFile=="function",dc=class e{constructor(t,n,r,o,i,s){this.control=t;this.closed=n;this.state=r;this.
port=o;this.preferredWriteSize=i;this.directCandidate=s}control;closed;state;port;preferredWriteSize;directCandidate;queue=Promise.resolve();closing;static async open(t,n,r,o,i){return e.
start(t.kind,{host:t.host,port:n,psk:Buffer.from(r).toString("hex"),options:i},o)}static async openClassic(t,n,r,o){return e.start(n.kind,{classic:t,path:n,options:o},r)}static async start(t,n,r){
if(!Rg())throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE");r.throwIfAborted();let o=await io(),{randomBytes:i,timingSafeEqual:s}=Dt(),a=i(32),c=Promise.withResolvers(),l=Promise.
withResolvers(),p=Promise.withResolvers(),u=new Set,f={alive:!1},m,h=!1,g=!1,y=(0,_I.createServer)({noDelay:!0},w=>{if(g||m||u.size>=4){w.destroy();return}let b=ii(w);u.add(b),w.once(
"close",()=>{u.delete(b),m===b&&(f.alive=!1,p.resolve())}),se(Pg(b),1500,r).then(S=>{let T=typeof S.token=="string"?Buffer.from(S.token,"hex"):void 0;if(g||m||!T||T.length!==a.length||
!s(T,a)){b.close();return}m=b,f.alive=!0,c.resolve(b)},()=>b.close())});y.on("error",l.reject);try{r.throwIfAborted(),y.listen({host:"127.0.0.1",port:0},l.resolve),await se(l.promise,
3e3,r);let w=y.address();if(!w)throw new Error("RSD_TRANSPORT_BOOTSTRAP_ADDRESS");Python.runFile(`${o}/services/rsd/rsd_worker.py`,{env:{SCRIPTING_IPA_RSD:JSON.stringify({port:w.port,
token:a.toString("hex")})}}).then(C=>{if(C.exitCode===0)return;let F=C.output?.trimEnd().split(`
`).at(-1),O=/^([A-Za-z]+Error)(?::|$)/.exec(F??"")?.[1];c.reject(new Error("RSD_TRANSPORT_WORKER_START_FAILED",{cause:new Mt("worker-bootstrap",O,{exitCode:C.exitCode})}))},C=>{C?.
code==="SCRIPT_API_ACCESS_DENIED"?c.reject(new Error("RSD_PERMISSION_DENIED")):c.reject(C)});let b=await se(c.promise,7e3,r);y.close(),r.throwIfAborted(),h=!0,await se(Cg(b,{...n,routes:ec[t]}),
3e3,r);let S=await se(Pg(b),18e3,r),T="classic"in n?n.path.directAlternates?.length??0:0,P=S.directCandidate,I=T>0&&typeof P=="number"&&Number.isInteger(P)&&P>=0&&P<=T?P:void 0;if(typeof S.
error=="string"){let C=["RSD_CTYPES_OPENSSL_UNAVAILABLE","RSD_PAIRING_REJECTED"].includes(S.error)?S.error:"RSD_TRANSPORT_TUNNEL_FAILED",F=S.stage==="tcp"||S.stage==="tls"?S.stage:
"tunnel-handshake",O=typeof S.errno=="number"&&Number.isSafeInteger(S.errno)?S.errno:void 0;throw new Error(C,{cause:new Mt(F,S.error,{...O!==void 0&&{errno:O},...I!==void 0&&{directCandidate:I}})})}
if(!f.alive||!Z1(S.port)||T>0&&I===void 0||S.tls?.backend!=="ctypes-openssl")throw new Error("RSD_TRANSPORT_TUNNEL_FAILED");let R=typeof S.preferredWriteSize=="number"?S.preferredWriteSize:
void 0;return new e(b,p.promise,f,S.port,R,I)}catch(w){throw m&&h&&f.alive&&await MI(m,p.promise).catch(()=>{}),await m?.close(),w}finally{g=!0,a.fill(0),y.listening&&y.close();for(let w of u)
w!==m&&w.close()}}get alive(){return this.state.alive&&!this.closing}request(t){let n=this.queue.then(async()=>{if(!this.alive)throw new Error("RSD_TRANSPORT_WORKER_EXITED");let r=await se(
(async()=>(await Cg(this.control,t),Pg(this.control)))(),3e3).catch(async o=>{throw this.state.alive=!1,await this.control.close(),o});if(typeof r.error=="string")throw new Error(r.
error);return r});return this.queue=n.then(()=>{},()=>{}),n}async register(t,n,r){if((await se(this.request({operation:"register",services:t,alternate:r}),4e3,n)).registered!==!0)throw new Error(
"RSD_TRANSPORT_SERVICE_TABLE")}async attachRoute(t,n,r,o){if(o.throwIfAborted(),(await se(this.request({operation:"attachRoute",host:t,port:n,psk:Buffer.from(r).toString("hex")}),3e3,
o)).attached!==!0)throw new Error("RSD_TRANSPORT_CONTROL_REPLY")}async detachRoute(){this.alive&&await this.request({operation:"detachRoute"})}async connect(t,n,r){r?.throwIfAborted();
let o=await se(this.request(t),Math.min(n,4e3),r);if(typeof o.token!="string"||!/^[0-9a-f]{64}$/.test(o.token))throw new Error("RSD_TRANSPORT_CONTROL_REPLY");let i=NI({port:this.port,
token:o.token,maxBatchFrames:8,bufferedWrite:!0,preferredWriteSize:this.preferredWriteSize,drainOnClose:t.operation==="invoke"});if(t.operation==="invoke")return i.then(async s=>{let a=()=>s.
close().catch(async c=>{throw await this.close(),c});return r?.aborted&&await a().catch(()=>{}),r?.throwIfAborted(),{...s,close:a}});try{return await se(i,n,r)}catch(s){throw i.then(
a=>a.close(),()=>{}),s}}close(){return this.closing??=this.queue.then(async()=>{if(!this.state.alive)return this.closed;await MI(this.control,this.closed)}).catch(async()=>{await this.
control.close(),await this.closed})}}});var BI,HI,zI,J1,Q1,vg,GI=A(()=>{BI=require("node:net"),HI=([e,...t])=>t.length?{...e,directAlternates:t.map(({host:n})=>n)}:e,zI=({directAlternates:e,...t},n=0)=>({...t,host:e?.[n-
1]??t.host}),J1=e=>(0,BI.isIP)(e)===4&&e!=="0.0.0.0"&&!e.startsWith("127.")&&!e.startsWith("169.254."),Q1=["en0","en2","bridge100"],vg=()=>{let e=Device.networkInterfaces(),t=Object.
entries(e).find(([,n])=>n.some(r=>r.isInternal&&r.family==="IPv4"&&r.address.startsWith("127.")))?.[0];return t?[...new Set(Q1.flatMap(n=>(e[n]??[]).filter(r=>!r.isInternal&&r.family===
"IPv4"&&J1(r.address)).map(r=>r.address)))].slice(0,32).map(n=>({kind:"direct",host:n,loopbackInterface:t})):[]}});var Wd,Dg,eN,pc,KI,tN,WI,$I=A(()=>{Wd=require("scripting");Ig();Or();cc();lo();sc();dn();UI();GI();hg();Dg=75e3,eN=300,pc=e=>["RSD_PERMISSION_DENIED","SCRIPT_API_ACCESS_DENIED","ER\
R_PRO_REQUIRED","RSD_TRANSPORT_CLOSED","RSD_PAIRING_CANCELED","AbortError"].includes(String(Fe(e))),KI=(e,t)=>!!t&&t.identifier===e.identifier&&t.privateKey===e.privateKey&&t.altIrk===
e.altIrk,tN=(e,t)=>KI(e,t)&&t?.classic===e.classic,WI=(e,t)=>{let n,r,o,i,s=!1,a=!1,c=0,l=0,p=new Set,u=new Set,f={classic:new Set,remote:new Set},m=(E,_)=>{let W=f[E];return W.add(
_),_.finally(()=>W.delete(_)).catch(()=>{}),_},h=async E=>{for(;E.size;)await Promise.allSettled([...E])},g=()=>Promise.all(Object.values(f).map(h)),y=()=>!Kd()&&Rg(),w=()=>l,b=()=>n?.
worker.alive?n.kind:void 0,S=(E,_)=>(E.add(_),()=>{E.delete(_)}),T=E=>{E!==n&&(n=E,u.forEach(_=>_()))},P=()=>{let E=n;if(!E?.worker.alive)return;if(E.path.kind!=="direct")return E;
let{host:_,loopbackInterface:W}=E.path;if(vg().some(L=>L.host===_&&L.loopbackInterface===W))return E;m(E.kind,E.worker.close()),a=!0,console.warn("[RSD tunnel]","disconnected",{kind:E.
kind,code:"RSD_DIRECT_BINDING_CHANGED"}),T()},I=async(E,_,W,L,K)=>{try{W.phase="rsd-discovery";let X=await E.connect({operation:"discovery"},12e3,_),te=await e(X,_,Fd[L]).finally(()=>X.
close());return await E.register(te,_),_.throwIfAborted(),te}catch(X){let te=m(L,E.close());throw K?.(te),X}},F={classic:{timeout:2e4,material:E=>E.classic,open:async(E,_,W)=>{let L=vg(),
K=new Error("RSD_PAIRING_UNREACHABLE");for(;L.length;){_.throwIfAborted(),W.attempts++,W.directCandidate=void 0;let X=HI(L),te;try{W.phase="classic-session";let oe=await dc.openClassic(
E,X,_,t());W.directCandidate=oe.directCandidate;let ae=await I(oe,_,W,"classic",U=>{te=U});return{worker:oe,services:ae,kind:"classic",path:zI(X,oe.directCandidate)}}catch(oe){if(Fe(
oe)==="RSD_PAIRING_REJECTED"||pc(oe))throw oe;_.throwIfAborted();let ae=oe?.cause,U=ae instanceof Mt?ae:void 0,ne=W.directCandidate??U?.context.directCandidate;if(ne===void 0)throw oe;
L.splice(ne,1),K=oe,L.length&&await te?.catch(()=>{})}}throw K}},remote:{timeout:7e4,material:({identifier:E,privateKey:_,altIrk:W})=>E===void 0?void 0:{identifier:E,privateKey:_,...W&&
{altIrk:W}},open:async(E,_,W)=>{let{channel:L,target:K,attempts:X}=await wI(E,zd(),_);W.attempts=X;try{_.throwIfAborted(),W.phase="tunnel-request";let{port:te,key:oe}=await se(L.openTunnel(),
15e3,_);W.phase="worker-bootstrap";let ae=ws(K.host),U=await dc.open(ae,te,oe,_,t()),ne=await I(U,_,W,"remote");return{worker:U,services:ne,kind:"remote",path:ae,target:K}}finally{
m("remote",L.close())}}}},O=(E,_,W,L)=>{let K=F[E],X=K.material(_);if(X===void 0)return[];let te={phase:"discovery",attempts:0,kind:E,path:Fd[E]},oe=new Wd.AbortController,ae=()=>oe.
abort(W.reason);W.addEventListener("abort",ae),W.aborted&&ae();let U=setTimeout(()=>oe.abort(new Error("RSD_TRANSPORT_TIMEOUT")),K.timeout),me=(async()=>{let $=f[E];return $.size&&
await se(h($),void 0,oe.signal),oe.signal.throwIfAborted(),K.open(X,oe.signal,te)})().then($=>{if(oe.signal.aborted)throw m(E,$.worker.close()),oe.signal.reason;return $}).then($=>({
session:$,diagnostic:te}),$=>{let he={error:$,diagnostic:te};return(!oe.signal.aborted||Fe($)!==Fe(oe.signal.reason))&&L(he),he}).finally(()=>{clearTimeout(U),W.removeEventListener(
"abort",ae)});return[{controller:oe,result:me,diagnostic:te,kind:E}]},M=async(E,_,W,L)=>{_.throwIfAborted();let K,X=Object.keys(Fd).flatMap($=>O($,E,_,he=>{pc(he.error)&&(K=he,Object.
assign(W,he.diagnostic)),L?.(he.error)})),te=new Set(X.map($=>$.result)),oe=X.find($=>$.diagnostic.kind==="classic"),ae,U=new Error("RSD_UNPAIRED"),ne=$=>{if(Object.assign(W,$.diagnostic),
pc($.error))throw $.error;U=$.error},me=async $=>{if($.session?.kind!=="remote"||!oe||!te.has(oe.result))return $;let he=await se(Promise.race([oe.result,$.session.worker.closed.then(
()=>{})]),eN,_).catch(wn=>{if(_.throwIfAborted(),Fe(wn)!=="RSD_TRANSPORT_TIMEOUT")throw wn});return _.throwIfAborted(),he&&te.delete(oe.result),he&&!he.session&&ne(he),he?.session?.
worker.alive?he:$};try{for(;te.size;){let $=await se(Promise.race(te),void 0,_);for(let he of X)he.diagnostic===$.diagnostic&&te.delete(he.result);if(_.throwIfAborted(),K&&ne(K),!$.
session){ne($);continue}if($=await me($),K&&ne(K),!$.session?.worker.alive){U=new Error("RSD_TRANSPORT_WORKER_EXITED");continue}return Object.assign(W,$.diagnostic),ae=$,$.session}
throw U}finally{for(let $ of X)$.diagnostic!==ae?.diagnostic&&($.controller.abort(new Error("RSD_TRANSPORT_CLOSED")),m($.kind,$.result.then(he=>he.session?.worker.close())))}},D=()=>{
let E=zn();if(!E)throw new Error("RSD_UNPAIRED");let _=new Wd.AbortController,W=Date.now(),L=a||n!==void 0,K={phase:"discovery",attempts:0},X,te=U=>{Fe(U)==="RSD_PAIRING_REJECTED"&&
(X=U),pc(U)&&_.abort(U)},oe=setTimeout(()=>_.abort(new Error("RSD_TRANSPORT_TIMEOUT")),Dg),ae=M(E,_.signal,K,te).then(U=>{if(_.signal.aborted)throw m(U.kind,U.worker.close()),_.signal.
reason;U.target&&!Ud(zd(),U.target)&&Gd(U.target),T(U),a=!1;let ne=Date.now();return console.log("[RSD tunnel]",L?"reconnected":"connected",{kind:U.kind,path:U.path.kind,attempts:K.
attempts,elapsedMs:Math.max(0,ne-W),...K.directCandidate!==void 0&&{directCandidate:K.directCandidate}}),U.worker.closed.then(()=>{n===U&&(a=!0,console.warn("[RSD tunnel]","disconn\
ected",{code:"RSD_TRANSPORT_WORKER_EXITED",uptimeMs:Math.max(0,Date.now()-ne)}),T())}),U}).catch(U=>{let ne=pc(U)?U:X??U,me=Fe(ne);if(Fe(_.signal.reason)==="RSD_TRANSPORT_CLOSED")throw ne;
let $=me==="RSD_PERMISSION_DENIED"?"permissions":K.phase;throw console.warn("[RSD tunnel]",L?"reconnect-failed":"connect-failed",{kind:K.kind,path:K.path,...Nr(ne,$,W,K.attempts)}),
ne}).finally(()=>{clearTimeout(oe),r?.controller===_&&(r=void 0)}).then(U=>{if(!_.signal.aborted)return U;throw n===U&&T(),m(U.kind,U.worker.close()),_.signal.reason});return{controller:_,
result:ae,waiters:new Set,refusal:()=>X}},k=async(E,_=!1)=>{if(E?.throwIfAborted(),s)throw new Error("RSD_TRANSPORT_CLOSED");let W=P();if(W)return W;if(i)throw new Error("RSD_SETTI\
NGS_BUSY");if(!y())throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE");if(_)throw new Error("RSD_TRANSPORT_NOT_CONNECTED");if(r?.controller.signal.aborted)return await se(r.result.
catch(()=>{}),Dg,E),k(E,_);let L=r??=D(),K={},X=()=>{L.waiters.delete(K),L.waiters.size||L.controller.abort(E?.reason)};L.waiters.add(K),E?.addEventListener("abort",X),E?.aborted&&
X();try{return await se(L.result,Dg,E)}catch(te){throw Fe(te)==="RSD_TRANSPORT_TIMEOUT"?L.refusal()??te:te}finally{E?.removeEventListener("abort",X),L.waiters.delete(K)}},N=()=>{if(o)
return o;let E=r,_=n,W=o=Promise.resolve().then(async()=>{await Promise.allSettled([E?.result,_?.worker.close()]),await g()}).finally(()=>{o=void 0});return E?.controller.abort(new Error(
"RSD_TRANSPORT_CLOSED")),a=!1,T(),W},z=async()=>{s=!0;let E=i;E?.controller.abort(new Error("RSD_TRANSPORT_CLOSED")),await Promise.all([N(),E?.finished]),await g()},x=()=>{if(s)throw new Error(
"RSD_TRANSPORT_CLOSED");if(i)throw new Error("RSD_SETTINGS_BUSY");c++;let E=!0;return()=>{E&&(E=!1,c--)}},V=async(E,_,W)=>{if(W?.throwIfAborted(),s)throw new Error("RSD_TRANSPORT_C\
LOSED");if(i||c)throw new Error("RSD_SETTINGS_BUSY");let L=new Wd.AbortController,K=()=>L.abort(W?.reason??new Error("RSD_PAIRING_CANCELED"));W?.addEventListener("abort",K);let X=Promise.
withResolvers();i={controller:L,finished:X.promise};let te=l,oe=_===void 0?void 0:setTimeout(()=>L.abort(new Error("RSD_PAIRING_UNREACHABLE")),_);try{await E(L.signal)}finally{oe!==
void 0&&clearTimeout(oe),W?.removeEventListener("abort",K),i=void 0,X.resolve(),!s&&te!==l&&p.forEach(ae=>ae())}},B=async E=>{l++,(!E||r||n?.kind===E)&&await N()},ee=E=>V(async()=>{
await B(),await E()}),ie=async(E,_)=>{if(E.classic&&await(await M({classic:E.classic},_,{phase:"classic-session",attempts:0})).worker.close(),E.identifier===void 0)return;let{channel:W,
target:L}=await SI(E,_);return await W.close(),L},j=async(E,_)=>{let W=zn(),L=E.identifier===void 0?{...W,...E}:{...E,...W?.classic&&!E.classic&&{classic:W.classic}},K=tN(L,W),X=await ie(
E,_);_.throwIfAborted();let te=X&&zd(),oe=X&&!Ud(te,X)?X:void 0;if(oe&&!Gd(oe))throw new Error("RSD_PAIRING_STORE_FAILED");if(!K){try{Hd(L)}catch(ae){throw oe&&!(te?Gd(te):ac())?new Error(
"RSD_PAIRING_STORE_FAILED",{cause:ae}):ae}!X&&!KI(L,W)&&ac(),await B()}},H=(E,_)=>!!E?.worker.alive&&_.every(W=>Object.hasOwn(E.services,W)),Y=E=>H(n,E),re=async(E,_,W=!1)=>{let L=await k(
_,W);if(_?.throwIfAborted(),!H(L,E))throw new Error("RSD_SERVICE_UNAVAILABLE");return L};return{closeRsd:z,getRsdConnectionKind:b,getRsdPairingRevision:w,hasRsdServices:Y,invalidatePairing:B,
isRsdSupported:y,onRsdPairingChanged:E=>S(p,E),onRsdServicesChanged:E=>S(u,E),openRSDService:async(E,_,{timeout:W=1e4,reuseOnly:L=!1}={})=>{let K=await re([E],_,L);return{...await K.
worker.connect({operation:"service",service:E},W,_),isCurrent:()=>n===K&&P()===K}},reconfigurePairing:V,requireRsdServices:re,reserveRsdInstall:x,resetRsd:ee,validatePairing:j}}});var qI,nN,jI,ZI,YI=A(()=>{qI=require("scripting");pg();nN=/(?:^|\s)installcoordinationd(?:\{[^}\r\n]*\})?\[\d+\][^:\r\n]*:\s+-\[IXSClientConnection _remote_setIsPaused:forCoordinatorForAppWithIdentity:completion:\]: Setting isPaused to ([YN]) for \[([^/\r\n]+)\/[^\r\n]*\] requested by SpringBoard \(pid \d+\)\s*$/,
jI=(e,t)=>{let n=new qI.AbortController,{signal:r}=n,o=!1,i=Promise.withResolvers(),s=()=>{i.resolve(),i=Promise.withResolvers()};return{signal:r,receive:c=>{let l=nN.exec(c);!l||l[2]!==
e||o===(l[1]==="Y")||(o=l[1]==="Y",s(),t?.(o))},isPaused:()=>o,fail:c=>{n.abort(c??new Error("IC_HOME_CONTROL_LOST")),s()},waitForResume:async c=>{for(;;){if(r.aborted)throw r.reason;
if(o){await i.promise;continue}try{c&&await c(r)}finally{if(r.aborted)throw r.reason}if(!o)return}}}},ZI=async(e,t,n,r)=>{let o,i=()=>o||(t.removeEventListener("abort",s),o=e.close().
catch(()=>{})),s=()=>{i()};t.addEventListener("abort",s);try{return await Xa(e,t,5e3),(async()=>{let a=new TextDecoder,c="";for(;;){let l=await e.read(16384);if(!l?.length)throw new Error(
"IC_HOME_CONTROL_LOST");let p=(c+a.decode(l)).split("\0");c=p.pop()?.slice(-4096)??"";for(let u of p)u.includes("Setting isPaused to ")&&n(u)}})().catch(a=>{r(a),i()}),i}catch(a){throw await i(),
a}}});var XI,JI,QI=A(()=>{XI=require("scripting");YI();JI=e=>{let t=()=>{let r=new XI.AbortController,o=new Set,i,s=(async()=>{let c=await e(r.signal);return ZI(c,r.signal,l=>o.forEach(p=>p.
receive(l)),l=>{o.forEach(p=>p.fail(l)),a()})})(),a=()=>i||(r.abort(),i=s.then(c=>c(),()=>{}));return{controls:o,opened:s,close:a,get closing(){return i}}},n;return async(r,o,i)=>{
for(;n?.closing;){let p=n;await p.closing,n===p&&(n=void 0)}o.throwIfAborted();let s=n??=t(),a=jI(r,i);s.controls.add(a);let c=async()=>{a.fail(o.reason??new Error("IC_HOME_CONTROL\
_LOST")),o.removeEventListener("abort",l),!(!s.controls.delete(a)||s.controls.size)&&(await s.close(),n===s&&(n=void 0))},l=()=>{c()};o.addEventListener("abort",l);try{return await s.
opened,o.throwIfAborted(),{signal:a.signal,waitForResume:a.waitForResume,isPaused:a.isPaused,close:c}}catch(p){throw await c(),p}}}});var rN,oN,iN,eP,sN,tP,As,aN,$d,nP=A(()=>{dn();rN=1,oN=4,iN=128,eP=Uint8Array.of(2),sN=Uint8Array.of(3),tP=3e4,As=8e3,aN=new TextDecoder,$d=class{constructor(t){this.connection=t}connection;closing;async waitUntilReady(t){
t.throwIfAborted();let n=await se(this.readEvent(),15e3,t);if(n.ready!==!0)throw new Error(n.error??"AFC_UPLOAD_NOT_READY")}async readEvent(){let t=new DataView((await _t(this.connection,
4)).buffer).getUint32(0);if(t<2||t>1024)throw new Error("AFC_INVALID_UPLOAD_EVENT");let n=JSON.parse(aN.decode(await _t(this.connection,t)));if(!n||typeof n!="object"||Array.isArray(
n))throw new Error("AFC_INVALID_UPLOAD_EVENT");return n}async run(t,n,r,o,i=!1){n.throwIfAborted();let s,a=()=>{s??=se(this.connection.write(eP),As),s.catch(()=>this.close().catch(
o))};n.addEventListener("abort",a);try{let c=(t?oN:rN)|(i?iN:0);await se(this.connection.write(Uint8Array.of(c)),tP),r({transferred:0,total:0});let l=0,p,u=0,f=0,m=0,h;for(;;){let g=await se(
this.readEvent(),s?As:tP);if(typeof g.cleanupError=="string"&&o(new Error(g.cleanupError)),g.removed===!0)throw await s,n.throwIfAborted(),new Error("AFC_UPLOAD_CANCELLED");if(typeof g.
error=="string")throw n.throwIfAborted(),new Error(g.error);let{transferred:y,total:w,elapsed:b}=g;if(typeof y!="number"||!Number.isSafeInteger(y)||y<l||typeof w!="number"||!Number.
isSafeInteger(w)||w<y||p!==void 0&&p!==w||typeof b!="number"||!Number.isFinite(b)||b<u||g.complete===!0!=(y===w))throw new Error("AFC_INVALID_UPLOAD_PROGRESS");if(s)continue;l=y,p=
w,u=b;let S=b-f;if(g.complete?h=b>0?l/b:void 0:S>0&&(h===void 0||S>=1)&&(h=(l-m)/S,f=b,m=l),r({transferred:l,total:w,bytesPerSecond:h}),!(!g.complete||s))return{total:w,uploadSeconds:b,
metrics:g.metrics}}}finally{n.removeEventListener("abort",a)}}async remove(){await se(this.connection.write(eP),As);let t=await se(this.readEvent(),As);if(t.removed!==!0||typeof t.
cleanupError=="string")throw new Error(t.cleanupError??t.error??"AFC_INVALID_CLEANUP_REPLY")}async retainForInstall(){await se(this.connection.write(sN),As);let t=await se(this.readEvent(),
As);if(t.retained!==!0)throw new Error(t.error??"AFC_INVALID_RETENTION_REPLY")}close(){return this.closing??=this.connection.close()}}});var cN,rP,uc,Ts,wt,pt,jd,oP,lN,qd,Is,dN,iP,Zd=A(()=>{cN=new TextEncoder,rP=new TextDecoder("utf-8",{fatal:!0}),uc=class{constructor(t,n){this.id=t;this.bytes=n}id;bytes},Ts=class{constructor(t){
this.bytes=t}bytes},wt=(...e)=>{let t=new Uint8Array(e.reduce((r,o)=>r+o.length,0)),n=0;for(let r of e)t.set(r,n),n+=r.length;return t},pt=e=>{let t=new Uint8Array(4);return new DataView(
t.buffer).setUint32(0,e,!0),t},jd=e=>Math.ceil(e/4)*4,oP=e=>{if(e.includes("\0"))throw new Error("IC_INVALID_XPC");let t=cN.encode(e);return{bytes:wt(t,new Uint8Array(jd(t.length+1)-
t.length)),size:t.length+1}},lN=e=>{if(!Number.isFinite(e))throw new Error("IC_INVALID_XPC");let t=new Uint8Array(8),n=new DataView(t.buffer);if(!Number.isInteger(e))return n.setFloat64(
0,e,!0),wt(pt(20480),t);if(!Number.isSafeInteger(e))throw new Error("IC_INVALID_XPC");return n.setBigInt64(0,BigInt(e),!0),wt(pt(e<0?12288:16384),t)},qd=(e,t=0)=>{if(t>=32)throw new Error(
"IC_INVALID_XPC");if(e instanceof uc){let o=new Uint8Array(8);return new DataView(o.buffer).setBigUint64(0,BigInt(e.id),!0),wt(pt(106496),o,qd({s:e.bytes},t+1))}if(e instanceof Ts&&
e.bytes.length!==16)throw new Error("IC_INVALID_XPC");if(e instanceof Ts)return wt(pt(40960),e.bytes);if(e===null)return pt(4096);if(typeof e=="boolean")return wt(pt(8192),pt(Number(
e)));if(typeof e=="bigint"&&e>=0n&&e<=0xffffffffffffffffn){let o=new Uint8Array(8);return new DataView(o.buffer).setBigUint64(0,e,!0),wt(pt(16384),o)}if(typeof e=="number")return lN(
e);if(typeof e=="string"){let{bytes:o,size:i}=oP(e);return wt(pt(36864),pt(i),o)}if(e instanceof Uint8Array)return wt(pt(32768),pt(e.length),e,new Uint8Array(jd(e.length)-e.length));
if(Array.isArray(e)){let o=wt(pt(e.length),...e.map(i=>qd(i,t+1)));return wt(pt(57344),pt(o.length),o)}if(!e||typeof e!="object")throw new Error("IC_INVALID_XPC");let n=Object.entries(
e),r=wt(pt(n.length),...n.map(([o,i])=>wt(oP(o).bytes,qd(i,t+1))));return wt(pt(61440),pt(r.length),r)},Is=(e,t)=>{let n=t===void 0?new Uint8Array:wt(pt(1108555586),pt(5),qd(t));if(n.
length+24>4194328)throw new Error("IC_INVALID_XPC");let r=new Uint8Array(24+n.length),o=new DataView(r.buffer);return o.setUint32(0,699403154,!0),o.setUint32(4,e,!0),o.setBigUint64(
8,BigInt(n.length),!0),o.setBigUint64(16,1n,!0),r.set(n,24),r},dN=e=>{let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=0,r=a=>{if(a<0||n+a>e.length)throw new Error("IC_INVA\
LID_XPC");let c=n;return n+=a,c},o=()=>t.getUint32(r(4),!0),i=a=>{if(a>=32)throw new Error("IC_INVALID_XPC");let c=o();switch(c){case 4096:return null;case 8192:return o()!==0;case 12288:
return Number(t.getBigInt64(r(8),!0));case 16384:{let l=t.getBigUint64(r(8),!0);return l<=BigInt(Number.MAX_SAFE_INTEGER)?Number(l):l}case 20480:return t.getFloat64(r(8),!0);case 28672:
return Number(t.getBigInt64(r(8),!0)/1000000n);case 32768:case 36864:{let l=o(),p=r(jd(l));if(c===32768)return e.slice(p,p+l);if(!l||e[p+l-1]!==0)throw new Error("IC_INVALID_XPC");
return rP.decode(e.subarray(p,p+l-1))}case 40960:{let l=r(16);return e.slice(l,l+16)}case 57344:case 61440:{let l=o(),p=n+l,u=o();if(p>e.length||u>65536||u*4>p-n)throw new Error("I\
C_INVALID_XPC");let f=[],m=Object.create(null);for(let h=0;h<u;h++){if(c===57344){f.push(i(a+1));continue}let g=e.indexOf(0,n);if(g<n||g>=p)throw new Error("IC_INVALID_XPC");let y=rP.
decode(e.subarray(n,g));if(r(jd(g-n+1)),Object.hasOwn(m,y))throw new Error("IC_INVALID_XPC");m[y]=i(a+1)}if(n!==p)throw new Error("IC_INVALID_XPC");return c===57344?f:m}case 106496:
return{id:t.getBigUint64(r(8),!0),value:i(a+1)};default:throw new Error("IC_INVALID_XPC")}};if(o()!==1108555586||o()!==5)throw new Error("IC_INVALID_XPC");let s=i(0);if(n!==e.length)
throw new Error("IC_INVALID_XPC");return s},iP=e=>{if(e.length<24)return;let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=Number(t.getBigUint64(8,!0))+24;if(t.getUint32(0,!0)!==
699403154||n>4194328)throw new Error("IC_INVALID_XPC");if(!(e.length<n))return{consumed:n,value:n>24?dN(e.subarray(24,n)):void 0}}});var Jd,Zt,Yd,uN,Ps,Eg,Xd,sP,St,Cs,xg=A(()=>{Zd();Jd=16384,Zt=9,Yd=Jd-Zt,uN=128,Ps=2147483647,Eg=new Uint8Array,Xd=(e,t,n,r,o,i)=>{let s=new DataView(e.buffer,e.byteOffset+t,Zt);s.setUint32(
0,i.length*256+n),s.setUint8(4,r),s.setUint32(5,o),e.set(i,t+Zt)},sP=e=>{let t=new Uint8Array(4);return new DataView(t.buffer).setUint32(0,e),t},St=(e,t="IC_INVALID_FRAME")=>{if(!e)
throw new Error(t)},Cs=class e{constructor(t,n,r){this.socket=t;this.signal=n;this.receive=r;let o=t.preferredWriteSize;this.filePayload=typeof o=="number"&&Number.isSafeInteger(o)&&
o>Zt?Math.min(Yd,o-Zt):Yd,n.addEventListener("abort",this.abort)}socket;signal;receive;writes=Promise.resolve();connectionWindow=65535;initialWindow=65535;windows=new Map;ended=new Set;partial=new Map;waiters=new Set;pendingReads=new Set;filePayload;transferring=!1;error;closing;abort=()=>this.
fail(this.signal.reason);static async open(t,n,r){let o=new e(t,n,r);try{await o.write(new TextEncoder().encode(`PRI * HTTP/2.0\r
\r
SM\r
\r
`)),o.pump().catch(a=>{o.closing||o.fail(a)});let i=new Uint8Array(12),s=new DataView(i.buffer);return s.setUint16(0,3),s.setUint32(2,100),s.setUint16(6,4),s.setUint32(8,1048576),await o.
control(4,0,0,i),await o.control(8,0,0,sP(983041)),await o.openChannel(1),await o.send(1,Is(1,{})),await o.openChannel(3),await o.send(3,Is(4194305)),await o.send(1,Is(513)),o}catch(i){
throw await o.close().catch(()=>{}),i}}active(){if(this.signal.throwIfAborted(),this.error!==void 0)throw this.error;St(!this.closing,"IC_SOCKET_CLOSED")}notify(){for(let t of this.
waiters)t()}fail(t){this.error??=t??new Error("IC_SOCKET_CLOSED"),this.close().catch(()=>{})}close(){if(this.closing)return this.closing;this.signal.removeEventListener("abort",this.
abort),this.closing=this.socket.close();for(let t of this.pendingReads)t(this.error??new Error("IC_SOCKET_CLOSED"));return this.pendingReads.clear(),this.notify(),this.closing}readWhileOpen(t){
this.active();let n=Promise.withResolvers();return this.pendingReads.add(n.reject),Promise.resolve().then(t).then(n.resolve,n.reject),n.promise.finally(()=>this.pendingReads.delete(
n.reject))}async changed(t){this.active(),await new Promise((n,r)=>{let o=()=>{clearTimeout(i),this.waiters.delete(o),n()},i=setTimeout(()=>{this.waiters.delete(o),r(new Error("IC_\
DEVICE_TIMEOUT"))},t);this.waiters.add(o)})}queueWrite(t){let n=this.writes.then(()=>(this.active(),t()));return this.writes=n.then(()=>{},r=>this.fail(r)),n}write(t){let n=this.transferring;
return this.queueWrite(()=>this.socket.write(t,n?{buffered:!0}:void 0))}control(t,n,r,o=Eg){let i=new Uint8Array(Zt+o.length);return Xd(i,0,t,n,r,o),this.write(i)}async openChannel(t){
St(!this.windows.has(t)),this.windows.set(t,this.initialWindow),await this.control(1,4,t)}async send(t,n,r){let o=r?this.filePayload:Yd,i=Yd*(r?uN:1),s=()=>Math.min(this.connectionWindow,
this.windows.get(t)??0),a=0;for(;a<n.length;){if(s()<=0){await this.changed(3e4);continue}let c=this.writes;r?.beforeWrite&&(await c,await this.readWhileOpen(r.beforeWrite)),this.writes===
c&&(a+=await this.queueWrite(async()=>{if(r?.beforeWrite&&r.isPaused?.())return 0;let l=Math.min(i,s(),n.length-a);if(l<=0)return 0;let p=new Uint8Array(l+Zt*Math.ceil(l/o));for(let y=a,
w=0;y<a+l;){let b=n.subarray(y,Math.min(y+o,a+l));Xd(p,w,0,0,t,b),y+=b.length,w+=Zt+b.length}let u=a+l,f=u===n.length?r?.commit:void 0,m=r?.onDelivered&&(()=>r.onDelivered?.(u)),h=!!r&&
this.transferring&&!f&&!r.confirm;f?.(),this.connectionWindow-=l,this.windows.set(t,this.windows.get(t)-l);let g=h?{batch:!0,buffered:!0,onDelivered:m}:r?{batch:!0,buffered:!1}:void 0;
return await this.socket.write(p,g),h||m?.(),l}))}}request(t){return this.send(1,Is(257,t))}async openFile(){await this.openChannel(5),await this.send(5,Is(1048577)),this.transferring=
this.socket.bufferedWrite===!0}writeFile(t,n){return this.send(5,t,n)}finishFile(){return this.transferring=!1,this.ended.add(5),this.control(0,1,5)}receivedData(t,n){if(t!==1&&t!==
3)return;let r=wt(this.partial.get(t)??Eg,n);for(;r.length;){let o=iP(r);if(!o){St(r.length<4194328);break}r=r.subarray(o.consumed),o.value&&typeof o.value=="object"&&!Array.isArray(
o.value)&&this.receive(o.value)}this.partial.set(t,r)}async receiveFrame(t,n,r,o){let i=o.length,s=new DataView(o.buffer,o.byteOffset,i);switch(t){case 4:{if(St(r===0&&i%6===0&&(!(n&
1)||i===0)),n&1)return;for(let a=0;a<i;a+=6){let c=s.getUint16(a),l=s.getUint32(a+2);if(c!==4)continue;St(l<=Ps);let p=l-this.initialWindow;this.initialWindow=l;for(let[u,f]of this.
windows)St(f+p<=Ps),this.windows.set(u,f+p)}this.notify(),await this.control(4,1,0);return}case 8:{St(i===4);let a=s.getUint32(0)&Ps;if(St(a>0),r===0)this.connectionWindow+=a,St(this.
connectionWindow<=Ps);else if(this.windows.has(r)){let c=this.windows.get(r)+a;St(c<=Ps),this.windows.set(r,c)}this.notify();return}case 6:St(r===0&&i===8),n&1||await this.control(
6,1,0,o);return;case 0:{St(r>0);let a=!!(n&8);if(St(!a||i>0&&o[0]<i),this.receivedData(r,a?o.subarray(1,i-o[0]):o),this.notify(),i){let c=sP(i),l=Zt+c.length,p=new Uint8Array(2*l);
Xd(p,0,8,0,0,c),Xd(p,l,8,0,r,c),await this.write(p)}n&1&&St(!this.partial.get(r)?.length);return}case 3:St(i===4&&r>0),St(this.ended.has(r),"IC_STREAM_RESET");return;case 7:throw new Error(
"IC_REMOTE_CLOSED")}}async pump(){let t=Eg;for(;!this.closing;){let n=await this.socket.read(Jd);if(this.closing)return;for(St(n?.length&&n.length<=Jd,"IC_REMOTE_EOF"),t=wt(t,n);t.
length>=Zt;){let r=new DataView(t.buffer,t.byteOffset,t.byteLength),o=r.getUint32(0)>>>8;if(St(o<=Jd),t.length<Zt+o)break;await this.receiveFrame(t[3],t[4],r.getUint32(5)&Ps,t.subarray(
Zt,Zt+o)),t=t.subarray(Zt+o)}}}}});var aP,cP=A(()=>{po();dn();xg();Zd();aP=async(e,t,n)=>{let r=Promise.withResolvers(),o=await Cs.open(e,t,i=>{i.Services&&typeof i.Services=="object"&&!Array.isArray(i.Services)&&r.
resolve(i.Services)});try{let i=new Uint8Array(Dt().randomBytes(16));i[6]=i[6]&15|64,i[8]=i[8]&63|128,await o.request({MessageType:"Handshake",MessagingProtocolVersion:7,UUID:new Ts(
i),Properties:{RemoteXPCVersionFlags:0x0100000000000006n,SensitivePropertiesVisible:!0},Services:{}});let s=await o.readWhileOpen(()=>se(r.promise,12e3,t)),a=Object.create(null);for(let c of n){
let l=s[c],p=Number(l?.Port);Number.isInteger(p)&&p>0&&p<=65535&&(a[c]=p)}if(!Object.keys(a).length)throw new Error("RSD_SERVICE_UNAVAILABLE");return a}finally{await o.close()}}});var dP,lP,pP,uP=A(()=>{po();dP=require("node:net");ns();dn();ys();lP=async(e,t)=>{let n=[];for(;;){let i=await e.read(1);if(!i?.length)throw new Error("RSD_PAIRING_ANNOUNCEMENT_FAI\
LED");if(i[0]===10)break;if(n.push(i[0]),n.length>4096)throw new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED")}let r=JSON.parse(new TextDecoder().decode(Uint8Array.from(n))),o=typeof r?.
token=="string"?Buffer.from(r.token,"hex"):void 0;if(!o||o.length!==t.length||!Dt().timingSafeEqual(o,t))throw new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED");return r},pP=async(e,t,n,r)=>{
let o=new Uint8Array(Dt().randomBytes(32)),i=Promise.withResolvers(),s=Promise.withResolvers(),a=Promise.withResolvers(),c=new Set,l,p=!1,u=(0,dP.createServer)({noDelay:!0},h=>{if(p||
l||c.size>=4){h.destroy();return}let g=ii(h);c.add(g),h.once("close",()=>c.delete(g)),se(lP(g,o),2e3,r).then(y=>{if(p||l||y.event!=="ready"){g.close();return}l=g,u.close(),i.resolve(
g),lP(g,o).then(()=>{p||a.reject(new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED"))},()=>{p||a.reject(new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED"))})},()=>g.close())});u.on("error",h=>{
s.reject(h),i.reject(h)}),i.promise.catch(()=>{}),a.promise.catch(()=>{});let f,m=async()=>{p=!0;for(let h of c)await h.close();u.listening&&u.close(),await f};try{r.throwIfAborted(),
u.listen({host:"127.0.0.1",port:0},()=>{if(p){u.close();return}s.resolve()}),await se(s.promise,3e3,r);let h=u.address();if(!h||typeof h=="string")throw new Error("RSD_PAIRING_ANNO\
UNCEMENT_FAILED");let g=await se(io(),void 0,r);return f=Python.runFile(`${g}/services/rsd/transport/pairing/mdns.py`,{env:{SCRIPTING_IPA_PAIRING:JSON.stringify({token:Buffer.from(
o).toString("hex"),controlPort:h.port,identifier:e,port:t,txt:n})}}).then(()=>{if(p){a.resolve();return}let y=new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED");i.reject(y),a.reject(y)},
y=>{let w=y?.code==="SCRIPT_API_ACCESS_DENIED"?new Error("RSD_PERMISSION_DENIED"):y;i.reject(w),a.reject(w)}),await se(i.promise,12e3,r),{close:m,closed:a.promise}}catch(h){throw await m(),
h}}});var Qd,Yt,ir,fP,Gn,ep,mP,gP,hP,kg=A(()=>{Qd=(...e)=>new Uint8Array(Buffer.concat(e)),Yt=e=>new Uint8Array(e).buffer,ir=e=>new TextEncoder().encode(e),fP=e=>new TextDecoder("utf-8",
{fatal:!0}).decode(e),Gn=async(...e)=>new Uint8Array(await crypto.subtle.digest("SHA-512",Yt(Qd(...e)))),ep=async(e,t,n=new Uint8Array)=>{let r=await crypto.subtle.importKey("raw",
Yt(e),"HKDF",!1,["deriveBits"]);return new Uint8Array(await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-512",salt:Yt(n),info:Yt(ir(t))},r,256))},mP=e=>{let t=new Uint8Array(12);
return t.set(ir(e),4),Yt(t)},gP=async(e,t,n)=>new Uint8Array(await crypto.chacha20Poly1305.encrypt({key:Yt(e),nonce:mP(t)},Yt(n))),hP=async(e,t,n)=>new Uint8Array(await crypto.chacha20Poly1305.
decrypt({key:Yt(e),nonce:mP(t)},Yt(n)))});var fc,fN,tp,yP=A(()=>{dn();fc=new TextEncoder().encode("RPPairing"),fN=new TextDecoder("utf-8",{fatal:!0}),tp=class{constructor(t){this.connection=t}connection;sequence=0;async send(t){
let n=new TextEncoder().encode(JSON.stringify({message:{plain:{_0:t}},originatedBy:"device",sequenceNumber:this.sequence++}));if(n.length>65535)throw new Error("RSD_PAIRING_FRAME");
await this.connection.write(new Uint8Array(Buffer.concat([fc,Uint8Array.of(n.length>>>8,n.length&255),n])))}async receive(){let t=await _t(this.connection,fc.length+2);if(!fc.every(
(o,i)=>t[i]===o))throw new Error("RSD_PAIRING_FRAME");let n=t[fc.length]<<8|t[fc.length+1];if(!n)throw new Error("RSD_PAIRING_FRAME");let r=JSON.parse(fN.decode(await _t(this.connection,
n)));if(r?.originatedBy!=="host"||!Number.isSafeInteger(r.sequenceNumber)||r.sequenceNumber<0||!r.message?.plain?._0)throw new Error("RSD_PAIRING_FRAME");return r.message.plain._0}}});var mN,np,wP,SP=A(()=>{mN=e=>{let t=typeof e=="string"?new TextEncoder().encode(e):e;if(t.length>255)throw new Error("RSD_PAIRING_REPLY");let n=typeof e=="string"?64:112,r=t.length<=
31?Uint8Array.of(n+t.length):Uint8Array.of(n+33,t.length);return new Uint8Array(Buffer.concat([r,t]))},np=e=>{if(typeof e=="string"||e instanceof Uint8Array)return mN(e);let t=Object.
entries(e);if(t.length>=15)throw new Error("RSD_PAIRING_REPLY");return new Uint8Array(Buffer.concat([Uint8Array.of(224+t.length),...t.flatMap(([n,r])=>[np(n),np(r)])]))},wP=e=>{let t=0,
n=s=>{if(!Number.isSafeInteger(s)||s<0||t+s>e.length)throw new Error("RSD_PAIRING_REPLY");let a=e.subarray(t,t+s);return t+=s,a},r=s=>n(s).reduceRight((a,c)=>a*256n+BigInt(c),0n),o=s=>{
if(s>16)throw new Error("RSD_PAIRING_REPLY");let a=n(1)[0];if(a===1||a===2)return a===1;if(a===4)return null;if(a>=8&&a<=39)return a-8;if(a>=48&&a<=51)return r(1<<a-48);if(a===53||
a===54){let h=n(a===53?4:8),g=new DataView(h.buffer,h.byteOffset,h.byteLength);return a===53?g.getFloat32(0):g.getFloat64(0)}let c=a>=64&&a<=100,l=a>=112&&a<=148;if(a===96||a===144)
throw new Error("RSD_PAIRING_REPLY");if(c||l){let g=a-(c?64:112),y=g<=31?g:Number(r(1<<g-33)),w=n(y);return c?new TextDecoder("utf-8",{fatal:!0}).decode(w):new Uint8Array(w)}let p=a>=
224&&a<=239;if(!p&&(a<208||a>223))throw new Error("RSD_PAIRING_REPLY");let u=a&15,f=[],m=Object.create(null);for(let h=0;u===15?e[t]!==3:h<u;h++){let g=o(s+1);if(!p)f.push(g);else if(typeof g==
"string")m[g]=o(s+1);else throw new Error("RSD_PAIRING_REPLY")}return u===15&&n(1),p?m:f},i=o(0);if(t!==e.length||!i||typeof i!="object"||Array.isArray(i))throw new Error("RSD_PAIR\
ING_REPLY");return i}});var gN,mo,mc,fo,rp,bP,AP=A(()=>{po();kg();gN="FFFFFFFFFFFFFFFFC90FDAA22168C234C4C6628B80DC1CD129024E088A67CC74020BBEA63B139B22514A08798E3404DDEF9519B3CD3A431B302B0A6DF25F14374FE135\
6D6D51C245E485B576625E7EC6F44C42E9A637ED6B0BFF5CB6F406B7EDEE386BFB5A899FA5AE9F24117C4B1FE649286651ECE45B3DC2007CB8A163BF0598DA48361C55D39A69163FA8FD24CF5F83655D23DCA3AD961C62F35620\
8552BB9ED529077096966D670C354E4ABC9804F1746C08CA18217C32905E462E36CE3BE39E772C180E86039B2783A2EC07A28FB5C55DF06F4C52C9DE2BCBF6955817183995497CEA956AE515D2261898FA051015728E5A8AAAC4\
2DAD33170D04507A33A85521ABDF1CBA64ECFB850458DBEF0A8AEA71575D060C7DB3970F85A6E1E4C7ABF5AE8CDB0933D71E8C94E04A25619DCEE3D2261AD2EE6BF12FFA06D98A0864D87602733EC86A64521F2B18177B200CBB\
E117577A615D6C770988C0BAD946E208E24FA074E5AB3143DB5BFCE0FD108E4B82D120A93AD2CAFFFFFFFFFFFFFFFF",mo=BigInt(`0x${gN}`),mc=e=>BigInt(`0x${Buffer.from(e).toString("hex")||"0"}`),fo=(e,t=0)=>{
let n=e.toString(16);return new Uint8Array(Buffer.from(n.padStart(Math.max(t*2,n.length+n.length%2),"0"),"hex"))},rp=(e,t)=>{let n=1n,r=e%mo;for(let o=t;o;o>>=1n)o&1n&&(n=n*r%mo),r=
r*r%mo;return n},bP=async()=>{let{randomBytes:e,timingSafeEqual:t}=Dt(),n=new Uint8Array(e(16)),r=await Gn(ir("Pair-Setup:000000")),o=await Gn(n,r);r.fill(0);let i=rp(5n,mc(o));o.fill(
0);let s=mc(await Gn(fo(mo,384),fo(5n,384))),a=new Uint8Array(e(32)),c=mc(a);if(a.fill(0),!c)throw new Error("RSD_PAIRING_REPLY");let l=fo((s*i+rp(5n,c))%mo,384);return{salt:n,publicKey:l,
verify:async(p,u)=>{if(!c||!p.length||p.length>384||u.length!==64)throw new Error("RSD_PAIRING_REJECTED");let f=mc(p);if(!f||f>=mo)throw new Error("RSD_PAIRING_REJECTED");let m=mc(
await Gn(fo(f,384),l));if(!m)throw new Error("RSD_PAIRING_REJECTED");let h=fo(rp(f*rp(i,m)%mo,c)),g=await Gn(h);h.fill(0);let y=await Gn(fo(mo,384)),w=await Gn(Uint8Array.of(5)),b=y.
map((T,P)=>T^w[P]),S=await Gn(b,await Gn(ir("Pair-Setup")),n,fo(f),l,g);if(!t(u,S))throw g.fill(0),new Error("RSD_PAIRING_REJECTED");return{sessionKey:g,proof:await Gn(fo(f),u,g)}},
close:()=>{c=0n}}}});var Fg,Lg,Rs,hN,yN,TP,IP=A(()=>{kg();yP();SP();AP();mg();Fg=e=>({event:{_0:{pairingData:{_0:{data:Buffer.from(oi(...e)).toString("base64"),kind:"setupManualPairing",startNewSession:!1}}}}}),
Lg=async(e,t)=>{let n=(await e.receive())?.event?._0;if(n?.pairingRejectedWithError!==void 0)throw new Error("RSD_PAIRING_REJECTED");let r=n?.pairingData?._0;if(r?.kind!=="setupMan\
ualPairing"||typeof r.data!="string")throw new Error("RSD_PAIRING_REPLY");let o=tc(new Uint8Array(Buffer.from(r.data,"base64")));if(o.has(7))throw new Error("RSD_PAIRING_REJECTED");
let i=o.get(6);if(i&&(i.length!==1||i[0]!==t))throw new Error("RSD_PAIRING_REPLY");return o},Rs=(e,t,n)=>{let r=e.get(t);if(!r?.length||n!==void 0&&r.length!==n)throw new Error("RS\
D_PAIRING_REPLY");return r},hN=async(e,t)=>{let n=await crypto.subtle.generateKey("Ed25519",!0,["sign","verify"]),r=new Uint8Array(await crypto.subtle.exportKey("raw",n.publicKey)),
o=await crypto.subtle.exportKey("pkcs8",n.privateKey);if(!(o instanceof ArrayBuffer))throw new Error("RSD_PAIRING_REPLY");let i=new Uint8Array(o),s=await ep(t,"Pair-Setup-Accessory\
-Sign-Info",ir("Pair-Setup-Accessory-Sign-Salt"));try{let a=ir(e.identifier);if(r.length!==32||i.length!==48)throw new Error("RSD_PAIRING_REPLY");let c=new Uint8Array(await crypto.
subtle.sign("Ed25519",n.privateKey,Yt(Qd(s,a,r)))),l=np({altIRK:e.altIrk,btAddr:"11:22:33:44:55:66",mac:Uint8Array.of(17,34,51,68,85,102),remotepairing_serial_number:"AAAAAAAAAAAA",
accountID:e.identifier,model:e.model,name:e.name});return{privateKey:Buffer.from(i.subarray(16)).toString("hex"),payload:oi([1,a],[3,r],[10,c],[17,l])}}finally{s.fill(0),i.fill(0)}},
yN=async(e,t,n)=>{let r=await hP(n,"PS-Msg05",t),o=await ep(e,"Pair-Setup-Controller-Sign-Info",ir("Pair-Setup-Controller-Sign-Salt"));try{let i=tc(r),s=Rs(i,1),a=Rs(i,3,32),c=Rs(i,
10,64),l=await crypto.subtle.importKey("raw",Yt(a),"Ed25519",!1,["verify"]);if(!await crypto.subtle.verify("Ed25519",l,Yt(c),Yt(Qd(o,s,a))))throw new Error("RSD_PAIRING_REJECTED");
let u=i.get(17),f=u&&wP(u).altIRK;if(f!==void 0&&(!(f instanceof Uint8Array)||f.length!==16))throw new Error("RSD_PAIRING_REPLY");return fP(s),f?Buffer.from(f).toString("hex"):void 0}finally{
r.fill(0),o.fill(0)}},TP=async(e,t)=>{let n=new tp(e),r=await n.receive(),o=r?.request?._0?.handshake?._0,i=r?.request?.identifier??r?.request?.requestIdentifier??0;if(!o||o.hostOptions?.
attemptPairVerify===!0||!Number.isSafeInteger(i)||i<0)throw new Error("RSD_PAIRING_REPLY");let s=o.wireProtocolVersion;await n.send({response:{forRequestIdentifier:i,_1:{handshake:{
_0:{wireProtocolVersion:Number.isSafeInteger(s)&&s>=17?Math.min(s,26):26,minimumSupportedWireProtocolVersion:8,deviceOptions:{allowsPairSetup:!0,allowsPinlessPairing:!0,allowsIncomingTunnelConnections:!1,
allowsUpgradeOfLockdownPairings:!1,allowsSharingSensitiveInfo:!1},peerDeviceInfo:{udid:"",deviceKVSIncludesSensitiveInfo:!1,identifier:"",name:t.name,model:t.model}}}}}}),await Lg(
n,1);let a=await bP(),c,l;try{await n.send(Fg([[6,Uint8Array.of(2)],[2,a.salt],[3,a.publicKey]]));let p=await Lg(n,3),u=await a.verify(Rs(p,3),Rs(p,4,64));c=u.sessionKey,await n.send(
Fg([[6,Uint8Array.of(4)],[4,u.proof]]));let f=await Lg(n,5);l=await ep(c,"Pair-Setup-Encrypt-Info",ir("Pair-Setup-Encrypt-Salt"));let m=await yN(c,Rs(f,5),l),h=await hN(t,c),g=await gP(
l,"PS-Msg06",h.payload);return h.payload.fill(0),await n.send(Fg([[6,Uint8Array.of(6)],[5,g]])),{identifier:t.identifier,privateKey:h.privateKey,...m&&{altIrk:m}}}finally{a.close(),
c?.fill(0),l?.fill(0)}}});var PP,Ng,CP=A(()=>{po();PP=require("node:net");dn();ys();sc();uP();IP();Ng=async(e,t)=>{let n=Date.now()+18e4,r={identifier:UUID.string(),name:"ipa-tool",model:"Mac17,7",altIrk:new Uint8Array(
Dt().randomBytes(16))},o=Promise.withResolvers(),i=Promise.withResolvers(),s,a,c=!1,l=(0,PP.createServer)({noDelay:!0},p=>{if(c||s){p.destroy();return}s=ii(p),t("pairing",n),TP(s,r).
then(o.resolve,o.reject)});l.on("error",p=>{i.reject(p),o.reject(p)}),o.promise.catch(()=>{});try{e.throwIfAborted(),l.listen({host:"0.0.0.0",port:0},()=>{if(c){l.close();return}i.
resolve()}),await se(i.promise,3e3,e);let p=l.address();if(!p||typeof p=="string")throw new Error("RSD_PAIRING_ANNOUNCEMENT_FAILED");return a=await pP(r.identifier,p.port,{identifier:r.
identifier,name:r.name,model:r.model,authTag:Buffer.from(Sg(r.altIrk,r.identifier)).toString("base64"),flags:"1",ver:"26",minVer:"17"},e),a.closed.catch(o.reject),s||t("waiting",n),
await se(o.promise,Math.max(0,n-Date.now()),e)}catch(p){throw p?.message==="RSD_TRANSPORT_TIMEOUT"?new Error("RSD_PAIRING_SETUP_TIMEOUT"):p}finally{c=!0,r.altIrk.fill(0),await s?.close(),
l.listening&&l.close(),await a?.close()}}});var RP,wN,Og,op,Mg,vP,DP,si,vs,ip,ai,sp,_g,ap,Vg,Ug,EP,xP,_r=A(()=>{xI();$I();QI();nP();cP();lo();CP();RP=(e,t,n)=>aP(e,t,nI(n)),wN=WI(RP,()=>({documents:FileManager.documentsDirectory,
temporary:FileManager.temporaryDirectory})),{closeRsd:Og,getRsdConnectionKind:op,getRsdPairingRevision:Mg,hasRsdServices:vP,invalidatePairing:DP,isRsdSupported:si,onRsdPairingChanged:vs,
onRsdServicesChanged:ip,openRSDService:ai,reconfigurePairing:sp,requireRsdServices:_g,reserveRsdInstall:ap,resetRsd:Vg,validatePairing:Ug}=wN,EP=async(e,t,n)=>{let r=await _g([ri],
t);n?.();let{channel:o,prepareWriters:i}=await EI(r,e,t,RP);return{upload:new $d(o),prepareWriters:i}},xP=JI(e=>ai(Qa,e,{timeout:5e3,reuseOnly:!0}))});var cp,SN,Bg,bN,AN,Hg,kP=A(()=>{cp=require("scripting");Or();fg();lo();_r();SN="PublicStaging",Bg=!1,bN=async(e,t,n)=>{if(!n)return e(t);let r=new cp.AbortController,{promise:o,reject:i}=Promise.
withResolvers(),s=n.aborted?"preflight":"session",a=p=>{r.abort(p),s==="afc"&&i(p)},c=()=>a(t.reason),l=()=>{let p="RSD_TRANSPORT_TIMEOUT";a(new Error(p,{cause:new Mt(s,p)}))};n.addEventListener(
"abort",l),t.addEventListener("abort",c),n.aborted&&l();try{return await Promise.race([e(r.signal,()=>{s="afc"}),o])}finally{n.removeEventListener("abort",l),t.removeEventListener(
"abort",c)}},AN=async({upload:e,prepareWriters:t},n,r,o,i,s,a)=>{let c=!1,l=!1,p;try{let u=t?await t(o):!1,f=(Date.now()-s)/1e3,{total:m,uploadSeconds:h,metrics:g}=await e.run(r,o,
b=>i({phase:"upload",...b}),b=>a?.({resource:"staging",path:n,error:b}),u);if(!(m>0))return{kind:"emptyUpload"};c=!0,o.throwIfAborted(),p=await ai(ri,o,{reuseOnly:!0});let y=Date.now(),
w=await eI(p,n,o,b=>i({phase:"install",...b}),()=>e.retainForInstall());return l=w.kind==="unknown",console.log(r?"TF AFC install":"AFC install",{...g,uploadSeconds:h,bytes:m,firstAckSeconds:g&&
f+g.firstAckSeconds,installSeconds:(Date.now()-y)/1e3,result:w.kind}),w.kind!=="unknown"?w:{...w,stagingPath:n}}finally{await p?.close().catch(u=>a?.({resource:"session",error:u})),
c&&!l&&await e.remove().catch(u=>a?.({resource:"staging",path:n,error:u})),await e.close().catch(u=>a?.({resource:"afc",error:u}))}},Hg=async({path:e,tf:t},n,{onCleanupError:r,requestedAt:o=Date.
now(),prepareDeadline:i}={})=>{n.throwIfAborted();let s=cp.Path.basename(e);if(!s.toLowerCase().endsWith(".ipa")||/[/\\\0]/.test(s))throw new Error("AFC_INVALID_PATH");let a=`${SN}\
/${s}`;if(Bg)throw new Error("RSD_INSTALL_BUSY");let c=ap();Bg=!0;let l=()=>{Bg=!1,c()},p=g=>r?.({resource:"afc",error:g}),f=await bN(async(g,y)=>{let w;try{return g.throwIfAborted(),
w=await EP(e,g,y),await w.upload.waitUntilReady(g),g.throwIfAborted(),w}catch(b){throw Promise.try(()=>w?.upload.close()).catch(p).finally(l).catch(()=>{}),b}},n,i),m,h;return{run(g){
return m||(h?Promise.reject(new Error("RSD_OPERATION_CLOSED")):(m=AN(f,a,t===!0,n,g,o,r).finally(l),m))},close:()=>h??=m?m.then(()=>{},()=>{}):f.upload.close().catch(p).finally(l)}}});var gc,zg,Ds,Gg,Kg,Wg,$g,FP=A(()=>{_r();cc();_r();cc();gc=e=>{let t=op();return ip(()=>{let n=op();t!==n&&(t=n,e(n))})},zg=()=>zn()!==void 0,Ds=()=>{let e=zn();return{classic:!!e?.
classic,remote:e?.identifier!==void 0,active:op()}},Gg=(e,t)=>sp(async n=>{if(!si())throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE");if(zn()?.identifier!==void 0)throw new Error(
"RSD_ALREADY_PAIRED");let r=await Ng(n,t);n.throwIfAborted(),t("verifying"),await Ug(r,n)},24e4,e),Kg=async(e,t,n)=>{n?.throwIfAborted();let r=RI(e,t);await sp(o=>Ug(r,o),6e4,n)},Wg=
e=>{let t=zn();if(!t||e==="classic"&&!t.classic||e==="remote"&&!t.identifier)throw new Error("RSD_UNPAIRED");return JSON.stringify({...e!=="classic"&&t.identifier&&{identifier:t.identifier,
private_key:t.privateKey},...e!=="classic"&&t.altIrk&&{alt_irk:t.altIrk},...e!=="remote"&&t.classic&&{classic:t.classic}},null,2)},$g=e=>sp(async()=>{let t=zn();if(e&&!(e==="classi\
c"?t?.classic:t?.identifier))return;let n;if(e==="remote"&&t?.classic&&(n={classic:t.classic}),e==="classic"&&t?.identifier!==void 0&&(n={identifier:t.identifier,privateKey:t.privateKey,
...t.altIrk&&{altIrk:t.altIrk}}),n&&Hd(n),!n&&!vI())throw new Error("RSD_PAIRING_REMOVE_FAILED");e!=="classic"&&ac(),await DP(e)})});var hc,LP=A(()=>{Ig();_r();fg();lo();hc=async e=>{if(Kd())return;let t=Mg();try{let n=await ai(ri,e,{timeout:1e4,reuseOnly:!e}),{isCurrent:r}=n,o=await QT(n,e).finally(()=>n.close().
catch(()=>{})),i=()=>!e?.aborted&&t===Mg()&&r();if(o&&i())return{apps:o,isCurrent:i}}catch{return}}});var TN,IN,PN,CN,NP,OP=A(()=>{xg();Zd();TN=12e4,IN=1,PN=new TextDecoder("utf-8"),CN=e=>{if(!(e instanceof Uint8Array)||e.length>64*1024)return!1;let t=PN.decode(e);return t.startsWith(
"bplist00")&&t.includes("NSKeyedArchiver")&&t.includes("com.apple.frontboard.app-library")&&t.includes("SpringBoard requested cancellation via FBSApplicationPlaceholder")},NP=async(e,t,n,r,o,i,s)=>{
let a,c,l=!1,p=!1,u;try{if(![t.expandedBytes,t.wireBytes].every(P=>Number.isSafeInteger(P)&&P>0))throw new Error("IC_INVALID_ASSET_SIZE");let f=t.sinf.toUint8Array();if(!f?.length)
throw new Error("IC_INVALID_SINF");if(a=await Cs.open(e,r,P=>{if(c||p)return;let I=Number(P.InstallMessageType);if(I===3&&!l){p=!0,a?.close().catch(()=>{});return}if(I===3&&(c={kind:"\
succeeded"}),I===4){let R=typeof P.Error=="string"?P.Error:void 0;c=CN(P.ErrorData)?{kind:"cancelled"}:{kind:"rejected",code:R},a?.close().catch(()=>{})}if(I===2){let R=Number(P.OverallProgress);
o({phase:"install",percent:Number.isFinite(R)?Math.max(0,Math.min(100,R)):void 0})}}),p)throw new Error("IC_PREMATURE_SUCCESS");await a.request({RequestVersion:1,ProtocolVersion:1,
RequestType:1,AssetSize:t.expandedBytes,AssetStreamFD:new uc(1,t.wireBytes),RemoteInstallOptions:{Importance:IN,BundleID:t.bundleId,BundleVersion:t.buildNumber,LocalizedName:t.localizedName,
TargetLastPathComponent:t.wrapper,StoreMetadata:t.metadata,SINFData:f}}),await a.openFile();let m=a,h=n[Symbol.asyncIterator]();u=h;let g=0,y=0,w,b=()=>{o({phase:"commit"}),l=!0},S=async(P,I=!1)=>{
let R=g;await m.writeFile(P,{confirm:!g&&!I,beforeWrite:i,isPaused:s,commit:I?b:void 0,onDelivered:C=>{let F=R+C;F<=y||(y=F,o({phase:"transfer",bytes:y,total:t.wireBytes}))}}),g+=P.
length};for(;!c;){let P=await a.readWhileOpen(()=>h.next());if(P.done)break;let I=P.value;if(!I.length)continue;let R=g+I.length;if(w||R>t.wireBytes)throw new Error("IC_ASSET_LENGT\
H_MISMATCH");if(R===t.wireBytes){w=I;continue}await S(I)}if(c)return c;if(!w)throw new Error("IC_ASSET_LENGTH_MISMATCH");await S(w,!0),await a.finishFile();let T=Date.now()+TN;for(;!c;){
let P=T-Date.now();if(P<=0)throw new Error("IC_INSTALL_TIMEOUT");await a.changed(P)}return c}catch(f){return p?{kind:"interrupted",cause:new Error("IC_PREMATURE_SUCCESS")}:c&&(c.kind!==
"succeeded"||l)?c:l?{kind:"unknown",cause:f}:{kind:"interrupted",cause:f}}finally{u?.return&&u.return().catch(()=>{}),await(a?a.close():e.close()).catch(()=>{})}}});var MP,yc,qg,RN,jg,_P=A(()=>{_r();OP();lo();MP=[Ld,Qa],yc=()=>vP(MP),qg=e=>{let t=yc();return ip(()=>{let n=yc();t!==n&&(t=n,e(n))})},RN=async(e,t,n,r,o)=>{let i=await xP(e.bundleId,
n,s=>{Promise.try(()=>r({phase:"systemPause",paused:s})).catch(()=>console.warn("RSD_STREAM_STATUS_LISTENER_FAILED"))});try{let s=await ai(Ld,i.signal,{timeout:3e4,reuseOnly:!0}),a=o&&
(c=>o.waitForResume(c));return await NP(s,e,t,i.signal,r,()=>i.waitForResume(a),()=>i.isPaused()||o?.isPaused()===!0)}finally{await i.close()}},jg=async e=>{e.throwIfAborted();let t=ap();
try{await _g(MP,e)}catch(o){throw t(),o}let n,r=!1;return{run:(o,i,s,a)=>r?Promise.reject(new Error("RSD_OPERATION_CLOSED")):n??=RN(o,i,e,s,a),close:async()=>{r=!0,await n?.catch(()=>{}),
t()}}}});var sr=A(()=>{kP();FP();_r();_r();_r();LP();_P()});var vN,Zg,VP=A(()=>{Tn();sr();vN=({storeMetadata:e,bundleId:t,displayName:n,name:r,version:o,build:i})=>{if(!(!e?.length||!t||!o||!i))try{let s=be.parse(e),a=s?.betaExternalVersionIdentifier,
c=typeof a=="number"&&Number.isSafeInteger(a)&&a>0;if(s?.distributorInfo?.distributorID!=="com.apple.TestFlight"&&!c)return;let l=s?.["com.apple.iTunesStore.downloadInfo"]?.accountInfo?.
AppleID,p=s?.tf===!0&&s.appleId||l,u=typeof p=="string"?p.trim():"",f=n?.trim()||r?.trim();return{bundleId:t,...f&&{name:f},...u&&{account:u},version:o,build:i}}catch{return}},Zg=async e=>{
if(Device.isiOSAppOnMac||e?.aborted)return;let t=await hc(e);return t?{apps:t.apps.flatMap(r=>{let o=vN(r);return o?[o]:[]}),isCurrent:t.isCurrent}:void 0}});var UP,ci,BP=A(()=>{UP=(e,t)=>{let n=/^\d+(?:\.\d+)*$/,r=e.trim(),o=t.trim();if(!n.test(r)||!n.test(o))return;let i=r.split("."),s=o.split(".");for(let a=0;a<Math.max(i.length,s.length);a++){
let c=BigInt(i[a]??"0"),l=BigInt(s[a]??"0");if(c!==l)return c>l?1:-1}return 0},ci=(e,t)=>{let n=UP(e.version,t.version);return n===1||n===0&&UP(e.number,t.build)===1}});var ar=A(()=>{ss();md();Vm();_m();YT();za();vd();VP();ds();hs();BP()});var lp,Yg=A(()=>{Dr();Bf();dd();lp=e=>{let{trackId:t,price:n,currency:r="",averageUserRating:o,userRatingCount:i}=e,s=Number(e.fileSizeBytes),a=e.formattedPrice?.trim()||(n===0?"Fr\
ee":n!==void 0&&n>0?`${ob(r)}${n.toFixed(2)}`:void 0);return{id:String(t),name:e.trackName??e.trackCensoredName??"",lookupKind:Qi(e.kind),description:e.description??"",icon:as(e.artworkUrl512||
e.artworkUrl100||e.artworkUrl60),category:e.genres?.join(" \u2022 ")||e.primaryGenreName||"",version:e.version??"",size:Number.isFinite(s)&&s>0?s:void 0,price:a,averageUserRating:o==
null?void 0:Number(o.toFixed(1)),userRatingCount:i,minimumOsVersion:e.minimumOsVersion??"",currency:r}}});var Xg,HP,Jg,zP,dp,DN,Qg,EN,eh,GP,xN,kN,FN,li,wc=A(()=>{Lt();bn();ar();an();Yg();mm();v();so();jt();Xg=new Map,HP=-1,Jg={},zP=({account:e,revision:t})=>{if(ze()!==t||ht()?.account!==
e)throw new Error(d("\u274CApple \u8D26\u53F7\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C"))},dp=e=>({id:String(e.appId),name:e.name,description:e.bundleId,icon:e.icon,category:e.
bundleId,version:e.displayVersion,size:e.fileSize,price:"Free",averageUserRating:0,userRatingCount:0,minimumOsVersion:e.minimumOsVersion,currency:e.currency,externalVersionId:e.externalVersionId,
lookupKind:e.lookupKind}),DN=async({appId:e,store:t,signal:n})=>{let r=`${e}_${t.platform}_${t.country}`;if(Object.hasOwn(Jg,r))return Jg[r];let o=await it.getPlatformApp({appId:e,
store:t,signal:n});return Jg[r]=o,o},Qg=(e,t)=>kb(e,t).catch(()=>new Map),EN=async(e,t,n,r)=>{if(ze()!==n)return;let o=nr(t.trim().toUpperCase()),i=ht();if(!o||!i||In(i.storefrontId)!==
o)return;let s=await it.getAppInfo({salableAdamId:e,externalVersionId:void 0,options:{signal:r,allowPurchase:!1}}).catch(a=>{if(!(a instanceof sn))throw a});if(!(s?.storefrontId!==
o||String(s.appId)!==e||ze()!==n))return dp(s)},eh=async(e,t,n)=>{n?.throwIfAborted();let r=ze(),o=Bn("appCards"),i=await it.lookupApp(e,t,n);n?.throwIfAborted();let s=i.find(g=>String(
g.trackId)===e),a=s?lp(s):await EN(e,t,r,n);if(n?.throwIfAborted(),!a)return{lookupKind:"unknown"};let c={...a,lookupKind:a.lookupKind??"unknown"},{id:l,name:p,icon:u,size:f,lookupKind:m}=c,
h=s?c:{id:l,name:p,icon:u,size:f,lookupKind:m};return await o.write(()=>Jl([h],t,n)).catch(()=>{}),n?.throwIfAborted(),c},GP=async(e,t,n,r)=>{zP(n),r?.signal?.throwIfAborted(),HP!==
n.revision&&(Xg.clear(),HP=n.revision);let o=JSON.stringify([n.account,e,t]),i=r?.freshLatest?void 0:Xg.get(o);if(i)return i;let s=await it.getAppInfo({salableAdamId:Number(e),externalVersionId:t,
options:{signal:r?.signal}});return zP(n),r?.signal?.throwIfAborted(),r?.freshLatest||Xg.set(o,s),s},xN=async(e,t,n)=>{let{signal:r,freshLatest:o}=n??{};try{let i={appId:e,store:t,
signal:r};return(await(o?it.getPlatformApp(i):DN(i)))?.externalVersionId}catch(i){if(r?.aborted)throw i;return}},kN=async(e,t,n,r,o)=>{let s=(await GP(e,t,r,o)).softwarePlatform===
"ios",a=n===_e.IOS;if(s!==a)throw new Error(d("\u274C\u6307\u5B9A\u7248\u672C ID {0} \u4E0D\u5C5E\u4E8E\u5F53\u524D {1} \u5E73\u53F0",t,a?"iOS":"tvOS"))},FN=async(e,t,n,r,o)=>{let i=n.
platform===_e.IOS;if(t)return await kN(e,t,n.platform,r,o),t;if(i)return;let s=await xN(e,n,o);if(s)return s;throw new Error(d("\u274C\u672A\u80FD\u83B7\u53D6 App ID {0} \u7684 tvOS \u7248\u672C\u4FE1\u606F\uFF0C\u5982\u679C\u662F\u4E0B\u67B6 App \u8BF7\u6307\u5B9A\u7248\u672C ID \u641C\u7D22",
e))},li=async(e,t,n,r)=>{let o=ht()?.account;if(!o)throw new Error(d("\u274C\u8BF7\u5148\u767B\u5F55\uFF0C\u5B98\u65B9\u63A5\u53E3\u9700\u8981\u767B\u5F55\uFF1B\u672A\u767B\u5F55\u65F6\u4EC5\u652F\u6301\u67E5\u8BE2\u7B2C\u4E09\u65B9\u4FE1\u606F"));
let i={account:o,revision:ze()},s=await FN(e,t,r,i,n),a=await GP(e,s,i,n);return{appId:e,appInfo:a}}});var nh,th,LN,KP,NN,ON,WP,MN,rh,$P=A(()=>{nh=require("scripting");om();bn();mm();ar();Yg();wc();v();so();jt();th=(e,t,n)=>{!e.length||t.platform!==_e.IOS||n.write(()=>Jl(e,t.country)).
catch(()=>{})},LN=()=>{let e=new Error(d("\u8BF7\u6C42\u5DF2\u53D6\u6D88"));return e.name="AbortError",e},KP=async(e,t)=>{let n=await t;if(!n)throw new Error(d("{0} \u672A\u627E\u5230\u5E94\u7528",
e));return n},NN=e=>e instanceof AggregateError?e.errors.map(t=>t instanceof Error?t.message:String(t)).filter(Boolean).join("; ")||d("\u8BF7\u68C0\u67E5\u641C\u7D22\u5185\u5BB9\u662F\u5426\u6B63\u786E"):
e instanceof Error?e.message:d("\u8BF7\u68C0\u67E5\u641C\u7D22\u5185\u5BB9\u662F\u5426\u6B63\u786E"),ON=async(e,t)=>(await it.searchApps({term:e.term,country:t.store.country,entity:t.
entity,limit:t.limit},t.signal)).map(lp),WP=async(e,t,n,r)=>{let{appInfo:o}=await li(e,t,{signal:r,freshLatest:t===void 0},n);return r.throwIfAborted(),o},MN=async(e,{store:t,signal:n})=>{
let r=new nh.AbortController,o=new nh.AbortController,i=()=>{r.abort(),o.abort()};n.addEventListener("abort",i);try{return await ib([{promise:KP(d("\u5B98\u65B9\u4E0B\u8F7D\u63A5\u53E3"),
WP(e,void 0,t,r.signal)),controller:r},{promise:KP(d("Apple \u5E73\u53F0\u63A5\u53E3"),it.getPlatformApp({appId:e,store:t,signal:o.signal})),controller:o}])}finally{n.removeEventListener(
"abort",i)}},rh=async(e,t)=>{let{store:n,signal:r}=t,o=Bn("appCards");try{switch(r.throwIfAborted(),e.type){case"keyword":{let i=await ON(e,t);return r.throwIfAborted(),th(i,n,o),i}case"\
appId + versionId":return[dp(await WP(e.appId,e.versionId,n,r))];case"appId":{let i=await MN(e.appId,t);if(r.throwIfAborted(),!("appId"in i))return th([i],n,o),[i];let s=dp(i);if(!i.
storefrontId||i.storefrontId!==nr(n.country.toUpperCase()))return[s];let{id:a,name:c,icon:l,lookupKind:p,size:u}=s;return th([{id:a,name:c,icon:l,lookupKind:p,size:u}],n,o),[s]}}}catch(i){
throw r.aborted?LN():new Error(NN(i))}}});var oh,ih,qP=A(()=>{ar();wc();oh=(e,t,n)=>it.getVersions({salableAdamId:e,getAppInfo:()=>li(e,n,void 0,t).then(r=>r.appInfo),store:t}),ih=(e,t)=>t?Qn.getAppVersionList(e,t):Qn.concurrentGetVersionList(
e).catch(({errors:n=[],error:r})=>{throw n.length?new Error(n.map(o=>o.message).join(`
`)):r})});var pp,di,jP,YP,sh,ah,_N,VN,Es,UN,XP,ZP,JP,QP,eC,tC,Sc,nC,bc=A(()=>{xe();Dr();pp=G.purchasedDaapCache,di=G.purchasedCommerceCache,YP=/^\d+$/,sh=["icon","category","price"],ah=["siz\
e","averageUserRating","userRatingCount"],_N=new Set(["id","bundleID","name","version","purchaseDate","lookupKind",...sh,...ah]),VN=e=>!!e&&typeof e=="object"&&!Array.isArray(e),Es=
()=>jP??=Promise.resolve().then(()=>(xr(),Ab)).then(async({getDB:e})=>{let t=await e();return await t.execute(`CREATE TABLE IF NOT EXISTS ${pp} (
    account TEXT NOT NULL,
    country TEXT NOT NULL,
    payload TEXT NOT NULL,
    PRIMARY KEY (account, country)
  )`),await t.execute(`CREATE TABLE IF NOT EXISTS ${di} (
    account TEXT NOT NULL,
    country TEXT NOT NULL,
    year INTEGER NOT NULL,
    payload TEXT NOT NULL,
    PRIMARY KEY (account, country, year)
  )`),t}).catch(e=>{throw jP=void 0,e}),UN=e=>VN(e)&&Object.keys(e).every(t=>_N.has(t))&&typeof e.id=="string"&&YP.test(e.id)&&typeof e.bundleID=="string"&&typeof e.name=="string"&&
typeof e.version=="string"&&(e.lookupKind===void 0||ql(e.lookupKind))&&(e.purchaseDate===void 0||typeof e.purchaseDate=="number"&&Math.abs(e.purchaseDate)<=864e13)&&sh.every(t=>e[t]===
void 0||typeof e[t]=="string")&&ah.every(t=>e[t]===void 0||Number.isFinite(e[t])),XP=e=>{let t;try{t=JSON.parse(e)}catch{return}if(!Array.isArray(t))return;let n=[],r=new Set;for(let o of t){
if(!UN(o)||r.has(o.id))return;r.add(o.id);let{purchaseDate:i,...s}=o;n.push({...s,purchaseDate:i===void 0?void 0:new Date(i)})}return n},ZP=e=>JSON.stringify(e.map(t=>{let{id:n,bundleID:r,
name:o,version:i,purchaseDate:s,lookupKind:a}=t,c={id:n,bundleID:r,name:o,version:i,lookupKind:a},l=s?.getTime();l!==void 0&&Number.isFinite(l)&&(c.purchaseDate=l);for(let p of sh)
t[p]!==void 0&&(c[p]=t[p]);for(let p of ah)Number.isFinite(t[p])&&(c[p]=t[p]);return c})),JP=async(e,t)=>{if(!e||!t)return;let r=await(await Es()).fetchOne(`SELECT payload FROM ${pp}\
 WHERE account = ? AND country = ?`,[e,t]);if(!r)return;let o;return await Thread.runInBackground(()=>{o=XP(r.payload)}),o},QP=async(e,t,n,r)=>{let i=await(await Es()).fetchAll(`SE\
LECT year FROM ${di} WHERE account = ? AND country = ? AND year BETWEEN ? AND ?`,[e,t,n,r]);return new Set(i.map(({year:s})=>s).filter(Number.isInteger))},eC=async(e,t,n)=>{let i=(await(await Es()).
fetchOne(`SELECT CASE WHEN payload = '[]' THEN ''
      WHEN json_valid(payload) THEN json_extract(payload, '$[0].id') END AS first_id
      FROM ${di} WHERE account = ? AND country = ? AND year = ?`,[e,t,n]))?.first_id;return i===""?null:typeof i=="string"&&YP.test(i)?i:void 0},tC=async(e,t)=>{let n=new Map;if(!e||
!t)return{years:n,discardedYears:[]};let r=await Es(),o=await r.fetchAll(`SELECT year, payload FROM ${di} WHERE account = ? AND country = ?`,[e,t]);if(!o.length)return{years:n,discardedYears:[]};
let i=[];return await Thread.runInBackground(()=>{for(let{year:s,payload:a}of o){let c=XP(a);if(c){n.set(s,c.map(l=>Object.assign(l,{commerceYear:s})));continue}i.push({year:s,payload:a})}}),
i.length&&await r.transaction(i.map(({year:s,payload:a})=>({sql:`DELETE FROM ${di} WHERE account = ? AND country = ? AND year = ? AND payload = ?`,args:[e,t,s,a]}))),{years:n,discardedYears:i.
map(({year:s})=>s)}},Sc=async(e,t,{daap:n,commerce:r},o)=>{let i=[];if(await Thread.runInBackground(()=>{n&&i.push({sql:`INSERT INTO ${pp} (account, country, payload) VALUES (?, ?,\
 ?)
        ON CONFLICT (account, country) DO UPDATE SET payload = excluded.payload`,args:[e,t,ZP(n)]});for(let[c,l]of r??[])i.push({sql:`INSERT INTO ${di} (account, country, year, pay\
load) VALUES (?, ?, ?, ?)
        ON CONFLICT (account, country, year) DO UPDATE SET payload = excluded.payload`,args:[e,t,c,ZP(l)]})}),!i.length)return!1;let s=await Es();if(o&&!o())return!1;let[a]=i;return i.
length===1?await s.execute(a.sql,a.args??void 0):await s.transaction(i),!0},nC=async e=>{await(await Es()).transaction([{sql:`DELETE FROM ${pp} WHERE account = ?`,args:[e]},{sql:`D\
ELETE FROM ${di} WHERE account = ?`,args:[e]}])}});var rC,ch,oC,lh,dh,up,ph,Ac=A(()=>{ar();Lt();bc();an();rC=({account:e,username:t,storefrontId:n,cardColor:r,password:o})=>({account:e,username:t,storeFront:In(n),cardColor:r,password:o}),
ch=(e=cn())=>{let t=ht(e);return t?{isLoggedIn:!0,account:t.account,username:t.username,storeFront:In(t.storefrontId)}:{isLoggedIn:!1,account:"",username:"",storeFront:""}},oC=()=>cn().
accounts.map(rC),lh=()=>{let e=cn();return{authState:ch(e),accounts:e.accounts.map(rC)}},dh=async e=>{await je.login(e),Lr()},up=e=>je.switchSession(e),ph=async e=>{await je.removeSession(
e,()=>st.deleteAccount(e)),Lr(),await nC(e)}});var uh,iC,sC,BN,fh,aC=A(()=>{ss();md();bc();jt();Lt();v();uh=async e=>{let t=await je.login(),n=Nt(In(t.storefrontId));if(!n)throw new Error(d("\u65E0\u6CD5\u8BC6\u522B\u5F53\u524D Apple \u8D26\u53F7\u7684\u5546\u5E97\u5730\u533A"));
return{apps:await it.queryPurchasedApps(t,e),country:n}},iC=5,sC=2008,BN=async(e,t,n)=>{let r=new Set,o=new Map;for(let i=1;i<=1e3;i++){let s=await e(t,i);if(!(!s.orders.length||s.
orders.some(l=>!r.has(l))))throw new Error("COMMERCE_PURCHASE_PAGINATION_STALLED");let c=s.apps[0];if(!o.size&&n&&(c||s.complete)&&await n(c?.id??null))return;for(let l of s.apps)o.
has(l.id)||o.set(l.id,l);if(s.complete)return Array.from(o.values());for(let l of s.orders)r.add(l)}throw new Error("COMMERCE_PURCHASE_PAGE_LIMIT")},fh=async(e,t,{earliestYear:n,confirmedEarliestYear:r,
discardedYears:o,saveYear:i,onProgress:s,signal:a})=>{let c=new Date().getFullYear(),l=I=>Math.min(c,Math.max(sC,I)),p=n===void 0?void 0:l(n),u=ze(),f=()=>{a.throwIfAborted(),je.assertActiveAccount(
e,u)};f();let m=await je.login();if(f(),Nt(In(m.storefrontId))!==t)throw new Error(d("\u5546\u5E97\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"));let h=je.refreshCookie(
e);h.catch(()=>{});let g=await QP(e,t,sC,c);f();let y=new Map;for(let I of g)y.set(I,"indexed");let w=!1,b=!1,S=()=>{if(p===void 0)return;let I=c-p+1,R=0;for(let C of y.keys())C>=p&&
R++;!w&&R===I||(w=!0,s(R,I))},T=new Set,P=I=>{let R=I.catch(()=>{}).finally(()=>{T.delete(R)});T.add(R)};P(r.then(I=>{if(I===void 0||b||a.aborted)return;f();let R=l(I);p!==R&&(p=R,
S())})),P(o.then(I=>{if(!I.length||b||a.aborted)return;f();let R=p??c,C=!1;for(let F of I)y.get(F)==="indexed"&&(y.delete(F),C||=F>=R);C&&S()})),S();try{let I=await h;f();let{Cookie:R,
dsPersonId:C,storefrontId:F}=I;if(!R||!C||Nt(In(F))!==t)throw new Error(d("\u5546\u5E97\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55"));let O=async(k,N)=>{f();
let z=N?void 0:await eC(e,t,k);f();let x=z===void 0?void 0:async ie=>z===ie&&!(await o).includes(k),V=it.createCommercePurchaseReader(I,R,a,u),B=await BN(V,k,x);if(f(),!B)return;await i(
k,B,N),f();let ee=!y.has(k);y.set(k,"saved"),ee&&k>=(p??c)&&S()},M=new Map,D=()=>{f();let k=p??c;for(let N=c;N>=k&&M.size<iC;N--)y.has(N)||M.has(N)||M.set(N,O(N,!0))};for(D(),M.size||
M.set(c,O(c,!1));M.size||T.size;){let k=M.size<iC?T:[],N=M.size?await Promise.race([Promise.allSettled(M.values()),...k]):await Promise.race(k),z=N?.find(x=>x.status==="rejected");
if(z)throw z.reason;N&&M.clear(),D()}}finally{b=!0}}});var xs=A(()=>{$P();qP();wc();Ac();aC()});var mh,cC=A(()=>{v();mh=(e,t,n,r,o)=>(s,a)=>{try{let c=r.get(t),l=c instanceof Promise?c.then(u=>e(u,s)):e(c,s),p;return l instanceof Promise&&(a?Promise.race([l,new Promise(u=>p=setTimeout(
()=>{a.onTimeout??=f=>(console.error(d("\u72B6\u6001\u66F4\u65B0\u8D85\u65F6")),f),u(a.onTimeout(c))},a.timeout??5e3))]):l).then(u=>{r.set(t,u),n.emit(t)}).catch(u=>{r.set(t,u),n.emit(
t),console.error(u,u.stack)}).finally(()=>{clearTimeout(p)}),r.set(t,l),n.emit(t,o),l}catch(c){return r.set(t,c),n.emit(t),console.error(c,c.stack),c?.toString()}}});function Ie({children:e,anim:t="numericText",dur:n=.3,...r}){let[o,i]=(0,go.useState)(!1),s=e.join("").trim();return(0,go.useEffect)(()=>{i(!0)},[]),(0,go.useMemo)(()=>createElement(
go.Text,{...r,contentTransition:t,animation:{animation:Animation.smooth({duration:n}),value:o?s:""}},o?s:""),[o,s,n])}var go,Xt=A(()=>{go=require("scripting")});var lC,dC,pC=A(()=>{lC=require("scripting");Xt();v();dC=(e,t)=>n=>{switch(e){case"pending":return createElement(lC.ProgressView,{accessibilityLabel:typeof n.loading=="string"?n.loading:
d("\u6B63\u5728\u52A0\u8F7D"),progressViewStyle:"circular"});case"fulfilled":return n.children||createElement(Ie,null,d("\u5DF2\u5B8C\u6210"));case"rejected":return n.error?n.error(
t?.toString()):createElement(Ie,{foregroundStyle:"red"},t?.toString()||d("\u672A\u77E5\u9519\u8BEF"))}}});function uC(e){let t=!(e instanceof Promise),n=t?e instanceof Error?"rejected":"fulfilled":"pending";return{isReady:t,status:n,AsyncComponent:dC(n,e)}}var fC=A(()=>{pC()});var gh,mC,hh=A(()=>{gh="__ownKeys",mC=(e,t)=>typeof e!="object"?e:new Proxy(Object.assign(Object.create(null),e),{get(n,r,o){let i=Reflect.get(n,r,o);return t.current&&(t.current[r]=
i),i},ownKeys(n){let r=Reflect.ownKeys(n);return t.current&&(t.current[gh]=r.join("\0")),r}})});var gC,hC=A(()=>{hh();gC=(e,t,n,r,o)=>i=>{let s=e.get(t);if(typeof s!="object")return o(null);if(s instanceof Promise){i===o&&i(s.then(i).catch(i));return}if(!r)return o(null);for(let[
a,c]of Object.entries(n.current)){if(a===gh){if(Reflect.ownKeys(s).join("\0")!==c)return o(null);continue}if(!Object.hasOwn(s,a)||s[a]!==c)return o(null)}}});function yC(e,t,n){let r=new yh(e,t);return r.hasStorageKey()||r.set(t,n),r}var yh,wC=A(()=>{yh=class extends Map{constructor(n,r){super(n&&r&&Storage.contains(n)?[[r,Storage.get(n)]]:
[]);this.storageKey=n}storageKey;set(...n){return super.set(...n),this.storageKey&&!(n[1]instanceof Error)&&(n[1]instanceof Promise||Storage.set(this.storageKey,n[1])),this}hasStorageKey(){
return!!this.storageKey&&Storage.contains(this.storageKey)}}});function Ge(e,t,{storageKey:n,autoReset:r=!1,preciseUpdateOff:o=!0}={}){let i=Symbol("reducer-key"),s=yC(n,i,t),a=()=>{s.set(i,t)},c=()=>s.get(i),l=mh(e,i,pi,s,()=>c());return Object.
assign(()=>{let m=(0,vn.useRef)({}),[h,g]=(0,vn.useReducer)(()=>s.get(i),s.get(i));(0,vn.useEffect)(()=>{let w=gC(s,i,m,o,g);return pi.on(i,w),()=>{m.current=null,pi.off(i,w),r&&(pi.
hasEvent(i)||a())}},[]);let y=(0,vn.useMemo)(()=>mh(e,i,pi,s,g),[]);return[mC(h,m),y,uC(h)]},{getState:c,useSelector:m=>{let[h,g]=(0,vn.useState)(()=>m(c())),y=(0,vn.useRef)(h);return(0,vn.useEffect)(
()=>{let w=()=>{let b=m(c());Object.is(y.current,b)||(y.current=b,g(b))};return pi.on(i,w),w(),()=>{pi.off(i,w)}},[m]),h},dispatchState:l,resetState:a,setState:m=>{let h=s.get(i);h&&
(typeof m=="function"?s.set(i,m(h)):s.set(i,m))}})}var vn,pi,SC=A(()=>{vn=require("scripting");cC();fC();hC();hh();wC();ga();pi=new Yn});var bC=A(()=>{});var pn=A(()=>{SC();bC()});var wh,AC=A(()=>{Tn();v();wh=async(e,t,n)=>{let r=[];await e.extract(t,o=>r.push(o));try{let o=Data.combine(r).toUint8Array(),i=o&&String.fromCharCode(...o.slice(0,6));if(!o||!(i?.
startsWith("<?xml")||i==="bplist"))throw new Error(d("\u4E0D\u652F\u6301\u7684 Plist \u683C\u5F0F"));n(be.parse(o))}catch(o){throw new Error(d("\u63D0\u53D6\u5E76\u89E3\u6790 Plist \u6587\u4EF6\u5931\u8D25: {0}",
o instanceof Error?o.message:String(o)))}}});var HN,TC,Sh,IC,zN,PC,CC=A(()=>{v();HN=1024*1024,TC=(e,t)=>e&&typeof e=="object"?Reflect.get(e,t):void 0,Sh=e=>Array.isArray(e)?e.filter(t=>typeof t=="string"&&!!t&&!/[/\\]/.test(t)):
[],IC=(e,t)=>Sh(TC(TC(e[t],"CFBundlePrimaryIcon"),"CFBundleIconFiles")),zN=(e,t,n)=>{let r=t.replace(/Info\.plist$/,""),o=e.getEntryPaths().filter(s=>s.startsWith(r)),i=[IC(n,"CFBu\
ndleIcons"),IC(n,"CFBundleIcons~ipad"),Sh(n.CFBundleIconFiles),Sh([n.CFBundleIconFile])];for(let s of i)for(let a of s.slice().reverse()){let c=a.replace(/\.(png|icns)$/i,""),l=o.flatMap(
p=>{let u=p.slice(r.length).replace(/^Resources\//,"");if(!u.startsWith(c))return[];let f=u.slice(c.length).match(/^(?:@([123])x)?(?:~(?:ipad|iphone))?\.(?:png|icns)$/i);return f?[
{entry:p,scale:Number(f[1]??1)}]:[]});if(l.length)return l.sort((p,u)=>u.scale-p.scale)[0].entry}},PC=async(e,t,n)=>{try{let r=zN(e,t,n);if(!r)return;let o=e.getEntry(r)?.uncompressedSize;
if(!o||o>HN)return;let i=[],s=0,a=l=>{if(s+=l.size,s>o)throw new Error(d("TF \u56FE\u6807\u957F\u5EA6\u5F02\u5E38"));i.push(l)};if(typeof e.extractStream=="function")for await(let l of e.
extractStream(r))a(l);else e.extractSync(r,a);return s!==o?void 0:UIImage.fromData(Data.combine(i))?.toPNGData()?.toBase64String()}catch{return}}});function GN(e){let t=Promise.try(()=>FileManager.existsSync(e)?FileManager.readDirectory(e):[]).catch(n=>{console.log(d("\u672A\u6E05\u9664\u4E34\u65F6 ZIP\uFF1A{0}",String(n)))});
return{path:e,entries:t}}function RC(e,t){let n=Tc?.path===e?Tc:GN(e);return Tc=t?n:void 0,n}function vC(e){return Ah=!1,RC(bh.Path.join(FileManager.documentsDirectory,e),Ic)}async function xC(e){
if(Ic){Ic=!1;let{entries:t}=RC(e,Ah),n=await t;if(n)return n}return DC(e)}var bh,Tc,Ic,Ah,fp,DC,EC,kC,mp=A(()=>{bh=require("scripting");v();An();Ic=!0,Ah=!0;fp=()=>{Tc=void 0},DC=e=>FileManager.
existsSync(e)?FileManager.readDirectorySync(e):[],EC=e=>{let t=DC(e);return Ic&&(Ic=!1,Ah&&(Tc={path:e,entries:Promise.resolve(t)})),t};kC=async(e,t)=>{let n=await e.entries;if(n)for(let r of n){
if(t.has(r)||!cb(r))continue;let o=bh.Path.join(e.path,r);try{await FileManager.isFile(o)&&await FileManager.remove(o)}catch(i){console.log(d("\u672A\u6E05\u9664\u4E34\u65F6 ZIP\uFF1A{0}",
String(i)))}}}});var Ch,Th,Ih,Vr,LC,Vt,KN,WN,Rh,Ut,Pc,vh,NC,OC,Dh,MC,Ph,_C,VC,UC,gp,FC,BC,cr=A(()=>{Ch=require("scripting");Re();xr();ga();AC();ro();CC();mp();v();Th=new Yn,Ih="appsFilesChanged",LC=
e=>(Th.on(Ih,e),()=>{Th.off(Ih,e)}),Vt=()=>{Vr=void 0,fp(),Th.emit(Ih)},KN=async e=>{let t=await new Promise(i=>{wh(e,"iTunesMetadata.plist",i).catch(()=>i(null))});if(!t)return null;
let n=Gl(t)?await Zf(e):void 0,r=t.softwareIcon57x57URL,o=n&&(typeof r!="string"||!/^https?:\/\//i.test(r))?await PC(e,n.path,n.info):r;return{name:t.bundleDisplayName,displayVersion:t.
bundleShortVersionString,icon:o,bundleId:t.softwareVersionBundleId,accountEmail:t.appleId,testFlight:n?Yf(n.info,t):void 0}},WN=e=>new Promise(t=>{let n=e.getEntryPaths().find(r=>r.
endsWith("app/Info.plist"));if(!n)return t(null);wh(e,n,r=>{t({name:r.CFBundleName,displayVersion:r.CFBundleVersion,icon:r.icon,bundleId:r.CFBundleIdentifier})}).catch(()=>t(null))}),
Rh=e=>{if(!FileManager.existsSync(e))return;let{creationDate:t,modificationDate:n,size:r}=FileManager.statSync(e);return{size:r,stamp:`${t}:${n}:${r}|`}},Ut=e=>Rh(e)?.stamp,Pc=async(e,t=!1)=>{
let n=await pm(e,t);return Object.fromEntries(Object.entries(n).map(([r,o])=>[r,{name:o.name,displayVersion:o.version,bundleId:o.bundle_id,icon:o.icon,accountEmail:o.account_email||
void 0,cachedIdentity:o.tf_identity}]))},vh=e=>`${e}v4:`,NC=(e,t)=>{let n=vh(t);if(!(!e?.startsWith(n)||e.length===n.length))return JSON.parse(e.slice(n.length))},OC=(e,t)=>{try{let n=NC(
e,t);return n?.tf?vr(n):void 0}catch{return}},Dh=()=>Ch.Path.join(FileManager.documentsDirectory,q.file.folder),MC=(e,t,n,r)=>({name:e.name,path:t,size:r,icon:e.icon,fileName:n,displayVersion:e.
displayVersion,bundleId:e.bundleId??"",accountEmail:e.accountEmail}),Ph=async(e,t=!1)=>{let r=(t?EC(e):await xC(e)).filter(s=>s.endsWith(".ipa")).map(s=>{let a=s.replace(/\.ipa$/,"");
return{fileName:s,id:a,path:Ch.Path.join(e,s)}}),o=r.map(s=>s.id),i=o.length?await Pc(o,t):{};return{ids:o,appsMap:i,fileInfos:r}},_C=({appsMap:e,fileInfos:t})=>{let n={},r=[];for(let o of t){
let{fileName:i,id:s,path:a}=o,c=e[s],l=c?.cachedIdentity;if(!l){r.push(o);continue}let p=Rh(a);if(!p)continue;let{size:u,stamp:f}=p;if(!(l.startsWith(vh(f))||l===`${f}v2:`||l===`${f}\
v3:`)){r.push(o);continue}try{let m=NC(l,f);n[s]={...MC(c,a,i,u),...m?{fileStamp:f,...m}:{}}}catch{r.push(o)}}return{state:n,uncachedFiles:r}},VC=()=>{if(Vr)return;let e=Dh(),t=Ph(
e,!0).catch(()=>Ph(e)),n={directory:e,inputs:t};Vr=n,t.then(r=>{n.ready=r},()=>{})},UC=()=>{if(!(!Vr?.ready||Vr.directory!==Dh()))return _C(Vr.ready).state},gp=async e=>{let t=Dh(),
n=e&&Vr?.directory===t?Vr.inputs:Ph(t);Vr=void 0;let r=await n,{ids:o,appsMap:i}=r,{state:s,uncachedFiles:a}=_C(r);if(!a.length)return s;e&&Object.keys(s).length&&(e({...s}),await new Promise(
c=>setTimeout(c,0)));for(let{fileName:c,id:l,path:p}of a){let u=Rh(p);if(!u)continue;let{size:f,stamp:m}=u,h=()=>m===Ut(p),g=vh(m),y=i[l],w=y&&MC(y,p,c,f),b=y?.cachedIdentity?.split(
"|")[1]?.replace(/^v[234]:/,""),S=T=>{b?console.log(d("\u672A\u5C55\u793A\u8EAB\u4EFD\u672A\u9A8C\u8BC1\u7684 TestFlight \u6587\u4EF6\uFF1A{0}\uFF0C{1}",c,T)):w&&(s[l]=w)};try{let T=Archive.
openForMode(p,"read"),P=T.contains("iTunesMetadata.plist")?await KN(T):await WN(T);if(!h())continue;if(!P){S(d("\u65E0\u6CD5\u89E3\u6790\u5F53\u524D\u5305\u5143\u6570\u636E"));continue}
let{name:I,displayVersion:R,bundleId:C,icon:F,testFlight:O}=P,M=P.accountEmail??(!O&&y?.cachedIdentity==null?y?.accountEmail:void 0),D=O?JSON.stringify(O):"";if(await dm(l,I,R,C,F??
void 0,M??"",g+D,h).catch(k=>console.log(d("\u7F13\u5B58 IPA \u5143\u6570\u636E\u5931\u8D25\uFF1A{0}\uFF0C{1}",c,String(k)))),!h())continue;s[l]={name:I,path:p,displayVersion:R,size:f,
icon:F,bundleId:C,fileName:c,accountEmail:M,...O?{fileStamp:m,...O}:{}}}catch(T){h()&&S(String(T)),console.log(d("\u8BFB\u53D6 IPA \u5143\u6570\u636E\u5931\u8D25\uFF1A{0}\uFF0C{1}",
c,String(T)))}}return Object.fromEntries(o.flatMap(c=>Object.hasOwn(s,c)?[[c,s[c]]]:[]))},FC=async e=>{e&&FileManager.existsSync(e)&&await FileManager.remove(e)},BC=async(e,t,n=!1)=>{
if(n){await FC(t),await Yl(e);return}FC(t).catch(r=>console.log("downloadFailed",d("\u5220\u9664 {0} \u6587\u4EF6\u5931\u8D25\uFF1A{1} \u274C",e,String(r)))),Yl(e).catch(r=>console.
log("downloadFailed",d("\u5220\u9664 {0} SQL \u5143\u6570\u636E\u5931\u8D25\uFF1A{1} \u274C",e,String(r))))}});var Cc,$N,qN,hp,Kn,HC,ks=A(()=>{xe();xr();Cc=G.downloadMaterials,$N=async()=>{let e=await et();return await e.execute(`CREATE TABLE IF NOT EXISTS ${Cc} (
    id TEXT PRIMARY KEY, sinf TEXT NOT NULL, metadata TEXT, dp_info TEXT
  )`),e},hp=()=>qN??=$N(),Kn={async put(e,t){await(await hp()).execute(`INSERT INTO ${Cc} (id, sinf, metadata, dp_info) VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET sinf = excluded.sinf, metadata = excluded.metadata, dp_info = excluded.dp_info`,[e,t.sinf,t.metadata,t.dpInfo])},async get(e){return await(await hp()).
fetchOne(`SELECT sinf, metadata, dp_info AS dpInfo FROM ${Cc} WHERE id = ?`,[e])??null},async remove(e){await(await hp()).execute(`DELETE FROM ${Cc} WHERE id = ?`,[e])}},HC=async e=>{
let n=await(await hp()).fetchAll(`SELECT id FROM ${Cc}`);for(let{id:r}of n)e.has(r)||await Kn.remove(r)}});var lr,Eh,jN,yp,xh,ui=A(()=>{ks();qo();v();lr=({tf:e,accountEmail:t,storePlatform:n,...r})=>{let o=t?.trim().toLowerCase(),i=e?ji(r):r.id&&r.externalVersionId&&n?`store:${JSON.stringify(
[n,r.id,r.externalVersionId])}`:void 0;if(o&&i)return JSON.stringify([i,o])},Eh=async e=>{let t=lr(e);t&&await Kn.remove(t)},jN=e=>{if(e instanceof Data)return e;if(typeof e=="stri\
ng")return Data.fromBase64String(e.replace(/\s/g,""));if(!e||typeof e!="object")return null;let t=Array.from(e instanceof Uint8Array?e:Object.values(e),Number);return t.length&&t.every(
n=>Number.isInteger(n)&&n>=0&&n<=255)?Data.fromIntArray(t):null},yp=(e,t)=>{let n=jN(e);if(!n?.size||!t)throw new Error(d("\u5546\u5E97\u4E0B\u8F7D\u54CD\u5E94\u7F3A\u5C11\u6709\u6548\u6388\u6743\u6750\u6599"));
return{sinf:n,metadata:t}},xh=async e=>{let t=lr(e),n=t?await Kn.get(t):null,r=n?.sinf?Data.fromBase64String(n.sinf):null;if(!r?.size||!n?.metadata)throw new Error(d("\u7F3A\u5C11\u6709\u6548\u7684\u5546\u5E97\u4E0B\u8F7D\u6388\u6743\uFF0C\u8BF7\
\u5220\u9664\u4EFB\u52A1\u540E\u91CD\u65B0\u4E0B\u8F7D"));return{sinf:r,metadata:n.metadata}}});async function rO(){let e=q.file.folder,t=vC(e),n=Object.values(Le.getState()),r=n.flatMap(l=>l.deletedDownload?[l.deletedDownload]:[]),o=n.flatMap(({down:l,status:p})=>l&&p!=="del\
eted"&&l.installMode!=="stream"?[kt(l)]:[]);um(e,o).catch(l=>console.log(d("\u626B\u63CF\u7F13\u5B58\u6E05\u7406\u5931\u8D25\uFF1A{0}",String(l))));let i=[...new Set([...ho.values()].
flatMap(({down:l})=>l.folder===e?[kt(l)]:[]))],s=i.length?await Pc(i).catch(()=>{}):void 0;if(s){let l={};for(let[p,u]of ho){let{down:f}=u,m=Fh(p,u);if(f.folder!==e||!m)continue;let h=s[kt(
f)]?.cachedIdentity;if(!h)continue;let g=Ut(ot(f));!g||OC(h,g)!==p||(kh(f),ho.delete(p),Sp.set(f,g),l[p]={...m,status:"completed"})}Object.keys(l).length&&Le.dispatchState(()=>l)}for(let[
l,p]of ho){if(!Fh(l,p)){ho.delete(l);continue}let u=ot(p.down),f=Ut(u),m=f&&await Ji(p.down,u)&&f===Ut(u);ho.delete(l),Fh(l,p)&&((m||p.status==="completed")&&kh(p.down),m?(Sp.set(p.
down,f),Dn(l,{status:"completed"})):p.status!=="completed"?Dn(l,{status:p.status==="failed"?"failed":"cancelled",localSize:0}):Le.dispatchState(h=>(delete h[l],{})))}let a=new Set;
for(let l of r)l.folder===e&&l.externalVersionId&&a.add(Zi(l)),kh(l)&&Le.setState(p=>Object.fromEntries(Object.entries(p).filter(([,u])=>!(u.status==="deleted"&&u.deletedDownload&&
JSON.stringify(u.deletedDownload)===JSON.stringify(l)))));let c=new Set;for(let{down:l,status:p}of Object.values(Le.getState())){if(!l||l.installMode==="stream"||p==="deleted"||p===
"completed")continue;l.folder===e&&a.add(Zi(l));let u=lr(l);u&&c.add(u)}await Promise.all([HC(c),kC(t,a)])}function En(){return wp||(wp=rO(),wp.catch(e=>console.log(d("\u4E0B\u8F7D\u6750\u6599\u521D\u59CB\u5316\u5931\u8D25\uFF1A{0\
}",String(e))))),wp}var Ap,ZN,YN,XN,JN,Le,QN,eO,zC,Lh,Nh,kh,ho,Sp,GC,tO,KC,WC,Fh,nO,wp,Ae,$C,Wn,Dn,qC,Oh,jC,Tp,ZC,oO,bp,Ip,bt=A(()=>{Ap=require("scripting");pn();Re();xe();bn();xr();
cr();An();mp();ro();qo();ks();ui();v();ZN={down:!0,deletedDownload:!0,status:!0,errorMessage:!0,localPath:!0,localSize:!0,installMayHaveCompleted:!0},YN=Object.keys(ZN),XN=e=>{let t=YN.
filter(n=>Object.hasOwn(e,n));return t.length===Object.keys(e).length?e:Object.fromEntries(t.map(n=>[n,e[n]]))},JN={},Le=Ge((e,t)=>{let n=t(e);return{...e,...n}},JN,{storageKey:G.downloadTasks}),
QN=e=>!e.down||e.status==="deleted"?"default":e.status==="queued"?"queued":e.status==="completed"?FileManager.existsSync(ot(e.down))?"completed":"default":FileManager.existsSync(Ft(
e.down))?e.status:"default",eO=({id:e,name:t,folder:n,externalVersionId:r,buildNumber:o,displayVersion:i,ipaFileKey:s,accountEmail:a,tfEnvironment:c})=>({id:e,name:t,folder:n,tf:!0,
externalVersionId:r,buildNumber:o,displayVersion:i,ipaFileKey:s,accountEmail:a,tfEnvironment:c}),zC=new Set(["id","name","folder","tf","externalVersionId","buildNumber","displayVer\
sion","ipaFileKey","accountEmail","tfEnvironment"]),Lh=new Set([...zC,"url","totalSize","timeout","bundleId","icon","storePlatform","storeRequestedLatest","installMode"]),Nh=(e,t,n=zC)=>t.
tf===!0&&!!e&&!!t.ipaFileKey&&!!t.accountEmail&&e===gt(t)&&Object.keys(t).every(r=>n.has(r))&&(!("installMode"in t)||t.installMode==="stream"&&Ml(t)),kh=e=>{if(!e.externalVersionId)
return!0;let t=Ft(e);try{return FileManager.existsSync(t)&&FileManager.removeSync(t),!0}catch(n){return console.log(d("\u672A\u6E05\u9664 TestFlight \u4E34\u65F6\u6587\u4EF6\uFF1A{0}",
String(n))),!1}},ho=new Map,Sp=new WeakMap,GC=e=>{let t=e.status==="failed"||e.status==="cancelled"?e.status:"interrupted";return e.status===t&&e.localPath===void 0&&e.localSize===
void 0?e:{down:e.down,status:t,errorMessage:e.errorMessage,installMayHaveCompleted:e.installMayHaveCompleted===!0||void 0}},tO=(e,t)=>{let{down:n}=t;if(n.installMode==="stream")return GC(
t);if(t.status==="completed"||FileManager.existsSync(ot(n)))return ho.set(e,t),t;let r=t.status==="failed"?"failed":"cancelled";return t.status===r&&t.localSize===0?t:{...t,status:r,
localSize:0}},KC=e=>Sp.get(e),WC=e=>e.tf&&ho.get(gt(e))?.down===e,Fh=(e,t)=>{let n=Le.getState()[e];return n?.down===t.down&&n.status===t.status?n:void 0},nO=()=>{let e=Le.getState(),
t={},n=!1;for(let[r,o]of Object.entries(e)){let i=XN(o);if(n||=i!==o,i.deletedDownload){if(i.status==="deleted"&&!i.down&&Nh(r,i.deletedDownload)){t[r]=i;continue}n=!0;continue}if(i.
down?.tf){i.status!=="deleted"&&Nh(r,i.down,Lh)&&(t[r]=tO(r,i)),n||=t[r]!==i;continue}if(!i.down?.storePlatform||i.down.id!==r||Object.keys(i.down).some(a=>!Lh.has(a))){n=!0;continue}
if(i.down.installMode!==void 0){let{down:a,status:c}=i;c!=="deleted"&&a.installMode==="stream"&&a.storePlatform===_e.IOS&&a.accountEmail&&a.bundleId&&a.externalVersionId&&a.buildNumber&&
a.displayVersion&&(t[r]=GC(i)),n||=t[r]!==i;continue}switch(QN(i)){case"queued":case"downloading":t[r]={...i,status:"cancelled"},n=!0;break;case"failed":case"cancelled":case"comple\
ted":t[r]=i;break;default:n=!0;break}}n&&Le.setState(t)};nO();Ae=e=>{let t=Le.getState()?.[e];return t?.status==="deleted"?{status:"deleted"}:t??{}},$C=(e,t)=>Object.entries(Le.getState()).
some(([n,{down:r,status:o}])=>n!==t&&r?.tf&&r.installMode!=="stream"&&o!=="deleted"&&ot(r)===e),Wn=(e,t,n,r)=>{Le.dispatchState(o=>{if(o[e]?.deletedDownload||r&&o[e]?.down!==r)return{};
if(r?.tf&&t==="completed"){let c=Ut(ot(r));c&&Sp.set(r,c)}let i=r?.installMode==="stream",s=i&&t==="fetching",a=i&&(t==="paused"||t==="systemPaused"||t==="downloading"&&o[e]?.status===
"paused");return s&&delete Tp[e],{[e]:{...o[e],status:t,...n!==void 0||s||a?{errorMessage:n}:{}}}})},Dn=(e,t)=>{if(t.down?.tf&&!Nh(e,t.down,Lh))throw new Error(d("TestFlight \u4E0B\u8F7D\u4EFB\u52A1\u7F3A\u5C11\
\u6784\u5EFA\u7248\u672C ID\uFF0C\u672A\u4FDD\u5B58\u4EFB\u52A1"));Le.dispatchState(n=>({[e]:{...n[e],...t,...t.down?{deletedDownload:void 0}:{}}}))},qC=e=>{Oh([e])},Oh=e=>{Le.dispatchState(
t=>Object.fromEntries(e.map(n=>{let r=t[n]?.down,o=r?.tf&&r.installMode!=="stream"?eO(r):t[n]?.deletedDownload;return[n,{status:"deleted",...o?{deletedDownload:o}:{}}]})))},jC=(e,t)=>{
Le.dispatchState(n=>(n[e]?.down===t&&(delete n[e],delete Tp[e]),{}))},Tp=(()=>{let e=Le.getState();return Object.fromEntries(Object.entries(e).map(([t,n])=>{let r=n.down?.totalSize;
if(!r||!n.down||n.down.installMode==="stream"||n.status==="completed")return;let o=Ft(n.down),i=FileManager.existsSync(o)?FileManager.statSync(o).size:0;return[t,{downloaded:i,total:r,
percent:r>0?i/r:0}]}).filter(t=>!!t))})(),ZC=(e,t)=>{Tp[e]=t},oO={downloaded:0,total:0,percent:0},bp=e=>Tp[e]??oO,Ip=(e,t,n=100,r)=>{let o=bp(e),[,i]=(0,Ap.useState)(()=>o),s=t===void 0||
t==="fetching"||t==="downloading";return(0,Ap.useEffect)(()=>{if(!s)return;let a=o,c,l=()=>{let p=r?.()===!1?a:bp(e);p!==a&&(a=p,i(p)),c=setTimeout(l,n)};return c=setTimeout(l,n),()=>clearTimeout(
c)},[e,s,n,r]),o}});var yo,Pp=A(()=>{yo=class{listeners=new Set;latest;timer;subscribe(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}progress(t){this.latest={kind:"progress",value:t},
this.timer??=setTimeout(()=>this.flush(),125)}publish(t){this.flush(),this.enqueue(t)}clear(){this.cancelTimer(),this.latest=void 0,this.listeners.clear()}cancelTimer(){this.timer!==
void 0&&(clearTimeout(this.timer),this.timer=void 0)}flush(){this.cancelTimer();let t=this.latest;this.latest=void 0,t&&this.enqueue(t)}enqueue(t){let n=[...this.listeners];n.length&&
Promise.resolve().then(()=>{for(let r of n)this.listeners.has(r)&&Promise.try(()=>r(t)).catch(()=>console.warn("TASK_NOTIFICATION_LISTENER_FAILED"))})}}});var fi,iO,YC,Cp,sO,aO,Rc,Mh=A(()=>{fi=require("scripting");ga();Pp();v();iO=10,YC=e=>{let t=new Error(e);return t.name="AbortError",t},Cp=class extends fi.AbortController{abort(t){
super.abort(YC(t))}},sO=(e,t)=>{let n=e.headers.get("content-range")?.match(/\/(\d+)$/)?.[1];return n?Number(n):t+Number(e.headers.get("content-length")??0)},aO=(e,t,n)=>{if(!t&&e.
status!==200)throw new Error(d("TestFlight \u4E0B\u8F7D\u672A\u8FD4\u56DE\u5B8C\u6574\u8D44\u6E90"));if(!t)return;let r=e.headers.get("content-range")?.match(/^bytes (\d+)-(\d+)\/(\d+)$/i),
o=e.headers.get("content-encoding");if(e.status!==206||!r||Number(r[1])!==t||Number(r[2])!==n-1||Number(r[3])!==n||o&&o.toLowerCase()!=="identity")throw new Error(d("TestFlight \u65AD\u70B9\u54CD\
\u5E94\u4E0D\u5339\u914D\uFF0C\u672A\u7EED\u5199\u672C\u5730\u6587\u4EF6"))},Rc=class e{static#e=FileManager.documentsDirectory;bus=new Yn;notifications=new yo;#r=new Cp;#o;#s;#t;#c=!1;#n=!1;#l=!1;#a=new Set;#d;#i;publishedOutput=!1;downloadedSize=0;status="\
pending";id;totalSize;url;name;fileName;folder;timeout;get occupiesSlot(){return this.#c||this.status==="downloading"||this.status==="fetching"}updateStatus(t){this.status=t,this.notifications.
publish({kind:"status",status:t})}syncTransferStatus=()=>{let t=this.downloadedSize>0,n=this.#n?"paused":t?this.#l?"systemPaused":"downloading":"fetching";n!==this.status&&this.updateStatus(
n)};resumeExecution=()=>this.#n?(this.#n=!1,this.syncTransferStatus(),this.wakeResumeWaiters(),this):this;wakeResumeWaiters=()=>{for(let t of this.#a)t();this.#a.clear()};async runExecution(t,n,r){
this.downloadedSize=0,this.#n=!1,this.#l=!1;let o=await t({signal:n,isLocallyPaused:()=>this.#n,waitForResume:async i=>{for(r(),i.throwIfAborted();this.#n;){let s=Promise.withResolvers(),
a=()=>s.resolve();this.#a.add(a),i.addEventListener("abort",a);try{await s.promise}finally{i.removeEventListener("abort",a),this.#a.delete(a)}r(),i.throwIfAborted()}},setExternalPause:i=>{
n.aborted||this.status==="installing"||(this.#l=i,this.syncTransferStatus())},pauseOnError:i=>{r(),this.#n=!0,this.status="paused",this.notifications.publish({kind:"paused",status:"\
paused",error:i})},progress:i=>{r(),this.downloadedSize=i.downloaded,this.notifications.progress(i),i.downloaded>0&&this.status==="fetching"&&this.syncTransferStatus()},commit:()=>{
r(),this.updateStatus("installing")}});n.aborted||(this.status=o==="cancelled"?"cancelled":"completed")}constructor(t){this.id=t.id,this.totalSize=t.totalSize,this.url=t.url,this.name=
t.name,this.fileName=t.fileName,this.folder=t.folder,this.timeout=t.timeout??iO}start(t=!0){if(!t||(this.#s||this.#t)&&this.#i)return this;if(this.status==="systemPaused")return this;
if(this.status==="paused"&&this.#t)return this.resumeExecution();if(this.status==="downloading"||this.#t&&this.status==="fetching")return this.cancel(),this;if(this.#o)return this;
this.publishedOutput=!1,this.#r=new Cp;let n=this.#r.signal,r=()=>{if(n.aborted)throw YC(this.status==="deleted"?"deleted":"cancelled")},o,i;return this.#o=Promise.try(async()=>{if(this.
bus.emit("downloadStart",this.status,this),this.#c=!!this.#t,this.updateStatus("fetching"),this.#t)return this.runExecution(this.#t,n,r);this.#d&&(await this.#d(),r());let s=await this.#p();
this.downloadedSize=this.#s?0:await this.appSize(),r();let a=await this.#s?.(s,n);if(o=a,r(),a&&(this.totalSize=a.totalSize,this.downloadedSize=a.offset,this.notifications.publish(
{kind:"progress",value:{downloaded:a.offset,total:a.totalSize,percent:a.offset/a.totalSize}})),a&&a.offset===a.totalSize){await a.finish(r),r(),this.status="completed";return}let c=await(0,fi.fetch)(
a?.url??this.url,{signal:n,timeout:this.timeout,headers:a?a.offset?{Range:`bytes=${a.offset}-`,"Accept-Encoding":"identity"}:void 0:{Range:`bytes=${this.downloadedSize}-`}});if(this.
totalSize??=sO(c,this.downloadedSize),!c.ok)throw new Error(d("\u4E0B\u8F7D\u9519\u8BEF HTTP {0}",c.status));if(a&&aO(c,a.offset,a.totalSize),!a&&this.downloadedSize>0&&c.status!==
206)throw new Error(d("\u65AD\u70B9\u7EED\u4F20\u8BF7\u6C42\u5931\u8D25, \u8BF7\u5220\u9664\u4E0B\u8F7D\u6587\u4EF6\u540E\u91CD\u65B0\u4E0B\u8F7D"));let l=()=>this.updateStatus("do\
wnloading");for await(let p of c.dataStream)if(r(),!!p.size){if(this.status!=="fetching"&&this.status!=="downloading")throw Object.assign({status:this.status??"failed"},new Error(d(
"\u4E0B\u8F7D\u5931\u8D25")));if(a&&this.downloadedSize+p.size>a.totalSize)throw new Error(d("TestFlight \u4E0B\u8F7D\u957F\u5EA6\u8D85\u51FA\u9884\u671F"));o?await o.append(p):await FileManager.
appendData(s,p),r(),this.downloadedSize+=p.size,this.notifications.progress({downloaded:this.downloadedSize,total:this.totalSize,percent:o?this.downloadedSize/this.totalSize:Number(
(this.downloadedSize/this.totalSize).toFixed(2))}),this.status==="fetching"&&l()}if(r(),a&&this.downloadedSize!==a.totalSize)throw new Error(d("TestFlight \u4E0B\u8F7D\u672A\u5B8C\u6210"));
await o?.finish(r),o&&r(),this.status="completed"}).catch(s=>{if(!n.aborted&&s.name!=="AbortError"){this.status=s.status??"failed",i=s,console.log(d("\u4E0B\u8F7D\u4EFB\u52A1\u5931\u8D25\uFF1A"),
s.toString());return}n.aborted||(this.status=s.message.replaceAll("AbortError: ","")),console.log(d("\u4E0B\u8F7D\u4EFB\u52A1\u53D6\u6D88\uFF1A"),s.toString())}).finally(async()=>{
await o?.abort().catch(a=>console.log(d("\u6E05\u7406\u4E0B\u8F7D\u5199\u5165\u5668\u5931\u8D25\uFF1A"),String(a))),this.#n=!1,this.wakeResumeWaiters(),this.#c=!1;let s=this.status;
i&&s!=="completed"&&s!=="deleted"?this.notifications.publish({kind:"failed",status:s,error:i}):this.notifications.publish({kind:"status",status:s}),await Promise.resolve(),this.#o=
void 0,this.bus.emit("downloadFinally",this.status,this)}),this}withOutput(t){return this.#s=t,this}withExecution(t){return this.#t=t,this}withPreparation(t){return this.#d=t,this}cancel(){
if(this.#t&&this.status==="downloading"){this.#n=!0,this.updateStatus("paused");return}this.#s&&this.publishedOutput||["fetching","downloading"].includes(this.status)&&(this.status=
"cancelled",this.#r.abort("cancelled"),console.log(d("\u53D6\u6D88\u4E0B\u8F7D\u4EFB\u52A1"),this.name))}remove(t={}){if(this.status==="deleted"||this.#i)return this.#i??Promise.resolve();
this.status="deleted",this.#r.abort("deleted"),this.wakeResumeWaiters();let n=async()=>{if(t.keepFile||this.#t)return;let r=await this.#p();FileManager.existsSync(r)&&await FileManager.
remove(r)};return this.#i=(this.#o??Promise.resolve()).then(n).finally(()=>{this.bus.emit("downloadDispose",this),t.emitRemove!==!1&&this.bus.emit("downloadRemove","deleted"),this.
dispose(),console.log(d("\u5220\u9664\u4E0B\u8F7D\u4EFB\u52A1"),this.name)}),this.#i.catch(r=>console.log(d("\u5220\u9664\u4E0B\u8F7D\u4EFB\u52A1\u5931\u8D25\uFF1A"),String(r))),this.#i}dispose(){
this.notifications.clear(),this.bus.clear()}async#p(){let t=fi.Path.join(e.#e,this.folder);return await FileManager.createDirectory(t,!0),e.filePath({...this})}static filePath({folder:t,
id:n,name:r,fileName:o}){return fi.Path.join(this.#e,t,o??`${n}-${r}`)}async appSize(){try{return(await FileManager.stat(await this.#p())).size}catch{return 0}}onRemove(t){return this.
bus.on("downloadRemove",t),this}offRemove(t){return this.bus.off("downloadRemove",t),this}onStart(t){return this.bus.on("downloadStart",t),this}offStart(t){return this.bus.off("dow\
nloadStart",t),this}onNotification(t){return this.notifications.subscribe(t),this}onFinally(t){return this.bus.on("downloadFinally",t),this}offFinally(t){return this.bus.off("downl\
oadFinally",t),this}onDispose(t){return this.bus.on("downloadDispose",t),this}offDispose(t){return this.bus.off("downloadDispose",t),this}}});var wo,Rp=A(()=>{wo=class e{static instances=new Set;static callback=async()=>{for(let{status:t}of e.instances)if(t){await BackgroundKeeper.keepAlive();return}await BackgroundKeeper.
stopKeepAlive()};static setRule(t){this.callback=t}static async run(){await this.callback()}constructor(){e.instances.add(this)}status=!1;async setActive(t){this.status=t,await e.run()}clear(){
e.instances.delete(this)}getBackgroundStatus(){return BackgroundKeeper.isActive}}});var vp,So,Dp=A(()=>{vp=require("scripting"),So=e=>{let{icon:t,color:n}=vp.Script.metadata;return vp.Notification.schedule({...e,iconImageData:{systemImage:t,color:n},tapAction:{type:"\
openURL",url:"scripting://"}})}});var vc,XC=A(()=>{Mh();Rp();v();Dp();vc=class{backgroundManager=new wo;tasks=new Set;maxTaskCount;maxDownloadingCount;get taskCount(){return this.tasks.size}get downloadingCount(){return[
...this.tasks].filter(t=>t.occupiesSlot).length}constructor({maxTaskCount:t=Number.MAX_SAFE_INTEGER,maxDownloadingCount:n=Number.MAX_SAFE_INTEGER}={}){this.maxTaskCount=t,this.maxDownloadingCount=
n}createTask(t){if(!this.canAddTask()){let o=d("\u6700\u591A\u53EA\u80FD\u6DFB\u52A0 {0} \u4E2A\u4EFB\u52A1",this.maxTaskCount);throw So({title:o}),new Error(o)}let n=new Rc(t).onStart(
()=>{if(!this.canStartDownload()){let o=d("\u6700\u591A\u53EA\u80FD\u540C\u65F6\u4E0B\u8F7D {0} \u4E2A\u4EFB\u52A1",this.maxDownloadingCount);throw Object.assign(new Error(o),{status:"\
queued"})}this.backgroundManager.setActive(!0)}).onFinally(()=>{if(this.canStartDownload()){let o=this.getTasksByStatus("queued"),i=this.maxDownloadingCount-this.downloadingCount;o.
slice(0,i).forEach(s=>s.start())}this.downloadingCount||this.backgroundManager.setActive(!1)}).onDispose(()=>{this.tasks.delete(n)}),r=this.findTaskById(n.id);return r||(this.addTask(
n),n)}createTasks(t){return t.map(n=>this.createTask(n))}getTasks(t){return this.tasks.size>0?[...this.tasks]:t&&t.length>0?this.createTasks(t):[]}canAddTask(){return this.taskCount<
this.maxTaskCount}addTask(t){if(!this.canAddTask())throw new Error(d("\u6700\u591A\u53EA\u80FD\u6DFB\u52A0 {0} \u4E2A\u4EFB\u52A1",this.maxTaskCount));this.tasks.add(t)}releaseTask(t){
this.tasks.delete(t),t.dispose()}canStartDownload(){return this.downloadingCount<this.maxDownloadingCount}findTaskById(t){if(t)return[...this.tasks].find(n=>n.id===t)}getTasksByStatus(t){
return[...this.tasks].filter(n=>n.status===t||t==="all")}clearAllTasks(){this.getTasksByStatus("all").forEach(t=>t.remove()),this.tasks.clear()}cancelAllTasks(){this.getTasksByStatus(
"downloading").forEach(t=>t.cancel())}updateLimits(t){t.maxTaskCount!==void 0&&(this.maxTaskCount=t.maxTaskCount),t.maxDownloadingCount!==void 0&&(this.maxDownloadingCount=t.maxDownloadingCount)}getLimits(){
return{maxTaskCount:this.maxTaskCount,maxDownloadingCount:this.maxDownloadingCount}}}});var JC=A(()=>{});var QC=A(()=>{Mh();XC();JC()});var _h,e0,Jt,Ep,Dc=A(()=>{_h=["B","KB","MB","GB","TB","PB"],e0=(e,t)=>{let n=0;for(;e>=1024&&n<_h.length-1;)e/=1024,n++;let r=e<10?e.toFixed(2):e<100?e.toFixed(1):Math.round(e).toString(),
o=_h[n];return t?`${r}${o.charAt(0)}`:`${r} ${o}`},Jt=(e,t="B")=>e0(e*1024**Math.max(0,_h.indexOf(t)),!1),Ep=e=>e0(e,!0)});var Ur,t0=A(()=>{Re();v();Dp();Ur=async(e,t)=>{switch(e){case"downloadSuccess":return q.notification.downloadSuccess&&So({title:d("\u4E0B\u8F7D\u5B8C\u6210"),body:t});case"download\
Failed":return q.notification.downloadFailed&&So({title:d("\u4E0B\u8F7D\u5931\u8D25"),body:t});case"serverNotification":return q.notification.serverNotification&&So({title:d("\u670D\u52A1\u901A\u77E5"),
body:t})}}});var cO,xp,Vh,Ec,n0,r0,o0,Uh=A(()=>{xe();jl();cO=ts(Pl.icons),xp=G.appIconAssets,Vh=null,Ec=()=>(Vh||(Vh=Promise.try(async()=>{let e=SQLite.open(cO,{foreignKeysEnabled:!1,readonly:!1,
label:null,busyMode:"immediateError",journalMode:"default",maximumReaderCount:3});return await e.execute(`CREATE TABLE IF NOT EXISTS ${xp} (
        icon_url TEXT PRIMARY KEY,
        image BLOB,
        dominant_color TEXT,
        updated_at INTEGER NOT NULL
      )`),e})),Vh),n0=async e=>(await Ec()).fetchOne(`SELECT image, dominant_color FROM ${xp} WHERE icon_url = ?`,[e]),r0=async({iconUrl:e,image:t,dominantColors:n})=>{await(await Ec()).
execute(`INSERT INTO ${xp}
      (icon_url, image, dominant_color, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(icon_url) DO UPDATE SET
        image = excluded.image,
        dominant_color = excluded.dominant_color,
        updated_at = excluded.updated_at`,[e,t,JSON.stringify(n),Date.now()])},o0=async(e,t)=>{await(await Ec()).execute(`UPDATE ${xp}
      SET dominant_color = ?
      WHERE icon_url = ?`,[JSON.stringify(t),e])}});var xc,i0=A(()=>{xc=async(e,t)=>!!await e.fetchOne("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",[t])});var kp,lO,dO,pO,s0,a0,Bh,uO,fO,c0,mO,l0,Fp=A(()=>{xe();xr();Uh();i0();so();Ka();kp=e=>{switch(e){case"apps":return et();case"icons":return Ec()}},lO=async e=>{let t=Hi[e],n=await kp(
t);await xc(n,e)&&await n.execute(`DELETE FROM ${e}`)},dO=e=>Object.hasOwn(Hi,e),pO=async e=>{if(dO(e)){await lO(e);return}eg(e)},s0=async()=>{for(let e of HS)await pO(G[e])},a0=e=>e===
void 0?ha:ha.filter(t=>t.id===e),Bh=async(e,t="*")=>{let n=await kp(Hi[e]);return await xc(n,e)?(await n.fetchOne(`SELECT COUNT(${t}) AS count FROM ${e}`))?.count??0:0},uO=async e=>{
let t=e.map(s=>G[s]),n=await kp(Hi[t[0]]),o=(await Promise.all(t.map(async s=>await xc(n,s)?`SELECT account, payload FROM ${s}`:""))).filter(Boolean).join(" UNION ALL ");return o?await n.
fetchOne(`
    SELECT COUNT(DISTINCT cached.account) AS accounts,
           COUNT(DISTINCT CASE WHEN app.type = 'object' THEN json_extract(app.value, '$.id') END) AS apps
    FROM (${o}) AS cached
    LEFT JOIN json_each(CASE
      WHEN NOT json_valid(cached.payload) THEN '[]'
      WHEN json_type(cached.payload) = 'array' THEN cached.payload
      ELSE '[]'
    END) AS app ON 1
  `)??{accounts:0,apps:0}:{accounts:0,apps:0}},fO=async({id:e,resources:t})=>{switch(e){case"icons":return{id:e,count:await Bh(G[t[0]],"image")};case"purchased":return{id:e,...await uO(
t)};case"versions":{let[n,r]=await Promise.all(t.map(o=>Bh(G[o])));return{id:e,ios:n,tv:r}}case"appCards":return{id:e,count:await Bh(G[t[0]])}}},c0=e=>Promise.all(a0(e).map(t=>fO(t).
catch(()=>({id:t.id,unavailable:!0})))),mO=async(e,t)=>{let n=await kp(e),o=(await Promise.all(t.map(async i=>await xc(n,i)?i:void 0))).flatMap(i=>i?[{sql:`DELETE FROM ${i}`}]:[]);
o.length&&(await n.transaction(o),e==="icons"&&await n.execute("VACUUM").catch(()=>{}))},l0=e=>{let t=a0(e),n=new Map;for(let r of t)for(let o of r.resources){let i=G[o],s=Hi[i],a=n.
get(s)??[];a.push(i),n.set(s,a)}return BA(t.map(r=>r.id),async()=>{for(let[r,o]of n)await mO(r,o)})}});var bo=A(()=>{Dc();jt();t0();Fp()});var d0,gO,p0,u0=A(()=>{d0=require("node:fs/promises");v();gO=32*1024,p0=async(e,t,n)=>{if(n.throwIfAborted(),!FileManager.existsSync(e))return 0;let{totalSize:r}=t,o=FileManager.statSync(
e).size;if(!Number.isSafeInteger(o)||o<0||o>r)throw new Error(d("TestFlight \u4E34\u65F6\u6587\u4EF6\u957F\u5EA6\u5F02\u5E38\uFF0C\u672A\u7EED\u5199\u672C\u5730\u6587\u4EF6"));let i=o===
r?o:o-o%gO;if(n.throwIfAborted(),!i)await FileManager.remove(e);else if(i<o){let s=await(0,d0.open)(e,"r+");try{if(n.throwIfAborted(),await s.truncate(i),(await s.stat()).size!==i)
throw new Error(d("\u65E0\u6CD5\u622A\u65AD TestFlight \u4E34\u65F6\u6587\u4EF6\uFF0C\u672A\u7EED\u5199"))}finally{await s.close()}}return i}});var Hh,f0,hO,yO,wO,SO,m0,bO,AO,TO,g0=A(()=>{bt();ks();An();qo();za();u0();rm();ui();v();Hh=1024*1024,f0=Promise.resolve(),hO=async e=>{e.throwIfAborted();let t=f0,n=Promise.withResolvers();
f0=t.then(()=>n.promise);let r=Promise.withResolvers(),o=()=>r.reject(e.reason);e.addEventListener("abort",o);try{return await Promise.race([t,r.promise]),n.resolve}catch(i){throw n.
resolve(),i}finally{e.removeEventListener("abort",o)}},yO=()=>typeof __AssetCrypto__<"u"&&typeof __AssetCrypto__?.openDecryptor=="function",wO=()=>{if(!yO())throw new Error(d("\u4EC5\u652F\u6301T\
F\u6700\u65B0\u7248scripting"))},SO=e=>{if(e!==null){try{let t=JSON.parse(e);if(t&&typeof t=="object"&&!Array.isArray(t))return t}catch{}throw new Error(d("TestFlight \u5DF2\u4FDD\u5B58\u7684\u5143\u6570\u636E JSON \
\u635F\u574F"))}},m0=(e,t)=>(n,r)=>bO(e,n,r,t),bO=async(e,t,n,r)=>{await En(),n.throwIfAborted();let{accountEmail:o,externalVersionId:i,displayVersion:s,bundleId:a,url:c,totalSize:l}=e;
if(!o||!i||!s||!a)throw new Error(d("TestFlight \u4EFB\u52A1\u7F3A\u5C11\u8D26\u53F7\u6216\u6784\u5EFA\u4FE1\u606F"));if(!c?.trim()||!Number.isSafeInteger(l)||!l||l<0)throw new Error(
d("TestFlight \u4EFB\u52A1\u7F3A\u5C11\u5DF2\u4FDD\u5B58\u7684\u4E0B\u8F7D\u4FE1\u606F\uFF0C\u8BF7\u5220\u9664\u4EFB\u52A1\u540E\u91CD\u65B0\u521B\u5EFA\uFF1B\u672C\u5730\u6587\u4EF6\u672A\u6539\u52A8"));
let p=lr(e),u=p?await Kn.get(p):null;if(n.throwIfAborted(),!u?.sinf.trim())throw new Error(d("\u7F3A\u5C11\u5DF2\u4FDD\u5B58\u7684 TestFlight \u4E0B\u8F7D\u6750\u6599\uFF0C\u672C\u5730\u6587\u4EF6\u672A\u6539\u52A8"));
let{dpInfo:f,sinf:m,metadata:h}=u,g=SO(h);if(FileManager.existsSync(ot(e)))throw new Error(d("\u5DF2\u6709\u540C\u540D TestFlight IPA\uFF0C\u8BF7\u5148\u79FB\u8D70\u65E7\u6587\u4EF6"));
let y=async I=>{I.size&&await FileManager.appendData(t,I)},w=qi(e.tfEnvironment),S=w==="default"||w==="mac"&&f===null?AO(t,l,y):await TO(t,{dpInfo:f,url:c,totalSize:l},n,y),T=!0,P=!1;
return{url:c,totalSize:l,offset:S.offset,append:S.append,finish:async I=>{if(await S.close(),(await FileManager.stat(t)).size!==l)throw new Error(d("TestFlight \u4E0B\u8F7D\u8F93\u51FA\u957F\u5EA6\u4E0D\u5339\u914D"));
I(),T=!1,await $l(e,{sinf:m,iTunesMetadata:g},I,r),P=!0},abort:async()=>{if(!P)try{await S.close(!0)}finally{!T&&FileManager.existsSync(t)&&await FileManager.remove(t)}}}},AO=(e,t,n)=>{
let r=FileManager.existsSync(e)?FileManager.statSync(e).size:0;if(!Number.isSafeInteger(r)||r<0||r>t)throw new Error(d("TestFlight \u4E34\u65F6\u6587\u4EF6\u957F\u5EA6\u5F02\u5E38\uFF0C\u672A\u7EED\u5199\u672C\u5730\u6587\u4EF6"));
return{offset:r,append:n,close:async()=>{}}},TO=async(e,t,n,r)=>{wO();let o=Ha(),i=await hO(n),{decryptor:s,offset:a}=await Promise.try(async()=>{n.throwIfAborted();let l=t.dpInfo&&
Data.fromBase64String(t.dpInfo),p=Data.fromHexString(o.replace(/:/g,""));if(!l||p?.size!==6)throw new Error(d("TestFlight \u4E0B\u8F7D\u89E3\u5BC6\u53C2\u6570\u65E0\u6548"));let u=await p0(
e,t,n);n.throwIfAborted();let f=m=>__AssetCrypto__.openDecryptor({format:"tfLegacy",dpInfo:l,guid:p,expectedByteCount:t.totalSize,...m?{startOffset:m}:{}});return u===t.totalSize?{
offset:u,decryptor:void 0}:{offset:u,decryptor:await f(u)}}).catch(l=>{throw i(),l}),c=!1;return{offset:a,append:async l=>{if(!s)throw new Error(d("TestFlight \u4E0B\u8F7D\u5DF2\u5B8C\u6574"));
for(let p=0;p<l.size;p+=Hh){n.throwIfAborted();let u=l.size<=Hh?l:l.slice(p,Math.min(p+Hh,l.size));await r(await s.update(u))}},close:async l=>{if(!c)try{let p=await s?.close(l?{abort:!0}:
void 0);c=!0,!l&&p&&await r(p)}finally{l&&(c=!0),i()}}}}});var h0,Lp,Np,Op=A(()=>{Pp();h0=new yo,Lp=e=>h0.subscribe(e),Np=()=>h0.publish({kind:"completed"})});var Mp,IO,zh,PO,_p,dr,y0,kc=A(()=>{Mp=require("scripting");v();Se();Or();sr();IO=500,zh=!1,PO=async()=>{if(!zh){if((await Python.run("pass")).exitCode!==0)throw new Error("RSD_TRAN\
SPORT_WORKER_START_FAILED");zh=!0}},_p=async()=>{if(!(await Mp.Script.requestAccess(["fileSystem"])).includes("fileSystem"))throw new Error("RSD_PERMISSION_DENIED")},dr=e=>{switch(Fe(
e)){case"RSD_TRANSPORT_PYTHON_UNAVAILABLE":return d("\u5F53\u524D\u7248\u672C\u4E0D\u652F\u6301 RSD \u5B89\u88C5\uFF0C\u8BF7\u4F7F\u7528tf\u6700\u65B0\u7248\u672CScripting \u540E\u91CD\u8BD5\u3002");case"\
RSD_CTYPES_OPENSSL_UNAVAILABLE":return d("\u5F53\u524D Scripting \u65E0\u6CD5\u4F7F\u7528\u8FDB\u7A0B\u5185 OpenSSL\uFF0C\u4E0D\u80FD\u4F7F\u7528\u7CFB\u7EDF\u5B89\u88C5\u3002");case"\
RSD_PERMISSION_DENIED":case"SCRIPT_API_ACCESS_DENIED":case"ERR_PRO_REQUIRED":return d("\u8BF7\u5141\u8BB8 IPA-Tool \u4F7F\u7528 Python \u548C\u6587\u4EF6\u8BBF\u95EE\u540E\u91CD\u8BD5\u3002");case"\
RSD_UNPAIRED":return d("\u8BF7\u5148\u5728\u8BBE\u7F6E\u7684\u300C\u8BBE\u5907\u914D\u5BF9\u300D\u4E2D\u914D\u5BF9\u6216\u5BFC\u5165\u914D\u5BF9\u6587\u4EF6\u3002");case"RSD_PAIRIN\
G_REJECTED":return d("\u8BBE\u5907\u62D2\u7EDD\u4E86\u914D\u5BF9\uFF0C\u8BF7\u5728\u8BBE\u7F6E\u4E2D\u5220\u9664\u914D\u5BF9\u540E\u91CD\u65B0\u914D\u5BF9\u6216\u5BFC\u5165\u6587\u4EF6\u3002");case"\
RSD_CLASSIC_SERVICE_REJECTED":return d("\u7CFB\u7EDF\u62D2\u7EDD\u5B89\u88C5");case"RSD_CLASSIC_SERVICE_PORT":case"RSD_CTYPES_CLASSIC_TLS_REJECTED":case"RSD_AFC_CLASSIC_UNAVAILABLE":
return d("\u65E0\u6CD5\u8FDE\u63A5\u7CFB\u7EDF\u5B89\u88C5\u6240\u9700\u7684\u8BBE\u5907\u670D\u52A1\uFF0C\u8BF7\u91CD\u8BD5\u3002");case"RSD_INSTALL_BUSY":case"AFC_STAGING_BUSY":return d(
"\u6B63\u5728\u5B89\u88C5\u53E6\u4E00\u4E2A\u672C\u5730\u5B89\u88C5\u5305\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");case"RSD_SETTINGS_BUSY":return d("\u8BF7\u7B49\u5F53\u524D\u5B89\u88C5\u6216\u914D\u5BF9\u64CD\u4F5C\u7ED3\u675F\u540E\u518D\u8BD5\u3002");case"\
RSD_PAIRING_FILE_INVALID":return d("\u914D\u5BF9\u6587\u4EF6\u65E0\u6CD5\u8BFB\u53D6\u6216\u683C\u5F0F\u65E0\u6548\uFF0C\u539F\u914D\u5BF9\u8D44\u6599\u672A\u6539\u52A8\u3002");case"\
RSD_PAIRING_STORE_FAILED":return d("\u65E0\u6CD5\u4FDD\u5B58\u914D\u5BF9\u8D44\u6599\uFF0C\u8BF7\u91CD\u8BD5\u3002");case"RSD_ALREADY_PAIRED":return d("\u8BBE\u5907\u5DF2\u6709\u914D\u5BF9\u8D44\u6599\uFF0C\u8BF7\u5148\u5220\u9664\u914D\u5BF9\u3002");case"\
RSD_PAIRING_SETUP_TIMEOUT":return d("\u7B49\u5F85\u914D\u5BF9\u8D85\u65F6\uFF0C\u8BF7\u91CD\u8BD5\u5E76\u5728\u7CFB\u7EDF\u8BBE\u7F6E\u4E2D\u786E\u8BA4\u914D\u5BF9\u3002");case"RSD\
_PAIRING_ANNOUNCEMENT_FAILED":return d("\u65E0\u6CD5\u542F\u52A8\u672C\u673A\u914D\u5BF9\uFF0C\u8BF7\u91CD\u8BD5\u3002");case"AFC_INVALID_PATH":case"AFC_INVALID_LOCAL_FILE":return d(
"\u672A\u627E\u5230\u6709\u6548\u7684 IPA \u6587\u4EF6")}},y0=async(e,t,n)=>{let r=Date.now(),o=e.tf?void 0:new Mp.AbortController,i=o&&setTimeout(()=>o.abort(),IO),s="preflight";try{
if(!si())throw new Error("RSD_TRANSPORT_PYTHON_UNAVAILABLE");let{classic:a,remote:c,active:l}=Ds();if(!a&&!c)throw new Error("RSD_UNPAIRED");return await _p(),t.throwIfAborted(),l&&
(zh=!0),e.tf||await PO(),t.throwIfAborted(),s="prepare",await Hg(e,t,{onCleanupError:n,requestedAt:r,prepareDeadline:o?.signal})}catch(a){t.throwIfAborted();let c=dr(a);if(c)return await We(
{message:c}),"blocked";if(e.tf)throw new Error(d("\u65E0\u6CD5\u8FDE\u63A5\u7CFB\u7EDF\u5B89\u88C5\u6240\u9700\u7684\u8BBE\u5907\u670D\u52A1\uFF0C\u8BF7\u91CD\u8BD5\u3002"),{cause:a});
let{phase:l,code:p,reason:u}=Nr(a,s);console.warn("[OTA fallback]","selected",{phase:l,code:p,...u!==void 0&&u!==p&&{reason:u}})}finally{i!==void 0&&clearTimeout(i)}}});var Up,Gh,Vp,CO,RO,Ls,Kh,Fc,vO,DO,EO,pe,Wh,Ns,Os,Fs,xO,w0,kO,FO,S0,$h,LO,qh,jh,Bp,b0,Zh=A(()=>{v();Tn();Up=22,Gh=20,Vp=56,CO=Up+Gh+Vp,RO=65535+CO,Ls=1024*1024,Kh=8*1024*1024,Fc=46,
vO=Fc+3*65535,DO=8257,EO=new TextDecoder("utf-8",{fatal:!0}),pe=()=>new Error(d("\u76F4\u88C5\u5305\u683C\u5F0F\u65E0\u6548\u6216\u4E0D\u53D7\u652F\u6301")),Wh=e=>{let t=e.length?Data.
fromUint8Array(e):Data.fromHexString("00")?.slice(0,0);if(!t)throw pe();return t},Ns=e=>{let t=e.toUint8Array();if(!t||t.length!==e.size)throw pe();return t},Os=e=>new DataView(e.buffer,
e.byteOffset,e.byteLength),Fs=(e,t)=>{let n=Number(e.getBigUint64(t,!0));if(!Number.isSafeInteger(n))throw pe();return n},xO=e=>!/[\\\x00-\x1f]/.test(e)&&e.replace(/\/$/,"").split(
"/").every(t=>t&&t!=="."&&t!==".."),w0=e=>{try{let t=EO.decode(e);if(xO(t))return t}catch{}throw pe()},kO=(e,t)=>{let n=Ns(e),r=Os(n);for(let o=n.length-Up;o>=0;o--){if(r.getUint32(
o,!0)!==101010256||o+Up+r.getUint16(o+20,!0)!==n.length)continue;let i=r.getUint16(o+10,!0);if(r.getUint16(o+4,!0)||r.getUint16(o+6,!0)||r.getUint16(o+8,!0)!==i)throw pe();return{count:i,
size:r.getUint32(o+12,!0),offset:r.getUint32(o+16,!0),position:t-n.length+o}}},FO=async(e,t)=>{let n=e.position-Gh;if(n<Vp)throw pe();let r=Os(Ns(await t(n,Gh)));if(r.getUint32(0,!0)!==
117853008||r.getUint32(4,!0)!==0||r.getUint32(16,!0)!==1)throw pe();let o=Fs(r,8);if(o>n-Vp)throw pe();let i=Os(Ns(await t(o,Vp)));if(i.getUint32(0,!0)!==101075792||Fs(i,4)!==n-o-12||
i.getUint32(16,!0)||i.getUint32(20,!0))throw pe();let s=Fs(i,32),a=Fs(i,40),c=Fs(i,48);if(Fs(i,24)!==s||e.count!==65535&&e.count!==s||e.size!==4294967295&&e.size!==a||e.offset!==4294967295&&
e.offset!==c)throw pe();return{count:s,size:a,offset:c,position:o}},S0=async(e,t)=>{if(!Number.isSafeInteger(e)||e<Up||e>=4294967295)throw pe();let n=Math.max(0,e-RO),r=await t(n,e-
n),o=kO(r,e);if(!o)throw pe();let i=async(y,w)=>{let b=y+w;return b<=n?t(y,w):y>=n?r.slice(y-n,b-n):Data.combine([await t(y,n-y),r.slice(0,b-n)])},{offset:s,size:a,count:c,position:l}=o.
offset+o.size===o.position?o:await FO(o,i);if(!c||c>Math.floor(a/Fc)||a!==l-s)throw pe();let p=[],u=new Set,f=new Uint8Array,m=Os(f),h=0,g=0;for(let y=0;y<c;y++){let w=a-g;if(w<Fc)
throw pe();if(f.length-(g-h)<Math.min(w,vO)){h=g;let x=Math.min(w,Kh);if(f=Ns(await i(s+g,x)),f.length!==x)throw pe();m=Os(f)}let b=g-h;if(m.getUint32(b,!0)!==33639248)throw pe();let S=x=>m.
getUint16(b+x,!0),T=x=>m.getUint32(b+x,!0),P=S(8),I=S(10),R=T(20),C=T(24),F=S(28),O=S(40),M=T(42),D=b+Fc,k=g+Fc+F+S(30)+S(32);if(k>a||!F||P&DO||S(34)||![0,8,99].includes(I)||R===4294967295||
C===4294967295||I===0&&R!==C||M+30+F+R>s)throw pe();let N=w0(f.subarray(D,D+F)),z=O&61440;if(u.has(N)||z&&z!==(N.endsWith("/")?16384:32768))throw pe();u.add(N),p.push({name:N,nameSize:F,
offset:M,flags:P,method:I,time:S(12),date:S(14),crc:T(16),compressed:R,expanded:C,mode:O,limit:s}),g=k}if(g!==a)throw pe();p.sort((y,w)=>y.offset-w.offset);for(let[y,w]of p.entries())
if(w.limit=p[y+1]?.offset??s,w.offset+30+w.nameSize+w.compressed>w.limit)throw pe();return{entries:p,tailOffset:n,tail:r,read:i}},$h=(e,t)=>{let n=Ns(t),r=Os(n);if(t.size!==30+e.nameSize||
r.getUint32(0,!0)!==67324752||r.getUint16(6,!0)!==e.flags||r.getUint16(8,!0)!==e.method||r.getUint16(26,!0)!==e.nameSize||w0(n.subarray(30))!==e.name||!(e.flags&8)&&(r.getUint32(14,
!0)!==e.crc||r.getUint32(18,!0)!==e.compressed||r.getUint32(22,!0)!==e.expanded))throw pe();let o=r.getUint16(28,!0);if(e.offset+t.size+o+e.compressed>e.limit)throw pe();return o},
LO=Uint32Array.from({length:256},(e,t)=>{let n=t;for(let r=0;r<8;r++)n=n>>>1^(n&1?3988292384:0);return n}),qh=e=>{let t=4294967295;for(let n of e)t=t>>>8^LO[(t^n)&255];return(t^4294967295)>>>
0},jh=e=>{if(!e.expanded||!e.compressed||e.expanded>Ls||e.compressed>Ls)throw pe()},Bp=(e,t)=>{let n;try{n=e.method===0?t:t.decompressed(e.method===8?CompressionAlgorithm.zlib:CompressionAlgorithm.
lzfse)}catch{throw pe()}if(n.size!==e.expanded)throw pe();let r=Ns(n);if(qh(r)!==e.crc)throw pe();return be.parse(r)},b0=async(e,t)=>{jh(e);let n=30+e.nameSize,r=await t(e.offset,n+
e.compressed),o=$h(e,r.slice(0,n)),i=n+o,s=Math.max(0,r.size-i),a=e.compressed-s;if(!a)return Bp(e,r.slice(i));let c=await t(e.offset+i+s,a);return Bp(e,s?Data.combine([r.slice(i),
c]):c)}});async function*UO(e,t,n,r,o,i,s){let a=new Xh(e,s),c=new Uint8Array(Lc+4),l=new DataView(c.buffer),p=0,u=0,f=g=>{if(!g.size)return[];let y=g.toUint8Array();if(!y||y.length!==g.size)
throw pe();return h(y)},m=()=>{l.setUint32(p-u-4,u,!0),u=0};function*h(g){for(let y=0;y<g.length;){s?.throwIfAborted(),u||(p+=4);let w=Math.min(Lc-u,g.length-y);c.set(w===g.length?
g:g.subarray(y,y+w),p),p+=w,u+=w,y+=w,u===Lc&&m(),p===c.length&&(yield c,c=new Uint8Array(NO),l=new DataView(c.buffer),p=0)}}try{let g=r.findIndex(({entry:y})=>y.compressed>0);for(let[
y,{header:w,entry:b}]of r.entries()){await a.discard(b.offset-a.position);let S=await a.take(30+b.nameSize);if(await a.discard($h(b,S)),y<g)continue;let T=b===o?await a.take(b.compressed):
y===g?await a.take(1):void 0;if(b===o&&T&&i(T),y===g){for(let P of n)yield*h(P.header),yield*f(P.content);for(let P=0;P<y;P++)yield*h(r[P].header)}yield*h(w),T&&(yield*f(T));for await(let P of a.
read(b.compressed-(T?.size??0)))yield*f(P)}await a.finish(t),yield*h(Uint8Array.of(80,75,1,2)),u&&m(),p&&(yield c.subarray(0,p))}finally{await a.close()}}var Lc,NO,OO,A0,T0,mi,Yh,MO,
_O,VO,I0,Xh,P0=A(()=>{v();Tn();Xf();tm();Zh();Lc=64*1024-4,NO=32*(Lc+4),OO=new TextEncoder,A0=(e,t)=>{let n=OO.encode(e);if(n.length>65535)throw pe();let r=new Uint8Array(36+n.length),
o=new DataView(r.buffer);return o.setUint32(0,67324752,!0),o.setUint16(4,20,!0),o.setUint16(6,2048,!0),o.setUint16(8,t.method,!0),o.setUint16(10,t.time,!0),o.setUint16(12,t.date,!0),
o.setUint32(14,t.crc,!0),o.setUint32(18,t.compressed,!0),o.setUint32(22,t.expanded,!0),o.setUint16(26,n.length,!0),o.setUint16(28,6,!0),r.set(n,30),o.setUint16(30+n.length,23123,!0),
o.setUint16(32+n.length,2,!0),o.setUint16(34+n.length,t.mode,!0),r},T0=e=>{let t=be.build(e,{format:"binary"});if(!(t instanceof Uint8Array)||t.length>Ls)throw pe();return Wh(t)},mi=
(e,t,n)=>({content:t,header:A0(e,{method:0,crc:n,compressed:t.size,expanded:t.size,mode:e.endsWith("/")?16877:33188,date:33,time:0})}),Yh=e=>{let t=e.toUint8Array();if(!t)throw pe();
return qh(t)},MO=(e,t,n)=>{if("metadata"in t){let i=Data.fromRawString(t.metadata);if(!i?.size||i.size>Ls)throw pe();let s=be.parse(t.metadata);if(!s||typeof s!="object"||Array.isArray(
s))throw new Error(d("\u5546\u5E97\u4E0B\u8F7D\u54CD\u5E94\u7F3A\u5C11\u6709\u6548\u6388\u6743\u6750\u6599"));return{sinf:t.sinf,metadata:s,metadataBytes:i}}let r=Qf(t.sinf);if(!r?.
size)throw new Error(d("TestFlight \u4E0B\u8F7D\u54CD\u5E94\u7F3A\u5C11\u6709\u6548 SINF"));let o={...em(e,t.iTunesMetadata),bundleDirectoryName:n,bundleVersion:e.buildNumber,sourceApp:"\
com.apple.TestFlight"};return Reflect.deleteProperty(o,"distributorInfo"),{sinf:r,metadata:o,metadataBytes:T0(o)}},_O=(e,t)=>{let n=`${e}SC_Info/`,r=new Set(t.flatMap(({name:o})=>{
if(!o.startsWith(n))return[];let i=o.slice(n.length);return/^[^/]+\.supp$/.test(i)?[n+i.replace(/(?:\.v\d+)?\.supp$/,".sinf")]:[]}));if(r.size!==1)throw new Error(d("\u65E0\u6CD5\u63A8\u5BFC\u5546\u5E97\u5B89\u88C5\u5305\u7684 SIN\
F \u8DEF\u5F84"));return r},VO=async(e,t,n)=>{let r=t.find(o=>o.name===`${e}SC_Info/Manifest.plist`);if(!r)throw new Error(d("TestFlight \u5305\u7F3A\u5C11\u4E3B App \u7684 Manifest.plist"));
return Wl(e,await b0(r,n))},I0=async(e,t,n,r)=>{let o=await S0(n,r),{entries:i}=o,s=Kl(i.map(D=>D.name)),a=i.find(D=>D.name===`${s}Info.plist`);if(!a)throw pe();jh(a);let c=D=>{let k=Bp(
a,D);if(k?.CFBundleIdentifier!==e.bundleId||!e.buildNumber||String(k?.CFBundleVersion)!==e.buildNumber)throw new Error(d("\u76F4\u88C5\u5305\u4E0E\u76EE\u6807\u6784\u5EFA\u4E0D\u5339\u914D"))},
l="metadata"in t?_O(s,i):await VO(s,i,o.read),p=s.slice(8,-5),{metadata:u,metadataBytes:f,sinf:m}=MO(e,t,p);if(!m.size||m.size>Ls)throw pe();let h=i.filter(D=>D.name.startsWith(s)&&
!D.name.endsWith("/")),g=h[h.length-1].limit,y=g>o.tailOffset?o.tail.slice(0,g-o.tailOffset):void 0,w=new Set(h.map(D=>D.name));if(h.some(D=>D.name.endsWith(".sinf")))throw pe();let b=new Set;
for(let D of[...w,...l]){let k=D.split("/");for(let N=2;N<k.length;N++){let z=k.slice(0,N).join("/");if(w.has(z))throw pe();b.add(`${z}/`)}}for(let D of l)if(b.has(`${D}/`))throw pe();
let S=`${p}.ipa`,T=f.size+m.size*l.size+h.reduce((D,k)=>D+k.expanded,0),P=b.size+l.size+h.length+3,I=T0({Version:2,StandardDirectoryPerms:16877,StandardFilePerms:-32348,TotalUncompressedBytes:T,
RecordCount:P}),R=Wh(new Uint8Array),C=Yh(m),F=[mi("META-INF/",R,0),mi("META-INF/com.apple.ZipMetadata.plist",I,Yh(I)),mi(`${S}/`,R,0),mi(`${S}/iTunesMetadata.plist`,f,Yh(f)),mi(`${S}\
/Payload/`,R,0),...[...b].sort().map(D=>mi(`${S}/${D}`,R,0)),...[...l].sort().map(D=>mi(`${S}/${D}`,m,C))],O=h.map(D=>({header:A0(`${S}/${D.name}`,{...D,mode:D.mode||33188}),entry:D})),
M=4+F.reduce((D,{header:k,content:N})=>D+k.length+N.size,0)+O.reduce((D,{header:k,entry:N})=>D+k.length+N.compressed,0);return{wrapper:S,metadata:u,sinf:m,expandedBytes:T,recordCount:P,
sinfCount:l.size,sourceLength:g,sourceTail:y,wireBytes:M+Math.ceil(M/Lc)*4,stream:(D,k)=>UO(D,g,F,O,a,c,k)}},Xh=class{constructor(t,n){this.signal=n;this.iterator=t[Symbol.asyncIterator]()}signal;iterator;chunk;offset=0;ended=!1;position=0;async*read(t){
if(t<0)throw pe();for(;t>0;){if(this.signal?.throwIfAborted(),!this.chunk||this.offset===this.chunk.size){let o=await this.iterator.next();if(o.done)throw this.ended=!0,pe();if(this.
chunk=o.value,this.offset=0,!this.chunk.size)continue}let n=Math.min(t,this.chunk.size-this.offset),r=this.offset===0&&n===this.chunk.size?this.chunk:this.chunk.slice(this.offset,this.
offset+n);this.offset+=n,this.position+=n,t-=n,yield r}}async discard(t){for await(let n of this.read(t));}async take(t){let n=[];for await(let r of this.read(t))n.push(r);return n.
length===1?n[0]:Data.combine(n)}async finish(t){if(await this.discard(t-this.position),this.chunk&&this.chunk.size!==this.offset)throw pe();for(;;){let n=await this.iterator.next();
if(n.done){this.ended=!0;return}if(n.value.size)throw pe()}}async close(){this.ended||await this.iterator.return?.()}}});var D0,Ms,Hp,C0,BO,HO,R0,v0,E0,x0=A(()=>{D0=require("scripting");v();Zh();Ms=()=>new Error(d("\u76F4\u88C5\u5305\u5DF2\u53D8\u66F4\u6216\u4E0D\u652F\u6301\u5B89\u5168\u7684\u5206\u6BB5\u8BFB\u53D6")),
Hp=()=>new Error(d("\u76F4\u88C5\u4E0B\u8F7D\u5DF2\u4E2D\u65AD")),C0=e=>new Error(d("\u4E0B\u8F7D\u9519\u8BEF HTTP {0}",e)),BO=e=>e!==null&&/^"[^"]*"$/.test(e),HO=e=>e===408||e===429||
e>=500&&e<600,R0=async e=>{await e.cancel().catch(()=>{}),e.releaseLock()},v0=(e,t)=>{let n,r=()=>n??=e.cancel().catch(()=>{});return t.addEventListener("abort",r),t.aborted&&r(),async o=>{
t.removeEventListener("abort",r),(!o||n)&&await r(),e.releaseLock()}},E0=(e,t,n)=>{if(!e.startsWith("https://")||!Number.isSafeInteger(t)||t<22)throw Ms();let r,o=async(a,c)=>{n.throwIfAborted();
let l={"Accept-Encoding":"identity",Range:`bytes=${a}-${c}`};return r&&(l["If-Match"]=r),(0,D0.fetch)(e,{signal:n,timeout:90,headers:l})},i=async(a,c,l)=>{let p=a.dataStream.getReader();
try{if(a.status<200||a.status>=300)throw C0(a.status);let u=a.headers.get("content-encoding"),f=a.headers.get("content-length"),m=a.headers.get("etag");if(a.status!==206||u!==null&&
u.toLowerCase()!=="identity"||f!==null&&Number(f)!==l-c+1||a.headers.get("content-range")!==`bytes ${c}-${l}/${t}`||!BO(m)||r!==void 0&&r!==m)throw Ms();return r=m,p}catch(u){throw await R0(
p),u}},s=async(a,c,l)=>{let p=await o(a,c).catch(l);if(p){if(!n.aborted&&!HO(p.status))return i(p,a,c);await R0(p.dataStream.getReader()),n.throwIfAborted(),await l(C0(p.status))}};
return{read:async(a,c)=>{if(!Number.isSafeInteger(a)||!Number.isSafeInteger(c)||a<0||c<=0||c>Kh||a+c>t)throw Ms();let l=a+c-1,p=await i(await o(a,l),a,l),u=v0(p,n),f=!1;try{let m=[],
h=0;for(;;){n.throwIfAborted();let g=await p.read();if(n.throwIfAborted(),g.done)break;let y=g.value;if(!y)throw Hp();if(h+=y.size,h>c)throw Ms();y.size&&m.push(y)}if(h!==c)throw Hp();
return f=!0,m.length===1?m[0]:Data.combine(m)}finally{await u(f)}},async*stream(a,c,l){let p=a-(l?.size??0);if(!Number.isSafeInteger(a)||a<=0||a>t||p<0)throw Ms();let u=0,f=async m=>{
if(n.throwIfAborted(),!c||u===p)throw m;await c(m),n.throwIfAborted()};for(;p;){let m=u,h=await s(u,p-1,f);if(!h)continue;let g=v0(h,n),y=!1,w;try{for(;;){n.throwIfAborted();let b=await h.
read().catch(T=>{w={error:T}});if(n.throwIfAborted(),!b)break;if(b.done){y=u===p;break}let S=b.value;if(!S)throw Hp();if(S.size){if(u+=S.size,u>p)throw Ms();yield S}}}finally{await g(
y)}if(y)break;w?await f(w.error):u===m&&await f(Hp())}n.throwIfAborted(),l?.size&&(yield l)}}}});var zp,Jh=A(()=>{v();ui();zp=(e,t,n)=>{let r=String(e.buildVersion??"").trim(),o=Number(e.fileSize);if(e.softwarePlatform!=="ios"||e.appId!==t||!e.bundleId||!e.displayVersion||!r||
!e.externalVersionId||n&&e.externalVersionId!==n)throw new Error(d("\u76F4\u88C5\u5305\u4E0E\u76EE\u6807\u6784\u5EFA\u4E0D\u5339\u914D"));if(!e.url?.startsWith("https://")||!Number.
isSafeInteger(o)||o<22||o>=4294967295)throw new Error(d("\u76F4\u88C5\u5305\u683C\u5F0F\u65E0\u6548\u6216\u4E0D\u53D7\u652F\u6301"));return{url:e.url,buildNumber:r,totalSize:o,...yp(
e.sinf,e.metadata)}}});var L0={};Ko(L0,{runStreamInstall:()=>WO});var F0,k0,zO,GO,KO,WO,N0=A(()=>{F0=require("scripting");bn();bt();v();Se();qo();ar();Lt();sr();kc();P0();x0();Jh();k0=()=>Object.assign(new Error(
d("\u5B89\u88C5\u7ED3\u679C\u672A\u77E5\uFF0C\u8BF7\u5148\u68C0\u67E5\u4E3B\u5C4F\u5E55\uFF0C\u4E0D\u8981\u91CD\u590D\u63D0\u4EA4\u3002")),{status:"interrupted"}),zO=e=>{let t=e.next();
return t.catch(()=>{}),{async*[Symbol.asyncIterator](){let n=await t;n.done||(yield n.value,yield*e)}}},GO=(e,t)=>new st(e.accountEmail).getDownloadInfo({id:e.id,name:e.name,platform:"\
ios",bundleId:e.bundleId},{id:e.externalVersionId,number:e.buildNumber,version:e.displayVersion,available:!0,size:e.totalSize??0},"default",t),KO=async(e,t)=>{if(ht()?.account!==e.
accountEmail)throw new Error(d("\u8BF7\u5207\u56DE\u539F\u5546\u5E97\u8D26\u53F7\u540E\u91CD\u8BD5\u5B89\u88C5"));let n=await it.getAppInfo({salableAdamId:Number(e.id),externalVersionId:e.
externalVersionId,options:{signal:t}}),r=zp(n,e.id,e.externalVersionId);if(n.bundleId!==e.bundleId||r.buildNumber!==e.buildNumber)throw new Error(d("\u76F4\u88C5\u5305\u4E0E\u76EE\u6807\u6784\u5EFA\u4E0D\u5339\u914D"));
return r},WO=(e,t,n)=>async r=>{let{signal:o,waitForResume:i,isLocallyPaused:s,setExternalPause:a,pauseOnError:c,progress:l,commit:p}=r,{accountEmail:u,bundleId:f,externalVersionId:m,
buildNumber:h,displayVersion:g}=t;if(!u||!f||!m||!h||!g||(t.tf?!Ml(t):t.storePlatform!==_e.IOS))throw new Error(d("\u76F4\u88C5\u4EFB\u52A1\u7F3A\u5C11\u6709\u6548\u7684\u8D26\u53F7\u6216\u6784\u5EFA\u4FE1\u606F"));
let y=await jg(o).catch(I=>{throw o.throwIfAborted(),new Error(dr(I)??d("\u65E0\u6CD5\u8FDE\u63A5\u6D41\u5F0F\u5B89\u88C5\u6240\u9700\u7684\u8BBE\u5907\u670D\u52A1\uFF0C\u8BF7\u91CD\u8BD5\u3002"),
{cause:I})}),w=I=>{Ae(e).down===t&&Dn(e,{installMayHaveCompleted:I||void 0})},b=async()=>{if(!Ae(e).installMayHaveCompleted)return;let I=await hc(o);if(o.throwIfAborted(),!I?.isCurrent()||
I.apps.some(R=>R.bundleId===f&&R.build===h&&R.version===g))throw k0();w(!1)},S=new F0.AbortController,T=()=>S.abort(o.reason);o.addEventListener("abort",T);let P;try{o.throwIfAborted(),
await b();let I=n??await(t.tf?GO(t,o):KO(t,o));"guid"in I&&Jo(I.guid,d("\u8BBE\u5907 GUID \u5DF2\u6539\u53D8\uFF0C\u672A\u521B\u5EFA TestFlight \u4EFB\u52A1")),o.throwIfAborted();let R=E0(
I.url,I.totalSize,S.signal),C=await I0(t,I,I.totalSize,R.read),{wrapper:F,metadata:O,sinf:M,expandedBytes:D,wireBytes:k}=C;P=R.stream(C.sourceLength,async z=>{c(z),await i(S.signal)},
C.sourceTail);let N=await y.run({wrapper:F,metadata:O,sinf:M,expandedBytes:D,wireBytes:k,bundleId:f,buildNumber:h,localizedName:t.name},C.stream(zO(P),S.signal),z=>{z.phase==="syst\
emPause"&&a(z.paused),z.phase==="transfer"&&l({downloaded:z.bytes,total:z.total,percent:z.bytes/z.total}),z.phase==="commit"&&(w(!0),p())},{waitForResume:i,isPaused:s});if(N.kind===
"succeeded")return;if(N.kind==="unknown")throw k0();if((N.kind==="rejected"||N.kind==="cancelled")&&w(!1),N.kind==="cancelled")return"cancelled";throw N.kind==="rejected"?new Error(
d("\u7CFB\u7EDF\u62D2\u7EDD\u5B89\u88C5")):(o.throwIfAborted(),Object.assign(new Error(Q(N.cause,"\u76F4\u88C5\u4E0B\u8F7D\u5DF2\u4E2D\u65AD"),{cause:N.cause}),{status:"interrupted"}))}finally{
o.removeEventListener("abort",T),S.signal.aborted||S.abort(),await P?.return(void 0).catch(()=>{}),await y.close()}}});function Qh(e,t){return[...new Map(e.map(n=>[t(n),n])).values()]}var Et,Br,Gp,pr,M0,Nc,_0,ur,V0,O0,Qt,Kp,$O,qO,jO,ZO,Wp,YO,$p,Ao=A(()=>{bt();QC();cr();om();bo();Re();g0();An();mp();
ro();ui();v();Se();Op();Et=new vc(q.download),Br=new Map,Gp=new Map,pr=e=>e.taskKey??e.appId,M0=new Set(["queued","cancelled","failed","interrupted","paused"]),Nc=e=>e.source==="ta\
sk"&&M0.has(e.status),_0=(e,t,n)=>!e.tf&&e.installMode!=="stream"&&t==="completed"&&n==="failed",ur=e=>{if(Br.has(e))throw new Error(d("\u4E0B\u8F7D\u4EFB\u52A1\u6B63\u5728\u6E05\u7406\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"))},
V0=e=>Eh(e).catch(t=>console.log(d("\u6E05\u7406\u4E0B\u8F7D\u6750\u6599\u5931\u8D25\uFF1A{0}",String(t)))),O0=async(e,t,n,r)=>{try{let o=Promise.resolve().then(async()=>{t.tf||await $l(
t,r??await xh(t)),await V0(t)});if(Gp.set(e,o),await o,Br.has(e))return;Ur("downloadSuccess",d("{0} \u4E0B\u8F7D\u5B8C\u6210 \u2705",n.name.replace("zip","ipa"))),Wn(e,"completed",
void 0,t.tf?t:void 0),t.tf?Vt():fp(),Et.releaseTask(n)}catch(o){if(Br.has(e))return;let i=d("\u7B7E\u540D\u5931\u8D25\uFF1A{0}",Q(o));Ur("downloadFailed",`${i} \u274C`),Wn(e,"faile\
d",i,t.tf?t:void 0)}finally{Gp.delete(e)}};Gi((e,t)=>{Et.updateLimits(t)},"download");Qt=(e,t,n=!0,r)=>{ur(e);let o=Et.findTaskById(e);if(o?.status==="deleted"&&!n)return o;if(o?.status===
"deleted")throw new Error(d("\u4E0B\u8F7D\u4EFB\u52A1\u6B63\u5728\u6E05\u7406\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"));if(o&&Gp.has(e))return o;if(n&&o?.status==="completed"&&_0(t,o.
status,Ae(e).status))return O0(e,t,o),o;if(o)return o.start(n);let i,s=t.installMode==="stream",a=s||t.tf?t:void 0,c=()=>{s||V0(t),qC(e)},l=async(f,m)=>{if(f==="completed"){if(s){jC(
e,t),Et.releaseTask(m),Np();return}if(t.tf&&(Ae(e).status==="deleted"||Ae(e).down!==t)){Et.releaseTask(m);return}await O0(e,t,m,i)}},p=Et.createTask({...t,id:e,name:s?t.name:`${t.name}\
.zip`,...t.tf&&!s?{fileName:Zi(t)}:{}}),u=()=>{p.publishedOutput=!0};return s?p.withExecution(async f=>{let m=r;r=void 0;let{runStreamInstall:h}=await Promise.resolve().then(()=>(N0(),L0));
return h(e,t,m)(f)}):t.tf?p.withOutput(m0(t,u)):p.withPreparation(async()=>{await En(),i=await xh(t)}),p.onNotification(f=>{if(Br.has(e))return;if(f.kind==="progress"){ZC(e,f.value);
return}let{status:m}=f;if(m==="completed")return;if(f.kind==="status"||f.kind==="failed"&&m!=="failed"&&m!=="interrupted"){Wn(e,m,void 0,a);return}let{error:h}=f,g=h&&typeof h=="ob\
ject"&&"message"in h?h.message:h;if(Wn(e,m,String(g||h),a),f.kind==="paused")return;let y=s?Q(h,"\u5B89\u88C5\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"):Q(h,"\u4E0B\u8F7D\u6216\u6388\u6743\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
Ur("downloadFailed",`${y} \u274C`)}).onRemove(c).onFinally(l).start(n)},Kp=(e,t={})=>{let n=Et.findTaskById(e),r=Ae(e);return(n??(r.down?Qt(e,r.down,!1):void 0))?.remove(t)};$O=async(e,t)=>{
let n=e.source==="file"||e.status==="completed"?e.path:void 0,r=n&&FileManager.existsSync(n)?n:t?ot(t):void 0;if(r&&FileManager.existsSync(r)){if(r===n&&e.fileStamp&&Ut(r)!==e.fileStamp)
throw new Error(d("\u6587\u4EF6\u5DF2\u5728\u786E\u8BA4\u671F\u95F4\u6539\u53D8\uFF0C\u672A\u5220\u9664\u66FF\u6362\u540E\u7684\u5B89\u88C5\u5305"));if(t?.tf?await Ji(t,r):e.tf?await gb(
{...e,tfAppId:e.appId},r):!Xi(r)){if(r===n&&e.fileStamp&&Ut(r)!==e.fileStamp)throw new Error(d("\u6587\u4EF6\u5DF2\u5728\u786E\u8BA4\u671F\u95F4\u6539\u53D8\uFF0C\u672A\u5220\u9664\u66FF\u6362\u540E\u7684\u5B89\u88C5\u5305"));
await BC(r===n?e.fileAppKey??e.appKey:e.appKey,r,!0);return}if(e.source==="file")throw new Error(d("\u6587\u4EF6\u5DF2\u6539\u53D8\uFF0C\u672A\u5220\u9664\u66FF\u6362\u540E\u7684\u5B89\u88C5\u5305"))}
let o=t?Ft(t):e.zipPath;e.source==="task"&&o&&FileManager.existsSync(o)&&await FileManager.remove(o)},qO=async e=>{let t=Gp.get(e);await Et.findTaskById(e)?.remove({emitRemove:!1,keepFile:!0}),
await t?.catch(()=>{})},jO=async(e,t,n)=>{if(n?.status==="rejected")throw n.reason;if(t?.installMode!=="stream"){t&&await En();try{await $O(e,t)}finally{t&&await Eh(t)}}},ZO=(e,t)=>{
try{t?.()}finally{e&&Vt()}},Wp=async(e,t)=>{let n=[],r=Qh(e,u=>u.tf&&u.source==="task"?pr(u):`${u.source}_${u.appId}_${u.appKey}`).filter(u=>{if(u.source!=="task")return!0;let m=Ae(
pr(u)).down;if(!u.tf&&!u.installMode&&!m?.installMode)return!0;let h=m&&!!m.tf==!!u.tf&&kt(m)===u.appKey&&m.installMode===u.installMode&&m.externalVersionId===u.externalVersionId&&
gt(m)===gt({...u,id:u.appId})&&(m.accountEmail??"")===(u.accountEmail??"");return h||n.push(d("{0} \u7684\u4E0B\u8F7D\u4EFB\u52A1\u5DF2\u6539\u53D8\uFF0C\u672A\u5220\u9664\u65B0\u4EFB\u52A1",
u.appKey)),!!h}),o=r.filter(u=>u.source==="task"),i=Qh(o,pr).map(pr),s=new Map(i.map(u=>[u,Ae(u).down])),a=[...new Set(r.filter(u=>u.tf&&(u.source!=="task"||s.get(pr(u))?.installMode!==
"stream")).flatMap(u=>[u.appKey,u.fileAppKey??u.appKey]))],c=[...new Set(r.filter(u=>!u.tf&&u.source==="file").map(u=>u.appKey))];for(let u of i)Br.set(u,(Br.get(u)??0)+1);let l=Promise.
allSettled(i.map(qO)),p;try{p=a.length?t?.(a,!0):void 0,i.length&&Oh(i),c.length&&t?.(c);let u=new Map((await l).map((f,m)=>[i[m],f]));for(let f of r){let m=f.source==="task"?pr(f):
void 0;await jO(f,m===void 0?void 0:s.get(m),m===void 0?void 0:u.get(m)).catch(h=>{let g=d("\u5220\u9664 {0} \u5931\u8D25\uFF1A{1}",f.appKey,Q(h));n.push(g),console.log("downloadFa\
iled",g,h)})}}finally{await l;for(let u of i){let f=(Br.get(u)??1)-1;f?Br.set(u,f):Br.delete(u)}ZO(a.length>0,p)}n.length&&Ur("downloadFailed",n.join(`
`))},YO=e=>{let t=Et.findTaskById(e);!t||t.status!=="queued"||(t.status="cancelled",Wn(e,"cancelled"))},$p=(e,t)=>{for(let n of Qh(e.filter(r=>r.source==="task"),pr))if(t==="pause"&&
(n.status==="downloading"?Et.findTaskById(pr(n))?.cancel():n.status==="queued"&&YO(pr(n))),t==="start"){let r=pr(n),o=Ae(r),i=Et.findTaskById(r)?.status,s=i??o.status;if(!o.down||!Nc(
n))continue;(s&&M0.has(s)||_0(o.down,i,o.status))&&Qt(r,o.down)}}});var jp,_s,U0,Oc,qp,Zp,Yp=A(()=>{jp=require("scripting");Re();bn();bt();pn();ks();cr();An();ro();wc();Lt();Ao();ui();Jh();v();_s=Ge((e,{id:t,pending:n})=>{let r=new Map(e);return n?
r.set(t,n):r.delete(t),r},new Map),U0=({id:e,account:t,internalVersion:n,store:{platform:r}})=>_s.useSelector((0,jp.useCallback)(o=>{let i=o.get(e);if(!(!i||t&&i.account!==t||i.request.
store.platform!==r||i.request.internalVersion!==n))return i.request.installMode??"download"},[e,t,n,r])),Oc=e=>e.platform===_e.IOS&&!Device.isiOSAppOnMac,qp=(e,t,n=t.account)=>!e.tf&&
(!n||e.accountEmail===n)&&e.storePlatform===t.store.platform&&(t.internalVersion?e.externalVersionId===t.internalVersion:e.storeRequestedLatest===!0),Zp=async(e,{canStart:t,onBeforeDownload:n}={})=>{
let{id:r,internalVersion:o,store:i,icon:s,installMode:a}=e,c=a==="stream";if(c&&!Oc(i))throw new Error(d("\u76F4\u63A5\u5B89\u88C5\u4EC5\u652F\u6301\u8BBE\u5907\u4E0A\u7684 iOS App"));
ur(r);let l=ht();if(!l)throw new Error(d("\u8BF7\u5148\u767B\u5F55"));if(e.account&&e.account!==l.account)throw new Error(d("Apple \u8D26\u53F7\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u4E0B\u8F7D"));
let p=ze(),u=_s.getState().get(r);if(u){if(u.account!==l.account||u.revision!==p||u.request.store.platform!==i.platform||u.request.internalVersion!==o)throw new Error(d("\u5DF2\u6709\u5176\u4ED6\u8D26\u53F7\u3001\u5E73\u53F0\u6216\
\u7248\u672C\u7684\u8BF7\u6C42\u6B63\u5728\u51C6\u5907\u4E0B\u8F7D"));if(u.request.installMode!==a)throw new Error(d("\u6B64 App \u5DF2\u6709\u4E0B\u8F7D\u6216\u5B89\u88C5\u4EFB\u52A1\uFF0C\u8BF7\u5728\u300C\u4E0B\u8F7D\u300D\u9875\u67E5\u770B"));
return _s.dispatchState({id:r}),u.controller.abort(),!c&&Ae(r).status==="fetching"&&Wn(r,u.originalStatus),!1}let{down:f,status:m}=Ae(r),h=f&&!c&&!f.installMode&&m==="failed"&&FileManager.
existsSync(Ft(f)),g=f&&m!=="completed"&&(c||f.installMode||m!=="failed"||h);if(!(g&&(m==="downloading"||c&&m==="fetching"))&&t?.()===!1)return!1;if(g){if(!qp(f,e,l.account))throw new Error(
d("\u5DF2\u6709\u5176\u4ED6\u8D26\u53F7\u3001\u5E73\u53F0\u6216\u7248\u672C\u7684\u4EFB\u52A1\uFF0C\u8BF7\u5728\u4E0B\u8F7D\u9875\u7EE7\u7EED\u6216\u5220\u9664\u8BE5\u4EFB\u52A1"));
if(f.installMode!==a)throw new Error(d("\u6B64 App \u5DF2\u6709\u4E0B\u8F7D\u6216\u5B89\u88C5\u4EFB\u52A1\uFF0C\u8BF7\u5728\u300C\u4E0B\u8F7D\u300D\u9875\u67E5\u770B"));return c?(m&&
["fetching","downloading","paused","interrupted","failed","cancelled"].includes(m)&&Qt(r,f),!1):(m!=="downloading"&&n?.(),Qt(r,f),!0)}let w=new jp.AbortController,b=()=>{w.signal.throwIfAborted();
let T=Ae(r);if(T.down!==f||T.status!==(c?m:"fetching"))throw new Error(d("\u4E0B\u8F7D\u51C6\u5907\u5DF2\u7ED3\u675F"));if(ze()!==p||ht()?.account!==l.account)throw new Error(d("Ap\
ple \u8D26\u53F7\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u4E0B\u8F7D"));ur(r)};_s.dispatchState({id:r,pending:{controller:w,account:l.account,revision:p,request:e,originalStatus:m===
"deleted"?"pending":m??"pending"}}),c||Wn(r,"fetching");let S;try{n?.();let{appInfo:T}=await li(r,o,{signal:w.signal},i);if(b(),!c&&m==="completed"&&f?.externalVersionId&&qp(f,{...e,
internalVersion:T.externalVersionId},l.account))return Wn(r,"completed"),!1;let P={url:T.url,id:r,name:T.name,totalSize:T.fileSize,folder:q.file.folder,displayVersion:T.displayVersion,
externalVersionId:T.externalVersionId,bundleId:T.bundleId,icon:s??T.icon,accountEmail:l.account,storePlatform:i.platform,storeRequestedLatest:!o||void 0};if(c){let O=zp(T,r,o);return S=
{...P,installMode:a,url:"",buildNumber:O.buildNumber,totalSize:O.totalSize},m==="completed"&&Vt(),Dn(r,{down:S,status:"fetching",errorMessage:void 0,localPath:void 0,localSize:void 0,
installMayHaveCompleted:void 0}),Qt(r,S,!0,O),!0}await En(),b();let I=ot(P);if(FileManager.existsSync(I)&&Xi(I))throw new Error(d("\u5DF2\u6709\u540C\u540D TestFlight IPA\uFF0C\u8BF7\u5148\u79FB\u8D70\u65E7\u6587\u4EF6"));
if(FileManager.existsSync(Ft(P)))throw new Error(d("\u5DF2\u6709\u540C\u540D\u4E34\u65F6 ZIP\uFF0C\u8BF7\u5148\u79FB\u8D70\u65E7\u6587\u4EF6"));let R=lr(P),{sinf:C,metadata:F}=yp(T.
sinf,T.metadata);if(!R)throw new Error(d("\u5546\u5E97\u4E0B\u8F7D\u54CD\u5E94\u7F3A\u5C11\u6709\u6548\u6388\u6743\u6750\u6599"));return await Kn.put(R,{sinf:C.toBase64String(),metadata:F,
dpInfo:null}),b(),m==="completed"&&Vt(),Dn(r,{down:P,errorMessage:void 0}),Qt(r,P),!0}catch(T){if(w.signal.aborted)return!1;let P=Ae(r),I=T instanceof Error?T:new Error(String(T));
if(P.status==="fetching"&&(!c||S&&P.down===S))Wn(r,I.status??"failed",I.message);else if(!c)return!1;throw T}finally{_s.getState().get(r)?.controller===w&&_s.dispatchState({id:r})}}});var Xp,Jp,To,$n,Hr=A(()=>{pn();Ac();Xp=Ge((e,t)=>t,lh()),Jp=ch,To=()=>{let e=lh();if(Xp.getState().accounts.length===0!=(e.accounts.length===0)){withAnimation(()=>{Xp.dispatchState(
e)});return}Xp.dispatchState(e)},$n=()=>{let[e]=Xp();return{get authState(){return e.authState},get accounts(){return e.accounts},login:async(i,s,a)=>{await dh({appleId:i,password:s,
code:a}),To()},deselectAccount:()=>{up(null),To()},switchAuthSession:async i=>{up(i),To()},deleteAccount:async i=>{try{await ph(i)}finally{To()}}}}});var Qp,B0,Io,Mc=A(()=>{Qp=require("scripting");Re();sr();B0=()=>q.install.method==="loopback"&&q.streamInstall&&yc(),Io=(e=!0)=>{let[t,n]=(0,Qp.useState)(()=>e&&B0());return(0,Qp.useEffect)(
()=>{if(!e)return;let r=t,o=()=>{let a=B0();r!==a&&(r=a,n(a))},i=Gi(a=>{(a==="install"||a==="streamInstall")&&o()}),s=qg(o);return o(),()=>{i(),s()}},[e]),e&&t}});var _c,ey=A(()=>{_c={run:(e,t)=>{}}});var H0,Ze,eu,z0,G0,Po,K0,gi,hi=A(()=>{H0=require("scripting");Lt();Ze={Search:0,Download:1,Settings:2,Purchased:3,TestFlight:4},eu=null,z0=()=>ht()?Ze.Download:Ze.Settings,G0=(e=z0())=>{
let t=(0,H0.useObservable)(e);return eu=t,t},Po=()=>eu?.value??z0(),K0=e=>{let t=eu;return t?.subscribe(e),()=>t?.unsubscribe(e)},gi=e=>{withAnimation(()=>eu?.setValue(e))}});var XO,JO,Vc,en,Co=A(()=>{Re();pn();sr();XO=600,JO=(e,t)=>t,Vc=Ge(JO,void 0),en=()=>q.install.method!=="loopback"||zg()?!0:(Vc.dispatchState(XO),!1)});var W0,yi,Uc=A(()=>{W0=require("scripting");Yp();ey();bo();Hr();hi();v();Se();Co();yi=()=>({startAppDownload:(0,W0.useCallback)(async(t,n)=>{if(!Jp().isLoggedIn){_c.run("error",d("\
\u8BF7\u5148\u767B\u5F55")),setTimeout(()=>gi(Ze.Settings),1e3),n?.onError?.(new Error(d("\u672A\u767B\u5F55")));return}try{await Zp(t,{canStart:en,onBeforeDownload:n?.onBeforeDownload})&&
n?.onSuccess?.()}catch(r){let o=r instanceof Error?r:new Error(String(r));n?.onError&&n.onError(o);let i=Q(o,"\u4E0B\u8F7D\u6216\u6388\u6743\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");n?.
onError||_c.run("error",i),Ur("downloadFailed",i)}},[])})});function Z0({children:e}){let t=typeof UIGlass>"u"?void 0:UIGlass.regular().tint("systemBlue").interactive(!1);return createElement(Z.ZStack,{frame:X0},createElement(Z.Circle,{fill:t?
"clear":"systemBlue",frame:eM,clipShape:"circle",glassEffect:t?{glass:t,shape:"circle"}:void 0,allowsHitTesting:!1,accessibilityHidden:!0}),e)}function ry({id:e,name:t,store:n,startVersionId:r,
onClose:o,callback:i,onRequestVersion:s}){let{isLoggedIn:a,account:c}=$n().authState,{platform:l,country:p}=n,u=Z.Navigation.useDismiss(),[f,m]=(0,Z.useState)(!0),[h,g]=(0,Z.useState)(
null),[y,w]=(0,Z.useState)(null),[b,S]=(0,Z.useState)(""),T=(0,Z.useObservable)(""),P=(0,Z.useObservable)([]),I=(0,Z.useRef)(null),R=(0,Z.useRef)(null),C=(0,Z.useRef)(null),{startAppDownload:F}=yi(),
O=Io(a&&Oc(n)),M=x=>{o?.(),i?.(e,[x.externalVersionId,x.bundleVersion])},D=(x,V)=>{if(V==="stream"&&!O)return;let B={id:e,name:t,store:n,internalVersion:x.externalVersionId,installMode:V};
if(s){s(B),u();return}M(x),o||u(),F(B)},k=(0,Z.useCallback)(()=>{R.current!==null&&(clearTimeout(R.current),R.current=null)},[]),N=(0,Z.useCallback)(x=>{let V=ny(x);S(V);let B=I.current;
if(!B)return;k();let ee=V?B.filter(ie=>ie.externalVersionId.includes(V)||ny(ie.bundleVersion).includes(V)):B;P.setValue(ee),w(B.length?ee.length?null:d("\u6CA1\u6709\u5339\u914D\u7684\u7248\u672C"):
d("\u6682\u65E0\u5386\u53F2\u7248\u672C\u8BB0\u5F55"))},[k,P]),z=(0,Z.useCallback)(async()=>{if(C.current||R.current!==null)return;let x={};C.current=x,I.current=null,m(!0),g(null),
w(null),P.setValue([]);try{if(!a&&l===_e.TV)throw new Error(d("tvOS \u5386\u53F2\u7248\u672C\u9700\u8981\u5148\u767B\u5F55"));let V=a?await oh(e,{platform:l,country:p},r):await ih(
e);if(C.current!==x)return;let B=QO(V);I.current=B;let ee=ie=>{let j=ie===B.length,H=ie<9?ie+1:B.length;R.current=j?null:setTimeout(()=>ee(H),100),withAnimation(()=>P.setValue(j?B:
B.slice(0,ie)))};ny(T.value)||!B.length?N(T.value):ee(1)}catch(V){if(C.current!==x)return;g(Q(V,"\u65E0\u6CD5\u52A0\u8F7D\u7248\u672C\uFF0C\u8BF7\u91CD\u8BD5"))}finally{C.current===
x&&(C.current=null,m(!1))}},[e,a,c,l,p,r,P,T,N]);return(0,Z.useEffect)(()=>(T.subscribe(N),z(),()=>{T.unsubscribe(N),C.current=null,I.current=null,k()}),[z,k,T,N]),createElement(Z.VStack,
{spacing:0},createElement(Z.HStack,{spacing:12,padding:{horizontal:tu,top:16,bottom:12}},createElement(Z.Text,{font:"title2",lineLimit:1,frame:ty},t),createElement(Z.HStack,{spacing:6,
layoutPriority:1,frame:{minWidth:100,idealWidth:140,maxWidth:160},padding:{horizontal:10},background:{style:"tertiarySystemFill",shape:"capsule"}},createElement(Z.Image,{systemName:"\
magnifyingglass",font:"subheadline",foregroundStyle:"secondaryLabel",accessibilityHidden:!0}),createElement(Z.TextField,{title:d("\u641C\u7D22\u7248\u672C"),value:T,font:"subheadli\
ne",textFieldStyle:"plain",textInputAutocapitalization:"never",autocorrectionDisabled:!0,frame:{minHeight:44}}))),createElement(Z.HStack,{spacing:q0,padding:{horizontal:tu,vertical:4}},
createElement(Z.Text,{font:"subheadline",foregroundStyle:"secondaryLabel",frame:ty},d("\u7248\u672C ID")),createElement(Z.Text,{font:"subheadline",foregroundStyle:"secondaryLabel",
frame:$0},d("\u7248\u672C\u53F7")),createElement(Z0,null,createElement(Z.Button,{action:z,accessibilityLabel:d("\u5237\u65B0\u7248\u672C\u5217\u8868"),buttonStyle:"plain",disabled:f},
Y0("arrow.clockwise",f)))),createElement(Z.ScrollView,{key:`history:${b}`,scrollDismissesKeyboard:"immediately",scrollBounceBehavior:"always",frame:{maxHeight:"infinity"}},createElement(
Z.LazyVStack,{spacing:j0,padding:{horizontal:tu,top:12,bottom:tu}},createElement(Z.ForEach,{data:P,builder:x=>createElement(Z.VStack,{key:x.id,spacing:j0,shadow:Ll.shadow},createElement(
Z.HStack,{spacing:q0},createElement(Z.Button,{buttonStyle:"plain",action:()=>M(x)},createElement(Z.Text,{frame:{...ty,minHeight:44},contentShape:"rect"},x.externalVersionId)),createElement(
Z.Button,{buttonStyle:"plain",action:()=>M(x)},createElement(Z.Text,{frame:{...$0,minHeight:44},contentShape:"rect"},x.bundleVersion)),createElement(Z0,null,createElement(Z.Menu,{accessibilityLabel:d(
"\u4E0B\u8F7D\u64CD\u4F5C {0}",x.bundleVersion),menuIndicator:"hidden",buttonStyle:"plain",label:Y0("arrowshape.down")},createElement(Z.Button,{title:d("\u4E0B\u8F7D IPA"),systemImage:"\
arrow.down",action:()=>D(x)}),createElement(Z.Button,{title:d("\u5B89\u88C5"),systemImage:"iphone",disabled:!O,action:()=>D(x,"stream")})))),createElement(Z.Divider,null))}),f?createElement(
Z.ProgressView,{progressViewStyle:"circular",padding:!0}):null,h?createElement(Z.HStack,{spacing:8,padding:!0},createElement(Z.Image,{systemName:"xmark.circle",imageScale:"large",foregroundStyle:"\
systemRed",accessibilityHidden:!0}),createElement(Z.Text,{foregroundStyle:"secondaryLabel"},h)):null,y?createElement(Z.Text,{foregroundStyle:"secondaryLabel",padding:!0},y):null)))}
var Z,QO,ty,$0,tu,q0,j0,X0,eM,ny,Y0,nu,ru=A(()=>{Z=require("scripting");Nl();bn();xs();Yp();Hr();Mc();Uc();v();Se();QO=e=>{let t=new Map;for(let[n,r]of e){let o=`${n}-${r}`;t.has(o)||
t.set(o,{id:o,externalVersionId:n,bundleVersion:r})}return[...t.values()]},ty={maxWidth:"infinity",alignment:"leading"},$0={maxWidth:"infinity",alignment:"center"},tu=20,q0=12,j0=16,
X0={width:44,height:44},eM={width:36,height:36},ny=e=>e.normalize("NFKC").trim().toLowerCase();Y0=(e,t)=>createElement(Z.Image,{systemName:e,font:16,fontWeight:"semibold",foregroundStyle:"\
white",frame:X0,contentShape:"rect",contentTransition:t===void 0?void 0:"symbolEffect",symbolEffect:t===void 0?void 0:{effect:"bounce",value:t}});nu=e=>createElement(Z.VStack,{spacing:0,
presentationDetents:[700],presentationDragIndicator:"visible",presentationContentInteraction:"scrolls"},createElement(ry,{...e}))});var J0={};Ko(J0,{IntentAppVersionList:()=>tM});var Bc,tM,Q0=A(()=>{Bc=require("scripting");ru();Xt();bn();v();tM=()=>{let e=String(Bc.Intent.urlsParameter?.[0]);if(!e.match(/https:\/\/apps\.apple\.com\/[a-zA-Z]{2,3}\/app\//))
return createElement(Ie,{foregroundStyle:"systemRed"},d("\u7F51\u5740\u65E0\u6548"));let t=decodeURIComponent(e).split("/")[3].toUpperCase(),n={platform:_e.IOS,country:t},[r,o]=decodeURIComponent(
e).replace("id","").split("?")[0].split("/").slice(-2),i=s=>{let a=Bc.Script.createRunSingleURLScheme(Bc.Script.name,{urls:JSON.stringify(s)});Safari.openURL(a)};return createElement(
ry,{id:o,name:r,store:n,callback:(s,[a])=>i({id:o,name:r,internalVersion:a,store:n}),onRequestVersion:i})}});var eR=A(()=>{Promise.try??=function(e){try{return Promise.resolve(e())}catch(t){return Promise.reject(t)}};Promise.withResolvers??=function(){let e,t;return{promise:new Promise((r,o)=>{
e=r,t=o}),resolve:e,reject:t}}});var tR=A(()=>{eR()});var oy,nR=A(()=>{hi();cr();oy=Po();oy===Ze.Download&&VC()});var ou,rR,nM,oR,iR=A(()=>{Re();Rp();ou=require("scripting");bo();Se();rR=!1,nM=e=>`${e}`.includes("already")||`${e}`.includes("in use"),oR=()=>{if(rR)return;let e=new wo,t=ou.Path.
join(FileManager.documentsDirectory,q.file.folder),n=new HttpServer;n.listenAddressIPv4=q.server.host,n.registerFilesFromDirectory("/:file",t);let r=n.start({port:q.server.port,forceIPv4:!0});
if(r){if(nM(r))return;console.warn("IPA-Tool HTTP server could not start",r),Ur("serverNotification",Q(r,"\u672C\u5730\u6587\u4EF6\u670D\u52A1\u65E0\u6CD5\u542F\u52A8\uFF0C\u8BF7\u91CD\u8BD5"));
return}rR=!0,ou.AppEvents.scenePhase.addListener(o=>{e.setActive(o==="background")})}});var sR=A(()=>{iR()});function Bt(){return createElement(cR.Rectangle,{fill:iu,ignoresSafeArea:!0,allowsHitTesting:!1})}var cR,aR,iu,zr=A(()=>{cR=require("scripting"),aR=e=>({colors:e,startPoint:"topLea\
ding",endPoint:"bottomTrailing"}),iu={light:aR(["#F2F5F6","#DFE6ED","#C7D0DB"]),dark:aR(["#34414C","#222B36","#111821"])}});var iy,lR=A(()=>{Ao();iy=e=>{let t=e;return{startDownload:(n,r=!0)=>Qt(t,n,r),removeTask:()=>Kp(t)}}});var fr,sy,rM,oM,iM,dR,pR=A(()=>{fr=require("scripting");Xt();v();sy=22,rM={width:52,height:52},oM=UIGlass.clear().interactive(!0),iM={type:"rect",cornerRadius:sy,style:"continuous"},
dR=({type:e,message:t,showLoadingMessage:n=!1})=>{let r=e!=="loading"||n,o=n?rM:void 0;return createElement(fr.VStack,{spacing:8,padding:16,frame:r?{minWidth:200}:void 0,alignment:"\
center",glassEffect:{glass:oM,shape:iM},overlay:createElement(fr.RoundedRectangle,{padding:-.5,cornerRadius:sy,stroke:{shapeStyle:{light:"rgba(255,255,255,0.54)",dark:"rgba(255,255\
,255,0.26)"},strokeStyle:{lineWidth:.5}}}),shadow:{color:"rgba(0,0,0,0.18)",radius:18,y:8},clipShape:{type:"rect",cornerRadius:sy,style:"continuous"}},e==="loading"&&createElement(
fr.ProgressView,{progressViewStyle:"circular",controlSize:"large",frame:o,accessibilityLabel:t||d("\u6B63\u5728\u52A0\u8F7D"),accessibilityHidden:n&&!!t}),e==="success"&&createElement(
fr.Image,{systemName:"checkmark.circle.fill",font:48,frame:o,foregroundStyle:"systemGreen"}),e==="error"&&createElement(fr.Image,{systemName:"xmark.circle.fill",font:48,frame:o,foregroundStyle:"\
systemRed"}),e==="info"&&createElement(fr.Image,{systemName:"info.circle.fill",font:48,frame:o,foregroundStyle:"systemBlue"}),r&&createElement(Ie,{font:"body",foregroundStyle:"labe\
l",multilineTextAlignment:"center"},t))}});var Vs,wi,ay=A(()=>{Vs=require("scripting");pR();wi=({showLoadingMessage:e=!1}={})=>{let[t,n]=(0,Vs.useState)({type:"loading",message:"",show:!1}),r=(0,Vs.useCallback)((i,s)=>{n({type:i,
message:s,show:!0})},[]);return{toastConfig:(0,Vs.useMemo)(()=>({duration:t.type==="loading"?60:.7,position:"center",backgroundColor:"clear",cornerRadius:16,shadowRadius:8,isPresented:t.
show,onChanged:i=>{n(s=>({...s,show:i}))},content:createElement(dR,{...t,showLoadingMessage:e})}),[t,e]),showToast:r}}});var cy,uR=A(()=>{cy=require("scripting")});var Si=A(()=>{Hr();lR();bt();Uc();ay();uR()});var sM,bi,su=A(()=>{pn();sM={},bi=Ge((e,t)=>{let[n,r,o]=t,[i,s]=o,a=s==="????"?i:s;return a==="\u6682\u65E0\u5386\u53F2\u7248\u672C\u8BB0\u5F55"?e:{...e,[n]:{...e[n],[r]:{bestChoice:a,
internalVersion:i,displayVersion:s}}}},sM,{autoReset:!1})});var Gr,au,aM,cM,fR,lM,cu,ly=A(()=>{Gr=require("scripting"),au=5,aM=e=>{if(typeof e=="number")return e;switch(e){case"small":return 14;case"medium":return 17;case"large":return 28;default:
return 24}},cM=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),fR=({systemName:e,size:t,color:n,direction:r,spacing:o})=>createElement(r==="x"?Gr.HStack:Gr.VStack,{spacing:o},Array.from({length:au},
(s,a)=>createElement(Gr.Image,{key:a,systemName:e,fontWeight:"ultraLight",foregroundStyle:n,font:t,frame:{width:t,height:t}}))),lM=({score:e=0,size:t="medium",color:n="#FFD700",direction:r="\
x",spacing:o=5})=>{let i=aM(t),s=i*au+o*(au-1),a=s*cM(e/au),c=r==="x"?{width:s,height:i}:{width:i,height:s},l=r==="x"?{width:a,height:i,alignment:"leading"}:{width:i,height:a,alignment:"\
top"};return createElement(Gr.ZStack,{alignment:r==="x"?"leading":"top",frame:c},fR({systemName:"star",size:i,color:n,direction:r,spacing:o}),createElement(Gr.ZStack,{frame:l,clipped:!0,
alignment:r==="x"?"leading":"top"},fR({systemName:"star.fill",size:i,color:n,direction:r,spacing:o})))},cu=lM});function dM({text:e,accessibilityLabel:t,size:n}){let r=n==="large",o=r?26:22;return createElement(Us.ZStack,{frame:{width:r?36:28,height:o},offset:{x:3,y:2},allowsHitTesting:!1,accessibilityElement:"\
ignore",accessibilityLabel:t},createElement(Us.RoundedRectangle,{cornerRadius:o/2,fill:"ultraThinMaterial",glassEffect:{glass:UIGlass.regular(),shape:"capsule"}}),createElement(Us.Text,
{font:r?14:12,fontWeight:"black",italic:!0,kerning:-.8,foregroundStyle:{light:"#0055CC",dark:"#66B2FF"},fixedSize:!0,offset:{x:-.5,y:0}},e))}var Us,Bs,lu=A(()=>{Us=require("scripting");
v();Bs=e=>{let t=e==="mac";return{alignment:"bottomTrailing",content:createElement(dM,{text:t?d("Mac"):d("TF"),accessibilityLabel:t?d("Mac \u5E94\u7528"):d("TestFlight \u5B89\u88C5\u5305"),
size:t?"large":"regular"})}}});function du({children:e,transition:t}){return createElement(mR.ZStack,{clockHandRotationEffect:1,transition:t},e)}var mR,dy=A(()=>{mR=require("scripting")});function py({id:e,status:t,transition:n}){let r=Ip(e,t==="paused"||t==="systemPaused"?void 0:t);return createElement(pu.Gauge,{transition:n,tint:"systemBlue",scaleEffect:.41,label:createElement(
pu.EmptyView,null),gaugeStyle:"accessoryCircularCapacity",value:r?.percent??0})}var pu,gR=A(()=>{pu=require("scripting");bt()});var tn,uy,pM,uu,fy=A(()=>{tn=require("scripting");dy();Si();gR();v();uy={frame:{width:15,height:15},padding:{trailing:10,leading:0,vertical:0}},pM=({id:e,account:t,preparing:n,idleLabel:r})=>{
let o=Le.useSelector(g=>g?.[e]),s=t===void 0||o?.down?.accountEmail?.trim().toLowerCase()===t.trim().toLowerCase()?o?.status??"pending":"pending",[a,c]=(0,tn.useState)(s);(0,tn.useEffect)(
()=>{withAnimation(Animation.smooth({duration:.2}),()=>c(s))},[s]);let l=Transition.opacity(),p=n||s==="fetching"||s==="installing"||a==="fetching"||a==="installing",u=a==="queued",
f=a==="cancelled"||a==="paused",m=a==="downloading"||a==="systemPaused"||f,h=m?.6:1.3;return r&&!p&&!u&&!m?createElement(tn.Text,{font:"subheadline",fontWeight:"semibold",foregroundStyle:"\
systemBlue",lineLimit:1},r):createElement(tn.ZStack,{...uy},!p&&m&&createElement(py,{scaleEffect:1.1,id:e,status:a,contentTransition:"symbolEffectAppear",transition:l}),p&&createElement(
du,{transition:l},createElement(tn.Gauge,{tint:"systemBlue",scaleEffect:.41,label:createElement(tn.EmptyView,null),gaugeStyle:"accessoryCircularCapacity",value:.75})),!p&&createElement(
tn.Image,{systemName:u?"clock.fill":m?f?"play.fill":"pause.fill":"icloud.and.arrow.down",scaleEffect:h,tint:u?"systemOrange":"systemBlue",accessibilityLabel:u?d("\u6392\u961F\u4E2D"):
void 0,transition:l,contentTransition:"symbolEffect",symbolEffect:{effect:"bounce",value:a}}))},uu=pM});var fu,Kr,Hs,zs=A(()=>{fu=require("scripting"),Kr={title:"",glassEffect:!0},Hs=({systemName:e,tint:t,accessibilityLabel:n,action:r})=>createElement(fu.Button,{buttonStyle:"glassPro\
minent",buttonBorderShape:"circle",controlSize:"large",tint:t,accessibilityLabel:n,action:r},createElement(fu.Image,{systemName:e,font:17,foregroundStyle:"white",frame:{width:20,height:20}}))});var yR,hR,Gs,mu=A(()=>{yR=require("scripting");v();zs();hR="arrow.down.document",Gs=(e,t="stack")=>{let n=d("\u4E0B\u8F7D IPA");return t==="list"?createElement(yR.Button,{...Kr,systemImage:hR,
imageScale:"medium",tint:"systemBlue",accessibilityLabel:n,action:e}):Hs({systemName:hR,tint:"systemBlue",accessibilityLabel:n,action:e})}});function uM({request:e,directInstall:t,startDownload:n,canCancel:r,pauseLabel:o,busy:i,disabledLabel:s}){let a=U0(e),c=a?a==="stream":t,l=i||s!==void 0;return createElement(wR.Button,
{action:c?async()=>{if(!l){HapticFeedback.mediumImpact();try{await Zp({...e,installMode:"stream"},{canStart:en})}catch(u){await We({title:d("\u65E0\u6CD5\u51C6\u5907\u5B89\u88C5"),
message:Q(u,"\u5B89\u88C5\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5")})}}}:n,buttonStyle:"borderless",disabled:l,accessibilityLabel:s??o??(a||r?d("\u53D6\u6D88"):c?d("\u76F4\u63A5\u5B89\u88C5"):
d("\u4E0B\u8F7D IPA"))},createElement(uu,{id:e.id,account:e.account,preparing:!!a}))}var wR,gu,my=A(()=>{wR=require("scripting");bt();Mc();Uc();v();Se();fy();Yp();mu();Co();gu=(e,t,n)=>{
let{startAppDownload:r}=yi(),o=Le.useSelector(g=>e?g[e.id]:void 0),i=n!==void 0,s=Io(!!e&&Oc(e.store)),a=o&&o.status!=="completed"&&o.status!=="deleted"&&(o.down||o.status==="fetch\
ing"),c=a?o.down?.installMode==="stream":s,l=c&&o?.status==="fetching",p=!!(e&&o?.down&&qp(o.down,e)),u=l&&p,f=!c||!p?void 0:o?.status==="systemPaused"?d("\u8BF7\u5728\u4E3B\u5C4F\u5E55\u7EE7\u7EED"):
o?.status==="paused"?d("\u7EE7\u7EED"):void 0,m=p&&o?.status==="systemPaused",h=()=>{if(!(!e||i))return HapticFeedback.mediumImpact(),r(e)};return{button:e&&createElement(uM,{request:e,
directInstall:c,startDownload:h,canCancel:u,pauseLabel:f,disabledLabel:n,busy:c&&(m||l&&!u||o?.status==="queued"||o?.status==="installing")}),downloadAction:!i&&!a&&s?Gs(h,t):void 0}}});function qs({colors:e,showsOutline:t=!0}){let n=Hc(e);return n?createElement(vo.ZStack,{allowsHitTesting:!1,frame:{maxWidth:"infinity",maxHeight:"infinity"}},createElement(vo.Rectangle,
{fill:hM(n),frame:{maxWidth:"infinity",maxHeight:"infinity"},clipShape:gM}),t&&createElement(vo.RoundedRectangle,{cornerRadius:20,fill:"clear",frame:{maxWidth:"infinity",maxHeight:"\
infinity"},stroke:{shapeStyle:{light:"rgba(0,0,0,0.16)",dark:"rgba(255,255,255,0.42)"},strokeStyle:{lineWidth:.35}}})):null}var vo,Ro,yu,AR,Ws,gy,TR,Ks,IR,fM,PR,CR,mM,hu,RR,vR,SR,$s,
gM,DR,Hc,ER,xR,bR,hM,mr=A(()=>{vo=require("scripting"),Ro=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),yu=e=>.299*e.red+.587*e.green+.114*e.blue,AR=e=>{let t=e.color,n=yu(t);return t.alpha>
.5&&n>.1&&n<.97},Ws=(e,t,n)=>{let r=Math.max(e,t,n),o=Math.min(e,t,n),i=(r+o)/2;if(r===o)return{hue:0,saturation:0,lightness:i};let s=r-o,a=i>.5?s/(2-r-o):s/(r+o),c=0;switch(r){case e:
c=(t-n)/s+(t<n?6:0);break;case t:c=(n-e)/s+2;break;default:c=(e-t)/s+4;break}return{hue:c/6,saturation:a,lightness:i}},gy=(e,t,n)=>{let r=n;return r<0&&(r+=1),r>1&&(r-=1),r<1/6?e+(t-
e)*6*r:r<1/2?t:r<2/3?e+(t-e)*(2/3-r)*6:e},TR=(e,t,n)=>{if(t===0)return{red:n,green:n,blue:n};let r=n<.5?n*(1+t):n+t-n*t,o=2*n-r;return{red:gy(o,r,e+1/3),green:gy(o,r,e),blue:gy(o,r,
e-1/3)}},Ks=(e,t,n,r)=>`rgba(${Math.round(e*255)},${Math.round(t*255)},${Math.round(n*255)},${r})`,IR=(e,t=1)=>Ks(e.red,e.green,e.blue,t),fM=e=>{let t=Ws(e.red,e.green,e.blue),n=yu(
e),r=n<.1||t.lightness<.08,o=n>.92||t.lightness>.88&&t.saturation<.18;return e.alpha>.5&&!r&&!o},PR=e=>(Array.isArray(e)?e:e?[e]:[]).filter(fM),CR=(e,t)=>e.hue>=.1&&e.hue<=.18&&e.lightness>
.68&&e.saturation>.34&&t>.72,mM=e=>{let t=Ws(e.red,e.green,e.blue),n=yu(e),r=t.lightness>.78||n>.82,o=t.lightness>.86&&t.saturation<.22;return!r&&!o&&!CR(t,n)},hu=(e,t)=>{let n=PR(
e);return t==="dark"?n[0]??null:n.find(mM)??n[0]??null},RR=e=>hu(e,"light"),vR=e=>hu(e,"dark"),SR=(e,t,n)=>{let r=Ws(e.red,e.green,e.blue),i=r.saturation<.12?r.saturation:t==="ligh\
t"?Ro(r.saturation*1.08,.36,.82):Ro(r.saturation*1.04,.32,.86),s=t==="light"?Ro(r.lightness,.32,CR(r,yu(e))?.52:.58):Ro(r.lightness,.5,.76),a=TR(r.hue,i,s);return Ks(a.red,a.green,
a.blue,n)},$s=(e,t=1,n)=>{let r=hu(e,"light"),o=hu(e,"dark"),i=n??"systemBlue";return{light:r?SR(r,"light",t):i,dark:o?SR(o,"dark",t):i}},gM={type:"rect",cornerRadius:20},DR=e=>e>=
.68&&e<=.86,Hc=e=>{let t=PR(e);return t.find(n=>Ws(n.red,n.green,n.blue).saturation>.16)??t[0]??null},ER=e=>{let t=Ws(e.red,e.green,e.blue),r=DR(t.hue)?Ro(t.saturation*.9,.26,.58):
Ro(t.saturation*.82,.24,.54),o=t.lightness>.56?Ro(t.lightness-.06,.42,.66):Ro(t.lightness+.16,.42,.66);return TR(t.hue,r,o)},xR=e=>{let t=ER(e);return Ks(t.red,t.green,t.blue,.12)},
bR=(e,t)=>{let n=ER(e),r=Ws(e.red,e.green,e.blue),o=DR(r.hue),i=t==="light"?o?.34:.3:o?.3:.26,s=t==="light"?o?.16:.13:o?.13:.105;return(0,vo.gradient)("linear",{stops:[{color:Ks(n.
red,n.green,n.blue,i),location:0},{color:Ks(n.red,n.green,n.blue,s),location:.48},{color:Ks(n.red,n.green,n.blue,0),location:1}],startPoint:"topLeading",endPoint:"bottomTrailing"})},
hM=e=>({light:bR(e,"light"),dark:bR(e,"dark")})});var js,Ai,hy,yy,yM,wM,SM,bM,AM,TM,wy,IM,PM,CM,wu,kR,Zs,Ti=A(()=>{js=require("scripting");Uh();mr();so();Ai={image:null,dominantColors:[]},hy=new Map,yy=()=>new Promise(e=>setTimeout(
e,0)),yM=e=>{if(!e||typeof e!="object")return!1;let{red:t,green:n,blue:r,alpha:o,hex:i}=e;return typeof i=="string"&&[t,n,r,o].every(s=>typeof s=="number"&&s>=0&&s<=1)},wM=e=>{if(!e)
return null;try{let t=JSON.parse(e);return Array.isArray(t)&&t.every(yM)?t:null}catch{return null}},SM=e=>{try{let t=e.dominantColors(8).filter(AR).map(n=>n.color);return t.length?
t:Ai.dominantColors}catch{return Ai.dominantColors}},bM=async e=>{let t=await n0(e);if(!t?.image)return null;let n=UIImage.fromData(t.image);return n?{image:n,palette:t.dominant_color}:
null},AM=async(e,t,n)=>{let r=Bn("icons"),o=await bM(e).catch(()=>null),i=o?.image??await UIImage.fromURL(e);if(!i)return;t(i),await yy();let s=wM(o?.palette??null);if(s){n(s.length?
s:Ai.dominantColors);return}let a=SM(i);return n(a),await yy(),r.write(()=>{if(o)return o0(e,a);let c=i.toPNGData();if(c)return r0({iconUrl:e,image:c,dominantColors:a})})},TM=e=>{let t=hy.
get(e);if(t)return t;let n=Promise.withResolvers(),r=Promise.withResolvers(),o=!1,i={image:n.promise,readColors:()=>o?yy().then(()=>r.promise):r.promise};return hy.set(e,i),AM(e,n.
resolve,s=>{o=s.length>0,r.resolve(s)}).catch(()=>{}).finally(()=>{n.resolve(null),r.resolve(Ai.dominantColors),hy.delete(e)}),i},wy=(e,t,n)=>{let r=(0,js.useObservable)({url:n,value:t}),
o=r.value;return(0,js.useEffect)(()=>{if(!n)return;let i=!0;return e(TM(n)).then(s=>{if(!i)return;let a=r.value;Object.is(a.url===n?a.value:t,s)||r.setValue({url:n,value:s})}),()=>{
i=!1}},[n,e,t]),o.url===n?o.value:t},IM=async e=>{let[t,n]=await Promise.all([e.image,e.readColors()]);return t?{image:t,dominantColors:n}:Ai},PM=e=>e.image,CM=e=>e.readColors(),wu=
e=>{let t=wy(IM,Ai,e);return(0,js.useMemo)(()=>({...t,background:t.dominantColors.length?createElement(qs,{colors:t.dominantColors}):void 0}),[t])},kR=e=>wy(PM,null,e),Zs=e=>wy(CM,
Ai.dominantColors,e)});function Ii({iconUrl:e,localImage:t,size:n,cornerRadius:r,overlay:o}){let i=kR(t?void 0:e);return createElement(FR.Image,{image:t??i??vM(),resizable:!0,frame:{width:n,height:n},clipShape:{
type:"rect",cornerRadius:r,style:"continuous"},overlay:o,accessibilityHidden:!o})}var FR,RM,vM,Su=A(()=>{FR=require("scripting");Ti();vM=()=>RM??={light:UIImage.fromBase64String("i\
VBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP49OX7fwAJlgPdyoYMHAAAAABJRU5ErkJggg=="),dark:UIImage.fromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUl\
EQVR4nGNQU9P6DwACYgF2CMWxfAAAAABJRU5ErkJggg==")}});function zc({iconUrl:e}){let t=Zs(e);return t.length?createElement(qs,{colors:t}):null}var Sy=A(()=>{Ti();mr()});function gr({children:e,foregroundStyle:t}){return createElement(LR.Text,{...Do,foregroundStyle:t??"secondaryLabel",padding:{horizontal:8,vertical:4},glassEffect:{glass:UIGlass.clear(),
shape:"buttonBorder"},truncationMode:"tail",lineLimit:1},e)}var LR,Do,bu,by=A(()=>{LR=require("scripting"),Do={font:"footnote",fontWeight:"regular"},bu={font:"body",fontWeight:"sem\
ibold"}});var DM,Gc,Ay=A(()=>{DM=[{location:0,alpha:0},{location:.29,alpha:.24},{location:.45,alpha:.63},{location:.54,alpha:1},{location:.68,alpha:.27},{location:1,alpha:0}],Gc=([e,t,n],r)=>({
stops:DM.map(({location:o,alpha:i})=>({location:o,color:`rgba(${e},${t},${n},${i*r})`})),startPoint:"leading",endPoint:"trailing"})});function Ty({cornerRadius:e}){let t=(0,xn.useColorScheme)(),[n,r]=(0,xn.useState)(!1),o=(0,xn.useMemo)(()=>Animation.linear(NR+OR).repeatForever(!1),[]);return(0,xn.useEffect)(()=>{
let i=setTimeout(()=>r(!0),48);return()=>clearTimeout(i)},[]),createElement(xn.GeometryReader,{clipShape:{type:"rect",cornerRadius:e,style:"continuous"},allowsHitTesting:!1,accessibilityHidden:!0},
({size:{width:i,height:s}})=>{let a=Math.min(160,i*.52),c=(i+a)*(OR/NR);return createElement(xn.Rectangle,{fill:EM[t==="dark"?"dark":"light"],frame:{width:a,height:s},position:{x:n?
-a/2-c:i+a/2,y:s/2},animation:{animation:o,value:n}})})}var xn,NR,OR,EM,MR=A(()=>{xn=require("scripting");Ay();NR=.9,OR=1.4,EM={light:Gc([255,255,255],.5),dark:Gc([229,238,255],.28)}});function OM({id:e,label:t}){let{removeTask:n}=iy(e);return createElement(ue.Button,{...Kr,systemImage:"trash",tint:"systemRed",accessibilityLabel:t,action:n})}function MM({title:e,
message:t}){return createElement(ue.HStack,{spacing:16},createElement(ue.Image,{systemName:"exclamationmark.triangle",imageScale:"large",foregroundStyle:_R,frame:kM}),createElement(
ue.VStack,{alignment:"leading",spacing:4},createElement(ue.Text,{...bu},e),createElement(ue.Text,{...Do,foregroundStyle:Iy},t)),createElement(ue.Spacer,null))}function Ry({card:e,listRowInsets:t,
onOpenHistory:n,onPurchase:r}){let[o,i]=(0,ue.useState)(e.app),s=o&&im(o)?o:void 0,a=o===void 0,c=a?"placeholder":null,l=s?.icon,{store:p,requestedVersion:u}=e,[f,m]=(0,ue.useState)(
void 0),h=s?.id,g=bi.useSelector((0,ue.useCallback)(R=>!u&&h?R[h]?.[p.platform]:void 0,[h,u,p.platform])),y=f?.[0]??u??g?.internalVersion??s?.externalVersionId,w=s&&{id:s.id,name:s.
name,icon:s.icon,internalVersion:y,store:p},{button:b,downloadAction:S}=gu(w,"list"),T=f?f[1]==="????"?f[0]:f[1]:g?.bestChoice||s?.version||"",P=s?.price,I=P!==void 0&&YS.includes(
P);return(0,ue.useEffect)(()=>{let R=F=>{withAnimation(()=>i(F))},C=e.subscribe(R);return e.app&&e.app!==o&&R(e.app),C},[e]),createElement(ue.VStack,{...NM,listRowInsets:t,listRowBackground:createElement(
Fragment,null),listRowSeparator:"hidden",transition:LM,trailingSwipeActions:{allowsFullSwipe:!1,actions:s?[createElement(OM,{id:s.id,label:d("\u5220\u9664\u4E0B\u8F7D\u4EFB\u52A1")}),
...S?[S]:[],createElement(ue.Button,{...Kr,key:"purchase",systemImage:"cart.badge.plus",tint:"systemYellow",accessibilityLabel:d("\u8D2D\u4E70"),action:()=>r(s.id)})]:[]}},createElement(
ue.VStack,{alignment:"leading",padding:!0,spacing:8,background:q.appearance.appIconAccent&&l?createElement(zc,{iconUrl:l}):void 0,overlay:a?createElement(Ty,{cornerRadius:Cy.cornerRadius}):
void 0},o&&!im(o)?createElement(MM,{title:d("\u672A\u627E\u5230\u5E94\u7528"),message:Q(o.error,"\u641C\u7D22\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5")}):createElement(Fragment,null,createElement(
ue.HStack,{spacing:8},createElement(ue.Text,{...bu,truncationMode:"tail",lineLimit:1,redacted:c,accessibilityHidden:a},s?.name??"App Name Placeholder"),createElement(ue.Spacer,null),
createElement(ue.Button,{action:()=>{s&&n({id:s.id,name:s.name,store:p,startVersionId:p.platform===_e.TV?s.externalVersionId:void 0,callback:(R,C)=>{u?m(C):bi.dispatchState([R,p.platform,
C])}})},buttonStyle:"plain",transition:Transition.opacity(),disabled:a,accessibilityHidden:a,redacted:c},createElement(Fragment,null,createElement(ue.Text,{...Do},p.platform===_e.TV?
d("TV\u5386\u53F2"):d("\u5386\u53F2")),createElement(ue.Image,{systemName:"chevron.right",imageScale:"small"})))),createElement(ue.Rectangle,{fill:{light:"systemGray3",dark:"system\
Gray2"},frame:{height:.8,maxWidth:"infinity"},opacity:.7}),createElement(ue.HStack,{spacing:16},createElement(ue.HStack,{padding:{trailing:-20}},createElement(Ii,{iconUrl:l,size:Py,
cornerRadius:FM,overlay:s?.lookupKind==="mac-software"?Bs("mac"):void 0}),createElement(ue.VStack,{alignment:"leading",spacing:4,redacted:c,accessibilityHidden:a},createElement(ue.HStack,
{spacing:4},createElement(gr,{foregroundStyle:P&&!I?_R:Iy},I?d("\u514D\u8D39"):s?P??"\u2014":"Price placeholder"),createElement(gr,null,s?s.category??"":"Category placeholder")),createElement(
ue.HStack,{spacing:4},createElement(gr,null,s?T:"Version placeholder"),createElement(gr,null,s?Jt(s.size??0):"Size placeholder")),createElement(ue.HStack,{spacing:4,clipped:!0},createElement(
cu,{score:s?.averageUserRating??0,size:"medium"}),createElement(ue.Text,{...Do,foregroundStyle:Iy,lineLimit:1,truncationMode:"tail"},"(",xM(s?.userRatingCount),")")))),createElement(
ue.Spacer,null),b??createElement(ue.Text,{...bu,redacted:"placeholder",accessibilityHidden:!0},"GET")))))}var ue,xM,Iy,_R,Py,kM,FM,LM,Cy,NM,VR=A(()=>{ue=require("scripting");Dr();su();
bo();ly();lu();my();zs();Su();Sy();Re();bn();by();MR();Si();v();Se();xM=e=>e?.toString().replace(/\B(?=(\d{3})+(?!\d))/g,",")??"0",Iy="secondaryLabel",_R="systemOrange",Py=80,kM={width:Py,
height:Py},FM=17,LM=Transition.opacity(),Cy={type:"rect",cornerRadius:20},NM={frame:{maxHeight:"infinity",maxWidth:"infinity",alignment:"leading"},glassEffect:{glass:UIGlass.regular(),
shape:Cy},background:{style:{color:"secondarySystemGroupedBackground",opacity:.32},shape:Cy}}});function Dy({items:e,language:t,onOpenHistory:n,onPurchase:r,presented:o,scrollProps:i}){let s=(0,hr.useObservable)(()=>e.value);return(0,hr.useEffect)(()=>{let a=e.subscribe(c=>s.
setValue(c));return e.value!==s.value&&s.setValue(e.value),a},[e,s]),createElement(hr.VStack,{spacing:0,frame:{maxWidth:"infinity",maxHeight:"infinity"},opacity:o?1:0,allowsHitTesting:o,
accessibilityHidden:!o,animation:{animation:Animation.smooth({duration:.28}),value:o}},createElement(hr.List,{listStyle:"plain",listRowSpacing:vy,scrollContentBackground:"hidden",scrollDisabled:!o,
scrollDismissesKeyboard:"immediately",contentMargins:_M,...i},createElement(hr.ForEach,{data:s,builder:a=>createElement(Ry,{key:a.id,card:a,language:t,listRowInsets:VM,onOpenHistory:n,
onPurchase:r})})))}var hr,vy,_M,VM,UR=A(()=>{hr=require("scripting");VR();vy=16,_M={edges:"top",insets:0,placement:"scrollContent"},VM={top:0,leading:vy,bottom:0,trailing:vy}});function Ht({systemImage:e,title:t,frame:n,offset:r,transition:o}){return createElement(Ys.VStack,{spacing:20,offset:r,transition:o,frame:n??{maxWidth:"infinity",alignment:"center"}},
createElement(Ys.Image,{systemName:e,font:48,foregroundStyle:"secondaryLabel",accessibilityHidden:!0}),createElement(Ys.Text,{font:"headline",fontWeight:"semibold",foregroundStyle:"\
secondaryLabel",lineLimit:1,minScaleFactor:.8,multilineTextAlignment:"center"},t))}function Au({title:e}){return createElement(Ht,{title:e,systemImage:"magnifyingglass",transition:Transition.
opacity(),frame:{maxWidth:"infinity",maxHeight:"infinity",alignment:"center"}})}var Ys,Eo=A(()=>{Ys=require("scripting")});function Kc({placement:e}){let{authState:t,accounts:n,switchAuthSession:r}=$n(),o=(0,at.useRef)(!1),[i,s]=(0,at.useState)(!1),a=e==="searchHeader",c=t.username||t.account,l=a?createElement(
at.HStack,{spacing:6,frame:{minWidth:44,minHeight:44},contentShape:"rect"},createElement(at.Image,{systemName:"person.crop.circle",font:"title3",foregroundStyle:"secondaryLabel",accessibilityHidden:!0}),
createElement(at.Text,{font:"subheadline",fontWeight:"medium",foregroundStyle:"label",lineLimit:1,truncationMode:"middle"},t.isLoggedIn?c:d("\u672A\u767B\u5F55")),t.isLoggedIn?createElement(
at.Image,{systemName:"chevron.down",font:"caption2",foregroundStyle:"secondaryLabel",accessibilityHidden:!0}):null):void 0;if(!t.isLoggedIn)return l??createElement(at.Image,{systemName:"\
person.badge.minus",foregroundStyle:"secondaryLabel"});let p=async u=>{if(!o.current){o.current=!0,s(!0);try{await r(u)}catch(f){We({title:d("\u5FEB\u901F\u5207\u6362\u5931\u8D25"),
message:Q(f),buttonLabel:d("\u77E5\u9053\u4E86")})}finally{o.current=!1,s(!1)}}};return createElement(at.Menu,{disabled:!n.length||i,buttonStyle:a?"plain":void 0,menuIndicator:a?"h\
idden":void 0,accessibilityLabel:a?d("\u5207\u6362\u8D26\u53F7"):void 0,accessibilityValue:a?t.account:void 0,label:l??createElement(at.HStack,{spacing:4},createElement(at.Text,{font:"\
caption",fontWeight:"semibold",lineLimit:1},c||d("\u8D26\u53F7")),createElement(at.Text,{font:"body",lineLimit:1},BR(t.storeFront)))},n.flatMap((u,f)=>[createElement(at.Button,{key:u.
account,title:`${BR(u.storeFront)}${u.account}`,systemImage:u.account===t.account?"checkmark":void 0,action:()=>p(u.account)}),f<n.length-1?createElement(at.Divider,{key:`${u.account}\
-divider`}):null]))}var at,BR,Ey=A(()=>{at=require("scripting");Si();jt();v();Se();BR=e=>CT(Nt(e)??"")||"\u{1F310}"});var HR,zR,GR,Tu,KR,xy,ky=A(()=>{Dr();HR=10,zR="software",GR=e=>e===es,Tu=30,KR=e=>{let t=e.trim(),n=t.split("/").map(r=>r.trim());return n.length===1&&/^\d{8,}$/.test(n[0])?{type:"\
appId",appId:n[0]}:n.length===2&&/^\d{8,}$/.test(n[0])&&/^\d+$/.test(n[1])?{type:"appId + versionId",appId:n[0],versionId:n[1]}:{type:"keyword",term:t}},xy=e=>[{error:e}]});function Ly({title:e,value:t,icon:n,children:r}){return createElement(tt.Menu,{accessibilityLabel:e,accessibilityValue:t,buttonStyle:"plain",menuIndicator:"hidden",frame:{maxWidth:"\
infinity"},label:createElement(tt.VStack,{alignment:"leading",spacing:5,padding:{horizontal:10,vertical:9},frame:{minHeight:56,maxWidth:"infinity",alignment:"leading"},contentShape:{
type:"rect",cornerRadius:13,style:"continuous"},background:createElement(tt.RoundedRectangle,{cornerRadius:13,fill:"clear",glassEffect:{glass:UIGlass.regular().interactive(!1),shape:{
type:"rect",cornerRadius:13,style:"continuous"}}})},createElement(tt.HStack,{spacing:5,foregroundStyle:"secondaryLabel"},createElement(tt.Image,{systemName:n,font:"caption",accessibilityHidden:!0}),
createElement(tt.Text,{font:"caption",lineLimit:1},e)),createElement(tt.HStack,{spacing:3,foregroundStyle:"label"},createElement(tt.Text,{font:"subheadline",fontWeight:"semibold",lineLimit:1,
layoutPriority:1},t),createElement(tt.Spacer,{minLength:0}),createElement(tt.Image,{systemName:"chevron.down",font:"caption2",fontWeight:"semibold",foregroundStyle:"secondaryLabel",
accessibilityHidden:!0})))},r)}function Ny({search:e}){let t=Fy.find(n=>n.entity===e.searchEntity)??Fy[0];return createElement(tt.HStack,{spacing:8},createElement(Ly,{title:d("\u8BBE\u5907"),
value:t.shortLabel??t.label,icon:t.icon},Fy.map(n=>createElement(tt.Button,{key:n.entity,title:n.label,systemImage:n.entity===e.searchEntity?"checkmark":n.icon,action:()=>e.setSearchEntity(
n.entity)}))),createElement(Ly,{title:d("\u6570\u91CF"),value:d("{0} \u6761",e.searchCount),icon:"list.number"},UM.map(n=>createElement(tt.Button,{key:n,title:d("{0} \u6761",n),systemImage:n===
e.searchCount?"checkmark":void 0,action:()=>e.setSearchCount(n)}))),createElement(Ly,{title:d("\u5730\u533A"),value:e.storeRegion,icon:"globe"},Ed.map(n=>createElement(tt.Button,{key:n.
code,title:`${d(n.name)} \xB7 ${n.code}`,systemImage:n.code===e.storeRegion?"checkmark":void 0,action:()=>e.setStoreRegion(n.code)}))))}var tt,Fy,UM,WR=A(()=>{tt=require("scripting");
jt();ky();Dr();v();Fy=[{entity:"software",label:"iPhone",icon:"iphone"},{entity:"iPadSoftware",label:"iPad",icon:"ipad"},{entity:"macSoftware",label:"Mac",icon:"macbook"},{entity:es,
label:"Apple TV + iPhone",icon:"appletv",shortLabel:"Apple TV"}],UM=Array.from({length:Tu/5+1},(e,t)=>t*5)});function $R({query:e}){return createElement(Ne.Text,{font:"body",fontWeight:"medium",foregroundStyle:"label",padding:{horizontal:16,vertical:10},frame:{minHeight:44},background:createElement(
Ne.Capsule,{fill:"clear",glassEffect:{glass:UIGlass.regular().interactive(!1),shape:"capsule"}}),contentShape:"capsule"},e)}function BM({history:e,items:t,onSelectHistory:n}){return t.
length?createElement(Ne.VStack,{alignment:"leading",spacing:10,frame:{maxWidth:"infinity",alignment:"leading"}},createElement(Ne.HStack,{frame:{minHeight:44}},createElement(Ne.Text,
{font:"headline",fontWeight:"semibold",accessibilityHeading:"h2"},d("\u641C\u7D22\u5386\u53F2")),createElement(Ne.Spacer,null),createElement(Ne.Button,{title:d("\u6E05\u7A7A"),action:e.
clear,accessibilityLabel:d("\u6E05\u7A7A\u641C\u7D22\u8BB0\u5F55"),buttonStyle:"borderless",font:"footnote",fontWeight:"medium",foregroundStyle:"secondaryLabel",frame:{minWidth:44,
minHeight:44}})),createElement(Ne.ScrollView,{axes:"vertical",scrollDismissesKeyboard:"immediately",scrollBounceBehavior:"always",frame:{maxHeight:"infinity"}},createElement(Ne.FlowLayout,
{spacing:10,frame:{maxWidth:"infinity",alignment:"leading"}},t.map(r=>createElement(Ne.VStack,{key:r.id,spacing:0,contentShape:{kind:"contextMenuPreview",shape:"capsule"},contextMenu:{
preview:createElement($R,{query:r.query}),menuItems:createElement(Ne.Button,{title:d("\u5220\u9664"),systemImage:"trash",role:"destructive",action:()=>e.remove(r.query)})}},createElement(
Ne.Button,{action:()=>n(r.query),buttonStyle:"plain",accessibilityLabel:d("\u641C\u7D22 {0}",r.query),accessibilityHint:d("\u957F\u6309\u53EF\u5220\u9664\u8FD9\u6761\u8BB0\u5F55")},
createElement($R,{query:r.query}))))))):createElement(Ht,{systemImage:"magnifyingglass",title:d("\u8F93\u5165 App \u540D\u79F0\u6216 ID \u540E\u641C\u7D22"),frame:{maxWidth:"infini\
ty",maxHeight:"infinity",alignment:"center"},offset:{x:0,y:-24}})}function qR({search:e}){return createElement(Ne.VStack,{alignment:"leading",spacing:18,padding:{horizontal:16,top:8,
bottom:18},frame:{maxWidth:"infinity",alignment:"leading"}},createElement(Ne.HStack,{spacing:12},createElement(Ne.Text,{font:"largeTitle",fontWeight:"bold",accessibilityHeading:"h1",
fixedSize:{horizontal:!0,vertical:!1}},d("\u641C\u7D22")),createElement(Ne.Spacer,{minLength:8}),createElement(Kc,{placement:"searchHeader"})),createElement(Ny,{search:e}))}function Oy({
history:e,historyHidden:t,onSelectHistory:n}){let r=(0,Ne.useRef)(e.items);return t||(r.current=e.items),createElement(Ne.VStack,{spacing:0,padding:{horizontal:16,bottom:r.current.
length?16:0},compositingGroup:!0,opacity:t?0:1,allowsHitTesting:!t,accessibilityHidden:t,animation:{animation:Animation.smooth({duration:.28}),value:t},frame:{maxWidth:"infinity",maxHeight:"\
infinity",alignment:"topLeading"}},createElement(BM,{history:e,items:r.current,onSelectHistory:n}))}var Ne,jR=A(()=>{Ne=require("scripting");Eo();Ey();WR();v()});var ZR,YR,XR,JR,QR=A(()=>{ZR=e=>new Promise(t=>setTimeout(t,e)),YR=(e,t,n,r)=>{let o=new Set;return{id:e,store:t,requestedVersion:r,get app(){return n},resolve:i=>{n=i,o.forEach(s=>s(
i))},subscribe:i=>(o.add(i),()=>{o.delete(i)})}},XR=()=>{let e=[],t;return{get value(){return e},setValue:n=>{e=n,t?.(n)},subscribe:n=>(t=n,()=>{t===n&&(t=void 0)})}},JR=async({token:e,
store:t,count:n,results:r,isCurrent:o,showCards:i,requestedVersion:s})=>{let a=f=>`search-${e}-${f}`,c=[],l=async()=>{if(!o()||c.length>=n)return;let f=c.length,m=f<7?f+1:n;c=[...c,
...Array.from({length:m-f},(g,y)=>YR(a(f+y),t,void 0,s))];let h=i(c);if(c.length===n)return h;await Promise.all([h,ZR(80).then(l)])},[p]=await Promise.all([r,l()]);if(!o()||(await ZR(
0),!o()))return;let u=p.map((f,m)=>{let h=c[m];return h?(h.resolve(f),h):YR(a(m),t,f,s)});return u.length!==c.length&&i(u),u.length>0}});var ut,ev,tv=A(()=>{ut=require("scripting");xs();Hr();bn();jt();ky();QR();ev=()=>{let{authState:e}=$n(),[t,n]=(0,ut.useState)(""),r=(0,ut.useRef)(t),[o,i]=(0,ut.useState)(""),[s,a]=(0,ut.useState)(
()=>Nt(e.storeFront)??nb),[c,l]=(0,ut.useState)(HR),[p,u]=(0,ut.useState)(zR),[f,m]=(0,ut.useState)(!1),[h,g]=(0,ut.useState)(!1),[y]=(0,ut.useState)(XR),w=(0,ut.useRef)(0),b=(0,ut.useRef)(
null),S=(0,ut.useRef)(null),T=(0,ut.useRef)(null),P=D=>{r.current=D,n(D)},I=()=>{T.current!==null&&(clearTimeout(T.current),T.current=null)},R=()=>{I(),S.current?.controller.abort(),
S.current=null},C=()=>{if(R(),i(""),b.current)return;let D={};b.current=D,withAnimation(Animation.smooth({duration:.28}),"removed",()=>{m(!1)}).then(()=>{b.current===D&&(b.current=
null,y.setValue([]))})},F=D=>{withAnimation(()=>{g(D),D||(P(""),C())})},O=async(D=r.current)=>{I();let k=D.trim();if(!k||c===0){C();return}let N=JSON.stringify([k,p,s,c,e.account]);
if(S.current?.key===N)return;let z=KR(k);R();let x=new ut.AbortController;S.current={controller:x,key:N},b.current=null;let V=++w.current,B={platform:GR(p)?_e.TV:_e.IOS,country:s};
i(k),m(!0);let ee=()=>!x.signal.aborted,ie=rh(z,{store:B,entity:p,limit:c,signal:x.signal}).then(j=>j.length?j:xy("\u8BF7\u68C0\u67E5\u641C\u7D22\u5185\u5BB9\u662F\u5426\u6B63\u786E")).
catch(j=>x.signal.aborted?[]:xy(j));try{let j=await JR({token:V,store:B,requestedVersion:z.type==="appId + versionId"?z.versionId:void 0,count:z.type==="keyword"?Math.min(c,Tu):1,results:ie,
isCurrent:ee,showCards:H=>withAnimation(()=>{ee()&&y.setValue(H)})});ee()&&!j&&m(!1)}finally{S.current?.controller===x&&(S.current=null)}},M=D=>{I(),P(D),T.current=setTimeout(()=>{
T.current=null,O(D)},0)};return(0,ut.useEffect)(()=>()=>{b.current=null,R()},[]),(0,ut.useEffect)(()=>{let D=Nt(e.storeFront);D&&a(D)},[e.storeFront]),{query:t,setQuery:P,submittedQuery:o,
storeRegion:s,setStoreRegion:a,searchCount:c,setSearchCount:l,searchEntity:p,setSearchEntity:u,hasSearchContent:f,isSearchPresented:h,handleSearchPresentedChange:F,resultItems:y,runSearch:O,
replayHistory:M,clearResults:C}}});var _y,nv,rv,HM,zM,Vy,Uy,My,Wc,ov=A(()=>{xe();jl();_y=ts(BS.searchHistory),nv=20,HM=e=>{if(!Array.isArray(e)||e.length!==2)return!1;let[t,n]=e;return typeof t=="string"&&t.length>0&&
t===t.trim()&&Number.isSafeInteger(n)&&n>0},zM=()=>{try{if(!FileManager.existsSync(_y))return[];let e=JSON.parse(FileManager.readAsStringSync(_y)||"null");return!Array.isArray(e)||
!e.every(HM)?[]:new Set(e.map(([t])=>t)).size!==e.length?[]:e.slice(-nv)}catch{return[]}},Vy=()=>rv??=new Map(zM()),Uy=()=>Array.from(Vy().keys(),e=>({id:e,query:e})).reverse(),My=
e=>{try{FileManager.writeAsStringSync(_y,JSON.stringify([...e]))}catch{}return Uy()},Wc={getAll:Uy,add:e=>{let t=e.trim();if(!t)return Uy();let n=Vy(),r=n.get(t)??0;n.delete(t),n.set(
t,r+1);let o=n.keys().next();return n.size>nv&&!o.done&&n.delete(o.value),My(n)},remove:e=>{let t=Vy();return t.delete(e),My(t)},clear:()=>My(rv=new Map)}});var Pi,iv,sv=A(()=>{Pi=require("scripting");ov();iv=e=>{let[t,n]=(0,Pi.useState)(()=>Wc.getAll());(0,Pi.useEffect)(()=>{e&&n(Wc.add(e))},[e]);let r=(0,Pi.useCallback)(i=>{n(Wc.remove(
i))},[]),o=(0,Pi.useCallback)(()=>{n(Wc.clear())},[]);return{items:t,remove:r,clear:o}}});var av={};Ko(av,{apiPurchaseApp:()=>GM});var GM,cv=A(()=>{v();ss();md();an();Lt();GM=async e=>{let t=ze(),{account:n}=await je.login(),r=Number(e);if(!/^[1-9]\d*$/.test(e)||!Number.
isSafeInteger(r))throw new Error(d("\u65E0\u6CD5\u8BC6\u522B\u6B64 App \u7684\u5546\u5E97 ID"));try{await it.purchaseApp(r,void 0,n,t)}catch(o){if(o instanceof no&&o.failureType===
Rr.LICENSE_ALREADY_EXISTS)return"alreadyOwned";throw o}return"purchased"}});var Iu,lv,dv=A(()=>{Iu=require("scripting");v();Se();lv=e=>{let t=(0,Iu.useRef)(!1);return(0,Iu.useCallback)(async n=>{if(!t.current){t.current=!0;try{e("loading",d("\u8D2D\u4E70\u4E2D"));
let{apiPurchaseApp:r}=await Promise.resolve().then(()=>(cv(),av));if(await r(n)==="alreadyOwned")return e("info",d("\u5DF2\u8D2D\u4E70"));e("success",d("\u8D2D\u4E70\u6210\u529F"))}catch(r){
e("error",Q(r,"\u8D2D\u4E70\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"))}finally{t.current=!1}}},[e])}});function By({language:e,usesTabSearch:t,usesDesktopSearch:n}){let r=ev(),o=iv(r.submittedQuery),{toastConfig:i,showToast:s}=wi({showLoadingMessage:!0}),a=lv(s),[c,l]=(0,Wr.useState)(
!0),[p,u]=(0,Wr.useState)(null),f=()=>u(null),m=!n||c;_c.run=s;let h=n?{onAppear:()=>l(!0),onDisappear:()=>l(!1)}:void 0,g={searchable:{value:r.query,onChanged:T=>{if(T||!n&&!r.isSearchPresented){
r.setQuery(T);return}withAnimation(Animation.smooth({duration:.32}),()=>{r.clearResults(),r.setQuery(T)})},prompt:d("\u641C\u7D22 App \u540D\u79F0\u6216 ID"),placement:n?"navigatio\
nBarDrawerAlwaysDisplay":void 0,presented:n?void 0:{value:r.isSearchPresented,onChanged:r.handleSearchPresentedChange}},onSubmit:{triggers:"search",action:()=>{r.runSearch()}}},y=T=>{
r.replayHistory(T),Keyboard.hide()},w=createElement(qR,{search:r}),b=createElement(Dy,{items:r.resultItems,language:e,presented:r.hasSearchContent,onOpenHistory:u,onPurchase:a,scrollProps:{
toolbarVisibility:t?{visibility:"hidden",bars:["navigationBar"]}:void 0,scrollEdgeEffectStyle:t?{edges:"top",style:"soft"}:void 0,toast:i,...t?void 0:g}}),S=createElement(Wr.VStack,
{spacing:0,frame:{maxWidth:"infinity",maxHeight:"infinity",alignment:"top"},background:m?createElement(Bt,null):void 0,...h,sheet:p?{isPresented:!0,onChanged:T=>{T||f()},content:nu(
{...p,onClose:f})}:void 0},m&&!t?w:null,m?createElement(Wr.ZStack,{alignment:"topLeading",frame:{maxWidth:"infinity",maxHeight:"infinity"},safeAreaBar:t?{edge:"top",spacing:0,content:w}:
void 0},b,createElement(Oy,{history:o,historyHidden:r.hasSearchContent,onSelectHistory:y})):null);return createElement(Wr.NavigationStack,{...t?g:void 0},S)}var Wr,pv=A(()=>{Wr=require("scripting");
zr();ru();ey();Si();UR();jR();tv();sv();dv();v()});function $r(){let[,e]=(0,xo.useState)(Rt);return(0,xo.useEffect)(()=>Wi(e),[]),createElement(xo.Button,{title:"",accessibilityLabel:d("\u5173\u95ED"),systemImage:"xmark",action:xo.Navigation.
useDismiss()})}var xo,$c=A(()=>{xo=require("scripting");v()});function zy({children:e,accentBackground:t,outline:n=KM,compact:r=!1,contentPadding:o}){return createElement(ve.VStack,{alignment:"leading",spacing:8,frame:r?void 0:{maxWidth:"infi\
nity",alignment:"leading"},padding:o??(r?{horizontal:12,vertical:8}:!0),background:t,overlay:createElement(ve.RoundedRectangle,{cornerRadius:20,allowsHitTesting:!1,accessibilityHidden:!0,
stroke:{shapeStyle:n,strokeStyle:{lineWidth:.5}}})},e)}function Pu({iconOnly:e=!1}){return createElement(ve.HStack,{spacing:4,frame:e?{minWidth:44,minHeight:44}:{minWidth:44,minHeight:Hy,
maxHeight:Hy,alignment:"leading"},padding:e?void 0:{leading:4},contentShape:"rect"},e?null:createElement(ve.Text,{font:"footnote",lineLimit:1,minScaleFactor:.8},d("\u5386\u53F2")),
createElement(ve.Image,{systemName:"chevron.right",imageScale:"small",accessibilityHidden:!0}))}function qc({name:e,titleLineLimit:t,icon:n,artwork:r,accentBackground:o,outline:i,headerAccessory:s,
history:a,rowLink:c,details:l,download:p,placeholder:u=!1,compact:f=!1}){let m=createElement(ve.Text,{font:"body",fontWeight:"semibold",truncationMode:"tail",lineLimit:t??(f?2:1)},
e),h=r??WM(n,f),g=f?createElement(ve.HStack,{spacing:10,frame:{maxWidth:"infinity",minHeight:44,alignment:"leading"},contentShape:"rect",simultaneousGesture:c?.action?(0,ve.TapGesture)().
onEnded(c.action):void 0,accessibilityElement:c?.action?"combine":void 0,accessibilityAddTraits:c?.action?"isButton":void 0,accessibilityLabel:c?.action?c.accessibilityLabel:void 0,
accessibilityValue:c?.action?c.accessibilityValue:void 0,accessibilityAction:c?.action},h,createElement(ve.VStack,{alignment:"leading",spacing:4},m,l)):void 0;return createElement(
zy,{compact:f,accentBackground:o,outline:i},f?createElement(ve.HStack,{spacing:10},g&&c?.destination?createElement(ve.NavigationLink,{...c,buttonStyle:"plain"},g):g,p,a):createElement(
Fragment,null,createElement(ve.HStack,{spacing:0,frame:{height:Hy}},m,createElement(ve.Spacer,{minLength:8}),s,a),createElement(ve.Rectangle,{fill:{light:"systemGray3",dark:"system\
Gray2"},frame:{height:.8,maxWidth:"infinity"},opacity:.7}),createElement(ve.HStack,{spacing:16,frame:{height:uv}},h,createElement(ve.VStack,{alignment:"leading",spacing:4,redacted:u?
"placeholder":null},l),createElement(ve.Spacer,{minLength:0}),p)))}var ve,KM,Hy,uv,WM,jc=A(()=>{ve=require("scripting");v();KM={light:"rgba(255,255,255,0.56)",dark:"rgba(255,255,25\
5,0.26)"},Hy=28,uv=80;WM=(e,t)=>{let n=t?48:uv,r={width:n,height:n};return e?createElement(ve.Image,{...e,resizable:!0,frame:r,accessibilityHidden:!0,clipShape:{type:"rect",cornerRadius:t?
11:17,style:"continuous"}}):createElement(ve.Rectangle,{fill:"clear",frame:r,accessibilityHidden:!0})}});function Ci({accent:e}){return createElement(Cu.RoundedRectangle,{cornerRadius:Gy.cornerRadius,fill:fv?$M:"thinMaterial",glassEffect:fv,overlay:e?createElement(Cu.Rectangle,{fill:"\
clear",background:e,opacity:.65,clipShape:Gy}):void 0,allowsHitTesting:!1,accessibilityHidden:!0})}var Cu,Xs,Gy,fv,$M,Ru=A(()=>{Cu=require("scripting"),Xs={light:"rgba(46,57,74,0.2\
4)",dark:"rgba(255,255,255,0.26)"},Gy={type:"rect",cornerRadius:20,style:"continuous"},fv=Number.parseInt(Device.systemVersion,10)>=26?{glass:UIGlass.regular(),shape:Gy}:void 0,$M=
{light:"rgba(255,255,255,0.24)",dark:"rgba(255,255,255,0.04)"}});var vu,mv,gv=A(()=>{vu=require("scripting"),mv=(e,t)=>{let[,n]=(0,vu.useState)(0);(0,vu.useEffect)(()=>t(e,()=>{withAnimation(()=>n(r=>r+1))}),[e,t])}});function Ky({id:e,account:t,downloadAction:n,children:r}){let o=Le.useSelector(a=>hv(a[e],e,t)),i=()=>{hv(Ae(e),e,t)&&Kp(e)},s=[...o?[Hs({systemName:"trash",tint:"systemRed",accessibilityLabel:d(
"\u5220\u9664\u4E0B\u8F7D\u4EFB\u52A1"),action:i})]:[],...n?[n]:[]];return createElement(yv.VStack,{transition:Transition.opacity(),trailingSwipeActions:s.length?{allowsFullSwipe:!1,
actions:s}:void 0},r)}var yv,hv,wv=A(()=>{yv=require("scripting");zs();bt();Ao();v();hv=(e,t,n)=>e?.down?.id===t&&!e.down.tf&&!!n&&e.down.accountEmail===n&&(e.status==="queued"||e.
status==="downloading"||e.status==="cancelled"||e.status==="failed"||e.down.installMode==="stream"&&(e.status==="paused"||e.status==="systemPaused"||e.status==="interrupted"))});var Du,Sv,bv,Zc=A(()=>{Du=(e,t)=>Object.fromEntries(Object.entries(t).filter(([n,r])=>{let o=e[n],i=n==="lookupKind"&&o==="unknown"&&r!=="unknown";return(o==null||o===""||i)&&r!==void 0&&
r!==""})),Sv=e=>`${e.id}:${e.userRatingCount??"pending"}`,bv=e=>e.icon!==void 0});function $y({account:e,item:t,store:n,registerUpdate:r,onOpenHistory:o}){mv(t.id,r);let[i]=bi(),s=bv(t),a=i[t.id]?.[n.platform],c=a?.bestChoice||t.version,l=jM(t.purchaseDate),p=t.
price?.trim()??"",u=p==="Free"?d("\u514D\u8D39"):p||(s?"\u2014":"Price placeholder"),f=t.category||(s?"\u2014":"Category placeholder"),m=t.size===void 0?s?"\u2014":"Size placeholde\
r":Jt(t.size),h=ZM(t.userRatingCount),g=/\p{Decimal_Number}/u.test(p)?qM:Wy,y=q.appearance.appIconAccent&&t.icon?createElement(zc,{iconUrl:t.icon}):void 0,w={id:t.id,name:t.name,store:n,
account:e,icon:t.icon,internalVersion:a?.internalVersion},b=t.commerceYear!==void 0,S=b&&t.lookupKind==="mac-software",T=S?d("\u4E0D\u652F\u6301\u4E0B\u8F7D Mac \u5E94\u7528"):b&&t.
lookupKind===void 0?d("\u6B63\u5728\u52A0\u8F7D"):void 0,{button:P,downloadAction:I}=gu(w,"stack",T),R=createElement(qr.Button,{action:()=>{T||o(t)},buttonStyle:"plain",disabled:!!T},
createElement(Pu,null)),C=createElement(qc,{name:t.name,artwork:createElement(Ii,{iconUrl:t.icon,size:80,cornerRadius:17,overlay:S?Bs("mac"):void 0}),accentBackground:createElement(
Ci,{accent:y}),outline:Xs,placeholder:!s,headerAccessory:l?createElement(qr.Text,{...Do,foregroundStyle:Wy,lineLimit:1,minScaleFactor:.8},l):void 0,history:R,details:createElement(
Fragment,null,createElement(qr.HStack,{spacing:4},createElement(gr,{foregroundStyle:g},u),createElement(gr,null,f)),createElement(qr.HStack,{spacing:4},createElement(gr,{unredacted:!0},
c),createElement(gr,null,m)),createElement(qr.HStack,{spacing:4},createElement(cu,{score:t.averageUserRating??0,size:"small",spacing:2}),createElement(qr.Text,{...Do,foregroundStyle:Wy,
lineLimit:1,minScaleFactor:.85},"(",h,")"))),download:P});return createElement(Ky,{id:t.id,account:e,downloadAction:I},C)}var qr,Wy,qM,jM,ZM,Av=A(()=>{qr=require("scripting");jc();
Ru();lu();Su();Sy();ly();my();Re();bo();by();su();gv();v();wv();Zc();Wy="secondaryLabel",qM="systemOrange",jM=e=>e?e.toLocaleDateString(Rt()):void 0,ZM=e=>e?.toString().replace(/\B(?=(\d{3})+(?!\d))/g,
",")??"0"});function Ri({style:e="neutral",children:t,showDot:n=!1}){let r=ko(e);return createElement(Eu.HStack,{spacing:6,padding:{horizontal:10,vertical:5},background:{style:r.background,shape:"\
capsule"},border:{style:r.border,width:.5},clipShape:"capsule"},n&&createElement(Eu.Circle,{fill:r.tint,frame:{width:6,height:6}}),t)}function jr({style:e="neutral",children:t,showDot:n=!1,
anim:r,dur:o,font:i,fontWeight:s}){let a=ko(e);return createElement(Ri,{style:e,showDot:n},createElement(Ie,{font:i,fontWeight:s,anim:r,dur:o,foregroundStyle:a.tint},t))}var Eu,YM,
ko,Js=A(()=>{Eu=require("scripting");Xt();YM={info:{tint:{light:"#0057B8",dark:"systemBlue"},background:{light:"rgba(0,122,255,0.18)",dark:"rgba(0,122,255,0.16)"},border:{light:"rg\
ba(0,122,255,0.34)",dark:"rgba(0,122,255,0.32)"}},success:{tint:{light:"#1F7A35",dark:"systemGreen"},background:{light:"rgba(52,199,89,0.18)",dark:"rgba(52,199,89,0.16)"},border:{light:"\
rgba(52,199,89,0.34)",dark:"rgba(52,199,89,0.32)"}},warning:{tint:{light:"#9A5A00",dark:"systemOrange"},background:{light:"rgba(255,149,0,0.20)",dark:"rgba(255,149,0,0.16)"},border:{
light:"rgba(255,149,0,0.36)",dark:"rgba(255,149,0,0.32)"}},error:{tint:{light:"#B42318",dark:"systemRed"},background:{light:"rgba(255,59,48,0.18)",dark:"rgba(255,59,48,0.16)"},border:{
light:"rgba(255,59,48,0.34)",dark:"rgba(255,59,48,0.32)"}},neutral:{tint:{light:"#4F4F55",dark:"secondaryLabel"},background:{light:"rgba(142,142,147,0.17)",dark:"rgba(142,142,147,0\
.14)"},border:{light:"rgba(142,142,147,0.32)",dark:"rgba(142,142,147,0.28)"}},slate:{tint:{light:"#35465A",dark:"#D0DAE7"},background:{light:"rgba(80,105,132,0.14)",dark:"rgba(146,\
169,196,0.13)"},border:{light:"rgba(80,105,132,0.29)",dark:"rgba(146,169,196,0.27)"}},teal:{tint:{light:"#087989",dark:"systemTeal"},background:{light:"rgba(48,176,199,0.18)",dark:"\
rgba(48,176,199,0.16)"},border:{light:"rgba(48,176,199,0.34)",dark:"rgba(48,176,199,0.32)"}}},ko=e=>YM[e]});var qy,jy,Fo,Zy=A(()=>{qy=new Set,jy=new Set,Fo={publish(e){qy.forEach(t=>t(e))},add(e){qy.add(e)},remove(e){qy.delete(e)},scrollTo(e){jy.forEach(t=>t(e))},addScroll(e){jy.add(e)},
removeScroll(e){jy.delete(e)}}});function JM({count:e}){return createElement(zt.HStack,{spacing:8,padding:{bottom:8,horizontal:!0},alignment:"firstTextBaseline",frame:{maxWidth:"infinity",alignment:"leading"}},createElement(
jr,{font:12},d("\u5171 {0} \u9879",e)))}function Yy({cards:e,cardIndexes:t,dateTargetKeys:n,onVisibilityChange:r,onScrollPhaseChange:o,onRefresh:i}){let s=(0,zt.useRef)(null),a=(0,zt.useRef)(
n);return a.current=n,(0,zt.useEffect)(()=>{let c=l=>{let p=a.current.get(l);p&&s.current?.scrollTo(p,"top")};return Fo.addScroll(c),()=>Fo.removeScroll(c)},[s]),createElement(zt.ScrollViewReader,
null,c=>(s.current=c,createElement(XM,{scrollDismissesKeyboard:"immediately",onScrollPhaseChange:o,onScrollTargetVisibilityChange:{idType:"string",threshold:.5,onChanged:l=>{let p=l.
map(f=>t.get(String(f))).filter(f=>f!==void 0);setTimeout(()=>{r(p)},0);let u=p[0];u!==void 0&&Fo.publish(u)}},refreshable:i},createElement(zt.Section,{header:e.length?createElement(
JM,{count:e.length}):void 0},createElement(zt.LazyVStack,{scrollTargetLayout:!0,swipeActionsContainer:!0,spacing:20,padding:{horizontal:15,vertical:4}},e)))))}var zt,XM,Tv=A(()=>{zt=
require("scripting");Js();Zy();v();XM=zt.ScrollView});function Xy({status:e,error:t,onRetry:n}){return e==="loading"?createElement(yr.ProgressView,{key:"loading",transition:Transition.opacity(),progressViewStyle:"circular",controlSize:"\
large",accessibilityLabel:d("\u6B63\u5728\u52A0\u8F7D\u5DF2\u8D2D\u9879\u76EE")}):e==="unauthenticated"?createElement(Ht,{key:"unauthenticated",transition:Transition.opacity(),title:d(
"\u767B\u5F55\u540E\u67E5\u770B\u5DF2\u8D2D App"),systemImage:"person.crop.circle"}):e==="empty"?createElement(Ht,{key:"empty",transition:Transition.opacity(),title:d("\u6682\u65E0\u5DF2\u8D2D App"),
systemImage:"shippingbox"}):createElement(yr.ContentUnavailableView,{key:"error",transition:Transition.opacity(),label:createElement(yr.VStack,{spacing:12},createElement(yr.Image,{
systemName:"exclamationmark.triangle",font:48,foregroundStyle:"systemOrange"}),createElement(Ie,{font:"title2",fontWeight:"semibold"},d("\u52A0\u8F7D\u5931\u8D25"))),description:createElement(
Ie,{font:"body",foregroundStyle:"secondaryLabel"},Q(t,"\u65E0\u6CD5\u52A0\u8F7D\u8D2D\u4E70\u8BB0\u5F55\uFF0C\u8BF7\u91CD\u8BD5")),actions:[createElement(yr.Button,{key:"retry",title:d(
"\u91CD\u65B0\u52A0\u8F7D"),systemImage:"arrow.clockwise",buttonStyle:"borderedProminent",action:n})]})}var yr,Iv=A(()=>{yr=require("scripting");Xt();Eo();v();Se()});function Jy({options:e,subscribeRefreshing:t}){let n=(0,Ye.useRef)(e);n.current=e;let[r,o]=(0,Ye.useState)(e[0]?.key??""),[i,s]=(0,Ye.useState)(!1);(0,Ye.useEffect)(()=>t(s),[t]);let a=(0,Ye.useRef)(
r);a.current=r;let c=e.some(f=>f.key===r)?r:e[0]?.key??"",l=e.find(f=>f.key===c);(0,Ye.useEffect)(()=>{r!==c&&(a.current=c,o(c))},[r,c]),(0,Ye.useEffect)(()=>{let f=m=>{if(!Number.
isInteger(m)||m<0)return;let h;for(let g of n.current){if(g.index>m)break;h=g}!h||h.key===a.current||(a.current=h.key,o(h.key))};return Fo.add(f),()=>Fo.remove(f)},[]);let p=(0,Ye.useMemo)(
()=>e.flatMap((f,m)=>[createElement(Ye.Button,{key:f.key,title:f.label,systemImage:f.key===c?"checkmark":void 0,action:()=>{setTimeout(()=>{Fo.scrollTo(f.appId)},0)}}),m<e.length-1?
createElement(Ye.Divider,{key:`${f.key}-divider`}):null]),[e,c]),u=(0,Ye.useMemo)(()=>({glass:UIGlass.regular().interactive(),shape:"buttonBorder"}),[]);return createElement(Ye.Menu,
{label:createElement(Ye.VStack,{padding:14,glassEffect:u},i?createElement(Ye.ProgressView,{progressViewStyle:"circular",controlSize:"small",allowsHitTesting:!1}):createElement(Ie,{
font:"footnote",fontWeight:"medium",foregroundStyle:"label"},l?.label?`${l.label} \u2304`:"(\uFFE3\u25BD\uFFE3)"))},p)}var Ye,Pv=A(()=>{Ye=require("scripting");Xt();Zy()});var Cv,Qs,xu,Rv,vv,ku,Qy=A(()=>{Cv=require("scripting");pn();Qs=Ge((e,t)=>t,null),Rv=e=>Qs.useSelector((0,Cv.useCallback)(t=>t?.owner===e?t:null,[e])),vv=(e,t,n)=>{let r=Qs.getState();
if(r?.owner===e&&r.completed===t&&r.total===n)return;let o=withAnimation(()=>{Qs.dispatchState({owner:e,completed:t,total:n})});xu=t===n?o:void 0},ku=(e,t=!1)=>{let n=Qs.getState();
if(n?.owner!==e)return;let r=()=>{Qs.getState()===n&&(xu=void 0,withAnimation(()=>{Qs.dispatchState(null)}))};!t&&xu?xu.then(r,r):r()}});function ew({owner:e,label:t}){let n=Rv(e);return n?createElement(Dv.ProgressView,{progressViewStyle:"linear",value:n.completed,total:n.total,transition:Transition.opacity(),padding:{
horizontal:15,vertical:4},allowsHitTesting:!1,accessibilityLabel:t}):null}var Dv,Ev=A(()=>{Dv=require("scripting");Qy()});var tw,xv=A(()=>{bc();xs();tw=(e,t)=>{let n=new Map,r=[],o,i=Promise.resolve(),s=()=>o??=tC(e,t).then(p=>(r=p.discardedYears,n=p.years,n)).catch(()=>(o=void 0,n)),a=p=>{let u=i.then(
p);return i=u.catch(()=>{}),u};return{read:s,refresh:async({cacheWrite:p,isCurrent:u,signal:f,...m})=>{await s();let h=()=>!f.aborted&&u()&&p.isCurrent();return h()&&await fh(e,t,{
...m,signal:f,discardedYears:Promise.resolve(r),saveYear:(g,y)=>a(async()=>{f.throwIfAborted();let w=n.get(g),b=[];if(await Thread.runInBackground(()=>{let T=new Map(w?.map(P=>[P.id,
P]));b=y.map(P=>T.get(P.id)??{...P,commerceYear:g})}),!await p.write(()=>Sc(e,t,{commerce:[[g,b]]},h)))throw new Error("COMMERCE_PURCHASE_CACHE_WRITE_SKIPPED");r=r.filter(T=>T!==g),
n=new Map(n).set(g,b)})}),n},saveDetails:(p,{cacheWrite:u,isCurrent:f})=>a(async()=>{let m=[];for(let h of p){let g=n.get(h);g&&m.push([h,g])}m.length&&await u.write(()=>Sc(e,t,{commerce:m},
f))})}}});var Fu,kv,nw,Fv,Lv=A(()=>{Fu=e=>e.purchaseDate?.getTime()??0,kv=(e,t)=>{if(!e)return t;if(t.length===e.length&&t.every((r,o)=>r.id===e[o].id&&(!r.version||r.version===e[o].version)))
return e;let n=new Map(e.map(r=>[r.id,r]));return t.map(r=>{let o=n.get(r.id);return o?!r.version||r.version===o.version?o:{...o,version:r.version}:r})},nw=e=>{if(e)for(let t=e.length-
1;t>=0;t--){let n=e[t].purchaseDate?.getFullYear();if(n!==void 0&&Number.isFinite(n))return n}},Fv=(e,t,n)=>{if(!t?.size)return e;let r=new Set(e.map(a=>a.id)),o=[];for(let[,a]of Array.
from(t).sort(([c],[l])=>l-c))for(let c of a)r.has(c.id)||(r.add(c.id),o.push(c));if(!o.length)return e;o.sort((a,c)=>Fu(c)-Fu(a));let i=[],s=0;for(let a of e){let c=Fu(a);for(;s<o.
length&&Fu(o[s])>c;)i.push(o[s++]);i.push(a)}for(;s<o.length;)i.push(o[s++]);return n?.length===i.length&&i.every((a,c)=>a===n[c])?n:i}});var qe,Nv,QM,Ov,Mv=A(()=>{qe=require("scripting");Hr();hi();Se();bc();xs();so();jt();xv();Lv();Qy();Nv=[],QM=250,Ov=(e,t)=>{let n=(0,qe.useMemo)(()=>({commerce:tw(e,t),progressOwner:Symbol(),
error:"",snapshotRead:!1,loaded:!1,scrolling:!1,mounted:!1,cacheWrite:Bn("purchased"),daapWrite:Promise.resolve(),dirtyDaap:!1,dirtyCommerce:new Set,refreshListeners:new Set}),[e,t]),
r=(0,qe.useRef)(n);r.current=n;let[,o]=(0,qe.useState)(0),i=(0,qe.useCallback)(()=>{withAnimation(()=>o(S=>S+1))},[]),s=(0,qe.useCallback)(()=>{if(r.current!==n)return!1;let S=Jp();
return S.account===e&&(Nt(S.storeFront)??"")===t},[n,e,t]),a=(0,qe.useCallback)(()=>{if(n.saveTimer===void 0)return;clearTimeout(n.saveTimer),n.saveTimer=void 0;let{daap:S,cacheWrite:T,
dirtyDaap:P,dirtyCommerce:I}=n;n.dirtyDaap=!1,n.dirtyCommerce=new Set,!(!t||!s())&&(S&&P&&(n.daapWrite=n.daapWrite.then(()=>T.write(()=>Sc(e,t,{daap:S},s))).catch(()=>{})),I.size&&
n.commerce.saveDetails(I,{cacheWrite:T,isCurrent:s}).catch(()=>{}))},[n,e,t,s]),c=(0,qe.useCallback)(S=>{S?.commerceYear!==void 0?n.dirtyCommerce.add(S.commerceYear):n.dirtyDaap=!0,
n.saveTimer??=setTimeout(a,QM)},[n,a]),l=(0,qe.useCallback)((S,T="")=>{n.items===S&&n.error===T||(n.items=S,n.error=T,i())},[n,i]),p=(0,qe.useCallback)(()=>{let S=n.pending;S===void 0||
n.scrolling||!s()||Po()!==Ze.Purchased||!n.cacheWrite.isCurrent()||(n.pending=void 0,typeof S=="string"?l(void 0,S):l(S))},[n,s,l]),u=(0,qe.useCallback)(async()=>{let{daap:S,commerceYears:T,
items:P,cacheWrite:I}=n;if(!S&&!T?.size)return;n.pending=void 0;let R=()=>Fv(S??Nv,T,P),C;T?.size?await Thread.runInBackground(()=>{C=R()}):C=R(),!(!C||!S&&!C.length||!n.mounted||!s()||
!I.isCurrent()||S!==n.daap||T!==n.commerceYears||C===n.items)&&(n.pending=C,p())},[n,s,p]),f=(0,qe.useCallback)(S=>{if(!t||n.commerceRequest)return;let T=new qe.AbortController;n.commerceRequest=
T;let{cacheWrite:P,progressOwner:I}=n;ku(I,!0);let R=()=>!T.signal.aborted&&s()&&P.isCurrent();n.commerce.refresh({signal:T.signal,cacheWrite:P,isCurrent:s,earliestYear:nw(n.daap),
confirmedEarliestYear:S,onProgress:(C,F)=>{R()&&vv(I,C,F)}}).then(async C=>{if(await S,!(!n.daap||!R()||C===n.commerceYears))return n.commerceYears=C,u()}).catch(()=>{}).finally(()=>{
n.commerceRequest===T&&(n.commerceRequest=void 0,ku(I))})},[t,n,s,u]),m=(0,qe.useCallback)(()=>{n.commerceRequest?.abort(),n.commerceRequest=void 0,ku(n.progressOwner,!0)},[n]),h=(0,qe.useCallback)(
(S,T)=>{Po()===Ze.Purchased&&(n.scrolling=T!=="idle",p())},[n,p]),g=(0,qe.useCallback)(S=>(n.refreshListeners.add(S),S(n.items!==void 0&&n.request!==void 0),()=>{n.refreshListeners.
delete(S)}),[n]),y=(0,qe.useCallback)(async()=>{if(!e||n.request||Po()!==Ze.Purchased||!s())return;let S=new qe.AbortController;n.request=S;let T=Promise.withResolvers(),P=()=>T.resolve(
void 0);S.signal.addEventListener("abort",P),typeof n.pending=="string"&&(n.pending=void 0),n.error&&(n.error="",i());try{let I=n.snapshotRead?void 0:await Promise.all([JP(e,t).catch(
()=>{}),n.commerce.read()]);if(S.signal.aborted||!s())return;if(I){let[M,D]=I;n.snapshotRead=!0,n.daap=M,n.commerceYears=D,await u()}if(S.signal.aborted||!s())return;n.items&&n.refreshListeners.
forEach(M=>M(!0));let R=uh(S.signal);f(T.promise);let C=await R;if(S.signal.aborted||!s())return;if(C.country!==t){m();return}let F=n.daap,O=C.apps;if(F&&await Thread.runInBackground(
()=>{O=kv(F,C.apps)}),S.signal.aborted||!s()||(n.loaded=!0,n.daap=O,T.resolve(nw(C.apps)),O===F))return;c(),await u()}catch(I){if(S.signal.aborted||!s()||(m(),n.daap&&n.items))return;
let R=Q(I,"\u65E0\u6CD5\u52A0\u8F7D\u8D2D\u4E70\u8BB0\u5F55\uFF0C\u8BF7\u91CD\u8BD5");if(!n.daap&&n.items){n.pending=R,p();return}n.daap||(n.pending=void 0),l(void 0,R)}finally{P(),
S.signal.removeEventListener("abort",P),n.request===S&&(n.request=void 0,n.refreshListeners.forEach(I=>I(!1)))}},[e,t,n,s,i,c,u,f,m,p,l]);(0,qe.useEffect)(()=>{n.mounted=!0;let S=()=>{
n.scrolling=!1;let R=n.request;R&&(n.request=void 0,R.abort(),n.refreshListeners.forEach(C=>C(!1)))},T=R=>{if(R!==Ze.Purchased){n.scrolling=!1;return}let C=n.items!==void 0;p(),!C&&
n.items&&n.request&&n.refreshListeners.forEach(F=>F(!0)),!n.loaded&&!n.error&&y()},P=K0(T),I=fd("purchased",()=>{S(),m(),clearTimeout(n.saveTimer),n.saveTimer=void 0,n.daap=void 0,
n.commerce=tw(e,t),n.commerceYears=void 0,n.dirtyDaap=!1,n.dirtyCommerce.clear(),n.pending=void 0,n.snapshotRead=!1,n.loaded=!1,n.cacheWrite=Bn("purchased"),l(),T(Po())});return T(
Po()),()=>{n.mounted=!1,P(),I(),S(),m(),a()}},[e,t,n,y,p,a,l,m]);let w=n.items??Nv,b=e?w.length?"ready":n.items?"empty":n.error?"error":"loading":"unauthenticated";return{items:w,status:b,
error:n.error,reload:y,onScrollPhaseChange:h,subscribeRefreshing:g,scheduleCacheWrite:c,progressOwner:n.progressOwner}}});var Lo,Lu,rw=A(()=>{Lo=require("scripting"),Lu=e=>{let[t,n]=(0,Lo.useState)(""),[r,o]=(0,Lo.useState)(""),[i,s]=(0,Lo.useState)(!1),a=(0,Lo.useCallback)(()=>{withAnimation(Animation.
smooth({duration:.3}),()=>o(""))},[]),c=(0,Lo.useMemo)(()=>({searchable:{value:t,onChanged:l=>{n(l),!l&&r&&a()},placement:"navigationBarDrawerAlwaysDisplay",prompt:e,presented:{value:i,
onChanged:l=>{s(l),l||(n(""),o(""))}}},onSubmit:{triggers:"search",action:()=>{withAnimation(()=>o(t.trim()))}}}),[t,r,e,i,a]);return{keyword:r,searchProps:c}}});function Vv(e){let{keyword:t,searchProps:n}=Lu(d("\u641C\u7D22\u540D\u79F0\u3001App ID \u6216\u7248\u672C")),r=(0,_v.useMemo)(()=>{let o=t.toLocaleLowerCase();return o?e.filter(i=>e_(
i,o)):e},[e,t]);return{keyword:t,searchProps:n,items:r}}var _v,e_,Uv=A(()=>{_v=require("scripting");rw();v();e_=(e,t)=>String(e.id??"").toLocaleLowerCase().includes(t)||String(e.name??
"").toLocaleLowerCase().includes(t)||String(e.bundleID??"").toLocaleLowerCase().includes(t)||String(e.version??"").toLocaleLowerCase().includes(t)});var qn,t_,Bv,n_,zv,Hv,r_,ow,Gv,Kv=A(()=>{qn=require("scripting");xs();so();Zc();t_=300,Bv=10,n_=(e,t)=>{let n=new Set;for(let r of e){if(!Number.isInteger(r)||r<0||r>=t)continue;let o=Math.
max(0,r-Bv),i=Math.min(t-1,r+Bv);for(let s=o;s<=i;s+=1)n.add(s)}return n},zv=e=>!e.name||!e.icon||!e.category||!e.price||e.size===void 0||e.commerceYear!==void 0&&e.lookupKind===void 0,
Hv=(e,t)=>{if(!t)return{};let n=e.commerceYear!==void 0;return Du(e,{name:t.name,icon:t.icon,category:t.category,size:t.size,price:t.price,averageUserRating:t.averageUserRating,userRatingCount:t.
userRatingCount,lookupKind:n?t.lookupKind:void 0,version:n?t.version:void 0})},r_=async(e,t,n,r)=>{let o=(await t).get(e.id);r.throwIfAborted();let i=Hv(e,o),s={...e,...i};if(n.completedLookups.
has(e.id)||!zv(s))return{patch:i,lookedUp:!1};let a=await eh(e.id,n.country,r).catch(()=>{}),c=!!a&&("id"in a||!!s.icon||e.commerceYear!==void 0);return{patch:{...i,...Hv(s,a)},lookedUp:c}},
ow=e=>{clearTimeout(e.debounce),e.debounce=void 0,e.requests.forEach(t=>t.abort()),e.requests.clear()},Gv=(e,t,n,r)=>{let o=(0,qn.useMemo)(()=>({country:n,requests:new Map,completedLookups:new Set}),
[t,n]),i=(0,qn.useRef)({scope:o,items:e,updateItem:r});i.current={scope:o,items:e,updateItem:r};let s=(0,qn.useCallback)(a=>{if(!(i.current.scope!==o||i.current.items!==e)){if(!o.country||
!a.length)return ow(o);clearTimeout(o.debounce),o.debounce=setTimeout(()=>{if(o.debounce=void 0,i.current.scope!==o||i.current.items!==e)return;let c=Array.from(n_(a,e.length),f=>e[f]),
l=new Set(c);o.requests.forEach((f,m)=>{l.has(m)||(f.abort(),o.requests.delete(m))});let p=c.filter(f=>zv(f)&&!o.requests.has(f));if(!p.length)return;let u=Qg(p.map(f=>f.id),o.country);
for(let f of p){let m=new qn.AbortController;o.requests.set(f,m),r_(f,u,o,m.signal).then(({patch:h,lookedUp:g})=>{m.signal.aborted||i.current.scope!==o||(g&&o.completedLookups.add(
f.id),i.current.updateItem(f,h))}).catch(()=>{}).finally(()=>{o.requests.get(f)===m&&o.requests.delete(f)})}},t_)}},[o,e]);return(0,qn.useEffect)(()=>{e.length||ow(o)},[o,e.length]),
(0,qn.useEffect)(()=>{let a=()=>{ow(o),o.completedLookups.clear()},c=fd("purchased",a);return()=>{c(),a()}},[o]),{onVisibilityChange:s}}});var ea,Wv,$v=A(()=>{ea=require("scripting");Zc();Wv=(e,t)=>{let n=(0,ea.useRef)(e),r=(0,ea.useRef)(new Map);n.current=e;let o=(0,ea.useCallback)((s,a)=>{if(!n.current.includes(s))return;
let c=r.current.get(s.id),l=Du(s,a);Object.keys(l).length&&(Object.assign(s,l),c?.forEach(p=>p()),t(s))},[t]),i=(0,ea.useCallback)((s,a)=>{let c=r.current.get(s)??new Set;return c.
add(a),r.current.set(s,c),()=>{c.delete(a),c.size||r.current.delete(s)}},[]);return{updateItem:o,registerUpdate:i}}});function qv(e){let t=new Map;return e.forEach((n,r)=>{let o=n.purchaseDate;if(!o||Number.isNaN(o.getTime()))return;let i=o.getFullYear(),s=o.getMonth()+1,a=`${i}-${s}`;t.has(a)||t.
set(a,{key:a,label:o.toLocaleDateString(Rt(),{year:"numeric",month:"long"}),index:r,appId:n.id})}),Array.from(t.values())}var jv=A(()=>{v()});function iw({language:e}={}){let{authState:t}=$n(),n=t.isLoggedIn?t.account:"",r=Nt(t.storeFront)??"",o=Ov(n,r),i=Wv(o.items,o.scheduleCacheWrite),s=Vv(o.items),a=o.status==="ready"?
s.items:[],c=Gv(a,n,r,i.updateItem),[l,p]=(0,Zr.useState)(null),[,u]=bi(),f=(0,Zr.useMemo)(()=>({platform:_e.IOS,country:r}),[r]),m=(0,Zr.useMemo)(()=>{let g=qv(a),y=new Set(g.map(
T=>T.appId)),w=new Map,b=new Map;return{cards:a.map((T,P)=>{let I=Sv(T);return b.set(I,P),y.has(T.id)&&w.set(T.id,I),createElement($y,{key:I,account:n,item:T,store:f,registerUpdate:i.
registerUpdate,onOpenHistory:p})}),cardIndexes:b,dateOptions:g,dateTargetKeys:w}},[e,n,a,f,i.registerUpdate]),h=l?{isPresented:!0,onChanged:g=>{g||p(null)},content:nu({id:l.id,name:l.
name,store:f,callback:(g,y)=>{u([g,f.platform,y])}})}:void 0;return createElement(Zr.NavigationStack,null,createElement(Zr.ZStack,{navigationTitle:d("\u5DF2\u8D2DAPP"),toolbarTitleDisplayMode:"\
automatic",overlay:{alignment:"bottom",content:createElement(ew,{owner:o.progressOwner,label:d("\u6B63\u5728\u540C\u6B65\u5386\u53F2\u8D2D\u4E70")})},sheet:h,toolbar:{topBarLeading:createElement(
$r,null),principal:createElement(Jy,{options:m.dateOptions,subscribeRefreshing:o.subscribeRefreshing}),topBarTrailing:createElement(Kc,null)},...s.searchProps},createElement(Bt,null),
createElement(Yy,{cards:m.cards,cardIndexes:m.cardIndexes,dateTargetKeys:m.dateTargetKeys,onVisibilityChange:c.onVisibilityChange,onScrollPhaseChange:o.onScrollPhaseChange,onRefresh:o.
reload}),o.status!=="ready"?createElement(Xy,{status:o.status,error:o.error,onRetry:o.reload}):s.keyword&&!m.cards.length?createElement(Au,{title:d("\u672A\u627E\u5230\u5DF2\u8D2D App")}):
null))}var Zr,Zv=A(()=>{Zr=require("scripting");ru();$c();zr();Eo();bn();Si();su();Ey();Av();Tv();Iv();Pv();Ev();Mv();Uv();Kv();$v();jv();Zc();v();jt()});function Xc({icon:e,tf:t=!1}){let n=Yc(e),r=(0,ta.useMemo)(()=>e&&!n?UIImage.fromBase64String(e):null,[e,n]),o={width:e?60:55,height:60},i=e?createElement(Ii,{iconUrl:n,localImage:r,
size:60,cornerRadius:16}):createElement(ta.Image,{systemName:"apple.logo",resizable:!0,frame:o,clipShape:{type:"rect",cornerRadius:16,style:"continuous"}});if(!t)return i;let{alignment:s,
content:a}=Bs("tf");return createElement(ta.ZStack,{alignment:s,frame:o},i,a)}var ta,Yc,Nu=A(()=>{ta=require("scripting");lu();Su();Yc=e=>e&&/^https?:\/\//i.test(e)?e:void 0});function sw({id:e,status:t,systemPauseLabel:n,installMode:r,errorMessage:o,dominantColors:i,shouldRefreshProgress:s}){let{downloaded:a,total:c}=Ip(e,t,100,s),l=(0,nt.useRef)(null),
p=(0,nt.useMemo)(()=>$s(i),[i]);if(l.current=t==="downloading"?i_(l.current,a,Date.now()):null,t==="systemPaused")return createElement(nt.Text,{...vi},n);if(t==="paused"&&!o)return createElement(
nt.Text,{...vi},d("\u5DF2\u6682\u505C"));if(t==="cancelled"&&r==="stream")return createElement(nt.Text,{...vi},d("\u5B89\u88C5\u5DF2\u53D6\u6D88"));if(t==="installing")return createElement(
nt.Text,{...vi},d("\u6B63\u5728\u5B89\u88C5"));let u=t==="interrupted"?Q(o,"\u5DF2\u4E2D\u65AD"):t==="failed"||t==="paused"?Q(o,"\u4E0B\u8F7D\u5931\u8D25"):void 0,f=`${Ep(a)} / ${c>
0?Ep(c):"\u2014"}`,m=`${Ep(l.current?.speed??0)}/s`;return createElement(nt.VStack,{alignment:"leading",spacing:3},createElement(nt.ProgressView,{title:d("\u4EFB\u52A1\u8FDB\u5EA6"),
value:c>0?a:0,total:c||1,progressViewStyle:"linear",label:createElement(nt.EmptyView,null),tint:p}),u?createElement(nt.Text,{...vi,foregroundStyle:"systemRed",truncationMode:"tail"},
u):createElement(nt.HStack,{spacing:4},createElement(nt.Text,{...vi,monospacedDigit:!0},f),createElement(nt.Spacer,null),createElement(nt.Text,{...vi,monospacedDigit:!0},m)))}var nt,
vi,o_,i_,Yv=A(()=>{nt=require("scripting");mr();bt();Dc();v();Se();vi={font:"footnote",foregroundStyle:"secondaryLabel",lineLimit:1},o_=1e3,i_=(e,t,n)=>{if(!e||t<e.bytes)return{time:n,
bytes:t,speed:0};let r=n-e.time;return r<=0||t===e.bytes||e.speed>0&&r<o_?e:{time:n,bytes:t,speed:(t-e.bytes)*1e3/r}}});var Yr,s_,a_,c_,l_,Ou,aw=A(()=>{Yr=require("scripting");mr();s_={light:(0,Yr.gradient)("linear",{colors:["rgba(255,255,255,0.71)","rgba(250,252,251,0.42)","rgba(246,250,249,0.24)"],
startPoint:"topLeading",endPoint:"bottomTrailing"}),dark:(0,Yr.gradient)("linear",{colors:["rgba(255,255,255,0.23)","rgba(255,255,255,0.15)","rgba(255,255,255,0.08)"],startPoint:"t\
opLeading",endPoint:"bottomTrailing"})},a_={light:(0,Yr.gradient)("linear",{colors:["rgba(255,255,255,0.94)","rgba(255,255,255,0.44)"],startPoint:"top",endPoint:"bottom"}),dark:(0,Yr.gradient)(
"linear",{colors:["rgba(255,255,255,0.40)","rgba(255,255,255,0.13)"],startPoint:"top",endPoint:"bottom"})},c_={light:(0,Yr.gradient)("linear",{colors:["rgba(255,255,255,0.23)","cle\
ar","rgba(50,65,70,0.06)"],startPoint:"topLeading",endPoint:"bottomTrailing"}),dark:(0,Yr.gradient)("linear",{colors:["rgba(255,255,255,0.14)","clear","rgba(10,16,23,0.08)"],startPoint:"\
topLeading",endPoint:"bottomTrailing"})},l_=Number.parseInt(Device.systemVersion,10)>=26&&typeof UIGlass<"u",Ou=(e,t)=>{let n=l_?UIGlass.regular():void 0,r=n?Hc(t):null,o=n&&{glass:r?
n.tint(IR(r,.04)):n,shape:"capsule"};return createElement(Yr.Capsule,{fill:o?c_:s_,stroke:o?void 0:{shapeStyle:a_,strokeStyle:{lineWidth:.75}},frame:{height:e},glassEffect:o,shadow:o?
void 0:{color:"rgba(14,22,28,0.19)",radius:3,y:2},allowsHitTesting:!1,accessibilityHidden:!0})}});function cw({dominantColors:e,action:t}){let n={light:Qv(RR(e),28,.39),dark:Qv(vR(e),255,.32)};return createElement(nn.Button,{action:t,buttonStyle:"borderless",accessibilityLabel:d(
"\u5B89\u88C5")},createElement(nn.HStack,{spacing:5,frame:{width:75,minHeight:44},contentShape:"rect",background:Ou(35,e)},Jv?createElement(nn.PathShape,{path:Jv,frame:Xv,fill:"cle\
ar",stroke:{shapeStyle:n,strokeStyle:{lineWidth:1.3,lineCap:"round",lineJoin:"round"}},accessibilityHidden:!0}):createElement(nn.Image,{systemName:"shippingbox",font:14,foregroundStyle:n,
frame:Xv,accessibilityHidden:!0}),createElement(nn.Text,{font:13,fontWeight:"semibold",foregroundStyle:n,lineLimit:1},d("\u5B89\u88C5"))))}var nn,Mu,Xv,Jv,Qv,eD=A(()=>{nn=require("scripting");
mr();v();aw();Mu=17,Xv={width:Mu,height:Mu},Jv=typeof nn.PathShape<"u"&&typeof nn.Path2D=="function"?new nn.Path2D(e=>{let t=[[[4,11.4],[4,16.8],[12,21],[20,16.8],[20,11.4]],[[12,21],
[12,13]],[[12,13],[8.5,15.2],[.9,11],[4,8],[12,12.1],[20,8],[23.1,11],[15.5,15.2],[12,13]],[[4,8],[8.2,5.6],[12,7.5],[15.8,5.6],[20,8]]];for(let n of t)e.addLines(n.map(([r,o])=>({
x:r*Mu/24,y:o*Mu/24})))}):void 0,Qv=(e,t,n)=>{if(!e)return"label";let[r,o,i]=[e.red,e.green,e.blue].map(s=>Math.round(t*(1-n)+s*255*n));return`rgba(${r},${o},${i},1)`}});function lw({item:e,dominantColors:t,onInstall:n,systemPauseLabel:r}){let{status:o,taskKey:i,installMode:s}=e;if(o==="completed")return createElement(cw,{dominantColors:t,action:()=>n(
e)});if(e.source==="file")return null;let a=o==="installing",c=o==="systemPaused",l=o==="fetching",p=o==="queued",u=o==="failed"||o==="interrupted",f=!p&&Nc(e),m=a?"hourglass":p?"c\
lock.fill":u?"arrow.clockwise":f?"play.fill":s==="stream"?"pause.fill":"stop.fill",h=a?d("\u6B63\u5728\u5B89\u88C5"):c?r:p?d("\u53D6\u6D88\u6392\u961F"):l?d("\u53D6\u6D88"):u?d("\u91CD\u8BD5"):
f?d("\u7EE7\u7EED"):s==="stream"?d("\u6682\u505C"):d("\u53D6\u6D88\u4E0B\u8F7D\u4EFB\u52A1"),g=$s(t,1,"systemBlue"),y=Transition.opacity();return createElement(Di.Button,{buttonStyle:"\
borderless",disabled:a||c,accessibilityLabel:h,action:()=>{a||c||Ae(i).status!==o||(HapticFeedback.mediumImpact(),l?Et.findTaskById(i)?.cancel():$p([e],f?"start":"pause"))}},createElement(
Di.ZStack,{frame:tD,background:Ou(tD.height,t),accessibilityHidden:!0,animation:{animation:Animation.smooth({duration:.2}),value:l?"fetching":m}},l?createElement(du,{key:"waiting",
transition:y},createElement(Di.Image,{systemName:"arrow.triangle.2.circlepath",font:16,renderingMode:"template",foregroundStyle:g})):createElement(Di.Image,{key:"status",systemName:m,
font:16,contentTransition:"symbolEffect",transition:y,foregroundStyle:p?"systemOrange":g})))}var Di,tD,nD=A(()=>{Di=require("scripting");bt();Ao();mr();dy();aw();eD();v();tD={width:44,
height:44}});function dw({devices:e}){let t=Aa.filter(n=>e.includes(n));return t.length?createElement(_u.HStack,{spacing:4,fixedSize:{horizontal:!0,vertical:!1},foregroundStyle:"secondaryLabel"},
t.map(n=>createElement(_u.Image,{key:n,systemName:rD[n].name,font:"caption",accessibilityLabel:rD[n].label}))):null}var _u,rD,oD=A(()=>{_u=require("scripting");$o();rD={iphone:{name:"\
iphone",label:"iPhone"},ipad:{name:"ipad",label:"iPad"},mac:{name:"laptopcomputer",label:"Mac"}}});function pw({item:e,labels:t,insets:n,onInstall:r,onDelete:o,onDecrypt:i,onExport:s,shouldRefreshProgress:a}){let c=e.status==="completed",l=Zs(q.appearance.appIconAccent?Yc(e.icon):
void 0);return(0,ct.useMemo)(()=>{let p=e.displayVersion&&`v${e.displayVersion}${e.buildNumber?` (${e.buildNumber})`:""}`,u=e.tf&&!e.tfEnvironment?.includes("default")?e.tfEnvironment:
void 0,f=c?Jt(e.size||bp(e.taskKey).total):"",m=l.length?createElement(qs,{colors:l,showsOutline:!1}):void 0;return createElement(ct.VStack,{...Vf,frame:d_,background:c?m:void 0,tag:e.
id,listRowInsets:n,listRowBackground:createElement(Fragment,null),listRowSeparator:"hidden",trailingSwipeActions:{actions:[createElement(ct.Button,{...Kr,key:"delete",systemImage:"\
trash",tint:"red",accessibilityLabel:t.delete,action:()=>o([e])}),...c?[createElement(ct.Button,{...Kr,key:"decrypt",systemImage:"lock.open",tint:"systemIndigo",accessibilityLabel:t.
decrypt,action:()=>i(e)}),createElement(ct.Button,{...Kr,key:"export",systemImage:"square.and.arrow.up",tint:{light:"rgba(0,0,0,0.04)",dark:"rgba(255,255,255,0.18)"},accessibilityLabel:t.
exportIPA,action:()=>s(e)})]:[]]}},createElement(ct.HStack,{padding:!0,spacing:12,background:c?void 0:m},createElement(Xc,{icon:e.icon,tf:e.tf}),createElement(ct.VStack,{alignment:"\
leading",spacing:4,frame:{maxWidth:"infinity",alignment:"leading"}},createElement(ct.HStack,{spacing:4},createElement(ct.Text,{font:"body",lineLimit:1,truncationMode:"tail"},e.name),
p?createElement(ct.Text,{...Vu},p):null,createElement(ct.Spacer,null)),c?u?.length?createElement(ct.HStack,{spacing:6},createElement(dw,{devices:u}),createElement(ct.Text,{...Vu},f)):
createElement(ct.Text,{...Vu},`${d("\u5B89\u88C5\u5305")} ${f}`):createElement(sw,{id:e.taskKey,status:e.status,installMode:e.installMode,systemPauseLabel:t.systemPaused,errorMessage:e.
errorMessage,dominantColors:l,shouldRefreshProgress:a}),e.accountEmail?createElement(ct.Text,{...Vu},d("\u8D26\u53F7"),e.accountEmail):null),createElement(lw,{item:e,dominantColors:l,
onInstall:r,systemPauseLabel:t.systemPaused})))},[e,t,n,r,o,i,s,l,c,a])}var ct,iD,d_,Vu,sD=A(()=>{ct=require("scripting");Re();mr();zs();bt();Ti();v();Dc();Nu();Yv();nD();oD();Nl();
iD=104,d_={...Vf.frame,minHeight:iD,maxHeight:iD},Vu={font:"footnote",foregroundStyle:"secondaryLabel",lineLimit:1,truncationMode:"tail"}});function aD({items:e,language:t}){let n=(0,Gt.useRef)(!1),r=(0,Gt.useRef)(new Set),o=(0,Gt.useRef)(new Map),[i,s]=(0,Gt.useState)(()=>e.value);(0,Gt.useEffect)(()=>{let c=l=>s(l);return e.
subscribe(c),e.value!==i&&c(e.value),()=>e.unsubscribe(c)},[e]);let a=(0,Gt.useMemo)(()=>{let c={total:i.length,downloading:0,completed:0,paused:0,queued:0,failed:0},l=new Map;for(let p of i){
let u=o.current.get(p.id);p.source==="task"&&(l.set(p.id,p.status),n.current||=p.status==="completed"&&u!==void 0&&u!=="completed"),p.status==="downloading"&&(c.downloading+=1),(p.
status==="paused"||p.status==="systemPaused"||p.status==="cancelled"&&p.installMode!=="stream")&&(c.paused+=1),p.status==="queued"&&(c.queued+=1),(p.status==="failed"||p.status==="\
interrupted")&&(c.failed+=1)}o.current=l;for(let p of i)p.status==="completed"&&(n.current||r.current.add(p.id),r.current.has(p.id)||(c.completed+=1));return c},[i]);return(0,Gt.useMemo)(
()=>createElement(Gt.VStack,{alignment:"leading",spacing:8},createElement(Ie,{font:p_,fontWeight:"regular",foregroundStyle:"label"},d("\u5E94\u7528\u5217\u8868")),createElement(Gt.HStack,
{spacing:6},!!a.total&&createElement(jr,{font:na,fontWeight:"medium"},d("\u5171 {0} \u9879",a.total)),a.downloading>0&&createElement(jr,{style:"info",showDot:!0,font:na,fontWeight:"\
medium",anim:"numericTextCountsUp"},`${d("\u4E0B\u8F7D\u4E2D")} `,a.downloading),a.completed>0&&createElement(jr,{style:"success",showDot:!0,font:na,fontWeight:"medium",anim:"numer\
icTextCountsUp"},`${d("\u5DF2\u5B8C\u6210")} `,a.completed),a.paused>0&&createElement(jr,{style:"teal",showDot:!0,font:na,fontWeight:"medium",anim:"numericTextCountsUp"},`${d("\u5DF2\u6682\u505C")}\
 `,a.paused),a.queued>0&&createElement(jr,{style:"warning",showDot:!0,font:na,fontWeight:"medium",anim:"numericTextCountsUp"},`${d("\u6392\u961F\u4E2D")} `,a.queued),a.failed>0&&createElement(
jr,{style:"error",showDot:!0,font:na,fontWeight:"medium",anim:"numericTextCountsUp"},`${d("\u5931\u8D25")} `,a.failed))),[t,a.total,a.downloading,a.completed,a.paused,a.queued,a.failed])}
var Gt,p_,na,cD=A(()=>{Gt=require("scripting");Xt();Js();v();p_=14,na=12});var lD,u_,dD,f_,pD,m_,uD,uw=A(()=>{lD=require("scripting");bt();u_=new Set(["fetching","downloading","installing","completed","cancelled","queued","failed","interrupted","paused","\
systemPaused"]),dD=e=>!!e.down?.id,f_=e=>Object.values(e).reduce((t,n)=>t+Number(dD(n)&&(n.status==="downloading"||n.status==="installing")),0),pD=()=>Le.useSelector(f_),m_=()=>{let e=[];
return t=>{let n=Object.values(t).filter(r=>dD(r)&&u_.has(r.status)&&!WC(r.down)).reverse();return(e.length!==n.length||n.some((r,o)=>r!==e[o]))&&(e=n),e}},uD=()=>{let[e]=(0,lD.useState)(
m_);return Le.useSelector(e)}});var At,mD,gD,g_,h_,fD,fw,y_,hD,yD=A(()=>{At=require("scripting");uw();bt();cr();An();ro();v();mD=e=>FileManager.existsSync(e)?FileManager.statSync(e).size:0,gD=e=>({zipPath:Ft(e.down),
ipaPath:e.localPath??ot(e.down)}),g_=(e,t)=>{let n=Object.keys(t);return n.length===Object.keys(e).length&&n.every(r=>{if(!Object.hasOwn(e,r))return!1;if(e[r]===t[r])return!0;if(r!==
"tfEnvironment")return!1;let o=t.tfEnvironment;return!!o&&o.length===e.tfEnvironment?.length&&o.every((i,s)=>i===e.tfEnvironment?.[s])})},h_=async(e,t)=>{let n=e.flatMap(i=>{if(i.down.
tf||i.status!=="completed")return[];let s=kt(i.down);if(Object.hasOwn(t,s))return[];let{ipaPath:a}=gD(i);return FileManager.existsSync(a)?[{id:s,ipaPath:a,down:i.down}]:[]});if(!n.
length)return{};let r=await Pc([...new Set(n.map(({id:i})=>i))]),o={};for(let{id:i,ipaPath:s,down:a}of n){let c=r[i];!c||!FileManager.existsSync(s)||(o[i]={name:c.name??a.name,path:s,
displayVersion:c.displayVersion??a.displayVersion??"",size:mD(s),icon:c.icon??a.icon,bundleId:c.bundleId??a.bundleId??"",fileName:`${i}.ipa`,accountEmail:c.accountEmail||a.accountEmail})}
return o},fD=e=>Object.fromEntries(Object.entries(e).filter(([,t])=>t.tf?t.fileStamp&&t.fileStamp===Ut(t.path):FileManager.existsSync(t.path))),fw=(e,t)=>{let n=new Map,r=e.map(p=>{
let u=p.down.installMode==="stream",f=p.status==="completed"&&!u,{ipaPath:m,zipPath:h}=u?{ipaPath:"",zipPath:void 0}:gD(p),g=p.down.tf&&f?KC(p.down):void 0;return g&&n.set(m,g),{task:p,
stream:u,completed:f,ipaPath:m,zipPath:h,publishedStamp:g}}),o=new Map,i=new Set,s=new Set;for(let p of Object.entries(t)){let[u,f]=p,m=n.get(f.path);if(f.tf&&m&&m!==f.fileStamp&&Ut(
f.path)!==f.fileStamp){s.add(u);continue}if(i.add(f.path),!f.tf)continue;let h=vr(f);h&&o.set(h,p)}let a=new Set,c=new Set,l=r.flatMap(({task:p,stream:u,completed:f,ipaPath:m,zipPath:h,
publishedStamp:g})=>{let y=kt(p.down),w=gt(p.down),b=(f?m:h)??"",S=p.down.tf?o.get(w):void 0,T=p.down.tf?S?.[1]:t[y],P=String(p.down.id),I={id:p.down.tf?w:y,appId:P,taskKey:w,appKey:y,
source:"task",name:p.down.name,displayVersion:p.down.displayVersion??"",buildNumber:p.down.tf?p.down.buildNumber:void 0,icon:p.down.icon,bundleId:p.down.bundleId??"",path:b,size:f?
T?.size??mD(b):0,fileStamp:g,fileName:`${y}.ipa`,status:p.status,errorMessage:p.errorMessage,zipPath:h,accountEmail:p.down.accountEmail,tf:p.down.tf,externalVersionId:p.down.externalVersionId,
tfEnvironment:p.down.tfEnvironment,...u?{installMode:"stream"}:{}};if(u)return[{...I,id:`install:${w}`,fileName:""}];if(!p.down.tf){let R=t[y];return R?.tf?p.status==="completed"?[]:
[I]:(a.add(y),[R?{...I,...R,accountEmail:R.accountEmail||I.accountEmail}:I])}return p.status==="completed"&&!S&&(!g||i.has(m)||g!==Ut(b))?[]:c.has(I.id)?[]:(c.add(I.id),S&&a.add(S[0]),
[p.status==="completed"&&S?{...I,...S[1],id:I.id,appId:P,tf:!0,tfAppId:P,icon:S[1].icon||I.icon,fileAppKey:S[0],accountEmail:S[1].accountEmail||I.accountEmail}:I])});for(let[p,u]of Object.
entries(t)){if(s.has(p))continue;let f=u.tf?vr(u)??`tf-file:${p}`:p;!a.has(p)&&!c.has(f)&&(c.add(f),l.push({id:f,appId:u.tfAppId??"",taskKey:"",appKey:p,source:"file",...u,status:"\
completed"}))}return l},y_=(e,t)=>{for(let n of e)if(!(n.tf||n.status!=="completed"||n.source!=="task")){if(Ae(n.taskKey).status==="deleted"){delete t[n.appKey];continue}Object.hasOwn(
t,n.appKey)||!FileManager.existsSync(n.path)||(t[n.appKey]={name:n.name,path:n.path,displayVersion:n.displayVersion,size:n.size,icon:n.icon,bundleId:n.bundleId,fileName:n.fileName,
accountEmail:n.accountEmail})}},hD=()=>{let e=uD(),[t]=(0,At.useState)(()=>UC()??{}),n=(0,At.useRef)(t),r=(0,At.useObservable)(()=>fw(e,n.current)),[o,i]=(0,At.useState)(!r.value.length),
s=(0,At.useRef)(0),a=(0,At.useRef)(!1),c=(0,At.useRef)(new Map),l=(0,At.useRef)(e);l.current=e;let p=(0,At.useCallback)(h=>{let g=r.value,y=new Map(g.map(P=>[P.id,P])),w=g.length!==
h.length,b=h.map(P=>{let I=y.get(P.id);return(!I||P.status==="completed"&&I.status!=="completed")&&(w=!0),I&&g_(I,P)?I:P});if(g.length===b.length&&b.every((P,I)=>P===g[I]))return;let S=b.
length===0,T=()=>{r.setValue(b),S!==(g.length===0)&&i(S)};w?withAnimation(T):T()},[r]),u=(0,At.useCallback)((h=!1)=>{h&&y_(r.value,n.current);let g=c.current;if(!g.size){p(fw(l.current,
n.current));return}let y=Object.fromEntries(Object.entries(n.current).filter(([w])=>!g.has(w)));p(fw(l.current.filter(w=>!g.has(kt(w.down))),y))},[r,p]),f=async()=>{let h=++s.current,
g=await gp(a.current?void 0:w=>{h===s.current&&(n.current=fD(w),u())});if(h!==s.current)return;let y=await h_(l.current,g);h===s.current&&(n.current=fD({...y,...g}),a.current=!0,u())},
m=(0,At.useCallback)((h,g=!1)=>{if(!g){for(let y of h)delete n.current[y];u();return}++s.current;for(let y of h)c.current.set(y,(c.current.get(y)??0)+1),delete n.current[y];return()=>{
++s.current;for(let y of h){let w=(c.current.get(y)??1)-1;w?c.current.set(y,w):c.current.delete(y),delete n.current[y]}}},[u]);return(0,At.useEffect)(()=>{let h=()=>f().catch(y=>console.
error(d("\u626B\u63CF\u5B89\u88C5\u5305\u5931\u8D25"),y)),g=LC(h);return h(),()=>{++s.current,g()}},[]),(0,At.useEffect)(()=>{u(!0)},[e,u]),{items:r,isEmpty:o,removeDerivedAppFiles:m}}});var Xr,Uu=A(()=>{Xr={run:(e,t)=>{}}});var Bu,mw=A(()=>{pn();Bu=Ge((e,t)=>({target:t}),{target:""})});var Hu,wD,SD=A(()=>{Hu=require("scripting");v();Se();wD=e=>{let[t,n]=(0,Hu.useState)({});return(0,Hu.useEffect)(()=>{let r=!0,o=()=>r&&!e.signal.aborted;return e.run(i=>{if(o())switch(i.
kind){case"phase":case"progress":n(s=>({...s,[i.value.phase]:i.value}));break;case"completed":n(s=>({...s,result:{status:"complete"}}));break;case"failed":{console.error(d("RSD\uFF1A\u5B89\u88C5\u672A\
\u5B8C\u6210"),i.error);let s=xl(i.error);n(a=>({...a,result:{status:"failed",message:s}}));break}}}).catch(()=>{}),()=>{r=!1,e.close()}},[e]),t}});function hw({item:e,complete:t,width:n,centerY:r}){let o=t?"center":"leading",i=[e.displayVersion&&d("\u7248\u672C {0}",e.displayVersion),`IPA ${Jt(e.size)}`].filter(Boolean).join(
" \xB7 ");return createElement(wr.ZStack,{frame:{width:n,alignment:o},padding:{top:t?Math.max(0,r-bD):0,bottom:t?bD*(gw-1):0},animation:{animation:Animation.smooth({duration:.76}),
value:t}},createElement(wr.HStack,{spacing:12,frame:{maxWidth:Math.min(n/gw,360),alignment:o},scaleEffect:t?gw:1},createElement(wr.ZStack,{accessibilityHidden:!0},createElement(Xc,
{icon:e.icon})),createElement(wr.VStack,{alignment:"leading",spacing:4},createElement(wr.Text,{font:"headline",foregroundStyle:"label",lineLimit:1,accessibilityAddTraits:["isHeader"]},
e.name),createElement(wr.Text,{font:"caption",foregroundStyle:"secondaryLabel"},i))))}var wr,bD,gw,AD=A(()=>{wr=require("scripting");bo();Nu();v();bD=30,gw=1.25});function yw({appName:e,state:t,accentIconUrl:n}){let r=Zs(n),o=r.length?$s(r):"systemBlue",{upload:i,install:s,result:a}=t,c=a?.status==="complete",[l,p]=(0,lt.useState)("progress");
if((0,lt.useEffect)(()=>{if(!c)return;let S=!0,T=()=>{S&&p("centered")};return withAnimation(Animation.easeOut(.22),()=>{S&&p("label")}).then(T,T),()=>{S=!1}},[c]),a?.status==="fai\
led")return createElement(lt.Text,{font:"subheadline",foregroundStyle:"systemRed"},xl(a.message));let u=i&&i.total>0?i:void 0,f=s?d("\u6B63\u5728\u5B89\u88C5"):i?d("\u6B63\u5728\u4E0A\u4F20 IPA"):
d("\u6B63\u5728\u51C6\u5907\u8FDE\u63A5"),m=s?s.percent:u?Math.min(100,u.transferred/u.total*100):void 0,h=s?.status==="VerifyingApplication"?d("\u6B63\u5728\u9A8C\u8BC1"):void 0,g=s?
m===void 0?h??d("\u7B49\u5F85\u8BBE\u5907\u66F4\u65B0"):`${Math.round(m)}%`:u?`${Jt(u.transferred)} / ${Jt(u.total)}`:void 0,y=!s&&!c&&u?.bytesPerSecond&&u.transferred<u.total?`${Jt(
u.bytesPerSecond)}/s`:void 0,w=l==="centered",b=l!=="progress";return createElement(lt.VStack,{spacing:6},createElement(lt.HStack,{spacing:8,frame:{minHeight:22,maxWidth:"infinity"},
animation:{animation:Animation.smooth({duration:.54}),value:w}},createElement(lt.HStack,{frame:{maxWidth:"infinity",alignment:w?"center":"leading"}},createElement(lt.HStack,{spacing:6,
padding:b?{horizontal:10,vertical:5}:void 0,background:b?{style:"tertiarySystemFill",shape:"capsule"}:void 0,accessibilityElement:"combine",accessibilityLabel:b?d("{0} \u5B89\u88C5\u5B8C\u6210",
e):void 0},b?createElement(lt.Image,{systemName:"checkmark",font:"caption",fontWeight:"semibold",foregroundStyle:w_,accessibilityHidden:!0}):null,createElement(lt.Text,{font:b?"cap\
tion":"subheadline",fontWeight:"semibold",foregroundStyle:"label",contentTransition:"opacity"},b?d("\u5B89\u88C5\u5B8C\u6210"):f))),!w&&g?createElement(lt.Text,{font:"caption",foregroundStyle:"\
secondaryLabel",monospacedDigit:!0,opacity:c?0:1,accessibilityHidden:c,animation:{animation:Animation.easeOut(.22),value:c}},g):null),createElement(lt.ProgressView,{value:m,total:100,
label:createElement(lt.EmptyView,null),progressViewStyle:"linear",tint:o,accessibilityLabel:f,accessibilityValue:y?d("{0}\uFF0C\u4E0A\u4F20\u901F\u5EA6 {1}",g,y):g,accessibilityHidden:c,
scaleEffect:{x:c?.02:1,y:1,anchor:"center"},opacity:c?0:1,animation:{animation:Animation.easeIn(.68),value:c}}),y?createElement(lt.Text,{font:"caption",foregroundStyle:"secondaryLa\
bel",monospacedDigit:!0,frame:{maxWidth:"infinity",alignment:"trailing"},accessibilityHidden:!0},y):null)}var lt,w_,TD=A(()=>{lt=require("scripting");mr();Ti();bo();v();Se();w_={light:"\
#1F7A35",dark:"systemGreen"}});function b_({item:e,state:t}){let n=q.appearance.appIconAccent?Yc(e.icon):void 0;return createElement(ra.GeometryReader,{presentationDetents:[220,"large"],presentationDragIndicator:"\
visible"},r=>createElement(ra.ScrollView,null,createElement(ra.VStack,{alignment:"leading",spacing:12,frame:{maxWidth:"infinity",alignment:"leading"},padding:{top:ID,horizontal:PD,
bottom:16}},createElement(hw,{item:e,complete:t.result?.status==="complete",width:Math.max(0,r.size.width-2*PD),centerY:Math.max(54,r.size.height/2-ID-S_)}),createElement(yw,{appName:e.
name,state:t,accentIconUrl:n}))))}function ww({item:e,request:t}){let n=wD(t);return createElement(b_,{item:e,state:n})}var ra,ID,PD,S_,CD=A(()=>{ra=require("scripting");Re();SD();
AD();TD();Nu();ID=24,PD=24,S_=14});function Sw({presentation:e}){let t=e.useSelector(A_);return createElement(RD.Rectangle,{fill:"clear",frame:T_,sheet:t?{isPresented:t.presented,onChanged:n=>{n||t.request.close()},
content:createElement(ww,{item:t.item,request:t.request})}:void 0})}var RD,vD,A_,T_,bw=A(()=>{RD=require("scripting");pn();CD();vD=()=>Ge((e,t)=>({active:t}),{active:null}),A_=e=>e.
active,T_={width:0,height:0}});var I_,DD,ED=A(()=>{v();Pp();kc();Op();I_=({resource:e,path:t,error:n})=>{switch(e){case"session":console.warn(d("RSD\uFF1A\u5173\u95ED\u4F1A\u8BDD\u5931\u8D25"),n);break;case"afc":
console.warn(d("RSD\uFF1A\u5173\u95ED AFC \u5931\u8D25"),n);break;case"staging":console.warn(d("RSD\uFF1A\u6E05\u7406\u6682\u5B58 IPA \u5931\u8D25"),t,n);break}},DD=async(e,t,n)=>{
let{path:r}=e;if(!r.startsWith("/")||!r.toLowerCase().endsWith(".ipa"))throw new Error(d("\u672A\u627E\u5230\u6709\u6548\u7684 IPA \u6587\u4EF6"));t.throwIfAborted();let o=await y0(
e,t,I_);if(o==="blocked")return!0;if(!o)return!1;let i,s=a=>{if(i)return i;let c=new yo;c.subscribe(a);let l;return i=o.run(p=>{let u=p.phase!==l?.phase||p.phase==="install"&&l.phase===
"install"&&p.status!==l.status;if(l=p,!u)return c.progress(p);c.publish({kind:"phase",value:p})}).then(p=>{switch(p.kind){case"complete":c.publish({kind:"completed"}),Np();return;case"\
emptyUpload":throw new Error(d("IPA \u4E0A\u4F20\u4E3A\u7A7A\uFF0C\u672A\u63D0\u4EA4\u5B89\u88C5"));case"rejected":throw new Error(`${p.code}\uFF1A${p.description??d("\u7CFB\u7EDF\u62D2\u7EDD\u5B89\u88C5")}`);case"\
unknown":throw console.warn(d("RSD\uFF1A\u5B89\u88C5\u7ED3\u679C\u672A\u77E5\uFF0C\u4FDD\u7559\u6682\u5B58\u4E14\u4E0D\u56DE\u9000"),p.stagingPath,p.cause),new Error(d("\u5B89\u88C5\u7ED3\u679C\u672A\u77E5\uFF0C\u8BF7\u5148\u68C0\u67E5\
\u4E3B\u5C4F\u5E55\uFF0C\u4E0D\u8981\u91CD\u590D\u63D0\u4EA4\u3002"),{cause:p.cause})}}).catch(p=>{let u=t.aborted&&(p===t.reason||p?.name==="AbortError");throw c.publish(u?{kind:"\
cancelled"}:{kind:"failed",error:p}),p}).finally(o.close),i};try{return t.throwIfAborted(),await n(s),!0}finally{i?await i.catch(()=>{}):await o.close()}}});var P_,xD,Aw=A(()=>{Re();ED();v();Op();P_=e=>{let t=encodeURIComponent(`name=${e.name}&bundleId=${e.bundleId}&displayVersion=${e.displayVersion}&fileName=${e.fileName}`),n=q.install.
plistServer?.trim()||Sn.install.plistServer;return Safari.openURL(`itms-services://?action=download-manifest&url=${n}?${t}`)},xD=async(e,t,n)=>{q.install.method==="loopback"&&await DD(
e,t,n)||(t.throwIfAborted(),await P_(e)||console.warn(d("\u5B89\u88C5\uFF1A\u65E0\u6CD5\u6253\u5F00 itms-services"),e.fileName))}});var Jr,kD,FD=A(()=>{Jr=require("scripting");Co();v();Se();Aw();cr();bw();kD=e=>{let t=(0,Jr.useRef)(!1),n=(0,Jr.useMemo)(vD,[]),r=(0,Jr.useCallback)(i=>!i.tf||i.fileStamp&&i.fileStamp===
Ut(i.path)?!0:(e("error",d("IPA \u6587\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u4E0B\u8F7D\u5217\u8868")),Vt(),!1),[e]),o=(0,Jr.useCallback)(i=>{if(t.current||!r(i)||!en())
return;t.current=!0;let s=new Jr.AbortController;xD(i,s.signal,a=>new Promise(c=>{let l={run:a,signal:s.signal,close:()=>{s.signal.aborted||(s.abort(),n.dispatchState({item:i,request:l,
presented:!1}),c())}};n.dispatchState({item:i,request:l,presented:!0})})).catch(a=>{s.signal.aborted||(console.error(d("\u5B89\u88C5\uFF1A\u542F\u52A8\u5931\u8D25"),a),e("error",Q(
a,"\u5B89\u88C5\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5")))}).finally(()=>{n.dispatchState(null),t.current=!1})},[r,n,e]);return{checkTFPackage:r,onInstall:o,installPresentation:n}}});function zu({systemImage:e,label:t,action:n}){return createElement(un.Button,{title:"",systemImage:e,accessibilityLabel:t,action:n})}var un,C_,LD,ND=A(()=>{un=require("scripting");
Ao();Re();cr();$c();v();Se();Uu();C_=async()=>{try{let e=await DocumentPicker.pickFiles({allowsMultipleSelection:!0});if(!e?.length)return;let t=un.Path.join(FileManager.documentsDirectory,
q.file.folder);await FileManager.createDirectory(t,!0);let n=e.filter(r=>r.endsWith(".ipa"));for(let r of n)await FileManager.copyFile(r,un.Path.join(t,un.Path.basename(r)));Vt()}catch(e){
Xr.run("error",Q(e,"\u65E0\u6CD5\u5BFC\u5165 IPA\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u540E\u91CD\u8BD5"))}},LD=({editing:e,selected:t,allSelected:n,setEditing:r,toggleSelection:o,deleteSelected:i})=>{
let s=t.length,a=t.some(l=>l.status==="downloading"||l.status==="queued")?"pause":"start",c=a==="pause"||t.some(Nc);return{cancellationAction:e?s?createElement(un.HStack,{spacing:15},
createElement(un.Button,{title:"",contentTransition:"symbolEffect",systemImage:a==="pause"?"stop":"play",disabled:!c,accessibilityLabel:a==="pause"?d("\u6682\u505C\u9009\u4E2D\u7684\u4E0B\u8F7D"):
d("\u5F00\u59CB\u9009\u4E2D\u7684\u4E0B\u8F7D"),action:()=>{if(c)return $p(t,a),r(!1)}}),createElement(zu,{systemImage:"trash",label:d("\u5220\u9664"),action:i})):void 0:createElement(
$r,null),topBarLeading:e?createElement(un.Button,{accessibilityLabel:n?d("\u53D6\u6D88\u5168\u9009"):d("\u5168\u9009"),action:o},createElement(un.Image,{scaleEffect:1.1,contentTransition:"\
symbolEffect",systemName:s?`${s}.circle`:"checkmark.circle",renderingMode:"template",foregroundStyle:s?"label":"lightGray"})):void 0,primaryAction:e?createElement(zu,{systemImage:"\
xmark",label:d("\u9000\u51FA\u7F16\u8F91"),action:()=>r(!1)}):void 0,topBarTrailing:e?void 0:createElement(un.HStack,{spacing:15},createElement(zu,{systemImage:"folder.badge.plus",
label:d("\u5BFC\u5165 IPA"),action:C_}),createElement(zu,{systemImage:"ellipsis",label:d("\u7F16\u8F91\u4E0B\u8F7D"),action:()=>r(!0)}))}}});var No,OD,MD=A(()=>{No=require("scripting");v();Ao();ND();OD=({items:e,removeDerivedAppFiles:t},n)=>{let r=(0,No.useObservable)(()=>EditMode.inactive()),o=(0,No.useObservable)([]),
i=r.value.isEditing,s=i?e.value:void 0,a=i?o.value:void 0,c=(0,No.useCallback)(u=>withAnimation(()=>{r.value.isEditing!==u&&(r.setValue(u?EditMode.active():EditMode.inactive()),!u&&
o.value.length&&o.setValue([]))}),[r,o]),l=(0,No.useCallback)(async u=>{let f=u.length;!f||await Dialog.actionSheet({title:f>1?d("\u6279\u91CF\u5220\u9664"):d("\u786E\u8BA4\u5220\u9664"),
message:f>1?d("\u786E\u5B9A\u5220\u9664 {0} \u9879\u5417\uFF1F\u5220\u9664\u540E\u65E0\u6CD5\u6062\u590D\u3002",f):d("\u5220\u9664\u540E\u65E0\u6CD5\u6062\u590D\uFF0C\u662F\u5426\u7EE7\u7EED\uFF1F"),
cancelButton:!1,actions:[{label:d("\u53D6\u6D88")},{label:d("\u5220\u9664"),destructive:!0}]})!==1||(r.value.isEditing&&await c(!1),await Wp(u,t))},[r,c,t]),p=(0,No.useMemo)(()=>{let u=new Set(
a),f=u.size?s?.filter(h=>u.has(h.id))??[]:[],m=f.length>0&&f.length===s?.length;return LD({editing:i,selected:f,allSelected:m,setEditing:c,toggleSelection:()=>o.setValue(m?[]:e.value.
map(h=>h.id)),deleteSelected:()=>l(f)})},[i,s,a,c,o,e,l,n]);return{editMode:r,selectedIds:o,deleteItems:l,toolbar:p}}});function Tw({language:e}={}){let t=Device.isiPhone&&!Device.isiOSAppOnMac,{toastConfig:n,showToast:r}=wi(),o=hD(),{items:i,isEmpty:s}=o,{editMode:a,selectedIds:c,deleteItems:l,toolbar:p}=OD(
o,e),[{target:u},f]=Bu(),m=(0,Oe.useRef)(null),h=(0,Oe.useRef)(!1),g=(0,Oe.useCallback)((C,F)=>{h.current=F!=="idle"},[]),y=(0,Oe.useCallback)(()=>!h.current,[]),w=u?i.value.find(C=>C.
id===u||C.status==="completed"&&C.path===u)?.id:void 0;(0,Oe.useEffect)(()=>{if(!w)return;let C=setTimeout(()=>{m.current&&(m.current.scrollTo(w,"center"),f(""))},0);return()=>clearTimeout(
C)},[w]);let{checkTFPackage:b,onInstall:S,installPresentation:T}=kD(r),P=(0,Oe.useCallback)(async C=>{if(!b(C))return;let F=C.path;try{if(!FileManager.existsSync(F)){r("error",d("I\
PA \u6587\u4EF6\u4E0D\u5B58\u5728\uFF0C\u8BF7\u5237\u65B0\u4E0B\u8F7D\u5217\u8868"));return}(await ScriptSession.call({name:"FairDecrypt",message:{command:"open",ipa:F}}))?.opened||
r("error",d("\u65E0\u6CD5\u6253\u5F00\u89E3\u5BC6\u8BE6\u60C5\uFF0C\u8BF7\u91CD\u8BD5"))}catch(O){if(O?.code==="SCRIPT_SESSION_SCRIPT_NOT_FOUND"){let D=Oe.Script.createImportScriptsURLScheme(
["https://raw.githubusercontent.com/Yswag/Scripting/refs/heads/dist/FairDecrypt.scripting"]);await Safari.openURL(D).catch(()=>!1)||r("error",d("\u65E0\u6CD5\u6253\u5F00 FairDecrypt \u5B89\u88C5\u94FE\u63A5\uFF0C\u8BF7\u91CD\u8BD5"));
return}r("error",Q(O,"\u65E0\u6CD5\u6253\u5F00\u89E3\u5BC6\u8BE6\u60C5\uFF0C\u8BF7\u91CD\u8BD5"))}},[b,r]),I=(0,Oe.useCallback)(async C=>{if(!b(C))return;let F=C.path;try{if(!FileManager.
existsSync(F)){r("error",d("IPA \u6587\u4EF6\u4E0D\u5B58\u5728\uFF0C\u8BF7\u5237\u65B0\u4E0B\u8F7D\u5217\u8868"));return}await ShareSheet.present([F])}catch(O){console.error(d("\u5BFC\u51FA\u5931\
\u8D25\uFF0C\u8BF7\u91CD\u8BD5"),O),r("error",Q(O,"\u5BFC\u51FA\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"))}},[b,r]);Xr.run=r;let R=(0,Oe.useMemo)(()=>{let C={delete:d("\u5220\u9664"),decrypt:d(
"\u6253\u5F00\u89E3\u5BC6\u8BE6\u60C5"),exportIPA:d("\u5BFC\u51FA IPA"),systemPaused:d("\u8BF7\u5728\u4E3B\u5C4F\u5E55\u7EE7\u7EED")},F=createElement(Oe.List,{selection:c,environments:{
editMode:a},listStyle:"plain",scrollContentBackground:"hidden",listRowSpacing:t?0:-15,listRowSeparator:"hidden",onScrollPhaseChange:g},createElement(Oe.Section,{hidden:s,header:createElement(
aD,{items:i,language:e})},createElement(Oe.ForEach,{data:i,builder:O=>createElement(pw,{key:O.id,item:O,labels:C,insets:t?R_:void 0,onInstall:S,onDelete:l,onDecrypt:P,onExport:I,shouldRefreshProgress:y})})));
return createElement(Oe.ScrollViewReader,null,O=>(m.current=O,F))},[i,s,e,t,c,a,S,l,P,I,g,y]);return(0,Oe.useMemo)(()=>createElement(Oe.NavigationStack,null,createElement(Oe.ZStack,
{navigationTitle:d("APP\u4E0B\u8F7D\u7BA1\u7406"),overlay:s?createElement(Ht,{systemImage:"arrow.down.circle",title:d("\u4E0B\u8F7D\u7684 App \u4F1A\u663E\u793A\u5728\u8FD9\u91CC")}):
void 0,toolbar:p,toast:n},createElement(Bt,null),R,createElement(Sw,{presentation:T}))),[e,s,p,n,R,T])}var Oe,R_,_D=A(()=>{Oe=require("scripting");zr();sD();cD();yD();ay();Uu();mw();
Eo();bw();FD();MD();v();Se();R_={top:15,leading:16,bottom:0,trailing:16}});var Jc,v_,Iw,Pw,Cw,VD=A(()=>{Jc=e=>({colors:e,startPoint:"topLeading",endPoint:"bottomTrailing"}),v_={ice:{light:["#EDF7FF","#C7E0F5","#E4F0FB","#BBD3E9"],dark:["#3E5D7D","#2E4B6A",
"#3E6082","#253C57"]},violet:{light:["#F3EFFB","#DCD1ED","#EEE7F8","#D7CCE9"],dark:["#5B4C75","#46365F","#554670","#382B50"]},mint:{light:["#ECF8F3","#C9E6D9","#E3F2EB","#BDDACD"],
dark:["#3B6258","#2C5148","#365E52","#233D36"]},sand:{light:["#FFF7E7","#EBDABD","#F7EDDA","#E5D1B0"],dark:["#64523A","#513E2A","#604A31","#423222"]},rose:{light:["#FCF0F3","#ECCFD\
9","#F5E1E9","#E8C9D6"],dark:["#6A485A","#553649","#634054","#472E3D"]},pearl:{light:["#F6F8FA","#DDE2E7","#ECF0F3","#CCD4DC"],dark:["#535D6A","#424B57","#4E5967","#333B46"]}},Iw=(e,t)=>Jc(
v_[e][t?"dark":"light"]),Pw={light:Jc(["rgba(255,255,255,0.58)","rgba(255,255,255,0.18)","clear","rgba(54,77,120,0.07)"]),dark:Jc(["rgba(237,247,255,0.09)","rgba(223,241,255,0.07)",
"clear","rgba(4,10,23,0.16)"])},Cw={light:Jc(["rgba(255,255,255,0.98)","rgba(255,255,255,0.58)","rgba(79,101,129,0.31)"]),dark:Jc(["rgba(215,237,255,0.83)","rgba(184,214,248,0.52)",
"rgba(149,183,223,0.28)"])}});var Qc,Sr,Oo,UD,Gu=A(()=>{Qc={type:"rect",cornerRadius:20,style:"continuous"},Sr=44,Oo=(e,t,n)=>Math.max(t,Math.min(n,e)),UD=(e,t,n,r)=>{let o=e<520,i=r?25:0,s=o?2:12,a=o?3/4:1.81,
c=o?n?.7:.72:.64,l=o?n?.76:.7:n?.86:.68,p=Math.max(0,e-2*(Sr+6+6)),u=Math.min(e*l,n?480:450,p),f=u/a,m=o&&!n,h=o?m?16:36:24,g=n?0:Sr,y=m?72:18,w=f+h+g+y,b=f*(m?.12:.24),S=f*c,T=Math.
max(s,t*(o?.17:.2)),P=Oo(t-T-w,b,S),I=o?Math.max(0,Math.min(104,T-s,S-P)-5):0,R=Math.max(0,P+I-i),C=m?Math.min(g,f-R):0,F=(o||r?T-I:Math.min(T,112))+i,O=R+C,M=Math.min(4,r?f:O),D=r?
f/2:O-M,k=M+D,N=r?R-k:-C,z=-h-g/2-Math.min(8,D/2),x=r&&m&&D>0?Math.min(N,z):N,V=f+k;return{portrait:o,cardWidth:u,cardHeight:f,reflectionHeight:D,reflectionGap:M,pairHeight:V,topInset:F,
trackPadding:h,pagerSpacing:n?0:x||0,actionsOffset:(u+Sr)/2+6,distance:u*(o?.85:.83)}}});function x_({width:e,height:t,dark:n}){let r=E_[n?"dark":"light"];return createElement(de.ZStack,{rotationEffect:-32,offset:{x:e*.37,y:-t*.15}},createElement(de.Ellipse,{frame:{width:e*
1.04,height:t*.5},stroke:{shapeStyle:r,strokeStyle:{lineWidth:1}}}),createElement(de.Ellipse,{frame:{width:e*.85,height:t*.41},stroke:{shapeStyle:r,strokeStyle:{lineWidth:1}},opacity:.72}),
createElement(de.Ellipse,{frame:{width:e*.66,height:t*.32},stroke:{shapeStyle:r,strokeStyle:{lineWidth:1}},opacity:.46}))}function k_({color:e,portrait:t,width:n,height:r,dark:o}){
return createElement(de.ZStack,{animation:{value:o,animation:D_},colorMultiply:o?"#E9ECF1":void 0},createElement(de.RoundedRectangle,{cornerRadius:ia,fill:Iw(e,!1)}),t?createElement(
de.RoundedRectangle,{cornerRadius:ia,fill:Pw.light}):null,createElement(de.ZStack,{opacity:o?1:0},createElement(de.RoundedRectangle,{cornerRadius:ia,fill:Iw(e,!0)}),t?createElement(
de.RoundedRectangle,{cornerRadius:ia,fill:Pw.dark}):null),t?createElement(x_,{width:n,height:r,dark:o}):null,createElement(de.RoundedRectangle,{cornerRadius:ia-oa/2,padding:oa/2,stroke:{
shapeStyle:Cw.light,strokeStyle:{lineWidth:oa}},opacity:o?0:1}),createElement(de.RoundedRectangle,{cornerRadius:ia-oa/2,padding:oa/2,stroke:{shapeStyle:Cw.dark,strokeStyle:{lineWidth:oa}},
opacity:o?1:0}))}function vw({account:e,width:t,height:n,portrait:r,single:o,active:i,dark:s,showsIdentity:a=!0}){let{account:c,username:l,storeFront:p,cardColor:u}=e,f=l&&l!==c?l:
"",m=Rw(p),h=s?"#F3F7FB":"#202F3C",g=s?"#E3F1FA":"#324B61",y=s?"#D8E5F0":"#3E5367",w=a?1:0,b=(f||c.split("@",1)[0]).trim().split(/\s+/).slice(0,2).map(O=>Array.from(O)[0]??"").join(
"").toUpperCase(),S=Math.round(n*.48),T=s?"rgba(226,242,253,0.18)":"rgba(255,255,255,0.57)",P=t*(r&&o?.27:.215),I=P*.31,R=createElement(de.Text,{font:m?16:"caption",fontWeight:"sem\
ibold",kerning:m?1.4:void 0,lineLimit:1},m||d("\u5730\u533A\u672A\u77E5")),C=i?createElement(de.HStack,{spacing:5},createElement(de.Image,{systemName:"checkmark",font:10,fontWeight:"\
semibold"}),createElement(de.Text,{font:r?"caption":"caption2",fontWeight:r?"semibold":"medium",lineLimit:1},d("\u5F53\u524D\u8D26\u53F7"))):null,F=createElement(de.VStack,{alignment:"\
leading",spacing:5,layoutPriority:1,opacity:w},f?createElement(de.Text,{font:o?"title":"title2",fontWeight:"semibold",foregroundStyle:h,lineLimit:1},f):null,createElement(de.Text,{
font:f?"subheadline":"headline",foregroundStyle:f?y:h,lineLimit:1,truncationMode:"middle"},c));return createElement(de.ZStack,{frame:{width:t,height:n},clipShape:Qc,allowsHitTesting:!1,
accessibilityHidden:!0},createElement(k_,{color:u,portrait:r,width:t,height:n,dark:s}),createElement(de.VStack,{alignment:"leading",spacing:0,padding:r?t*.067:26},createElement(de.HStack,
{spacing:10,foregroundStyle:g,frame:{height:20},opacity:w},r?C:R,createElement(de.Spacer,{minLength:4}),r?R:C),createElement(de.Spacer,{minLength:8}),r?createElement(de.VStack,{alignment:"\
leading",spacing:t*.052},createElement(de.ZStack,{frame:{width:P,height:P}},createElement(de.RoundedRectangle,{cornerRadius:I,fill:s?"rgba(225,240,255,0.09)":"rgba(255,255,255,0.19\
)"}),createElement(de.RoundedRectangle,{cornerRadius:I-.5,padding:.5,stroke:{shapeStyle:s?"rgba(206,231,255,0.32)":"rgba(255,255,255,0.60)",strokeStyle:{lineWidth:1}}}),createElement(
de.Text,{font:P*.32,fontWeight:"semibold",foregroundStyle:g,lineLimit:1,opacity:w},b)),F):createElement(de.HStack,{alignment:"bottom",spacing:10},F,createElement(de.Spacer,{minLength:0}),
createElement(de.Text,{font:S,fontWeight:"light",foregroundStyle:T,lineLimit:1,kerning:-S*.072,fixedSize:{horizontal:!0,vertical:!1}},b)),r?createElement(de.Spacer,{minLength:8}):null,
r?createElement(de.Capsule,{fill:g,opacity:.25,frame:{width:t*.14,height:t*.009}}):null))}var de,D_,oa,ia,E_,Rw,BD=A(()=>{de=require("scripting");jt();v();VD();Gu();D_=Animation.smooth(
{duration:.26}),oa=1,ia=Qc.cornerRadius,E_={light:{colors:["rgba(255,255,255,0.05)","rgba(255,255,255,0.69)","rgba(66,91,122,0.18)","clear"],startPoint:"topTrailing",endPoint:"bott\
omLeading"},dark:{colors:["rgba(209,228,255,0.04)","rgba(219,235,255,0.42)","rgba(210,232,255,0.17)","clear"],startPoint:"topTrailing",endPoint:"bottomLeading"}},Rw=e=>Nt(e.split("\
-",1)[0])??""});function zD({locked:e,drag:t,motion:n,onLogin:r,onDelete:o}){let i=n.value,s=t!==null||i!=="idle",a=i==="turning",c=t===null?Number(a):Math.min(Math.abs(t),1),l=e||s;return createElement(
Kt.VStack,{spacing:0,padding:{vertical:3},foregroundStyle:"label",allowsHitTesting:!s,accessibilityHidden:s,modifiers:(0,Kt.modifiers)().background(createElement(Kt.ZStack,{allowsHitTesting:!1,
accessibilityHidden:!0},Dw?createElement(Kt.Capsule,{fill:"clear",glassEffect:{glass:Dw,shape:"capsule"}}):null,createElement(Kt.Capsule,{fill:"thinMaterial",opacity:Dw?.36:1}))).opacity(
1-(1-F_)*c).animation({value:a,animation:a?L_:N_})},createElement(Kt.Button,{buttonStyle:"plain",disabled:l,accessibilityLabel:d("\u91CD\u65B0\u767B\u5F55"),action:r},createElement(
Kt.Image,{systemName:"person.badge.key",font:16,fontWeight:"medium",frame:HD,contentShape:"rect"})),createElement(Kt.Button,{buttonStyle:"plain",role:"destructive",disabled:l,accessibilityLabel:d(
"\u5220\u9664\u8D26\u53F7"),action:o},createElement(Kt.Image,{systemName:"trash",font:16,fontWeight:"medium",frame:HD,contentShape:"rect"})))}var Kt,Dw,HD,F_,L_,N_,GD=A(()=>{Kt=require("scripting");
v();Gu();Dw=Number.parseInt(Device.systemVersion,10)>=26?UIGlass.regular().interactive(!1):void 0,HD={width:Sr,height:Sr},F_=.56,L_=Animation.smooth({duration:.16}),N_=Animation.smooth(
{duration:.18})});function B_({width:e,height:t,depth:n,portrait:r,dark:o,children:i}){return createElement(ce.ZStack,{alignment:"top",frame:{width:e,height:n},clipped:!0,mask:createElement(ce.RoundedRectangle,
{cornerRadius:Qc.cornerRadius,fill:r?V_:U_,frame:{width:e,height:n}}),allowsHitTesting:!1,accessibilityHidden:!0},createElement(ce.ZStack,{frame:{width:e,height:t},scaleEffect:{x:1,
y:-1,anchor:"center"},offset:{x:0,y:(t-n)/2},opacity:o?.59:.58,brightness:o?.035:-.13,blur:Device.isiPhone?2:2.4,saturation:.82},i))}function xw({accounts:e,viewport:t,active:n,pending:r,
locked:o,dark:i,onSelect:s,onLogin:a,onDelete:c}){let[l,p]=(0,ce.useState)(()=>({accounts:e,active:n,focus:e.some(U=>U.account===n)?n:e[0]?.account})),{accounts:u,active:f,focus:m}=l,
h=u.length===1,{portrait:g,cardWidth:y,cardHeight:w,reflectionHeight:b,reflectionGap:S,pairHeight:T,distance:P,topInset:I,trackPadding:R,actionsOffset:C,pagerSpacing:F}=UD(t.width,
t.height,h,Device.isiPhone),[O,M]=(0,ce.useState)(null),D=(0,ce.useRef)(void 0),k=(0,ce.useRef)(0),N=(0,ce.useRef)(void 0),z=(0,ce.useObservable)("idle"),x=u.length-1,V=Math.max(0,
u.findIndex(U=>U.account===m)),B=u[V],ee=(0,ce.useRef)(void 0);ee.current=o?void 0:B?.account;let ie=()=>{D.current=void 0,k.current=0,M(null)},j=(U,ne,me="removed")=>{z.setValue(k.
current===0?"turning":"snapping");let $=withAnimation(U,me,ne);N.current=$;let he=()=>{N.current===$&&(N.current=void 0,z.setValue("idle"))};$.then(he,he)};(0,ce.useEffect)(()=>{if(u===
e&&f===n)return;let U=u.length!==e.length||u.some((he,wn)=>he.account!==e[wn]?.account),me=n!==f&&e.some(he=>he.account===n)&&(!U||!u.some(he=>he.account===n))?n:e.some(he=>he.account===
m)?m:e[Math.min(V,e.length-1)]?.account,$=()=>{(U||me!==m)&&ie(),p({accounts:e,active:n,focus:me})};if(U&&u.length&&e.length){j(M_,$,"logicallyComplete");return}$()},[e,n]),(0,ce.useEffect)(
()=>{(o||h)&&ie()},[o,h]);let H=(0,ce.useMemo)(()=>u.map(U=>{let ne={account:U,width:y,height:w,portrait:g,single:h,active:f===U.account,dark:i},me=he=>{let wn={...ne,showsIdentity:he};
return{face:createElement(vw,{...wn}),mirror:createElement(vw,{...wn})}},$=me(!0);return{center:$,side:g?me(!1):$}}),[u,y,w,g,h,f,i]),Y=(0,ce.useMemo)(()=>{let U=(t.width+y)/2,ne=Transition.
offset({x:U,y:0}),me=Transition.offset({x:-U,y:0});return{exitLeft:Transition.asymmetric(ne,me),exitRight:ne,exitStacked:Transition.asymmetric(ne,__)}},[t.width,y]),re=U=>{let ne=Oo(
U,0,x),me=u[ne];if(!me||ne===V&&k.current===0){ie();return}j(O_,()=>{p($=>({...$,focus:me.account})),ie()})},fe=({translation:U})=>{if(h||o||(D.current??=Math.abs(U.width)>=Math.abs(
U.height)?"horizontal":"vertical",D.current!=="horizontal"))return;let ne=U.width/P,me=Oo(ne,Math.max(V-x,-1),Math.min(V,1));k.current=me+Oo(ne-me,-.45,.45)*.18,M(k.current)},E=({translation:U,
predictedEndTranslation:ne})=>{let me=D.current==="horizontal";if(D.current=void 0,h||!me)return;let $=U.width/P,he=ne.width/P,wn=Math.abs($)>.1&&Math.abs(he)>.52&&Math.sign($)===Math.
sign(he),Bi=!o&&(Math.abs($)>.4||wn)?Math.sign($):0;re(V-Bi)};if(!B)return createElement(ce.Rectangle,{fill:"clear",frame:{height:0}});let _=B.account,W=i?"rgba(0,0,0,0.37)":"rgba(\
44,69,108,0.21)",L=(U,ne=_)=>()=>{ne===ee.current&&!N.current&&D.current!=="horizontal"&&U(ne)},K=[...!o&&V>0?[{name:d("\u4E0A\u4E00\u4E2A\u8D26\u53F7"),action:()=>re(V-1)}]:[],...!o&&
V<x?[{name:d("\u4E0B\u4E00\u4E2A\u8D26\u53F7"),action:()=>re(V+1)}]:[]],X=createElement(ce.ZStack,{frame:{width:t.width,height:T+R},contentShape:"rect",clipped:!0,overlay:{alignment:"\
center",content:createElement(ce.VStack,{offset:{x:C,y:(w-T)/2}},createElement(zD,{locked:o,drag:O,motion:z,onLogin:L(a),onDelete:L(c)}))},simultaneousGesture:(0,ce.DragGesture)({minDistance:9}).
onChanged(fe).onEnded(E)},createElement(ce.Rectangle,{fill:"clear",contentShape:"rect"}),H.map(({center:U,side:ne},me)=>{let{account:$,storeFront:he,username:wn}=u[me],Bi=me-V+(O??
0),NS=Math.abs(Bi),OS=1-Oo(NS,0,1),vf=g?47:43,EF=-Oo(Bi*vf,-vf,vf)||0,MS=.88+OS*.12,Go=$===_,{face:xF,mirror:kF}=Go?U:ne,Il=$===f,FF=u.length>2?Y.exitStacked:me<V||Go&&me===0?Y.exitLeft:
Y.exitRight,_S=L(s,$);return createElement(ce.ZStack,{key:$,frame:{width:y,height:T,alignment:"top"},offset:{x:Bi*P,y:(1-OS)*9},scaleEffect:{x:MS,y:MS,anchor:"center"},zIndex:10-NS,
transition:FF,allowsHitTesting:Go,accessibilityHidden:!Go},createElement(ce.VStack,{spacing:S,frame:{width:y,height:T,alignment:"top"},rotation3DEffect:{degrees:EF,axis:{y:1},anchor:{
x:.5,y:.36},perspective:.23}},createElement(ce.ZStack,{frame:{width:y,height:w},shadow:{color:W,radius:12,x:Bi*-5,y:8}},xF,createElement(ce.Button,{action:_S,buttonStyle:"plain",disabled:o,
accessibilityLabel:Go?[wn!==$?wn:"",$,Rw(he)].filter(Boolean).join(", "):void 0,accessibilityValue:r===$?d("\u6B63\u5728\u5207\u6362"):Il?d("\u5F53\u524D\u8D26\u53F7"):d("\u5DF2\u4FDD\u5B58"),
accessibilityHint:Il?d("\u53D6\u6D88\u9009\u62E9\u6B64\u8D26\u53F7"):d("\u5207\u6362\u5230\u6B64\u8D26\u53F7"),accessibilityAddTraits:Il?"isSelected":void 0,contextMenu:Go&&Il&&!o?
{menuItems:createElement(ce.Button,{title:d("\u53D6\u6D88\u9009\u62E9\u6B64\u8D26\u53F7"),systemImage:"checkmark.circle",action:_S})}:void 0,accessibilityActions:Go&&K.length?K:void 0},
createElement(ce.Rectangle,{fill:"clear",frame:{width:y,height:w},contentShape:"rect"})),r===$?createElement(ce.ProgressView,{accessibilityLabel:d("\u6B63\u5728\u5207\u6362\u8D26\u53F7")}):
null),createElement(B_,{width:y,height:w,depth:b,portrait:g,dark:i},kF)))})),te=U=>{let ne=U<0,me=V+U,$=o||me<0||me>x;return createElement(ce.Button,{buttonStyle:"plain",disabled:$,
opacity:$?.33:1,accessibilityLabel:ne?d("\u4E0A\u4E00\u4E2A\u8D26\u53F7"):d("\u4E0B\u4E00\u4E2A\u8D26\u53F7"),accessibilityValue:`${V+1} / ${u.length}`,action:()=>{$||re(me)}},createElement(
ce.Image,{systemName:ne?"chevron.left":"chevron.right",font:14,fontWeight:"semibold",frame:{width:Sr,height:Sr},contentShape:"rect"}))},oe=Oo(V-Math.floor(Ew/2),0,Math.max(0,u.length-
Ew)),ae=i?"#E3EDF7":"#243849";return createElement(ce.VStack,{spacing:F,frame:{width:t.width},padding:{top:I,bottom:12}},X,h?null:createElement(ce.HStack,{spacing:10,frame:{height:Sr},
foregroundStyle:ae,transition:Transition.opacity(),zIndex:F<0?1:void 0},te(-1),createElement(ce.HStack,{spacing:5,accessibilityHidden:!0},u.slice(oe,oe+Ew).map((U,ne)=>createElement(
ce.Capsule,{key:U.account,fill:ae,opacity:oe+ne===V?1:.36,frame:{width:oe+ne===V?16:6,height:5}}))),te(1)))}var ce,O_,M_,__,Ew,KD,V_,U_,WD=A(()=>{ce=require("scripting");v();BD();GD();
Gu();O_=Animation.spring({response:.46,dampingFraction:.82}),M_=Animation.smooth({duration:.42}),__=Transition.opacity().combined(Transition.scale(.94)),Ew=7,KD=(e,t,n)=>({stops:[{
color:"rgba(255,255,255,0.97)",location:0},{color:`rgba(255,255,255,${e})`,location:.18},{color:`rgba(255,255,255,${t})`,location:.43},{color:`rgba(255,255,255,${n})`,location:.72},
{color:"clear",location:1}],startPoint:"top",endPoint:"bottom"}),V_=KD(.86,.55,.2),U_=KD(.8,.43,.12)});function kw({accounts:e,viewport:t,activeAccount:n,onSwitch:r,onDelete:o,onLogin:i,onDeselect:s}){let[a,c]=(0,Mo.useState)(null),l=(0,Mo.useRef)(!1),p=(0,Mo.useMemo)(()=>e.map(({account:g,
username:y,storeFront:w,cardColor:b})=>({account:g,username:y,storeFront:w,cardColor:b})),[e]),u=async(g,y,w="")=>{if(!l.current){l.current=!0,c({pending:w});try{await y()}catch(b){
await We({title:g,message:Q(b)})}finally{l.current=!1,c(null)}}},f=g=>g===n?u(d("\u53D6\u6D88\u9009\u62E9\u8D26\u53F7\u5931\u8D25"),async()=>s()):u(d("\u5207\u6362\u8D26\u53F7\u5931\u8D25"),
async()=>{await r(g)},g),m=g=>u(d("\u5220\u9664\u8D26\u53F7\u5931\u8D25"),async()=>{await Xn({title:d("\u5220\u9664\u8D26\u53F7\uFF1F"),message:d("\u5C06\u79FB\u9664 {0} \u53CA\u5176\u672C\u5730\u767B\u5F55\u6570\u636E\u3002",
g),actions:[{label:d("\u5220\u9664"),destructive:!0}]})===0&&await o(g)}),h=g=>{if(l.current)return;let y=e.find(w=>w.account===g);y&&i(y)};return createElement(Mo.EnvironmentValuesReader,
{keys:["colorScheme"]},({colorScheme:g})=>createElement(xw,{accounts:p,viewport:t,active:n,locked:a!==null,pending:a?.pending??"",dark:g==="dark",onSelect:f,onDelete:m,onLogin:h}))}
var Mo,$D=A(()=>{Mo=require("scripting");v();Se();WD()});var kn,H_,qD,z_,Tt,br=A(()=>{kn=require("scripting");Xt();H_={font:"callout",foregroundStyle:"secondaryLabel",padding:{leading:1}},qD={type:"rect",cornerRadius:20,style:"continuous"},
z_={frame:{maxWidth:"infinity",alignment:"leading"},glassEffect:{glass:UIGlass.clear().interactive(!1),shape:qD},overlay:createElement(kn.RoundedRectangle,{cornerRadius:qD.cornerRadius,
stroke:{shapeStyle:{light:"rgba(0,0,0,0.16)",dark:"rgba(255,255,255,0.42)"},strokeStyle:{lineWidth:.35}},allowsHitTesting:!1,accessibilityHidden:!0}),shadow:{color:"rgba(72,88,120,\
0.16)",radius:12,y:5}},Tt=({title:e,children:t,footer:n})=>createElement(kn.Section,{listRowBackground:createElement(kn.Rectangle,{fill:"clear"}),listRowSeparator:"hidden"},createElement(
kn.VStack,{alignment:"leading",spacing:16},createElement(Ie,{...H_,accessibilityAddTraits:"isHeader"},e),createElement(kn.VStack,{alignment:"leading",spacing:8},createElement(kn.ZStack,
{...z_},createElement(kn.VStack,{padding:10,spacing:0,frame:{maxWidth:"infinity"}},t)),n)))});var Qr,el,Pt,Ei=A(()=>{Qr=require("scripting");Xt();el={container:{listRowSeparator:"hidden"},row:{padding:12,spacing:12,alignment:"center"},labelContainer:{spacing:4,alignment:"le\
ading"},labelText:{font:"body",foregroundStyle:"label"},descriptionText:{font:"caption",foregroundStyle:"secondaryLabel"}},Pt=({title:e,description:t,children:n,showSeparator:r=!0,
hidden:o=!1})=>createElement(Qr.VStack,{spacing:0,...el.container,hidden:o,accessibilityHidden:o},createElement(Qr.HStack,{...el.row},createElement(Qr.VStack,{...el.labelContainer},
createElement(Ie,{...el.labelText},e),t?createElement(Ie,{...el.descriptionText},t):null),createElement(Qr.Spacer,null),n),r&&createElement(Qr.Divider,{padding:{leading:12}}))});var fn,jD,ZD=A(()=>{fn=require("scripting");Re();br();Ei();Xt();v();jD=({initialValue:e,onChange:t})=>{let[n,r]=(0,fn.useState)(e);(0,fn.useEffect)(()=>{r(e)},[e]);let o=(0,fn.useMemo)(
()=>{let c=Sn.download.maxTaskCount;return Array.from({length:c},(l,p)=>p+1)},[n.maxTaskCount,Sn.download.maxTaskCount]),i=(0,fn.useMemo)(()=>{let c=Sn.download.maxDownloadingCount;
return Array.from({length:c},(l,p)=>p+1)},[n.maxDownloadingCount,Sn.download.maxDownloadingCount]),s=c=>{let l={...n,maxTaskCount:c};r(l),t(l)},a=c=>{let l={...n,maxDownloadingCount:c};
r(l),t(l)};return createElement(Tt,{title:d("\u4E0B\u8F7D\u4EFB\u52A1\u914D\u7F6E")},createElement(Pt,{title:d("\u6700\u5927\u4EFB\u52A1\u6570"),description:d("\u6700\u591A\u80FD\u6DFB\u52A0\u7684\u4EFB\u52A1\u6570\u91CF")},
createElement(fn.Picker,{label:createElement(fn.EmptyView,null),pickerStyle:"menu",value:n.maxTaskCount,onChanged:s},o.map(c=>createElement(Ie,{key:c,tag:c},c)))),createElement(Pt,
{title:d("\u6700\u5927\u4E0B\u8F7D\u6570"),description:d("\u6700\u591A\u80FD\u540C\u65F6\u8FDB\u884C\u7684\u4E0B\u8F7D\u6570\u91CF"),showSeparator:!1},createElement(fn.Picker,{label:createElement(
fn.EmptyView,null),pickerStyle:"menu",value:n.maxDownloadingCount,onChanged:a},i.map(c=>createElement(Ie,{key:c,tag:c},c)))))}});var _o,YD,XD=A(()=>{_o=require("scripting");br();Ei();v();YD=({initialValue:e,onChange:t})=>{let[n,r]=(0,_o.useState)(e);(0,_o.useEffect)(()=>{r(e)},[e]);let o=a=>{let c={...n,downloadSuccess:a};
r(c),t(c)},i=a=>{let c={...n,downloadFailed:a};r(c),t(c)},s=a=>{let c={...n,serverNotification:a};r(c),t(c)};return createElement(Tt,{title:d("\u901A\u77E5\u914D\u7F6E")},createElement(
Pt,{title:d("\u4E0B\u8F7D\u6210\u529F\u901A\u77E5"),description:d("\u5F00\u542F\u540E\uFF0C\u4E0B\u8F7D\u5B8C\u6210\u65F6\u4F1A\u53D1\u9001\u901A\u77E5")},createElement(_o.Toggle,{
frame:{width:50},title:"",value:n.downloadSuccess,onChanged:o})),createElement(Pt,{title:d("\u4E0B\u8F7D\u5931\u8D25\u901A\u77E5"),description:d("\u5F00\u542F\u540E\uFF0C\u4E0B\u8F7D\u5931\u8D25\u65F6\u4F1A\u53D1\u9001\u901A\u77E5")},
createElement(_o.Toggle,{frame:{width:50},title:"",value:n.downloadFailed,onChanged:i})),createElement(Pt,{title:d("\u670D\u52A1\u901A\u77E5"),description:d("\u5F00\u542F\u540E\uFF0C\u63A5\u6536\u670D\u52A1\u76F8\u5173\u901A\u77E5"),
showSeparator:!1},createElement(_o.Toggle,{frame:{width:50},title:"",value:n.serverNotification,onChanged:s})))}});var Ku,JD,QD=A(()=>{Ku=require("scripting");Re();JD=()=>{let[e,t]=(0,Ku.useState)(()=>q.streamInstall);return(0,Ku.useEffect)(()=>{let n=Gi((r,o)=>t(o),"streamInstall");return t(q.
streamInstall),n},[]),e}});var rn,eE,tE=A(()=>{rn=require("scripting");br();Ei();Xt();Re();QD();v();eE=({initialValue:e,onChange:t})=>{let[n,r]=(0,rn.useState)(e),o=JD(),i=n.method==="loopback",s=d("\u6D41\u5F0F\u5B89\u88C5");
(0,rn.useEffect)(()=>{r(e)},[e]);let a=c=>{let l={...n,...c};r(l),t(l)};return createElement(Tt,{title:d("\u5B89\u88C5\u914D\u7F6E")},createElement(Pt,{title:d("\u5B89\u88C5\u65B9\u5F0F")},
createElement(rn.Picker,{label:createElement(rn.EmptyView,null),pickerStyle:"menu",value:n.method,onChanged:c=>a({method:c})},createElement(Ie,{tag:"itms-services"},d("OTA")),createElement(
Ie,{tag:"loopback"},d("\u7CFB\u7EDF\u5B89\u88C5")))),createElement(rn.ZStack,null,createElement(Pt,{title:d("Plist \u670D\u52A1"),showSeparator:!1,hidden:i},createElement(rn.Picker,
{label:createElement(rn.EmptyView,null),pickerStyle:"menu",value:n.plistServer,onChanged:c=>a({plistServer:c})},Sa.map(c=>createElement(Ie,{key:c.url,tag:c.url},c.title==="Scriptin\
g"?c.title:d(c.title))))),createElement(Pt,{title:s,showSeparator:!1,hidden:!i},createElement(rn.Toggle,{title:s,labelsHidden:!0,fixedSize:{horizontal:!0,vertical:!1},value:o,onChanged:c=>{
q.streamInstall=c}}))))}});var Ar,Wu,G_,nE,K_,rE,W_,oE,iE=A(()=>{Ar=require("scripting");v();Se();Rp();kc();sr();Or();Dp();Wu=async(e,t)=>{try{await So({title:e,body:t})}catch{console.warn("[RSD pairing noti\
fication]","RSD_NOTIFICATION_FAILED")}},G_={paste:async e=>{let t=await Pasteboard.getString();if(e.aborted)return;if(!t?.trim()||t.length>Mr)throw new Error("RSD_PAIRING_FILE_INVA\
LID");let n=new TextEncoder().encode(t);if(n.length>Mr)throw new Error("RSD_PAIRING_FILE_INVALID");return n},file:async e=>{let[t]=await DocumentPicker.pickFiles();if(!t||e.aborted)
return;if(!await FileManager.isFile(t))throw new Error("RSD_PAIRING_STAT_TYPE");let{size:n}=await FileManager.stat(t);if(!Number.isSafeInteger(n)||n<0||n>Mr)throw new Error("RSD_PA\
IRING_STAT_SIZE");e.throwIfAborted();let o=(await FileManager.readAsData(t)).toUint8Array();if(!o||o.length>Mr)throw new Error("RSD_PAIRING_FILE_INVALID");return o}},nE={RSD_PERMISSION_DENIED:"\
permissions",SCRIPT_API_ACCESS_DENIED:"permissions",RSD_PAIRING_ANNOUNCEMENT_FAILED:"discovery",RSD_PAIRING_FILE_INVALID:"parse",RSD_PAIRING_REJECTED:"handshake",RSD_PAIRING_STORE_FAILED:"\
save"},K_={waiting:"discovery",pairing:"handshake",verifying:"verification"},rE=e=>e==="RSD_PAIRING_CANCELED"||e==="RSD_TRANSPORT_CLOSED"||e==="AbortError",W_=async(e,t,n)=>{let r=Fe(
e);if(rE(r))return;let o=t==="import"?nE[r]??(r==="RSD_PAIRING_UNREACHABLE"?"discovery":t):t;console.warn("[RSD pairing import]",Nr(e,o,n));let i=e?.message==="RSD_PAIRING_UNREACHA\
BLE"?d("\u65E0\u6CD5\u8FDE\u63A5\u672C\u673A\u914D\u5BF9\u670D\u52A1\uFF0C\u539F\u914D\u5BF9\u8D44\u6599\u672A\u6539\u52A8\u3002"):dr(e)??d("\u914D\u5BF9\u6587\u4EF6\u65E0\u6CD5\u8BFB\u53D6\u6216\u683C\u5F0F\u65E0\u6548\uFF0C\u539F\u914D\u5BF9\u8D44\u6599\u672A\u6539\u52A8\u3002");
Wu(d("\u8BBE\u5907\u914D\u5BF9\u5931\u8D25"),i),await We({message:i})},oE=({showToast:e,onPaired:t})=>{let[n,r]=(0,Ar.useState)(Ds),o=n.classic||n.remote,[i,s]=(0,Ar.useState)("idl\
e"),[a,c]=(0,Ar.useState)(),l=(0,Ar.useRef)(),p=si(),u=()=>l.current?.controller.abort(new Error("RSD_PAIRING_CANCELED"));(0,Ar.useEffect)(()=>{let b=()=>r(Ds()),S=vs(b),T=gc(b);return()=>{
S(),T(),u(),l.current=void 0}},[]);let f=async(b,S)=>{if(l.current||!p&&(b==="pair"||b==="import"))return;let T={kind:b,controller:new Ar.AbortController},{signal:P}=T.controller;l.
current=T;try{s("processing"),await S(P)}finally{l.current===T&&(l.current=void 0,c(void 0),s("idle"))}},m=(b,S)=>{S.aborted||(e?.("success",b),t?.())},h=()=>f("pair",async b=>{let S=new wo,
T=Date.now(),P="permissions";try{await _p(),b.throwIfAborted(),P="background",await S.setActive(!0),b.throwIfAborted(),P="discovery",await Gg(b,(I,R)=>{b.aborted||(P=K_[I],s(I),c(R===
void 0?void 0:{from:new Date,to:new Date(R)}))}),Wu(d("VPN \u56DE\u73AF"),d("\u914D\u5BF9\u6210\u529F")),m(d("\u8BBE\u5907\u914D\u5BF9\u6210\u529F"),b)}catch(I){let R=Fe(I);if(b.aborted||
rE(R))return;console.warn("[RSD pairing]",Nr(I,nE[R]??P,T));let C=dr(I)??d("\u8BBE\u5907\u914D\u5BF9\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002");Wu(d("\u8BBE\u5907\u914D\u5BF9\u5931\u8D25"),
C),await We({message:C})}finally{await S.setActive(!1).catch(()=>{}),S.clear()}}),g=(b,S)=>f("import",async T=>{let P=Date.now(),I="permissions";try{await _p(),T.throwIfAborted(),I=
"read";let R=await G_[b](T);if(!R||T.aborted)return;I="import",await Kg(R,S,T),Wu(S==="classic"?d("Classic \u76F4\u8FDE"):d("VPN \u56DE\u73AF"),d("\u5BFC\u5165\u6210\u529F")),m(d("\
\u914D\u5BF9\u6587\u4EF6\u5DF2\u5BFC\u5165"),T)}catch(R){if(T.aborted)return;await W_(R,I,P)}}),y=(b,S)=>f("export",async T=>{try{let P=Wg(S);if(b==="copy"){await Pasteboard.setString(
P),T.throwIfAborted(),e?.("success",d("\u914D\u5BF9\u914D\u7F6E\u5DF2\u590D\u5236"));return}let I=Data.fromString(P);if(!I)throw new Error("RSD_PAIRING_EXPORT_FAILED");let R=S==="c\
lassic"?"ipa-tool-classic-pairing.json":"ipa-tool-pairing.json";await DocumentPicker.exportFiles({files:[{name:R,data:I}]})}catch(P){if(T.aborted)return;await We({message:dr(P)??(b===
"copy"?d("\u65E0\u6CD5\u590D\u5236\u914D\u5BF9\u914D\u7F6E\uFF0C\u8BF7\u91CD\u8BD5\u3002"):d("\u65E0\u6CD5\u5BFC\u51FA\u914D\u5BF9\u914D\u7F6E\uFF0C\u8BF7\u91CD\u8BD5\u3002"))})}}),
w=b=>f("remove",async S=>{try{if(await Xn({title:b==="classic"?d("\u5220\u9664 Classic \u914D\u5BF9\uFF1F"):d("\u5220\u9664\u672C\u673A\u914D\u5BF9\uFF1F"),actions:[{label:d("\u5220\u9664"),
destructive:!0}]})!==0||S.aborted)return;await $g(b)}catch(T){if(S.aborted)return;await We({message:dr(T)??d("\u65E0\u6CD5\u5220\u9664\u914D\u5BF9\u8D44\u6599\uFF0C\u8BF7\u91CD\u8BD5\u3002")})}});
return{paired:o,pairingState:n,supported:p,operation:i,countdown:a,cancelable:i!=="idle"&&l.current?.kind==="pair",pairDevice:h,importConfig:g,exportConfig:y,removePairing:w,cancelPairing:u}}});function e2({narrow:e,onChange:t}){return(0,J.useEffect)(()=>t(e),[e,t]),createElement(J.Rectangle,{fill:"clear"})}function ju({showToast:e,onPaired:t,trailingAction:n,presentation:r,
copy:o}){let{paired:i,pairingState:s,supported:a,operation:c,countdown:l,cancelable:p,pairDevice:u,importConfig:f,exportConfig:m,removePairing:h,cancelPairing:g}=oE({showToast:e,onPaired:t}),
y=r==="toast",[w,b]=(0,J.useState)(!1),S=c!=="idle",T=S&&!!l,P=!s.remote&&(!i||p),I=(x,V,{tone:B,disabled:ee=!1}={})=>createElement(J.HStack,{...mE,contentShape:"rect",foregroundStyle:ee?
"secondaryLabel":B==="primary"?"systemBlue":B==="destructive"?X_:"label",background:createElement(J.Capsule,{fill:"clear",glassEffect:$_,allowsHitTesting:!1,accessibilityHidden:!0})},
createElement(J.Image,{systemName:V,font:"subheadline",frame:gE,accessibilityHidden:!0,contentTransition:"symbolEffect"}),createElement(J.Text,{...hE,contentTransition:"opacity"},x)),
R={idle:a?o.description:o.unsupported,routing:o.routing,processing:o.processing,waiting:o.waiting,pairing:o.pairing,verifying:o.verifying},C={classic:o.removeClassic,remote:o.removeRemote},
F=x=>{let V=s[x],B=S||!a&&!V,ee=V?x==="classic"?o.exportClassic:o.exportConfig:x==="classic"?o.importClassic:o.importFile;return createElement(J.Menu,{key:x+"-menu",label:I(V?o.exportAction:
o.importFile,V?"square.and.arrow.up":"square.and.arrow.down",{disabled:B}),accessibilityLabel:ee,menuIndicator:"hidden",disabled:B,frame:$u},createElement(J.Button,{title:V?o.exportFile:
o.paste,systemImage:V?"doc":"doc.on.clipboard",action:()=>V?m("file",x):f("paste",x)}),createElement(J.Button,{title:V?o.copyConfig:o.file,systemImage:V?"doc.on.doc":"doc",action:()=>V?
m("copy",x):f("file",x)}))},O=x=>s[x]?createElement(J.Button,{buttonStyle:"plain",role:"destructive",key:x+"-remove",accessibilityLabel:C[x],disabled:S,transition:Transition.opacity(),
action:()=>h(x)},I(o.removeAction,"trash",{tone:"destructive",disabled:S})):null,M=y?createElement(J.Text,{...tl,...aE,contentTransition:"opacity"},i?o.paired:o.unpaired):dE({paired:o.
paired,unpaired:o.unpaired},i?"paired":"unpaired",aE),D=y?P&&createElement(J.Text,{...tl,...cE,contentTransition:"opacity",transition:Transition.opacity()},R[c]):dE(R,P?c:a?"routin\
g":void 0,cE),k=createElement(J.Image,{systemName:i?"checkmark.shield":"iphone.radiowaves.left.and.right",font:"body",foregroundStyle:i?"systemGreen":a?"systemBlue":"secondaryLabel",
frame:{width:36,height:36},background:{style:"secondarySystemFill",shape:{type:"rect",cornerRadius:10}},accessibilityHidden:!0,contentTransition:"symbolEffect"}),N=createElement(J.ZStack,
{frame:$u},createElement(J.TimerIntervalLabel,{from:l?.from??lE,to:l?.to??lE,countsDown:!0,showsHours:!1,monospacedDigit:!0,font:"subheadline",fontWeight:"medium",foregroundStyle:"\
secondaryLabel",accessibilityLabel:o.countdown,opacity:T?1:0,accessibilityHidden:!T,allowsHitTesting:!1}),createElement(J.ProgressView,{controlSize:"small",accessibilityLabel:o.processing,
frame:{width:20,height:20},opacity:S&&!T?1:0,accessibilityHidden:!S||T,allowsHitTesting:!1})),z=(x,V)=>{let B=s.active===x,ee=x==="remote"?o.local:o.classic,ie=(L=!0)=>createElement(
J.Text,{font:"subheadline",fixedSize:tl.fixedSize,opacity:L?1:0,accessibilityHidden:!L,allowsHitTesting:!1},ee),j=createElement(J.HStack,{spacing:4,transition:y?Transition.opacity():
void 0,accessibilityHidden:!0,allowsHitTesting:!1},createElement(J.Image,{systemName:"checkmark.circle.fill",font:"caption2",foregroundStyle:"systemGreen"}),createElement(J.Text,{font:"\
caption2",foregroundStyle:"secondaryLabel",fixedSize:tl.fixedSize},o.activeConnection)),H=createElement(J.HStack,{spacing:6,frame:nl},createElement(J.Image,{systemName:x==="remote"?
"iphone":"key",font:"body",foregroundStyle:"secondaryLabel",frame:{width:22},accessibilityHidden:!0}),createElement(J.VStack,{alignment:"leading",spacing:2,accessibilityElement:"co\
mbine",accessibilityLabel:ee,accessibilityValue:B?o.activeConnection:void 0},y?ie():createElement(J.ZStack,{alignment:"leading"},createElement(J.VStack,{alignment:"leading",spacing:2,
opacity:B?1:0,accessibilityHidden:!B,allowsHitTesting:!1},ie(),j),ie(!B)),y&&B?j:null)),Y=x==="remote"&&!s.remote,re=Y&&p,fe=Y?createElement(J.Button,{key:"pair-device",buttonStyle:"\
plain",disabled:!a||S,accessibilityLabel:o.directPairing,action:u,transition:Transition.opacity()},I(o.directPairing,"link",{tone:"primary",disabled:!a||S})):O(x),E=V?J.VStack:J.HStack,
_=createElement(E,{spacing:sE,opacity:re?0:1,allowsHitTesting:!re,accessibilityHidden:re},F(x),fe);return createElement(V?J.VStack:J.HStack,{spacing:8,frame:nl},H,createElement(J.ZStack,
{alignment:"trailing",layoutPriority:1,frame:V?j_:void 0},_,!y&&createElement(E,{spacing:sE,hidden:!0,accessibilityHidden:!0,allowsHitTesting:!1},pE([o.importFile,o.exportAction],"\
square.and.arrow.down"),pE(x==="remote"?[o.directPairing,o.removeAction]:[o.removeAction],"trash")),x==="remote"?createElement(J.Button,{buttonStyle:"borderless",frame:$u,opacity:re?
1:0,allowsHitTesting:re,disabled:!re,accessibilityHidden:!re,accessibilityLabel:o.cancel,action:g},I(o.cancel,"xmark")):null))};return createElement(J.VStack,{alignment:"leading",spacing:8,
padding:y?12:{horizontal:10,vertical:8},frame:nl,...y?J_:void 0,background:createElement(J.GeometryReader,{allowsHitTesting:!1,accessibilityHidden:!0,background:y?Q_:void 0},({size:x})=>createElement(
e2,{narrow:x.width<Y_,onChange:b})),animation:{value:`${s.remote}:${s.classic}:${c}:${T}:${s.active}`,animation:q_}},createElement(J.HStack,{spacing:8},k,M,!n||S?N:null,n),D,createElement(
J.Divider,null),createElement(J.EnvironmentValuesReader,{keys:["dynamicTypeSize"]},({dynamicTypeSize:x})=>{let V=w||x==="xxLarge"||x==="xxxLarge"||!!x?.startsWith("accessibility");
return createElement(J.VStack,{alignment:"leading",spacing:8},z("remote",V),createElement(J.Divider,{padding:{leading:V?0:28}}),z("classic",V))}))}var J,uE,$_,q_,fE,nl,j_,$u,sE,Z_,
mE,gE,hE,tl,aE,cE,Y_,X_,lE,Lw,Fw,J_,Q_,qu,dE,pE,Nw=A(()=>{J=require("scripting");v();iE();uE=UIGlass.regular().interactive(!1),$_={glass:uE,shape:"capsule"},q_=Animation.smooth({duration:.25}),
fE={maxWidth:"infinity"},nl={...fE,alignment:"leading"},j_={...fE,alignment:"trailing"},$u={minWidth:44,minHeight:44},sE=8,Z_={...$u,minWidth:88},mE={spacing:5,padding:{horizontal:10,
vertical:3},frame:Z_,fixedSize:{horizontal:!0,vertical:!1}},gE={width:16},hE={font:"subheadline",fontWeight:"medium"},tl={frame:nl,fixedSize:{horizontal:!1,vertical:!0}},aE={font:"\
headline",fontWeight:"semibold"},cE={font:"footnote",foregroundStyle:"secondaryLabel"},Y_=290,X_={light:"#9C262C",dark:"#FFA5AB"},lE=new Date(0),Lw=20,Fw={type:"rect",cornerRadius:Lw,
style:"continuous"},J_={glassEffect:{glass:uE,shape:Fw},clipShape:Fw},Q_={style:"thinMaterial",shape:Fw},qu=()=>({paired:d("\u8BBE\u5907\u5DF2\u914D\u5BF9"),unpaired:d("\u8BBE\u5907\u5C1A\u672A\u914D\u5BF9"),
description:d("\u914D\u5BF9\u8D44\u6599\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u4E0D\u968F iCloud \u5907\u4EFD\u3002"),routing:d("\u76F4\u8FDE\u4F18\u5148 \xB7 VPN \u56DE\u73AF\u5907\u63F4"),
unsupported:d("\u6B64\u8BBE\u5907\u4E0D\u652F\u6301\u8BBE\u5907\u914D\u5BF9\u5B89\u88C5\u3002"),processing:d("\u6B63\u5728\u5904\u7406\u914D\u5BF9"),importFile:d("\u5BFC\u5165"),paste:d(
"\u76F4\u63A5\u7C98\u8D34"),file:d("\u6587\u4EF6\u5BFC\u5165"),importClassic:d("\u5BFC\u5165 Classic"),local:d("\u672C\u673A"),classic:d("Classic \u76F4\u8FDE"),exportAction:d("\u5BFC\u51FA"),
exportConfig:d("\u5BFC\u51FA\u672C\u673A\u914D\u5BF9"),exportClassic:d("\u5BFC\u51FA Classic"),exportFile:d("\u5BFC\u51FA\u6587\u4EF6"),copyConfig:d("\u76F4\u63A5\u590D\u5236"),removeAction:d(
"\u5220\u9664"),removeClassic:d("\u5220\u9664 Classic \u914D\u5BF9"),removeRemote:d("\u5220\u9664\u672C\u673A\u914D\u5BF9"),activeConnection:d("\u5F53\u524D\u8FDE\u63A5"),directPairing:d(
"\u914D\u5BF9"),cancel:d("\u53D6\u6D88"),countdown:d("\u914D\u5BF9\u5269\u4F59\u65F6\u95F4"),waiting:d("\u8BBE\u7F6E \u2192 \u9690\u79C1\u4E0E\u5B89\u5168 \u2192 \u5F00\u53D1\u8005\u6A21\u5F0F"),
pairing:d("\u6B63\u5728\u5B8C\u6210\u8BBE\u5907\u914D\u5BF9\u2026"),verifying:d("\u6B63\u5728\u9A8C\u8BC1\u65B0\u914D\u5BF9\u8D44\u6599\u2026")});dE=(e,t,n)=>createElement(J.ZStack,
{alignment:"topLeading",frame:nl},Object.entries(e).map(([r,o])=>createElement(J.Text,{key:r,...tl,...n,opacity:t===r?1:0,accessibilityHidden:t!==r,allowsHitTesting:!1},o))),pE=(e,t)=>createElement(
J.HStack,{...mE},createElement(J.Image,{systemName:t,font:"subheadline",frame:gE}),createElement(J.ZStack,null,e.map(n=>createElement(J.Text,{key:n,...hE},n))))});var sa,yE,wE=A(()=>{sa=require("scripting");br();Ei();v();yE=({initialValue:e,onChange:t})=>{let[n,r]=(0,sa.useState)(e);(0,sa.useEffect)(()=>{r(e)},[e]);let o=i=>{let s={...n,appIconAccent:i};
r(s),t(s)};return createElement(Tt,{title:d("\u5916\u89C2\u914D\u7F6E")},createElement(Pt,{title:d("\u56FE\u6807\u4E3B\u8272\u6548\u679C"),description:d("\u6839\u636E App \u56FE\u6807\u4E3B\u8272\u6E32\u67D3\u5361\u7247\u80CC\u666F\u3001\u8FDB\u5EA6\u6761\u548C\u6309\u94AE\u989C\u8272"),
showSeparator:!1},createElement(sa.Toggle,{frame:{width:50},title:"",value:n.appIconAccent,onChanged:o})))}});var aa,SE,bE=A(()=>{aa=require("scripting");br();Ei();v();SE=({initialValue:e,onChange:t})=>{let[n,r]=(0,aa.useState)(e);(0,aa.useEffect)(()=>{r(e)},[e]);let o=i=>{let s={...n,sapSignCache:i};
r(s),t(s)};return createElement(Tt,{title:d("\u5B9E\u9A8C\u914D\u7F6E")},createElement(Pt,{title:d("SAP \u7B7E\u540D\u7F13\u5B58"),description:d("\u590D\u7528 SAP \u7B7E\u540D\u7ED3\u679C"),
showSeparator:!1},createElement(aa.Toggle,{frame:{width:50},title:"",value:n.sapSignCache,onChanged:o})))}});var ol,Yu,il,TE,Ju,Xu,t2,xi,xt,on,Mw,Ow,rl,Zu,_w,AE,IE,n2,PE,CE,RE,vE,DE,EE,r2,xE,kE,FE=A(()=>{Re();xe();Ka();ss();Lt();rg();hs();v();ol=G.configurationSyncSnapshot,Yu=G.configurationSyncRestore,
il={synchronizable:!0},TE=3,Ju="\u672A\u77E5\u8BBE\u5907",Xu=["appleStoreMac","appleStoreAmdState","appleStoreAccounts","testFlightLogin","testFlightDownloadClientId","kbsyncCache",
"sapSignCache","downloadConfig"],t2=["download","notification","appearance","experimental","install"],xi=class extends Error{},xt=()=>new xi(d("\u5B58\u6863\u5185\u5BB9\u4E0D\u5B8C\u6574\u6216\u7248\u672C\u4E0D\u517C\u5BB9")),
on=e=>{if(!e||typeof e!="object"||Array.isArray(e))throw xt();return e},Mw=e=>{if(typeof e!="string")throw xt();return e},Ow=e=>{let t=Mw(e);if(!t.trim())throw xt();return t},rl=e=>{
if(typeof e!="boolean")throw xt();return e},Zu=(e,t)=>{let n=Mw(e);if(!t.test(n))throw xt();return n},_w=e=>{try{return JSON.parse(e)}catch{throw xt()}},AE=(e,t)=>{if(typeof e!="nu\
mber"||!Number.isInteger(e)||e<1||e>t)throw xt();return e},IE=e=>{let t=on(e),n=on(t.download),r=on(t.notification),o=on(t.install),i=o.method,s=Sa.find(a=>a.url===o.plistServer)?.
url;if(i!=="loopback"&&i!=="itms-services"||!s)throw xt();return{download:{maxTaskCount:AE(n.maxTaskCount,Sn.download.maxTaskCount),maxDownloadingCount:AE(n.maxDownloadingCount,Sn.
download.maxDownloadingCount)},notification:{downloadSuccess:rl(r.downloadSuccess),downloadFailed:rl(r.downloadFailed),serverNotification:rl(r.serverNotification)},appearance:{appIconAccent:rl(
on(t.appearance).appIconAccent)},experimental:{sapSignCache:rl(on(t.experimental).sapSignCache)},install:{method:i,plistServer:s}}},n2=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,
PE=e=>{let t=e.appleStoreMac===null?null:Zu(e.appleStoreMac,/^(?:[0-9a-f]{12}|[0-9a-f]{2}(?::[0-9a-f]{2}){5})$/i),n=e.testFlightDownloadClientId===null?null:Zu(e.testFlightDownloadClientId,
/^[a-f0-9]{40}$/),r=e.appleStoreAmdState===null?null:Mw(e.appleStoreAmdState);if(r!==null){let g=on(_w(r)),y=Zu(g.hostUUID,n2);if(g.version!==1||g.guid!==t||!/^[0-9A-F]{12}$/.test(
t??"")||on(g.filesystem).hostUUID!==y)throw xt()}let o=e.appleStoreAccounts;if(o!==null&&(!sd(o)||o.accounts.length&&!t))throw xt();let i=e.testFlightLogin;if(i!==null&&!Wa(i,t))throw xt();
let s=o?.accounts??[],a=i?.sessions??[],c=new Set(s.map(g=>dt(g.account)));if(a.some(g=>!c.has(dt(g.account))))throw xt();let l=e.kbsyncCache===null?{}:on(e.kbsyncCache),p=t?.replace(
/:/g,"").toUpperCase(),u=new Set([...s.map(g=>g.dsPersonId),...a.map(g=>g.dsId)]),f=Object.fromEntries(Object.entries(l).filter(([g])=>{let[y,w,b]=g.split(":");return p!==void 0&&y===
p&&b===void 0&&typeof w=="string"&&u.has(w)}).map(([g,y])=>[g,Ow(y)])),m=e.sapSignCache===null?{}:on(e.sapSignCache),h=Object.fromEntries(Object.entries(m).map(([g,y])=>[Zu(g,/^[a-f0-9]{32}$/i),
Ow(y)]));return{appleStoreMac:t,appleStoreAmdState:r,appleStoreAccounts:o,testFlightLogin:i,testFlightDownloadClientId:n,kbsyncCache:f,sapSignCache:h}},CE=e=>typeof e=="number"&&e>
0&&Number.isFinite(new Date(e).getTime()),RE=e=>{if(e.schemaVersion!==TE||Object.keys(e).length!==4||!Object.hasOwn(e,"resources"))throw xt();let t=Ow(e.device),n=e.backedUpAt;if(t.
length>100||/[\r\n\0]/.test(t)||!CE(n))throw xt();return{device:t,backedUpAt:n}},vE=()=>{try{let{device:e,restoredAt:t}=on(Cn(Yu));return typeof e=="string"&&e&&CE(t)?{device:e,restoredAt:t}:
null}catch{return null}},DE=()=>{let e=Keychain.get(ol,il);if(e==null)return{available:!1,metadata:null};try{return{available:!0,metadata:RE(on(_w(e)))}}catch{return{available:!0,metadata:null}}},
EE=()=>{let e=Object.fromEntries(Xu.map(s=>[s,Cn(G[s])])),t=Reflect.get(Device,"hardwareModel"),o={device:(typeof t=="string"?t.trim():"")||(Device.isiOSAppOnMac?"Mac":Device.model?.
trim())||Ju,backedUpAt:Date.now()},i=JSON.stringify({schemaVersion:TE,...o,resources:{...PE(e),downloadConfig:IE(e.downloadConfig)}});if(!Keychain.set(ol,i,{...il,accessibility:"un\
locked"}))throw new xi(d("\u65E0\u6CD5\u4FDD\u5B58\u5907\u4EFD\uFF0C\u8BF7\u68C0\u67E5 iCloud \u94A5\u5319\u4E32\u540E\u91CD\u8BD5"))},r2=(e,t)=>{try{return JSON.stringify(Cn(e))===
JSON.stringify(t)||Hn(e,t)}catch{return!1}},xE=()=>{let e=Keychain.get(ol,il);if(e==null)throw new xi(d("\u672C\u673A\u6682\u672A\u8BFB\u53D6\u5230\u4E91\u7AEF\u5B58\u6863"));let t=on(
_w(e)),{device:n}=RE(t),r=on(t.resources);if(Object.keys(r).length!==Xu.length)throw xt();for(let p of Xu)if(!Object.hasOwn(r,p))throw xt();let o=PE(r),i={...o,testFlightLogin:o.testFlightLogin&&
{...o.testFlightLogin,sessions:o.testFlightLogin.sessions.map(p=>({...p,generation:UUID.string()}))},downloadConfig:{...q,...IE(r.downloadConfig)}},s=Xu.map(p=>({key:G[p],previous:Cn(
G[p]),next:i[p]})),a=Cn(Yu),c=[],l;try{for(let p of s)if(c.push(p),!Hn(p.key,p.next))throw new Error(d("\u65E0\u6CD5\u5199\u5165\u672C\u673A"));if(l={device:n,restoredAt:Date.now()},
c.push({key:Yu,previous:a}),!Hn(Yu,l))throw new Error(d("\u65E0\u6CD5\u5199\u5165\u6062\u590D\u8BB0\u5F55"))}catch{let p=c.reverse().map(({key:u,previous:f})=>r2(u,f)).every(Boolean);
throw new xi(p?d("\u6062\u590D\u5931\u8D25\uFF0C\u672C\u673A\u6570\u636E\u672A\u66F4\u6539"):d("\u6062\u590D\u5931\u8D25\uFF0C\u90E8\u5206\u672C\u673A\u6570\u636E\u672A\u80FD\u8FD8\u539F"))}
return hA(),NT(),GS(t2),Lr(),l},kE=()=>{if(Keychain.get(ol,il)!=null&&!Keychain.remove(ol,il))throw new xi(d("\u65E0\u6CD5\u6E05\u9664\u4E91\u7AEF\u5B58\u6863\uFF0C\u8BF7\u91CD\u8BD5"))}});function Uw({title:e,icon:t,tone:n,disabled:r,action:o}){let i=n==="destructive"?void 0:r?OE:s2;return createElement(Pe.Button,{buttonStyle:"plain",disabled:r,action:o,accessibilityLabel:e,
role:n==="destructive"?"destructive":void 0},createElement(Pe.HStack,{spacing:6,padding:{horizontal:n==="destructive"?8:14},frame:{minWidth:44,minHeight:44},contentShape:"rect",foregroundStyle:r?
"secondaryLabel":i2[n],glassEffect:i&&{glass:i,shape:"capsule"},background:i?void 0:createElement(Pe.Capsule,{fill:n==="destructive"?"clear":"secondarySystemFill"})},createElement(
Pe.Image,{systemName:t,font:"subheadline",accessibilityHidden:!0}),createElement(Pe.Text,{font:"subheadline",fontWeight:n==="primary"?"semibold":"medium",fixedSize:{horizontal:!1,vertical:!0}},
e)))}var Pe,LE,NE,o2,i2,OE,s2,Vw,ME,_E=A(()=>{Pe=require("scripting");FE();br();v();Se();LE=()=>{try{return DE()}catch{return null}},NE=e=>new Date(e).toLocaleString(Rt(),{year:"nu\
meric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:!1}),o2=e=>e===Ju?d(Ju):e,i2={primary:"systemBlue",secondary:"label",destructive:{light:"#af292f",dark:"\
#ff858a"}},OE=typeof UIGlass>"u"?void 0:UIGlass.regular(),s2=OE?.interactive(!0),Vw=({icon:e,label:t,heading:n})=>createElement(Pe.HStack,{spacing:8},createElement(Pe.Image,{systemName:e,
font:n?19:17,fontWeight:"medium",symbolRenderingMode:n?"monochrome":"palette",foregroundStyle:n?"systemBlue":{primary:"systemBlue",secondary:"secondaryLabel"},frame:{width:24},accessibilityHidden:!0}),
createElement(Pe.Text,{font:n??"footnote",fontWeight:n?"semibold":void 0,foregroundStyle:n?"label":"secondaryLabel",fixedSize:{horizontal:!1,vertical:!0}},t));ME=({onRestored:e,showToast:t})=>{
let[n,r]=(0,Pe.useState)(LE),[o,i]=(0,Pe.useState)(vE),[s,a]=(0,Pe.useState)(!1),c=(0,Pe.useRef)(!1),l=n?.metadata,p=n?.available===!0,u=p?d("\u5907\u4EFD\u65E0\u6CD5\u6062\u590D\uFF0C\u8BF7\u91CD\u65B0\u5907\u4EFD"):
n?d("\u6682\u672A\u8BFB\u53D6\u5230\u4E91\u7AEF\u5B58\u6863"):d("\u65E0\u6CD5\u8BBF\u95EE\u94A5\u5319\u4E32"),f=()=>r(LE()),m=(w,b)=>{try{w(),t("success",b)}catch(S){t("error",Q(S,
"\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5 iCloud \u94A5\u5319\u4E32\u540E\u91CD\u8BD5"))}finally{f()}},h=()=>{c.current||m(EE,d("\u5DF2\u5907\u4EFD\uFF0C\u7B49\u5F85 iCloud \u540C\u6B65"))},
g=()=>{c.current||m(()=>{i(xE()),e()},d("\u5DF2\u6062\u590D\u5230\u672C\u673A"))},y=async()=>{if(!c.current){c.current=!0,a(!0);try{await Xn({title:d("\u6E05\u9664\u4E91\u7AEF\u5B58\u6863\uFF1F"),
message:d("\u53EA\u6E05\u9664\u4E91\u7AEF\u5B58\u6863\uFF0C\u4E0D\u5F71\u54CD\u5DF2\u6062\u590D\u5230\u672C\u673A\u7684\u8D26\u53F7\u6216\u8BBE\u7F6E\u3002"),actions:[{label:d("\u6E05\u9664"),
destructive:!0}]})===0&&m(kE,d("\u5DF2\u8BF7\u6C42\u6E05\u9664\u4E91\u7AEF\u5B58\u6863"))}catch{t("error",d("\u65E0\u6CD5\u6253\u5F00\u6E05\u9664\u786E\u8BA4\uFF0C\u8BF7\u91CD\u8BD5"))}finally{
c.current=!1,a(!1)}}};return createElement(Tt,{title:d("iCloud \u914D\u7F6E\u540C\u6B65"),footer:createElement(Pe.HStack,{spacing:6,alignment:"firstTextBaseline",padding:{horizontal:4},
foregroundStyle:"secondaryLabel"},createElement(Pe.Image,{systemName:"lock",font:"caption",accessibilityHidden:!0}),createElement(Pe.Text,{font:"caption",fixedSize:{horizontal:!1,vertical:!0}},
d("\u5907\u4EFD\u542B\u5DF2\u4FDD\u5B58\u7684\u5BC6\u7801\u3002\u5907\u4EFD\u4F1A\u8986\u76D6\u4E91\u7AEF\u5B58\u6863\uFF1B\u6062\u590D\u4F1A\u8986\u76D6\u672C\u673A\u8D26\u53F7\u548C\u540C\u6B65\u8BBE\u7F6E\u3002")))},
createElement(Pe.VStack,{alignment:"leading",spacing:8,padding:8,frame:{maxWidth:"infinity",alignment:"leading"},onAppear:f},createElement(Pe.VStack,{alignment:"leading",spacing:4,
padding:{bottom:4}},createElement(Vw,{icon:"icloud",heading:l?"title3":"headline",label:l?o2(l.device):u}),l?createElement(Vw,{icon:"icloud.and.arrow.up",label:d("\u5907\u4EFD\u4E8E {0}",
NE(l.backedUpAt))}):null,o?createElement(Vw,{icon:"icloud.and.arrow.down",label:d("\u6062\u590D\u4E8E {0}",NE(o.restoredAt))}):null),createElement(Pe.Divider,{accessibilityHidden:!0}),
createElement(Pe.HStack,{spacing:8,frame:{maxWidth:"infinity"}},createElement(Uw,{title:d("\u5907\u4EFD"),icon:"arrow.up",tone:"primary",disabled:s,action:h}),createElement(Uw,{title:d(
"\u6062\u590D"),icon:"arrow.counterclockwise",tone:"secondary",disabled:s||!l,action:g}),createElement(Pe.Spacer,{minLength:0}),createElement(Uw,{title:d("\u6E05\u9664"),icon:"tras\
h",tone:"destructive",disabled:s||!p,action:y}))))}});function VE({showToast:e}){let[t,n]=(0,Tr.useState)(Dl),r=i=>{i!=="system"&&i!=="zh-Hans"&&i!=="zh-Hant"&&i!=="en"||(ZS(i)?n(i):e("error",d("\u65E0\u6CD5\u4FDD\u5B58\u8BED\u8A00\u8BBE\u7F6E\uFF0C\u8BF7\u91CD\u8BD5")))},
o=d("\u5E94\u7528\u8BED\u8A00");return createElement(Tt,{title:d("\u8BED\u8A00")},createElement(Pt,{title:o,showSeparator:!1},createElement(Tr.Picker,{label:createElement(Tr.Text,null,
o),labelsHidden:!0,pickerStyle:"menu",value:t,onChanged:r},createElement(Tr.Text,{tag:"system"},d("\u8DDF\u968F\u7CFB\u7EDF")),createElement(Tr.Text,{tag:"zh-Hans"},"\u7B80\u4F53\u4E2D\u6587"),
createElement(Tr.Text,{tag:"zh-Hant"},"\u7E41\u9AD4\u4E2D\u6587"),createElement(Tr.Text,{tag:"en"},"English"))))}var Tr,UE=A(()=>{Tr=require("scripting");v();Ei();br()});function BE({title:e,icon:t,detail:n,clearLabel:r=e,pending:o,disabled:i,action:s}){return createElement(Me.HStack,{spacing:8},createElement(Me.Image,{systemName:t,font:"subheadlin\
e",foregroundStyle:"secondaryLabel",frame:{width:22},accessibilityHidden:!0}),createElement(Me.Text,{font:"subheadline",foregroundStyle:"label",fixedSize:{horizontal:!1,vertical:!0}},
e),n===void 0?createElement(Me.Spacer,{minLength:0}):createElement(Me.Text,{font:"footnote",foregroundStyle:"secondaryLabel",monospacedDigit:!0,multilineTextAlignment:"trailing",frame:{
maxWidth:"infinity",alignment:"trailing"},fixedSize:{horizontal:!1,vertical:!0}},n),createElement(Me.Button,{buttonStyle:"plain",disabled:i,accessibilityLabel:r,action:s},createElement(
Me.ZStack,{frame:{minWidth:44,minHeight:44},contentShape:"rect",foregroundStyle:i?"tertiaryLabel":"secondaryLabel"},o?createElement(Me.ProgressView,{progressViewStyle:"circular",controlSize:"\
small",accessibilityHidden:!0}):createElement(Me.Image,{systemName:"trash",font:"subheadline",accessibilityHidden:!0}))))}function zE({language:e,showToast:t}){let{counts:n,busy:r,
onAppear:o,onDisappear:i,clear:s}=c2(t),a=r!==null;return createElement(Tt,{title:d("\u7F13\u5B58\u6E05\u7406")},createElement(Me.VStack,{alignment:"leading",spacing:8,padding:{horizontal:6},
onAppear:o,onDisappear:i},createElement(BE,{title:d("\u6E05\u9664\u6240\u6709"),icon:"externaldrive",disabled:a,pending:r==="all",action:()=>{s()}}),createElement(Me.Divider,{accessibilityHidden:!0}),
ha.map(({id:c})=>{let{title:l,icon:p}=HE[c],u=l(),f=n[c];return createElement(BE,{key:c,title:u,icon:p,detail:a2(f,e),clearLabel:d("\u6E05\u7406{0}",u),disabled:a||f===void 0,pending:r===
c,action:()=>{s(c)}})})))}var Me,HE,a2,c2,GE=A(()=>{Me=require("scripting");xe();v();Se();Fp();br();HE={icons:{title:()=>d("\u5E94\u7528\u56FE\u6807"),icon:"square.grid.2x2"},purchased:{
title:()=>d("\u5DF2\u8D2D\u5217\u8868"),icon:"bag"},versions:{title:()=>d("\u7248\u672C\u7F13\u5B58"),icon:"clock"},appCards:{title:()=>d("App \u8D44\u6599\u7F13\u5B58"),icon:"doc.\
text"}},a2=(e,t)=>{if(e===void 0)return d("\u6B63\u5728\u7EDF\u8BA1\u2026");if("unavailable"in e)return d("\u65E0\u6CD5\u7EDF\u8BA1");let n=r=>r.toLocaleString(t);switch(e.id){case"\
icons":return d("{0} \u5F20\u56FE\u6807",n(e.count));case"purchased":return d("\u8D26\u53F7 {0} \xB7 App {1}",n(e.accounts),n(e.apps));case"versions":return d("iOS {0} \xB7 tvOS {1}",
n(e.ios),n(e.tv));case"appCards":return d("{0} \u6761\u8D44\u6599",n(e.count))}},c2=e=>{let[t,n]=(0,Me.useState)({}),[r,o]=(0,Me.useState)(null),i=(0,Me.useRef)(!1),s=(0,Me.useRef)(
!1),a=(0,Me.useRef)(0),c=async f=>{let m=++a.current,h=await c0(f);if(m!==a.current)return;let g=Object.fromEntries(h.map(y=>[y.id,y]));n(y=>f?{...y,...g}:g)};return{counts:t,busy:r,
onAppear:()=>{s.current||(s.current=!0,c())},onDisappear:()=>{s.current=!1,a.current++},clear:async f=>{if(i.current)return;i.current=!0,o(f??"all");let m=!1;try{if(m=await Xn({title:f?
d("\u6E05\u7406{0}\uFF1F",HE[f].title()):d("\u6E05\u7406\u5168\u90E8\u7F13\u5B58\uFF1F"),message:d("\u4EC5\u6E05\u7406\u672C\u673A\u7F13\u5B58\uFF0C\u4FDD\u7559\u8D26\u53F7\u3001\u914D\u5BF9\u3001\u8BBE\u7F6E\u548C\u5DF2\u4E0B\u8F7D\u7684\u5B89\u88C5\u5305\u3002"),
actions:[{label:d("\u6E05\u7406"),destructive:!0}]})===0,!m)return;await l0(f),e("success",d("\u7F13\u5B58\u5DF2\u6E05\u7406"))}catch(h){e("error",Q(h,"\u65E0\u6CD5\u6E05\u7406\u7F13\u5B58\uFF0C\u8BF7\u91CD\u8BD5"))}finally{
m&&s.current&&await c(f),i.current=!1,o(null)}}}}});var Qu,l2,d2,ef,KE,Vo,Bw,tf,ki=A(()=>{pn();tg();Qu=Ge((e,t)=>t,fs()),l2=({environment:e})=>e,d2=({fallbackRegion:e})=>e,ef=()=>Qu.useSelector(l2),KE=()=>Qu.useSelector(d2),Vo=()=>Qu.
getState().environment,Bw=()=>{Qu.dispatchState(fs())},tf=e=>DT(e)?(Bw(),!0):!1});var WE,$E=A(()=>{Re();Hr();ki();Fp();sr();WE=()=>Vg(async()=>{await s0(),To(),Bw(),KS()})});var ca,qE,p2,jE,ZE=A(()=>{ca=require("scripting");Nl();Xt();v();Se();kc();$E();qE={button:{padding:{horizontal:!0},buttonStyle:"plain"},buttonText:{font:"body",foregroundStyle:"sys\
temRed"}},p2=async(e,t)=>{try{if(await Xn({title:d("\u662F\u5426\u91CD\u7F6E\u5E94\u7528"),message:d("\u91CD\u7F6E\u4F1A\u6E05\u9664\u672C\u673A\u8D26\u53F7\u3001\u914D\u7F6E\u3001\u8BBE\u5907\u914D\u5BF9\u3001\u4E0B\u8F7D\u4EFB\u52A1\u548C\u56FE\u6807\u7F13\u5B58\u3002\u5DF2\u4E0B\u8F7D\u5B8C\u6210\u7684\u5B89\u88C5\u5305\u3001\u7248\u672C\u5386\u53F2\u53CA iCloud \u5907\u4EFD\u4F1A\u4FDD\u7559\u3002"),
actions:[{label:d("\u662F"),destructive:!0}]})!==0)return;e("loading",d("\u91CD\u7F6E\u4E2D")),await WE(),e("success",d("\u91CD\u7F6E\u6210\u529F")),setTimeout(t,1e3)}catch(n){e("e\
rror",dr(n)??d("\u91CD\u7F6E\u5931\u8D25 \u274C"))}},jE=({title:e,showToast:t,dismiss:n})=>createElement(ca.Group,{...tb,listRowBackground:createElement(Fragment,null),listRowSeparator:"\
hidden"},createElement(ca.Section,{padding:!0},createElement(ca.Button,{...qE.button,action:()=>p2(t,n)},createElement(Ie,{...qE.buttonText},e))))});var Fn,u2,YE,XE=A(()=>{Fn=require("scripting");Re();ZD();XD();tE();br();Nw();wE();bE();_E();UE();GE();ZE();Si();Hr();zr();v();u2=({dismiss:e})=>{let{toastConfig:t,showToast:n}=wi(),
[r,o]=(0,Fn.useState)(Rt);return(0,Fn.useEffect)(()=>Wi(o),[]),createElement(Fn.NavigationStack,null,createElement(Fn.ZStack,{frame:{maxWidth:"infinity",maxHeight:"infinity"}},createElement(
Bt,null),createElement(Fn.List,{toast:t,navigationTitle:d("\u8BBE\u7F6E"),scrollContentBackground:"hidden",listRowBackground:createElement(Fn.Rectangle,{fill:"clear"}),listStyle:"p\
lain",listSectionSpacing:5},createElement(ME,{onRestored:To,showToast:n}),createElement(Tt,{title:d("\u8BBE\u5907\u914D\u5BF9")},createElement(ju,{showToast:n,presentation:"setting\
s",copy:qu()})),createElement(eE,{initialValue:q.install,onChange:i=>q.install=i}),createElement(VE,{showToast:n}),createElement(zE,{language:r,showToast:n}),createElement(jD,{initialValue:q.
download,onChange:i=>q.download=i}),createElement(YD,{initialValue:q.notification,onChange:i=>q.notification=i}),createElement(yE,{initialValue:q.appearance,onChange:i=>q.appearance=
i}),createElement(SE,{initialValue:q.experimental,onChange:i=>q.experimental=i}),createElement(jE,{title:d("\u91CD\u7F6E\u5E94\u7528"),showToast:n,dismiss:e}))))},YE=u2});var sl,JE,QE=A(()=>{sl=require("scripting");Ac();v();Se();JE=(e,t)=>{let n=(0,sl.useRef)(!1),[r,o]=(0,sl.useState)(!1),[i,s]=(0,sl.useState)(null),a=async(c,l,p,u)=>{if(!n.current){
if(!c||!l)return s({reason:d("\u8BF7\u8F93\u5165\u7528\u6237\u540D\u3001\u5BC6\u7801")}),!1;n.current=!0,o(!0),s(null),t?.(!0);try{return await e(c,l,p),!0}catch(f){return!p&&f instanceof
Wo?u():s({reason:f}),!1}finally{n.current=!1,o(!1),t?.(!1)}}};return{busy:r,error:i?kl(i.reason):"",handleLogin:a}}});function tx(e){let t=e?"dark":"light";return Object.hasOwn(Hw,t)||(Hw[t]=f2(t)),Hw[t]}var ex,f2,Hw,nx=A(()=>{ex=require("scripting");v();ns();f2=e=>{if(!(typeof ex.Script?.directory!=
"string"||typeof UIImage>"u"||typeof UIImage.fromData!="function"))try{return UIImage.fromData(Ub(`assets/account-glass/login-${e}.png`),2)??void 0}catch(t){console.warn(d("\u8D26\u53F7\u6750\u8D28\u8BFB\u53D6\u5931\
\u8D25"),e,t);return}},Hw={}});var la,m2,rx,ox=A(()=>{la=require("scripting");zr();nx();m2={top:20,bottom:20,leading:20,trailing:20},rx=({radius:e})=>createElement(la.EnvironmentValuesReader,{keys:["colorScheme"]},
({colorScheme:t})=>{let n=t==="dark",r=tx(n);return r?createElement(la.Image,{image:r,resizable:{capInsets:m2},clipShape:{type:"rect",cornerRadius:e,style:"continuous"},allowsHitTesting:!1,
accessibilityHidden:!0}):createElement(la.RoundedRectangle,{cornerRadius:e,fill:n?iu.dark:iu.light,allowsHitTesting:!1,accessibilityHidden:!0})})});var ix,al,zw,sx,ax,cl,ll=A(()=>{ix=require("scripting");ox();al=18,zw={background:createElement(rx,{radius:al}),overlay:createElement(ix.RoundedRectangle,{padding:-.5,cornerRadius:al,
fill:"clear",allowsHitTesting:!1,accessibilityHidden:!0,stroke:{shapeStyle:{light:"rgba(255,255,255,0.56)",dark:"rgba(255,255,255,0.30)"},strokeStyle:{lineWidth:.5}}}),shadow:{color:"\
rgba(72,88,120,0.16)",radius:12,y:5}},sx={padding:{horizontal:16,vertical:12},frame:{maxWidth:"infinity",minHeight:56,alignment:"leading"},...zw},ax=UIGlass.clear().tint("rgba(30,1\
26,218,0.16)").interactive(!1),cl={light:"#084D91",dark:"#B9DEFF"}});function nf({label:e,prompt:t,value:n,onChanged:r,keyboardType:o,textContentType:i,autofocus:s,disabled:a,revealTransition:c,secure:l=!1,showPassword:p=!1,onTogglePassword:u,grouped:f=!1}){
let m=n.length>0,h=l&&!!u,g=(m?44:0)+(h?44:0);return createElement(yt.VStack,{alignment:"leading",spacing:f?0:7,padding:f?{top:9,bottom:4}:void 0,allowsHitTesting:!a,transition:c},
f?createElement(yt.Text,{font:"footnote",foregroundStyle:"secondaryLabel"},e):createElement(Ie,{font:"callout",foregroundStyle:"secondaryLabel"},e),createElement(yt.ZStack,{alignment:"\
trailing"},createElement(yt.HStack,{...f?g2:sx},l&&!p?createElement(yt.SecureField,{title:"",accessibilityLabel:e,prompt:t,value:n,onChanged:y=>{a||r(y)},textContentType:"password",
textFieldStyle:"plain",padding:{trailing:g}}):createElement(yt.TextField,{title:"",accessibilityLabel:e,prompt:t,value:n,onChanged:y=>{a||r(y)},keyboardType:o,textContentType:i??(l?
"password":"username"),autofocus:s,textFieldStyle:"plain",textInputAutocapitalization:"never",padding:{trailing:g}})),createElement(yt.HStack,{spacing:0,padding:f?void 0:{trailing:8}},
m&&createElement(yt.Button,{action:()=>{a||r("")},buttonStyle:"plain",disabled:!!a,accessibilityLabel:d("\u6E05\u7A7A{0}",e)},createElement(yt.Image,{systemName:"xmark.circle.fill",
font:17,foregroundStyle:"secondaryLabel",frame:{width:44,height:44},contentShape:"rect"})),h&&createElement(yt.Button,{action:()=>{a||u?.()},buttonStyle:"plain",disabled:!!a,accessibilityLabel:p?
d("\u9690\u85CF\u5BC6\u7801"):d("\u663E\u793A\u5BC6\u7801")},createElement(yt.Image,{systemName:p?"eye.slash":"eye",font:17,foregroundStyle:"secondaryLabel",frame:{width:44,height:44},
contentShape:"rect"})))))}var yt,g2,cx=A(()=>{yt=require("scripting");Xt();ll();v();g2={frame:{maxWidth:"infinity",minHeight:44,alignment:"leading"}}});function dx({action:e,disabled:t,loading:n,title:r}){let o=(0,ft.useObservable)(n?1:0),i=o.value,s={animation:lx,value:i};return(0,ft.useEffect)(()=>{withAnimation(lx,()=>o.setValue(
n?1:0))},[n]),createElement(ft.ZStack,{frame:{maxWidth:"infinity",minHeight:Uo,maxHeight:Uo}},createElement(ft.ZStack,{allowsHitTesting:!1,accessibilityHidden:!0},createElement(ft.GeometryReader,
null,({size:a})=>createElement(ft.Rectangle,{fill:"clear",modifiers:(0,ft.modifiers)().frame({width:a.width+(Math.min(a.width,Uo)-a.width)*i,height:Uo}).glassEffect({glass:ax,shape:{
type:"rect",cornerRadius:al+(Uo/2-al)*i,style:"circular"}}).animation(s).frame({width:a.width,height:Uo})})),createElement(ft.Text,{font:"body",fontWeight:"semibold",foregroundStyle:cl,
fixedSize:!0,hidden:n,accessibilityHidden:!0},r),createElement(ft.ProgressView,{progressViewStyle:"circular",tint:cl,hidden:!n,accessibilityHidden:!0})),createElement(ft.Button,{buttonStyle:"\
plain",action:()=>{!t&&!n&&e()},disabled:t||n,accessibilityLabel:n?d("\u6B63\u5728\u767B\u5F55"):r,accessibilityValue:n?d("\u8BF7\u7A0D\u5019"):t?d("\u6682\u4E0D\u53EF\u7528"):""},
createElement(ft.Rectangle,{fill:"clear",frame:{maxWidth:"infinity",minHeight:Uo,maxHeight:Uo},contentShape:"rect"})))}var ft,lx,Uo,px=A(()=>{ft=require("scripting");ll();v();lx=Animation.
smooth({duration:.36}),Uo=56});function fx({account:e,login:t,onSubmittingChange:n,onSuccess:r}){let[o,i]=(0,Ln.useState)(()=>e?{username:e.account,password:e.password}:ux),[s,a]=(0,Ln.useState)(""),[c,l]=(0,Ln.useState)(
!1),[p,u]=(0,Ln.useState)(!1),{busy:f,error:m,handleLogin:h}=JE(t,n),g=f||s.length>0&&s.length!==6,y=S=>{withAnimation(Animation.easeOut(.2),()=>u(S))},w=async()=>{if(g)return;let S=await h(
o.username,o.password,s,()=>y(!0));S!==void 0&&(s&&a(""),S&&(i(ux),l(!1),u(!1),r?.()))},b=S=>{i(T=>({...T,...S})),a(""),p&&y(!1)};return createElement(Ln.VStack,{spacing:16},createElement(
Ln.VStack,{spacing:0,padding:{horizontal:16},...zw},createElement(nf,{label:"Apple ID",prompt:"example@icloud.com",value:o.username,onChanged:S=>b({username:S}),disabled:f,grouped:!0}),
createElement(Ln.Divider,null),createElement(nf,{label:d("\u5BC6\u7801"),prompt:"\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",value:o.password,onChanged:S=>b({password:S}),
disabled:f,grouped:!0,secure:!0,showPassword:c,onTogglePassword:()=>l(!c)})),createElement(dx,{title:s?d("\u9A8C\u8BC1\u5E76\u767B\u5F55"):d("\u767B\u5F55"),loading:f,disabled:g,action:w}),
p?createElement(nf,{label:d("\u9A8C\u8BC1\u7801"),prompt:d("\u8F93\u5165 6 \u4F4D\u9A8C\u8BC1\u7801"),value:s,onChanged:S=>a(S.replace(/\D/g,"").slice(0,6)),keyboardType:"numberPad",
textContentType:"oneTimeCode",disabled:f,autofocus:!0,revealTransition:Transition.opacity()}):null,m?createElement(Ln.Text,{font:"footnote",foregroundStyle:"systemRed",frame:{maxWidth:"\
infinity",alignment:"leading"}},m):null)}var Ln,ux,mx=A(()=>{Ln=require("scripting");QE();cx();px();ll();v();ux={username:"",password:""}});function rf({title:e=d("\u767B\u5F55 Apple \u8D26\u53F7"),sharedScroll:t=!1,...n}){let r=createElement(Nn.VStack,{spacing:22,frame:{maxWidth:Device.isiOSAppOnMac?432:480},padding:{
horizontal:24,top:t&&!Device.isiOSAppOnMac?40:24,bottom:28}},createElement(Nn.HStack,{spacing:12,frame:{maxWidth:"infinity",alignment:"leading"}},createElement(Nn.Image,{systemName:"\
person.crop.circle",font:23,foregroundStyle:cl,frame:{width:44,height:44},background:createElement(Nn.RoundedRectangle,{cornerRadius:13,fill:{light:"rgba(44,125,202,0.14)",dark:"rg\
ba(126,190,245,0.20)"}}),accessibilityHidden:!0}),createElement(Nn.Text,{font:"title3",fontWeight:"semibold"},e)),createElement(fx,{...n}));return t?r:createElement(Nn.ScrollView,{
frame:{maxWidth:"infinity",maxHeight:"infinity"},scrollDismissesKeyboard:"interactively"},r)}var Nn,gx=A(()=>{Nn=require("scripting");mx();ll();v()});function Gw({showsAccounts:e,accounts:t,login:n}){let r=(0,Ct.useObservable)(e?1:0),o=r.value,i={value:o,animation:hx},s=Device.isiOSAppOnMac;(0,Ct.useEffect)(()=>{e&&Keyboard.hide(),
withAnimation(hx,()=>{r.setValue(e?1:0)})},[e]);let a=c=>{let l=c.width>=y2&&c.height>yx,p=l?Math.min(w2,c.height-yx):0,u=s||l?c.height:void 0;return createElement(Ct.ScrollView,{frame:h2,
scrollDismissesKeyboard:"interactively"},createElement(Ct.ZStack,{alignment:"top",frame:of},createElement(Ct.VStack,{spacing:0,frame:u?{...of,minHeight:u}:of,modifiers:(0,Ct.modifiers)().
opacity(1-o).rotation3DEffect({degrees:-180*o,axis:{y:1},anchor:"center",perspective:.5}).animation(i),allowsHitTesting:!e,disabled:e,accessibilityHidden:e},createElement(Ct.VStack,
{spacing:0,padding:p?{bottom:p}:void 0},n)),createElement(Ct.VStack,{spacing:0,frame:of,modifiers:(0,Ct.modifiers)().opacity(o).rotation3DEffect({degrees:180*(1-o),axis:{y:1},anchor:"\
center",perspective:.5}).animation(i),allowsHitTesting:e,disabled:!e,accessibilityHidden:!e},t(c))))};return createElement(Ct.GeometryReader,null,({size:c})=>a(c))}var Ct,h2,of,hx,
y2,yx,w2,wx=A(()=>{Ct=require("scripting"),h2={maxWidth:"infinity",maxHeight:"infinity"},of={maxWidth:"infinity"},hx=Animation.smooth({duration:.64}),y2=760,yx=460,w2=100});function A2({action:e,disabled:t}){return createElement(Ve.Button,{title:"",systemImage:"plus",accessibilityLabel:d("\u6DFB\u52A0\u8D26\u53F7"),disabled:t,action:e})}function T2(e={}){
let{authState:t,accounts:n,login:r,deselectAccount:o,switchAuthSession:i,deleteAccount:s}=$n(),[a,c]=(0,Ve.useState)(null),l=(0,Ve.useRef)(null),p=(0,Ve.useRef)(0),[u,f]=(0,Ve.useState)(
!1),m=n.length>0,h=(0,Ve.useRef)({accounts:n,activeAccount:t.account});m&&(h.current={accounts:n,activeAccount:t.account});let g=b=>{let S=oC();if(l.current||!S.length||b&&!S.some(
P=>P.account===b.account))return;let T={id:++p.current,account:b};l.current=T,c(T)},y=b=>{b!==void 0&&l.current?.id!==b||(l.current=null,c(null),f(!1))};(0,Ve.useEffect)(()=>{m||y()},
[m]);let w=m&&(!a?.account||n.some(b=>b.account===a.account.account));return createElement(Ve.NavigationStack,null,createElement(Ve.ZStack,{frame:S2,navigationTitle:d("\u8D26\u53F7"),
navigationBarTitleDisplayMode:"large",toolbar:{topBarLeading:createElement($r,null),topBarTrailing:m?createElement(A2,{disabled:a!==null,action:()=>g()}):void 0,primaryAction:createElement(
Ve.NavigationLink,{accessibilityLabel:d("\u8BBE\u7F6E"),destination:createElement(YE,{dismiss:Ve.Navigation.useDismiss()})},createElement(Ve.Image,{systemName:"gear"}))},sheet:{isPresented:w&&
a!==null,onChanged:b=>{!b&&a&&y(a.id)},content:a?createElement(Ve.NavigationStack,{presentationSizing:Device.isiOSAppOnMac?"fitted":void 0,frame:Device.isiOSAppOnMac?b2:void 0},createElement(
Ve.ZStack,{navigationBarTitleDisplayMode:"inline",interactiveDismissDisabled:u,toolbar:{cancellationAction:createElement(Ve.Button,{title:d("\u5173\u95ED"),systemImage:"xmark",allowsHitTesting:!u,
action:()=>{u||y(a.id)}})}},createElement(Bt,null),createElement(rf,{key:a.id,login:r,account:a.account,title:a.account?d("\u91CD\u65B0\u767B\u5F55"):d("\u6DFB\u52A0 Apple \u8D26\u53F7"),
onSubmittingChange:b=>{l.current?.id===a.id&&f(b)},onSuccess:()=>y(a.id)}))):createElement(Ve.EmptyView,null)}},createElement(Bt,null),createElement(Gw,{showsAccounts:m,accounts:b=>createElement(
kw,{...h.current,viewport:b,onSwitch:i,onDelete:s,onDeselect:o,onLogin:g}),login:createElement(rf,{login:r,sharedScroll:!0})})))}var Ve,S2,b2,Sx,bx=A(()=>{Ve=require("scripting");$c();
zr();Hr();Ac();$D();XE();gx();wx();v();S2={maxWidth:"infinity",maxHeight:"infinity"},b2={idealWidth:504,idealHeight:400};Sx=T2});var sf,I2,Li,mn,Kw,Ax,Tx,Ix,Px,Cx,Rx,qw,vx,Ir,Ni,Fi,Dx,jw,Ex,$w,xx,Ww,Zw,P2,On=A(()=>{Re();bt();cr();An();ro();Ao();ar();ks();pn();ui();v();Lt();ar();sf=(e,t)=>t.localeCompare(e,void 0,
{numeric:!0}),I2=(e,t)=>sf(e.version,t.version)||sf(e.number,t.number)||sf(e.id,t.id),Li=()=>cn().accounts.map(({account:e})=>e),mn=e=>st.accountRevision(e),Kw=new Map,Ax=async e=>{
let t=Te(e),n=Kw.get(t);if(n)return n;let r=cn().accounts.find(i=>Te(i.account)===t);if(!r)throw new Error(d("\u8BF7\u5148\u5230\u300C\u8D26\u53F7\u300D\u9875\u767B\u5F55"));let o=st.
login({appleId:r.account,password:r.password}).finally(()=>Kw.delete(t));Kw.set(t,o),await o},Tx=e=>{let t=new Map;for(let r of e){if(!tr(r))continue;let o=t.get(r.id);if(o&&(ln(o)||
!ln(r)))continue;let i=r.latest??r.unavailableLatest;t.set(r.id,{...r,latest:i})}let n=r=>{let o=Date.parse(r.updatedAt??"");return Number.isFinite(o)?o:-1/0};return[...t.values()].
sort((r,o)=>n(o)-n(r)||r.name.localeCompare(o.name)||r.id.localeCompare(o.id))},Ix=async e=>{let t=await new st(e).readCachedApps();return t&&Tx(t)},Px=async(e,t,n=!1)=>Tx(await new st(
e).listApps(t,n)),Cx=async(e,t)=>(await new st(e).listVersions(t.id,t.platform)).sort(sf),Rx=async(e,t,n)=>(await new st(e).listBuilds(t.id,t.platform,n)).sort(I2),qw=(e,t,n)=>new st(
e).getBuildInfo(t.id,n.id),vx=(e,t)=>{if(!e.availabilityPending||t?.id!==e.id||!t.available||!t.size)return e;let n=e.version||t.version,r=e.expiration?Date.parse(e.expiration):1/0,
o=t.expiration?Date.parse(t.expiration):1/0;return!n||!(Math.min(r,o)>Date.now())?e:{...e,version:n,number:e.number||t.number,size:t.size,available:!0,availabilityPending:void 0,expiration:r<=
o?e.expiration:t.expiration}},Ir=(e,t,n)=>({id:e,tf:!0,externalVersionId:n?.id,buildNumber:n?.number?.trim(),tfEnvironment:[t]}),Ni=(e,t)=>!Device.isiOSAppOnMac&&ln(e)&&!!t?.id&&!!t.
number&&!!t.version&&Fr(t,"default"),Fi=Ge((e,t)=>{if(!t)return e;let n=new Map(e);return t.preparing===void 0?n.delete(t.key):n.set(t.key,t.preparing),n},new Map),Dx=Fi.useSelector,
jw=async(e,t,n,{controlExisting:r=!1,signal:o}={})=>{if(!e.trim()||!t.bundleId||!/^\d+$/.test(t.id)||!n.number.trim()||!Ni(t,n))throw new Error(d("\u6B64 TestFlight \u6784\u5EFA\u5DF2\u4E0D\u53EF\u4E0B\u8F7D"));
o?.throwIfAborted();let i={...Ir(t.id,"default",n),name:t.name,folder:q.file.folder,displayVersion:n.version},s=gt(i);if(Fi.getState().has(s))return;let a=Ae(s);Fi.dispatchState({type:"\
set",key:s,preparing:!a.down||a.status==="completed"});try{await En(),o?.throwIfAborted(),ur(s);let c=Ae(s);if(c.down&&c.status!=="completed"){if(c.down.installMode!=="stream")throw new Error(
d("\u6B64\u6784\u5EFA\u5DF2\u6709\u4E0B\u8F7D\u4EFB\u52A1\uFF0C\u8BF7\u5728\u300C\u4E0B\u8F7D\u300D\u9875\u67E5\u770B"));r&&c.status&&["fetching","downloading","paused","interrupte\
d","failed","cancelled"].includes(c.status)&&Qt(s,c.down);return}Fi.getState().get(s)||Fi.dispatchState({type:"set",key:s,preparing:!0});let l=await new st(e).getDownloadInfo(t,n,"\
default",o);o?.throwIfAborted(),ur(s);let p=Ae(s);if(p.status==="deleted"&&c.status!=="deleted"||p.down&&p.status!=="completed")throw new Error(d("\u4E0B\u8F7D\u4EFB\u52A1\u6216\u8F93\u51FA\u5DF2\u6539\u53D8\uFF0C\u672A\u521B\u5EFA TestFlight \u4EFB\u52A1"));
Jo(l.guid,d("\u8BBE\u5907 GUID \u5DF2\u6539\u53D8\uFF0C\u672A\u521B\u5EFA TestFlight \u4EFB\u52A1"));let u={...i,ipaFileKey:`${kt(i)}_${i.buildNumber}_default`,bundleId:t.bundleId,
icon:t.icon,accountEmail:e,installMode:"stream",url:"",totalSize:l.totalSize};Dn(s,{down:u,status:"fetching"});try{Qt(s,u,!0,l)}catch(f){throw Dn(s,{status:"failed",errorMessage:f instanceof
Error?f.message:String(f)}),f}}finally{Fi.dispatchState({type:"set",key:s})}},Ex=async(e,t,n)=>(await Promise.allSettled(e.map(async({app:o,installedAccount:i,downloadOptions:s})=>{
let a=n==="iphone"?s.filter(f=>f.iphoneCompatible):s,c=f=>{let m=f&&Te(f);return m?a.find(({account:h})=>Te(h)===m):void 0},l=c(i)??c(t)??a[0];if(!l)throw new Error(d("\u6B64 TestFlight\
 \u6784\u5EFA\u5DF2\u4E0D\u53EF\u4E0B\u8F7D"));if(n===void 0){await jw(l.account,o,o.latest);return}let p=gt(Ir(o.id,"default",o.latest)),u=Ae(p);Fi.getState().has(p)||u.down?.installMode===
"stream"&&u.status!=="completed"&&u.status!=="deleted"||await Zw(l.account,o,o.latest,n,{controlExisting:!1})}))).filter(o=>o.status==="rejected").length,$w=(e,t)=>!!e.accountEmail&&
Te(e.accountEmail)===Te(t),xx=async({account:e,appId:t,environment:n,build:r})=>{if(!r?.id||!r.number?.trim())return!1;let o=gt(Ir(t,n,r)),{down:i,status:s}=Ae(o);return!i?.tf||!$w(
i,e)||!s||s==="completed"||s==="deleted"?!1:(await Wp([{id:o,source:"task",appId:t,appKey:kt(i),taskKey:o,status:s,tf:!0,externalVersionId:i.externalVersionId,buildNumber:i.buildNumber,
tfEnvironment:i.tfEnvironment,accountEmail:i.accountEmail,installMode:i.installMode}]),!0)},Ww=new Set,Zw=async(e,t,n,r,o)=>{if(!ln(t))throw new Error(d("\u5F53\u524D\u4EC5\u652F\u6301\u4E0B\u8F7D iOS \u683C\u5F0F\u7684 Beta \u5305"));
if(typeof n.id!="string"||!n.id.trim())throw new Error(d("TestFlight \u6784\u5EFA\u7F3A\u5C11\u7248\u672C ID\uFF0C\u672A\u521B\u5EFA\u4E0B\u8F7D\u4EFB\u52A1"));if(!/^\d+$/.test(t.id)||
!n.version||!t.name||/[\\/\x00-\x1f]/.test(`${t.name}${n.version}`))throw new Error(d("TestFlight \u6784\u5EFA\u7684\u6587\u4EF6\u540D\u65E0\u6548"));let i=n.number?.trim();if(!i||
/[\\/\x00-\x1f]/.test(i))throw new Error(d("TestFlight \u6784\u5EFA\u7F3A\u5C11\u6709\u6548\u7684\u6784\u5EFA\u53F7\uFF0C\u672A\u521B\u5EFA\u4E0B\u8F7D\u4EFB\u52A1"));let s={...Ir(
t.id,r,n),name:t.name,folder:q.file.folder,displayVersion:n.version},a=`${kt(s)}_${i}_${s.tfEnvironment.join("-")}`,c=gt(s);await En(),o?.signal?.throwIfAborted(),ur(c);let l=Ae(c);
if(o?.controlExisting===!1&&l.down&&l.status!=="completed"&&l.status!=="deleted")return;if(l.down?.installMode==="stream")throw new Error(d("\u6B64\u6784\u5EFA\u5DF2\u6709\u4E0B\u8F7D\u4EFB\u52A1\uFF0C\u8BF7\u5728\u300C\u4E0B\u8F7D\u300D\u9875\u67E5\u770B"));
let p=l.down?.tf&&$w(l.down,e)?l.down:void 0;if(p&&l.status==="fetching"){Et.findTaskById(c)?.cancel();return}if(p&&l.status&&["downloading","queued","cancelled","failed"].includes(
l.status)){Qt(c,p);return}if(l.down&&l.status!=="completed"){if(!$w(l.down,e))throw new Error(d("\u6B64\u6784\u5EFA\u6709\u5176\u4ED6\u8D26\u53F7\u7684\u4E0B\u8F7D\u4EFB\u52A1\uFF0C\u8BF7\u5148\u5728\u300C\u4E0B\u8F7D\u300D\u9875\u5904\u7406"));
return}let u=o?.signal;u?.throwIfAborted(),o?.onStart?.();let f=ot({...s,ipaFileKey:a}),m=await gp();u?.throwIfAborted();let h=Object.values(m).find(k=>k.tf&&vr(k)===c);if(h)return Vt(),
h.path;if(!Fr(n,r))throw new Error(d("\u6B64 TestFlight \u6784\u5EFA\u5DF2\u4E0D\u53EF\u4E0B\u8F7D"));let g=await new st(e).getDownloadInfo(t,n,r,u);u?.throwIfAborted();let y=k=>FileManager.
existsSync(k)||$C(k,c),{url:w,totalSize:b,dpInfo:S,guid:T,sinf:P,iTunesMetadata:I}=g;Jo(T,d("\u8BBE\u5907 GUID \u5DF2\u6539\u53D8\uFF0C\u672A\u4FDD\u5B58 TestFlight \u4E0B\u8F7D\u6750\u6599"));
let R={...s,buildNumber:i,ipaFileKey:a,url:w,totalSize:b,bundleId:t.bundleId,icon:t.icon,accountEmail:e},C=f,F=FileManager.existsSync(C)&&await Ji(R,C);u?.throwIfAborted(),ur(c);let O=Ae(
c);if(O.down&&O.status!=="completed")throw new Error(d("\u6B64\u6784\u5EFA\u5DF2\u6709\u4E0B\u8F7D\u4EFB\u52A1\uFF0C\u8BF7\u5728\u300C\u4E0B\u8F7D\u300D\u9875\u67E5\u770B"));if(F)return Vt(),
C;if(y(C))throw new Error(d("\u5DF2\u6709\u540C\u540D TestFlight IPA\uFF0C\u8BF7\u5148\u79FB\u8D70\u65E7\u6587\u4EF6"));let M=Ft(R);if(FileManager.existsSync(M))throw new Error(d("\
\u5DF2\u6709\u540C\u540D\u4E34\u65F6 ZIP\uFF0C\u8BF7\u5148\u79FB\u8D70\u65E7\u6587\u4EF6"));if(Ww.has(c))throw new Error(d("\u6B64\u6784\u5EFA\u6B63\u5728\u4FDD\u5B58\u4E0B\u8F7D\u6750\u6599\uFF0C\u8BF7\u7A0D\u540E\u67E5\u770B"));
let D=()=>{u?.throwIfAborted(),ur(c);let k=Ae(c);if(k.status==="deleted"&&O.status!=="deleted"||k.down&&k.status!=="completed"||y(C)||FileManager.existsSync(M))throw new Error(d("\u4E0B\
\u8F7D\u4EFB\u52A1\u6216\u8F93\u51FA\u5DF2\u6539\u53D8\uFF0C\u672A\u521B\u5EFA TestFlight \u4EFB\u52A1"));Jo(T,d("\u8BBE\u5907 GUID \u5DF2\u6539\u53D8\uFF0C\u672A\u521B\u5EFA TestFlight \u4EFB\u52A1"))};
Ww.add(c),await P2(c,R,{dpInfo:S,sinf:P,metadata:I?JSON.stringify(I):null},D).finally(()=>Ww.delete(c))},P2=async(e,t,n,r)=>{let o=lr(t);if(!o)throw new Error(d("TestFlight \u4EFB\u52A1\u7F3A\u5C11\u8D26\u53F7\u6216\
\u6784\u5EFA\u4FE1\u606F"));await Kn.put(o,n);try{r()}catch(i){throw await Kn.remove(o),i}Dn(e,{down:t,status:"fetching",localPath:void 0,localSize:0,errorMessage:void 0});try{Qt(e,
t)}catch(i){throw Dn(e,{status:"failed",errorMessage:i instanceof Error?i.message:String(i)}),i}}});var af,Yw,C2,kx,Fx=A(()=>{On();af=e=>e.updatedAt?Date.parse(e.updatedAt):-1/0,Yw=(e,t)=>{let n=e.latest;return ln(e)&&!!n&&(n.available||n.deviceIncompatible)&&!!n.id&&!!n.version&&
!!n.number.trim()&&(!n.expiration||Date.parse(n.expiration)>t)},C2=(e,t,n)=>{let r=+!!Yw(t.app,n)-+!!Yw(e.app,n),o=e.app.latest,i=t.app.latest;return r||!o||!i?r||af(t.app)-af(e.app):
i.version.localeCompare(o.version,void 0,{numeric:!0})||i.number.localeCompare(o.number,void 0,{numeric:!0})||i.id.localeCompare(o.id,void 0,{numeric:!0})||Number(i.available)-Number(
o.available)},kx=e=>{let t=Date.now(),n=1/0,r=new Map;for(let{account:i,apps:s}of e)for(let a of s){if(!tr(a))continue;let c=Date.parse(a.buildExpiration??""),l=Date.parse(a.latest?.
expiration??"");c>t&&(n=Math.min(n,c)),l>t&&(n=Math.min(n,l));let p=r.get(a.id)??[];p.push({account:i,app:a}),r.set(a.id,p)}let o=[...r].map(([i,s])=>{let a=s.reduce((u,f)=>C2(u,f,
t)>0?f:u),c=a.app.latest,l=c?s.filter(({app:u})=>Yw(u,t)&&u.latest?.id===c.id&&u.latest.number===c.number):[],p=l.filter(({app:u})=>u.latest?.available);return{...a,id:i,sourceAccounts:s.
map(u=>u.account),downloadAccounts:l.map(u=>u.account),...p.length!==l.length&&{iphoneDownloadAccounts:p.map(u=>u.account)}}});return o.sort((i,s)=>af(s.app)-af(i.app)||i.app.name.
localeCompare(s.app.name)||i.id.localeCompare(s.id)),{items:o,nextExpiration:n}}});var Bo,Lx,Jw,Xw,Nx,Qw,Ox,Mx,_x,Vx,cf,dl=A(()=>{Bo=require("scripting");On();Se();Lx=(e,t)=>t.pending??=e().then(n=>(t.state={status:"ready",result:n},t.state)).finally(()=>{t.pending=
void 0}),Jw=(e,t,n)=>{let[r,o]=(0,Bo.useState)(()=>t.state??{status:"loading"}),i=(0,Bo.useRef)(r.status==="ready"),s=(0,Bo.useRef)(!1),a=(0,Bo.useRef)(!0);(0,Bo.useEffect)(()=>(a.
current=!0,()=>{a.current=!1}),[]);let c=async(u=!1)=>{if(!s.current){s.current=!0,i.current=!0;try{let f=await(u&&n?n():Lx(e,t));a.current&&o(f)}catch(f){a.current&&o({status:"fai\
led",message:Q(f,"\u65E0\u6CD5\u52A0\u8F7D TestFlight\uFF0C\u8BF7\u91CD\u8BD5")})}finally{s.current=!1}}};return{state:r,start:()=>{i.current||c(!0)},reload:()=>{if(!s.current)return o(
{status:"loading"}),c()}}},Xw=new WeakMap,Nx=(e,t)=>{for(let n of t??[])Xw.get(n)?.delete(e)},Qw=(e,t)=>{let n=Xw.get(t)??new Map;Xw.set(t,n);let r=n.get(e)??{versions:{},builds:new Map,
details:new Map};return n.set(e,r),r},Ox=(e,t)=>Jw(()=>Cx(e,t),Qw(e,t).versions),Mx=(e,t,n)=>{let{builds:r}=Qw(e,t),o=r.get(n)??{};return r.set(n,o),Jw(()=>Rx(e,t,n),o)},_x=(e,t,n)=>{
let{details:r}=Qw(e,t),o=r.get(n)??{};return r.set(n,o),o},Vx=(e,t,n)=>{let r=_x(e,t,n.id),o;return()=>o??=r.state?Promise.resolve(r.state):Lx(()=>qw(e,t,n),r)},cf=(e,t,n,r)=>Jw(()=>qw(
e,t,n),_x(e,t,n.id),r)});var gn,R2,v2,Ux,Bx=A(()=>{gn=require("scripting");pn();On();dl();R2=()=>Ge((e,t)=>{if(!t)return e;let n=new Map(e);return t.job?n.set(t.account,t.job):n.delete(t.account),n},new Map),
v2=(e,t)=>{if(!e||e===t)return t;let n=new Map(e.map(o=>[o.id,o])),r=t.map(o=>{let i=n.get(o.id);return i&&(i===o||JSON.stringify(i)===JSON.stringify(o))?i:o});return r.length===e.
length&&r.every((o,i)=>o===e[i])?e:r},Ux=(e,t,n,r,o)=>{let[i,s]=(0,gn.useState)(0),[a]=(0,gn.useState)(R2),c=(0,gn.useMemo)(()=>new Map,[n]),l=(0,gn.useRef)(new WeakSet),p=(0,gn.useCallback)(
w=>l.current.has(w),[]),u=(0,gn.useCallback)(()=>s(w=>w+1),[]),f=()=>o.whenSettled(u);(0,gn.useEffect)(()=>()=>{o.cancelSettled(u)},[o,u]);let m=w=>{let b=t.delete(w),S=c.delete(w);
(b||S)&&f()},h=(0,gn.useCallback)((w,b=!1)=>{if(n.aborted)return Promise.resolve();let S=mn(w);if(S===void 0)return m(w),Promise.resolve();let T=a.getState().get(w);if(T?.generation===
S&&(!b||T.manual))return T.promise;let P=()=>!n.aborted&&a.getState().get(w)?.promise===C,I=(F,O=!1)=>{if(n.throwIfAborted(),!P()||mn(w)!==S)return;let M=t.get(w),D=v2(M,F),k=D!==M,
N=O&&c.delete(w);k&&O&&!M&&D.length&&l.current.add(D),k&&O&&r.remember(w,S,D),k&&t.set(w,D),(k||N)&&f()},R=async()=>{if(b||t.has(w))return;let F=await r.read(w,S);F!==void 0&&I(F)},
C=Promise.resolve().then(async()=>{try{if(await R(),!P()||mn(w)!==S)return;I(await Px(w,n,b),!0)}catch(F){if(!P())return;let O=mn(w);if(O!==void 0&&O!==S)return;O===void 0&&t.delete(
w),c.set(w,F),f()}}).finally(()=>{P()&&a.dispatchState({type:"set",account:w})});return a.dispatchState({type:"set",account:w,job:{promise:C,generation:S,manual:b}}),C},[t,n,r,a,o,
u]),g=(w=!1)=>{if(w&&!n.aborted)for(let b of e)Nx(b,t.get(b));return Promise.all(e.map(b=>h(b,w)))},y=w=>a.getState().has(w);return{revision:i,useCatalogJobs:a.useSelector,isAccountLoading:y,
refreshAccount:h,refresh:g,errors:c,clearAccount:m,isColdArrival:p}}});var Ke,Hx,zx,Gx,Kx=A(()=>{Ke=require("scripting");v();Se();On();Fx();Bx();Hx=e=>new Map(e.map(t=>[t,mn(t)])),zx=(e,t)=>e===t||!!e&&!!t&&e.length===t.length&&e.every((n,r)=>n===t[r]),
Gx=(e,t,n)=>{let[r,o]=(0,Ke.useState)(Li),i=Hx(r),s=JSON.stringify([...i]),[a,c]=(0,Ke.useState)({}),[l,p]=(0,Ke.useState)(null),u=(0,Ke.useRef)(null),f=L=>{u.current=L?.phase==="l\
oginFailed"?null:L,p(L)},m=l?.phase==="loginFailed"?null:l,h=m?.account,g=a.account&&i.has(a.account)?a.account:void 0,y=(0,Ke.useRef)(null);y.current??=i;let[w,b]=(0,Ke.useState)(
0),[S]=(0,Ke.useState)(()=>{let L=new Map;for(let[K,X]of i){if(X===void 0)continue;let te=t.peek(K,X);te!==void 0&&L.set(K,te)}return L}),[T]=(0,Ke.useState)(()=>new Ke.AbortController),
{revision:P,refresh:I,clearAccount:R,refreshAccount:C,isColdArrival:F,useCatalogJobs:O,isAccountLoading:M,errors:D}=Ux(r,S,T.signal,t,n),k=async L=>{if(u.current||T.signal.aborted||
!y.current?.has(L))return;let K=mn(L)!==void 0;if(K&&S.has(L)){l&&f(null);return}let X={account:L,phase:K?"catalog":"login"};if(f(X),K){C(L);return}try{await Ax(L)}catch(te){u.current===
X&&f({account:L,phase:"loginFailed",error:te});return}u.current===X&&f({account:L,phase:"catalog"})},N=L=>{if(!(u.current||L===g)){if(withAnimation(Animation.easeOut(.24),()=>{c({account:L,
existing:new WeakSet(S.values())})}),L!==void 0)return k(L);l&&f(null)}},z=e.trim().toLowerCase(),x=(0,Ke.useRef)(new Map),{rows:V,nextExpiration:B}=(0,Ke.useMemo)(()=>{let L=new Set,
K=[...i].flatMap(([ae,U])=>{let ne=S.get(ae);return U===void 0||!ne||g!==void 0&&ae!==g?[]:(F(ne)&&!a.existing?.has(ne)&&L.add(ae),[{account:ae,apps:ne}])}),{items:X,nextExpiration:te}=kx(
K),oe=X.map(({sourceAccounts:ae,...U})=>{let ne=ae.every($=>L.has($)),me=x.current.get(U.id);return me?.app===U.app&&me.account===U.account&&me.cold===ne&&zx(me.downloadAccounts,U.
downloadAccounts)&&zx(me.iphoneDownloadAccounts,U.iphoneDownloadAccounts)?me:{...U,cold:ne}});return x.current=new Map(oe.map(ae=>[ae.id,ae])),{nextExpiration:te,rows:oe}},[S,s,P,w,
F,g,a]);(0,Ke.useEffect)(()=>{if(!Number.isFinite(B))return;let L=()=>b(te=>te+1),K,X=()=>{let te=B-Date.now();if(te<=0){n.whenSettled(L);return}K=setTimeout(X,Math.min(te,2147483647))};
return X(),()=>{clearTimeout(K),n.cancelSettled(L)}},[B,n]),(0,Ke.useEffect)(()=>()=>T.abort(),[T]),(0,Ke.useEffect)(()=>()=>{u.current=null},[]);let ee=()=>{if(T.signal.aborted)return;
let L=Li(),K=Hx(L),X=y.current;y.current=K;let te=u.current?.account??l?.account;te&&!K.has(te)&&f(null),a.account&&!K.has(a.account)&&c({existing:new WeakSet(S.values())});for(let[
ae,U]of X??[])K.has(ae)&&K.get(ae)===U||(t.forget(ae,U),R(ae));if(L.length===r.length&&L.every((ae,U)=>ae===r[U]&&X?.get(ae)===K.get(ae)))return;let oe=[...K].some(([ae,U])=>U!==void 0&&
X?.get(ae)===void 0);L.length===0!=(r.length===0)?withAnimation(()=>o(L)):oe?withAnimation(Animation.easeOut(.24),()=>o(L)):o(L);for(let[ae,U]of K)U!==void 0&&X?.get(ae)!==U&&C(ae)},
ie=(0,Ke.useRef)(ee);ie.current=ee;let j=(0,Ke.useCallback)(()=>ie.current(),[]);(0,Ke.useEffect)(()=>gs(j),[j]),(0,Ke.useEffect)(()=>{j(),I()},[T]);let H=O(L=>h!==void 0&&L.has(h));
(0,Ke.useEffect)(()=>{if(m?.phase!=="catalog"||u.current!==m||T.signal.aborted)return;let{account:L}=m,K=mn(L)!==void 0;if(K&&S.has(L)){withAnimation(Animation.easeOut(.24),()=>f(null));
return}if(!M(L)){if(!K||D.has(L)){f(null);return}C(L)}},[m,S,T,s,P,H,C]);let Y=new Set(r.filter(L=>i.get(L)===void 0)),fe=(()=>{if(!(!g||m)){if(Y.has(g)&&l?.phase==="loginFailed"&&
l.account===g)return kl(l.error,"\u65E0\u6CD5\u767B\u5F55 TestFlight\uFF0C\u8BF7\u91CD\u8BD5");if(!S.has(g)&&D.has(g))return Q(D.get(g),"\u65E0\u6CD5\u52A0\u8F7D TestFlight\uFF0C\u8BF7\u91CD\u8BD5");
if(Y.has(g))return d("TestFlight \u4F1A\u8BDD\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55")}})(),E=(g?[g]:r.filter(L=>!Y.has(L))).filter(L=>L!==h),_=fe?[]:E.filter(L=>D.has(
L)),W=!fe&&!V.length&&E.some(L=>!S.has(L)&&!D.has(L));return{accounts:r,rows:V,term:z,signedOut:Y,selectedAccount:g,selectAccount:N,selectionPhase:m?.phase,selectionError:fe,retrySelection:k,
catalogLoading:W,failedAccounts:_,hasSignedInAccounts:r.length>Y.size,syncAccounts:j,refresh:I,refreshAccount:C,useCatalogJobs:O}}});var Wx,da,eS=A(()=>{Wx=(e,t)=>[e.name,e.id,e.bundleId].some(n=>n.toLowerCase().includes(t)),da=({app:e,local:t,update:n},r)=>!r||e&&Wx(e,r)||t&&(t.bundleId.toLowerCase().includes(r)||
t.name?.toLowerCase().includes(r))||n&&Wx(n.app,r)});var lf,tS,$x,qx=A(()=>{lf=require("scripting"),tS=({bundleId:e})=>e.toLowerCase(),$x=(e,t,n)=>{let r=(0,lf.useRef)(new Map);return(0,lf.useMemo)(()=>{let o=new Map(t?.map(u=>[tS(u),
u])),i=new Map(n.map(u=>[tS(u.app),u])),s=new Map;for(let u of e){let f=tS(u.app)||u.id;s.has(f)||s.set(f,u)}let a=[],c=[],l=[],p=new Map;for(let u of new Set([...o.keys(),...s.keys()])){
let f=o.get(u),m=s.get(u),h=f?i.get(u):void 0,g=r.current.get(u),y;if(g&&g.source===m&&g.row.local===f&&g.row.update===h)y=g.row;else if(m)y={...m,id:u,local:f,update:h,cold:!f&&m.
cold};else if(f&&h)y={id:u,local:f,update:h,cold:!1};else continue;p.set(u,{source:m,row:y}),h?a.push(y):f?c.push(y):l.push(y)}return r.current=p,[...a,...c,...l]},[e,t,n])}});var eo,jx,Zx=A(()=>{eo=require("scripting");qx();jx=(e,t,n)=>{let r={...e,...t},o=(0,eo.useRef)(r),i=(0,eo.useRef)(!1),[,s]=(0,eo.useState)(0),[a]=(0,eo.useState)(()=>()=>{i.current&&
(i.current=!1,s(u=>u+1))});(0,eo.useEffect)(()=>()=>{n.cancelSettled(a)},[n,a]);let c=o.current;!n.busy||r.selectedAccount!==c.selectedAccount?(o.current=r,i.current=!1):i.current=
r.rows!==c.rows||r.installed!==c.installed||r.updates!==c.updates||r.selectionPhase!==c.selectionPhase||r.selectionError!==c.selectionError||r.catalogLoading!==c.catalogLoading||r.
hasSignedInAccounts!==c.hasSignedInAccounts||r.failedAccounts.length!==c.failedAccounts.length||r.failedAccounts.some((u,f)=>u!==c.failedAccounts[f]),(0,eo.useEffect)(()=>{i.current&&
n.whenSettled(a)},[e.rows,e.selectedAccount,e.selectionPhase,e.selectionError,e.catalogLoading,e.hasSignedInAccounts,e.failedAccounts,t,n,a]);let l=o.current,p=$x(l.rows,l.installed,
l.updates);return{...l,rows:p}}});var Ho,df=A(()=>{Ho={light:"#323A46",dark:"#CCD4E3"}});var Xx,Yx,pl,ul,nS,pa,D2,rS,pf,uf=A(()=>{Xx=require("scripting");bt();On();An();v();Se();ki();hi();mw();Co();zs();Yx=14,pl=e=>e?.down?.tf&&e.status!=="completed"&&e.status!=="delet\
ed"?e.down.accountEmail:void 0,ul=(e,t)=>t&&e.find(n=>n.trim().toLowerCase()===t.trim().toLowerCase()),nS=async(e,t,n,r=Vo(),o)=>{let i=await Zw(e,t,n,r,o);!i||o?.signal?.aborted||
(Bu.dispatchState(i),gi(Ze.Download))},pa=async(e,t,n,r)=>{if(en())try{await nS(e,t,n,r)}catch(o){await We({title:d("\u65E0\u6CD5\u51C6\u5907\u5B89\u88C5"),message:Q(o,"\u4E0B\u8F7D\u6216\u6388\u6743\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5")})}},
D2=()=>We({title:d("\u6CA1\u6709\u53EF\u5220\u9664\u7684\u4E0B\u8F7D\u4EFB\u52A1"),message:d("\u53EA\u5220\u9664\u6B64\u8D26\u53F7\u3001\u73AF\u5883\u548C\u6784\u5EFA\u5BF9\u5E94\u7684\u672A\u5B8C\u6210\u4EFB\u52A1\u3002")}),
rS=(e,t,n,r=!1)=>async()=>{let o=Vo(),i=r?pl(Ae(gt(Ir(t,o,n)))):e;i&&await xx({account:i,appId:t,environment:o,build:n})||await D2()},pf=(e,t,n,r=!1,o,i)=>{let s=(0,Xx.modifiers)().
padding({vertical:Yx}).trailingSwipeActions({allowsFullSwipe:!1,actions:[Hs({systemName:"trash",tint:"systemRed",accessibilityLabel:d("\u5220\u9664\u4E0B\u8F7D\u4EFB\u52A1"),action:rS(
e,t,n,r)}),...o?[o]:[]]}).padding({vertical:-Yx});return i?s.popover(i):s}});var zo,Jx,Qx,ff,oS=A(()=>{zo=require("scripting"),Jx=44,Qx=6,ff=(e,t,n,r)=>({isPresented:t,onChanged:n,arrowEdge:"top",presentationCompactAdaptation:"popover",content:createElement(
zo.ScrollView,{axes:"vertical",scrollBounceBehavior:"basedOnSize",frame:{width:276,height:Math.min(e.length,5)*Jx+Qx*2}},createElement(zo.VStack,{alignment:"leading",spacing:0,padding:{
vertical:Qx}},e.map(o=>createElement(zo.Button,{key:o,buttonStyle:"plain",action:()=>(n(!1),r(o))},createElement(zo.Text,{font:"subheadline",lineLimit:1,truncationMode:"middle",padding:{
horizontal:16},frame:{minHeight:Jx,maxWidth:"infinity",alignment:"leading"},contentShape:"rect"},o)))))})});function E2({accounts:e,icon:t,label:n,onSelect:r}){let[o,i]=(0,mt.useState)(!1);return createElement(mt.Button,{action:()=>{en()&&i(!0)},buttonStyle:"borderless",accessibilityLabel:n,
accessibilityHint:d("\u9009\u62E9\u4E0B\u8F7D\u8D26\u53F7"),popover:ff(e,o,i,r)},t)}function fl(e){return ln(e.app)?createElement(x2,{...e}):createElement(mt.Button,{action:()=>{},
disabled:!0,buttonStyle:"borderless",opacity:.45,accessibilityLabel:e.labels.unsupported},createElement(mt.ZStack,{frame:ek},createElement(mt.ZStack,{...uy},createElement(mt.Image,
{systemName:"icloud.and.arrow.down",foregroundStyle:"secondaryLabel"}))))}function x2({downloadAccounts:e,iphoneDownloadAccounts:t,...n}){let{app:r,build:o}=n,i=ef(),s=gt(Ir(r.id,i,
o)),a=gt(Ir(r.id,"default",o)),c=(0,mt.useCallback)(h=>{let g=h[s];if((!n.updateTitle||!n.preferStream)&&pl(g))return g;let y=h[a];return(y?.down?.installMode==="stream"||!n.updateTitle&&
n.preferStream)&&pl(y)?y:void 0},[s,a,n.preferStream,n.updateTitle]),l=Le.useSelector(c),p=pl(l),u=p?l?.down?.installMode==="stream":!!n.preferStream,f=u||l?.down?.tfEnvironment?.length===
1&&l.down.tfEnvironment[0]==="default"?"default":i;return createElement(k2,{...n,taskKey:f==="default"?a:s,environment:f,stream:u,taskOwner:p,taskStatus:p?l?.status:void 0,downloadAccounts:f===
"iphone"?t??e:e})}function k2({account:e,installedAccount:t,app:n,build:r,labels:o,updateTitle:i,taskKey:s,environment:a,stream:c,taskOwner:l,taskStatus:p,downloadAccounts:u}){let[
f,m]=(0,mt.useState)(()=>new Set),h=(0,mt.useRef)(new Map),g=gt(Ir(n.id,"default",r)),y=(0,mt.useCallback)(k=>k.get(g)===!0,[g]),w=Dx(y),b=f.has(s)||w,S=h.current.has(s),T=u&&ul(u,
t??void 0),P=l??(u?T??u[0]:e),I=!!r&&(!!l||!r.deviceIncompatible||Fr(r,a)),R=c?p:void 0,C=R==="queued"||R==="installing"||R==="systemPaused",F=R==="downloading"?d("\u6682\u505C"):R===
"paused"?d("\u7EE7\u7EED"):R==="fetching"?d("\u53D6\u6D88"):R==="queued"?d("\u6392\u961F\u4E2D"):R==="installing"?d("\u6B63\u5728\u5B89\u88C5"):R==="systemPaused"?o.systemPaused:R===
"interrupted"||R==="failed"||R==="cancelled"?d("\u91CD\u8BD5"):void 0,O=async(k,N=!0)=>{if(C||!c&&!l&&Vo()!==a)return;let z=h.current.get(s);if(z){N&&z.abort(new Error(d("\u5DF2\u53D6\u6D88 TestF\
light \u4E0B\u8F7D\u51C6\u5907")));return}if(!k||!r||!I||w||p!=="fetching"&&p!=="downloading"&&!en())return;let x=new mt.AbortController;h.current.set(s,x);let V={signal:x.signal,onStart:()=>m(
B=>new Set(B).add(s))};try{if(c){await jw(k,n,r,{signal:x.signal,controlExisting:!0});return}await nS(k,n,r,a,V)}catch(B){if(x.signal.aborted)return;await We({title:d("\u65E0\u6CD5\u51C6\u5907\u5B89\u88C5"),
message:Q(B,"\u4E0B\u8F7D\u6216\u6388\u6743\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5")})}finally{h.current.delete(s),m(B=>{if(!B.has(s))return B;let ee=new Set(B);return ee.delete(s),ee})}},
M=i?o.action:c?d("\u76F4\u63A5\u5B89\u88C5"):o.action,D=createElement(mt.ZStack,{frame:ek,contentShape:"rect"},createElement(uu,{id:s,account:l??P??e,preparing:b,idleLabel:i}));return r&&
I&&!b&&!l&&!T&&u&&u.length>1?createElement(E2,{accounts:u,icon:D,label:M,onSelect:k=>O(k,!1)}):createElement(mt.Button,{action:()=>O(P),disabled:!I||!P&&!b||w&&!S||c&&C,opacity:I&&
(P||b)?1:.45,buttonStyle:"borderless",accessibilityLabel:r?.deviceIncompatible&&!I?o.unsupported:b?S?o.cancel:d("\u6B63\u5728\u51C6\u5907\u4E0B\u8F7D"):c&&F||M},D)}var mt,mf,ek,iS=A(
()=>{mt=require("scripting");bt();On();An();fy();v();Se();uf();ki();oS();Co();mf=(e,t,n=!1)=>({action:n?d("\u66F4\u65B0 {0}",e):t?.available===!1&&!t.deviceIncompatible?d("\u67E5\u627E IPA {\
0}",e):d("\u4E0B\u8F7D\u64CD\u4F5C {0}",e),unsupported:d("{0} \u4E0D\u652F\u6301 IPA \u4E0B\u8F7D",e),cancel:d("\u53D6\u6D88 {0} \u7684\u4E0B\u8F7D\u51C6\u5907",e),systemPaused:d("\
\u8BF7\u5728\u4E3B\u5C4F\u5E55\u7EE7\u7EED")}),ek={minWidth:44,minHeight:44}});function F2({bundleId:e,title:t}){let n=typeof jn.Widget?.openApp=="function"&&!Device.isiOSAppOnMac;return createElement(jn.Button,{action:()=>jn.Widget.openApp(e),disabled:!n,buttonStyle:"\
borderless"},createElement(jn.Text,{font:"subheadline",fontWeight:"semibold",foregroundStyle:"systemBlue",lineLimit:1,frame:{minWidth:44,minHeight:44},contentShape:"rect"},t))}function sS({
account:e,app:t,onOpenHistory:n,update:r,installedAccount:o,installedAccountValueFormat:i,downloadAccounts:s,iphoneDownloadAccounts:a,openInstalled:c,preferStream:l}){let p=wu(t.icon),
u=t.latest,f=u?.version&&u.number?`${u.version} (${u.number})`:u?.version||u?.number,m=Date.parse(t.buildExpiration??u?.expiration??""),h=Math.ceil((m-Date.now())/864e5),g=[f,h>0?d(
"{0} \u5929",h):void 0].filter(Boolean).join(" \xB7 "),y=o&&i?i.replace(/\{([01])\}/g,(S,T)=>T==="0"?g:o):g||void 0,w=p.image?{image:p.image}:t.icon?{imageUrl:t.icon}:null,b=g?createElement(
jn.Text,{font:"footnote",foregroundStyle:Ho,lineLimit:1},g):null;return createElement(qc,{compact:!0,name:t.name,titleLineLimit:1,icon:w,accentBackground:createElement(Ci,{accent:q.
appearance.appIconAccent?p.background:void 0}),outline:Xs,rowLink:{action:n,accessibilityLabel:d("{0} \u7684\u6784\u5EFA\u5386\u53F2",t.name),accessibilityValue:y},details:o?createElement(
jn.VStack,{alignment:"leading",spacing:3},b,createElement(jn.Text,{font:"caption",foregroundStyle:Ho,lineLimit:1,truncationMode:"middle"},o)):b,download:c?createElement(F2,{...c}):
createElement(fl,{account:e,app:t,build:u,installedAccount:o,preferStream:l,labels:mf(t.name,u,r),updateTitle:r?d("\u66F4\u65B0"):void 0,downloadAccounts:s,iphoneDownloadAccounts:a})})}
var jn,tk=A(()=>{jn=require("scripting");jc();Ru();Re();Ti();df();iS();v()});function N2({row:e,onOpenHistory:t,openTitle:n,installedAccountValueFormat:r,streamAvailable:o}){let{local:i,update:s}=e,a=s?s.downloadOptions.map(w=>w.account):e.app&&e.downloadAccounts,
c=s?s.downloadOptions.filter(w=>w.iphoneCompatible).map(w=>w.account):e.app&&e.iphoneDownloadAccounts,l=s?ul(a??[],s.installedAccount??void 0)??s.downloadOptions[0].account:e.app&&
e.account,p=e.app===void 0?e.update.app:s?.app??e.app,[u,f]=(0,ye.useState)(),m=p.latest,h=o&&(!i||!!s)&&Ni(p,m),y=m&&l&&h?Gs(()=>{if(!m)return;let w=Vo(),b=w==="iphone"?c??a:a,S=ul(
b??[],s?.installedAccount??void 0);if(S)return pa(S,p,m,w);if(!b||b.length<=1){let T=b?b[0]:l;return T?pa(T,p,m,w):void 0}en()&&f({accounts:b,environment:w})}):void 0;return createElement(
ye.VStack,{key:e.id,transition:Transition.opacity(),modifiers:l?pf(l,p.id,m,!!a,y,m&&u?ff(u.accounts,!0,w=>{w||f(void 0)},w=>pa(w,p,m,u.environment)):void 0):void 0},l?createElement(
sS,{account:l,app:p,update:!!s,installedAccount:s?.installedAccount,preferStream:h,installedAccountValueFormat:r,downloadAccounts:a,iphoneDownloadAccounts:c,openInstalled:i&&!s?{bundleId:i.
bundleId,title:n}:void 0,onOpenHistory:()=>e.app?t(e.account,e.app):t(l,p)}):null)}function aS({rows:e,term:t,loadingLabel:n,failure:r,motion:o,onOpenHistory:i,openTitle:s,installedAccountValueFormat:a,
selectedAccount:c,updateLabel:l,allTitle:p,skippedFormat:u}){let[f,m]=(0,ye.useState)(()=>e.filter(k=>(!n||k.local)&&(t||!k.cold)&&da(k,t))),h=(0,ye.useRef)(f),g=(0,ye.useRef)(void 0);
g.current??=new Set(e.filter(k=>!k.cold).map(k=>k.id));let y=(0,ye.useRef)(new Map),w=(0,ye.useRef)(new Set),b=(0,ye.useRef)(void 0),S=(0,ye.useRef)(void 0),T=(0,ye.useRef)({rows:e,
term:t,loadingLabel:n}),P=(0,ye.useRef)(t);T.current={rows:e,term:t,loadingLabel:n},(0,ye.useEffect)(()=>()=>{for(let k of y.current.values())clearTimeout(k);y.current.clear(),o.cancelReveal(
S.current),b.current?.(),b.current=void 0},[]),(0,ye.useEffect)(()=>{let k=P.current!==t;P.current=t;let N=g.current,z=H=>{let{rows:Y,term:re,loadingLabel:fe}=T.current,E=Y.filter(
K=>(!fe||K.local)&&(re||N.has(K.id))&&da(K,re)),_=h.current;if(E.length===_.length&&E.every((K,X)=>K===_[X]))return;let W=!!_[0]?.update!=!!E[0]?.update||_.some((K,X)=>E[X]?.id!==K.
id||!!E[X]?.update!=!!K.update),L=!k&&(H||W);h.current=E,L?o.animate(Animation.easeOut(.24),()=>m(E)):m(E)},x=()=>{if(y.current.size)return;let H=b.current;b.current=void 0,H?.()},
V=()=>{S.current=void 0;for(let H of w.current)N.add(H);w.current.clear(),z(!0),x()},B=new Map(e.map(H=>[H.id,H]));for(let H of N)B.has(H)||N.delete(H);let ee=new Set;for(let[H,Y]of y.
current)B.get(H)?.cold||(y.current.delete(H),ee.add(Y));for(let H of y.current.values())ee.delete(H);for(let H of ee)clearTimeout(H);let ie=e.filter(H=>!N.has(H.id)&&!y.current.has(
H.id)&&!w.current.has(H.id)),j=ie.filter(H=>H.cold);for(let H of ie)H.cold||N.add(H.id);j.length>1&&(b.current??=o.hold());for(let H=0;H<Math.min(j.length,nk+1);H++){let Y=j.slice(
H,H===nk?void 0:H+1);if(H===0){N.add(Y[0].id);continue}let re=setTimeout(()=>{for(let{id:fe}of Y)y.current.get(fe)===re&&(y.current.delete(fe),w.current.add(fe));S.current=V,o.revealWhenIdle(
V)},H*L2);for(let{id:fe}of Y)y.current.set(fe,re)}z(j.length>0&&j.length===ie.length),S.current||x()},[e,t,n,o]);let I=n?createElement(ye.ProgressView,{title:n,progressViewStyle:"c\
ircular",transition:Transition.opacity(),frame:rk}):r?createElement(ye.VStack,{spacing:4,transition:Transition.opacity(),frame:rk},createElement(ye.Text,{foregroundStyle:"secondary\
Label",multilineTextAlignment:"center"},r.message),createElement(ye.Button,{title:r.retryTitle,action:r.retry,buttonStyle:"borderless",frame:{minWidth:44,minHeight:44}})):null,[R,C]=(0,ye.useState)(
!1),F=Io(),O=(0,ye.useMemo)(()=>new WeakMap,[i,s,a,F]),M=(0,ye.useMemo)(()=>{let k=f.flatMap(V=>V.update?[V.update]:[]),N=!t&&k.length>0,z=async()=>{if(!(R||!en())){C(!0);try{let V=F?
void 0:Vo(),B=await Ex(k,c,V);B&&await We({title:p,message:u.replace("{0}",String(B))})}finally{C(!1)}}},x=[];N&&x.push(createElement(ye.HStack,{key:"tf-update-header",spacing:8,transition:Transition.
opacity()},createElement(ye.Text,{font:"subheadline",fontWeight:"semibold",accessibilityAddTraits:"isHeader"},l.replace("{0}",String(k.length))),createElement(ye.Spacer,null),createElement(
ye.Button,{title:p,systemImage:"arrow.down.circle",disabled:R,frame:{minHeight:44},buttonStyle:"borderless",action:z})));for(let[V,B]of f.entries()){let ee=O.get(B);ee||(ee=createElement(
N2,{key:B.id,row:B,onOpenHistory:i,openTitle:s,installedAccountValueFormat:a,streamAvailable:F}),O.set(B,ee)),N&&V===k.length&&x.push(createElement(ye.Spacer,{key:"tf-update-gap",frame:{
height:4},accessibilityHidden:!0})),x.push(ee)}return createElement(ye.Group,null,x)},[f,O,t,c,l,p,u,R,F]);return I?(n?e.some(k=>k.local&&da(k,t)):f.length>0)?createElement(Fragment,
null,M,I):I:M}var ye,L2,nk,rk,ok=A(()=>{ye=require("scripting");On();eS();tk();uf();mu();Co();oS();ki();Se();Mc();L2=50,nk=10,rk={maxWidth:"infinity",minHeight:104}});function cS({accounts:e,signedOut:t,selection:n,progress:r,labels:o,onSelect:i}){let[s,a]=(0,Xe.useState)(!1),c=t.size>0,l=e.length>t.size,p=[...l?[void 0]:[],...e.filter(f=>t.has(
f)),...e.filter(f=>!t.has(f))],u=n??(l?o.all:o.signInTitle);return createElement(Xe.Button,{action:()=>a(!0),disabled:!!r,accessibilityLabel:l?o.picker:o.signInTitle,accessibilityValue:r??
u,accessibilityHint:l&&c&&!r?o.needsSignIn:void 0,popover:{isPresented:s&&!r,onChanged:a,arrowEdge:"top",presentationCompactAdaptation:"popover",content:createElement(Xe.ScrollView,
{scrollBounceBehavior:"basedOnSize",frame:{width:278,height:Math.min(p.length,5)*ik+sk*2}},createElement(Xe.VStack,{alignment:"leading",spacing:0,padding:{vertical:sk}},p.map(f=>{let m=f!==
void 0&&t.has(f),h=f===n;return createElement(Xe.Button,{key:f??"all",buttonStyle:"plain",accessibilityLabel:f??o.all,accessibilityValue:m?o.signedOut:void 0,accessibilityHint:m?o.
signIn:void 0,accessibilityAddTraits:h?"isSelected":void 0,action:()=>(a(!1),i(f))},createElement(Xe.HStack,{spacing:8,padding:{horizontal:12},frame:{minHeight:ik,maxWidth:"infinit\
y",alignment:"leading"},contentShape:"rect"},createElement(Xe.Image,{systemName:h?"checkmark":m?ak:f?"person.crop.circle":"square.grid.2x2",font:"footnote",frame:{width:18},foregroundStyle:h?
"systemBlue":"secondaryLabel",accessibilityHidden:!0}),createElement(Xe.Text,{font:"footnote",lineLimit:1,truncationMode:"middle"},f??o.all),createElement(Xe.Spacer,{minLength:0}),
m?createElement(Xe.HStack,{spacing:3,foregroundStyle:"systemOrange",fixedSize:{horizontal:!0,vertical:!1},accessibilityHidden:!0},createElement(Xe.Text,{font:"caption"},o.signIn),createElement(
Xe.Image,{systemName:"chevron.right",font:"caption2"})):null))})))}},r?createElement(Xe.ProgressView,{progressViewStyle:"circular",controlSize:"small",accessibilityHidden:!0}):createElement(
Xe.Image,{systemName:c?ak:n?"person.crop.circle.fill":"person.crop.circle",foregroundStyle:c?"systemOrange":n?"systemBlue":void 0,accessibilityHidden:!0}))}var Xe,ik,sk,ak,ck=A(()=>{
Xe=require("scripting"),ik=44,sk=6,ak="person.crop.circle.badge.plus"});function dS({title:e,defaultTitle:t,saveError:n}){let r=ef(),o=lS.find(a=>a.id===r)??lS[0],i=o.title||t,s=a=>{a!==r&&!tf({environment:a})&&We({message:n})};return createElement(Mn.Menu,
{accessibilityLabel:e,accessibilityValue:i,menuIndicator:"hidden",tint:lk,label:createElement(Mn.HStack,{frame:{minWidth:44,minHeight:44},contentShape:"rect"},createElement(Ri,{style:"\
slate"},createElement(Mn.HStack,{spacing:5,font:"footnote",fontWeight:"medium",foregroundStyle:lk},createElement(Mn.Image,{systemName:o.icon,accessibilityHidden:!0}),Device.isiPhone?
null:createElement(Mn.Text,{lineLimit:1},i),createElement(Mn.Image,{systemName:"chevron.down",font:"caption2",accessibilityHidden:!0}))))},lS.map(a=>createElement(Mn.Button,{key:a.
id,title:a.title||t,systemImage:a.id===r?"checkmark":a.icon,action:()=>s(a.id)})))}var Mn,lk,lS,dk=A(()=>{Mn=require("scripting");Js();Se();ki();lk=ko("slate").tint,lS=[{id:"defaul\
t",title:"",icon:"shippingbox"},{id:"iphone",title:"iPhone",icon:"iphone"},{id:"ipad",title:"iPad",icon:"ipad"},{id:"mac",title:"Mac",icon:"laptopcomputer"}]});function pS({options:e,title:t,disabledTitle:n,saveError:r}){let o=KE(),i=s=>{o!==s&&(tf({fallbackRegion:s})||We({message:r}))};return createElement(_n.Menu,{accessibilityLabel:t,accessibilityValue:o?
e.find(s=>s.code===o)?.title??o:n,menuIndicator:"hidden",tint:pk,label:createElement(_n.HStack,{frame:{minWidth:44,height:44},contentShape:"rect"},createElement(Ri,{style:"slate"},
createElement(_n.HStack,{spacing:4,font:"footnote",fontWeight:"medium",foregroundStyle:pk,fixedSize:!0},createElement(_n.Text,{lineLimit:1},o??"\u2014"),createElement(_n.Image,{systemName:"\
chevron.down",font:"caption2",accessibilityHidden:!0}))))},createElement(_n.Button,{title:n,systemImage:o===null?"checkmark":"minus.circle",action:()=>i(null)}),e.map(({code:s,title:a})=>createElement(
_n.Button,{key:s,title:a,systemImage:s===o?"checkmark":void 0,action:()=>i(s)})))}var _n,pk,uk=A(()=>{_n=require("scripting");Js();Se();ki();pk=ko("slate").tint});function uS({action:e}){return createElement(Oi.Button,{buttonStyle:"borderless",action:e},createElement(Oi.Text,{frame:{minWidth:44,minHeight:44},contentShape:"rect"},d("\u91CD\u8BD5")))}
function gf({message:e,retry:t}){return createElement(Oi.VStack,{spacing:8,alignment:"leading"},createElement(Oi.Text,{foregroundStyle:"secondaryLabel"},d("\u52A0\u8F7D\u5931\u8D25\uFF1A{0}",
Q(e,"\u65E0\u6CD5\u52A0\u8F7D TestFlight\uFF0C\u8BF7\u91CD\u8BD5"))),createElement(uS,{action:t}))}var Oi,hf=A(()=>{Oi=require("scripting");v();Se()});function mS({text:e}){return createElement(hn.VStack,{alignment:"leading",spacing:0,animation:{animation:Animation.smooth({duration:.3}),value:e}},createElement(hn.Text,{key:e,font:"\
body",lineSpacing:4,textSelection:!0,transition:Transition.opacity()},e))}function ml({details:e,notes:t,showHeading:n=!0}){let r=Date.parse(e.expiration??""),o=e.loading&&e.downloadBuild.
availabilityPending,i=[e.size?Jt(e.size):void 0,Number.isFinite(r)?d("{0} \u5230\u671F",new Date(r).toLocaleDateString(Rt())):void 0,!e.downloadBuild.available&&!e.downloadBuild.deviceIncompatible&&
!o?d("\u4E0D\u53EF\u4E0B\u8F7D"):void 0].filter(Boolean).join(" \xB7 ");return createElement(hn.VStack,{alignment:"leading",spacing:8,frame:{maxWidth:"infinity",alignment:"leading"}},
i?createElement(hn.Text,{font:"subheadline",foregroundStyle:Ho,monospacedDigit:!0},i):null,n?createElement(hn.Text,{font:"headline",accessibilityAddTraits:"isHeader"},d("\u6D4B\u8BD5\u5185\u5BB9")):
null,t.text?createElement(mS,{text:t.text}):null,t.failed?createElement(hn.Text,{font:"footnote",foregroundStyle:"secondaryLabel"},d("\u65E0\u6CD5\u7FFB\u8BD1\uFF0C\u5DF2\u4FDD\u7559\u539F\u6587\u3002")):
null,!e.notes&&!e.loading&&!e.failed?createElement(hn.Text,{foregroundStyle:"secondaryLabel"},d("\u5F00\u53D1\u8005\u672A\u63D0\u4F9B\u6D4B\u8BD5\u5185\u5BB9")):null,e.loading?createElement(
hn.ProgressView,{progressViewStyle:"circular",accessibilityLabel:e.notes?d("\u6B63\u5728\u8BFB\u53D6\u6784\u5EFA\u4FE1\u606F"):d("\u6B63\u5728\u8BFB\u53D6\u6D4B\u8BD5\u5185\u5BB9"),
frame:{maxWidth:"infinity",alignment:"center"}}):null,e.failed?createElement(hn.VStack,{spacing:4,alignment:"leading"},createElement(hn.Text,{foregroundStyle:"secondaryLabel"},e.notes?
d("\u90E8\u5206\u6784\u5EFA\u4FE1\u606F\u65E0\u6CD5\u8BFB\u53D6"):d("\u65E0\u6CD5\u8BFB\u53D6\u6D4B\u8BD5\u5185\u5BB9")),createElement(uS,{action:e.retry})):null)}var hn,fS,yf,gS=A(
()=>{hn=require("scripting");On();Dc();df();hf();v();fS=e=>!e.notes||!e.version||!e.number||!e.size||!e.expiration,yf=(e,t)=>{let n=t.state.status==="ready"&&t.state.result?.id===e.
id?t.state.result:void 0,r=fS(e),o=e.version||n?.version,i=e.number||n?.number,s=vx(e,n);return{label:o&&i?`${o} (${i})`:o||i||e.id,notes:e.notes||n?.notes,size:e.size||n?.size,expiration:s.
expiration??n?.expiration,downloadBuild:s,loading:r&&t.state.status==="loading",failed:t.state.status==="failed",start:()=>{r&&t.start()},retry:t.reload}}});var Wt,O2,M2,gl,wf,Sf,fk,mk,_2,Mi,V2,gk,hk,yk,bf,Af=A(()=>{Wt=require("scripting");v();O2=15e3,M2=3e4,gl=class extends Error{constructor(){super(d("\u7CFB\u7EDF\u7FFB\u8BD1\u7B49\u5F85\u8D85\u65F6")),
this.name="TranslationTimeoutError"}},wf=async(e,t)=>{let n=t-Date.now();if(n<=0)throw new gl;let r;try{let o=new Promise((i,s)=>{r=setTimeout(()=>s(new gl),n)});return await Promise.
race([e(),o])}finally{r!==void 0&&clearTimeout(r)}},Sf=()=>(0,Wt.useState)(()=>typeof Translation=="function"?new Translation:void 0)[0],fk=e=>{let[t,...n]=e.toLowerCase().split(/[-_]/);
return t!=="zh"?t:n.includes("hans")?"zh-hans":n.includes("hant")||n.some(r=>["tw","hk","mo"].includes(r))?"zh-hant":"zh-hans"},mk=e=>{let t=typeof NaturalLanguage<"u"?NaturalLanguage.
languageHypotheses?.(e,{maximumCount:1})?.[0]:void 0;return t&&t.confidence>=.8?t.language:void 0},_2=(e,t)=>{let n=e.split(/(\r\n|\n|\r)/),r=[];for(let o=0;o<n.length;o+=2){if(!n[o].
trim())continue;let i=n.length===1?t:mk(n[o])??t,s=r.at(-1);s&&s.end===o-2&&s.source===i?s.end=o:r.push({start:o,end:o,source:i})}return{parts:n,sections:r}},Mi=new Map,V2=128,gk=()=>{
let e=Dl();return e==="system"?Device.preferredLanguages?.[0]||Device.systemLanguageTag||void 0:e},hk=(e,t)=>e?.trim()?JSON.stringify([e,t]):void 0,yk=e=>{let t=hk(e,gk()),n=t===void 0?
void 0:Mi.get(t)?.state;return n?.status==="translated"&&n.visible?n.text:e},bf=(e,t,n=!0,r)=>{let o=gk(),i=hk(e,o),s=()=>i===void 0?void 0:Mi.get(i),[a,c]=(0,Wt.useState)(s),l=(0,Wt.useRef)(),
p=a?.input===e&&a?.target===o?a:void 0,u=s(),f=(u??p)?.state,m=(r?p:u??p)?.state,h=(0,Wt.useRef)(),g=()=>r?.isReady()??!0,y=f?.status==="loading",w=f?.status==="alreadyInTarget",b=f?.
status==="translated"&&f.visible,S=m?.status==="translated"&&m.visible,T=(C,F)=>{let O={input:C,target:o,state:F};if(l.current=O,i!==void 0&&(F.status==="translated"||F.status==="a\
lreadyInTarget")&&(Mi.delete(i),Mi.set(i,O),Mi.size>V2)){let M=Mi.keys().next().value;M!==void 0&&Mi.delete(M)}g()&&c(O)},P=async C=>{if(!e?.trim()||!t||h.current)return;let F=s();
if(F){g()&&c(F);return}let O=Symbol(),M=Date.now()+(C?O2:M2);h.current=O;let D="detectLanguage",k,N=x=>{let V=x!=null&&typeof x=="object"&&"code"in x?x.code:void 0;console.warn(C?"\
[TF \u81EA\u52A8\u7FFB\u8BD1] \u5F02\u5E38":"[TF \u624B\u52A8\u7FFB\u8BD1] \u5F02\u5E38",{phase:D,source:k,target:o,name:x instanceof Error?x.name:void 0,message:x instanceof Error?
x.message.replaceAll(e,"[\u6B63\u6587]").slice(0,240):void 0,code:typeof V=="number"||typeof V=="string"?V:void 0,stale:h.current!==O})},z=async(x,V,B)=>{let ee={text:x,source:B,target:V};
if(!C||!B)return D="translate",wf(()=>t.translate(ee),M);D="translateInstalled";try{return await wf(()=>t.translateInstalled({...ee,source:B}),M)}catch(ie){if(ie instanceof gl)throw ie;
if(N(ie),h.current!==O)return;if(!g()){T(e,{status:"original"});return}return D="translateFallback",wf(()=>t.translate(ee),M)}};try{let x=mk(e);k=x;let{parts:V,sections:B}=_2(e,x),
ee=o&&fk(o),ie=B.filter(Y=>Y.source&&fk(Y.source)!==ee);if(ee&&!ie.length&&B.every(Y=>Y.source)){C&&console.log("[TF \u81EA\u52A8\u7FFB\u8BD1] \u5DF2\u5224\u5B9A\u4E3A\u76EE\u6807\u8BED\u8A00",
{source:x,target:o}),T(e,{status:"alreadyInTarget"});return}if(C&&(!ie.length||!o||typeof t.translateInstalled!="function")){console.log("[TF \u81EA\u52A8\u7FFB\u8BD1] \u8DF3\u8FC7",
ie.length?o?"\u8BBE\u5907\u4E0D\u652F\u6301 translateInstalled":"\u7F3A\u5C11\u76EE\u6807\u8BED\u8A00":"\u672A\u8BC6\u522B\u5230\u9700\u7FFB\u8BD1\u7684\u8BED\u8A00");return}T(e,{status:"\
loading"});let j;if(o&&ie.length){for(let Y of ie){let re=V.slice(Y.start,Y.end+1).join("");k=Y.source;let fe=await z(re,o,Y.source);if(fe===void 0)return;if(h.current!==O){C&&console.
log("[TF \u81EA\u52A8\u7FFB\u8BD1] \u7ED3\u679C\u5DF2\u8FC7\u671F\uFF0C\u672A\u663E\u793A");return}D="readTranslationResult",fe.trim()&&(V[Y.start]=fe,V.fill("",Y.start+1,Y.end+1))}
j=V.join("")}else D="translate",j=await wf(()=>t.translate({text:e,source:x,target:o}),M);if(h.current!==O)return;let H=!!j.trim()&&j!==e;C&&!H&&console.log("[TF \u81EA\u52A8\u7FFB\u8BD1] \u672A\u4EA7\u751F\u65B0\u8BD1\u6587",
{source:k,target:o}),C&&H&&!g()&&console.log("[TF \u81EA\u52A8\u7FFB\u8BD1] \u5DF2\u7F13\u5B58\u8BD1\u6587\uFF0C\u7B49\u5F85\u5361\u7247\u5C55\u5F00"),T(e,H?{status:"translated",text:j,
visible:!0}:{status:"original"})}catch(x){N(x),h.current===O&&T(e,{status:C?"original":"failed"})}finally{h.current===O&&(h.current=void 0)}};(0,Wt.useEffect)(()=>()=>{h.current=void 0,
l.current=void 0},[e,o,t]),(0,Wt.useEffect)(()=>{if(!n||!e?.trim()||!t)return;let C=()=>{let F=s()??l.current;F?(F.state.status==="translated"&&!F.state.visible&&console.log("[TF \u81EA\
\u52A8\u7FFB\u8BD1] \u547D\u4E2D\u7F13\u5B58\uFF0C\u4FDD\u7559\u4E0A\u6B21\u9009\u62E9\u7684\u539F\u6587"),c(O=>O===F?O:F)):P(!0)};if(r)return r.onReady(C);C()},[n,e,o,t,r]);let I=()=>{
if(!g())return;let C=s()?.state??f;if(!(C?.status==="alreadyInTarget"||C?.status==="loading")){if(e&&C?.status==="translated"){T(e,{...C,visible:!C.visible});return}return P(!1)}};
return{action:e?.trim()&&t?createElement(Wt.Button,{action:I,buttonStyle:"borderless",disabled:y||w,accessibilityLabel:y?d("\u6B63\u5728\u7FFB\u8BD1"):w?d("\u65E0\u9700\u7FFB\u8BD1"):
b?d("\u770B\u539F\u6587"):f?.status==="translated"?d("\u770B\u8BD1\u6587"):d("\u7FFB\u8BD1")},y?createElement(Wt.ProgressView,{controlSize:"small",frame:{width:44,height:44},accessibilityHidden:!0}):
createElement(Wt.Image,{systemName:"translate",font:"body",opacity:S||w?.4:1,frame:{width:44,height:44},contentShape:"rect",accessibilityHidden:!0})):null,text:S?m.text:e,failed:f?.
status==="failed"}}});function U2({value:e,report:t}){return(0,yn.useEffect)(()=>{Number.isFinite(e)&&e>0&&t(e)},[e]),createElement(yn.Rectangle,{fill:"clear"})}function hl({report:e}){return createElement(
yn.GeometryReader,{allowsHitTesting:!1,accessibilityHidden:!0},t=>createElement(U2,{value:t.size.height,report:e}))}function wk(e,t,n){let[r,o]=(0,yn.useState)(()=>e.isSelected(t)),
i=(0,yn.useRef)({}),[s,a]=(0,yn.useState)({detail:0}),c=r||s.detail>0||s.closing===!0;(0,yn.useEffect)(()=>e.observe(t,a,o),[e,t]),(0,yn.useEffect)(()=>{c||(i.current.detail=void 0),
e.measure(t,{...i.current,hasSummary:n})},[e,t,n,c]);let l=(p,u)=>{let f=i.current[p];f!==void 0&&Math.abs(f-u)<=.25||(i.current[p]=u,e.measure(t,{...i.current,hasSummary:n}))};return{
heights:s,showDetail:c,expanded:r,setSummary:p=>l("summary",p),setDetail:p=>l("detail",p)}}var yn,hS=A(()=>{yn=require("scripting")});function yl({children:e,accentBackground:t,measurement:n,fullWidth:r}){return createElement(Sk.ZStack,{background:n},createElement(zy,{accentBackground:createElement(Ci,{accent:t}),
outline:Xs,compact:!0,contentPadding:r?{vertical:8}:void 0},e))}var Sk,ua,Tf=A(()=>{Sk=require("scripting");Ru();jc();ua=12});function wl({children:e,header:t,translationAction:n}){let[r,o]=(0,Zn.useState)(!1),i={leading:ua,trailing:ua-bk},a=createElement(Zn.VStack,{alignment:"leading",spacing:8,frame:{maxWidth:"\
infinity",alignment:"leading"},fixedSize:{horizontal:!1,vertical:!0},padding:i,background:createElement(hl,{report:c=>o(c>yS)})},t?createElement(Zn.VStack,{alignment:"leading",frame:{
minHeight:n?44:void 0,alignment:"leading"},padding:{trailing:n?Ak:0}},t):null,!t&&!!n?createElement(Zn.VStack,{alignment:"leading",frame:{minHeight:44,alignment:"topLeading"},padding:{
trailing:Ak}},e):e);return createElement(Zn.VStack,{alignment:"leading",spacing:0,padding:{trailing:bk}},createElement(Zn.VStack,{alignment:"leading",spacing:0,clipped:!0,frame:{maxHeight:yS,
maxWidth:"infinity",alignment:"topLeading"},overlay:n?{alignment:"topTrailing",content:createElement(Zn.VStack,{padding:{trailing:i.trailing}},n)}:void 0},r?createElement(Zn.ScrollView,
{axes:"vertical",frame:{height:yS,maxWidth:"infinity"},scrollBounceBehavior:"basedOnSize"},a):a))}var Zn,yS,bk,Ak,wS=A(()=>{Zn=require("scripting");hS();Tf();yS=300,bk=4,Ak=44});var Tk,Ik=A(()=>{Tk=({color:e,opacity:t,exposureAdjust:n,headroom:r})=>{let[o,i,s]=Device.appVersion?.split(".").map(Number)??[];return o>3||o===3&&(i>2||i===2&&s>=3)?{color:e,opacity:t,
exposureAdjust:n,headroom:r}:{color:e,opacity:t}}});var Pk,If,Ck,Pf=A(()=>{Pk=async e=>{let t=globalThis,n=t.ShaderLibrary,r=t.Shader?.Argument;return typeof n?.getCapabilities!="function"||typeof n.load!="function"||r?.boundingRect===
void 0||typeof r.float!="function"||typeof r.color!="function"||!(await n.getCapabilities()).projectLibraries?null:{library:await n.load(await e()),argument:r}},If=e=>({colorEffect:{
shader:e}}),Ck=(e,t)=>({layerEffect:{shader:e,maxSampleOffset:t}})});var _i,Rk,SS=A(()=>{_i={dark:"#E5EEFF",light:"#FFFFFF"},Rk=e=>{let t=_i[e?"dark":"light"],n=[1,3,5].map(o=>parseInt(t.slice(o,o+2),16)).join(","),r=o=>`rgba(${n},${o})`;return{core:r(
.48),trail:r(.16),flare:r(.66),head:r(.96),bloom:r(.4),glint:r(.54)}}});var fa,vk,Dk,B2,H2,bS,Ek,AS=A(()=>{fa=require("scripting");Pf();ns();H2=()=>vk??=Pk(async()=>`${await io()}/shaders/testflight-lights.json`).then(e=>Dk=e).catch(()=>(vk=void 0,null)),
bS=(e=!0)=>{let[t,n]=(0,fa.useState)(Dk);return(0,fa.useEffect)(()=>{if(!e||t!==void 0)return;let r=!0;return H2().then(o=>{r&&n(o)}),()=>{r=!1}},[e,t]),t},Ek=e=>{let t=bS(e);return(0,fa.useMemo)(
()=>t?B2??=t.library.shader("testFlightSweepProfile",[t.argument.boundingRect]):void 0,[t])}});function G2({registry:e,bounds:t,first:n}){let[r]=(0,Ce.useState)(()=>e.nextCard++),{x:o,y:i,width:s,height:a}=t;return(0,Ce.useEffect)(()=>{e.active&&([o,i,s,a].every(Number.isFinite)&&
s>0&&a>0?(e.cards.set(r,{x:o,y:i,width:s,height:a}),n&&(e.firstCard=r)):(e.cards.delete(r),e.firstCard===r&&(e.firstCard=void 0)),e.onChange?.())},[e,r,n,o,i,s,a]),(0,Ce.useEffect)(
()=>()=>{e.cards.delete(r),e.firstCard===r&&(e.firstCard=void 0),e.onChange?.()},[e,r]),createElement(Ce.Rectangle,{fill:"clear"})}function Fk({registry:e,first:t}){let[,n]=(0,Ce.useState)();
return(0,Ce.useEffect)(()=>{if(e.active)return e.observeFinish(()=>n(e))},[e]),e.active?createElement(Ce.GeometryReader,{coordinateSpaces:[Sl],allowsHitTesting:!1,accessibilityHidden:!0},
r=>createElement(G2,{registry:e,bounds:r.frame(Sl),first:t})):null}function Lk({viewport:e,registry:t,loading:n,bindSweep:r,waitForFirstCard:o=!1}){let[i,s]=(0,Ce.useState)(),a=Ek(
n||!!i);return(0,Ce.useEffect)(()=>r(c=>s(()=>c)),[r]),(0,Ce.useEffect)(()=>{n&&s(void 0)},[n]),createElement(Ce.ZStack,{allowsHitTesting:!1,accessibilityHidden:!0},!n&&i?createElement(
q2,{viewport:e,registry:t,shader:a,waitForFirstCard:o,onFinish:()=>{i(),s(void 0)}}):null)}function q2({viewport:e,registry:t,shader:n,waitForFirstCard:r,onFinish:o}){let i=(0,Ce.useColorScheme)(),
[s,a]=(0,Ce.useState)(!1),c=(0,Ce.useRef)(!1),l=(0,Ce.useRef)(),[p,u]=(0,Ce.useState)(0);(0,Ce.useEffect)(()=>{let T=()=>u(P=>P+1);return l.current=T,t.onChange=T,T(),()=>{l.current=
void 0,t.onChange===T&&(t.onChange=void 0)}},[t]);let f=async()=>{if(c.current||!l.current)return;let T=l.current;c.current=!0;try{await withAnimation(Animation.linear(K2),"removed",
()=>a(!0))}finally{l.current===T&&o()}},{width:m,height:h}=e;if(!p||m<=0||h<=0||r&&!c.current&&t.firstCard===void 0)return null;let g=xk*Math.PI/180,y=Math.min(160,Math.max(82,m*.22)),
w=h/Math.cos(g)+y*Math.tan(g)+4,b=(m+w*Math.sin(g)+y*Math.cos(g))/2+4,S={width:y,height:w};return createElement(Ce.ZStack,{frame:{width:m,height:h},clipShape:$2(t,e),onAppear:()=>{
f().catch(()=>{})},allowsHitTesting:!1,accessibilityHidden:!0},createElement(Ce.Rectangle,{fill:i==="dark"?{color:_i.dark,opacity:.48}:Tk({color:_i.light,opacity:.9,exposureAdjust:.9,
headroom:1.9}),mask:n?createElement(Ce.Rectangle,{fill:"white",...If(n)}):createElement(Ce.Rectangle,{fill:W2}),frame:S,rotationEffect:xk,offset:{x:s?-b:b,y:0}}))}var Ce,z2,Sl,kk,K2,
xk,W2,$2,Nk=A(()=>{Ce=require("scripting");Ik();Pf();SS();Ay();AS();z2=20,Sl="global",kk=()=>{let e=new Set,t={cards:new Map,nextCard:0,firstCard:void 0,onChange:void 0,active:!0,observeFinish:n=>(e.
add(n),()=>{e.delete(n)}),finish:()=>{t.active=!1,t.onChange=void 0,t.cards.clear(),t.firstCard=void 0;for(let n of e)n();e.clear()}};return t};K2=.92,xk=14,W2=Gc([255,255,255],1),
$2=(e,{x:t,y:n})=>{let r=new Ce.Path2D;for(let o of e.cards.values())r.addRoundedRect({rect:{x:o.x-t,y:o.y-n,width:o.width,height:o.height},cornerRadius:z2,style:"continuous"});return r}});var TS,bl,Ok,Mk,_k,Vk=A(()=>{TS=Math.PI*2,bl="rgba(0,0,0,0)",Ok=(e,t,n)=>{let r=Math.cos(e),o=Math.sin(e),i=Math.abs(r),s=Math.abs(o),a=t/Math.max(i,s),c=t-n;if(a*Math.min(i,s)<=c)
return{x:r*a,y:o*a,normal:i>s?r>0?0:Math.PI:Math.sign(o)*Math.PI/2};let l=c*(i+s),p=l+Math.sqrt(Math.max(0,l**2-2*c**2+n**2)),u=r*p,f=o*p;return{x:u,y:f,normal:Math.atan2(f-Math.sign(
f)*c,u-Math.sign(u)*c)}},Mk=(e,t,n,r,o,i,s,a,c)=>{e.save(),e.translate(t+r.x,n+r.y),e.rotate(r.normal+Math.PI/2),e.scale(1,i);let l=e.createRadialGradient(0,0,0,0,0,o);l.addColorStop(
0,s),l.addColorStop(.3,s),l.addColorStop(.55,a),l.addColorStop(1,bl),e.globalAlpha=c,e.fillStyle=l,e.fillRect(-o,-o,o*2,o*2),e.restore()},_k=(e,t,{core:n,trail:r,flare:o,head:i,bloom:s,
glint:a})=>(c,{width:l,height:p},u)=>{let f=(u/2.3%1-.08333333333333333)*TS,m=l/2,h=p/2,g=c.createConicGradient(f,m,h);g.addColorStop(0,bl),g.addColorStop(.62,bl),g.addColorStop(.72,
r),g.addColorStop(.8,n),g.addColorStop(.88,o),g.addColorStop(.935,s),g.addColorStop(.976,bl),g.addColorStop(1,bl),c.fillStyle=g,c.fillRect(0,0,l,p);let y=Ok(f-TS*.28,e/2-.65,t);Mk(
c,m,h,y,e*.15,.3,a,r,.76);let w=Ok(f-TS*.054,e/2,t);Mk(c,m,h,w,e*.19,.55,i,s,1)}});function Z2({size:e,radius:t,extent:n,tint:r,project:o}){let[i,s]=(0,rt.useState)(!1),a=(0,rt.useMemo)(()=>Animation.linear(2.3).repeatForever(!1),[]);(0,rt.useEffect)(()=>{let p=setTimeout(
()=>s(!0),48);return()=>clearTimeout(p)},[]);let c=(0,rt.useMemo)(()=>{let{library:p,argument:u}=o;return{phase:p.shader("testFlightOrbitPhase",[u.boundingRect]),rim:p.shader("test\
FlightIconRim",[u.boundingRect,u.float(e),u.float(t),u.color(r)])}},[o,e,t,r]),l={width:n,height:n};return createElement(rt.ZStack,{frame:l,...Ck(c.rim,l)},createElement(rt.ZStack,
{rotationEffect:i?360:0,animation:{animation:a,value:i}},createElement(rt.Rectangle,{fill:"white",frame:l,...If(c.phase)})))}function Uk({size:e,radius:t}){let n=(0,rt.useColorScheme)()===
"dark",r=bS(),o=(0,rt.useMemo)(()=>_k(e,t,Rk(n)),[e,t,n]),i=e+24,s={width:i,height:i},a={width:e,height:e};return createElement(rt.ZStack,{frame:s,allowsHitTesting:!1,accessibilityHidden:!0,
mask:createElement(rt.ZStack,{frame:s},createElement(rt.RoundedRectangle,{cornerRadius:t,style:"continuous",stroke:{shapeStyle:{light:"rgba(255,255,255,0.72)",dark:"rgba(255,255,25\
5,0.86)"},strokeStyle:{lineWidth:e*.087}},frame:a,blur:{radius:e*.042,opaque:!1}}),createElement(rt.RoundedRectangle,{cornerRadius:t,style:"continuous",stroke:{shapeStyle:"white",strokeStyle:{
lineWidth:e*.028}},frame:a}))},r?createElement(Z2,{size:e,radius:t,extent:i,project:r,tint:n?_i.dark:_i.light}):r===null?createElement(rt.TimelineCanvas,{draw:o,frame:s,opaque:!1}):
null)}var rt,Bk=A(()=>{rt=require("scripting");Pf();Vk();SS();AS()});function Kk({name:e,image:t,iconUrl:n,compact:r,loading:o,width:i,height:s,onLanded:a}){let[c,l]=(0,Ue.useState)(o),p=(0,Ue.useRef)();(0,Ue.useEffect)(()=>{o&&(p.current=void 0,l(!0))},
[o]),(0,Ue.useEffect)(()=>()=>{p.current=void 0},[]);let u=async()=>{if(o||!c||p.current)return;let T=Symbol();p.current=T;try{await withAnimation(Animation.smooth({duration:.46}),
"removed",()=>l(!1))}catch{p.current===T&&l(!1)}p.current===T&&a()},f=Hk(r,s),m=r?14:21,h=t?{image:t}:n?{imageUrl:n}:null,g=Y2(r,s),y=Math.max(1,Math.min(152/f,(s-72)/g)),w=o||c,b=w?
y:1,S=Math.max(0,(s-g)/2-IS);return createElement(Ue.ZStack,{frame:{maxWidth:"infinity",minHeight:g,alignment:"center"},offset:{x:0,y:w?S:0}},createElement(Ue.ZStack,null,createElement(
Ue.VStack,{spacing:12,frame:{maxWidth:Math.max(0,(i-48)/b)},scaleEffect:b},createElement(Ue.ZStack,{frame:{width:f,height:f}},h?createElement(Ue.Image,{...h,resizable:!0,frame:{width:f,
height:f},clipShape:{type:"rect",cornerRadius:m,style:"continuous"},accessibilityHidden:!0}):null,o?createElement(Uk,{size:f,radius:m}):null),createElement(Ue.Text,{font:r?"title3":
"title2",fontWeight:"bold",lineLimit:1,truncationMode:"tail",accessibilityAddTraits:"isHeader"},e)),createElement(Ue.ProgressView,{progressViewStyle:"circular",accessibilityLabel:d(
"\u6B63\u5728\u52A0\u8F7D\u7248\u672C"),accessibilityHidden:!o,opacity:o?1:0,offset:{x:0,y:Math.min(g*y/2+8,Math.max(0,s/2-16))}})),o?null:createElement(Ue.Rectangle,{fill:"clear",
frame:{width:1,height:1},allowsHitTesting:!1,accessibilityHidden:!0,onAppear:()=>{u()}}))}var Ue,IS,Hk,Y2,X2,zk,Gk,Wk=A(()=>{Ue=require("scripting");Bk();v();IS=16,Hk=(e,t)=>t<235?
52:e?72:96,Y2=(e,t)=>Hk(e,t)+64,X2=e=>new Promise(t=>setTimeout(t,e)),zk=()=>{let e,t;return{revealRows:()=>e?.(),showSweep:n=>t?t(n):n(),bindRows:n=>(e=n,()=>{e===n&&(e=void 0)}),
bindSweep:n=>(t=n,()=>{t===n&&(t=void 0)})}},Gk=(e,t,n,r,o)=>{let i=(0,Ue.useObservable)(()=>e?[]:t),s=(0,Ue.useRef)(e),a=(0,Ue.useRef)({entries:t,onArrived:r});return a.current={entries:t,
onArrived:r},(0,Ue.useEffect)(()=>{if(e){s.current=!0,i.value.length&&i.setValue([]);return}if(!s.current)return;let c=!0,l=!1,p=async()=>{if(!c||l)return;l=!0;let{entries:f,onArrived:m}=a.
current;try{if(f.length>15&&!o)i.setValue(f);else{let g=[];for(let y of f.slice(0,15)){if(g.length&&await X2(o?80:100),!c)return;g.push(withAnimation(Animation.easeOut(.28),"remove\
d",()=>{i.setValue([...i.value,y])}).catch(()=>{}))}if(await Promise.all(g),!c)return;f.length>15&&i.setValue(f)}if(!c)return;m(!0)}catch{if(!c)return;i.setValue(f),m(!1)}},u=n(()=>{
p()});return()=>{c=!1,u()}},[e,n,i,o]),{items:i,measureOnArrival:s.current}}});function eV({rows:e,loading:t,sweep:n,registry:r,bindRows:o,showSweep:i,staggerLongLists:s}){let a=e.map(({id:u})=>({id:u})),{items:c,measureOnArrival:l}=Gk(t,a,o,u=>{u&&n?i(r.finish):
r.finish()},s),p=new Map(e.map(u=>[u.id,u]));return createElement(Be.ForEach,{data:c,builder:(u,f)=>{let m=n&&l?createElement(Fk,{registry:r,first:f===0}):void 0,h=p.get(u.id),g={key:u.
id,spacing:$k,alignment:"leading",frame:{maxWidth:"infinity",alignment:"leading"},transition:Transition.opacity()};return h?.renderRow?h.renderRow(m,g):createElement(Be.VStack,{...g},
h?.render(m))}})}function Al({title:e,app:t,artwork:n,loading:r,sweep:o,compact:i=!1,staggerLongLists:s=!1,swipeActionsContainer:a,onAppear:c,translationHost:l,rows:p}){let{image:u,
pageTint:f}=n,m=(0,Be.useMemo)(kk,[r]),h=(0,Be.useMemo)(zk,[]),g=(0,Be.useObservable)(null);return createElement(Be.ZStack,{navigationTitle:e,navigationBarTitleDisplayMode:"inline",
onAppear:c,translationHost:l},createElement(Bt,null),f?createElement(Be.VStack,{spacing:0,allowsHitTesting:!1,accessibilityHidden:!0},createElement(Be.Rectangle,{fill:(0,Be.gradient)(
"linear",{colors:[f,"clear"],startPoint:"top",endPoint:"bottom"}),frame:{height:188}}),createElement(Be.Spacer,{minLength:0})):null,createElement(Be.GeometryReader,null,y=>createElement(
Be.ZStack,{overlay:createElement(Be.GeometryReader,{coordinateSpaces:[Sl],allowsHitTesting:!1,accessibilityHidden:!0},w=>createElement(Lk,{viewport:w.frame(Sl),registry:m,loading:r,
bindSweep:h.bindSweep,waitForFirstCard:s}))},createElement(Be.ScrollView,{allowsHitTesting:!r,scrollBounceBehavior:"basedOnSize",scrollPosition:i?void 0:g},createElement(Be.LazyVStack,
{alignment:"leading",spacing:$k,scrollTargetLayout:!i,swipeActionsContainer:a,padding:{horizontal:J2,top:IS,bottom:Q2}},createElement(Kk,{key:"identity",name:t.name,image:u,iconUrl:t.
icon,compact:i,loading:r,width:y.size.width,height:y.size.height,onLanded:h.revealRows}),createElement(eV,{rows:p,loading:r,sweep:o,registry:m,bindRows:h.bindRows,showSweep:h.showSweep,
staggerLongLists:s}))))))}var Be,$k,J2,Q2,Cf,PS=A(()=>{Be=require("scripting");mr();zr();Re();Ti();Nk();Wk();$k=12,J2=24,Q2=24,Cf=e=>{let t=wu(e),n=q.appearance.appIconAccent,r=n?Hc(
t.dominantColors):null;return{image:t.image,accentBackground:n?t.background:void 0,pageTint:r?xR(r):null}}});function tV({label:e,original:t,expanded:n,height:r,onMeasure:o,onToggle:i}){let[s,a]=(0,De.useState)(()=>qk(t));return(0,De.useEffect)(()=>{if(n)return;let c=qk(t);a(l=>l===c?l:c)},
[n,t]),createElement(De.Button,{action:i,buttonStyle:"plain",accessibilityLabel:n?d("\u6536\u8D77 {0} \u7684\u8BE6\u60C5",e):d("\u5C55\u5F00 {0} \u7684\u8BE6\u60C5",e),accessibilityValue:n?
void 0:s},createElement(De.VStack,{alignment:"leading",spacing:0,frame:{maxWidth:"infinity",minHeight:44,alignment:"leading"},contentShape:"rect"},createElement(De.HStack,{spacing:6},
createElement(De.Text,{font:"body",fontWeight:"semibold",monospacedDigit:!0},e),createElement(De.Image,{systemName:"chevron.down",font:"caption2",fontWeight:"semibold",foregroundStyle:Ho,
rotationEffect:n?180:0,accessibilityHidden:!0})),s?createElement(De.VStack,{spacing:0,alignment:"leading",frame:{height:r,alignment:"topLeading"},clipped:!0,accessibilityHidden:n},
createElement(De.VStack,{spacing:0,alignment:"leading",padding:{top:4},fixedSize:{horizontal:!1,vertical:!0},background:createElement(hl,{report:o})},createElement(De.Text,{font:13,
foregroundStyle:Ho,lineLimit:2},s))):null))}function CS({account:e,app:t,build:n,translation:r,accentBackground:o,measurement:i,motion:s,layout:a}){let c=yf(n,cf(e,t,n)),{downloadBuild:l}=c,
p=Io(Ni(t,l)),{heights:u,showDetail:f,expanded:m,setSummary:h,setDetail:g}=wk(s,n.id,!!c.notes),y=(0,De.useMemo)(()=>({isReady:()=>s.isReady(n.id),onReady:P=>s.onExpanded(n.id,P)}),
[s,n.id]),w=bf(c.notes,r,m,y),{label:b}=c,S=()=>{s.toggle(n.id),m||c.start()},T=p?Gs(()=>pa(e,t,l)):void 0;return createElement(De.VStack,{...a,modifiers:pf(e,t.id,l,!1,T),contextMenu:{
menuItems:createElement(De.Button,{title:d("\u5220\u9664\u4E0B\u8F7D\u4EFB\u52A1"),systemImage:"trash",role:"destructive",action:rS(e,t.id,l)})}},createElement(yl,{accentBackground:o,
measurement:i,fullWidth:!0},createElement(De.VStack,{spacing:0,alignment:"leading"},createElement(De.HStack,{spacing:8,padding:{horizontal:ua}},createElement(tV,{label:b,original:c.
notes,expanded:m,height:u.summary,onMeasure:h,onToggle:S}),createElement(fl,{account:e,app:t,build:l,preferStream:p,labels:mf(`${t.name} ${b}`,l)})),f?createElement(De.VStack,{alignment:"\
leading",spacing:0,frame:{height:u.detail,alignment:"topLeading"},clipped:!0,allowsHitTesting:m&&u.detail>0,accessibilityHidden:!m||u.detail===0},createElement(De.VStack,{alignment:"\
leading",spacing:8,padding:{top:8},fixedSize:{horizontal:!1,vertical:!0},background:createElement(hl,{report:g})},createElement(De.Divider,{padding:{horizontal:ua}}),createElement(
wl,{translationAction:w.action,header:createElement(De.Text,{font:"headline",accessibilityAddTraits:"isHeader"},d("\u6D4B\u8BD5\u5185\u5BB9"))},createElement(ml,{details:c,notes:w,
showHeading:!1})))):null)))}var De,qk,jk=A(()=>{De=require("scripting");On();mu();Mc();uf();gS();dl();Af();wS();Tf();df();iS();hS();v();qk=e=>yk(e)?.split(/\r\n|[\n\r\u2028\u2029]/).
filter(t=>t.trim().length>0).join(`
`)});var Zk,Yk=A(()=>{Zk=()=>{let e=new Map,t=new Map,n=null,r=null,o,i,s=()=>{r=null,o!==void 0&&clearTimeout(o),o=void 0},a=()=>{let u=n;u===null||r===u||o!==void 0||!t.has(u)||(o=setTimeout(
()=>{o=void 0,r=u,t.get(u)?.()},0))},c=(u,f)=>{u.heights.summary===f.summary&&u.heights.detail===f.detail&&u.heights.closing===f.closing||(u.heights=f,u.render(f))},l=(u=!1)=>{if(i&&
!u)return;let f=n===null?void 0:e.get(n);if(f&&f.layout?.detail===void 0)return;let m=Array.from(e).flatMap(([w,b])=>{if(!b.layout)return[];let S=w===n,T={summary:S||!b.layout.hasSummary?
0:b.layout.summary,detail:S?b.layout.detail??0:0};return(b.heights.summary??T.summary)===T.summary&&b.heights.detail===T.detail?((!i||!b.heights.closing)&&c(b,T),[]):[{id:w,card:b,
target:T}]});if(!m.length){f&&!i&&a();return}s();let h=Symbol();i=h;let g=()=>{if(i===h)for(let{id:w,card:b,target:S}of m){if(e.get(w)!==b)continue;let T=S.detail===0&&(b.heights.detail>
0||b.heights.closing);c(b,T?{...S,closing:!0}:S)}},y=()=>{i===h&&(i=void 0,l())};withAnimation(Animation.smooth({duration:.24}),"removed",g).then(y,()=>{g(),y()})},p=()=>{s(),i=void 0};
return{observe:(u,f,m)=>{let h={heights:{detail:0},render:f,select:m};return e.set(u,h),()=>{e.get(u)===h&&(e.delete(u),e.size?u===n&&l():p())}},measure:(u,f)=>{let m=e.get(u);if(!m)
return;let h=u===n&&m.layout?.detail===void 0&&f.detail!==void 0;m.layout=f,l(h)},toggle:u=>{s();let f=n;n=f===u?null:u,f!==null&&e.get(f)?.select?.(!1),n!==null&&e.get(n)?.select?.(
!0),l(!0)},isSelected:u=>n===u,isReady:u=>r===u,onExpanded:(u,f)=>(t.set(u,f),u===n&&(s(),l()),()=>{t.get(u)===f&&t.delete(u)}),stop:p}}});function RS({account:e,app:t,version:n}){let r=Mx(e,t,n),o=Sf(),i=Cf(t.icon),{state:s}=r,a=s.status==="loading",c=(0,Rf.useMemo)(Zk,[]);(0,Rf.useEffect)(()=>c.stop,[c]);let l=s.status===
"loading"?[]:s.status==="failed"?[{id:"failure",render:()=>createElement(gf,{message:s.message,retry:r.reload})}]:s.result.length?s.result.map(p=>({id:p.id,renderRow:(u,f)=>createElement(
CS,{key:p.id,layout:f,account:e,app:t,build:p,translation:o,accentBackground:i.accentBackground,measurement:u,motion:c})})):[{id:"empty",render:()=>createElement(Ht,{title:d("\u6682\u65E0\u6784\u5EFA"),
systemImage:"shippingbox"})}];return createElement(Al,{title:d("\u7248\u672C {0}",n),app:t,artwork:i,compact:!0,staggerLongLists:!0,swipeActionsContainer:!0,loading:a,sweep:s.status===
"ready"&&s.result.length>0,onAppear:r.start,translationHost:o,rows:l})}var Rf,Xk=A(()=>{Rf=require("scripting");Eo();jk();Yk();Af();hf();PS();dl();v()});function Jk({text:e,header:t,renderBody:n,translation:r,accentBackground:o,measurement:i}){let s=bf(e,r);return createElement(yl,{accentBackground:o,measurement:i,fullWidth:!0},createElement(
wl,{translationAction:s.action,header:t},n(s)))}function nV({account:e,app:t,build:n,preload:r,translation:o,accentBackground:i,measurement:s}){let a=yf(n,cf(e,t,n,r));return(0,Je.useEffect)(
a.start,[e,t,n,r]),createElement(Jk,{text:a.notes,translation:o,accentBackground:i,measurement:s,header:createElement(Je.Text,{font:"title3",fontWeight:"semibold",monospacedDigit:!0},
a.label),renderBody:c=>createElement(ml,{details:a,notes:c})})}function vS({account:e,app:t}){let n=Ox(e,t),r=Sf(),o=Cf(t.icon),{state:i}=n,s=i.status==="loading",a=t.latest??t.unavailableLatest,
c=(0,Je.useMemo)(()=>a&&fS(a)?Vx(e,t,a):void 0,[e,t,a]),l=()=>{n.start(),c?.().catch(()=>{})},p=[],u=t.description;if(!s&&u&&p.push({id:"app-description",render:f=>createElement(Je.VStack,
{alignment:"leading",spacing:12},createElement(Je.Text,{font:"headline",accessibilityAddTraits:"isHeader"},d("App \u63CF\u8FF0")),createElement(Jk,{text:u,translation:r,accentBackground:o.
accentBackground,measurement:f,header:t.providerName?createElement(Je.Text,{font:"title3",fontWeight:"semibold",lineLimit:1},d("\u5F00\u53D1\u8005 \xB7 {0}",t.providerName)):void 0,
renderBody:m=>createElement(Je.VStack,{alignment:"leading",spacing:8,frame:{maxWidth:"infinity",alignment:"leading"}},m.text?createElement(mS,{text:m.text}):null,m.failed?createElement(
Je.Text,{font:"footnote",foregroundStyle:"secondaryLabel"},d("\u65E0\u6CD5\u7FFB\u8BD1\uFF0C\u5DF2\u4FDD\u7559\u539F\u6587\u3002")):null)}))}),s||p.push({id:"latest-build",render:f=>createElement(
Je.VStack,{alignment:"leading",spacing:12},createElement(Je.Text,{font:"headline",accessibilityAddTraits:"isHeader"},d("\u6700\u65B0\u6784\u5EFA")),a?createElement(nV,{key:a.id,account:e,
app:t,build:a,preload:c,translation:r,accentBackground:o.accentBackground,measurement:f}):createElement(Je.Text,{foregroundStyle:"secondaryLabel"},d("\u6682\u65E0\u6700\u65B0\u6784\u5EFA\u4FE1\u606F")),
createElement(Je.Text,{font:"headline",padding:{top:8},accessibilityAddTraits:"isHeader"},d("\u6784\u5EFA\u5386\u53F2")))}),i.status==="failed"&&p.push({id:"failure",render:()=>createElement(
gf,{message:i.message,retry:n.reload})}),i.status==="ready"){i.result.length||p.push({id:"empty",render:()=>createElement(Ht,{title:d("\u6682\u65E0\u7248\u672C"),systemImage:"clock"})});
for(let f of i.result)p.push({id:f,render:m=>createElement(Je.NavigationLink,{destination:createElement(RS,{account:e,app:t,version:f}),buttonStyle:"plain"},createElement(yl,{accentBackground:o.
accentBackground,measurement:m},createElement(Je.HStack,{spacing:8,frame:{minHeight:44},contentShape:"rect"},createElement(Je.Text,{font:"body",fontWeight:"semibold",monospacedDigit:!0},
f),createElement(Je.Spacer,{minLength:0}),createElement(Pu,{iconOnly:!0}))))})}return createElement(Al,{title:d("App \u8BE6\u60C5"),app:t,artwork:o,loading:s,sweep:i.status==="read\
y"&&i.result.length>0,onAppear:l,translationHost:r,rows:p})}var Je,Qk=A(()=>{Je=require("scripting");jc();Eo();gS();Af();wS();Tf();hf();PS();Xk();dl();v()});var nF,DS,eF,tF,rV,rF,oF=A(()=>{ar();sr();Aw();ar();nF=e=>{let t=vs(()=>e("pairing")),n=gc(r=>{r||e("disconnected")});return()=>{n(),t()}},DS=e=>e?Te(e):null,eF=async(e,t,n,r)=>{let o=await r().
catch(()=>[]);return n.throwIfAborted(),o.flatMap(i=>{let s=t.get(i.bundleId.toLowerCase()),a=i.latest;return!s||!a||!ci(a,s)?[]:[{account:e,app:{...i,latest:a}}]})},tF=(e,t)=>{let n=new Map;
for(let r of e){let o=r.app.bundleId.toLowerCase(),i=n.get(o);i?i.push(r):n.set(o,[r])}return[...t].flatMap(([r,o])=>{let i=n.get(r);if(!i)return[];let s=o.account??null,a=DS(s),l=i.
find(({account:g})=>Te(g)===a)??i.reduce((g,y)=>{let{version:w,number:b}=g.app.latest;return ci(y.app.latest,{version:w,build:b})?y:g}),p=l.app.latest,u=i.filter(({app:g})=>g.id===
l.app.id&&g.latest.id===p.id&&g.latest.number===p.number),[f,...m]=u.map(({account:g,app:y})=>({account:g,iphoneCompatible:y.latest.available}));return f?[{app:u.find(g=>g.app.latest.
available)?.app??l.app,installedAccount:s,downloadOptions:[f,...m]}]:[]})},rV=async(e,t,n,r)=>{let o=new Set(st.accounts().map(Te)),i=e.filter(l=>o.has(Te(l))),s=new Map(t.map(l=>[
l.bundleId.toLowerCase(),l]));if(r){let l=await Promise.all(i.map(p=>{let u=Te(p),f=new Map,m=r.filter(h=>{if(Te(h.account)!==u)return!1;let g=h.bundleId.toLowerCase(),y=s.get(g);return!y||
DS(y.account)!==DS(h.installedAccount)?!1:(f.set(g,y),!0)});return f.size?eF(p,f,n,()=>new st(p).readCachedUpdates(m,n)):[]}));return n.throwIfAborted(),tF(l.flat(),s)}let a=st.createUpdateBatch(
n),c=await Promise.all(i.map(l=>eF(l,s,n,()=>a(l,t))));return n.throwIfAborted(),tF(c.flat(),s)},rF=async(e,t,n,r)=>{let o=await Zg(n===void 0?t:void 0);if(t.throwIfAborted(),!o?.isCurrent()){
r?.(void 0);return}return r?.(o.apps),{updates:o.apps.length&&e.length?await rV(e,o.apps,t,n):[],isCurrent:o.isCurrent}}});var It,oV,Vi,ES,Pr,xS,iV,cF,lF,sV,aV,dF,pF,iF,sF,uF,aF,fF,kS=A(()=>{It=require("scripting");pn();On();oF();oV={data:{updates:[]},refreshing:!1},Vi=Ge((e,t)=>({...e,...t}),oV),ES=new Set,
Pr=()=>Vi.getState().data,xS=e=>{Vi.dispatchState({data:{...Pr(),...e}}),ES.forEach(t=>t())},iV=e=>e.refreshing,cF=()=>Vi.useSelector(iV),lF=(e,t)=>{let[n,r]=(0,It.useState)(()=>t(
Pr()));return(0,It.useEffect)(()=>{let o=n,i=()=>{let a=t(Pr());Object.is(o,a)||(o=a,r(a))},s=()=>e.whenSettled(i);return ES.add(s),s(),()=>{ES.delete(s),e.cancelSettled(i)}},[e,t]),
n},sV=e=>e,aV=e=>e.updates.length,dF=e=>lF(e,sV),pF=e=>lF(e,aV),iF=e=>{Vi.getState().refreshing!==e&&Vi.dispatchState({refreshing:e})},sF=()=>{let e=Li().flatMap(t=>{let n=mn(t);return n===
void 0?[]:[[t,n]]});return{sessions:new Map(e),key:JSON.stringify(e)}},uF=(e,t,n)=>{if(e===t)return e;let r=new Map(e.map(i=>[n(i).toLowerCase(),i])),o=t.map(i=>{let s=r.get(n(i).toLowerCase());
return s&&(s===i||JSON.stringify(s)===JSON.stringify(i))?s:i});return o.length===e.length&&o.every((i,s)=>i===e[s])?e:o},aF=e=>{let t=Pr().updates,n=uF(t,e,r=>r.app.bundleId);n!==t&&
xS({updates:n})},fF=(e=!0)=>{let[t,n]=(0,It.useState)(sF),r=(0,It.useRef)(t),o=(0,It.useRef)(void 0),i=(0,It.useCallback)(()=>{let a=sF(),c=r.current;if(a.key===c.key)return!1;r.current=
a;let l=Pr().updates,p=l.flatMap(u=>{let[f,...m]=u.downloadOptions.filter(({account:h})=>a.sessions.has(h)&&a.sessions.get(h)===c.sessions.get(h));return f?m.length+1===u.downloadOptions.
length?[u]:[{...u,downloadOptions:[f,...m]}]:[]});return(p.length!==l.length||p.some((u,f)=>u!==l[f]))&&aF(p),n(a),!0},[]),s=(0,It.useCallback)(()=>{iF(!0),i()||o.current?.()},[i]);
return(0,It.useEffect)(()=>{let a=gs(i);return()=>{a(),Vi.resetState()}},[i]),(0,It.useEffect)(()=>{if(!e)return;let{sessions:a}=t,c=[...a.keys()],l=new It.AbortController,{signal:p}=l,
u=M=>M.flatMap(({downloadOptions:D,installedAccount:k,app:N})=>D.map(({account:z})=>({account:z,installedAccount:k,appId:N.id,bundleId:N.bundleId,buildId:N.latest.id}))),f=u(Pr().updates),
m=!1,h=!1,g=!1,y,w=()=>{f=[],y!==void 0&&clearTimeout(y),y=void 0;let{installed:M,updates:D}=Pr();(M!==void 0||D.length)&&xS({installed:void 0,updates:[]})},b=()=>!p.aborted&&r.current===
t,S=M=>{if(!b())return;y!==void 0&&clearTimeout(y);let D=M.filter(({app:N})=>Ni(N,N.latest));aF(D.length===M.length?M:D);let k=D.reduce((N,{app:z})=>Math.min(N,z.latest.expiration?
Date.parse(z.latest.expiration):1/0),1/0);Number.isFinite(k)&&(y=setTimeout(()=>S(Pr().updates),Math.min(Math.max(0,k-Date.now()),2147483647)))},T=(M=!1,D=!1)=>{if(!b())return;if(m){
g||=M,h||=!M;return}m=!0;let k=M&&Vi.getState().refreshing,N=!1;(async()=>{let x=await rF(c,p,M?void 0:f,B=>{if(!b()||(B===void 0&&k&&w(),B===void 0||h))return;let ee=Pr(),ie=ee.installed?
uF(ee.installed,B,Y=>Y.bundleId):B;if(ie===ee.installed)return;let j=new Map(ie.map(Y=>[Y.bundleId.toLowerCase(),Y])),H=ee.updates.filter(Y=>{let re=j.get(Y.app.bundleId.toLowerCase());
return re&&(re.account??"").toLowerCase()===(Y.installedAccount??"").toLowerCase()&&ci(Y.app.latest,re)});xS(H.length===ee.updates.length?{installed:ie}:{installed:ie,updates:H})});
if(!x?.isCurrent()||!b())return;let{updates:V}=x;N=!0,M&&(f=u(V)),h||S(V)})().catch(()=>{}).finally(()=>{if(m=!1,!b())return;let x=h||D&&!N,V=g;if(h=!1,g=!1,V)return T(!0,x);M&&iF(
!1),x&&T()})},P=M=>{M==="active"&&!i()&&T()};S(Pr().updates);let I=new Set(c.map(M=>M.toLowerCase())),R=Rd(M=>{I.has(M.toLowerCase())&&T(!0)}),C=()=>T(!0);o.current=C;let F=Lp(()=>{
m&&(h=!0),C()}),O=nF(M=>{w(),M==="pairing"&&C()});return It.AppEvents.scenePhase.addListener(P),C(),()=>{o.current=void 0,l.abort(),y!==void 0&&clearTimeout(y),F(),O(),R(),It.AppEvents.
scenePhase.removeListener(P)}},[e,t,i]),s}});function pV({accounts:e,useCatalogJobs:t,loadingInList:n,title:r,refreshingLabel:o,onRefresh:i}){let s=t(p=>e.some(u=>p.has(u))),a=cF(),c=s||a,l=c&&!n;return createElement(we.Button,
{action:i,disabled:c||!e.length,accessibilityLabel:c?o:r},createElement(we.ZStack,{frame:{width:20,height:20}},l?createElement(we.ProgressView,{progressViewStyle:"circular",controlSize:"\
small"}):createElement(we.Image,{systemName:"arrow.clockwise"})))}function uV({accounts:e,useCatalogJobs:t,title:n,onRetry:r}){let o=t(i=>e.some(s=>i.has(s)));return createElement(
we.Button,{title:n,systemImage:"arrow.clockwise",buttonStyle:"plain",disabled:o,action:()=>{for(let i of e)r(i)}})}function FS({language:e,preload:t,motion:n,onRefreshUpdates:r}){let o=dF(
n),{keyword:i,searchProps:s}=Lu(d("\u641C\u7D22 App \u540D\u79F0\u6216 ID")),[a,c]=(0,we.useState)(),l=(0,we.useRef)(0),{accounts:p,rows:u,term:f,signedOut:m,selectedAccount:h,selectAccount:g,
selectionPhase:y,selectionError:w,retrySelection:b,syncAccounts:S,catalogLoading:T,refreshAccount:P,refresh:I,failedAccounts:R,hasSignedInAccounts:C,useCatalogJobs:F}=Gx(i,t,n),O=y===
"login"?d("\u6B63\u5728\u767B\u5F55"):y==="catalog"?d("\u6B63\u5728\u52A0\u8F7D\u6D4B\u8BD5 App"):void 0,M=jx({rows:u,selectedAccount:h,selectionPhase:y,selectionError:w,catalogLoading:T,
failedAccounts:R,hasSignedInAccounts:C},o,n),{rows:D,failedAccounts:k,hasSignedInAccounts:N,selectedAccount:z,selectionError:x}=M,V=M.selectionPhase==="login"?d("\u6B63\u5728\u767B\u5F55"):
M.selectionPhase==="catalog"||M.catalogLoading?d("\u6B63\u5728\u52A0\u8F7D\u6D4B\u8BD5 App"):void 0,B=!!(V||x),ee=(0,we.useMemo)(()=>f?D.filter(_=>da(_,f)).length:D.length,[D,f]),ie=!!f&&
!B&&!ee,j=!f&&!B&&!D.length&&!k.length,H=!f||B||ee>0,Y=d("\u6B63\u5728\u5237\u65B0 TestFlight"),re=(0,we.useMemo)(()=>dV.map(({code:_,name:W})=>({code:_,title:d(W)})),[e]),fe=(0,we.useCallback)(
(_,W)=>c({key:++l.current,account:_,app:W}),[]),E=H?createElement(we.HStack,{key:"catalog-header",spacing:8,padding:{top:8}},createElement(we.Image,{systemName:"square.grid.2x2",font:"\
footnote",foregroundStyle:"secondaryLabel",accessibilityHidden:!0}),createElement(we.Text,{font:"subheadline",fontWeight:"semibold",lineLimit:1,layoutPriority:1,accessibilityAddTraits:"\
isHeader"},d("\u6D4B\u8BD5 App")),B?null:createElement(Ri,{style:mF},createElement(we.Text,{font:"footnote",fontWeight:"medium",foregroundStyle:cV,accessibilityLabel:d("{0} \u4E2A\u6D4B\u8BD5 App",
ee)},ee)),createElement(we.Spacer,{minLength:8}),createElement(dS,{title:d("\u5207\u6362\u73AF\u5883"),defaultTitle:d("\u9ED8\u8BA4"),saveError:d("\u65E0\u6CD5\u4FDD\u5B58\u8BBE\u5907\u73AF\u5883\uFF0C\u8BF7\u91CD\u8BD5")}),
createElement(pS,{options:re,title:d("\u5907\u7528\u5730\u533A"),disabledTitle:d("\u4E0D\u4F7F\u7528\u5907\u7528\u5730\u533A"),saveError:d("\u65E0\u6CD5\u4FDD\u5B58\u5907\u7528\u5730\u533A\uFF0C\u8BF7\u91CD\u8BD5")})):
null;return createElement(we.NavigationStack,null,createElement(we.ZStack,{navigationTitle:"TestFlight",toolbarTitleDisplayMode:"automatic",...s,toolbar:{topBarLeading:createElement(
$r,null),topBarTrailing:p.length?createElement(cS,{accounts:p,signedOut:m,selection:h,progress:O,labels:{all:d("\u5168\u90E8\u8D26\u53F7"),signIn:d("\u767B\u5F55"),signInTitle:d("\u767B\
\u5F55\u8D26\u53F7"),picker:d("\u6309 TestFlight \u8D26\u53F7\u7B5B\u9009"),needsSignIn:d("\u6709\u8D26\u53F7\u5C1A\u672A\u767B\u5F55 TestFlight"),signedOut:d("\u672A\u767B\u5F55")},
onSelect:g}):void 0,primaryAction:createElement(pV,{accounts:p,useCatalogJobs:F,loadingInList:!!V,title:d("\u5237\u65B0 TestFlight"),refreshingLabel:Y,onRefresh:()=>{r(),I(!0)}})},
onAppear:S,navigationDestination:{isPresented:!!a,onChanged:_=>{_||c(void 0)},content:a?createElement(vS,{key:a.key,account:a.account,app:a.app}):createElement(we.EmptyView,null)}},
createElement(Bt,null),createElement(we.ScrollView,{scrollBounceBehavior:"basedOnSize",scrollDismissesKeyboard:"immediately",onScrollPhaseChange:n.onScrollPhaseChange},createElement(
we.LazyVStack,{alignment:"leading",spacing:12,padding:{horizontal:lV,bottom:j?0:16},swipeActionsContainer:!0},j?createElement(we.VStack,{key:"catalog-empty",alignment:"leading",spacing:12,
containerRelativeFrame:{axes:"vertical",count:1,spacing:0}},E,createElement(Ht,{title:N?d("\u6682\u65E0 Beta App"):d("\u767B\u5F55\u540E\u67E5\u770B\u6D4B\u8BD5 App"),systemImage:N?
"shippingbox":"person.crop.circle",frame:{maxWidth:"infinity",maxHeight:"infinity",alignment:"center"}})):E,!f&&!V&&k.length?createElement(uV,{accounts:k,useCatalogJobs:F,title:d("\
\u65E0\u6CD5\u52A0\u8F7D TestFlight\uFF0C\u8BF7\u91CD\u8BD5"),onRetry:P}):null,createElement(aS,{key:z??"",rows:D,term:f,motion:n,loadingLabel:V,onOpenHistory:fe,openTitle:d("\u6253\u5F00"),
failure:z&&x?{message:x,retryTitle:d("\u91CD\u8BD5"),retry:()=>b(z)}:void 0,selectedAccount:z,updateLabel:d("\u53EF\u66F4\u65B0 {0} \u9879"),allTitle:d("\u5168\u90E8\u66F4\u65B0"),
skippedFormat:d("{0} \u9879\u672A\u52A0\u5165\u66F4\u65B0\u961F\u5217\uFF0C\u8BF7\u68C0\u67E5\u5BF9\u5E94\u8D26\u53F7\u6216\u5728\u4E0B\u8F7D\u9875\u5904\u7406\u73B0\u6709\u4EFB\u52A1\u3002"),
installedAccountValueFormat:d("{0}\uFF0C\u5B89\u88C5\u8D26\u53F7 {1}")}))),ie?createElement(Au,{title:d("\u672A\u627E\u5230\u5339\u914D\u7684 App")}):null))}var we,mF,cV,lV,dV,gF=A(
()=>{we=require("scripting");$c();Eo();zr();Js();rw();Kx();eS();Zx();ok();ck();dk();uk();Qk();kS();v();jt();mF="slate",cV=ko(mF).tint,lV=24,dV=Ed.filter(({code:e})=>nr(e))});var hF,yF=A(()=>{On();hF=()=>{let e=new Map,t=(r,o)=>{let i=e.get(r);return i?.generation===o?i:void 0},n=(r,o)=>{let i=t(r,o);if(i?.apps!==void 0)return Promise.resolve(i.apps);if(i?.
pending)return i.pending;let s={generation:o},a=Ix(r).catch(()=>{}).then(c=>{if(t(r,o)===s)return s.apps=c,s.pending=void 0,c});return s.pending=a,e.set(r,s),a};return{warm:()=>Promise.
all(Li().map(r=>{let o=mn(r);return o===void 0?void 0:n(r,o)})),peek:(r,o)=>t(r,o)?.apps,read:n,remember:(r,o,i)=>e.set(r,{generation:o,apps:i}),forget:(r,o)=>{e.get(r)?.generation===
o&&e.delete(r)}}}});var wF,SF=A(()=>{wF=()=>{let e=!1,t=0,n,r=new Set,o=!1,i=()=>{o||e||t||!r.size||(o=!0,Promise.resolve().then(()=>{o=!1;for(let l of r){if(e||t)return;r.delete(l),l()}}))},s=()=>(t++,
()=>{t--,i()});return{get busy(){return e||t>0},whenSettled:l=>{e||t?r.add(l):l()},cancelSettled:l=>{r.delete(l)},hold:s,animate:(l,p)=>{let u=s();withAnimation(l,"removed",p).then(
u,u)},onScrollPhaseChange:(l,p)=>{if(e===(p!=="idle")||(e=p!=="idle",e))return;let u=n;n=void 0,u?.(),i()},revealWhenIdle:l=>{e?n=l:l()},cancelReveal:l=>{n===l&&(n=void 0)}}}});var Ui,fV,bF,mV,AF,TF=A(()=>{Ui=require("scripting");v();Nw();Co();fV=e=>e,bF=()=>Vc.dispatchState(0),mV=e=>{e||Vc.dispatchState(void 0)},AF=()=>{let e=Vc.useSelector(fV),t=e!==void 0;
return{isPresented:t,onChanged:mV,position:"center",duration:e,backgroundColor:"clear",cornerRadius:Lw,shadowRadius:0,content:t?createElement(Ui.VStack,{frame:{maxWidth:320}},createElement(
ju,{presentation:"toast",copy:{...qu(),description:d("\u914D\u5BF9\u6216\u5BFC\u5165\u540E\u5373\u53EF\u4F7F\u7528\u7CFB\u7EDF\u5B89\u88C5\u3002")},onPaired:bF,trailingAction:createElement(
Ui.Button,{buttonStyle:"plain",accessibilityLabel:d("\u5173\u95ED"),action:bF},createElement(Ui.Image,{systemName:"xmark",font:"subheadline",foregroundStyle:"secondaryLabel",frame:{
width:44,height:44},contentShape:"rect",accessibilityHidden:!0}))})):createElement(Ui.VStack,null)}}});function LS({initialTab:e,startServices:t}){let[n,r]=(0,He.useState)(Rt);(0,He.useEffect)(()=>{let b=Wi(r),S=T=>{T==="active"&&jS()};return He.AppEvents.scenePhase.addListener(S),()=>{
b(),He.AppEvents.scenePhase.removeListener(S)}},[]);let o=pD(),[i,s]=(0,He.useState)(()=>!1),a=fF(i),c=G0(e),[l]=(0,He.useState)(wF),p=pF(l),[u]=(0,He.useState)(hF),f=(0,He.useMemo)(
()=>createElement(FS,{language:n,preload:u,motion:l,onRefreshUpdates:a}),[n,u,l,a]),m=(0,He.useRef)(void 0),h=(0,He.useCallback)(()=>{m.current===void 0&&(m.current=setTimeout(()=>{
t(),u.warm().catch(()=>{}),s(!0)},gV))},[t,u]);(0,He.useEffect)(()=>()=>clearTimeout(m.current),[]),(0,He.useEffect)(()=>{let b=S=>{S!==Ze.TestFlight&&l.onScrollPhaseChange("intera\
cting","idle")};return c.subscribe(b),()=>c.unsubscribe(b)},[c,l]);let g=Device.isiOSAppOnMac,y=!g&&Number.parseInt(Device.systemVersion,10)>=26,w=AF();return createElement(He.TabView,
{toast:w,selection:c,onAppear:h,tabBarMinimizeBehavior:y&&Device.isiPhone?"never":"automatic",tabViewStyle:"sidebarAdaptable",tabViewSearchActivation:y?"searchTabSelection":void 0},
createElement(He.Tab,{title:d("\u4E0B\u8F7D"),systemImage:"arrow.down.circle",value:Ze.Download,badge:o},createElement(Tw,{language:n})),createElement(He.Tab,{title:d("\u5DF2\u8D2D"),
systemImage:"clock.arrow.circlepath",value:Ze.Purchased},createElement(iw,{language:n})),createElement(He.Tab,{title:"TestFlight",systemImage:"airplane",value:Ze.TestFlight,badge:p||
void 0},f),createElement(He.Tab,{title:d("\u8D26\u53F7"),systemImage:"person",value:Ze.Settings},createElement(Sx,{language:n})),createElement(He.Tab,{title:d("\u641C\u7D22"),systemImage:"\
magnifyingglass",value:Ze.Search,role:g?void 0:"search"},createElement(By,{language:n,usesTabSearch:y,usesDesktopSearch:g})))}var He,gV,IF=A(()=>{He=require("scripting");pv();Zv();
_D();bx();gF();yF();kS();SF();uw();hi();v();TF();gV=250});var CF={};Ko(CF,{useLaunchAction:()=>wV});var PF,hV,yV,wV,RF=A(()=>{PF=require("scripting");Uc();hi();cr();_f();Uu();v();Se();hV=async e=>{(await Fl(e))?.length&&Vt(),setTimeout(()=>{
gi(Ze.Download)},300)},yV=(e,t)=>{let n=e(t,{onBeforeDownload:()=>setTimeout(()=>{Xr.run("loading",d("\u6B63\u5728\u51C6\u5907\u4E0B\u8F7D..."))},100),onSuccess:()=>Xr.run("success",
d("\u5DF2\u52A0\u5165\u4E0B\u8F7D\u4EFB\u52A1")),onError:r=>Xr.run("error",Q(r,"\u4E0B\u8F7D\u6216\u6388\u6743\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"))});return gi(Ze.Download),n},wV=
({kind:e,payload:t})=>{let{startAppDownload:n}=yi();(0,PF.useEffect)(()=>{Promise.try(()=>e==="fileURLs"?hV(JSON.parse(t)):yV(n,JSON.parse(t))).catch(r=>Xr.run("error",e==="fileURL\
s"?Q(r,"\u65E0\u6CD5\u5BFC\u5165 IPA\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u540E\u91CD\u8BD5"):Q(r,"\u4E0B\u8F7D\u6216\u6388\u6743\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5")))},[])}});var IV={};function bV(){En(),oR()}function AV({request:e}){let{useLaunchAction:t}=(RF(),ma(CF));return t(e),null}function TV(){let e=createElement(LS,{initialTab:oy,startServices:bV});
return vF?createElement(Fragment,null,e,createElement(AV,{request:vF})):e}var Tl,SV,vF,DF=A(()=>{Tl=require("scripting");tR();nR();bt();sR();sr();Da();IF();SV=()=>{let{fileURLs:e,urls:t}=Tl.Script.
queryParameters;if(typeof e=="string")return{kind:"fileURLs",payload:e};if(typeof t=="string")return{kind:"urls",payload:t}},vF=SV();Tl.Navigation.present({element:createElement(TV,
null),modalPresentationStyle:"overFullScreen"}).finally(async()=>{try{Hb(),await Og()}finally{Tl.Script.exit()}})});var vV={};Ko(vV,{IntentAppVersionList:()=>CV,redirectIpaToApp:()=>PV,runMain:()=>RV});module.exports=ma(vV);var PV=(...e)=>(QS(),ma(JS)).redirectIpaToApp(...e),CV=(...e)=>(Q0(),ma(J0)).
IntentAppVersionList(...e),RV=()=>(DF(),ma(IV));
