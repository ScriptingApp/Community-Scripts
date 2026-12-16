import { fetch } from "scripting";
// @ts-ignore
import JSEncrypt from "../module/jsencrypt";

type StorageProps = {
  phonenum: string;
  password: string;
  deviceID: string;
  token: string;
  provinceCode: string;
  cityCode: string;
};

class Telecom {
  private KEY = "telecom";
  // Required
  phonenum = "";
  password = "";
  deviceID = "";
  // Optional
  private cityCode = "";
  private provinceCode = "";
  private token = "";
  private client_type = "#12.2.0#channel50#iPhone 14 Pro#";
  private headers = { "Content-Type": "application/json; charset=UTF-8" };

  constructor() {
    const data = Storage.get(this.KEY);
    if (typeof data === "string") Object.assign(this, JSON.parse(data));
    if (typeof data === "object") Object.assign(this, data);
  }

  async fetch_data() {
    return await this.fetch(() => this.fetch_important_data());
  }

  save() {
    Storage.set(this.KEY, {
      phonenum: this.phonenum,
      password: this.password,
      deviceID: this.deviceID,
      token: this.token,
      provinceCode: this.provinceCode,
      cityCode: this.cityCode,
    } as StorageProps);
  }

  // --- Endpoint --- //

  private async login(
    phonenum = this.phonenum,
    password = this.password,
    deviceid = this.deviceID,
  ) {
    const uuid = String(Math.floor(Math.random() * 9e15 + 1e15));
    const ts = this.getBeijingTimestamp();

    const encryptor = new JSEncrypt();
    encryptor.setPublicKey(`-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDBkLT15ThVgz6/NOl6s8GNPofd
WzWbCkWnkaAm7O2LjkM1H7dMvzkiqdxU02jamGRHLX/ZNMCXHnPcW/sDhiFCBN18
qFvy8g6VYb9QtroI09e176s+ZCtiv7hbin2cCTj99iUpnEloZm19lwHyo69u5UMi
PMpq0/XKBO8lYhN/gwIDAQAB
-----END PUBLIC KEY-----`);

    return await fetch("https://appgologin.189.cn:9031/login/client/userLoginNormal", {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        content: {
          fieldData: {
            loginType: "4",
            accountType: "",
            isChinatelecom: "",
            systemVersion: "15.4.0",
            deviceUid: uuid.slice(0, 16),
            phoneNum: this.transNumber(phonenum),
            authentication: this.transNumber(password),
            androidId: deviceid ? this.transNumber(deviceid) : "",
            loginAuthCipherAsymmertric: encryptor.encrypt(
              `iPhone 14 15.4.0${deviceid ? deviceid : uuid.slice(0, 12)}${phonenum}${ts}${password}0$$$0.`,
            ),
          },
          attach: "iPhone",
        },
        headerInfos: {
          code: "userLoginNormal",
          clientType: this.client_type,
          timestamp: ts,
          shopId: "20002",
          source: "110003",
          sourcePassword: "Sid98s",
          userLoginName: this.transNumber(phonenum),
        },
      }),
    }).then((r) => r.text());
  }

  private async fetch_important_data() {
    const ts = this.getBeijingTimestamp();
    return await fetch("https://appfuwu.189.cn:9021/query/qryImportantData", {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        content: {
          fieldData: {
            provinceCode: this.provinceCode,
            cityCode: this.cityCode,
            shopId: "20002",
            isChinatelecom: "0",
            account: this.transNumber(this.phonenum),
          },
          attach: "test",
        },
        headerInfos: {
          code: "qryImportantData",
          clientType: this.client_type,
          timestamp: ts,
          shopId: "20002",
          source: "110003",
          sourcePassword: "Sid98s",
          userLoginName: this.transNumber(this.phonenum),
          token: this.token,
        },
      }),
    }).then((r) => r.text());
  }

  // --- util --- //

  private async fetch(fn: () => Promise<any>) {
    let body: any;
    try {
      // console.log("首次登陆");
      body = JSON.parse(await fn());
      // console.log(body);
      if (body?.responseData) return body;
      throw body.headerInfos.reason;
    } catch (e) {
      // console.log(new Error(String(e)));
      try {
        // console.log("刷新 Token");
        const { responseData } = JSON.parse(await this.login());
        if (responseData.resultCode !== "0000") throw responseData.resultDesc;
        ({
          token: this.token,
          cityCode: this.cityCode,
          provinceCode: this.provinceCode,
        } = responseData.data.loginSuccessResult);
        this.save();
      } catch (error) {
        // console.log(new Error(String(error)));
        throw new Error(String(error));
      }
      // console.log("二次登陆");
      body = JSON.parse(await fn());
      // console.log(body);
      if (body?.responseData) return body;
      throw body.headerInfos.reason;
    }
  }

  private getBeijingTimestamp() {
    // 北京时间
    const bjDate = new Date(Date.now() + 8 * 3600 * 1000);
    const yyyy = String(bjDate.getFullYear());
    const MM = String(bjDate.getMonth() + 1).padStart(2, "0");
    const dd = String(bjDate.getDate()).padStart(2, "0");
    const HH = String(bjDate.getHours()).padStart(2, "0");
    const mm = String(bjDate.getMinutes()).padStart(2, "0");
    const ss = String(bjDate.getSeconds()).padStart(2, "0");
    return `${yyyy}${MM}${dd}${HH}${mm}${ss}`;
  }

  private transNumber(str: string, encode = true) {
    return [...str]
      .map((c) => String.fromCharCode((c.charCodeAt(0) + (encode ? 2 : -2)) & 0xffff))
      .join("");
  }
}

export const telecom = new Telecom();
