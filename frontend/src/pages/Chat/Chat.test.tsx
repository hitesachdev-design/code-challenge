import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Chat } from "./Chat";
import "@testing-library/jest-dom";

describe("Chat Page", () => {
  it("renders chat title, input and buttons", () => {
    render(
      <MemoryRouter>
        <Chat />
      </MemoryRouter>
    );

    const title = screen.getByTestId("txt__chat_title");
    const input = screen.getByTestId("txt__chat_input");
    const sendButton = screen.getByTestId("txt__send_button");
    const endButton = screen.getByTestId("txt__end_chat_button");

    expect(title).toBeInTheDocument();
    expect(input).toBeInTheDocument();
    expect(sendButton).toBeInTheDocument();
    expect(endButton).toBeInTheDocument();
  });
});