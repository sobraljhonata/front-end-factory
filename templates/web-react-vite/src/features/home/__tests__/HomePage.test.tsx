import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HomePage } from "@/features/home/HomePage";

describe("HomePage", () => {
  it("renderiza título e secção de env", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { name: /início/i })).toBeInTheDocument();
    expect(screen.getByText(/VITE_API_BASE_URL/i)).toBeInTheDocument();
  });
});
