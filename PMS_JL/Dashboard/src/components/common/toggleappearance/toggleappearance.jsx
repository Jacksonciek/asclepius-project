import { Link } from "react-router-dom";
import { connect } from "react-redux";
//import { useSelector, useDispatch } from "react-redux"; // Import Redux hooks
import { ThemeChanger } from "../../../redux/action"; // Import action

const ToggleAppearance = ({ local_variable, ThemeChanger }) => {
  //const local_variable = useSelector((state) => state.local_variable); // Access global state
  //const dispatch = useDispatch(); // Redux dispatch

  const toggleAppearance = () => {
      ThemeChanger({
        ...local_variable,
        class: local_variable.class === "dark" ? "light" : "dark",
        dataHeaderStyles: local_variable.class === "dark" ? "light" : "dark",
        dataMenuStyles:
          local_variable.dataNavLayout === "horizontal"
            ? local_variable.class === "dark"
              ? "light"
              : "dark"
            : "dark",
      });

console.log("LOCAL VARIABLE (toggleappearance.jsx):", local_variable);
console.log("STORE (toggleappearance.jsx):", store.getState());

    const theme = JSON.parse(localStorage.getItem("theme"));
    //const theme = store.getState();

    if (theme.class !== "dark") {
        ThemeChanger({
          ...theme,
          bodyBg: "",
          Light: "",
          darkBg: "",
          inputBorder: "",
        });
      localStorage.setItem("ynexlighttheme", "light");
      localStorage.removeItem("ynexdarktheme");
      localStorage.removeItem("ynexMenu");
      localStorage.removeItem("ynexHeader");
    } else {
      localStorage.setItem("ynexdarktheme", "dark");
      localStorage.removeItem("ynexlighttheme");
      localStorage.removeItem("ynexMenu");
      localStorage.removeItem("ynexHeader");
    }
  };

  return (
    <div
      className="header-element header-theme-mode hidden !items-center sm:block !py-[1rem] md:!px-[0.65rem] px-2"
      onClick={toggleAppearance}
    >
      <Link
        aria-label="anchor"
        className="hs-dark-mode-active:hidden flex hs-dark-mode group flex-shrink-0 
                justify-center items-center gap-2 rounded-full font-medium transition-all 
                text-xs dark:bg-bgdark dark:hover:bg-black/20 dark:text-[#8c9097]
                 dark:text-white/50 dark:hover:text-white dark:focus:ring-white/10
                  dark:focus:ring-offset-white/10"
        to="#"
        data-hs-theme-click-value="dark"
      >
        <i className="bx bx-moon header-link-icon"></i>
      </Link>
      <Link
        aria-label="anchor"
        className="hs-dark-mode-active:flex hidden hs-dark-mode group flex-shrink-0 
             justify-center items-center gap-2 rounded-full font-medium 
             text-defaulttextcolor transition-all text-xs dark:bg-bodybg 
             dark:bg-bgdark dark:hover:bg-black/20 dark:text-[#8c9097]
              dark:text-white/50 dark:hover:text-white dark:focus:ring-white/10
               dark:focus:ring-offset-white/10"
        to="#"
        data-hs-theme-click-value="light"
      >
        <i className="bx bx-sun header-link-icon"></i>
      </Link>
    </div>
  );
};

const mapStateToProps = (state) => ({
   local_variable: state,
});

export default connect(mapStateToProps, { ThemeChanger })(ToggleAppearance);