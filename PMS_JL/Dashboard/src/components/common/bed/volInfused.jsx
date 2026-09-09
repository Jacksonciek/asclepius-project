const volInfused = ({ volInfused = 0, volInfusedUnit = "mg", actualInfused = 0,actualInfusedUnit,alertText,status }) => {
  const progressPercentage = Math.max(
    0,
    Math.min(100, (actualInfused / volInfused) * 100)
  );

 
  const progressColor = !status
  ? "bg-white" // Warna default abu-abu jika bed tidak berjalan
  : alertText
  ? "bg-[#FF0000]" // Warna merah jika ada alert
  : "bg-[#00A97A]"; // Warna hijau jika bed sedang running dan tidak ada alert

      return (
        <>
      <div className="flex items-end mb-0 mt-1 justify-between">
        <p className="text-[0.6rem] mt-1 font-semibold leading-none !text-primary gap-2">
          <p className="text-[9px] opacity-95 text-black text-right mt-1">
            Remain Vol
          </p>
          {actualInfused.toFixed(2)} {volInfusedUnit}
        </p>
        <p className="text-[0.6rem] font-semibold leading-none !text-primary gap-2">
          <p className="text-[9px] opacity-85 text-black text-left mt-1">
            Infused Amt
          </p>
          {volInfused.toFixed(2)} {actualInfusedUnit}
        </p>
      </div>
      <div className="flex items-center h-3 w-full rounded-sm bg-gray-300">
        <div
          className={`h-2 rounded-sm ${progressColor}`}
          style={{ width: `${progressPercentage.toFixed(2)}%` }}
          ></div>
      </div>
      {/* {console.log("PROGRESS COLOR: ", progressColor)} */}
    </>
  );
};
export default volInfused;
