import re
pattern = re.compile(r"(https?://[a-zA-Z0-9\-_.~!*'();:@&=+$,/?#[\]%]+)", re.I)
cases = [
    '复制打开抖音，看看【视频】 https://v.douyin.com/iABC123/ 8@3.com :/',
    '哈哈😊https://www.douyin.com/video/123456?previous_page=app_code_link，中文逗号后不应进来',
    '前缀中文https://v.douyin.com/abc/?foo=1&bar=2。结尾句号',
]
for case in cases:
    m = pattern.search(case)
    print(m.group(0) if m else None)
