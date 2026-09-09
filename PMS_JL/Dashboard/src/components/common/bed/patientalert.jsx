import Alergi from "../../../assets/images/alergic.png";
import ResikoJatuh from "../../../assets/images/fall-risk.png";
import DNR from "../../../assets/images/DNR.png";
import EWS from "../../../assets/images/EWS.png";
const PatientAlert = ({ Alergies, risikoJatuh, dnr, ews, iconSize }) => {
  const alergiOpacity = Alergies === true ? 1 : 0.5;
  const resikoJatuhOpacity = risikoJatuh === true ? 1 : 0.5;
  const dnrOpacity = dnr === true ? 1 : 0.3;
  const ewsOpacity = ews === true ? 1 : 0.3;
  return (
    <div className="grid grid-cols-4 items-center gap-2 justify-items-center">
      <div className={Alergies ? "animate-pulse" : ""}>
        <img
          src={Alergi}
          alt=""
          style={{
            opacity: alergiOpacity,
            width: iconSize,
            height: iconSize,
          }}
        />
      </div>
      <div className={risikoJatuh ? "animate-pulse" : ""}>
        <img
          src={ResikoJatuh}
          alt=""
          style={{
            opacity: resikoJatuhOpacity,
            width: iconSize,
            height: iconSize,
          }}
        />
      </div>
      <div className={dnr ? "animate-pulse" : ""}>
        <img
          src={DNR}
          alt=""
          style={{
            opacity: dnrOpacity,
            width: iconSize,
            height: iconSize,
          }}
        />
      </div>
      <div className={ews ? "animate-pulse" : ""}>
        <img
          src={EWS}
          alt=""
          style={{
            opacity: ewsOpacity,
            width: iconSize,
            height: iconSize,
          }}
        />
      </div>
    </div>
  );
};

export default PatientAlert;
