import { Fragment, useEffect, useState, useRef } from "react";
import Pageheader from "../../../components/common/pageheader/pageheader";
import Bed from "../../../components/common/bed/bed";
import TaskTables from "../../../components/common/bed/tasktables";
import AlertTables from "../../../components/common/bed/alerttables";
import Modal from "../../../components/common/bed/Modal";

const maxCardDisplay = 4;
const blankBed = [
  {
    msgType: "dvc",
    time: "",
    deviceID: "",
    eventType: "",
    status: false,
    isBolus: false,
    serviceUnit: {
      code: "",
      name: "",
    },
    room: {
      code: "",
      name: "",
    },
    bedCode: "0000", // bedNo
    physicianName: " ",
    patient: {
      medicalNo: " ",
      name: " ",
      gender: " ",
      age: " ",
      photo: "",
      address: "123 Main Street",
      weight: "0.0",
      height: "0.0",
      diagnosis: "A15 - Respiratory Distress",
    },
    infuse: {
      drugName: " ",
      drugTextColor: "#000000",
      drugBgColor: " ",
      volInfused: 0.0, //               ORU_01 OBX | 157880^MDC_VOL_SYRINGE^MDC        | 263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM
      volInfusedUnit: " ", //               ORU_01 OBX | 157880^MDC_VOL_SYRINGE^MDC        | 263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM
      actualInfused: 0.0, // totalInfused, ORU_01 OBX | 157984^MDC_VOL_SYRINGE_ACTUAL^MDC | 263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM
      actualInfusedUnit: " ", // totalInfused, ORU_01 OBX | 157984^MDC_VOL_SYRINGE_ACTUAL^MDC | 263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM
      //volUnit: "",
      doseRate: "0.0", // ORU_01 OBX | 157924^MDC_RATE_DOSE^MDC | 265522^MDC_DIM_MILLI_G_PER_HR^MDC^mg/h^mg/h^UCUM
      doseRateUnit: " ", // ORU_01 OBX | 157924^MDC_RATE_DOSE^MDC | 265522^MDC_DIM_MILLI_G_PER_HR^MDC^mg/h^mg/h^UCUM
    },
    vitalSigns: {
      Bp: "000/000",
      Map: "0",
      Hr: "0",
      Rr: "0",
      SpO2: "0",
    },
    clinicalRisks: {
      Alergies: false,
      risikoJatuh: false,
      dnr: false,
      ews: false,
    },
    alertText: "",
  },
];

