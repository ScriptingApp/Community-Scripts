import { fetch } from "scripting";
import { TMDB } from "./class/tmdb";

export async function getTraktTrending(length: number): Promise<any> {
    const response = await fetch("https://api.trakt.tv/movies/trending", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "trakt-api-version": "2",
            "trakt-api-key": "635bd6cf7c0dc768d4361416e1104dde07fa2a11c9f4551df049a6759e0a6c78",
        },
    });

    const result = await response.json();

    const tmdb = TMDB.getInstance();

    return await Promise.all(
        result.slice(0, length).map(async (item: any) => {
            const ids = item.movie.ids;
            const { tmdb: tmdbID, slug } = ids;

            // const { posters } = await tmdb.getMovieImages(item.movie.ids.tmdb);
            // const imageUrl = tmdb.getImageUrl(posters[0].file_path);

            const { poster_path } = await tmdb.getMovieDetails(tmdbID);
            const imageUrl = tmdb.getImageUrl(poster_path);
            return {
                imageUrl,
                openUrl: `https://trakt.tv/movies/${slug}`,
            };
        })
    );
}
