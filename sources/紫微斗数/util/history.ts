type Props = { name: string; gender: string; date: number };

class History {
  private KEY = "history";
  value: Props[] = Storage.get(this.KEY) || [];

  save() {
    this.value = this.value.sort((a, b) => a.name.localeCompare(b.name));
    Storage.set(this.KEY, this.value);
  }
}

export const history = new History();
