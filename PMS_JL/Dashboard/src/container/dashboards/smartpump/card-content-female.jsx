const CardContentFemale = ({ patient }) => {
   const progressBars = patient && patient.progress_bar ? patient.progress_bar : [];
   const vitalSigns = patient && patient.vital_signs ? patient.vital_signs : {};
   
   return (
      <div className="rounded-[36px] p-3 pb-5 shadow-md w-full bg-[#F66594] flex flex-col">
         <div className="flex items-center">
            <img src="/assets/patient_female.png" alt="Patient Female" className="w-[3.75rem] xl:w-[4.25rem] w-[3.75rem] xl:h-[4.25rem] ml-4 mt-1 rounded-full" />
            <div className="ml-3 text-white">
               <h2 className="patient-name text-lg font-semibold">{patient.patient_name} &nbsp; {patient.age}</h2>
               <h5 className="text-xs mt-1 font-semibold text-[#E4E4E4]">PHYSICIAN</h5>
               <p className="doctor-name text-base mt-[-1%] font-bold">{patient.doctor_name}</p>
            </div>
            <div className="ml-auto mr-3 bg-[#FEA1BF] border-[#D4D4D4] border-2 py-2 px-5 rounded-2xl text-md font-bold text-white uppercase text-center">
               <p className="room">ROOM {patient.room_name}</p>
               <p className="bed">BED {patient.bed}</p>
            </div>
         </div>

         <div className="mt-2 grid grid-cols-5 text-white font-bold text-md pl-4 text-left py-1 bg-[#FEA1BF] border-[#D4D4D4] border-2 mx-2 rounded-2xl">
            <p className="bp">BP<br />{vitalSigns.bp || 'N/A'}</p>
            <p className="map">MAP<br />{vitalSigns.map || 'N/A'}</p>
            <p className="hr">HR<br />{vitalSigns.hr || 'N/A'}</p>
            <p className="rr">RR<br />{vitalSigns.rr || 'N/A'}</p>
            <p className="spo2">SPO2<br />{vitalSigns.spo2 || 'N/A'}</p>
         </div>

         <div className="mt-3 flex justify-around bg-[#FEA1BF] border-[#D4D4D4] border-2 p-2 rounded-2xl mx-2">
            <img src={patient.ews ? "/assets/ews-true.png" : "/assets/ews-false.png"} alt="EWS" className="w-8 h-8 ews" />
            <img src={patient.dnr ? "/assets/heart-true.png" : "/assets/heart-false.png"} alt="DNR" className="w-8 h-8 dnr" />
            <img src={patient.alergy ? "/assets/alergy-true.png" : "/assets/alergy-false.png"} alt="Alergy" className="w-8 h-8 alergy" />
            <img src={patient.fallrisk ? "/assets/fatigue-true.png" : "/assets/fatigue-false.png"} alt="Fall risk" className="w-8 h-8 fallrisk" />
         </div>

         <div className="bg-[#FEA1BF] border-[#D4D4D4] border-2 mt-3 mx-2 px-3 py-2 rounded-2xl flex-grow">
            {progressBars.map((progress, index) => (
               <div key={index} className={`flex flex-row ${index > 0 ? "mt-2" : ""}`}>
                  <div className="flex flex-col w-1/3 flex-shrink-0">
                     <h3 className="medicine text-[#6E2E43] text-md mb-[2px] font-bold truncate">
                        {progress.medicine}
                     </h3>
                     <p className="dose-rate text-[#6B6063] text-sm">Dose Rate:</p>
                     <p className="text-white text-md font-semibold mt-[-2%]">{progress.dose_rate}</p>
                  </div>

                  <div className="flex flex-col pl-2 flex-1 min-w-0">
                     <div className="flex justify-between text-gray-700 font-semibold">
                        <span className="text-white text-left text-sm">
                           Remain Vol <br />
                           <span className="text-[#565656] text-lg">{progress.infused_progress_bar.remaining_volume}</span>
                        </span>
                        <span className="text-white text-right text-sm">
                           Infused Amt <br />
                           <span className="text-[#565656] text-lg">{progress.infused_progress_bar.infused_amount}</span>
                        </span>
                     </div>

                     <div className="w-full bg-white h-2 rounded-full mt-1">
                        <div
                           className="bg-pink-500 h-2 rounded-full"
                           style={{ width: `${progress.infused_progress_bar.progress_percentage}%` }}
                        ></div>
                     </div>
                  </div>
               </div>
            ))}
         </div>
      </div>
   );
};

export default CardContentFemale;