import { Fragment, useState } from "react";
import { Link } from "react-router-dom";
import { Table6data } from "../../../container/tables/tables/tablesdata";
import Showcode from "../../ui/showcode/showcode";
import Trash from "./cttv/trash.png";

const alertTables = ({ data, onClick }) => {
  const deviceStatusMap = {};

  data.forEach((item) => {
    if (deviceStatusMap[item.bedCode]) {
      // If bedCode exists, update alertText from any event type
      deviceStatusMap[item.bedCode].alertText = item.alertText;
    } else {
      // If bedCode doesn't exist, create a new entry
      deviceStatusMap[item.bedCode] = {
        id: item.medicalNo,
        bedCode: item.bedCode,
        alertText: item.alertText,
      };
    }
  });
  // Convert the map back to an array for rendering
  const finalData = Object.values(deviceStatusMap);
  return (
    <Fragment>
      <Showcode title="Patient Alerts" customCardClass="custom box">
        <div className="table-responsive">
          <button onClick={onClick} className="text-sm text-white">
          clear all
          </button>
          <table className="whitespace-nowrap table-success table-striped border-collapse border border-slate-500 !rounded-none min-w-full">
            <thead>
              <tr className="border-b border-success/10 xl:text-[12px] sm:text-[9px] uppercase">
                <th scope="col" className="text-center">
                  Bed Number
                </th>
                <th scope="col" className="text-center">
                  Information
                </th>
                <th scope="col" className="text-center">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="text-center xl:text-[12px] sm:text-[9px]">
              {data.length > 0 ? (
                finalData.map((bed, index) => (
                  <tr key={index}>
                    <td>{bed.bedCode || "N/A"}</td>
                    <td>{bed.alertText || "N/A"}</td>
                    <td>{bed.time || "N/A"}</td>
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
export default alertTables;
