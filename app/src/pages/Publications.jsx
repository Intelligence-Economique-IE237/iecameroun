import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronRight, Download, ExternalLink, FileText, Search, X } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ChargementLogo from "../components/ChargementLogo";
import RevealOnScroll from "../components/RevealOnScroll";
import VignettePublication from "../components/VignettePublication";
import { Conteneur, TraitAccent } from "../components/ui";
import { infosType } from "../data/typesPublications";
import { dateLongue, getLivrables, urlFichier, useApi } from "../api";
import { telecharger } from "../utils/telechargement";

// Nombre de publications affichées, puis ajoutées à chaque « Afficher plus »
const PAR_PAGE = 10;

// Année de publication dans le fuseau du Cameroun
const annee = (iso) =>
    iso ? new Intl.DateTimeFormat("fr-FR", { year: "numeric", timeZone: "Africa/Douala" }).format(new Date(iso)) : "";

// Recherche insensible aux accents et à la casse
const normaliser = (texte) =>
    (texte || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

// Une ligne de la liste : vignette à gauche, références à droite
const LignePublication = ({ publication }) => {
  const pdf = urlFichier(publication.fichier);
  return (
      <article className="group flex gap-5 border-b border-border py-7 sm:gap-7">
        <a href={pdf} target="_blank" rel="noreferrer" tabIndex={-1} className="no-underline">
          <VignettePublication type={publication.etiquette} />
        </a>

        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="m-0 text-[18px] font-bold leading-[1.3] tracking-[-0.015em] text-heading sm:text-[20px]">
            <a href={pdf} target="_blank" rel="noreferrer" className="text-inherit no-underline transition-colors hover:text-primary">
              {publication.titre}
            </a>
          </h2>

          <p className="m-0 mt-2 text-[14px] text-heading">
            <span className="font-semibold text-primary">{publication.etiquette}</span>
            <span className="mx-2 text-muted">·</span>
            <time dateTime={publication.publie_le} className="text-muted">
              {dateLongue(publication.publie_le)}
            </time>
          </p>

          {publication.description && (
              <p className="m-0 mt-2 line-clamp-3 text-[15px] leading-6 text-body">{publication.description}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            <a
                href={pdf}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary no-underline hover:underline"
            >
              Lire en ligne <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
                type="button"
                onClick={() => telecharger(pdf, `${publication.titre}.pdf`)}
                className="inline-flex cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-[14px] font-semibold text-heading hover:text-primary hover:underline"
            >
              <Download className="h-3.5 w-3.5" /> Télécharger le PDF
            </button>
          </div>
        </div>
      </article>
  );
};

LignePublication.propTypes = {
  publication: PropTypes.shape({
    titre: PropTypes.string.isRequired,
    description: PropTypes.string,
    etiquette: PropTypes.string,
    fichier: PropTypes.string,
    publie_le: PropTypes.string,
  }).isRequired,
};

const CLASSE_CHAMP =
    "h-11 w-full rounded-md border border-border bg-surface px-3 text-[15px] text-heading outline-none transition-colors focus:border-primary";

const Publications = () => {
  const { donnees, chargement, erreur } = useApi(getLivrables, "publications");
  const [params, setParams] = useSearchParams();
  const [visibles, setVisibles] = useState(PAR_PAGE);
  const liste = useRef(null);
  // Index de la première publication ajoutée par « Afficher plus », vers laquelle on défile
  const premiereAjoutee = useRef(null);

  // Les filtres vivent dans l'adresse : une liste filtrée peut être partagée
  const recherche = params.get("q") || "";
  const type = params.get("type") || "";
  const anneeChoisie = params.get("annee") || "";

  const changerFiltre = (cle, valeur) => {
    const suivants = new URLSearchParams(params);
    if (valeur) suivants.set(cle, valeur);
    else suivants.delete(cle);
    setParams(suivants, { replace: true });
  };

  // Arrivée depuis une carte de l'accueil (?type=…) : la page prend le nom du type
  const infos = type ? infosType(type) : null;

  useEffect(() => {
    document.title = infos ? `${infos.pluriel} | Publications | IE237` : "Publications | IE237";
    const meta = document.querySelector('head > meta[name="description"]');
    if (meta) {
      meta.content = infos
          ? `${infos.pluriel} du Think-Do Tank IE237, en accès libre. ${infos.description}`
          : "Études, notes de veille, fiches d'analyse et policy briefs du Think-Do Tank IE237, en accès libre.";
    }
  }, [infos?.pluriel, infos?.description]);

  // On revient aux premières publications à chaque changement de filtre
  // et, si la liste est déjà passée sous la barre de navigation, on remonte en douceur à son début
  const premierRendu = useRef(true);
  useEffect(() => {
    setVisibles(PAR_PAGE);
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    if (liste.current && liste.current.getBoundingClientRect().top < 80) {
      liste.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [recherche, type, anneeChoisie]);

  // Après « Afficher plus » : défilement fluide jusqu'à la première nouvelle publication
  useEffect(() => {
    const index = premiereAjoutee.current;
    if (index === null) return;
    premiereAjoutee.current = null;
    const cible = liste.current?.querySelector(`[data-index="${index}"]`);
    // Une image de transition le temps que les nouvelles lignes soient posées
    requestAnimationFrame(() => cible?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [visibles]);

  const afficherPlus = () => {
    premiereAjoutee.current = visibles;
    setVisibles((v) => v + PAR_PAGE);
  };

  const publications = donnees || [];
  const types = useMemo(
      () => [...new Set(publications.map((p) => p.etiquette))].sort((a, b) => a.localeCompare(b, "fr")),
      [publications],
  );
  const annees = useMemo(
      () => [...new Set(publications.map((p) => annee(p.publie_le)).filter(Boolean))].sort((a, b) => b - a),
      [publications],
  );

  const filtrees = useMemo(() => {
    const termes = normaliser(recherche).split(/\s+/).filter(Boolean);
    return publications.filter((p) => {
      if (type && p.etiquette !== type) return false;
      if (anneeChoisie && annee(p.publie_le) !== anneeChoisie) return false;
      const texte = normaliser(`${p.titre} ${p.description} ${p.etiquette}`);
      return termes.every((t) => texte.includes(t));
    });
  }, [publications, recherche, type, anneeChoisie]);

  const filtreActif = Boolean(recherche || type || anneeChoisie);

  return (
      <div className="w-full min-h-screen overflow-x-hidden bg-background">
        <Header hero={false} />

        <main className="w-full text-body">
          <Conteneur className="pb-10 pt-14 sm:pt-20">
            <RevealOnScroll>
              <nav aria-label="Fil d'Ariane" className="mb-6 flex items-center gap-1.5 text-[13px] text-muted">
                <Link to="/" className="text-muted no-underline hover:text-primary">
                  Accueil
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                {infos ? (
                    <>
                      <Link to="/publications" className="text-muted no-underline hover:text-primary">
                        Publications
                      </Link>
                      <ChevronRight className="h-3.5 w-3.5" />
                      <span className="text-heading">{infos.pluriel}</span>
                    </>
                ) : (
                    <span className="text-heading">Publications</span>
                )}
              </nav>
              <div className="max-w-2xl">
                <TraitAccent />
                <h1 className="m-0 text-[40px] font-bold leading-[1.06] tracking-[-0.03em] text-heading sm:text-[52px]">
                  {infos ? infos.pluriel : "Publications"}
                </h1>
                {donnees && (
                    <p className="m-0 mt-3 text-[15px] font-semibold text-primary">
                      {pluriel(infos ? publications.filter((p) => p.etiquette === type).length : publications.length, "publication")}
                    </p>
                )}
                <p className="m-0 mt-3 text-[17px] leading-7 text-body">
                  {infos
                      ? infos.description
                      : "Études, notes de veille, fiches d'analyse et policy briefs produits par les experts du Think-Do Tank IE237, en accès libre."}
                </p>
              </div>
            </RevealOnScroll>
          </Conteneur>

          <Conteneur className="pb-20">
            <div className="grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-14">
              {/* Filtres */}
              <aside className="lg:sticky lg:top-24 lg:self-start">
                <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-5 rounded-lg bg-primary/5 p-5">
                  <h2 className="m-0 text-[13px] font-semibold uppercase tracking-[0.12em] text-heading">
                    Filtrer les publications
                  </h2>

                  <label className="flex flex-col gap-1.5 text-[13px] font-medium text-heading">
                    Rechercher
                    <span className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                      <input
                          type="search"
                          value={recherche}
                          onChange={(e) => changerFiltre("q", e.target.value)}
                          placeholder="Titre, mot-clé…"
                          className={`${CLASSE_CHAMP} pl-9`}
                      />
                    </span>
                  </label>

                  <label className="flex flex-col gap-1.5 text-[13px] font-medium text-heading">
                    Type de publication
                    <select value={type} onChange={(e) => changerFiltre("type", e.target.value)} className={CLASSE_CHAMP}>
                      <option value="">Tous les types</option>
                      {types.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 text-[13px] font-medium text-heading">
                    Année
                    <select
                        value={anneeChoisie}
                        onChange={(e) => changerFiltre("annee", e.target.value)}
                        className={CLASSE_CHAMP}
                    >
                      <option value="">Toutes les années</option>
                      {annees.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                      ))}
                    </select>
                  </label>

                  {filtreActif && (
                      <button
                          type="button"
                          onClick={() => setParams({}, { replace: true })}
                          className="inline-flex w-fit cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-[14px] font-semibold text-primary hover:underline"
                      >
                        <X className="h-4 w-4" /> Effacer les filtres
                      </button>
                  )}
                </form>
              </aside>

              {/* Liste */}
              <section ref={liste} aria-live="polite">
                {chargement && (
                    <div className="flex justify-center py-16">
                      <ChargementLogo libelle="Chargement des publications" />
                    </div>
                )}

                {!chargement && (erreur || !filtrees.length) && (
                    <div className="flex flex-col items-center gap-3 rounded-lg border border-border px-6 py-16 text-center">
                      <FileText className="h-10 w-10 text-primary" />
                      <p className="m-0 text-base text-body">
                        {erreur
                            ? "Les publications ne peuvent pas être chargées pour le moment. Réessayez dans quelques instants."
                            : filtreActif
                                ? "Aucune publication ne correspond à ces filtres."
                                : "Aucune publication pour le moment."}
                      </p>
                    </div>
                )}

                {!chargement && filtrees.length > 0 && (
                    <>
                      {filtreActif && (
                          <p className="m-0 mb-2 text-[14px] text-muted">
                            {pluriel(filtrees.length, "résultat")}
                          </p>
                      )}
                      <div className="border-t border-border">
                        {filtrees.slice(0, visibles).map((p, i) => (
                            // Apparition en fondu au défilement, légèrement décalée d'une ligne à l'autre
                            <div key={p.id} data-index={i}>
                              <RevealOnScroll delay={Math.min(i % PAR_PAGE, 4) * 70}>
                                <LignePublication publication={p} />
                              </RevealOnScroll>
                            </div>
                        ))}
                      </div>

                      {visibles < filtrees.length && (
                          <div className="mt-10 flex justify-center">
                            <button
                                type="button"
                                onClick={afficherPlus}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-6 py-3 text-[15px] font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
                            >
                              Afficher plus
                              <span className="font-normal text-muted">
                                ({Math.min(visibles, filtrees.length)} sur {filtrees.length})
                              </span>
                            </button>
                          </div>
                      )}
                    </>
                )}
              </section>
            </div>
          </Conteneur>
        </main>

        <Footer />
      </div>
  );
};

export default Publications;
