const Patientdata = ({Bp,Map,Hr,Rr,SpO2}) => {
  return (
    <div className="flex xl:gap-4 xxl:gap-5 xxxl:gap-6 xl:text-[9.4px] xxl:text-[0.6rem] xxxl:text-[0.8rem] sm:text-[1.1rem]">
      <p className="mb-0 text-start dark:text-white/50 col-start-2">
        BP
        <p className="xl:text-[0.6rem] xxl:text-[0.8rem] xxxl:text-[0.10rem] sm:text-[1.5rem]"> {Bp || "0/0"} </p>
      </p>
      <p className="mb-0 text-start dark:text-white/50">
        MAP
        <p className="xl:text-[0.6rem] xxl:text-[0.8rem] xxxl:text-[0.10rem] sm:text-[1.5rem]"> {Map || "0"}</p>
      </p>
      <p className="mb-0 text-start dark:text-white/50">
        HR
        <p className="xl:text-[0.6rem] xxl:text-[0.8rem] xxxl:text-[0.10rem] sm:text-[1.5rem]">{Hr || "0"}</p>
      </p>
      <p className="mb-0 text-start dark:text-white/50">
        RR
        <p className="xl:text-[0.6rem] xxl:text-[0.8rem] xxxl:text-[0.10rem] sm:text-[1.5rem]">{Rr || "0"}</p>
      </p>
      <p className="mb-0 text-start dark:text-white/50">
        SPO2
        <p className="xl:text-[0.6rem] xxl:text-[0.8rem] xxxl:text-[0.10rem] sm:text-[1.5rem]">{SpO2 || "0"}</p>
      </p>
    </div>
  );
};
export default Patientdata;
