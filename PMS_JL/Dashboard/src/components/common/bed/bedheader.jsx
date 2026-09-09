import Warning from "./cttv/Warning.svg";
const renderIcon = (alertText) => {
  if (alertText) {
    return (
      <img src={Warning} alt="Warning" className="size-7" /> // Use Warning as an image
    );
  } else {
    return null; // Return null if no alertText
  }
};
const BedHeader = ({ bedCode, alertText, medicalNo, gender: patientGender }) => {
  const getBackgroundColor = (patientGender) => {
    switch (patientGender) {
      case '0003^F':
        return 'bg-[#FC7CB4]';
      case '0003^M':
        return 'bg-[#50C8EF]';
      default:
        return 'bg-[#a6a6a6]';
    }
  };

  const backgroundColor = getBackgroundColor(patientGender);

  return (
    <div className={`flex items-center justify-between ${backgroundColor} rounded-tl-md rounded-tr-md p-1 text-white`}>
      <h3 className="font-bold text-sm">{medicalNo}</h3>

      <div className="flex gap-3 text-sm items-center">
        <div className="mb-0 font-bold uppercase">Bed #{bedCode}</div>
        <div className="animate-pulse">{renderIcon(alertText)}</div>
      </div>
    </div>
  );
};

export default BedHeader;
