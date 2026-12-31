// Some contents, in the shape of the API.
import { arrange } from "../src/content.js";

const p = (value) => ({ children: [{ text: value }] });
const content = (...columns) => ({
  blockType: "content",
  columns: columns.map((richText) => ({ richText })),
});
export const story = (slug, tags, more = {}) => ({
  id: `id-${slug}`,
  slug,
  title: slug.replace("-", " "),
  summary: `About ${slug}`,
  tags: tags.map((tag) => ({ slug: tag })),
  publishDate: "2026-01-02T10:00:00.000Z",
  updatedAt: "2026-03-04T10:00:00.000Z",
  body: [content([p(`${slug} one`), p(`${slug} two`), p(`${slug} three`)])],
  ...more,
});

const form = {
  id: "form-1",
  fields: [
    { name: "name", label: "Name", required: true, blockType: "text" },
    { name: "country", label: "Country", required: true, blockType: "country" },
    {
      name: "role",
      label: "Role",
      required: true,
      blockType: "select",
      options: [
        { label: "Platform Engineer", value: "Architect" },
        { label: "Architect", value: "Architect" },
      ],
    },
    {
      name: "tac",
      label: "I accept the privacy policy",
      required: true,
      blockType: "checkbox",
    },
  ],
  submitButtonLabel: "Send",
  confirmationMessage: [p('Thanks "a lot"')],
};

const stories = () => [
  story("last-person", ["people"], { publishDate: "2026-09-09T10:00:00.000Z" }),
  story("second-person", ["people", "order-020"]),
  story("first-person", ["people", "order-010"]),
  story("work-with-us", ["people", "pages"], {
    title: "Open Positions - Work with Us",
    body: [
      content([p("Join us")]),
      { blockType: "embeddedForm", form: "form-1", richText: [p("Apply")] },
    ],
  }),
  story("a-service", ["services"]),
  story("a-client", ["projects"], { summary: "A client" }),
  story("a-podcast", ["projects"], {
    body: [
      content([p("A podcast")]),
      content([
        { type: "h2", children: [{ text: "Episode 1" }] },
        { type: "h5", children: [{ text: "Clouds" }] },
        p("Words"),
      ]),
      {
        blockType: "oembed",
        oEmbedURL: "https://www.youtube.com/watch?v=abcdefghijk&list=x",
      },
    ],
  }),
  story("a-job", ["pages", "jobs"], {
    body: [
      content(
        [p("The Role:"), p("Build things")],
        [p("Location: Turin")],
        [p("Skills:"), p(""), p("One"), p("Two")],
        [
          p("Apply now!"),
          p("Use the form https://www.newesis.com/forms/work-with-us"),
        ],
      ),
    ],
  }),
  story("new-kind", ["news"], {
    thumb: {
      url: "https://api.example.com/uploads/media/new.png",
      width: 10,
      height: 20,
      alt: "New",
      filename: "new.png",
    },
  }),
  story("with-media", ["services"], {
    body: [
      content([p("Words")]),
      {
        blockType: "media-block",
        media: {
          url: "https://api.example.com/uploads/media/in.png",
          alt: "In",
          width: 5,
          height: 5,
        },
      },
      { blockType: "oembed", oEmbedURL: "https://youtu.be/abcdefghijk" },
      {
        blockType: "oembed",
        oEmbedURL: "https://example.com/watch?v=abcdefghijk",
      },
    ],
  }),
  story("private-one", ["services"], { isPrivate: true }),
  story("rauno-de-pasquale", ["people"], {
    thumb: {
      url: "https://api.example.com/uploads/media/changed.png",
      width: 10,
      height: 20,
      filename: "changed.png",
    },
  }),
];

export const contents = () => ({
  en: arrange([...stories(), story("only-english", ["services"])], [form]),
  it: arrange(stories(), [form]),
});
