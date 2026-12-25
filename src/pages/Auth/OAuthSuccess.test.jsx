import { StrictMode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AppContext from "../../context/AppProvider";
import { api } from "../../lib/api";
import { createOAuthNonce } from "../../lib/oauth";
import { OAuthSuccess } from "./GoogleAuthSuccess";

const open = (query, signIn) =>
  render(
    <StrictMode>
      <AppContext.Provider value={{ signIn }}>
        <MemoryRouter initialEntries={[`/google-auth-success?${query}`]}>
          <Routes>
            <Route path="/google-auth-success" element={<OAuthSuccess />} />
            <Route path="/login" element={<p>login page</p>} />
            <Route path="/second-registration" element={<p>onboarding page</p>} />
          </Routes>
        </MemoryRouter>
      </AppContext.Provider>
    </StrictMode>
  );

describe("OAuth sign-in", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it("exchanges the code once and signs in", async () => {
    const nonce = createOAuthNonce();
    const post = vi.spyOn(api, "post").mockResolvedValue({ data: { token: "T", user: { second_registration_done: false } } });
    const signIn = vi.fn();
    open("code=C", signIn);
    await screen.findByText("onboarding page");
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith("/auth/exchange", { code: "C", nonce });
    expect(signIn).toHaveBeenCalledWith("T", true);
  });

  it("refuses a code this browser did not ask for, and ignores ?token=", async () => {
    const post = vi.spyOn(api, "post");
    const signIn = vi.fn();
    open("code=C&token=evil", signIn);
    await waitFor(() => screen.getByText("login page"));
    expect(post).not.toHaveBeenCalled();
    expect(signIn).not.toHaveBeenCalled();
  });
});
