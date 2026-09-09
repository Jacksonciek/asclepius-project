const infusSchema = ({
  drugName,
  dosesRate,
  doseRateUnit,
  textSizeAdjust,
  dosesRateHeaderSizeAdjust,
  dosesRateSizeAdjust,
  dosesUnitSizeAdjust,
  drugBgColor,
  drugTextColor,
  isBolus,
}) => {
  const getDrugColor = (drugName) => {
    switch (drugName.toUpperCase()) {
      case "FENTANYL":
      case "TRAMADOL":
        return { backgroundColor: "#83d1e3", color: "white" };
      case "DOBUTAMINE":
      case "DOPAMINE":
      case "ADRENALINE":
        return { backgroundColor: "#98f2f5", color: "white" };
      default:
        return {
          backgroundColor: drugBgColor || "#000000",
          color: drugTextColor || "#ffffff",
        };
    }
  };
  // const drugColor = if (drugTextColor) drugTextColor else "#000000";
  return (
    <>
      <div className="flex flex-col">
        <ul>
          {Array.isArray(drugName) ? (
            drugName.map((drug, index) => (
              <li key={index} className="xl:text-[11px] sm:text-[18px]">
                - {drug}
              </li>
            ))
          ) : (
            <li className="xl:text-[9px] sm:text-[18px] xxl:text-[12px] xxxl:text-[12px] text-end">
              {drugName && (
                <span
                  className="px-2 py-1 rounded-sm"
                  style={{
                    ...getDrugColor(drugName),
                    fontSize: textSizeAdjust,
                  }}
                >
                  {drugName}
                </span>
              )}
            </li>
          )}
          <div className="flex flex-col">
            <div
              className={`flex justify-end gap-1 text-end ${
                !isBolus ? "" : "opacity-50"
              }`}
            >
              <p
                className="xl:text-[8px] xxl:text-[9px] flex mt-1"
                style={{
                  fontSize: dosesRateHeaderSizeAdjust,
                }}
              >
                Dose Rate
              </p>
              <p
                className="text-[14px]"
                style={{
                  fontSize: dosesRateSizeAdjust,
                }}
              >
                {dosesRate}
              </p>
              <p
                className="text-[9px] text-center mt-1"
                style={{
                  fontSize: dosesUnitSizeAdjust,
                }}
              >
                {doseRateUnit}
              </p>
            </div>
            <div className="text-end">
              <span
                className={`text-[10px] uppercase bg-green rounded-sm px-2 text-white ${
                  !isBolus ? "opacity-0 pointer-events-none" : ""
                }`}
              >
                Bolus
              </span>
            </div>
          </div>
        </ul>
      </div>
    </>
  );
};
export default infusSchema;
