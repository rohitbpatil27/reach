# REACH

Social Media Marketing & AI-Assisted Business Growth landing page and website.

## Local Development

You can run the site locally using any static web server:

```bash
# Option 1: Using npx directly (no install required)
npx serve .

# Option 2: Using python
python -m http.server 3000
```

## Deploying to Vercel

You have two simple options to deploy to Vercel:

### Option 1: Deploy via Vercel CLI

Run the following command from the project root directory:

```bash
npx vercel
```

- When prompted, log in or link your Vercel account.
- Accept default settings (static project, root directory `./`).
- To deploy directly to production:
  ```bash
  npx vercel --prod
  ```

### Option 2: Deploy via Git & Vercel Dashboard (Recommended for CI/CD)

1. Initialize a git repository and push to GitHub/GitLab/Bitbucket:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new).
3. Import your repository.
4. Leave framework preset as **Other** (Root directory `./`).
5. Click **Deploy**. Every push to `main` will automatically trigger a production deployment!
