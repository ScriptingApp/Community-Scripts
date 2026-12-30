var e=require("scripting"),p=async()=>{let i=e.Intent.fileURLsParameter;if(i?.some(t=>t.endsWith(".ipa"))){let{redirectIpaToApp:t}=require("./runtime.js");await t(i)}else if(e.Intent.
urlsParameter?.some(t=>t.startsWith("https://apps.apple.com/"))){let{IntentAppVersionList:t}=require("./runtime.js");await e.Navigation.present(createElement(t,null))}e.Script.exit()};
p();
