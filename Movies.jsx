import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_KEY = "e4c043263f3c19f4ba175c8675c4621b";
const API_BASE = "https://api.themoviedb.org/3";

export default function Movies() {
  const [searchTerm, setSearchTerm] = useState("");
  const [movies, setMovies] = useState([]);
  const [typeFilter, setTypeFilter] = useState("movie");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const favs = JSON.parse(localStorage.getItem("favs_movies")) || [];
    setFavorites(favs);
  }, []);

  useEffect(() => {
    if (searchTerm) fetchMovies(searchTerm, typeFilter, 1);
  }, [typeFilter]);

  const fetchMovies = async (query, type, pageNumber = 1) => {
    if (!query) return;
    setLoading(true);
    setError("");
    try {
      const url = `${API_BASE}/search/${type}?api_key=${API_KEY}&query=${encodeURIComponent(
        query
      )}&include_adult=false&language=en-US&page=${pageNumber}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch from TMDB");
      const data = await res.json();

      if (data.results && data.results.length > 0) {
        setMovies(data.results);
        setTotalPages(data.total_pages || 1);
        setPage(pageNumber);
        setError("");
      } else {
        setMovies([]);
        setTotalPages(1);
        setPage(1);
        setError("No results found");
      }
    } catch (err) {
      console.error(err);
      setMovies([]);
      setError(err.message || "Failed to fetch movies");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = e.target.search.value.trim();
    if (!q) return setError("Please enter a search term");
    setError("");
    setSearchTerm(q);
    fetchMovies(q, typeFilter, 1);
  };

  const gotoPage = (p) => {
    if (!searchTerm) return;
    const target = Math.max(1, Math.min(totalPages, p));
    fetchMovies(searchTerm, typeFilter, target);
  };

  const toggleFavorite = (id) => {
    const idNum = Number(id);
    const favs = JSON.parse(localStorage.getItem("favs_movies")) || [];
    let updated;
    if (favs.includes(idNum)) {
      // remove
      updated = favs.filter((x) => x !== idNum);
    } else {
      // add
      updated = [...favs, idNum];
    }
    localStorage.setItem("favs_movies", JSON.stringify(updated));
    setFavorites(updated);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto text-center">
      <h1 className="text-3xl font-bold mb-6">🎬 Movie Search App</h1>

      <form onSubmit={handleSearch} className="flex gap-2 justify-center mb-6">
        <input
          name="search"
          placeholder="Search movies..."
          className="border rounded px-3 py-2 w-80"
          defaultValue={searchTerm}
        />

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border rounded px-2 py-2 cursor-pointer"
        >
          <option className="bg-black " value="movie">Movie</option>
          <option className="bg-black " value="tv">TV Show</option>
        </select>
      </form>

      {loading && <p>Loading...</p>}
      {error && !loading && <p className="text-red-500">{error}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
        {movies.map((m) => (
          <div key={m.id} className="bg-white/5 p-2 rounded shadow h-[400px]">
            <Link to={`/movies/${m.id}`}>
              <img
                src={
                  m.poster_path
                    ? `https://image.tmdb.org/t/p/w500${m.poster_path}`
                    : m.profile_path
                      ? `https://image.tmdb.org/t/p/w500${m.profile_path}`
                      : "/no-image.png"
                }
                alt={m.title || m.name}
                className="w-full h-60 object-cover rounded cursor-pointer"
              />
            </Link>

            <div className="mt-2 flex justify-between ">
              <div className="text-left">
                <h2 className="font-semibold  ">{m.title || m.name}</h2>
                <p className="text-sm text-gray-400">
                  {m.release_date || m.first_air_date || ""}
                </p>
              </div>

              <div className="flex flex-col items-end gap-2">
                <button
                  onClick={() => toggleFavorite(m.id)}
                  className="text-sm px-2 py-1 border rounded"
                >
                  {favorites.includes(m.id) ? "★" : "☆"}
                </button>
              </div>
            </div>

            <p className="text-sm text-gray-500 mt-2 h-16 overflow-hidden text-left">
              {m.overview || m.known_for_department || "No description."}
            </p>
          </div>
        ))}
      </div>

      <div className="flex justify-center items-center gap-3 mt-6">
        <button
          onClick={() => gotoPage(page - 1)}
          disabled={page <= 1 || loading}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Prev
        </button>

        <span>
          Page {page} of {totalPages}
        </span>

        <button
          onClick={() => gotoPage(page + 1)}
          disabled={page >= totalPages || loading}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}





