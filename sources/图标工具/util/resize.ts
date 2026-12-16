class Resize {
  private KEY = "resize_setting";

  sizes = [120, 144];

  constructor() {
    this.readStorage();
  }

  readStorage() {
    Object.assign(this, Storage.get(this.KEY));
  }

  save() {
    const { KEY, ...data } = this;
    Storage.set(this.KEY, data);
  }
}

export const resize = new Resize();
