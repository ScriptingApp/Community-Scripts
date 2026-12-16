export async function getMissAVTrending(): Promise<any> {
  const wv = new WebViewController();

  await wv.loadURL("https://missav.ai");
  await wv.waitForLoad();

  const result = await wv.evaluateJavaScript(`
        const divs = document.querySelectorAll('div.relative.aspect-w-16.aspect-h-9.rounded.overflow-hidden.shadow-lg');
        return Array.from(divs).map(div => {
            const a = div.querySelector('a[href]');
            if (!a) return null;

            const img = a.querySelector('img');
            const src = img ? img.dataset.src : null;
            const href = a.getAttribute('href');

            if (!src || !href || src === 'javascript:;' || href === 'javascript:;') return null;

            return href;
        }).filter(Boolean);
    `);

  const randomIndex = Math.floor(Math.random() * result.length);
  return result[randomIndex];
}
