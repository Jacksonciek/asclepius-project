import { Fragment, useState, useEffect } from "react";
import { motion } from "framer-motion";
import BedHeader from "./bedheader";
import Patient from "./patientinfo";
import Patientdata from "./patientdata";
import Doctor from "./doctor";
import PatientAlert from "./patientalert";
import SchemaInfus from "./infuschema";
import Infused from "./volInfused";

const Bed = ({ data }) => {
  const backgroundVariants = {
    initial: { backgroundColor: "white" },
    alert: {
      backgroundColor: "#fc3030",
    },
  };
  const pulseAnimation = {
    initial: { scale: 1, boxShadow: "0 0 0 0 rgba(255, 0, 0, 0.2)" },
    animate: {
      scale: [1, 1, 1],
      boxShadow: [
        "0 0 0 0 rgba(255, 0, 0, 0.4)",
        "0 0 2px 2px rgba(255, 0, 0, 0.38)",
        "0 0 4px 4px rgba(255, 0, 0, 0.36)",
        "0 0 6px 6px rgba(255, 0, 0, 0.34)",
        "0 0 8px 8px rgba(255, 0, 0, 0.32)",
        "0 0 10px 10px rgba(255, 0, 0, 0.3)",
        "0 0 12px 12px rgba(255, 0, 0, 0.28)",
        "0 0 14px 14px rgba(255, 0, 0, 0.26)",
        "0 0 15px 15px rgba(255, 0, 0, 0.24)",
        "0 0 15px 15px rgba(255, 0, 0, 0.2)",
      ],
      transition: {
        duration: 0.7,
        repeat: Infinity,
        ease: "easeInOut",
      },
    },
  };
  const [isAnimating, setIsAnimating] = useState(false);

  // Handle some event to control the animation state
  useEffect(() => {
    setIsAnimating(!!data.alertText); // Mengubah isAnimating berdasarkan ada/tidaknya alertText
  }, [data.alertText]);

  const hasAlert = !!data.alertText;
  return (
    <Fragment>
      <motion.div
        className="box drop-shadow"
        variants={pulseAnimation}
        initial="initial"
        // Animate only if isAnimating is true
        animate={isAnimating ? "animate" : "initial"}
      >
        <BedHeader
          medicalNo={data.patient.medicalNo}
          bedCode={data.bedCode}
          alertText={data.alertText}
          gender={data.patient.gender}
        ></BedHeader>
        <motion.div
          variants={backgroundVariants}
          initial="initial"
          animate={hasAlert ? "alert" : "initial"} // Animate based on alert
        >
          <div className="box-body">
            <div className="grid grid-cols-7 gap-4">
              <div className="col-span-2">
                <Patient
                  photo={data.patient.photo}
                  name={data.patient.name}
                  gender={data.patient.gender}
                  age={data.patient.age}
                />
                <div className="mt-4">
                  <Doctor
                    className="whitespace-nowrap"
                    physicianName={data.physicianName}
                  />
                </div>
              </div>
              <div className="col-span-5 text-right">
                <div className="grid grid-cols-1 justify-items-end gap-4">
                  <Patientdata
                    Bp={data.vitalSigns.Bp}
                    Map={data.vitalSigns.Map}
                    Hr={data.vitalSigns.Hr}
                    Rr={data.vitalSigns.Rr}
                    SpO2={data.vitalSigns.SpO2}
                    className="text-end"
                  />
                  <SchemaInfus
                    drugName={data.infuse.drugName}
                    dosesRate={data.infuse.doseRate}
                    doseRateUnit={data.infuse.doseRateUnit}
                    drugTextColor={data.infuse.drugTextColor}
                    drugBgColor={data.infuse.drugBgColor}
                    isBolus={data.isBolus}
                    className="text-end"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
        <hr className="border-[#50C8EF]" />
        <div className="grid grid-cols-3 mb-1 mx-6 gap-5">
          <PatientAlert
            className="mt-1 size-8"
            style={{ flexBasis: "20%" }}
            Alergies={data.clinicalRisks.Alergies}
            resikoJatuh={data.clinicalRisks.resikoJatuh}
            dnr={data.clinicalRisks.dnr}
            ews={data.clinicalRisks.ews}
            gap="3"
          />
          <div className="col-span-2">
            <Infused
              className="mt-1"
              volInfusedUnit={data.infuse.volInfusedUnit}
              volInfused={data.infuse.volInfused}
              actualInfusedUnit={data.infuse.actualInfusedUnit}
              actualInfused={data.infuse.actualInfused}
              alertText={data.alertText}
              status={data.status}
              style={{ flexBasis: "90%" }}
            />
          </div>
        </div>
      </motion.div>
    </Fragment>
  );
};

export default Bed;
