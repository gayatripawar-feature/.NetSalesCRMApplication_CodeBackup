
import { toast } from "react-toastify";
import React, { useState, useCallback, useRef, useEffect } from "react";
import {
    FaBars, FaTachometerAlt, FaUserShield, FaCode, FaChartLine, FaCogs, FaSignOutAlt, FaUsers, FaUserCheck, FaHome,
    FaFileAlt, FaFileSignature, FaStamp, FaDraftingCompass, FaBell, FaInfoCircle, FaBuilding, FaFileInvoiceDollar, FaBullhorn, FaUserTie,
    FaLandmark, FaCalendarAlt, FaPeopleArrows
} from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import { Outlet, Link, NavLink } from "react-router-dom";
import { FaClipboardList, FaCalendarCheck, FaRegHandshake, FaRegClock, FaTasks, FaRegTimesCircle, FaClipboard, FaRegEdit } from "react-icons/fa";
import { FaMoneyBillWave, FaParking, FaChartBar } from "react-icons/fa";
import { useSession } from "./SessionContext";
import {baseURL_LOGOUT} from "./BaseCommunication/constants";

// Role mapping: Maps group names to roles with priority order
// Higher priority roles (admin) override lower priority roles (sales)
const ROLE_PRIORITY = {
    "admin": 4,
    "developer": 3,
    "crm": 2,
    "sales": 1,
    "receptionist": 0,
};

const GROUP_TO_ROLE = {
    "grp-rems-admin": "admin",
    "grp-rems-developer": "developer",
    "grp-rems-sales": "sales",
    "grp-rems-crm": "crm",
    "grp-sales-receptionist": "receptionist",
};

const ALWAYS_OPEN_MODULES = ["Admin", "Developer", "Sales", "CRM", "Receptionist"];

/**
 * Map user's groups to an ordered list of roles (highest priority first).
 * Example: ["grp-rems-developer", "grp-rems-sales"] -> ["developer","sales"]
 */
const getUserRolesFromGroups = (groups) => {
    if (!groups || groups.length === 0) return ["sales"];

    const mapped = groups
        .map((g) => GROUP_TO_ROLE[g.toLowerCase()])
        .filter(Boolean);

    if (mapped.length === 0) return ["sales"];

    // de-duplicate while preserving order
    const unique = Array.from(new Set(mapped));

    // sort by priority (highest first)
    unique.sort((a, b) => (ROLE_PRIORITY[b] || 0) - (ROLE_PRIORITY[a] || 0));

    return unique;
};

