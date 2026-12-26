/* Emblema do cartão: um planeta desenhado aqui, com as iniciais do personagem. A cor vem do planeta natal: quem nasceu no mesmo lugar tem a mesma cor (#70).
   Enfeite para quem enxerga: nome e planeta já estão em texto, então o leitor de tela pula o desenho */
import { idFromUrl } from "../../lib/swapi";
import "./styles.css";

/* "Luke Skywalker" vira LS; "R2-D2", RD; "Chewbacca", C */
export const initials = (name) => {
  const parts = String(name).split(/[\s-]+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] || "?")[0]).toUpperCase();
};

/* 137 graus separa bem ids vizinhos no círculo de cores; a claridade fixa mantém as iniciais legíveis em todas */
export const planetHue = (url) => (Number(idFromUrl(url) || 0) * 137) % 360;

export default function PlanetBadge({ name, homeworld }) {
  const hue = planetHue(homeworld);
  return (
    <svg className="planet-badge" viewBox="0 0 96 72" width="96" height="72" aria-hidden="true" focusable="false">
      <path className="ring" d="M20 44 C2 54 4 62 26 57 C52 51 88 32 91 20 C93 12 84 13 74 18" stroke={`hsl(${hue} 45% 62%)`} />
      <circle cx="48" cy="36" r="29" fill={`hsl(${hue} 62% 74%)`} />
      <path className="shade" d="M48 7 a29 29 0 0 1 0 58 a40 40 0 0 0 0 -58z" fill={`hsl(${hue} 50% 62%)`} />
      <text x="48" y="44" textAnchor="middle">{initials(name)}</text>
    </svg>
  );
}
/* Fim de PlanetBadge/index.jsx */
