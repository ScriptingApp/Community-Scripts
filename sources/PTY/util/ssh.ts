class SSH {
  private KEY = "ssh_setting";
  SSH: SSHClient | null = null;
  WRITER: TTYStdinWriter | null = null;
  CMD = "";
  PATH = "";

  host = "";
  port = "";
  username = "";
  password = "";

  constructor() {
    Object.assign(this, Storage.get(this.KEY));
  }

  save() {
    const { KEY, SSH, WRITER, CMD, PATH, ...data } = this;
    Storage.set(this.KEY, data);
  }

  // --- util --- //

  async init() {
    if (!this.host || !this.port || !this.username) return;
    return await SSHClient.connect({
      host: this.host,
      port: Number(this.port),
      authenticationMethod: SSHAuthenticationMethod.passwordBased(this.username, this.password),
      reconnect: "always",
    });
  }

  async run(cmd: string) {
    if (this.SSH === null) return;
    return this.WRITER?.write(cmd);
  }

  async close() {
    if (this.SSH === null) return;
    await this.SSH.close();
    this.SSH = null;
  }
}

export const ssh = new SSH();
