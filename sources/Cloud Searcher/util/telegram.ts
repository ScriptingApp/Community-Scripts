const key = "CloudSearcher";
const ids = Storage.get<string[]>(key) || [];

export async function Telegram_getSearch(query: string) {
    const results = await Promise.all(
        ids.map(async (id) => {
            const webView = new WebViewController();
            await webView.loadURL(`https://t.me/s/${id}?q=${query}`);
            // await webView.waitForLoad();

            return await webView.evaluateJavaScript(`
        return Array.from(document.querySelectorAll('.tgme_widget_message_wrap')).map(wrap => {
          const textEl = wrap.querySelector('.tgme_widget_message_text');
          const html = textEl?.innerHTML || '';
          const title = html.split('<br>')[0]?.replace(/<[^>]+>/g, '').replace(/\\n/g, '').trim();    
          const timeEl = wrap.querySelector('time');
          const datetime = timeEl?.getAttribute('datetime') || '';

          const links = Array.from(textEl?.querySelectorAll('a') || [])
            .map(a => a.href)
            // .filter(link => link.includes('quark.cn'));

          return {
            title,
            datetime,
            links
          };
        });
      `);
        })
    );

    return results.flat().filter(Boolean);
}
