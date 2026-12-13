# OnCourse Ext JS SDK

This repository holds the stock Sencha Ext JS SDK and builds two artifacts:

- The Sencha Cmd image `ghcr.io/oncoursesystems/extjs`. `.github/workflows/cd.yml` builds it when a GitHub release is published.
- The private npm package `@oncoursesystems/extjs` on GitHub Packages. `.github/workflows/npm-publish.yml` publishes it from the same release. The package holds only the classic toolkit, with the prebuilt framework and package builds, the theme Sass, and the resources.

## npm package

### Build the package locally

```sh
node scripts/npm/pack.mjs
```

The script copies the classic toolkit files into `dist/npm/package`, writes the package manifest there, and runs `npm pack`. `npm pack` writes the tarball to `dist/npm`. The package version is `version.release` from `version.properties`, for example `8.0.0`. The full build number, such as `8.0.0.43`, stays in `version.properties` inside the package and in the package description.

Pull requests that touch the SDK or the packaging script run the same script in `.github/workflows/npm-pack.yml`, so a missing path fails the pull request before a release can publish it.

### Cut a release

Publish one GitHub release. That release builds the image and publishes the npm package from the same commit.

1. Merge the SDK update, including its `version.properties`.
2. Create a release whose tag is `version.release` or `version.full` from `version.properties`, for example `8.1.0`.
3. Attach the Sencha Cmd installer as `cmd-<tag>-linux-64-no_jre.zip`. `cd.yml` needs it to build the image.
4. Publish the release.

`npm-publish.yml` fails when the release tag matches neither version. It skips the publish when that npm version already exists. You can also start the workflow from the **Actions** tab, for example to publish a version whose release already exists.

npm never accepts the same version twice. A packaging fix goes out with the next SDK release, and consumers stay on the last good version until then.

### Give oncourse-systems read access

The package is private. After the first publish, give oncourse-systems read access:

1. On the organization's **Packages** tab, open `extjs`, then **Package settings**.
2. Under **Manage Actions access**, add `oncoursesystems/oncourse-systems` with the **Read** role.

### Install the package

Add this line to the consumer's `.npmrc`:

```ini
@oncoursesystems:registry=https://npm.pkg.github.com
```

Then run `npm install @oncoursesystems/extjs`. npm needs a token with the `read:packages` scope to read from GitHub Packages. In GitHub Actions, `actions/setup-node` writes that token to `.npmrc` when you set `registry-url` and set `NODE_AUTH_TOKEN` to `GITHUB_TOKEN`.

## Sencha Ext JS

This is the Sencha Ext JS Framework Package, or just "ext" for short.

## Installation

Install [npm](https://www.npmjs.com/) (we assume you have pre-installed [node.js](https://nodejs.org/)).

```bash
npm install --save @sencha/ext
```

## Dependencies

This will need [@sencha/ext-build](https://github.com/sencha/extjs-reactor/tree/2.0.x-dev/packages/ext-build) to work.

This will be included if you generate the application using [@sencha/ext-gen](https://github.com/sencha/extjs-reactor/tree/2.0.x-dev/packages/ext-gen)
