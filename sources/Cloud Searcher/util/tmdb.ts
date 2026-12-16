import { fetch } from "scripting";

const base_url = "https://api.themoviedb.org";
const token = Storage.get("tmdb_token") || "f63e065b8fdf9b6401352b9efd1b0ca9";

export async function TMDB_getSearchMuti(query: string) {
    const res = await fetch(
        `${base_url}/3/search/multi?api_key=${token}&query=${query}&language=zh-CN&page=1`
    );
    return res.json();
}

export async function TMDB_getMovieDetails(id: string) {
    const res = await fetch(
        `${base_url}/3/movie/${id}?api_key=${token}&language=zh-CN&append_to_response=alternative_titles`
    );
    return res.json();
}

export async function TMDB_getTvDetails(id: string) {
    const res = await fetch(
        `${base_url}/3/tv/${id}?api_key=${token}&language=zh-CN&append_to_response=alternative_titles`
    );
    return res.json();
}
