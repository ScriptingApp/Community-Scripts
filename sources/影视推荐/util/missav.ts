export async function getMissAVTrending(length: number): Promise<any> {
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

            return { imageUrl: src, openUrl: href };
        }).filter(Boolean);
    `);

    return result.slice(0, length);
}
