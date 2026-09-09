import React, { useRef, useState } from 'react';

const Showcode = ({ title, code, children, customCardClass, customCardHeaderClass, customCardBodyClass, customCardFooterClass }) => {
  const [showCode, setShowCode] = useState(false);
  const randomValueRef = useRef(`reference${Math.ceil(Math.random() * 999)}`);

  const toggleCode = () => {
    setShowCode(!showCode);
  };


  return (
    <div className={`box ${customCardHeaderClass}`}>
      <div className={`justify-between`}>
        <div className="font-extrabold text-center text-[#FE5D15] uppercase text-[14px]" dangerouslySetInnerHTML={{ __html: title }}></div>
      </div>
      <div ref={randomValueRef} className={`box-body ${customCardBodyClass}`} style={{ display: showCode ? 'none' : '' }}>
        {React.Children.map(children, child => React.cloneElement(child))}
      </div>
    </div>
  );

};

export default Showcode;



