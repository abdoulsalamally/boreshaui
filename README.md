<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/Logo.png">
  <source media="(prefers-color-scheme: light)" srcset="public/Logo-light.png">
  <img alt="BoreshaUI Logo" src="public/Logo.png">
</picture>

[BoreshaUI] is an innovative tool that offers AI-driven analysis for UI/UX designs. It's crafted to provide comprehensive insights, allowing you to refine your designs and quickly produce enhanced layouts.


## Features

- Completely built with Next.js
- Vercel AI SDK for running AI models
- Openrouter for unified access to all AI models
- Compiles, runs and renders AI-generated code in the browser using [esbuild WASM](https://esbuild.github.io)
- Uses SQLite with Fly.io LiteFS for distributed database access

## Running The Project

If you want to play around with BoreshaUI locally, roast your own designs on your machine or contributing, this guide will help you properly setup and run the project.

The project runs on Next.js with ai-sdk from Vercel and it is deployed on fly.io (VPS).

#### 1. Clone the repository

#### 2. Install dependencies

The project uses PNPM to manage dependencies, make sure to install it from [here](https://pnpm.io/cli/install) first.

Then simply run

```bash
$ pnpm install
```

#### 3. Setup environment variables

There are plenty of environment variables that are required in order to run the project, you can check the `.env.example` file to see the list of the variables that you need to populate for the app to properly run.

We use [openrouter](https://openrouter.ai) for running AI models, since it provides almost all AI models within one single API.

For authentication, we use next-auth.

For Object storage, we use Cloudflare R2, which is an AWS S3 compatible object storage.

#### 4. Run the development server

Once you have set up your environment variables, you can start the development server by running:

```bash
# pnpm is preferred over other package managers
$ pnpm dev
```

This will start the Next.js development server on `http://localhost:3000`. You can now open your browser and navigate to that address to see RoastUI running locally.



