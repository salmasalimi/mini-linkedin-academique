import SidebarLeft from "./SidebarLeft";
import SidebarEnseignant from "./SidebarEnseignant";

const Sidebar = ({ currentUser }) => {
    if (currentUser?.role === "ROLE_ENSEIGNANT") {
        return <SidebarEnseignant currentUser={currentUser} />;
    }

    return <SidebarLeft currentUser={currentUser} />;
};

export default Sidebar;