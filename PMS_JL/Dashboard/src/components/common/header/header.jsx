import { Fragment, useEffect, useState } from "react";

import { Link } from "react-router-dom";
import store from "../../../redux/store";
import { connect } from "react-redux";
import { ThemeChanger } from "../../../redux/action";

import medinfraslogo from "../../../assets/images/brand-logos/medinfras_logo.png";
import ToggleAppearance from "../toggleappearance/toggleappearance";
import LoginUser from "../loginuser/loginuser";

const Header = ({ local_variable, ThemeChanger }) => {
  const [fullScreen, setFullScreen] = useState(false);
  const toggleFullScreen = () => {
    const elem = document.documentElement;
    if (!document.fullscreenElement) {
      elem.requestFullscreen().then(() => setFullScreen(true));
    } else {
      document.exitFullscreen().then(() => setFullScreen(false));
    }
  };
  const handleFullscreenChange = () => {
    setFullScreen(!!document.fullscreenElement);
  };

  useEffect(() => {
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  return (
    <Fragment>
      <header className="app-header">
        <nav className="main-header !h-[3.75rem]" aria-label="Global">
          <div className="main-header-container ps-[0.725rem] pe-[1rem]">
            <h3 className="text-lg font-bold mt-4">
              Asclepius PMS Dashboard | Jacksonciek
            </h3>
            <div className="header-content-left">
              <div className="header-element">
                <div className="horizontal-logo">
                  <a
                    href={`${import.meta.env.BASE_URL}dashboards/icumonitor/`}
                    className="header-logo"
                  >
                    <img
                      src={medinfraslogo}
                      alt="logo"
                      className="desktop-logo"
                    />
                    <img
                      src={medinfraslogo}
                      alt="logo"
                      className="toggle-logo"
                    />
                    <img
                      src={medinfraslogo}
                      alt="logo"
                      className="desktop-dark"
                    />
                    <img
                      src={medinfraslogo}
                      alt="logo"
                      className="toggle-dark"
                    />
                    <img
                      src={medinfraslogo}
                      alt="logo"
                      className="desktop-white"
                    />
                    <img
                      src={medinfraslogo}
                      alt="logo"
                      className="toggle-white"
                    />
                  </a>
                </div>
              </div>
            </div>

            <div className="header-content-right">
              <ToggleAppearance
                local_variable={local_variable}
                ThemeChanger={ThemeChanger}
              />
              <div className="header-element header-fullscreen py-[1rem] md:px-[0.65rem] px-2">
                <Link
                  to="#"
                  aria-label="anchor"
                  onClick={toggleFullScreen}
                  className="inline-flex flex-shrink-0 justify-center items-center gap-2 !rounded-full font-medium dark:hover:bg-black/20 dark:text-[#8c9097] dark:text-white/50 dark:hover:text-white dark:focus:ring-white/10 dark:focus:ring-offset-white/10"
                >
                  {fullScreen ? (
                    <i className="bx bx-exit-fullscreen full-screen-close header-link-icon"></i>
                  ) : (
                    <i className="bx bx-fullscreen full-screen-open header-link-icon"></i>
                  )}
                </Link>
              </div>
              <LoginUser />
            </div>
          </div>
        </nav>
      </header>
    </Fragment>
  );
};
const mapStateToProps = (state) => ({
  local_variable: state,
});
export default connect(mapStateToProps, { ThemeChanger })(Header);
