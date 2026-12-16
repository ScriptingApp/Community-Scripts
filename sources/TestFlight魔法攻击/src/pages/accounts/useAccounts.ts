import { useEffect, useState } from "scripting"
import type { AccountClient } from "../../accounts/types"
import { createAccountStore } from "../../accounts/accountStore"

// 页面只拥有控制器的生命周期；数据由消费它的卡片或表单局部订阅。
export const useAccounts = (client: AccountClient) => {
  const [model] = useState(() => createAccountStore(client))
  useEffect(model.start, [model])
  return model
}
