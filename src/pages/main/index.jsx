/* Lista paginada de personagens com busca; página e busca ficam na URL (voltar mantém a posição) */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Loader from "../../components/Loader";
import PlanetBadge from "../../components/PlanetBadge";
import PlanetName from "../../components/PlanetName";
import { fetchPeople, idFromUrl, valueBR } from "../../lib/swapi";
import useTitle from "../../lib/useTitle";
import useRouteFocus from "../../lib/routeFocus";
import "./styles.css";

export default function Main() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const search = params.get("q") || "";
  const [term, setTerm] = useState(search);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  /* Total da busca atual: mantém a paginação na tela, com o foco e o aviso da página, enquanto a próxima carrega (#74) */
  const [total, setTotal] = useState({ search: null, count: 0 });
  const [attempt, setAttempt] = useState(0);

  /* O campo acompanha a URL: voltar no navegador para outra busca (ou para a lista completa) atualiza o texto */
  useEffect(() => { setTerm(search); }, [search]);

  /* Título da aba diz o que a página mostra (WCAG 2.4.2) */
  useTitle(search ? `Busca: ${search}` : "Personagens");

  /* Ao chegar de outra página (voltar do detalhe), o foco vai para o título */
  const titleRef = useRouteFocus();

  useEffect(() => {
    const ctrl = new AbortController();
    setData(null);
    setError("");
    fetchPeople(page, search, { signal: ctrl.signal })
      .then((d) => { setData(d); setTotal({ search, count: d.count }); })
      .catch((err) => { if (err.name !== "AbortError") setError(err.message); });
    return () => ctrl.abort();
  }, [page, search, attempt]);

  const pages = total.search === search ? Math.ceil(total.count / 10) : 0;

  /* Na primeira e na última página, o botão que tinha o foco fica desligado: o foco passa para o aviso da página (#74) */
  const navRef = useRef(null);
  const pageRef = useRef(null);
  useLayoutEffect(() => {
    const focado = document.activeElement;
    if (focado?.disabled && navRef.current?.contains(focado)) pageRef.current.focus({ preventScroll: true });
  }, [page]);

  /* A lista nova entra acima da paginação e pode empurrar o foco para fora da tela: traz de volta só se ele saiu (o jsdom dos testes não tem scrollIntoView) */
  useEffect(() => {
    if (data && navRef.current?.contains(document.activeElement)) document.activeElement.scrollIntoView?.({ block: "nearest" });
  }, [data]);

  /* Aplica a busca a partir da primeira página */
  function handleSearch(e) {
    e.preventDefault();
    setParams(term.trim() ? { q: term.trim() } : {});
  }

  /* Vai para outra página mantendo a busca */
  const go = (p) => setParams({ ...(search ? { q: search } : {}), page: String(p) });

  return (
    <div className="main-list">
      <h1 className="page-title" ref={titleRef} tabIndex={-1}>Personagens de Star Wars</h1>
      <form className="search" role="search" onSubmit={handleSearch}>
        <label htmlFor="search">Buscar personagem pelo nome</label>
        <input id="search" type="search" placeholder="Nome (ex.: Luke)" value={term} onChange={(e) => setTerm(e.target.value)} />
        <button type="submit" className="button">Buscar</button>
      </form>

      {error && (
        <div className="message error" role="alert">
          <p>{error}</p>
          <button type="button" className="button" onClick={() => setAttempt((a) => a + 1)}>Tentar de novo</button>
        </div>
      )}
      {!data && !error && <Loader label="Carregando personagens…" />}
      {data && data.results.length === 0 && (
        <div className="message">
          <p>Nenhum personagem encontrado para “{search}”.</p>
          <button type="button" className="button" onClick={() => setParams({})}>Ver todos os personagens</button>
        </div>
      )}
      {data && data.results.length > 0 && (
        <div className="people">
          {data.results.map((persona) => (
            <article key={persona.url}>
              <div className="who">
                <PlanetBadge name={persona.name} homeworld={persona.homeworld} />
                <h2>{persona.name}</h2>
              </div>
              <dl>
                <div><dt>Planeta natal: </dt><dd><PlanetName url={persona.homeworld} /></dd></div>
                <div><dt>Ano de nascimento: </dt><dd>{valueBR(persona.birth_year)}</dd></div>
              </dl>
              {/* Nome acessível começa pelo texto visível (WCAG 2.5.3); o resto só o leitor de tela lê */}
              <Link className="button-outline" to={`/people/${idFromUrl(persona.url)}`}>Ver ficha completa <span className="sr-only">de {persona.name}</span></Link>
            </article>
          ))}
        </div>
      )}
      {pages > 0 && (
        <nav className="actions" aria-label="Paginação" ref={navRef}>
          <button type="button" className="button-outline" disabled={page <= 1} onClick={() => go(page - 1)}>Anterior</button>
          <span aria-live="polite" ref={pageRef} tabIndex={-1}>Página {page} de {pages}</span>
          <button type="button" className="button-outline" disabled={page >= pages} onClick={() => go(page + 1)}>Próximo</button>
        </nav>
      )}
    </div>
  );
}
/* Fim de main/index.jsx */
