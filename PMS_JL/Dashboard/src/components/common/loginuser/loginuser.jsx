import { Fragment } from 'react';
import { Link } from 'react-router-dom';

import face00 from "../../../assets/images/faces/00.png";

const LoginUser = () => {
   return (
      <Fragment>
         <div className="header-element md:!px-[0.65rem] px-2 hs-dropdown !items-center ti-dropdown [--placement:bottom-left]">

            <button id="dropdown-profile" type="button"
               className="hs-dropdown-toggle ti-dropdown-toggle !gap-2 !p-0 flex-shrink-0 sm:me-2 me-0 !rounded-full !shadow-none text-xs align-middle !border-0 !shadow-transparent ">
               <img className="inline-block rounded-full " src={face00} width="32" height="32" alt="Image Description" />
            </button>
         </div>
      </Fragment>
   );
}

export default LoginUser;