const Dashboard = () => {
    const { authenticated, name, id, roles, groups } = useSession(); const location = useLocation();
    const [searchQuery, setSearchQuery] = useState("");
    const [query, setQuery] = useState("");
    const recognitionRef = useRef(null);
    const [listening, setListening] = useState(false);
    const [results, setResults] = useState([]);
    const [collapsed, setCollapsed] = useState(() => {
        return window.innerWidth <= 768;
    });
    // Initialize sections - Sales and CRM open by default, Admin and Developer closed
    const [sections, setSections] = useState(() => {
        const hasReceptionist = (groups || [])
            .map((g) => GROUP_TO_ROLE[g.toLowerCase()])
            .includes("receptionist");
        return {
            admin: false,
            developer: false,
            sales: true,
            crm: true,
            receptionist: hasReceptionist,
        };
    });
    const [showVoiceRecognition, setShowVoiceRecognition] = useState(false);
    const navigate = useNavigate();
    useEffect(() => {
        // Section states initialized
    }, []);

    const toggleSidebar = useCallback(() => {
        if (window.innerWidth > 768) {
            setCollapsed((prev) => !prev);
        } else {
            setCollapsed(true);
        }
    }, []);

    const handleLogout = () => {
        const form = document.createElement("form");
        form.method = "POST";
        form.action = baseURL_LOGOUT;
        document.body.appendChild(form);
        form.submit();
    };

    // Build search data and voice commands with memoization
    const buildSearchData = useCallback((allowedMenus) => {
        const searchList = [];
        allowedMenus.forEach((menu) => {
            if (menu.subItems) {
                menu.subItems.forEach((item) => {
                    searchList.push({
                        label: item.label,
                        value: item.to,
                    });
                });
            }
        });
        return searchList;
    }, []);

    const buildAllVoiceCommands = useCallback((rolePermissions) => {
        const commands = {};
        Object.values(rolePermissions).forEach((menus) => {
            menus.forEach((menu) => {
                if (menu.subItems) {
                    menu.subItems.forEach((item) => {
                        const command = item.label.toLowerCase();
                        commands[command] = item.to;
                    });
                }
            });
        });
        return commands;
    }, []);

    const buildVoiceCommands = useCallback((allowedMenus) => {
        const commands = {};
        allowedMenus.forEach((menu) => {
            if (menu.subItems) {
                menu.subItems.forEach((item) => {
                    const command = item.label.toLowerCase();
                    commands[command] = item.to;
                });
            }
        });
        return commands;
    }, []);

    // Menu configurations by role
    const allMenus = {
        admin: [
            {
                label: "Admin", icon: <FaUserShield />,
                subItems: [
                    { to: "/dashboard/admin/salesperson", icon: <FaUserTie />, label: "Sales Person" }
                ],
            }],
        developer: [{
            label: "Developer", icon: <FaCode />,
            subItems: [
                { to: "/dashboard/developer/sharespace", icon: <FaCode />, label: "Share Space" },
                { to: "/dashboard/developer/basicinfo", icon: <FaInfoCircle />, label: "Basic Information" },
                { to: "/dashboard/developer/costsheet", icon: <FaFileInvoiceDollar />, label: "Cost Sheet Details" },
                { to: "/dashboard/developer/salesmis", icon: <FaChartLine />, label: "Sales MIS" },
                { to: "/dashboard/developer/marketing", icon: <FaBullhorn />, label: "Marketing" },
            ],
        }],
        receptionist: [
            {
                label: "Receptionist", icon: <FaChartLine />,
                subItems: [
                    { to: "/dashboard/sales/leads", icon: <FaClipboardList />, label: "Leads" },

                ],
            },
        ],


        sales: [
            {
                label: "Sales", icon: <FaChartLine />,
                subItems: [
                    { to: "/dashboard/sales/projectinventory", icon: <FaBuilding />, label: "Project Inventory" },
                    { to: "/dashboard/sales/salesdashboard", icon: <FaTachometerAlt />, label: "Dashboard" },
                    { to: "/dashboard/sales/salescalander", icon: <FaCalendarAlt />, label: "Calendar" },
                    { to: "/dashboard/sales/sharespace", icon: <FaPeopleArrows />, label: "Share Space" },
                    { to: "/dashboard/sales/sharedbydeveloper", icon: <FaUsers />, label: "Shared By Developer" },
                    { to: "/dashboard/sales/leadsfollowup", icon: <FaCalendarCheck />, label: "Leads Follow Up" },
                    { to: "/dashboard/sales/firstvisits", icon: <FaRegHandshake />, label: " Visit" },
                    { to: "/dashboard/sales/salestemplates", icon: <FaClipboard />, label: "Templates" },
                    { to: "/dashboard/sales/booking/bookingform", icon: <FaRegEdit />, label: "Bookings" },
                    { to: "/dashboard/sales/channelpartner", icon: <FaUserTie />, label: "Channel Partner" },
                ],
            },
        ],
        crm: [
            {
                label: "CRM",
                icon: <FaCogs />,
                subItems: [
                    { to: "/dashboard/crm/bankerdetails", icon: <FaLandmark />, label: "Banker Details" },
                    { to: "/dashboard/crm/HomeLoan", icon: <FaHome />, label: "Home Loan Applicability" },
                    { to: "/dashboard/crm/crm", icon: <FaUserCheck />, label: "CRM" },
                    { to: "/dashboard/crm/OCR", icon: <FaFileAlt />, label: "OCR Collection" },
                    { to: "/dashboard/crm/Agreement", icon: <FaFileSignature />, label: "Agreement" },
                    { to: "/dashboard/crm/registration", icon: <FaStamp />, label: "Registration" },
                    { to: "/dashboard/crm/Architect", icon: <FaDraftingCompass />, label: "Engineer & Architect Letter" },
                    { to: "/dashboard/crm/Demand", icon: <FaBell />, label: "Demand Raised" },
                    { to: "/dashboard/crm/dailycollection", icon: <FaMoneyBillWave />, label: "Daily Collection" },
                    { to: "/dashboard/crm/flatallotmentreport", icon: <FaHome />, label: "Flat Allotement Report" },
                    { to: "/dashboard/crm/parkingreport", icon: <FaParking />, label: "Parking Report" },
                    { to: "/dashboard/crm/misreport", icon: <FaChartBar />, label: "MIS Report" }
                ],
            },
        ],

    };

    // Determine user's roles from groups (can be multiple) and compute menus accordingly
    const userRoles = roles && roles.length ? roles.map(r => r.toLowerCase().replace("receiptionist", "receptionist")) :
        getUserRolesFromGroups(groups);
    const isModuleAlwaysOpen = useCallback((label) =>
        ALWAYS_OPEN_MODULES.includes(label),
        []
    );

    // Toggle section - allow users to collapse/expand
    const toggleSection = useCallback(
        (section) => {
            setSections((prev) => ({
                ...prev,
                [section]: !prev[section],
            }));
        },
        []
    );

    // Merge menus for all roles the user has. Deduplicate modules by label and subItems by `to`.
    const roleMenus = (() => {
        const roles = (userRoles && userRoles.length) ? userRoles : ["sales"];
        const merged = [];
        const labelMap = new Map();

        roles.forEach((role) => {
            const menus = allMenus[role] || [];
            menus.forEach((menu) => {
                const existing = labelMap.get(menu.label);
                if (!existing) {
                    const copy = { ...menu, subItems: menu.subItems ? [...menu.subItems] : [] };
                    labelMap.set(copy.label, copy);
                    merged.push(copy);
                } else {
                    const existingTo = new Set(existing.subItems.map((si) => si.to));
                    (menu.subItems || []).forEach((si) => {
                        if (!existingTo.has(si.to)) {
                            existing.subItems.push(si);
                            existingTo.add(si.to);
                        }
                    });
                }
            });
        });

        return merged;
    })();

    // Initialize search data and voice commands
    const moduleData = buildSearchData(roleMenus);
    const allCommandRoutes = buildAllVoiceCommands(allMenus);
    const commandRoutes = buildVoiceCommands(roleMenus);

    // Search functionality
    const handleSearch = (event) => {
        const searchTerm = event.target.value.toLowerCase();
        setQuery(searchTerm);
        if (searchTerm) {
            const filteredResults = moduleData.filter((item) =>
                item.label.toLowerCase().includes(searchTerm)
            );
            setResults(filteredResults);
        } else {
            setResults([]);
        }
    };

    const handleRedirect = (path) => {
        navigate(path);
        setQuery("");
        setResults([]);
    };

    // Voice recognition functionality
    useEffect(() => {
        if (
            !recognitionRef.current &&
            ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)
        ) {
            recognitionRef.current = new (window.SpeechRecognition ||
                window.webkitSpeechRecognition)();
            const recognition = recognitionRef.current;
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = "en-US";
            recognition.onstart = () => {
                setListening(true);
            };
            recognition.onend = () => {
                setListening(false);
            };
            recognition.onresult = (event) => {
                let command = event.results[0][0].transcript.trim().toLowerCase();
                let matchedPath = null;
                for (const key in allCommandRoutes) {
                    if (command.includes(key)) {
                        matchedPath = allCommandRoutes[key];
                        break;
                    }
                }
                if (!matchedPath) {
                    toast.error("❓ Command not recognized");
                    speak("Command not recognized");
                    return;
                }
                const hasAccess = moduleData.some(
                    (item) => item.value.toLowerCase() === matchedPath.toLowerCase()
                );
                if (hasAccess) {
                    speak(`Redirecting to ${command}`, () => {
                        handleRedirect(matchedPath);
                    });
                } else {
                    toast.error(" You don't have access to this module");
                    speak("You don't have access to this module");
                }
                setTimeout(() => {
                    setListening(false);
                }, 1000);
            };
            recognition.onerror = () => {
                setListening(false);
            };
        }
    }, [allCommandRoutes, moduleData]);

    const speak = (message, callback) => {
        const speech = new SpeechSynthesisUtterance(message);
        speech.lang = "en-US";
        speech.rate = 1;
        speech.onstart = () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
        speech.onend = () => {
            if (callback) {
                callback();
            } else {
                if (!listening) {
                    setTimeout(() => startListening(), 500);
                }
            }
        };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(speech);
    };

    const startListening = () => {
        if (recognitionRef.current && !listening) {
            recognitionRef.current.start();
        }
    };

    useEffect(() => {
        // Dashboard mounted and initialized
    }, []);



    const getUserInitials = (fullName) => {
        if (!fullName) return "";

        const parts = fullName.trim().split(" ");
        let initials = parts[0][0]; // First letter of first name

        if (parts.length > 1) {
            initials += parts[parts.length - 1][0]; // Last letter of last name
        }

        return initials.toUpperCase();
    };



    return (
        <div className="d-flex flex-column vh-100 ">
            <div className="d-flex w-100">
                <div
                    className="p-3 d-flex flex-column"
                    style={{
                        width: collapsed ? "80px" : "250px",
                        height: "100vh",
                        transition: "width 0.3s",
                        flexShrink: 0,
                        background: "#ffffff",
                        borderRight: "1px solid #e0e0e0",
                        overflowY: "auto",
                        scrollbarWidth: "thin",
                        scrollbarColor: "#ccc #f5f5f5",
                        position: "relative",
                    }}
                // onMouseEnter={() => {
                //     if (window.innerWidth > 768) {
                //         setCollapsed(false);
                //     }
                // }}
                // onMouseLeave={() => {
                //     if (window.innerWidth > 768) {
                //         setCollapsed(true);
                //     }
                // }}
                >
                    {/* User Profile Section */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            padding: "12px 8px",
                            marginBottom: "16px",
                            borderRadius: "8px",
                            background: "#f5f5f5",
                            borderBottom: "1px solid #e0e0e0",
                        }}
                    >
                        <div
                            style={{
                                width: "40px",
                                height: "40px",
                                borderRadius: "50%",
                                background: "#7C1034",
                                color: "white",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: "bold",
                                fontSize: "14px",
                                flexShrink: 0,
                            }}
                        >
                            {getUserInitials(name)}
                        </div>
                        {!collapsed && (
                            <div style={{ marginLeft: "12px", overflow: "hidden" }}>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: "0.85rem",
                                        fontWeight: "600",
                                        color: "#333",
                                        whiteSpace: "nowrap",
                                        overflow: "text-overflow",
                                        textOverflow: "ellipsis",
                                    }}
                                >
                                    {name}
                                </p>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: "0.75rem",
                                        color: "#999",
                                        whiteSpace: "nowrap",
                                        overflow: "text-overflow",
                                        textOverflow: "ellipsis",
                                    }}
                                >
                                    {groups && groups.length > 0 ? groups[0].replace("grp-", "").replace("-", " ") : "User"}
                                </p>
                            </div>
                        )}
                    </div>

                    <ul className="nav flex-column">
                        {roleMenus.map((menu, idx) => {
                            const alwaysOpen = isModuleAlwaysOpen(menu.label);

                            return (
                                <SidebarDropdown
                                    key={idx}
                                    label={menu.label}
                                    icon={menu.icon}
                                    collapsed={collapsed}
                                    isOpen={sections[menu.label]}
                                    toggleOpen={() => toggleSection(menu.label)}
                                    subItems={menu.subItems}
                                    alwaysOpen={alwaysOpen}
                                />
                            );
                        })}
                    </ul>
                    <div style={{ marginTop: "auto", marginBottom: "50px" }}>
                        <button
                            className="btn w-100 d-flex align-items-center justify-content-center"
                            onClick={handleLogout}
                            style={{ background: "", border: "1px solid #7C1034", color: "#7C1034", fontWeight: "500" }}
                        >
                            <FaSignOutAlt className="me-2" />
                            {!collapsed && "Log out"}
                        </button>
                    </div>
                </div>
                <div
                    className="main-content flex-grow-1 p-3 "
                    style={{
                        paddingLeft: collapsed ? "80px" : "250px",
                        transition: "margin-left 0.3s ease-in-out",
                        width: collapsed ? "calc(100% - 80px)" : "calc(100% - 250px)",
                        background: "#fff",
                        minHeight: "100vh",
                        borderRadius: "10px",
                        boxShadow: "0 0 10px rgba(0, 0, 0, 0.1)",
                    }}
                >
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

