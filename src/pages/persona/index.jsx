/* Detalhe do personagem com estados de carregando, não encontrado e erro */
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Loader from "../../components/Loader";
import PlanetBadge from "../../components/PlanetBadge";
import PlanetName from "../../components/PlanetName";
import { fetchPerson, filmTitles, valueBR } from "../../lib/swapi";
import useTitle from "../../lib/useTitle";
import useRouteFocus from "../../lib/routeFocus";
import "./styles.css";

const FIELDS = [
  ["birth_year", "Ano de nascimento"],
  ["height", "Altura (cm)"],
  ["mass", "Massa (kg)"],
  ["gender", "Gênero"],
  ["hair_color", "Cor do cabelo"],
  ["eye_color", "Cor dos olhos"],
  ["skin_color", "Cor da pele"],
];

export default function Persona() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [persona, setPersona] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  /* Título da aba com o nome do personagem, ou com o estado enquanto não há nome */
  useTitle(persona ? persona.name : error ? (error.status === 404 ? "Personagem não encontrado" : "Não foi possível carregar") : "Carregando personagem");

  /* Ao abrir o detalhe, o foco vai para o h1 assim que ele aparece (nome ou aviso de erro) */
  const titleRef = useRouteFocus(Boolean(persona || error));

  useEffect(() => {
    const ctrl = new AbortController();
    setPersona(null);
    setError(null);
    fetchPerson(id, { signal: ctrl.signal })
      .then(setPersona)
      .catch((err) => { if (err.name !== "AbortError") setError(err); });
    return () => ctrl.abort();
  }, [id, attempt]);

  /* Volta para a página anterior (ou para a lista se abriu direto pelo link) */
  const back = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  return (
    <div className="persona-info">
      {error ? (
        <>
          <h1 ref={titleRef} tabIndex={-1}>{error.status === 404 ? "Personagem não encontrado" : "Não foi possível carregar"}</h1>
          <p role="alert">{error.message}</p>
          {error.status !== 404 && (
            <button type="button" className="button" onClick={() => setAttempt((a) => a + 1)}>Tentar de novo</button>
          )}
        </>
      ) : !persona ? <Loader label="Carregando personagem…" /> : (
        <>
          <div className="who">
            <PlanetBadge name={persona.name} homeworld={persona.homeworld} />
            <h1 ref={titleRef} tabIndex={-1}>{persona.name}</h1>
          </div>
          <dl>
            {FIELDS.map(([k, label]) => (
              <div key={k}><dt>{label}</dt><dd>{valueBR(persona[k])}</dd></div>
            ))}
            <div><dt>Planeta natal</dt><dd><PlanetName url={persona.homeworld} /></dd></div>
          </dl>
          {filmTitles(persona.films).length > 0 && (
            <section aria-labelledby="films-title">
              <h2 id="films-title">Filmes</h2>
              <ul className="films">
                {filmTitles(persona.films).map((t) => <li key={t}>{t}</li>)}
              </ul>
            </section>
          )}
        </>
      )}
      <div className="actions">
        <button type="button" className="link-button" onClick={back}>Voltar</button>
        <Link to="/">Ir para a lista</Link>
      </div>
    </div>
  );
}
/* Fim de persona/index.jsx */
