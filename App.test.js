import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

describe("Voicebot Chat UI Tests", () => {
  test("renders initial bot intro message", () => {
    render(<App />);
    expect(
      screen.getByText(/I am your interview voicebot/i)
    ).toBeInTheDocument();
  });

  test("renders input box", () => {
    render(<App />);
    const input = screen.getByPlaceholderText(
      /type a question or use microphone/i
    );
    expect(input).toBeInTheDocument();
  });

  test("renders suggestion buttons", () => {
    render(<App />);
    expect(
      screen.getByText(/What’s your #1 superpower/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/life story/i)
    ).toBeInTheDocument();
  });

  test("user can type and send message", async () => {
    render(<App />);

    const input = screen.getByPlaceholderText(
      /type a question or use microphone/i
    );
    const sendBtn = screen.getByText(/send/i);

    fireEvent.change(input, { target: { value: "What is your life story?" } });
    fireEvent.click(sendBtn);

    expect(screen.getByText(/What is your life story/i)).toBeInTheDocument();
  });

  test("bot responds with scripted answer for life story", async () => {
    render(<App />);

    const input = screen.getByPlaceholderText(
      /type a question or use microphone/i
    );
    const sendBtn = screen.getByText(/send/i);

    fireEvent.change(input, { target: { value: "Tell me your life story" } });
    fireEvent.click(sendBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/I grew up curious/i)
      ).toBeInTheDocument();
    });
  });
});
