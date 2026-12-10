import PropTypes from "prop-types";

// Petite couverture de document aux couleurs IE237 (accueil et page Publications)
const TAILLES = {
  normale: { cadre: "h-[132px] w-[100px] p-3", logo: "h-6 w-6", texte: "text-[9.5px]" },
  petite: { cadre: "h-[96px] w-[72px] p-2.5", logo: "h-4 w-4", texte: "text-[8px]" },
};

const VignettePublication = ({ type, taille = "normale" }) => {
  const t = TAILLES[taille];
  return (
      <div
          aria-hidden="true"
          className={`relative flex shrink-0 flex-col justify-between overflow-hidden rounded-[3px] bg-primary shadow-[0_8px_20px_-10px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-0.5 ${t.cadre}`}
      >
        <span className="absolute inset-y-0 left-0 w-1.5 bg-primary-hover" />
        <img src="/logo-ie237.svg" alt="" className={`brightness-0 invert ${t.logo}`} />
        <div>
          <span className="mb-1.5 block h-[2px] w-6 rounded-full bg-tertiary" />
          <span className={`line-clamp-3 font-semibold uppercase leading-[1.25] tracking-[0.08em] text-white ${t.texte}`}>
            {type}
          </span>
        </div>
      </div>
  );
};

VignettePublication.propTypes = {
  type: PropTypes.string,
  taille: PropTypes.oneOf(["normale", "petite"]),
};

export default VignettePublication;
