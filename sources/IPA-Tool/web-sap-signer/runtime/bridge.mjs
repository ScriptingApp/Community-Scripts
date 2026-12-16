import { createAMDGenerator } from './amd-generator.mjs';

export const open = async (identity, state) => {
  const worker = await createAMDGenerator({ ...identity, state, embeddedArtifact: true, timeoutMs: 15_000,
    workerURL: new URL('./crypto-worker.js?mode=amd', import.meta.url) });
  const validate = result => {
    if (result.error || result.status !== 0 || result.nativeStatus !== 0) throw new Error('设备验证计算未完成');
    return result;
  };
  return {
    async headers() {
      const result = await worker.rpc('otp', { dsid: '-1' });
      if (result.status === -45061) return null;
      validate(result);
      if (atob(result.machineIdBase64).length !== 60 || atob(result.otpBase64).length !== 24)
        throw new Error('设备验证结果格式无效');
      return { 'X-Apple-AMD-M': result.machineIdBase64, 'X-Apple-AMD': result.otpBase64 };
    },
    async start(challenge) {
      return validate(await worker.rpc('start', { dsid: '-1', spBase64: challenge }));
    },
    async finish(exchange) {
      validate(await worker.rpc('finish', exchange));
      return worker.exportState();
    },
  };
};
