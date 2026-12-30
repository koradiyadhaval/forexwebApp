import { useMemo, useState } from "react";
import {
  AppBar,
  Avatar,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { AppButton } from "../../component/core/AppButton";
import { useAppDispatch, useAppSelector } from "../../store";
import { clearUserData } from "../../store/features/userStore";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  LogoutIcon,
  MenuIcon,
} from "./drawerIcons";
import {
  allNavItems,
  primaryNavItems,
  profileNavItem,
  type NavItemConfig,
} from "./navConfig";
import "../../design/page/Home/index.scss";

const DRAWER_WIDTH_LAPTOP = 260;
const DRAWER_WIDTH_DESKTOP = 276;
const DRAWER_WIDTH_COLLAPSED = 76;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface HomeOutletContext {
  openLogoutDialog: () => void;
}

function Home() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector((state) => state.userStore.data);

  const isPermanentDrawer = useMediaQuery("(min-width:1024px)");
  const isWideDesktop = useMediaQuery("(min-width:1440px)");

  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  const activeDrawerWidth = isPermanentDrawer
    ? desktopCollapsed
      ? DRAWER_WIDTH_COLLAPSED
      : isWideDesktop
        ? DRAWER_WIDTH_DESKTOP
        : DRAWER_WIDTH_LAPTOP
    : DRAWER_WIDTH_LAPTOP;

  const isCompact = isPermanentDrawer && desktopCollapsed;

  const displayName = useMemo(() => {
    if (!user) return t("dashboard_default_user");
    return (
      user.fullname?.trim() ||
      user.username?.trim() ||
      t("dashboard_default_user")
    );
  }, [user, t]);

  const activeNavItem = useMemo(() => {
    return (
      allNavItems.find((item) =>
        item.exact
          ? location.pathname === item.path
          : location.pathname.startsWith(item.path)
      ) ?? primaryNavItems[0]
    );
  }, [location.pathname]);

  if (!user?.token) {
    return <Navigate to="/sign-in" replace />;
  }

  const handleNavigate = (path: string) => {
    navigate(path);
    if (!isPermanentDrawer) {
      setMobileOpen(false);
    }
  };

  const handleOpenLogoutDialog = () => {
    setLogoutDialogOpen(true);
    if (!isPermanentDrawer) {
      setMobileOpen(false);
    }
  };

  const handleConfirmLogout = () => {
    setLogoutDialogOpen(false);
    window.localStorage.removeItem("username");
    dispatch(clearUserData());
    toast.success(t("logout_success"));
    navigate("/sign-in", { replace: true });
  };

  const renderNavItem = (item: NavItemConfig) => {
    const Icon = item.icon;
    const isSelected = item.exact
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path);
    const label = t(item.labelKey);

    const button = (
      <ListItemButton
        selected={isSelected}
        onClick={() => handleNavigate(item.path)}
        className={`dashboard-nav-button ${
          isCompact ? "is-compact" : ""
        }`}
        aria-current={isSelected ? "page" : undefined}
      >
        <ListItemIcon className="dashboard-nav-icon">
          <Icon fontSize="small" />
        </ListItemIcon>
        {!isCompact && (
          <ListItemText
            primary={label}
            className="dashboard-nav-label"
          />
        )}
      </ListItemButton>
    );

    return (
      <ListItem key={item.id} disablePadding className="dashboard-nav-item">
        {isCompact ? (
          <Tooltip title={label} placement="right" arrow>
            {button}
          </Tooltip>
        ) : (
          button
        )}
      </ListItem>
    );
  };

  const drawerContent = (
    <div className="dashboard-drawer-inner">
      <div className={`dashboard-drawer-brand ${isCompact ? "is-compact" : ""}`}>
        <div className="dashboard-brand-mark" aria-hidden="true">
          FC
        </div>
        {!isCompact && (
          <div className="dashboard-brand-copy">
            <span className="dashboard-brand-name">{t("app_name")}</span>
            <span className="dashboard-brand-tagline">{t("app_tagline")}</span>
          </div>
        )}
        {!isPermanentDrawer && (
          <IconButton
            className="dashboard-drawer-close"
            onClick={() => setMobileOpen(false)}
            aria-label={t("dashboard_close_menu")}
            size="small"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </div>

      <Divider className="dashboard-divider" />

      <div className="dashboard-drawer-scroll">
        {!isCompact && (
          <p className="dashboard-nav-section-label">
            {t("nav_section_menu")}
          </p>
        )}
        <List
          component="nav"
          aria-label={t("dashboard_main_nav_label")}
          className="dashboard-nav-list"
        >
          {primaryNavItems.map(renderNavItem)}
        </List>

        <Divider className="dashboard-divider dashboard-divider-spaced" />

        {!isCompact && (
          <p className="dashboard-nav-section-label">
            {t("nav_section_account")}
          </p>
        )}
        <List className="dashboard-nav-list">
          {renderNavItem(profileNavItem)}
          <ListItem disablePadding className="dashboard-nav-item">
            {isCompact ? (
              <Tooltip title={t("nav_logout")} placement="right" arrow>
                <ListItemButton
                  onClick={handleOpenLogoutDialog}
                  className="dashboard-nav-button dashboard-nav-logout is-compact"
                >
                  <ListItemIcon className="dashboard-nav-icon">
                    <LogoutIcon fontSize="small" />
                  </ListItemIcon>
                </ListItemButton>
              </Tooltip>
            ) : (
              <ListItemButton
                onClick={handleOpenLogoutDialog}
                className="dashboard-nav-button dashboard-nav-logout"
              >
                <ListItemIcon className="dashboard-nav-icon">
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={t("nav_logout")}
                  className="dashboard-nav-label"
                />
              </ListItemButton>
            )}
          </ListItem>
        </List>
      </div>

      <Divider className="dashboard-divider" />

      <div className={`dashboard-drawer-footer ${isCompact ? "is-compact" : ""}`}>
        <Avatar className="dashboard-user-avatar" alt={displayName}>
          {getInitials(displayName)}
        </Avatar>
        {!isCompact && (
          <div className="dashboard-user-meta">
            <span className="dashboard-user-name">{displayName}</span>
            {user.username && (
              <span className="dashboard-user-handle">@{user.username}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="dashboard-shell">
      <AppBar
        position="fixed"
        elevation={0}
        className="dashboard-appbar"
        sx={{
          width: isPermanentDrawer
            ? `calc(100% - ${activeDrawerWidth}px)`
            : "100%",
          ml: isPermanentDrawer ? `${activeDrawerWidth}px` : 0,
        }}
      >
        <Toolbar className="dashboard-toolbar">
          <div className="dashboard-toolbar-left">
            {isPermanentDrawer ? (
              <Tooltip
                title={
                  desktopCollapsed
                    ? t("dashboard_expand_sidebar")
                    : t("dashboard_collapse_sidebar")
                }
              >
                <IconButton
                  onClick={() => setDesktopCollapsed((prev) => !prev)}
                  aria-label={
                    desktopCollapsed
                      ? t("dashboard_expand_sidebar")
                      : t("dashboard_collapse_sidebar")
                  }
                  className="dashboard-menu-trigger"
                >
                  {desktopCollapsed ? (
                    <ChevronRightIcon />
                  ) : (
                    <ChevronLeftIcon />
                  )}
                </IconButton>
              </Tooltip>
            ) : (
              <IconButton
                onClick={() => setMobileOpen(true)}
                aria-label={t("dashboard_open_menu")}
                className="dashboard-menu-trigger"
                edge="start"
              >
                <MenuIcon />
              </IconButton>
            )}

            <div className="dashboard-header-titles">
              <span className="dashboard-header-eyebrow">
                {t("dashboard_eyebrow")}
              </span>
              <Typography component="h1" className="dashboard-header-title">
                {t(activeNavItem.labelKey)}
              </Typography>
            </div>
          </div>

          <div className="dashboard-toolbar-right">
            <span className="dashboard-signed-in-text">
              {t("dashboard_signed_in_as", { name: displayName })}
            </span>
            <Tooltip title={t("nav_my_profile")}>
              <IconButton
                onClick={() => handleNavigate("/home/my-profile")}
                aria-label={t("nav_my_profile")}
                size="small"
                className="dashboard-profile-trigger"
              >
                <Avatar className="dashboard-header-avatar" alt={displayName}>
                  {getInitials(displayName)}
                </Avatar>
              </IconButton>
            </Tooltip>
          </div>
        </Toolbar>
      </AppBar>

      <aside
        className="dashboard-drawer-container"
        aria-label={t("dashboard_main_nav_label")}
        style={{ width: isPermanentDrawer ? activeDrawerWidth : 0 }}
      >
        <Drawer
          variant={isPermanentDrawer ? "permanent" : "temporary"}
          open={isPermanentDrawer ? true : mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          className="dashboard-drawer"
          sx={{
            "& .MuiDrawer-paper": {
              width: activeDrawerWidth,
              boxSizing: "border-box",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-main-inner">
          <Outlet context={{ openLogoutDialog: handleOpenLogoutDialog }} />
        </div>
      </main>

      <Dialog
        open={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-description"
        fullWidth
        maxWidth="xs"
        className="dashboard-logout-dialog"
      >
        <DialogTitle id="logout-dialog-title">
          {t("logout_dialog_title")}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="logout-dialog-description">
            {t("logout_dialog_message")}
          </DialogContentText>
        </DialogContent>
        <DialogActions className="dashboard-dialog-actions">
          <AppButton
            variant="outlined"
            onClick={() => setLogoutDialogOpen(false)}
            className="dashboard-btn-outlined"
          >
            {t("logout_cancel")}
          </AppButton>
          <AppButton
            variant="contained"
            color="error"
            onClick={handleConfirmLogout}
            className="dashboard-btn-danger"
          >
            {t("logout_confirm")}
          </AppButton>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default Home;
