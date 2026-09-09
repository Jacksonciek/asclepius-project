import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import "./index.scss";
import App from "./pages/App.jsx";
import ScrollToTop from "./components/ui/scrolltotop.jsx";

import Icumonitor from "./container/dashboards/icumonitor/icumonitor.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
   <React.Fragment>
      <BrowserRouter>
         <React.Suspense>
            <ScrollToTop />
            <Routes>
               <Route path={`${import.meta.env.BASE_URL}`} element={<App />}>
                  <Route
                     path={`${import.meta.env.BASE_URL}dashboards/icumonitor`}
                     element={<Icumonitor />}
                  />
               </Route>
            </Routes>
         </React.Suspense>
      </BrowserRouter>
   </React.Fragment>
);