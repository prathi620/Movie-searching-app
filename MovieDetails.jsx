import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API_KEY = "e4c043263f3c19f4ba175c8675c4621b";
const API_BASE = "https://api.themoviedb.org/3";

export default function MovieDetails() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `${API_BASE}/movie/${id}?api_key=${API_KEY}&language=en-US`
        );
        if (!res.ok) throw new Error("Failed to fetch movie details");
        const data = await res.json();
        setMovie(data);


        const creditsRes = await fetch(
          `${API_BASE}/movie/${id}/credits?api_key=${API_KEY}&language=en-US`
        );
        if (!creditsRes.ok) throw new Error("Failed to fetch credits");
        const credits = await creditsRes.json();
        setCast(credits.cast ? credits.cast.slice(0, 10) : []);


        const favs = JSON.parse(localStorage.getItem("favs_movies")) || [];
        setIsFavorite(favs.includes(Number(id)));
      } catch (err) {
        console.error(err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const toggleFavorite = () => {
    const favs = JSON.parse(localStorage.getItem("favs_movies")) || [];
    const idNum = Number(id);
    let updated;
    if (favs.includes(idNum)) {
      updated = favs.filter((x) => x !== idNum);
      setIsFavorite(false);
    } else {
      updated = [...favs, idNum];
      setIsFavorite(true);
    }
    localStorage.setItem("favs_movies", JSON.stringify(updated));
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">{error}</p>;
  if (!movie) return <p className="text-center mt-10">No movie data.</p>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Link to="/" className="text-blue-500 underline">
        ← Back
      </Link>
      <div className="mt-4 flex flex-col md:flex-row gap-6">
        <img
          src={
            movie.poster_path
              ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
              : "/no-image.png"
          }
          alt={movie.title}
          className="w-100 rounded"
        />
        <div>
          <div className="flex items-center ">
            <h1 className="text-3xl font-bold mb-2">{movie.title}</h1>
            <button
              onClick={toggleFavorite}
              className="ml-2 px-3 py-1 rounded border"
              aria-pressed={isFavorite}
            >
              {isFavorite ? "★ Favorited" : "☆ Add to Favorites"}
            </button>
          </div>

          <p className="text-gray-400 mb-2">
            {movie.release_date?.slice(0, 4) || "-"} | {movie.runtime} min
          </p>

          <p className="mb-4">{movie.overview}</p>

          <p className="text-sm text-gray-500 mb-2">
            Rating: {movie.vote_average}/10 ({movie.vote_count} votes)
          </p>

          <p className="text-sm mb-2">
            Genres:{" "}
            {movie.genres && movie.genres.length > 0
              ? movie.genres.map((g) => g.name).join(", ")
              : "N/A"}
          </p>

          <div>
            <h3 className="font-semibold">Top Cast</h3>
            {cast.length === 0 ? (
              <p className="text-sm text-gray-500">No cast information.</p>
            ) : (
              <ul className="list-disc list-inside">
                {cast.map((c) => (
                  <li key={c.cast_id || c.credit_id}>{c.name} — {c.character}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