const SidebarItem = React.memo(({ to, icon, label, collapsed }) => (
    <li className="nav-item">
        <NavLink
            to={to}
            end
            className={({ isActive }) =>
                `nav-link d-flex align-items-center ${isActive ? "active-tab" : ""
                }`
            }
            style={({ isActive }) => ({
                background: isActive ? "#f5f5f5" : "transparent",
                color: isActive ? "#7C1034" : "#333",
                borderLeft: isActive ? "4px solid #7C1034" : "4px solid transparent",
                borderRadius: "0px",
                padding: "10px 8px 10px 12px",
                fontSize: "0.9rem",
                transition: "all 0.2s ease",
            })}
        >
            {icon}
            {!collapsed && <span className="ms-2">{label}</span>}
        </NavLink>
    </li>
), (prev, next) => {
    // Custom comparison for better memoization
    return prev.to === next.to &&
        prev.label === next.label &&
        prev.collapsed === next.collapsed;
});

const SidebarDropdown = React.memo(
    ({ label, icon, collapsed, isOpen, toggleOpen, subItems, alwaysOpen }) => {
        const [showMenu, setShowMenu] = useState(false);
        const itemRef = useRef(null);
        const [menuPos, setMenuPos] = useState({ top: 0 });
        const location = useLocation();

        // Determine if screen is mobile/tablet
        const isMobileOrTablet = window.innerWidth <= 992;

        // For Sales and CRM modules, they should always be open when not collapsed
        const shouldShowSubmenu = !collapsed && (alwaysOpen || isOpen);

        const handleClick = useCallback(() => {
            if (!collapsed && !alwaysOpen) {
                // Only allow toggling for non-alwaysOpen sections (Admin, Developer)
                toggleOpen();
            } else if (isMobileOrTablet) {
                const rect = itemRef.current.getBoundingClientRect();
                setMenuPos({ top: rect.top });
                setShowMenu((prev) => !prev);
            }
        }, [collapsed, alwaysOpen, toggleOpen, isMobileOrTablet]);

        // Close floating menu when clicking outside
        useEffect(() => {
            const handleOutsideClick = (e) => {
                if (itemRef.current && !itemRef.current.contains(e.target)) {
                    setShowMenu(false);
                }
            };
            if (showMenu && isMobileOrTablet) {
                document.addEventListener("mousedown", handleOutsideClick);
            }
            return () =>
                document.removeEventListener("mousedown", handleOutsideClick);
        }, [showMenu, isMobileOrTablet]);

        return (
            <li className="nav-item mb-2 position-relative" ref={itemRef}>
                <div
                    className="nav-link d-flex align-items-center"
                    style={{
                        cursor: alwaysOpen && !collapsed ? "default" : "pointer",
                        color: "#333",
                        background: isOpen && !alwaysOpen ? "#f5f5f5" : "transparent",
                        borderRadius: "4px",
                        padding: "10px 8px",
                        fontWeight: "500",
                        transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                        if (!isOpen) e.currentTarget.style.background = "#f9f9f9";
                    }}
                    onMouseLeave={(e) => {
                        if (!isOpen) e.currentTarget.style.background = "transparent";
                    }}
                    onClick={handleClick}
                >
                    {icon}
                    {!collapsed && <span className="ms-2">{label}</span>}
                    {!alwaysOpen && collapsed && <span className="ms-auto" style={{ fontSize: "0.8rem" }}>&#9662;</span>}
                    {!alwaysOpen && !collapsed && (
                        <span className="ms-auto" style={{ fontSize: "0.8rem", color: "#999" }}>{isOpen ? "▲" : "▼"}</span>
                    )}
                </div>

                {/* Inline submenu for expanded sidebar */}
                {shouldShowSubmenu && (
                    <ul className="nav flex-column ps-3">
                        {subItems.map((item, idx) => (
                            <SidebarItem
                                key={idx}
                                to={item.to}
                                icon={item.icon}
                                label={item.label}
                                collapsed={collapsed}
                            />
                        ))}
                    </ul>
                )}

                {/* Floating submenu for mobile/tablet only */}
                {collapsed && showMenu && isMobileOrTablet && (
                    <ul
                        className="list-group position-fixed shadow"
                        style={{
                            minWidth: "200px",
                            zIndex: 9999,
                            left: "80px",
                            top: menuPos.top,
                            background: "white",
                            border: "1px solid #e0e0e0",
                        }}
                    >
                        <li className="list-group-item fw-bold" style={{ background: "#f5f5f5", borderBottom: "1px solid #e0e0e0", color: "#333" }}>{label}</li>
                        {subItems.map((item, idx) => (
                            <li key={idx} className="list-group-item p-2" style={{ borderBottom: "1px solid #f0f0f0" }}>
                                <NavLink
                                    to={item.to}
                                    className="text-decoration-none d-flex align-items-center"
                                    style={{ color: "#333" }}
                                    onClick={() => setShowMenu(false)}
                                >
                                    {item.icon}
                                    <span className="ms-2">{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                )}
            </li>
        );
    },
    (prev, next) => {
        // Custom comparison for better memoization
        return (
            prev.label === next.label &&
            prev.collapsed === next.collapsed &&
            prev.isOpen === next.isOpen &&
            prev.alwaysOpen === next.alwaysOpen &&
            prev.subItems === next.subItems
        );
    }
);

export default Dashboard;
