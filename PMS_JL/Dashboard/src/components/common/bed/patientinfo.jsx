import Male from "../../../assets/images/patient_male.png";
import Female from "../../../assets/images/patient_female.png";
import maleIcon from "../../../assets/images/male.png";
import femaleIcon from "../../../assets/images/female.png";
import Neutral from "../../../assets/images/gender_neutral.png";
const Patient = ({ name, gender, age }) => {
  const getGenderInfo = (gender) => {
    switch (gender) {
      case "0003^M":
        return { icon: maleIcon, photo: Male };
      case "0003^F":
        return { icon: femaleIcon, photo: Female };
      default:
        return { icon: null, photo: Neutral };
    }
  };
  const patientNameShort = name.split(" ").slice(0, 1).join(" ");
  const patientAgeShort = age && age.match(/^\d+/) ? age.match(/^\d+/)[0] : "";
  const genderInfo = getGenderInfo(gender);
  return (
    <>
      <div className="flex">
        <div className="flex-nowrap items-center text-center">
          <img
            src={genderInfo.photo}
            alt="Patient photo"
            className="xxl:size-[2.1rem] xl:size-[1.9rem] sm:size[2.2rem] mx-auto rounded-full"
          />
          <p className="whitespace-nowrap flex mt-1 font-bold mb-0 gap-1 xl:text-[0.6rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.5rem] dark:text-white/50">
            {genderInfo ? (
              genderInfo.icon ? (
                <>
                  <img
                    src={genderInfo.icon}
                    alt={genderInfo.label}
                    className="xl:size-[0.7rem] xxl:size[0.8rem] sm:size-[1.5rem]"
                  />
                </>
              ) : (
                <span className="mb-0 dark:text-white/50">
                  {genderInfo.label}
                </span>
              )
            ) : null}
            {patientNameShort}
            <span className="mb-0 dark:text-white/50 xl:text-[0.6rem] xxl:text-[0.7rem] xxxl:text-[0.8rem] sm:text-[1.5rem]">
              {patientAgeShort}
            </span>
          </p>
          <div className="flex gap-2 xl:text-[0.6rem] xxl:text-[0.7rem] xxxl:text-[0.8rem] sm:text-[1.5rem]"></div>
        </div>
      </div>
    </>
  );
};

export default Patient;
