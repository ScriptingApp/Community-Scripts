export function formatExpire(expire: number) {
    return new Date(expire * 1000).toLocaleDateString("zh-CN", { dateStyle: "long" });
}

export function formatBytes(bytes: number): { value: number; unit: string } {
    const units = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
    let i = 0;
    for (; bytes >= 1024; i++) bytes /= 1024;
    if (bytes >= 1000 && i < units.length - 1) {
        bytes /= 1000;
        i++;
    }
    return {
        value: +bytes.toFixed(2),
        unit: units[i],
    };
}

export function formatHeader(data: string) {
    return Object.fromEntries(
        data.split("; ")?.map((item) => {
            return item.split("=");
        }) || []
    );
}
