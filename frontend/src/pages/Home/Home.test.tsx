import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Home } from "./Home";
import "@testing-library/jest-dom";

describe("Home Page", () => {
  it("renders inputs and connect button", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    const myIdInput = screen.getByTestId("txt__my_id_input");
    const targetInput = screen.getByTestId("txt__target_id_input");
    const connectButton = screen.getByTestId("txt__connect_button");

    expect(myIdInput).toBeInTheDocument();
    expect(targetInput).toBeInTheDocument();
    expect(connectButton).toBeInTheDocument();
  });
});