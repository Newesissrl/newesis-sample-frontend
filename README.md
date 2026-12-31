# Welcome to the Newesis Sample Frontend Project!

<!-- Mission Statement -->
<!-- More information about crafting your mission statement with examples -->
<!-- https://contribute.cncf.io/maintainers/governance/charter/ -->

This repository has two web sites that show the contents of [Mzinga](https://www.mzinga.io):

| Folder | What it is | Image | Runs on |
| --- | --- | --- | --- |
| [sample-frontend](sample-frontend) | A React site for any tenant, configured with variables: a demo, and a starting point for yours | `ghcr.io/newesissrl/newesis-sample-frontend` | www.mzinga.io |
| [newesis-frontend](newesis-frontend) | The corporate site of Newesis, with its own design. Node.js writes the pages, without a framework | `ghcr.io/newesissrl/newesis-frontend` | www.newesis.com |

Who writes the contents finds how to in the [editorial guide](newesis-frontend/EDITORIAL_GUIDE.md).

## Status of last build and deployment

[![Create and publishthe Container Image and Deploy to Newesis Frontend](https://github.com/Newesissrl/newesis-sample-frontend/actions/workflows/newesis-frontend.yml/badge.svg)](https://github.com/Newesissrl/newesis-sample-frontend/actions/workflows/newesis-frontend.yml)

## Getting Started

```bash
cd sample-frontend && yarn && yarn start       # http://localhost:3006
cd newesis-frontend && npm install && npm start # http://localhost:3000
```

Every push to `main` publishes a version of both images, for amd64 and arm64, and deploys them. The other branches only check that they pass the tests and build.

## The Newesis site

The server reads the stories, the forms and the video of the home page from the API, keeps them in memory and reads them again every minute. When the API doesn't answer, the site goes on with the last copy.

| Variable | Default | |
| --- | --- | --- |
| `API_BASE_URL` | `https://api-newesiscorporate.mzinga.io` | Where the contents are |
| `WS_BASE_URL` | empty | Real-time service, for the alerts. Empty: no alerts |
| `SITE_URL` | `https://www.newesis.com` | The public address, for search engines |
| `CACHE_SECONDS` | `60` | How long the contents are used before reading them again |
| `PORT` | `3000` | |

All the images of the contents come from Mzinga, through the image service of Cloudflare (`/cdn-cgi/image/`) that makes each size. The repository has only the icons and the fonts.

English is at `/`, Italian at `/it`. `/probes/ready` answers `200` once the contents are there. The image runs as user 101 and writes nothing.

## The sample site

`ghcr.io/newesissrl/newesis-sample-frontend:<version>` is configured when the container starts, with `TENANT`, `TITLE`, `DESCRIPTION` and the `REACT_APP_*` variables. Lists show the last updated story first.

```bash
docker run -p 3000:3000 -e REACT_APP_API_BASE_URL=https://api.example.com -e TITLE="My site" ghcr.io/newesissrl/newesis-sample-frontend:<version>
```

The image holds nginx and the built pages, without Node. It runs as user 101 and writes only to `/tmp`, so it also works with a read-only file system:

```bash
docker run --read-only --tmpfs /tmp --cap-drop ALL -p 3000:3000 ghcr.io/newesissrl/newesis-sample-frontend:<version>
```

## Helm chart

The chart is in `helm/`, for both sites: `site: sample` (default) or `site: newesis`, with the image of the same site in `sampleFrontend.image`.

`exposure.type` decides how the site is reached:

| `exposure.type` | What the chart creates |
| --- | --- |
| `ingress` (default, used by newesis.com and mzinga.io) | An Ingress |
| `gateway` | An HTTPRoute of the Gateway API. Set `exposure.gateway.parentRefs`; the Gateway's listener holds the certificate |
| `none` | Only the Service |

```yaml
exposure:
  type: gateway
  gateway:
    parentRefs:
      - name: example-gateway
        namespace: gateway-system
        sectionName: https
```

## Live alerts (Mzinga 2.0)

Both sites show alerts as they're published, over Socket.IO to `REACT_APP_WS_BASE_URL` (`WS_BASE_URL` in the Newesis site). The site works with both back ends:

- **Mzinga 2.0** (`MZINGA_MODE=realtime`): the site subscribes to `alerts` on every connection, as an anonymous client in the page's locale (`?locale=`, else the saved locale, else `en`). It receives only alerts anonymous readers may see, with localized fields already resolved, and closes an alert when `alerts:delete` arrives.
- **Mzinga 0.x** (WSS service): the subscription gets no answer and is ignored; alerts arrive with every locale and the site picks one.

## Contributing

Our project welcomes contributions from any member of our community. To get
started contributing, please see our [Contributor Guide](CONTRIBUTING.md).

## Scope


### In Scope

Newesis Sample Frontend is intended to provide a sample frontend web application to be used as demo or starting point to build a web solution using Newesis MZinga.io or direcly PayloadCMS as backend. 

As such, the
project will implement or has implemented:

* Two lists, with link on detail, of published stories filtered by tag
* Details pages with images or videos using entities relationship
* Links to specific stories specified by slug
* Integration with a Form defined by the backend
* Integration with WebSocket service to show alerts on the web application

## License

This project is licensed under the [Apache license](LICENSE)

## Conduct

We follow the [CNCF Code of Conduct](CODE_OF_CONDUCT.md).
