import {
    Button,
    Navigation,
    NavigationLink,
    NavigationStack,
    Script,
    Text,
    Spacer,
    useState,
    List,
    Section,
    VStack,
    HStack,
    Image,
    ProgressView,
    useEffect,
} from "scripting";
import { TMDB_getSearchMuti, TMDB_getMovieDetails, TMDB_getTvDetails } from "./util/tmdb";
import { Telegram_getSearch } from "./util/telegram";
import { hasChinese } from "./util/format";

(async () => {
    await Navigation.present({
        element: <SearchView />,
    });
})()
    .catch((err) => {
        console.present();
        console.log(err);
    })
    .finally(() => {
        Script.exit();
    });

// TMDB
interface TMDBItem {
    media_type: string;
    id: number;
    title?: string;
    name?: string;
    poster_path?: string;
    overview?: string;
    // 其他可能的字段
}

interface TMDBResults {
    results: TMDBItem[];
}

function SearchView() {
    const dismiss = Navigation.useDismiss();
    const [query, setQuery] = useState("");
    const [TMDB_Search, setTMDB_Search] = useState<TMDBResults | null>(null);
    const [showSearch, setShowSearch] = useState(true);
    const [searchTimeout, setSearchTimeout] = useState<number | null>(null);
    // 防抖搜索函数
    const debouncedSearch = async (newQuery: string) => {
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }
        setQuery(newQuery);

        // 如果查询为空，则不执行搜索
        if (!newQuery.trim()) {
            setTMDB_Search(null);
            return;
        }

        // 设置500ms的延迟，等待用户输入完成
        const timeout = setTimeout(async () => {
            const res = await TMDB_getSearchMuti(newQuery);
            setTMDB_Search(res);
        }, 500) as unknown as number;

        setSearchTimeout(timeout);
    };

    // 在组件卸载时清除定时器
    useEffect(() => {
        return () => {
            if (searchTimeout) {
                clearTimeout(searchTimeout);
            }
        };
    }, [searchTimeout]);

    return (
        <NavigationStack>
            <List
                navigationTitle={Script.name}
                navigationBarTitleDisplayMode={"inline"}
                refreshable={async () => {
                    const res = await TMDB_getSearchMuti(query);
                    setTMDB_Search(res);
                }}
                searchable={{
                    value: query,
                    onChanged: debouncedSearch,
                    placement: "navigationBarDrawerAutomaticDisplay",
                    prompt: "搜索项目",
                    presented: {
                        value: showSearch,
                        onChanged: setShowSearch,
                    },
                }}
                toolbar={{
                    topBarLeading: [
                        <Button
                            title="退出"
                            action={() => {
                                dismiss();
                            }}
                        />,
                    ],
                    topBarTrailing: [
                        <Button
                            title="设置"
                            action={() => {
                                Navigation.present({
                                    element: <SettingView />,
                                });
                            }}
                        />,
                        //     isReloading ? (
                        //         <ProgressView progressViewStyle={"circular"} />
                        //     ) : (
                        //         <Button
                        //             title="Reload"
                        //             systemImage="arrow.clockwise"
                        //             action={async () => {
                        //                 setIsReloading(true);
                        //                 const res = await TMDB_getSearchMuti(query);
                        //                 setTMDB_Search(res);
                        //                 setIsReloading(false);
                        //             }}
                        //         />
                        //     ),
                    ],
                }}>
                {/* <TextField
                    title="请输入影视名称"
                    value={query}
                    onChanged={setQuery}
                    autofocus={true}
                    onSubmit={async () => {
                        const res = await TMDB_getSearchMuti(query);
                        setTMDB_Search(res);
                    }}
                /> */}
                <Section>
                    {TMDB_Search?.results?.map((item) => (
                        <ItemView item={item} />
                    ))}
                </Section>
            </List>
            <Spacer />
        </NavigationStack>
    );
}

