const formatTime = (iso) =>
   new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });

const PatientAlerts = ({ patients = [] }) => {
   const alerts = patients.flatMap((p) =>
      (p.list_alert || []).map((a) => ({ bed: p.bed, text: a.alert_text, time: a.time }))
   );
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
               {alerts.length === 0 ? (
                  <tr>
                     <td className="font-semibold text-md mt-4 xl:text-lg text-[#808080] p-2 text-center" colSpan="3">No data available</td>
                  </tr>
               ) : (
                  alerts.map((a, i) => (
                     <tr key={i} className="border-b text-center text-red-600 font-semibold">
                        <td className="p-2">{a.bed}</td>
                        <td className="p-2">{a.text.replace(/^ALARM_/, "").replace(/_/g, " ")}</td>
                        <td className="p-2">{a.time ? formatTime(a.time) : "-"}</td>
                     </tr>
                  ))
               )}
            </tbody>
         </table>
      </div>
   );
};

export default PatientAlerts;
