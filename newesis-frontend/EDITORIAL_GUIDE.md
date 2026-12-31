# Editorial guide: www.newesis.com and www.mzinga.io

Both sites show the stories of a Mzinga tenant: `newesiscorporate` for www.newesis.com, `mzinga` for www.mzinga.io. You write a story once. Its **tags** decide where it appears.

## In short

1. Create the story, with its image, title, summary and body.
2. Add **one area tag**: it decides where the story appears and how its page looks.
3. On newesis.com, add **one order tag** (`order-010`, `order-020`…): the lowest number comes first.
4. Translate it, then publish **both** languages.
5. Look at the site after a minute or two, in English and in Italian, also on a phone.

## Where a story appears on www.newesis.com

| Tag | Where it appears | Order |
| --- | --- | --- |
| `services` | Home page, *Our Services*, and the site menu | Order tag. All services are shown |
| `people` | Home page, *Our People* | Order tag. Everybody is shown |
| `projects` | Home page, *Our Projects*: **only the first 10**. All of them in *Our Clients*, and in the moving strip of *About us* | Order tag |
| `jobs` (with `pages`) | In no list: the page has the layout of an open position. Add it by hand to *Work with us* (see below) | None |
| `handbook` | The site menu links to it, and the page has chapters. Use it on one story only | None |
| `pages` | In no list: a page you reach from the menu or from a link | None |
| none of these | In no list, but its address works: useful for a page you link yourself | None |

- Use only one area tag. The exceptions are a job (`jobs` + `pages`) and *Work with us* (`people` + `pages`), which is the blue card after all the people. Don't put `people` + `pages` on another story.
- The address is `/story/<slug>` in English and `/it/story/<slug>` in Italian. Don't change the slug of a published story: links and search engines would lose it.
- Never change the slug of *About us* (`about-us`), *Work with us* (`work-with-us`) and the privacy policy (`newesis-srl-privacy-policy`): the site looks for them by that name.

## Order and top stories on www.newesis.com

The number in the tag `order-<number>` is the place in the area. Each area counts on its own, so a service and a person can both have `order-010`.

| You want to | Do this |
| --- | --- |
| Put a story first | Give it a number lower than all the others in its area, such as `order-005` |
| Put it between `order-020` and `order-030` | Use `order-025`. That's why the numbers go in steps of 10 |
| Show a client on the home page | Its number must be among the 10 lowest of `projects` |
| Take a client off the home page but keep it in *Our Clients* | Give it a higher number, such as `order-300` |
| Not care about the place | No order tag: it comes after the numbered ones, the last published first |

- If the tag doesn't exist, create it in **Tags**, with the name and the slug `order-025`. The site reads the **slug**.
- Give a story only one order tag. Remove the old one when you move it.
- Saving or correcting a story never changes its place.
- After changing tags, publish: a draft doesn't change the site.

## Where a story appears on www.mzinga.io

| Tag | Where it appears |
| --- | --- |
| `product` | Home page, *Mzinga.io Product* |
| `services` | Home page, *Mzinga.io Services* |
| none, or `pages` | In no list: only at its address |

The order is by **last update**: the story published most recently comes first, and is a top story. Order tags do nothing here. To bring a story to the top, open it and publish it again. This also means that correcting a typo moves a story to the first place: if you correct several, publish last the one you want first.

## Writing

**Title.** Short: the letters get smaller over 36 characters. For a person, name and surname.

**Summary.** One sentence, up to about 150 characters. It is on the card, under the title and in search results.

- Person: the role ("DevOps Engineer").
- Client: what it is about ("Telemedicine"). If the summary only repeats the title, the site hides it.
- Job: place and way of working.

**Texts.** Every line is a paragraph. Don't use empty lines to make space: the site does it. Don't copy the summary to the first line, because the site leaves out the copy. Use real headings and lists, not bold text or dashes.

**Language.** Say what the reader gets, in short sentences. Write names as their owners do: Kubernetes, nginx, CI/CD, DevOps. Read the text again in both languages before you publish.

**Links.** You can paste the address of another story of the site. In a paragraph of its own, it shows the title of that story, and opens it in the reader's language.

**Images.** All of them come from Mzinga: change the image of a story, publish, and the site shows the new one in the card and in the page. Upload them at least 1200 pixels wide. The site makes the lighter copies.

- **People:** any photo where the face is large enough. The site cuts it upright around the face. If the cut is wrong, set *Gravity* in the image: `0.5x0.3` keeps the middle, a third from the top.
- **Clients:** the logo as it is. The site removes the empty space around it. The card is white; for a white logo, set *Background* to `black`.
- **Services and other pages:** a horizontal photo. To show a logo whole instead of filling the card, set *Fit* to `pad`.
- **Trim** cuts pixels off the sides (top;right;bottom;left), for photos only.
- **mzinga.io:** square images. They are shown whole on every display, so check any words drawn in them.
- **Description** (`alt`): say what is in the picture, for people who can't see it.

**Video of the home page** (www.newesis.com). It is in **Videos**, with the tag `homepagevideo`. If several are published, the site shows the one with the latest publish date. Its image is what people see before it starts. Without one, the home page has no video.

### How the body becomes a page on www.newesis.com

| Kind | What to write in the body |
| --- | --- |
| Service | First paragraph: the idea, in large letters. Then the details. A **column that starts with a heading** becomes a dark panel. With three or more of these columns, they become rows. In a panel, a link to another story also becomes a button |
| Person | A few paragraphs in the first person. A **quote** becomes a dark panel |
| Client | First paragraph (up to 360 characters): who the client is. **Last paragraph: what Newesis does for it**, shown in the blue panel |
| Podcast | A `projects` story with videos: a text block with the introduction, then for each episode a text block (level 2 heading: "Season 1 - Episode 3"; level 5 heading: the title; then the text) followed by an **oEmbed** block with the YouTube link |
| Job | One column for each section: its title in the first line ending with ":", then the text or a list. A column with only "Location: Turin" becomes a fact at the top. The last column, without a title, is the invitation to apply |
| Handbook | One column for each chapter, starting with a level 2 heading |
| Work with us | A level 4 heading followed by lists is an open position. The form block goes last |

In services, people, clients and other pages you can also add **Media** and **oEmbed** blocks: images, videos and YouTube videos appear after the text.

## Recipes

### A new client

1. New story: name of the client, logo, summary, tag `projects` and an order tag.
2. Body: one column, who they are, then in the last paragraph what we do for them.
3. Translate, then **Publish all languages**. The number of clients on the home page changes by itself.

### A new person

Tag `people` and the next order number. When somebody leaves, take the story off the site in **both** languages: don't delete it.

### A new open position

1. New story, tags `jobs` and `pages`. Copy the columns of an existing job.
2. In *Work with us*, add the position with a level 4 heading, its list and the link to the new story.
3. If the role isn't in the form's list, add it to the form too, in both languages. The value must be the same in both.
4. When the position closes, remove it from *Work with us*, then take the job off the site.

## Languages and publishing

- Choose the language at the top of the form. **Publish Italian** (or English) publishes that language, **Publish all languages** publishes both.
- A story is on the site only in the languages it is published in: without Italian, the Italian lists leave it out.
- **Tags, images, dates and the order of the blocks are shared by the languages.** The texts aren't: correct a mistake in both.
- A publish date in the future keeps the story off the site until that day.
- A private story never appears.

## Before you publish

- [ ] One area tag, and on newesis.com one order tag
- [ ] Title, summary and body in English and Italian
- [ ] The image is clear, has a description, and we may use it
- [ ] The client or the person agreed to be on the site
- [ ] Links work
- [ ] Both languages published, and checked on the site
