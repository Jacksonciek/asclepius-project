"use client";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import UpcomingTask from "@/components/layout/upcoming-task";
import PatientAlerts from "@/components/layout/patient-alerts";
import AnnouncementBottom from "@/components/layout/announcement-bottom";
import CardContentFemale from "@/components/layout/card-content-female";
import CardContentMale from "@/components/layout/card-content-male";
import CardContentNone from "@/components/layout/card-content-none";
import dummyData from './dummy-data-new.json';

export default function Home() {
  const [patients, setPatients] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paginatedPatients, setPaginatedPatients] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [connectionStatus, setConnectionStatus] = useState("disconnected");

  const eventSourceUrl = "http://localhost:4000/";  // Change to HTTP during development
  const eventSourceUrlFallback = "http://localhost:4001/";

  // New Data
  const processNewData = useCallback((newData) => {
    console.log("Processing new data:", newData);
    setPatients((prevPatients) => {
      const existingPatientIndex = prevPatients.findIndex(
        (patient) => patient.patient_name === newData.patient_name
      );

      if (existingPatientIndex >= 0) {
        const updatedPatients = [...prevPatients];
        updatedPatients[existingPatientIndex] = newData;
        return updatedPatients;
      } else {
        return [...prevPatients, newData];
      }
    });
  }, []);

  // SSE
  useEffect(() => {
    let eventSource = null;
    let retryInterval = null;
    let connected = false;
    let connectionAttempt = 0;
    const maxAttempts = 3;

    const connectToSource = (url) => {
      console.log(`Connecting to event source: ${url}... (Attempt ${connectionAttempt + 1}/${maxAttempts})`);
      setConnectionStatus("connecting");

      if (typeof EventSource === 'undefined') {
        console.error('EventSource not supported in this browser');
        setConnectionStatus("unsupported");
        return;
      }

      try {
        if (eventSource) {
          eventSource.close();
        }

        eventSource = new EventSource(url);

        eventSource.onopen = () => {
          console.log(`SSE connection established to ${url}`);
          setConnectionStatus("connected");
          connected = true;
          connectionAttempt = 0;

          if (retryInterval) {
            clearInterval(retryInterval);
            retryInterval = null;
          }
        };

        eventSource.addEventListener('connected', (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log("Connection event:", data);
          } catch (error) {
            console.error("Error parsing connection data:", error);
          }
        });

        eventSource.addEventListener('patientUpdate', (event) => {
          console.log("Raw event data:", event.data);
          try {
            const newData = JSON.parse(event.data);
            console.log("Parsed patient update:", newData);
            processNewData(newData);
          } catch (error) {
            console.error("Error parsing patient data:", error);
          }
        });

        eventSource.onmessage = (event) => {
          try {
            const newData = JSON.parse(event.data);
            console.log("Received generic message:", newData);
            processNewData(newData);
          } catch (error) {
            console.error("Error parsing SSE data:", error, event.data);
          }
        };

        eventSource.onerror = (err) => {
          console.error("SSE error:", err);
          setConnectionStatus("error");
          eventSource.close();
          connected = false;

          if (url === eventSourceUrl && !connected && connectionAttempt < maxAttempts) {
            connectionAttempt++;
            console.log(`Trying fallback URL: ${eventSourceUrlFallback}`);
            connectToSource(eventSourceUrlFallback);
          } else if (!connected && connectionAttempt < maxAttempts) {
            connectionAttempt++;
            if (!retryInterval) {
              console.log(`Reconnecting in 5s... (Attempt ${connectionAttempt}/${maxAttempts})`);
              retryInterval = setInterval(() => connectToSource(url), 5000);
            }
          } else if (connectionAttempt >= maxAttempts) {
            console.error("Max connection attempts reached. Please check server status.");
            setConnectionStatus("failed");
            clearInterval(retryInterval);
          }
        };
      } catch (error) {
        console.error("Error creating EventSource:", error);
        setConnectionStatus("error");

        if (!retryInterval && connectionAttempt < maxAttempts) {
          connectionAttempt++;
          console.log(`Reconnecting in 5s... (Attempt ${connectionAttempt}/${maxAttempts})`);
          retryInterval = setInterval(() => connectToSource(url), 5000);
        }
      }
    };

    connectToSource(eventSourceUrl);

    return () => {
      if (eventSource) {
        console.log("Closing EventSource connection");
        eventSource.close();
      }
      if (retryInterval) {
        clearInterval(retryInterval);
      }
    };
  }, [processNewData]);

  // To connect to the Dummy Data
  // useEffect(() => {
  //   console.log("Loading dummy data:", dummyData);

  //   if (Array.isArray(dummyData)) {
  //     setPatients(dummyData);
  //   } 
  //   setConnectionStatus("connected");
  // }, []);

  // How Many Patients
  useEffect(() => {
    if (patients.length > 0) {
      const pages = distributePatients(patients);
      setPaginatedPatients(pages);
      setTotalPages(pages.length);
    }
  }, [patients]);

  // Pagination
  useEffect(() => {
    if (totalPages > 1) {
      const interval = setInterval(() => {
        setDirection(1);
        setCurrentPage((prevPage) => (prevPage + 1) % totalPages);
      }, 8000);

      return () => clearInterval(interval);
    }
  }, [totalPages]);

  // Data Distribution to Grid
  const distributePatients = (allPatients) => {
    const pages = [];
    let grid = [
      [null, null], // Column 0: [Row 0, Row 1]
      [null, null]  // Column 1: [Row 0, Row 1]
    ];

    const addPatientToGrid = (patient) => {
      const progressCount = patient.progress_bar ? patient.progress_bar.length : 0;

      // Check if patient needs a full column
      if (progressCount > 2) {
        // Try to find an empty column
        for (let col = 0; col < 2; col++) {
          if (grid[col][0] === null && grid[col][1] === null) {
            // Place in this column, occupying both rows
            grid[col][0] = patient;
            grid[col][1] = patient; // Mark as occupied (though we'll only render once)
            return true;
          }
        }

        // No empty column found, finalize current page
        return false;
      } else {
        // Regular patient (1 or 2 progress bars)
        // Find first available slot
        for (let col = 0; col < 2; col++) {
          for (let row = 0; row < 2; row++) {
            // Skip if this is the second row of a full-column patient
            if (row === 1 && grid[col][0] && grid[col][0].progress_bar && grid[col][0].progress_bar.length > 2) {
              continue;
            }

            if (grid[col][row] === null) {
              grid[col][row] = patient;
              return true;
            }
          }
        }

        // No space found
        return false;
      }
    };

    const finalizePage = () => {
      const layout = [];

      // Process each column
      for (let col = 0; col < 2; col++) {
        const columnPatients = [];
        const seenPatients = new Set();

        // Process each row in the column
        for (let row = 0; row < 2; row++) {
          const patient = grid[col][row];

          if (patient && !seenPatients.has(patient)) {
            columnPatients.push(patient);
            seenPatients.add(patient);

            // Skip next row if this is a full-column patient
            if (patient.progress_bar && patient.progress_bar.length > 2) {
              break;
            }
          }
        }

        if (columnPatients.length > 0) {
          layout.push(columnPatients);
        }
      }

      if (layout.length > 0) {
        pages.push(layout);
      }
    };

    for (const patient of allPatients) {
      if (!addPatientToGrid(patient)) {
        // Current grid is full, finalize it
        finalizePage();

        // Reset grid
        grid = [
          [null, null],
          [null, null]
        ];

        // Try adding again to the fresh grid
        if (!addPatientToGrid(patient)) {
          // Shouldn't happen as fresh grid is empty
          console.error("Failed to add patient to fresh grid");
        }
      }
    }

    // Add any remaining patients in the grid
    if (grid.some(col => col.some(patient => patient !== null))) {
      finalizePage();
    }

    return pages;
  };


  // Status Connection === Connected Fade Out Exit
  useEffect(() => {
    if (connectionStatus === "connected") {
      const timer = setTimeout(() => {
        setConnectionStatus("");
      }, 1300);

      return () => clearTimeout(timer);
    }
  }, [connectionStatus])

  // Render Card Content
  const renderPageContent = (pageIndex) => {
    const page = paginatedPatients[pageIndex];

    const isLastPage = pageIndex === totalPages - 1;

    const fullGrid = [
      [{ content: null, isTaken: false }, { content: null, isTaken: false }],
      [{ content: null, isTaken: false }, { content: null, isTaken: false }]
    ];

    if (page) {
      for (let colIndex = 0; colIndex < page.length; colIndex++) {
        const column = page[colIndex];

        if (column.length > 0) {
          const firstPatient = column[0];
          const progressCount = firstPatient.progress_bar ? firstPatient.progress_bar.length : 0;

          fullGrid[colIndex][0].content = firstPatient;

          if (progressCount > 2) {
            fullGrid[colIndex][1].isTaken = true;
          }
        }

        if (column.length > 1) {
          fullGrid[colIndex][1].content = column[1];
        }
      }
    }

    return (
      <div className="grid grid-cols-2 gap-3">
        {[0, 1].map((colIndex) => (
          <div key={colIndex} className="flex flex-col gap-3">
            {[0, 1].map((rowIndex) => {
              const cell = fullGrid[colIndex][rowIndex];
              const patient = cell.content;
              const isTaken = cell.isTaken;

              if (patient) {
                return (
                  <div key={`${colIndex}-${rowIndex}`} className="overflow-auto">
                    {patient.gender === "male" ? (
                      <CardContentMale patient={patient} />
                    ) : (
                      <CardContentFemale patient={patient} />
                    )}
                  </div>
                );
              } else if (isLastPage && !isTaken) {
                return (
                  <div key={`${colIndex}-${rowIndex}`} className="overflow-auto">
                    <CardContentNone />
                  </div>
                );
              }
              return null;
            })}
          </div>
        ))}
      </div>
    );
  };

  // Main Layout
  return (
    <div className="flex flex-col min-h-screen">
      <AnimatePresence>
        {connectionStatus && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 1 } }}
            className={`absolute top-4 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-xl shadow-md ${connectionStatus === "connected" ? "bg-green-500 text-white" : "bg-gray-800 text-white"
              }`}
          >
            {connectionStatus === "connecting" && "Connecting..."}
            {connectionStatus === "connected" && "Successfully Connected"}
            {connectionStatus === "error" && "Connection Error"}
            {connectionStatus === "failed" && "Failed to Connect"}
            {connectionStatus === "unsupported" && "Browser Not Supported"}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex px-4 mx-3 mt-[-0.25%] flex-grow">
        <div className="w-[70%] overflow-hidden">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentPage}
              custom={direction}
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "-100%" }}
              transition={{ duration: 0.7, ease: "easeInOut" }}
              className="flex flex-col gap-4"
            >
              {renderPageContent(currentPage)}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="w-[30%] ml-7 flex flex-col">
          <UpcomingTask />
          <PatientAlerts />
          <AnnouncementBottom />
        </div>
      </div>

      <div className="fixed bottom-3 right-0 left-0 flex justify-center space-x-2">
        {Array.from({ length: totalPages }).map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setDirection(index > currentPage ? 1 : -1);
              setCurrentPage(index);
            }}
            className={`w-3 h-3 rounded-full ${index === currentPage ? "bg-blue-500" : "bg-gray-300"
              }`}
          ></button>
        ))}
      </div>
    </div>
  );
}