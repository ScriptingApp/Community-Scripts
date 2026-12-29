import { useRef, useState } from "scripting";
import { LoginVerificationRequiredError } from "../services/api/auth";
import { tr } from "../localization"
import { displayError } from "../localization/feedback"

export type LoginRequest = (appleId: string, password: string, code: string) => Promise<void>;

export const useLoginHandler = (login: LoginRequest, onSubmittingChange?: (busy: boolean) => void) => {
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const handleLogin = async (
    account: string,
    password: string,
    code: string,
    onCodeRequired: () => void,
  ) => {
    if (submitting.current) return;
    if (!account || !password) {
      setError(tr("请输入用户名、密码"));
      return false;
    }

    submitting.current = true;
    setBusy(true);
    setError("");
    onSubmittingChange?.(true);
    try {
      await login(account, password, code);
      return true;
    } catch (error: unknown) {
      if (!code && error instanceof LoginVerificationRequiredError) onCodeRequired();
      else setError(displayError(error, "登录失败，请检查账号信息后重试"));
      return false;
    } finally {
      submitting.current = false;
      setBusy(false);
      onSubmittingChange?.(false);
    }
  };

  return { busy, error, handleLogin };
};
