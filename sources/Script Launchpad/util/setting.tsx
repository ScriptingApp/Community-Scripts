type SettingItem = {
  icon: string;
  color: string;
  name: string;
};

class Setting {
  private KEY = "setting";

  list: SettingItem[] = Storage.get(this.KEY) || [];

  save() {
    Storage.set(this.KEY, this.list);
  }

  // 根据 name 判断是否已存在
  toggle(item: SettingItem) {
    const idx = this.list.findIndex((i) => i.name === item.name);
    if (idx >= 0) {
      this.list.splice(idx, 1);
    } else {
      this.list.push(item);
    }
    this.save();
  }

  has(name: string) {
    return this.list.some((i) => i.name === name);
  }
}

export const setting = new Setting();
