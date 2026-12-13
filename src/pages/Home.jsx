import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard.jsx";

import { Container, Row, Col } from "react-bootstrap";

const moviesURL = import.meta.env.VITE_API;
const apiKey = import.meta.env.VITE_API_KEY;

const Home = () => {
  const [topMovies, setTopMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadTopMovies = async () => {
      try {
        setLoading(true);
        setError("");
        const topRatedUrl = `${moviesURL}top_rated?${apiKey}&language=pt-BR`;
        const res = await fetch(topRatedUrl, { signal: controller.signal });
        if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
        const data = await res.json();
        setTopMovies(Array.isArray(data.results) ? data.results : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError("Não foi possível carregar os filmes.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadTopMovies();
    return () => controller.abort();
  }, []);

  return (
    <Container className="mt-4">
      <h2 className="mb-4 text-center fw-bold text-info">Filmes Mais Bem Avaliados:</h2>

      {loading && <p className="text-center">Carregando filmes...</p>}
      {error && <p className="text-center text-danger">{error}</p>}

      <Row>
        {topMovies.length > 0 &&
          topMovies.map((movie) => (
            <Col key={movie.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
              <MovieCard movie={movie} />
            </Col>
          ))}
      </Row>
    </Container>
  );
};

export default Home;