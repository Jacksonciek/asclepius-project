const CardContentFemale = () => {
   return (
      <div className="rounded-[36px] p-3 pb-5 shadow-md w-full bg-[#BABABA] flex flex-col">
         <div className="flex items-center">
            <img src="/assets/gender_neutral.png" alt="Patient Female" className="w-17 h-17 rounded-full mt-1 ml-4"/>
            <div className="ml-3 text-white">
               <h2 className="patient-name text-lg mb-1 font-semibold">Mr. Lorem Ipsum &nbsp; 00</h2>
               <h5 className="text-sm font-semibold text-[#E4E4E4]">DPJS</h5>
               <p className="doctor-name text-base font-bold">Dr. Lorem Ipsum</p>
            </div>
            <div className="ml-auto mr-3 bg-[#D3D3D3] border-[#D4D4D4] border-2 py-2 px-5 rounded-2xl text-md font-bold text-white uppercase text-center">
               <p className="room">ROOM 0000</p>
               <p className="bed">BED 000</p>
            </div>
         </div>

         <div className="mt-2 grid grid-cols-5 text-white font-bold text-md pl-4 text-left py-1 bg-[#D3D3D3] border-[#D4D4D4] border-2 mx-2 rounded-2xl">
            <p className="bp">BP<br />000/000</p>
            <p className="map">MAP<br />000</p>
            <p className="hr">HR<br />000</p>
            <p className="rr">RR<br />000</p>
            <p className="spo2">SPO2<br />000</p>
         </div>

         <div className="mt-3 flex justify-around bg-[#D3D3D3] border-[#D4D4D4] border-2 p-2 rounded-2xl mx-2">
            <img src="/assets/ews-false.png" alt="EWS" className="w-8 h-8 ews" />
            <img src="/assets/heart-false.png" alt="DNR" className="w-8 h-8 dnr" />
            <img src="/assets/alergy-false.png" alt="Alergy" className="w-8 h-8 alergy" />
            <img src="/assets/fatigue-false.png" alt="Fall Risk" className="w-8 h-8 fallrisk" />
         </div>

         <div className="bg-[#D3D3D3] border-[#D4D4D4] border-2 mt-3 mx-2 px-3 py-2 rounded-2xl flex-grow">
               <div className="flex flex-row">
                  <div className="flex flex-col w-1/3 flex-shrink-0">
                     <h3 className="medicine text-[#565656] text-md mb-[2px] font-bold truncate">
                        Loremipsum
                     </h3>
                     <p className="dose-rate text-[#6B6063] text-sm">Dose Rate:</p>
                     <p className="text-white text-md font-semibold mt-[-2%]">0.00</p>
                  </div>

                  <div className="flex flex-col pl-2 flex-1 min-w-0">
                     <div className="flex justify-between text-gray-700 font-semibold">
                        <span className="text-white text-left text-sm">
                           Remain Vol <br />
                           <span className="text-[#565656] text-lg">0.00</span>
                        </span>
                        <span className="text-white text-right text-sm">
                           Infused Amt <br />
                           <span className="text-[#565656] text-lg">0.00</span>
                        </span>
                     </div>

                     <div className="w-full bg-white h-2 rounded-full mt-1">
                        
                     </div>
                  </div>
               </div>
         </div>
      </div>
   );
};

export default CardContentFemale;