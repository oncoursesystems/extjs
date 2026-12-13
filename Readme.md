# OnCourse Ext JS SDK

This repository holds the stock Sencha Ext JS SDK and builds two artifacts:

- The Sencha Cmd image `ghcr.io/oncoursesystems/extjs`. `.github/workflows/cd.yml` builds it when a GitHub release is published.
- The private npm package `@oncoursesystems/extjs` on GitHub Packages. `.github/workflows/npm-publish.yml` publishes it. The package holds only the classic toolkit, with the prebuilt framework and package builds, the theme Sass, and the resources.

## npm package

### Build the package locally

```sh
node scripts/npm/pack.mjs
```

The script copies the classic toolkit files into `dist/npm/package`, writes the package manifest there, and runs `npm pack`. `npm pack` writes the tarball to `dist/npm`. The script builds the package version from `version.full` in `version.properties`. For example, `8.0.0.43` becomes `8.0.0-43`.

### Cut a release

Push a tag that is `v` followed by the package version:

```sh
git tag v8.0.0-43
git push origin v8.0.0-43
```

The workflow fails when the tag does not match `version.properties`. It skips the publish when that version already exists. You can also start the workflow from the **Actions** tab.

Do not publish a GitHub release for the tag. A published release also starts the image build in `cd.yml`.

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
