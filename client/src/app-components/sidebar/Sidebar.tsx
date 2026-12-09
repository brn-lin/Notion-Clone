import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext";
import api from "../../api/axios";
import { MdOutlineDriveFileRenameOutline } from "react-icons/md";
import { RiDeleteBinLine } from "react-icons/ri";
import { PiUserCircle } from "react-icons/pi";
import { IoIosArrowDown } from "react-icons/io";
import { PiUserCircleThin } from "react-icons/pi";
import { VscArrowCircleUp } from "react-icons/vsc";
import { GoGear } from "react-icons/go";
import { MdMailOutline } from "react-icons/md";
import { PiUserCirclePlus } from "react-icons/pi";

import type { Workspace } from "../../types/workspace";
import "./Sidebar.css";

const Sidebar = () => {
  const navigate = useNavigate();

  const { workspaceId, setWorkspaceId, workspaceName, setWorkspaceName } =
    useWorkspace();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);

  // Renaming workspace state
  const [editingWorkspaceId, setEditingWorkspaceId] = useState<string | null>(
    null,
  );

  const [editingName, setEditingName] = useState("");

  // Resize sidebar state
  const [sidebarWidth, setSidebarWidth] = useState(245);
  const [isDragging, setIsDragging] = useState(false);

  // User account button pop-up menu state
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);

  // User account menu workspace section scroll gradient state
  const [showTopFade, setShowTopFade] = useState(false);
  const [showBottomFade, setShowBottomFade] = useState(false);

  // User account useRefs
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);

  // User account menu workspace section ref
  const workspaceSectionRef = useRef<HTMLDivElement>(null);

  // Fetch workspaces on mount
  useEffect(() => {
    const fetchWorkspaces = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) return;

      try {
        const res = await api.get<Workspace[]>("/workspaces");

        setWorkspaces(res.data);

        // Restore selected workspace or select the first available workspace
        if (res.data.length > 0) {
          const savedWorkspaceId = localStorage.getItem("workspaceId");

          const selectedWorkspace =
            res.data.find((ws) => ws.id === savedWorkspaceId) || res.data[0];

          setWorkspaceId(selectedWorkspace.id);
          setWorkspaceName(selectedWorkspace.name);
        }
      } catch (err) {
        console.error("Failed to fetch workspaces:", err);
      }
    };

    fetchWorkspaces();
  }, []);

  // Handle sidebar resizing
  useEffect(() => {
    if (!isDragging || isWorkspaceMenuOpen) return;

    const handleMouseMove = (e: globalThis.MouseEvent) => {
      const newWidth = Math.min(Math.max(e.clientX, 245), 480);

      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isWorkspaceMenuOpen]);

  // Disable text selection while resizing sidebar
  useEffect(() => {
    document.body.style.userSelect = isDragging ? "none" : "";

    return () => {
      document.body.style.userSelect = "";
    };
  }, [isDragging]);

  // Don't allow sidebar resizing when the account menu is open
  useEffect(() => {
    if (isWorkspaceMenuOpen) {
      setIsDragging(false);
    }
  }, [isWorkspaceMenuOpen]);

  // Close account menu when clicking outside
  useEffect(() => {
    if (!isWorkspaceMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;

      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(target) &&
        accountButtonRef.current &&
        !accountButtonRef.current.contains(target)
      ) {
        setIsWorkspaceMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isWorkspaceMenuOpen]);

  // Update workspace section gradients state if scroll-able
  const updateWorkspaceFades = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;

    const isScrollable = element.scrollHeight > element.clientHeight + 1;

    setShowTopFade(isScrollable && element.scrollTop > 1);

    setShowBottomFade(
      isScrollable &&
        element.scrollTop + element.clientHeight < element.scrollHeight - 1,
    );
  }, []);

  // Update workspace section gradients when the menu opens or when number of workspaces change
  useEffect(() => {
    if (!isWorkspaceMenuOpen) {
      setShowTopFade(false);
      setShowBottomFade(false);
      return;
    }

    updateWorkspaceFades(workspaceSectionRef.current);
  }, [isWorkspaceMenuOpen, workspaces, updateWorkspaceFades]);

  // Log out
  const handleLogout = () => {
    // Remove JWT from sessionStorage
    sessionStorage.removeItem("token");
    setWorkspaceId(null);

    // Redirect to Login page
    navigate("/");
  };

  const handleCreateWorkspace = async () => {
    try {
      const workspaceRes = await api.post<Workspace>("/workspaces", {
        name: "New Workspace",
      });

      const workspaceId = workspaceRes.data.id;
      const workspaceName = workspaceRes.data.name;

      await api.post(`/workspaces/${workspaceId}/items`, {
        type: "page",
        title: "New Page",
        parentId: null,
      });

      // Update global state
      setWorkspaceId(workspaceId);
      setWorkspaceName(workspaceName);

      // Update sidebar to immediatley display all workspaces
      setWorkspaces((prev) => [...prev, workspaceRes.data]);
    } catch (err) {
      console.error(err);
      alert("Failed to create workspace");
    }
  };

  const openWorkspace = (id: string) => {
    const ws = workspaces.find((w) => w.id === id);
    setWorkspaceId(id);
    setWorkspaceName(ws?.name || "");

    navigate("/editor");
  };

  // Rename workspace
  const handleRenameWorkspace = async (id: string) => {
    if (!editingName.trim()) return;

    try {
      await api.patch(`/workspaces/${id}`, { name: editingName });

      setWorkspaces((prev) =>
        prev.map((ws) => (ws.id === id ? { ...ws, name: editingName } : ws)),
      );

      if (workspaceId === id) {
        setWorkspaceName(editingName);
      }

      setEditingWorkspaceId(null);
      setEditingName("");
    } catch (err) {
      console.error("Failed to rename workspace:", err);
      alert("Failed to rename workspace");
    }
  };

  // Delete workspace
  const handleDeleteWorkspace = async () => {
    if (!workspaceId) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this workspace? This will permanently delete the workspace and all of its pages. This action cannot be undone.",
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/workspaces/${workspaceId}`);

      // Create updated workspaces array
      const updatedWorkspaces = workspaces.filter(
        (ws) => ws.id !== workspaceId,
      );

      // Re-renders updated workspaces list
      setWorkspaces(updatedWorkspaces);

      if (updatedWorkspaces.length > 0) {
        const firstWorkspace = updatedWorkspaces[0];

        setWorkspaceId(firstWorkspace.id);
        setWorkspaceName(firstWorkspace.name);
      } else {
        setWorkspaceId(null);
        setWorkspaceName("");
      }
    } catch (err) {
      console.error("Failed to delete workspace:", err);
      alert("Failed to delete workspace");
    }
  };

  return (
    <div className="sidebar" style={{ width: `${sidebarWidth}px` }}>
      <div className="sidebar-header">
        {workspaces.map((ws) => (
          <div
            key={ws.id}
            className="sidebar-header__workspace-button"
            onClick={() => openWorkspace(ws.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") openWorkspace(ws.id);
            }}
          >
            {editingWorkspaceId === ws.id ? (
              <input
                className="sidebar-header___workspace-input"
                value={editingName}
                autoFocus
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setEditingName(e.target.value)}
                onBlur={() => {
                  setEditingWorkspaceId(null);
                  setEditingName("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleRenameWorkspace(ws.id);
                }}
              />
            ) : (
              <>
                <div className="sidebar-header__workspace-left">
                  {/* Rename button on left */}
                  {workspaceId === ws.id && (
                    <button
                      className="sidebar-header__rename-workspace-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingWorkspaceId(ws.id);
                        setEditingName(ws.name);
                      }}
                    >
                      <MdOutlineDriveFileRenameOutline />
                    </button>
                  )}
                  <span>{ws.name}</span>
                </div>

                {/* Active checkmark */}
                {workspaceId === ws.id && (
                  <span className="sidebar-header__active-workspace">✓</span>
                )}
              </>
            )}
          </div>
        ))}
        <button
          className="sidebar-header__create-new-workspace-button"
          onClick={handleCreateWorkspace}
        >
          + New workspace
        </button>
      </div>

      <div className="sidebar-footer">
        {workspaceId && (
          <button
            className="sidebar-footer__delete-workspace-button"
            onClick={handleDeleteWorkspace}
          >
            Delete workspace
          </button>
        )}

        <button
          className="sidebar-footer__trash-button"
          onClick={() => navigate("/editor/trash")}
        >
          <RiDeleteBinLine />
          <span>Trash</span>
        </button>

        {isWorkspaceMenuOpen && (
          <div
            ref={accountMenuRef}
            className="sidebar-footer__user-account-menu-wrapper"
          >
            <div className="sidebar-footer__user-account-menu">
              {/* Workspace information section */}
              <div className="sidebar-footer__workspace-info-section">
                <PiUserCircleThin className="sidebar-footer__workspace-avatar" />

                <div className="sidebar-footer__workspace-details">
                  <span className="sidebar-footer__workspace-name">
                    {workspaceName}
                  </span>

                  <div className="sidebar-footer__workspace-plan">
                    <span>Free Plan · 1 member </span>
                  </div>
                </div>
              </div>

              <div className="sidebar-footer__menu-divider" />

              {/* Account actions section */}
              <div className="sidebar-footer__account-actions-section">
                <button
                  className="sidebar-footer__menu-item
                  sidebar-footer__upgrade-button"
                >
                  <VscArrowCircleUp className="sidebar-footer__upgrade-icon" />
                  Upgrade
                </button>
                <button
                  className="sidebar-footer__menu-item                              
                  sidebar-footer__account-actions-button"
                >
                  <GoGear className="sidebar-footer__account-actions-icon" />
                  Settings
                </button>
                <button
                  className="sidebar-footer__menu-item                
                  sidebar-footer__account-actions-button"
                >
                  <MdMailOutline className="sidebar-footer__account-actions-icon" />
                  Invite members
                </button>
                <button
                  className="sidebar-footer__menu-item          
                  sidebar-footer__account-actions-button"
                >
                  <PiUserCirclePlus className="sidebar-footer__account-actions-icon" />
                  Add account
                </button>
              </div>

              <div className="sidebar-footer__menu-divider" />

              {/* Workspace section */}
              <div
                className={`sidebar-footer__workspace-section-wrapper
                  ${showTopFade ? "sidebar-footer__workspace-section-wrapper--show-top-fade" : ""}
                  ${showBottomFade ? "sidebar-footer__workspace-section-wrapper--show-bottom-fade" : ""}`}
              >
                <div
                  ref={workspaceSectionRef}
                  className="sidebar-footer__workspace-section"
                  onScroll={(e) => updateWorkspaceFades(e.currentTarget)}
                >
                  {/* Workspace list */}
                  <div className="sidebar-footer__workspace-list">
                    {workspaces.map((ws) => (
                      <button
                        key={ws.id}
                        className="sidebar-footer__menu-item"
                        onClick={() => {
                          openWorkspace(ws.id);
                          setIsWorkspaceMenuOpen(false);
                        }}
                      >
                        <span>{ws.name}</span>

                        {workspaceId === ws.id && <span>✓</span>}
                      </button>
                    ))}
                  </div>

                  {/* Create workspace button */}
                  <button
                    className="sidebar-footer__menu-item
                  sidebar-footer__create-new-workspace-button"
                    onClick={() => {
                      handleCreateWorkspace();
                      setIsWorkspaceMenuOpen(false);
                    }}
                  >
                    + New Workspace
                  </button>
                </div>
              </div>

              <div className="sidebar-footer__menu-divider" />

              {/* Log out section */}
              <div className="sidebar-footer__log-out-section">
                {/* Log out button*/}
                <button
                  className="sidebar-footer__menu-item
                  sidebar-footer__log-out-button"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
            </div>
          </div>
        )}

        {/* User account section */}
        <div className="sidebar-footer__user-account-section">
          <div className="sidebar-footer__account-section-divider" />

          {/* User account button */}
          <button
            ref={accountButtonRef}
            className="sidebar-footer__user-account-button"
            onClick={() => setIsWorkspaceMenuOpen((prev) => !prev)}
            aria-expanded={isWorkspaceMenuOpen}
            aria-haspopup="true"
          >
            <PiUserCircle className="sidebar-footer__user-account-icon" />
            <span>{workspaceName}</span>
            <IoIosArrowDown />
          </button>
        </div>
      </div>

      {!isWorkspaceMenuOpen && (
        <div
          className="sidebar__resize-handle"
          onMouseDown={() => setIsDragging(true)}
        />
      )}
    </div>
  );
};

export default Sidebar;
