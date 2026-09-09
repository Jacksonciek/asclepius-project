"use client";

import React from "react";

const AnnouncementBottom = () => {
   return (
      <div className="w-full mt-40 md:mt:60 lg:mt-72">
         <h1 className="font-bold text-lg lg:text-xl 2xl:text-2xl text-center pb-4">Announcement !!</h1>
         <div className="w-full h-px bg-black"></div>
         <div className="w-full py-3 px-4">
            <div className="flex justify-center items-center">
               <p className="text-sm text-center">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam in dui mauris. Vivamus hendrerit arcu sed erat molestie vehicula.
               </p>
            </div>
         </div>
      </div>
   );
};

export default AnnouncementBottom;