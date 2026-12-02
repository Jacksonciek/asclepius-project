// Tasks are derived from live pump data: any syringe below 20% needs replacing.
const UpcomingTask = ({ patients = [] }) => {
   const tasks = patients
      .flatMap((p) =>
         (p.progress_bar || [])
            .filter((b) => b.infused_progress_bar.progress_percentage < 20)
            .map((b) => ({ bed: p.bed, task: `Replace syringe: ${b.medicine.split(" (")[0]}`, pct: b.infused_progress_bar.progress_percentage }))
      )
      .slice(0, 5);
   return (
      <div className="text-center mt-2 rounded-lg ">
         <h2 className="text-lg lg:text-xl 2xl:text-2xl font-bold mb-2">Upcoming Task</h2>
         <table className="w-full mt-2 text-sm lg:text-md 2xl:text-lg">
            <thead>
               <tr>
                  <th className="border-b p-2">Bed Number</th>
                  <th className="border-b p-2">Task</th>
                  <th className="border-b p-2">Schedule</th>
               </tr>
            </thead>
            <tbody>
               {tasks.length === 0 ? (
                  <tr>
                     <td className="font-semibold text-[#808080] p-2 text-center" colSpan="3">No upcoming task</td>
                  </tr>
               ) : (
                  tasks.map((t, i) => (
                     <tr key={i} className="border-b text-center">
                        <td className="p-2">{t.bed}</td>
                        <td className="p-2">{t.task}</td>
                        <td className="p-2">Now ({t.pct}% left)</td>
                     </tr>
                  ))
               )}
            </tbody>
         </table>
      </div>
   );
};

export default UpcomingTask;
