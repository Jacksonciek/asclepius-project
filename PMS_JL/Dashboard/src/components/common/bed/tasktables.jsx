import { Fragment } from "react";
import { Link } from "react-router-dom";
import { Table6data } from "../../../container/tables/tables/tablesdata";
import Showcode from "../../ui/showcode/showcode";
import Trash from "./cttv/trash.png";

const tasktables = ({ data,onClick }) => {
  // const Bed = ({bed}) => {
  //   if (task === null ) {
  //     return <p className="text-slate-400">{bedCode}</p>
  //   }
  // }
  return (
    <Fragment>
      <Showcode title="Upcoming Task" customCardClass="custom box">
        <div className="table-responsive">
        <button onClick={onClick} className="text-sm text-white">
            clear all
          </button>
          <table className="whitespace-nowrap table-success table-striped border-collapse border border-slate-500 !rounded-none min-w-full">
            <thead>
              <tr className="border-b border-success/10 text-[12px] uppercase">
                <th scope="col" className="text-center">
                  Bed
                </th>
                <th scope="col" className="text-center">
                  Task
                </th>
                <th scope="col" className="text-center">
                  Schedule
                </th>
              </tr>
            </thead>
            <tbody className="text-center text-[12px]">
              {data.length > 0 ? (
                data.map((bed, index) => (
                  <tr key={index}>
                    <td>{bed.bedCode ?? "N/A"}</td>
                    <td>{bed.task ?? "N/A"}</td>
                    <td>{bed.details?.date ?? "N/A"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="text-center text-gray-500">
                    No data available
                  </td>
                </tr>
              )}
            </tbody>  
          </table>
        </div>
      </Showcode>
    </Fragment>
  );
};
export default tasktables;