const Icumonitor = () => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [beds, setBeds] = useState([]);
  const [selectedBed, setSelectedBed] = useState(blankBed[0]);
  const [userClicked, setUserClicked] = useState(false);
  const [alertsData, setAlertsData] = useState([]);
  const [tasksData, setTasksData] = useState([]);
  const eventSourceUrl = "https://localhost:4000/events";
  const [modalData, setModalData] = useState({
    msgType: null,
    time: null,
    deviceID: null,
    eventType: null,
    status: false,
    isBolus: false,
    serviceUnit: {
      code: null,
      name: null,
    },
    room: {
      code: null,
      name: null,
    },
    bedCode: null,
    physicianName: null,
    patient: {
      medicalNo: null,
      name: null,
      gender: null,
      age: null,
      photo: null,
      weight: null,
      height: null,
      diagnosis: null,
    },
    infuse: {
      drugName: null,
      drugTextColor: null,
      drugBgColor: null,
      volInfused: 0.0,
      volInfusedUnit: null,
      actualInfused: 0.0,
      actualInfusedUnit: null,
      doseRate: null,
      doseRateUnit: null,
    },
    vitalSigns: {
      Bp: null,
      Map: null,
      Hr: null,
      Rr: null,
      SpO2: null,
    },
    clinicalRisks: {
      Alergies: null,
      risikoJatuh: null,
      dnr: null,
      ews: null,
    },
    alertText: null,
  });
  const statusTimers = useRef({});
  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  const handleClick = (bed) => {
    // console.log("volInfused clicked:", bed.infuse.volInfused);
    setSelectedBed(bed); // Set bed yang diklik
    setUserClicked(true);
    openModal(); // Buka modal saat bed diklik
    setModalData({
      msgType: bed.msgType,
      time: bed.time,
      deviceID: bed.deviceID,
      eventType: bed.eventType,
      status: bed.status,
      isBolus: bed.isBolus,
      serviceUnit: {
        code: bed.serviceUnit.code,
        name: bed.serviceUnit.name,
      },
      room: {
        code: bed.room.code,
        name: bed.room.name,
      },
      bedCode: bed.bedCode,
      physicianName: bed.physicianName,
      patient: {
        medicalNo: bed.patient.medicalNo,
        name: bed.patient.name,
        gender: bed.patient.gender,
        age: bed.patient.age,
        photo: bed.patient.photo,
        weight: bed.patient.weight,
        height: bed.patient.height,
        diagnosis: bed.patient.diagnosis,
      },
      infuse: {
        drugName: bed.infuse.drugName,
        drugTextColor: bed.infuse.drugTextColor,
        drugBgColor: bed.infuse.drugBgColor,
        volInfused: bed.infuse.volInfused,
        volInfusedUnit: bed.infuse.volInfusedUnit,
        actualInfused: bed.infuse.actualInfused,
        actualInfusedUnit: bed.infuse.actualInfusedUnit,
        doseRate: bed.infuse.doseRate,
        doseRateUnit: bed.infuse.doseRateUnit,
      },
      vitalSigns: {
        Bp: bed.vitalSigns.Bp,
        Map: bed.vitalSigns.Map,
        Hr: bed.vitalSigns.Hr,
        Rr: bed.vitalSigns.Rr,
        SpO2: bed.vitalSigns.SpO2,
      },
      clinicalRisks: {
        Alergies: bed.clinicalRisks.Alergies,
        risikoJatuh: bed.clinicalRisks.risikoJatuh,
        dnr: bed.clinicalRisks.dnr,
        ews: bed.clinicalRisks.ews,
      },
      alertText: bed.alertText,
    });
  };
  const resetBedData = (bedCode) => {
    setBeds((prevBeds) => {
      // Find the index of the bed to reset
      const bedIndex = prevBeds.findIndex((bed) => bed.bedCode === bedCode);

      // If the bed is found, remove it from the array
      if (bedIndex !== -1) {
        return [
          ...prevBeds.slice(0, bedIndex), // Elements before the bed
          ...prevBeds.slice(bedIndex + 1), // Elements after the bed
        ];
      } else {
        return prevBeds; // Return the array unchanged if the bed is not found
      }
    });
  };
  const addNewData = (newData) => {
    setBeds((prevBeds) => {
      // Check if a bed with the same bedCode already exists
      const existingBedIndex = prevBeds.findIndex(
        (bed) => bed.bedCode === newData.bedCode
      );

      if (existingBedIndex !== -1) {
        // If a bed with the same bedCode exists, update it
        return [
          ...prevBeds.slice(0, existingBedIndex),
          newData, // Replace the existing bed with the new data
          ...prevBeds.slice(existingBedIndex + 1),
        ];
      } else {
        // If no bed with the same bedCode exists, add the new bed
        return [...prevBeds, newData];
      }
    });
  };
  const processNewData = (newData) => {
    const {
      eventType,
      time,
      patient,
      serviceUnit,
      room,
      physicianName,
      alertText,
      infuse,
      clinicalRisks,
      vitalSigns,
      status,
      bedCode,
      isBolus,
    } = newData;

    setBeds((prevBeds) => {
      const updatedBeds = [...prevBeds];
      const bedIndex = updatedBeds.findIndex((b) => b.bedCode === bedCode);
      let updatedBed;

      if (bedIndex !== -1) {
        updatedBed = { ...updatedBeds[bedIndex] };
        if (statusTimers.current[bedCode]) {
          clearTimeout(statusTimers.current[bedCode]);
        }

        if (status === false) {
          // Start a new timer
          statusTimers.current[bedCode] = setTimeout(() => {
            resetBedData(bedCode);
          }, 1000); // 10 seconds
        }
        switch (eventType) {
          case "ORU^R40^ORU_R40":
            updatedBed.alertText = alertText;
            updatedBed.time = time;
            break;
          case "ORU^R01^ORU_R01":
            updatedBed = {
              ...updatedBed,
              patient,
              serviceUnit,
              room,
              physicianName,
              infuse: isBolus
                ? {
                    ...updatedBed.infuse,
                    drugName: infuse.drugName,
                    drugTextColor: infuse.drugTextColor,
                    drugBgColor: infuse.drugBgColor,
                    volInfused: infuse.volInfused,
                    volInfusedUnit: infuse.volInfusedUnit,
                    actualInfused: infuse.actualInfused,
                    actualInfusedUnit: infuse.actualInfusedUnit,
                  }
                : {
                    ...updatedBed.infuse,
                    drugName: infuse.drugName,
                    drugTextColor: infuse.drugTextColor,
                    drugBgColor: infuse.drugBgColor,
                    volInfused: infuse.volInfused,
                    volInfusedUnit: infuse.volInfusedUnit,
                    actualInfused: infuse.actualInfused,
                    actualInfusedUnit: infuse.actualInfusedUnit,
                    doseRate: infuse.doseRate,
                    doseRateUnit: infuse.doseRateUnit,
                  },
              status,
              isBolus,
              vitalSigns,
              clinicalRisks,
            };
            break;
          case "ORU^R42^ORU_R01":
            updatedBed = {
              ...updatedBed,
              patient,
              serviceUnit,
              room,
              physicianName,
              infuse: isBolus
                ? {
                    ...updatedBed.infuse,
                    drugName: infuse.drugName,
                    drugTextColor: infuse.drugTextColor,
                    drugBgColor: infuse.drugBgColor,
                    volInfused: infuse.volInfused,
                    volInfusedUnit: infuse.volInfusedUnit,
                    actualInfused: infuse.actualInfused,
                    actualInfusedUnit: infuse.actualInfusedUnit,
                  }
                : {
                    ...updatedBed.infuse,
                    drugName: infuse.drugName,
                    drugTextColor: infuse.drugTextColor,
                    drugBgColor: infuse.drugBgColor,
                    volInfused: infuse.volInfused,
                    volInfusedUnit: infuse.volInfusedUnit,
                    actualInfused: infuse.actualInfused,
                    actualInfusedUnit: infuse.actualInfusedUnit,
                    doseRate: infuse.doseRate,
                    doseRateUnit: infuse.doseRateUnit,
                  },
              isBolus,
              alertText: "",
              // alertText: status === false ? alertText : updatedBed.alertText,
              vitalSigns,
              clinicalRisks,
              status,
            };
            break;
        }

        updatedBeds[bedIndex] = updatedBed;
      } else {
        updatedBed = newData;
        updatedBeds.push(updatedBed);
      }

      return updatedBeds;
    });
  };
  useEffect(() => {
    let eventSource;
    let retryInterval;

    const connectToSource = () => {
      console.log(`Connecting to event source '${eventSourceUrl}'...`);

      const eventSource = new EventSource(eventSourceUrl);

      console.log("eventSource:", eventSource);

      eventSource.onmessage = (event) => {
        const newData = JSON.parse(event.data);
        processNewData(newData);
        console.log("NEW DATA: ", newData);
      };

      eventSource.onopen = () => {
        if (retryInterval) {
          clearInterval(retryInterval);
          retryInterval = null;
        }
      };

      eventSource.onerror = () => {
        console.log(
          `Error connecting to event source '${eventSourceUrl}'. Retrying...`
        );
        eventSource.close();
        if (!retryInterval) {
          retryInterval = setInterval(connectToSource, 15000); // Retry every 15 seconds
        }
      };
    };

    connectToSource();

    return () => {
      if (eventSource) {
        eventSource.close();
      }
      if (retryInterval) {
        clearInterval(retryInterval);
      }
      // Clear all timers on component unmount
      Object.values(statusTimers.current).forEach(clearTimeout);
    };
  }, []);
  useEffect(() => {
    if (beds.length > 0) {
      const updatedBed = beds.find((b) => b.bedCode === selectedBed.bedCode);
      if (updatedBed) {
        setSelectedBed(updatedBed);
      } else if (!userClicked) {
        setSelectedBed(beds[0]);
      }

      const newAlerts = beds.map((bed) => ({
        bedCode: bed.bedCode,
        alertText: bed.alertText,
      }));
      setAlertsData(newAlerts);

      const newTasks = beds.map((bed) => ({
        bedCode: bed.bedCode,
        taskText: `Check ${bed.patient.name}'s infusion`,
      }));
      setTasksData(newTasks);
    }
  }, [beds]);
  const displayedBeds = [
    ...beds,
    ...Array(maxCardDisplay).fill(blankBed[0]),
  ].slice(0, maxCardDisplay);
  const handleClearAllAlerts = () => {
    setAlertsData([]); // Mengosongkan semua data alert
  };
  const handleClearAllTasks = () => {
    setTasksData([]); // Mengosongkan semua data alert
  };

  // Define the handleDeleteAlert function:
  return (
    <Fragment>
      <Pageheader
        currentpage="VIP I Room"
        // activepage="Dashboards"
        // mainpage="Icumonitor"
      />
      <div className="grid grid-cols-12 gap-x-6">
        <div className="xxl:col-span-12 col-span-12">
          <div className="grid grid-cols-8 gap-x-6">
            <div className="grid grid-cols-6 col-span-6 gap-x-6">
              {displayedBeds.map((bed, index) => (
                <div
                  className={`xxl:col-span-3 xl:col-span-3 lg:col-span-12 col-span-12 ${
                    !bed.status
                      ? "opacity-60 pointer-events-none"
                      : "hover:scale-105 cursor-pointer"
                  }`}
                  key={index}
                  onClick={() => handleClick(bed)}
                >
                  <Bed data={bed} />
                </div>
              ))}
            </div>
            <div className="col-span-2">
              <TaskTables data={tasksData} onClick={handleClearAllTasks} />
              <AlertTables data={alertsData} onClick={handleClearAllAlerts} />
            </div>
          </div>
        </div>
      </div>
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          closeModal={closeModal}
          // {...modalData}
          {...selectedBed}
        />
      )}
      {/* {console.log("isModalOpen:", isModalOpen)}
      {console.log("modalData:", modalData.infuse)} */}
    </Fragment>
  );
};

export default Icumonitor;
