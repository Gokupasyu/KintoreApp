import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { AppProvider } from "../context/AppContext";
import Master from "./Master";

describe("Master page", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("adds a new master exercise", () => {
    render(
      <BrowserRouter>
        <AppProvider>
          <Master />
        </AppProvider>
      </BrowserRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("種目名"), {
      target: { value: "テスト種目" }
    });
    fireEvent.click(screen.getByRole("button", { name: "追加" }));

    expect(screen.getByText("テスト種目")).toBeInTheDocument();
  });
});
