import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { painting } from "@/content/paintings";
import { VideoStage } from "@/app/[locale]/_components/VideoStage.client";

Element.prototype.scrollIntoView = () => {};

const stage = <VideoStage id="dQw4w9WgXcQ" title="[Test] sermon" playLabel="Play video" notice="Nothing loads until you press play." picture={painting("house")} />;

describe("VideoStage (click-to-load YouTube)", () => {
  it("renders nothing that loads from YouTube or Google until Play is pressed", async () => {
    const { container } = render(stage);
    expect(container.querySelector("iframe, script, link, video")).toBeNull();
    // The only picture is the church's own painting, served from this website.
    expect([...container.querySelectorAll("img")].map((i) => i.getAttribute("src"))).toEqual(["/images/site/house-wide_480.webp"]);
    expect(container.innerHTML).not.toMatch(/youtube|ytimg|google/i);
    expect(screen.getByText("Nothing loads until you press play.")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Play video" }));
    const frame = container.querySelector("iframe")!;
    expect(frame.getAttribute("src")).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?/);
    expect(frame.getAttribute("src")).not.toContain("start=");
    expect(frame.getAttribute("title")).toBe("[Test] sermon");
  });

  it("plays a chapter or another part of the page's list here instead of leaving the page", () => {
    const { container } = render(
      <>
        {stage}
        <a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=56s" data-video-start="56">[Chapter]</a>
        <a href="https://www.youtube.com/watch?v=tweDI2t-R4Q" data-video-id="tweDI2t-R4Q" data-video-title="[Part 1]">[Part]</a>
      </>,
    );
    expect(fireEvent.click(screen.getByText("[Chapter]"))).toBe(false); // the link itself does not open
    expect(container.querySelector("iframe")!.getAttribute("src")).toMatch(/embed\/dQw4w9WgXcQ\?.*start=56$/);
    fireEvent.click(screen.getByText("[Part]"));
    expect(container.querySelector("iframe")!.getAttribute("src")).toMatch(/embed\/tweDI2t-R4Q\?/);
    expect(container.querySelector("iframe")!.getAttribute("title")).toBe("[Part 1]");
    // Opening in a new tab still works.
    expect(fireEvent.click(screen.getByText("[Part]"), { metaKey: true })).toBe(true);
  });
});
