import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { logout } from "../../features/auth/authSlice";
import { isTokenExpired, getTokenExpiryMs } from "../../utils/jwt";

const PUBLIC_PATH_PREFIXES = [
  "/",
  "/about",
  "/contact",
  "/faq",
  "/terms",
  "/vehicles",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/khalti/callback",
  "/khalti/return",
];

const isPublicPath = (pathname) => {
  if (pathname === "/") return true;

  return PUBLIC_PATH_PREFIXES.some((prefix) => {
    if (prefix === "/") return false;
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
};

const AuthSessionManager = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const token = useSelector((state) => state.auth.token) || localStorage.getItem("token");

  useEffect(() => {
    if (!token) return undefined;

    const handleExpiredSession = () => {
      dispatch(logout());

      if (!isPublicPath(location.pathname)) {
        navigate("/login", { replace: true });
      }
    };

    if (isTokenExpired(token)) {
      handleExpiredSession();
      return undefined;
    }

    const expiryMs = getTokenExpiryMs(token);
    if (!expiryMs) {
      handleExpiredSession();
      return undefined;
    }

    const timeout = window.setTimeout(
      handleExpiredSession,
      Math.max(expiryMs - Date.now(), 0),
    );

    return () => window.clearTimeout(timeout);
  }, [dispatch, location.pathname, navigate, token]);

  return null;
};

export default AuthSessionManager;
