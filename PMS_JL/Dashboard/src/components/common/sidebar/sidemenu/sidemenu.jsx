export const MENUITEMS = [
   {
      menutitle: 'MAIN',
   },
   {
      icon: (<i className="side-menu__icon bx bx-home"></i>),
      type: 'sub',
      Name: '',
      active: false,
      selected: false,
      dirchange: false,
      title: 'Dashboards',
      badge: '',
      badgetxt: '12',
      class: 'badge !bg-warning/10 !text-warning !py-[0.25rem] !px-[0.45rem] !text-[0.75em] ms-2',
      children: [
         { 
            path: `${import.meta.env.BASE_URL}dashboards/icumonitor`, 
            type: 'link', 
            active: false, 
            selected: false, 
            dirchange: false, 
            title: 'ICU Monitor' 
         },
         { 
            path: `${import.meta.env.BASE_URL}dashboards/smart-pump`, 
            type: 'link', 
            active: false, 
            selected: false, 
            dirchange: false, 
            title: 'Smart Pump Display' 
         }
      ]
   },

];
