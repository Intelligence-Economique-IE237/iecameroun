import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import RevealOnScroll from "../RevealOnScroll";
import VignettePublication from "../VignettePublication";
import { EnteteSection, Section } from "../ui";
import { dateLongue, getLivrables, useApi } from "../../api";
import { lienType, regrouperParType } from "../../data/typesPublications";

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

// Une carte par type de publication : un clic ouvre /publications filtrée sur ce type
const CarteType = ({ groupe }) => (
    <Link
        to={lienType(groupe.etiquette)}
        className="group flex h-full flex-col rounded-lg border border-border bg-surface p-5 text-inherit no-underline transition duration-300 hover:-translate-y-1 hover:border-heading/30 hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.12)]"
    >
      <div className="flex items-start gap-4">
        <VignettePublication type={groupe.pluriel} taille="petite" />
        <div className="min-w-0 pt-1">
          <h3 className="m-0 text-[19px] font-bold leading-[1.25] tracking-[-0.02em] text-heading transition-colors group-hover:text-primary">
            {groupe.pluriel}
          </h3>
          <p className="m-0 mt-1.5 text-[14px] font-semibold text-primary">{pluriel(groupe.nombre, "publication")}</p>
        </div>
      </div>

      <p className="m-0 mt-4 flex-1 text-[15px] leading-6 text-body">{groupe.description}</p>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
        {groupe.derniere ? (
            <span className="text-[13px] text-muted">
              Dernière : <time dateTime={groupe.derniere}>{dateLongue(groupe.derniere)}</time>
            </span>
        ) : (
            <span />
        )}
        <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-primary">
          Voir
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
);

CarteType.propTypes = {
  groupe: PropTypes.shape({
    etiquette: PropTypes.string.isRequired,
    pluriel: PropTypes.string.isRequired,
    description: PropTypes.string,
    nombre: PropTypes.number.isRequired,
    derniere: PropTypes.string,
  }).isRequired,
};

const Publications = () => {
  const { donnees, chargement, erreur } = useApi(getLivrables, "livrables");
  const groupes = regrouperParType(donnees || []);

  return (
      <Section id="publications" className="bg-primary/5">
        <EnteteSection
            titre="Nos publications en accès libre"
            texte="Notes de veille, fiches d'analyse et études produites par nos experts. Choisissez un type de publication pour parcourir les documents."
        />

        {/* Les cartes juste sous le titre, sur toute la largeur */}
        <div>
          {chargement && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5">
                      <div className="flex gap-4">
                        <div className="h-[96px] w-[72px] animate-pulse rounded-[3px] bg-[#EFEFEF]" />
                        <div className="flex flex-1 flex-col gap-2 pt-1">
                          <div className="h-4 w-2/3 animate-pulse rounded bg-[#EFEFEF]" />
                          <div className="h-3 w-1/3 animate-pulse rounded bg-[#EFEFEF]" />
                        </div>
                      </div>
                      <div className="h-3 w-full animate-pulse rounded bg-[#EFEFEF]" />
                      <div className="h-3 w-4/5 animate-pulse rounded bg-[#EFEFEF]" />
                    </div>
                ))}
              </div>
          )}

          {!chargement && (erreur || !groupes.length) && (
              <p className="m-0 border-y border-border py-10 text-[15px] text-body">
                {erreur
                    ? "Les publications ne peuvent pas être chargées pour le moment. Réessayez dans quelques instants."
                    : "Aucune publication pour le moment."}
              </p>
          )}

          {groupes.length > 0 && (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {groupes.map((g, i) => (
                      <RevealOnScroll key={g.etiquette} delay={i * 70} className="h-full">
                        <CarteType groupe={g} />
                      </RevealOnScroll>
                  ))}
                </div>

                <div className="pt-6">
                  <Link
                      to="/publications"
                      className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary no-underline hover:underline"
                  >
                    Toutes les publications ({donnees.length})
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </>
          )}
        </div>
      </Section>
  );
};

export default Publications;
