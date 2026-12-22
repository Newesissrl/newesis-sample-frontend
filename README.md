# Welcome to the Newesis Sample Frontend Project!

<!-- Mission Statement -->
<!-- More information about crafting your mission statement with examples -->
<!-- https://contribute.cncf.io/maintainers/governance/charter/ -->

Newesis Sample Frontend is a simple React frontend web application. It uses the Newesis MZinga.io platform, built starting from PayloadCMS. 

## Status of last build and deployment

[![Create and publishthe Container Image and Deploy to Newesis Frontend](https://github.com/Newesissrl/newesis-sample-frontend/actions/workflows/newesis-frontend.yml/badge.svg)](https://github.com/Newesissrl/newesis-sample-frontend/actions/workflows/newesis-frontend.yml)

## Getting Started

Run `yarn` and then `yarn start`

## Live alerts (Mzinga 2.0)

Alerts are shown as they're published, over Socket.IO to `REACT_APP_WS_BASE_URL`. The site works with both back ends:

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
