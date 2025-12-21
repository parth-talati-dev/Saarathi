# Saarathi: Owner's Manual & SOP

**Private Document - Do Not Commit**

## 1. Local Setup ("Add the App")

If you are setting this up on a new computer:

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/parth-talati-dev/Saarathi.git
    cd Saarathi
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Database Setup (Postgres)**:
    - This project uses **Vercel Postgres** (production) and standard **Postgres** (local).
    - **Local**: 
        - Ensure you have a running Postgres instance.
        - Set `POSTGRES_URL="postgres://user:pass@localhost:5432/saarathi"` in `.env.local`.
    - **Production**:
        - Vercel automatically sets `POSTGRES_URL` and other variables when you link the project.

4.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000).

---

## 2. Making Changes & Automatic Deployment

### How to Deploy New Changes
1.  **Make your code changes** locally.
2.  **Test locally** (`npm run dev`) to ensure it works.
3.  **Push to GitHub**:
    ```bash
    git add .
    git commit -m "Description of your changes"
    git push origin main
    ```

**What happens next?**
*   Vercel detects the new commit on `main`.
*   Vercel **automatically** builds and deploys the new version.
*   Your site (`saarathi.ca`) updates within 1-2 minutes.

### How to Check Deployment Status
*   Go to your [Vercel Dashboard](https://vercel.com/dashboard).
*   Click on the **Saarathi** project.
*   You will see a list of "Deployments". The top one is the active one.
    *   **Ready** (Green Dot): Live and working.
    *   **Building** (Spinning): Updating right now.
    *   **Error** (Red): Something broke; check logs.

---

## 3. Database Changes (Important)

If you modify `lib/schema.ts` (e.g., add a new table or column), you **MUST** push these changes to the database manually.

1.  **Make schema changes** in `lib/schema.ts`.
2.  **Push to Database**:
    - **Local**: `npx drizzle-kit push` (Updates local Postgres)
    - **Production**: Use Vercel Dashboard or pull env vars locally (`vercel env pull`) then run `npx drizzle-kit push`.
3.  **Commit and Push code** to GitHub as usual.

---

## 4. Manual Deployment (Backup Method)

If GitHub is down or you want to deploy without pushing code:

```bash
npx vercel deploy --prod
```
*   This takes your *current local files* and pushes them directly to the live server.

---

## 5. Credentials & Secrets

**⚠️ KEEP SECRETS SAFE. DO NOT SHARE.**

The app uses the following environment variables.

### Vercel (Production)
These are managed in Vercel Dashboard -> Settings -> Environment Variables.

*   `POSTGRES_URL`: [Managed by Vercel Integration]
*   `POSTGRES_...`: [Managed by Vercel Integration]
*   `SESSION_SECRET`: `[your-secret]`

### Local Development (`.env.local`)
*   `POSTGRES_URL=postgres://...`

---

## 6. Access Links
*   **Live Site**: [https://saarathi.ca](https://saarathi.ca)
*   **Vercel Dashboard**: [https://vercel.com/dashboard](https://vercel.com/dashboard)
*   **GitHub Repo**: [https://github.com/parth-talati-dev/Saarathi](https://github.com/parth-talati-dev/Saarathi)
*   **Domain DNS (WHC)**: [https://whc.ca/client-area](https://whc.ca/client-area)
