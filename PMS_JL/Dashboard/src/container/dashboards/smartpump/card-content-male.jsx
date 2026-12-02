const CardContentMale = ({ patient }) => {
   const progressBars = patient && patient.progress_bar ? patient.progress_bar : [];
   const vitalSigns = patient && patient.vital_signs ? patient.vital_signs : {};
   
   return (
      <div className="rounded-[36px] p-3 pt-4 pb-4 shadow-md w-full bg-[#3A61FF] flex flex-col">
         <div className="flex items-center">
            <img src="/assets/patient_male.png" alt="Patient Male" className="w-[3.25rem] xl:w-[3.75rem] w-[3.25rem] xl:h-[3.75rem] ml-2 mt-1 rounded-full" />
            <div className="ml-2 text-white">
               <h2 className="patient-name lg:text-sm xl:text-md leading-none 2xl:text-lg font-semibold">{patient.patient_name} &nbsp; {patient.age}</h2>
               <h5 className="text-xs mt-2 font-semibold text-[#E4E4E4]">PHYSICIAN</h5>
               <p className="doctor-name text-base leading-none mt-[-1%] lg:text-sm xl:text-md truncate 2xl:text-lg font-bold">{patient.doctor_name}</p>
            </div>
            <div className="ml-auto mr-2 bg-[#93B9FF] border-[#D4D4D4] border-2 py-3 px-4 rounded-2xl text-sm 2xl:text-md font-bold text-white uppercase text-center">
               <p className="room">ROOM {patient.room_name}</p>
               <p className="bed">BED {patient.bed}</p>
            </div>
         </div>

         <div className="mt-3 grid grid-cols-5 text-white font-bold pl-4 text-left bg-[#93B9FF] border-[#D4D4D4] border-2 mx-2 rounded-2xl">
            <p className="bp"><span className="text-sm text-[#2E476E]">BP</span><br /><span className="text-md ">{vitalSigns.bp || 'N/A'}</span></p>
            <p className="map"><span className="text-sm text-[#2E476E]">MAP</span><br /><span className="text-md ">{vitalSigns.map || 'N/A'}</span></p>
            <p className="hr"><span className="text-sm text-[#2E476E]">HR</span><br /><span className="text-md ">{vitalSigns.hr || 'N/A'}</span></p>
            <p className="rr"><span className="text-sm text-[#2E476E]">RR</span><br /><span className="text-md ">{vitalSigns.rr || 'N/A'}</span></p>
            <p className="spo2"><span className="text-sm text-[#2E476E]">SPO2</span><br /><span className="text-md ">{vitalSigns.spo2 || 'N/A'}</span></p>
         </div>
 
         <div className="mt-3 flex justify-around bg-[#93B9FF] border-[#D4D4D4] border-2 p-2 rounded-2xl mx-2">
            <img src={patient.ews ? "/assets/ews-true.png" : "/assets/ews-false.png"} alt="EWS" className="w-7 h-7 ews" />
            <img src={patient.dnr ? "/assets/heart-true.png" : "/assets/heart-false.png"} alt="DNR" className="w-7 h-7 dnr" />
            <img src={patient.alergy ? "/assets/alergy-true.png" : "/assets/alergy-false.png"} alt="Alergy" className="w-7 h-7 alergy" />
            <img src={patient.fallrisk ? "/assets/fatigue-true.png" : "/assets/fatigue-false.png"} alt="Fall Risk" className="w-7 h-7 fallrisk" />
         </div>
 
         <div className="bg-[#93B9FF] border-[#D4D4D4] border-2 mt-3 mx-2 px-3 py-1 rounded-2xl flex-grow">
            {progressBars.map((progress, index) => (
               <div key={index} className={`flex flex-row ${index > 0 ? "mt-2" : ""}`}>
                  <div className="flex flex-col w-2/5 flex-shrink-0">
                     <h3 className="medicine text-[#2E476E] text-[85%] mb-[2px] font-bold leading-none">
                        {progress.medicine}
                     </h3>
                     <p className="dose-rate text-[#6B6063] font-semibold truncate"><span className="text-[70%]">Dose Rate: &nbsp;</span><span className="text-white text-[90%] font-semibold"><span>{progress.dose_rate}</span> <span>{progress.dose_rate_unit}</span></span></p>
                  </div>
 
                  <div className="flex flex-col flex-1 min-w-0">
                     <div className="flex justify-between text-gray-700 font-semibold">
                        <span className="text-white text-left text-xs 2xl:text-sm">
                           Remain Vol <br />
                           <span className="text-[#565656] text-[120%]"><span>{progress.infused_progress_bar.remaining_volume}</span> <span>{progress.infused_progress_bar.amount_unit}</span></span>
                        </span>
                        <span className="text-white text-right text-xs 2xl:text-sm">
                           Infused Amt <br />
                           <span className="text-[#565656] text-[120%]"><span>{progress.infused_progress_bar.infused_amount}</span> <span>{progress.infused_progress_bar.amount_unit}</span></span>
                        </span>
                     </div>
 
                     <div className="w-full bg-white h-2 rounded-full mt-1">
                        <div
                           className="bg-blue-500 h-2 rounded-full"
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
 
 export default CardContentMale;