import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Male from "../../../assets/images/patient_male.png";
import Female from "../../../assets/images/patient_female.png";
import maleIcon from "../../../assets/images/male.png";
import femaleIcon from "../../../assets/images/female.png";
import Infused from "./volInfused";
import PatientAlert from "./patientalert";
import Schemainfus from "./infuschema";
import bpmIcon from "./cttv/6 1.svg";
import mapIcon from "./cttv/10 1.svg";
import hrIcon from "./cttv/5 68.svg";
import rrIcon from "./cttv/8 1.svg";
import spo2Icon from "./cttv/7 90.svg";
import HeartBeatMonitor from "./HeartBeatMonitor";
import HrMonitor from "./HrMonitor";
import MapMonitor from "./MapMonitor";
import RrMonitor from "./RrMonitor";
import SpO2Monitor from "./SpO2Monitor";
const getGenderInfo = (gender) => {
  switch (gender) {
    case "0003^M":
      return { icon: maleIcon, photo: Male, label: "Male", background: "#50C8EF" };
    case "0003^F":
      return { icon: femaleIcon, photo: Female, label: "Female", background: "#FC7CB4" };
    default:
      return { icon: null, label: "Unknown" };
  }
};
// const getBgWarna = (gender) => {
//   if (gender === '0003^F') {
//     return 'bg-[#FC7CB4]';
//   } else {
//     return 'bg-[#50C8EF]';
//   }
// };
const Modal = ({
  isOpen,
  closeModal,
  vitalSigns,
  patient,
  clinicalRisks,
  room,
  infuse,
  status,
  physicianName
}) => {
  if (!isOpen) return null;

  const genderInfo = getGenderInfo(patient.gender);
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.8 }}
            drag
            dragConstraints={{
              top: -100,
              left: -350,
              right: 350,
              bottom: 100,
            }}
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "0px",
              width: "950px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                backgroundColor: genderInfo.background,
                padding: "10px 20px",
                borderTopLeftRadius: "20px",
                borderTopRightRadius: "20px",
                color: "white",
                textAlign: "center",
                fontSize: "1.5rem",
                fontWeight: "bold",
                marginBottom: "20px",
              }}
            >
              Patient Details
            </div>
            <button
              onClick={closeModal}
              style={{
                backgroundColor: "#acfcfa",
                border: "none",
                padding: "10px 20px",
                borderRadius: "5px",
                cursor: "pointer",
                position: "absolute", // Add this line
                top: "10px", // Adjust top positioning
                right: "10px", // Adjust right positioning
              }}
            >
              X
            </button>
            <div className="grid grid-cols-2 gap-6 p-5">
              <div>
                <div className="flex gap-2 mb-2 items-center">
                  <img
                    src={genderInfo?.photo || Male}
                    alt="Patient photo"
                    className="rounded-full"
                  />
                  <div className="text-start font-medium">
                    <div className="text-md font-bold">
                      <span>{patient.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="">{genderInfo.label}</span>
                      {genderInfo?.icon && (
                        <img
                          src={genderInfo.icon}
                          alt={genderInfo.label}
                          className="w-3 h-3"
                        />
                      )}
                    </div>
                    <div className="">
                      <span>{patient.address}</span>
                    </div>
                    <div className="">
                      <span>{patient.age}</span>
                    </div>
                    <div className="">
                      <span> {patient.weight}</span>
                    </div>
                    <div className="">
                      <span> {patient.height}</span>
                    </div>
                  </div>
                </div>
                <hr className="border-[#50C8EF]" />
                <div>
                  <div className="text-start font-medium mb-2 mt-2">
                    <div className="flex flex-wrap">
                      <span className="text-gray-500 w-full sm:w-36">
                        Physician :
                      </span>
                      <span className="w-full sm:w-auto">
                       {physicianName}
                      </span>
                    </div>
                    <div className="flex flex-wrap">
                      <span className="text-gray-500 w-full sm:w-36">
                        Diagnosis :
                      </span>
                      <span className="w-full sm:w-auto">
                      {patient.diagnosis}
                      </span>
                    </div>
                    <div className="flex flex-wrap">
                      <span className="text-gray-500 w-full sm:w-36">
                        Room :
                      </span>
                      <span className="w-full sm:w-auto">{room.name}</span>
                    </div>
                    <div className="flex flex-wrap">
                      <span className="text-gray-500 w-full sm:w-36">
                        Admission Date :
                      </span>
                      <span className="w-full sm:w-auto">
                        23 September 2024 13:03
                      </span>
                    </div>
                    <div className="flex flex-wrap">
                      <span className="text-gray-500 w-full sm:w-36">
                        Payer :
                      </span>
                      <span className="w-full sm:w-auto">Private Insurance (demo)</span>
                    </div>
                    <div className="flex flex-wrap">
                      <span className="text-gray-500 w-full sm:w-36">
                        Room Class :
                      </span>
                      <span className="w-full sm:w-auto">VIP</span>
                    </div>
                  </div>
                  <hr className="border-[#50C8EF]" />
                  <div className="mb-2">
                    <Infused
                      volInfused={infuse.volInfused}
                      volInfusedUnit={infuse.volInfusedUnit}
                      actualInfused={infuse.actualInfused}
                      actualInfusedUnit={infuse.actualInfusedUnit}
                      alertText={infuse.alertText}
                      status={status}
                    />
                  </div>
                  <hr className="border-[#50C8EF]" />
                  <div className="items-center mt-2 mb-2">
                    <PatientAlert
                      Alergies={clinicalRisks.Alergies}
                      risikoJatuh={clinicalRisks.risikoJatuh}
                      dnr={clinicalRisks.dnr}
                      ews={clinicalRisks.ews}
                      iconSize="35px"
                      gap="6"
                    />
                  </div>
                  <hr className="border-[#50C8EF] mb-2 mt-2" />
                  <div>
                    <Schemainfus
                      drugName={infuse.drugName}
                      dosesRate={infuse.doseRate}
                      doseRateUnit={infuse.doseRateUnit}
                      drugTextColor={infuse.drugTextColor}
                      drugBgColor={infuse.drugBgColor}
                      className="text-end"
                      textSizeAdjust="20px"
                      dosesRateHeaderSizeAdjust="15px"
                      dosesRateSizeAdjust="17px"
                      dosesUnitSizeAdjust="15px"
                    />
                  </div>
                </div>
              </div>
              <div className="flex flex-col xl:gap-2 xxl:gap-3 xxxl:gap-4 xl:text-[6.4px] xxl:text-[0.6rem] xxxl:text-[0.8rem] sm:text-[1.1rem]">
                <span className="mb-0 text-start dark:text-white/50 col-start-2">
                  BP
                  <div className="grid grid-cols-5">
                    <div className="col-span-4">
                      <HeartBeatMonitor />
                    </div>
                    <div className="flex gap-1 items-center">
                      <img
                        src={bpmIcon}
                        alt=""
                        className="col-span-1 w-6 h-6"
                      />
                      <span className="col-span-1 xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem] font-bold">
                        {vitalSigns.Bp}
                      </span>
                      <span className="col-span-1 xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem]">
                        Bpm
                      </span>
                    </div>
                  </div>
                </span>
                <span className="mb-0 text-start dark:text-white/50 col-start-2">
                  MAP
                  <div className="grid grid-cols-5">
                    <div className="col-span-4">
                      <MapMonitor />
                    </div>
                    <div className="grid grid-cols-3 items-center">
                      <img src={mapIcon} alt="" className="cols-span-4" />
                      <span className="xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem] font-bold">
                        {vitalSigns.Map}
                      </span>
                      <span className="xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem]">
                        mmHg
                      </span>
                    </div>
                  </div>
                </span>
                <span className="mb-0 text-start dark:text-white/50 col-start-2">
                  HR
                  <div className="grid grid-cols-5">
                    <div className="col-span-4">
                      <HrMonitor />
                    </div>
                    <div className="grid grid-cols-3 items-center">
                      <img src={hrIcon} alt="" className="cols-span-4" />
                      <span className="xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem] font-bold">
                        {vitalSigns.Hr}
                      </span>
                      <span className="xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem]">
                        Bpm
                      </span>
                    </div>
                  </div>
                </span>
                <span className="mb-0 text-start dark:text-white/50 col-start-2">
                  RR
                  <div className="grid grid-cols-5">
                    <div className="col-span-4">
                      <RrMonitor />
                    </div>
                    <div className="grid grid-cols-3 items-center">
                      <img src={rrIcon} alt="" className="cols-span-4" />
                      <span className="xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem] font-bold">
                        {vitalSigns.Rr}
                      </span>
                      <span className="xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem]">
                        Rpm
                      </span>
                    </div>
                  </div>
                </span>
                <span className="mb-0 text-start dark:text-white/50 col-start-2">
                  SpO2
                  <div className="grid grid-cols-5">
                    <div className="col-span-4">
                      <SpO2Monitor />
                    </div>
                    <div className="grid grid-cols-3 items-center">
                      <img src={spo2Icon} alt="" className="cols-span-4" />
                      <span className="xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem] font-bold">
                        {vitalSigns.SpO2}
                      </span>
                      <span className="xl:text-[0.5rem] xxl:text-[0.7rem] xxxl:text-[0.9rem] sm:text-[1.4rem]">
                        %
                      </span>
                    </div>
                  </div>
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
