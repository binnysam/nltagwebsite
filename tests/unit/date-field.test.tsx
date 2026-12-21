// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DateField, maskDate, readDate } from "@/design-system/components";

const labels = { open: "Choose a date", dialog: "Calendar", previousMonth: "Previous month", nextMonth: "Next month", month: "Month", year: "Year", close: "Close calendar", monthOnly: "Month and year only", yearOnly: "Year only" };
const field = (partial = false) => <DateField id="d" name="d" label="Birth date" locale="en" labels={labels} partial={partial} />;

describe("date mask", () => {
  it("adds slashes as the digits are typed", () => {
    expect(maskDate("1")).toBe("1");
    expect(maskDate("12")).toBe("12");
    expect(maskDate("123")).toBe("12/3");
    expect(maskDate("1203")).toBe("12/03");
    expect(maskDate("12031")).toBe("12/03/1");
    expect(maskDate("12/03/1998")).toBe("12/03/1998");
    expect(maskDate("12031998999")).toBe("12/03/1998");
    expect(maskDate("ab1x2")).toBe("12");
  });
  it("reads only real complete dates", () => {
    expect(readDate("29/02/2000")).toEqual({ y: 2000, m: 2, d: 29 });
    expect(readDate("29/02/2001")).toBeNull();
    expect(readDate("12/03")).toBeNull();
  });
});

describe("DateField", () => {
  it("types with automatic slashes and keeps the value in the submitted input", () => {
    render(field());
    const input = screen.getByLabelText(/Birth date/) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "12031998" } });
    expect(input.value).toBe("12/03/1998");
    expect(input.name).toBe("d");
  });
  it("opens a calendar on focus, picks a day, and closes", () => {
    render(field());
    const input = screen.getByLabelText(/Birth date/) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "12/03/1998" } });
    fireEvent.focus(input);
    expect(screen.getByRole("dialog", { name: "Calendar" })).toBeTruthy();
    expect((screen.getByLabelText("Month") as HTMLSelectElement).value).toBe("3");
    expect((screen.getByLabelText("Year") as HTMLSelectElement).value).toBe("1998");
    fireEvent.click(screen.getByLabelText("20 March 1998"));
    expect(input.value).toBe("20/03/1998");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("offers month-only and year-only choices on partial fields, and not on others", () => {
    const { unmount } = render(field(true));
    fireEvent.click(screen.getByLabelText("Choose a date"));
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2005" } });
    fireEvent.click(screen.getByText("Year only"));
    expect((screen.getByLabelText(/Birth date/) as HTMLInputElement).value).toBe("2005");
    unmount();
    render(field(false));
    fireEvent.click(screen.getByLabelText("Choose a date"));
    expect(screen.queryByText("Year only")).toBeNull();
  });
  it("does not allow future days", () => {
    render(field());
    fireEvent.click(screen.getByLabelText("Choose a date"));
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: String(new Date().getFullYear()) } });
    fireEvent.change(screen.getByLabelText("Month"), { target: { value: String(new Date().getMonth() + 1) } });
    expect((screen.getByLabelText("Next month") as HTMLButtonElement).disabled).toBe(true);
  });
  it("closes on Escape", () => {
    render(field());
    fireEvent.click(screen.getByLabelText("Choose a date"));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
