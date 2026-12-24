import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DAskBox, DCardLink, DCardList, DFindingList, DListRow } from "./index";

afterEach(cleanup);

describe("dashboard card parts", () => {
  it("renders DCardLink as link or button", () => {
    const onClick = vi.fn();
    const { rerender } = render(<DCardLink href="/x">Lihat semua</DCardLink>);
    expect(screen.getByRole("link", { name: "Lihat semua" }).getAttribute("href")).toBe("/x");
    rerender(<DCardLink onClick={onClick}>Lihat semua</DCardLink>);
    fireEvent.click(screen.getByRole("button", { name: "Lihat semua" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders list rows with title, detail and value", () => {
    render(
      <DCardList aria-label="Daftar">
        <DListRow rank="01" title="Nadia" detail="24 transaksi" value="Rp 4,2 jt" />
      </DCardList>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Nadia")).toBeTruthy();
    expect(screen.getByText("Rp 4,2 jt")).toBeTruthy();
  });

  it("lists findings", () => {
    render(<DFindingList aria-label="Temuan" items={[{ id: "a", text: "Naik 12%", tone: "positive" }]} />);
    expect(screen.getByRole("list", { name: "Temuan" })).toBeTruthy();
  });

  it("submits the question and suggestions", () => {
    const onSubmit = vi.fn();
    render(<DAskBox label="Tanya" value="Hari ramai?" onValueChange={() => {}} onSubmit={onSubmit} submitLabel="Kirim" suggestions={["Hari paling ramai"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Kirim" }));
    expect(onSubmit).toHaveBeenCalledWith("Hari ramai?");
    fireEvent.click(screen.getByRole("button", { name: "Hari paling ramai" }));
    expect(onSubmit).toHaveBeenLastCalledWith("Hari paling ramai");
  });
});
