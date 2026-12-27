# CYBREZ mobile

This is the text for the README of the future private repo `cybrez-mobile`.
Nothing is built yet.

## What it is

A small Android and iPhone app around the CYBREZ website, made with
[Capacitor](https://capacitorjs.com). The pages stay in `cybrez-web`, so every
improvement there also improves the app.

## Why not now

The website can already be installed on a phone. A store app is worth the extra
work when people need push messages or want to find CYBREZ in the app stores.

## Plan

1. **Before starting:** the website is live on HTTPS and works on real phones.
2. **Wrap it:** build `cybrez-web` and put the `dist` folder in a Capacitor app.
3. **Logging in:** a wrapped app has its own address, so the login cookie and the
   API's list of allowed websites must be changed and tested first.
4. **Phone features:** camera for proof of delivery, then push messages.
5. **Weak internet:** save proof of delivery on the phone and send it later.
6. **Testing:** a few people try it with TestFlight (iPhone) and a closed test
   (Android).
7. **Stores:** real icon, screenshots, privacy policy, and a way to delete an
   account. The stores ask for these.

## What you need

- A Google Play developer account, and an Apple developer account (paid yearly).
- A Mac, or a paid build service, to make the iPhone version.

## Rules

- Never save passwords, keys or signing files in Git.
- Keep the repo private.
