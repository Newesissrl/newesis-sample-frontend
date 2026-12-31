import { sourcesOf } from "./pictureHelper";

const media = {
  url: "https://api.example.com/uploads/media/a.png",
  width: 1024,
  height: 1024,
  gravity: "auto",
  fit: "cover",
};

test("offers the image in several widths, never bigger than the original", () => {
  const { src, srcSet } = sourcesOf(media);
  expect(src).toContain("/cdn-cgi/image/w=640,fit=scale-down,");
  expect(src).toContain("format=auto/uploads/media/a.png");
  expect(srcSet.match(/\d+w(?=,|$)/g)).toEqual([
    "320w",
    "480w",
    "640w",
    "960w",
  ]);
});

test("cuts it square for the lists, the way the editors chose", () => {
  const { src } = sourcesOf({ ...media, fit: "pad" }, { isSquare: true });
  expect(src).toContain("w=640,h=640,g=auto,fit=pad,");
});

test("a small image keeps its size", () => {
  expect(sourcesOf({ ...media, width: 100 }).srcSet).toMatch(/ 100w$/);
});
