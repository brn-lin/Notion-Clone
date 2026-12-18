import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";

import { PiUserCircleThin } from "react-icons/pi";

import "./AccountSettings.css";

function AccountSettings() {
  const { user } = useAuth();

  const [newUsername, setNewUsername] = useState(user?.username ?? "");

  useEffect(() => {
    if (user) {
      setNewUsername(user.username ?? "");
    }
  }, [user]);

  return (
    <div className="settings-page">
      <div className="settings-page__content">
        {/* Page header */}
        <header className="settings-page__header">
          <h1>Account</h1>
          <p>Manage your profile, login information, and devices</p>
        </header>

        {/* Profile */}
        <section className="settings-page__section">
          <h2>Profile</h2>

          <div className="account-settings__profile">
            <div className="account-settings__profile-icon">
              <PiUserCircleThin />
            </div>

            <div className="account-settings__profile-field">
              <label>Preferred name</label>

              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* User ID */}
        <section className="settings-page__section">
          <h2>User ID</h2>

          <div className="settings-page__setting">
            <div className="settings-page__setting-description">
              <h3>User ID</h3>
            </div>

            <div className="settings-page__setting-value">
              <span className="account-settings__user-id-value">
                {user?.id}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AccountSettings;
