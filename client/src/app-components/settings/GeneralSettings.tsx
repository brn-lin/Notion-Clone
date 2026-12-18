import { useState, useEffect } from "react";
import { useWorkspace } from "../../context/WorkspaceContext";

import "./GeneralSettings.css";

type GeneralSettingsProps = {
  onRenameWorkspace: (newName: string) => Promise<void>;
  onDeleteWorkspace: () => Promise<void>;
};

function GeneralSettings({
  onRenameWorkspace,
  onDeleteWorkspace,
}: GeneralSettingsProps) {
  const { workspaceId, workspaceName } = useWorkspace();

  const [newWorkspaceName, setNewWorkspaceName] = useState(workspaceName);

  const [isSaving, setIsSaving] = useState(false);

  // Keep the input synchronized with the current workspace name
  useEffect(() => {
    setNewWorkspaceName(workspaceName);
  }, [workspaceName]);

  const hasChanges = newWorkspaceName.trim() !== workspaceName;

  const handleSaveWorkspaceName = async () => {
    const trimmedName = newWorkspaceName.trim();

    if (!trimmedName || trimmedName === workspaceName) return;

    try {
      setIsSaving(true);
      await onRenameWorkspace(trimmedName);
    } catch {
      // Left empty to keep the edited value so the user can try saving again.
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-page__content">
        {/* Page header */}
        <header className="settings-page__header">
          <h1>General</h1>
          <p>Manage your workspace name, domains, and more</p>
        </header>

        {/* Workspace settings */}
        <section className="settings-page__section">
          <h2>Workspace settings</h2>

          <div className="settings-page__setting workspace-name">
            <div className="settings-page__setting-description">
              <h3>Workspace name</h3>
              <p>Your workspace name can be up to 65 characters</p>
            </div>

            <div className="general-settings__workspace-name-input">
              <input
                type="text"
                maxLength={65}
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
              />

              {hasChanges && !isSaving && (
                <button
                  type="button"
                  className="general-settings__workspace-name-save-button"
                  onClick={handleSaveWorkspaceName}
                  disabled={isSaving || !newWorkspaceName.trim()}
                >
                  Save
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Danger zone */}
        <section className="settings-page__section">
          <h2>Danger zone</h2>

          <div className="settings-page__setting">
            <div className="settings-page__setting-description">
              <h3>Delete workspace</h3>
              <p>
                Permanently delete this workspace, including all pages and
                files.
              </p>
            </div>

            <div className="settings-page__setting-value">
              <button
                className="general-settings__delete-workspace-button"
                onClick={onDeleteWorkspace}
              >
                Delete workspace
              </button>
            </div>
          </div>
        </section>

        {/*Workspace ID */}
        <section className="settings-page__section">
          <h2>Workspace ID</h2>

          <div className="settings-page__setting">
            <div className="settings-page__setting-description">
              <h3>Workspace ID</h3>
            </div>

            <div className="settings-page__setting-value">
              <span className="general-settings__workspace-id-value">
                {workspaceId}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default GeneralSettings;
