const PatientAlerts = () => {
   return (
      <div className="text-center rounded-lg mt-10">
         <h2 className="text-lg lg:text-xl 2xl:text-2xl font-bold mb-2">Patient Alerts</h2>
         <table className="w-full mt-2 text-sm lg:text-md 2xl:text-lg">
            <thead>
               <tr>
                  <th className="border-b p-2">Bed Number</th>
                  <th className="border-b p-2">Information</th>
                  <th className="border-b p-2">Date</th>
               </tr>
            </thead>
            <tbody>
               <tr>
                  <td className="font-semibold text-md mt-4 xl:text-lg text-[#808080] p-2 text-center" colSpan="3">No data available</td>
               </tr>
            </tbody>
         </table>
      </div>
   );
};

export default PatientAlerts;