function ItemView({ item }: { item: TMDBItem }) {
    if (!item.poster_path || !item.media_type) return null;
    return (
        <NavigationLink destination={<ItemDetailView item={item} />}>
            <Image
                imageUrl={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                placeholder={<ProgressView progressViewStyle={"circular"} />}
                resizable
                frame={{ width: 80, height: 120 }}
                clipShape={{
                    type: "rect",
                    cornerRadius: 8,
                    style: "continuous",
                }}
            />
            <VStack alignment={"leading"} padding={{ leading: 12 }} frame={{ height: 120 }}>
                <Text bold={true}>{item.title || item.name || ""}</Text>
                <Text padding={{ top: 6 }}>{item.overview || ""}</Text>
                <Spacer />
            </VStack>
        </NavigationLink>
    );
}

// TG
interface SearchResultItem {
    title: string;
    link: string;
}

function ItemDetailView({ item }: { item: TMDBItem }) {
    const [isSearching, setIsSearching] = useState(true);
    const [searchGroups, setSearchGroups] = useState<Record<string, SearchResultItem[]>>({});
    const [copiedUrl, setCopiedUrl] = useState("");

    const fetchData = async () => {
        setIsSearching(true);

        const queryList = await handleQuery(item);
        const querys = await Promise.all(
            queryList.map(async (query) => {
                return await Telegram_getSearch(query);
            })
        );

        const uniqueResultsMap = new Map();
        for (const res of querys.flat()) {
            if (!res.links || res.links.length === 0) continue;
            for (const link of res.links) {
                if (link.includes("t.me")) continue; // 直接跳过 t.me
                const existing = uniqueResultsMap.get(link);
                const currentTime = new Date(res.datetime).getTime();
                if (!existing || currentTime > new Date(existing.datetime).getTime()) {
                    // 只保留链接 -> 对应 item
                    uniqueResultsMap.set(link, { ...res, link });
                }
            }
        }

        // 平铺按链接分类
        const grouped: Record<string, SearchResultItem[]> = {};

        for (const { title, link } of uniqueResultsMap.values()) {
            let type = "其他";
            if (link.includes("115")) type = "115网盘";
            else if (link.includes("123")) type = "123云盘";
            else if (link.includes("189")) type = "天翼云盘";
            else if (link.includes("aliyundrive") || link.includes("alipan")) type = "阿里云盘";
            else if (link.includes("baidu")) type = "百度网盘";
            else if (link.includes("pikpak")) type = "Pikpak网盘";
            else if (link.includes("quark")) type = "夸克网盘";
            else if (link.includes("uc")) type = "UC网盘";
            else if (link.includes("xunlei")) type = "迅雷网盘";

            if (!grouped[type]) grouped[type] = [];
            grouped[type].push({ title, link });
        }

        const sortedGrouped: Record<string, SearchResultItem[]> = Object.fromEntries(
            Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b, "zh-Hans-CN", { numeric: true }))
        );

        setSearchGroups(sortedGrouped);
        setIsSearching(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <VStack alignment="leading" padding={{ leading: 12 }}>
            <List
                navigationTitle={"搜索结果"}
                navigationBarTitleDisplayMode="inline"
                toolbar={{
                    topBarTrailing: [
                        isSearching ? (
                            <ProgressView progressViewStyle={"circular"} />
                        ) : (
                            <Button
                                title="刷新"
                                systemImage="arrow.clockwise"
                                action={async () => {
                                    await fetchData();
                                }}
                            />
                        ),
                    ],
                }}>
                {Object.entries(searchGroups).map(([type, items]) => (
                    <Section title={type} key={type}>
                        {items.map(({ title, link }: SearchResultItem) => (
                            <HStack>
                                <Button
                                    title={title}
                                    action={async () => {
                                        await Safari.openURL(link);
                                    }}
                                />
                                <Spacer />
                                <Button
                                    buttonStyle={"bordered"}
                                    buttonBorderShape={"circle"}
                                    action={() => {
                                        setCopiedUrl(link);
                                        Clipboard.copyText(link);
                                        HapticFeedback.heavyImpact();
                                    }}>
                                    <Image
                                        systemName={
                                            copiedUrl === link ? "checkmark.circle" : "doc.on.clipboard.fill"
                                        }
                                        frame={{ width: 20, height: 20 }}
                                        resizable={true}
                                    />
                                </Button>
                            </HStack>
                        ))}
                    </Section>
                ))}
            </List>
            <Spacer />
        </VStack>
    );
}

function SettingView() {
    const dismiss = Navigation.useDismiss();
    const key = "CloudSearcher";
    const [CloudSearcher, setCloudSearcher] = useState<string[]>(Storage.get(key) || []);

    const onDelete = (indices: number[]) => {
        const newCloudSearcher = [...CloudSearcher].filter((_, index) => !indices.includes(index));
        Storage.set(key, newCloudSearcher);
        setCloudSearcher(newCloudSearcher);
    };

    const addChannel = async () => {
        let input = await Dialog.prompt({
            title: "添加频道",
            message: "请输入Telegram频道ID或频道链接",
            placeholder: "频道ID / 频道链接",
        });
        if (!input) return;

        if (input.startsWith("http")) {
            input = input.replace("https://t.me/", "");
        }

        if (CloudSearcher.includes(input)) {
            await Dialog.alert({ title: "提示", message: "频道已添加" });
            return;
        }

        const updatedList = [...CloudSearcher, input];
        Storage.set(key, updatedList);
        setCloudSearcher(updatedList);
    };

    return (
        <NavigationStack>
            {CloudSearcher.length === 0 ? (
                <VStack
                    spacing={8}
                    navigationTitle={"频道设置"}
                    toolbar={{
                        topBarLeading: [<Button title="完成" action={dismiss} />],
                        topBarTrailing: [<Button title="plus" systemImage="plus" action={addChannel} />],
                    }}>
                </VStack>
            ) : (
                <VStack
                    navigationTitle={"频道设置"}
                    toolbar={{
                        topBarLeading: [<Button title="完成" action={dismiss} />],
                        topBarTrailing: [<Button title="plus" systemImage="plus" action={addChannel} />],
                    }}>
                    <List navigationBarTitleDisplayMode={"inline"}>
                        {CloudSearcher.map((item, index) => (
                            <Text
                                trailingSwipeActions={{
                                    allowsFullSwipe: true,
                                    actions: [
                                        <Button
                                            title="删除"
                                            role="destructive"
                                            action={() => onDelete([index])}
                                        />,
                                    ],
                                }}>
                                {item}
                            </Text>
                        ))}
                    </List>
                </VStack>
            )}
        </NavigationStack>
    );
}

async function handleQuery(item: TMDBItem) {
    const iso = "CN";
    const queryList = [];

    let type = item.media_type;
    if (type === "movie") {
        const data = await TMDB_getMovieDetails(item.id.toString());
        if (hasChinese(data.title)) queryList.push(data.title);
        for (const result of data.alternative_titles.titles) {
            if (result.iso_3166_1 === iso) {
                queryList.push(result.title);
            }
        }
    } else if (type === "tv") {
        const data = await TMDB_getTvDetails(item.id.toString());
        if (hasChinese(data.name)) queryList.push(data.name);
        for (const result of data.alternative_titles.results) {
            if (result.iso_3166_1 === iso) {
                queryList.push(result.title);
            }
        }
    }

    return queryList;
}
