import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";
import { Container, Row, Col } from "react-bootstrap";

const searchURL = import.meta.env.VITE_SEARCH;
const apiKey = import.meta.env.VITE_API_KEY;

const Search = () => {
  const [searchParams] = useSearchParams();

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const query = searchParams.get("q");

  useEffect(() => {
    if (!query?.trim()) {
      setLoading(false);
      setMovies([]);
      setError("");
      return;
    }

    const controller = new AbortController();
    const loadMovies = async () => {
      try {
        setLoading(true);
        setError("");
        const searchWithQueryURL = `${searchURL}?${apiKey}&query=${encodeURIComponent(
          query.trim()
        )}&language=pt-BR`;
        const res = await fetch(searchWithQueryURL, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
        const data = await res.json();
        setMovies(Array.isArray(data.results) ? data.results : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError("Não foi possível realizar a busca.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadMovies();
    return () => controller.abort();
  }, [query]);

  return (
    <Container className="mt-4">
      <h2 className="mb-4 text-center text-white">
        Resultados para: <span style={{ color: "#f7d354" }}>{query}</span>
      </h2>

      {loading && <p className="text-center text-white">Carregando filmes...</p>}
      {error && <p className="text-center text-danger">{error}</p>}

      {!loading && movies.length === 0 && (
        <p className="text-center text-white">Nenhum resultado encontrado.</p>
      )}

      <Row>
        {movies.length > 0 &&
          movies.map((movie) => (
            <Col key={movie.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
              <MovieCard movie={movie} />
            </Col>
          ))}
      </Row>
    </Container>
  );
};

export default Search;