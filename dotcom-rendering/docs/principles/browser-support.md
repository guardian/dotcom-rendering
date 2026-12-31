# Browser support principles

We believe that our journalism should be accessible to everyone.

## Supported browsers

Most browsers will receive some sort of experience. A small minority don’t meet our security requirements
such as supporting TLS. These browsers will not be able to see theguardian.com.

## Recommended browsers

These are [browsers that we publicly recommend](https://www.theguardian.com/help/recommended-browsers) our
audience use.

If a browser supports [ES6 module script tags](https://caniuse.com/es6-module) **and** has more than 0.01% of traffic, it is considered to be a candidate for recommendation.

All browser versions above and including the minimum candidate version are considered recommended browsers.

As of 27th November 2026, our recommended browsers list is:

| Browser           | Min version |
| ----------------- | ----------- |
| Chrome            | 98          |
| Chrome (Android)  | 151         |
| Edge              | 131         |
| Firefox           | 78          |
| Firefox (Android) | 153         |
| Opera (mobile)    | 80          |
| Safari            | 13.1        |
| Safari (iOS)      | 12.2        |

The above table was calculated by [@guardian/browserslist-config](https://github.com/guardian/csnx/tree/main/libs/%40guardian/browserslist-config).
