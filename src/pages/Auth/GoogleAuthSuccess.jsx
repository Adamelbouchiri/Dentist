import { useContext, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AppContext from "../../context/AppProvider";
import { PageLoader } from "../../components/ui/Spinner";
import { api } from "../../lib/api";
import { takeOAuthNonce } from "../../lib/oauth";
import { flash } from "../../utils/flash";

/** Shared OAuth callback: swaps the one-time code for a token and continues onboarding. */
export const OAuthSuccess = () => {
  const { t } = useTranslation();
  const { signIn } = useContext(AppContext);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // the code works once; StrictMode runs effects twice
    started.current = true;

    const code = searchParams.get("code");
    const nonce = takeOAuthNonce();
    const fail = (reason) => {
      const key = reason === "account_exists" ? "auth.oauthAccountExists" : "auth.signInFailed";
      if (reason !== "cancelled") flash.show(t(key), "error", 6000);
      navigate("/login", { replace: true });
    };

    if (!code || !nonce) {
      fail(searchParams.get("error"));
      return;
    }

    api
      .post("/auth/exchange", { code, nonce })
      .then(({ data }) => {
        signIn(data.token, true);
        navigate(data.user.second_registration_done ? "/" : "/second-registration", { replace: true });
      })
      .catch(() => fail());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <PageLoader />;
};

export const GoogleAuthSuccess = OAuthSuccess;
