import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { useWorkspace } from "../../context/WorkspaceContext";
import { useEditor } from "../../context/EditorContext";

import api from "../../api/axios";

import { PiSidebarSimple } from "react-icons/pi";
import { GoInbox } from "react-icons/go";
import { LiaEdit } from "react-icons/lia";
import { LuMessageCirclePlus } from "react-icons/lu";
import { RiBookShelfLine } from "react-icons/ri";
import { RiDeleteBinLine } from "react-icons/ri";
import { PiUserCircle } from "react-icons/pi";
import { IoIosArrowDown } from "react-icons/io";
import { PiUserCircleThin } from "react-icons/pi";
import { VscArrowCircleUp } from "react-icons/vsc";
import { GoGear } from "react-icons/go";
import { MdMailOutline } from "react-icons/md";
import { PiUserCirclePlus } from "react-icons/pi";

import SettingsModal from "../settings/SettingsModal";

import type { Workspace } from "../../types/workspace";
import type { Item } from "../../types/item";
import "./Sidebar.css";

const Sidebar = () => {
  const navigate = useNavigate();

  const location = useLocation();

  const { workspaceId, setWorkspaceId, workspaceName, setWorkspaceName } =
    useWorkspace();

  const {
    setSelectedPageId,
    currentItemId,
    requestCreatePage,
    rootPagesRefreshRequest,
  } = useEditor();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);

  // State for root pages in the Private section
  const [rootPages, setRootPages] = useState<Item[]>([]);

  // Private section expanded/collapsed state
  const [isPrivateOpen, setIsPrivateOpen] = useState(true);

  // Resize sidebar state
  const [sidebarWidth, setSidebarWidth] = useState(245);
  const [isDragging, setIsDragging] = useState(false);

  // User account button pop-up menu state
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);

  // User account menu workspace section scroll gradient state
  const [showTopFade, setShowTopFade] = useState(false);
  const [showBottomFade, setShowBottomFade] = useState(false);

  // Settings modal state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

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

  // Fetch root pages whenever the selected workspace changes
  useEffect(() => {
    if (!workspaceId) {
      setRootPages([]);
      return;
    }

    const fetchRootPages = async () => {
      try {
        const res = await api.get<Item[]>(`/workspaces/${workspaceId}/items`);

        // Only display root-level pages
        const pages = res.data.filter(
          (item) => item.type === "page" && item.parent_id === null,
        );

        setRootPages(pages);
      } catch (err) {
        console.error("Failed to fetch root pages:", err);
        setRootPages([]);
      }
    };

    fetchRootPages();
  }, [workspaceId, rootPagesRefreshRequest]);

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

  // Create workspace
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

  // Open workspace
  const openWorkspace = (id: string) => {
    const ws = workspaces.find((w) => w.id === id);
    setWorkspaceId(id);
    setWorkspaceName(ws?.name || "");

    navigate("/editor");
  };

  // Rename workspace
  const handleRenameWorkspace = async (newName: string) => {
    const trimmedName = newName.trim();

    if (!workspaceId || !trimmedName) return;

    try {
      await api.patch(`/workspaces/${workspaceId}`, { name: trimmedName });

      setWorkspaces((prev) =>
        prev.map((ws) =>
          ws.id === workspaceId ? { ...ws, name: trimmedName } : ws,
        ),
      );

      setWorkspaceName(trimmedName);
    } catch (err) {
      console.error("Failed to rename workspace:", err);
      alert("Failed to rename workspace");
      throw err;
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
        <div className="sidebar-header__top-row">
          {/* Sidebar button on the left */}
          <button
            type="button"
            className="sidebar-header__button"
            aria-label="Close sidebar"
            title="Close sidebar"
          >
            <PiSidebarSimple />
          </button>

          {/* Inbox and new button on the right */}
          <div className="sidebar-header__right-buttons">
            <button
              type="button"
              className="sidebar-header__button sidebar-header__inbox-button"
              aria-label="Inbox"
              title="Inbox"
            >
              <GoInbox />
            </button>

            <button
              type="button"
              className="sidebar-header__button sidebar-header__new-button"
              aria-label="New"
              title="New"
            >
              <LiaEdit />
            </button>
          </div>
        </div>

        {/* Search input */}
        <div className="sidebar-header__search-wrapper">
          <input
            type="text"
            className="sidebar-header__search-input"
            placeholder="Search or ask"
          />
        </div>

        {/* Sidebar shortcut buttons */}
        <div className="sidebar-header__shortcut-button-container">
          <button
            type="button"
            className="sidebar-header__shortcut-button"
            onClick={requestCreatePage}
          >
            <LiaEdit className="sidebar-header__shortcut-button-icon" />
            New page
          </button>

          <button type="button" className="sidebar-header__shortcut-button">
            <LuMessageCirclePlus className="sidebar-header__shortcut-button-icon" />
            New chat
          </button>

          <button type="button" className="sidebar-header__shortcut-button">
            <RiBookShelfLine className="sidebar-header__shortcut-button-icon" />
            Library
          </button>
        </div>
      </div>

      <div className="sidebar-middle">
        <div className="sidebar-middle__private-section">
          {/* Private section header */}
          <button
            type="button"
            className="sidebar-middle__private-button"
            onClick={() => setIsPrivateOpen((prev) => !prev)}
            aria-expanded={isPrivateOpen}
          >
            <span>Private</span>

            <IoIosArrowDown
              className={`sidebar-middle__private-button-arrow ${
                isPrivateOpen
                  ? "sidebar-middle__private-button-arrow--open"
                  : ""
              }`}
            />
          </button>

          {/* Root pages */}
          {isPrivateOpen && (
            <div className="sidebar-middle__private-pages">
              {rootPages.map((page) => (
                <div
                  key={page.id}
                  className={`sidebar-middle__page-item ${
                    location.pathname === "/editor" && currentItemId === page.id
                      ? "sidebar-middle__page-item--active"
                      : ""
                  }`}
                  onClick={() => {
                    setSelectedPageId(page.id);
                    navigate("/editor");
                  }}
                >
                  <span className="sidebar-middle__page-title">
                    {page.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="sidebar-footer">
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
                  className="sidebar-footer__account-actions-item
                  sidebar-footer__upgrade-button"
                >
                  <VscArrowCircleUp className="sidebar-footer__upgrade-icon" />
                  <span className="sidebar-footer__account-actions-text">
                    Upgrade
                  </span>
                </button>
                <button
                  className="sidebar-footer__account-actions-item                             
                  sidebar-footer__account-actions-button"
                  onClick={() => {
                    setIsWorkspaceMenuOpen(false);
                    setIsSettingsOpen(true);
                  }}
                >
                  <GoGear className="sidebar-footer__account-actions-icon" />
                  <span className="sidebar-footer__account-actions-text">
                    Settings
                  </span>
                </button>
                <button
                  className="sidebar-footer__account-actions-item                
                  sidebar-footer__account-actions-button"
                >
                  <MdMailOutline className="sidebar-footer__account-actions-icon" />
                  <span className="sidebar-footer__account-actions-text">
                    Invite members
                  </span>
                </button>
                <button
                  className="sidebar-footer__account-actions-item          
                  sidebar-footer__account-actions-button"
                >
                  <PiUserCirclePlus className="sidebar-footer__account-actions-icon" />
                  <span className="sidebar-footer__account-actions-text">
                    Add account
                  </span>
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
                        className="sidebar-footer__workspace-menu-item"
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
                    className="sidebar-footer__workspace-menu-item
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
                  className="sidebar-footer__log-out-button"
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

      {isSettingsOpen && (
        <SettingsModal
          onClose={() => setIsSettingsOpen(false)}
          onRenameWorkspace={handleRenameWorkspace}
          onDeleteWorkspace={handleDeleteWorkspace}
        />
      )}
    </div>
  );
};

export default Sidebar;
