import React from "react";
import { motion } from "framer-motion";

const HeartBeatMonitor = () => {
  const pathVariants = {
    hidden: {
      pathLength: 0,
      opacity: 0,
    },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        duration: 1,
        ease: "easeOut",
        repeat: Infinity,
        repeatType: "loop",
      },
    },
    static: {
      pathLength: 1,
      opacity: 1,
      transition: {
        duration: 0, // Durasi 0 untuk tetap
      },
    },
  };

  return (
    <div
      style={{
        width: "60%",
        height: "60px",
        backgroundColor: "transparent",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1000 200"
        style={{ width: "100%", height: "100%", overflow: "visible" }}
        initial="hidden"
        animate="visible"
        onAnimationComplete={() => {
          // Setelah animasi selesai, pindah ke status statis
          setTimeout(() => {
            // Ganti ke status 'static' untuk menjaga garis tetap terlihat
            pathVariants.static;
          }, 500); // Menunggu selama 500ms untuk memastikan transisi selesai
        }}
      >
        <motion.path
          d="
              M0 100 
              L50 100 
              L100 100 
              L150 100 
              L250 100 
              L270 10
              L300 180 
              L320 100 
              L400 100 
              L450 100 
              L500 100 
              L600 100 
              L630 10 
              L650 180 
              L680 100 
              L750 100 
              L800 100
              "
          fill="transparent"
          stroke="lime"
          strokeWidth="4"
          strokeLinecap="round"
          variants={pathVariants}
          initial="hidden"
          animate="visible"
        />
      </motion.svg>
    </div>
  );
};

export default HeartBeatMonitor;
