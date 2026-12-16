class Setting {
  private KEY = "setting";

  list: { title: string; openurl: string }[] = Storage.get(this.KEY) || [];

  save() {
    Storage.set(this.KEY, this.list);
  }
}

export const setting = new Setting();
