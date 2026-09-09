const UpcomingTask = () => {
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
               <tr className="border-b text-center">
                  <td className="p-2">0010</td>
                  <td className="p-2">Lorem Ipsum</td>
                  <td className="p-2">13 March 2025<br />15:00 WIB</td>
               </tr>
            </tbody>
         </table>
      </div>
   );
};

export default UpcomingTask;
