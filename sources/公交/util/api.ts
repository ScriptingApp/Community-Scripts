import { fetch } from "scripting";

class API {
  private KEY_CityID = "cityID";
  private gpstype = "wgs"; // wgs | gcj
  private hostname = "https://mock.trigram-masques-8r.workers.dev/bus";

  cityId = Storage.get(this.KEY_CityID) || "";
  latitude = 0;
  longitude = 0;
  get commonParams() {
    return `cityId=${this.cityId}&localCityId=${this.cityId}&geo_type=${this.gpstype}&gpstype=${this.gpstype}&geo_lat=${this.latitude}&geo_lng=${this.longitude}&lat=${this.latitude}&lng=${this.longitude}&s=h5&sign=1&type=5&v=1&src=mp_alipay`;
  }

  private saveCityID() {
    Storage.set(this.KEY_CityID, this.cityId);
  }

  async init() {
    const { latitude, longitude } = (await Location.requestCurrent())!;
    this.latitude = latitude;
    this.longitude = longitude;
  }

  async getHomePage() {
    return await fetch(
      `${this.hostname}/bus/stop!encryptedHomePage.action?${this.commonParams}`
    ).then((r) => r.json());
  }

  async getStopDetail(stationId: string) {
    return await fetch(
      `${this.hostname}/bus/stop!encryptedPhyStnDetail.action?${this.commonParams}&stationId=${stationId}`
    ).then((r) => r.json());
  }

  async getLineDetail(lineId: string, stationId: string) {
    return await fetch(
      `${this.hostname}/bus/line!encryptedLineDetail.action?${this.commonParams}&lineId=${lineId}&stationId=${stationId}`
    ).then((r) => r.json());
  }

  async getLineRealInfo(lineStn: string) {
    return await fetch(
      `${this.hostname}/bus/line!encryptedTsfRealInfos.action?${
        this.commonParams
      }&lineStn=${encodeURIComponent(lineStn)}`
    ).then((r) => r.json());
  }

  async getNearStop() {
    let data = await this.getHomePage();
    if (data.nearSts.length && data.nearSts[0].distance !== -1) return data;

    // 重新获取 cityId
    const newCityId = await this.getCityID();
    if (!newCityId || newCityId === this.cityId) return null;

    // 获取新城市数据
    this.cityId = newCityId;
    data = await this.getHomePage();
    if (!data.nearSts.length || data.nearSts[0].distance === -1) return null;

    // 更新 cityId
    this.saveCityID();
    return data;
  }

  async getCityID() {
    const [geoInfo, res] = await Promise.all([
      Location.reverseGeocode({
        latitude: this.latitude,
        longitude: this.longitude,
        locale: "zh-CN",
      }),
      fetch(`${this.hostname}/wwd/ncitylist?src=weixinapp_cx`).then((r) => r.json()),
    ]);

    const currentCityName = geoInfo?.[0]?.locality || "";
    const cityList = res?.data?.cityList ?? [];

    return (
      cityList.find((c: any) => {
        if (currentCityName.startsWith(c.cityName)) {
          return true;
        }
      })?.cityId ?? ""
    );
  }
}

export const api = new API();
