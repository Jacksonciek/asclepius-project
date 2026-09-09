"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import "@/styles/navbar-animation.css";
import logo from "../../../public/assets/pt_quantum_infra_solusindo_logo.webp";

const Navbar = () => {
   const [dateTime, setDateTime] = useState("");

   useEffect(() => {
      setDateTime(getFormattedDateTime());

      const interval = setInterval(() => {
         setDateTime(getFormattedDateTime());
      }, 1000);

      return () => clearInterval(interval);
   }, []);

   function getFormattedDateTime() {
      const now = new Date();

      const day = now.getDate();
      const month = now.toLocaleString("en-GB", { month: "long" });
      const year = now.getFullYear();
      const formattedDate = `${day} ${month} ${year}`;

      const formattedTime = now.toLocaleTimeString("en-GB", { hour12: false });
      return `${formattedDate} ${formattedTime}`;
   }

   return (
      <nav className="navbar-animate text-white p-2 2xl:p-3 mt-3 mx-10 rounded-3xl">
         <div className="container navbar-animate-image mx-auto gap-8 flex px-6 justify-between items-center">
            <div className="flex items-center space-x-2">
               <Image src={logo} alt="Company Logo" className="lg:h-[40px] lg:w-[40px] 3xl:h-[50x] 3xl:w-[50px]"/>
            </div>

            <h1 className="text-xl lg:text-2xl 2xl:text-3xl font-black tracking-widest">SMART PUMP MONITORING DASHBOARD</h1>

            <div className="flex flex-col text-right tracking-widest uppercase items-end">
               <h1 className="text-md lg:text-lg 2xl:text-xl font-bold">Lantai Lorem Gedung Ipsum</h1>
               <h1 className="text-sm lg:text-md 2xl:text-lg font-semibold">{dateTime}</h1>
            </div>
         </div>
      </nav>
   );
};

export default Navbar;