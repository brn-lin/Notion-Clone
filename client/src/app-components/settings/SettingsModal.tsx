import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

import { FiSearch } from "react-icons/fi";
import { PiUserCircle } from "react-icons/pi";
import { PiSlidersHorizontal } from "react-icons/pi";
import { TbBell } from "react-icons/tb";
import { MdMailOutline } from "react-icons/md";
import { BsArrowUpCircleFill } from "react-icons/bs";
import { GoGear } from "react-icons/go";
import { GoInbox } from "react-icons/go";
import { IoPeopleOutline } from "react-icons/io5";
import { PiSidebarSimple } from "react-icons/pi";
import { PiArrowLineDown } from "react-icons/pi";
import { MdOutlineLibraryBooks } from "react-icons/md";
import { HiOutlineSquares2X2 } from "react-icons/hi2";
import { GoGlobe } from "react-icons/go";
import { VscSmiley } from "react-icons/vsc";
import { PiBracketsCurly } from "react-icons/pi";

import AccountSettings from "./AccountSettings";
import GeneralSettings from "./GeneralSettings";
import "./SettingsModal.css";

type SettingsModalProps = {
  onClose: () => void;
  onRenameWorkspace: (newName: string) => Promise<void>;
  onDeleteWorkspace: () => Promise<void>;
};

type SettingsPage = "account" | "general";

function SettingsModal({
  onClose,
  onRenameWorkspace,
  onDeleteWorkspace,
}: SettingsModalProps) {
  const { user } = useAuth();

  const [activePage, setActivePage] = useState<SettingsPage>("account");

  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        {/* Settings sidebar */}
        <div className="settings-modal__sidebar">
          {/* Search input container */}
          <div className="settings-modal__sidebar-search-container">
            <button className="settings-modal__sidebar-search-button">
              <FiSearch className="settings-modal__sidebar-search-button-icon" />
            </button>
            <input
              className="settings-modal__sidebar-search-input"
              type="text"
              placeholder="Search settings"
            />
          </div>

          {/* Scrollable navigation container */}
          <div className="settings-modal__sidebar-navigation">
            <section className="settings-modal__sidebar-section">
              <h3>Account</h3>

              <button
                className={activePage === "account" ? "active" : ""}
                onClick={() => setActivePage("account")}
              >
                <PiUserCircle className="settings-modal__sidebar-section-button-icon" />
                {user?.username ?? "Username"}
              </button>
              <button>
                <PiSlidersHorizontal className="settings-modal__sidebar-section-button-icon" />
                Preferences
              </button>
              <button>
                <TbBell className="settings-modal__sidebar-section-button-icon" />
                Notifications
              </button>
              <button>
                <MdMailOutline className="settings-modal__sidebar-section-button-icon" />
                Mail & Calendar
              </button>
              <button className="settings-modal__sidebar-section-upgrade-button">
                <BsArrowUpCircleFill className="settings-modal__sidebar-section-button-icon" />
                Upgrade plan
              </button>
            </section>

            <section className="settings-modal__sidebar-section">
              <h3>Workspace</h3>

              <button
                className={activePage === "general" ? "active" : ""}
                onClick={() => setActivePage("general")}
              >
                <GoGear className="settings-modal__sidebar-section-button-icon" />
                General
              </button>
              <button>
                <GoInbox className="settings-modal__sidebar-section-button-icon" />
                Requests
              </button>
              <button>
                <IoPeopleOutline className="settings-modal__sidebar-section-button-icon" />
                People
              </button>
              <button>
                <PiSidebarSimple className="settings-modal__sidebar-section-button-icon" />
                Sidebar
              </button>
              <button>
                <PiArrowLineDown className="settings-modal__sidebar-section-button-icon" />
                Import
              </button>
            </section>

            <section className="settings-modal__sidebar-section">
              <h3>Features</h3>

              <button>
                <MdOutlineLibraryBooks className="settings-modal__sidebar-section-button-icon" />
                Meeting notes
              </button>
              <button>
                <HiOutlineSquares2X2 className="settings-modal__sidebar-section-button-icon" />
                Connections
              </button>
              <button>
                <GoGlobe className="settings-modal__sidebar-section-button-icon" />
                Public pages
              </button>
              <button>
                <VscSmiley className="settings-modal__sidebar-section-button-icon" />
                Emoji
              </button>
              <button>
                <PiBracketsCurly className="settings-modal__sidebar-section-button-icon" />
                Developer
              </button>
            </section>
          </div>
        </div>

        {/* Main content */}
        <div className="settings-modal__main">
          <button
            className="settings-modal__close-button"
            onClick={onClose}
            aria-label="Close settings"
          >
            &times;
          </button>

          {activePage === "account" && <AccountSettings />}

          {activePage === "general" && (
            <GeneralSettings
              onRenameWorkspace={onRenameWorkspace}
              onDeleteWorkspace={onDeleteWorkspace}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
