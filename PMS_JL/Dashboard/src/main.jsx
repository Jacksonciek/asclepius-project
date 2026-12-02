import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import "./index.scss";
import App from "./pages/App.jsx";
import ScrollToTop from "./components/ui/scrolltotop.jsx";

import Icumonitor from "./container/dashboards/icumonitor/icumonitor.jsx";
import SmartPump from "./container/dashboards/smartpump/smartpump.jsx";
import DemoChrome from "./components/demo/DemoChrome.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
   <React.Fragment>
      <BrowserRouter>
         <React.Suspense>
            <ScrollToTop />
            <DemoChrome />
            <Routes>
               <Route path={`${import.meta.env.BASE_URL}`} element={<App />}>
                  <Route
                     path={`${import.meta.env.BASE_URL}dashboards/icumonitor`}
                     element={<Icumonitor />}
                  />
               </Route>
               <Route
                  path={`${import.meta.env.BASE_URL}dashboards/smart-pump`}
                  element={<SmartPump />}
               />
               <Route path="*" element={<Navigate to="/dashboards/icumonitor" replace />} />
            </Routes>
         </React.Suspense>
      </BrowserRouter>
   </React.Fragment>
);