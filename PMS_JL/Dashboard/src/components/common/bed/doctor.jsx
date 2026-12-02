const Doctor = ({physicianName}) => {
    const physicianNameShort = physicianName.split(' ').slice(0, 3).join(' ');
    return (
        <div className="whitespace-nowrap"> 
            <h3 className="text-[#969696] xl:text-[10px] sm:text-[17px] xxl:text-[10px] xxxl:text-[11px]">Physician</h3>
            <h3 className="xl:text-[10px] sm:text-[17px] xxl:text-[10px] xxxl:text-[11px]">{physicianName}</h3>
        </div>
    );
};
export default Doctor;