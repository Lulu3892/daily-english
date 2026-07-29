# Deployment

## Required environment variable

Set `DATABASE_URL` on the hosting platform to a public MySQL connection string. Do not use `localhost` in production.

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/daily_english"
```

## Database initialization

Run this against the production database before the first deployment:

```powershell
npx.cmd prisma db push
```

## Build and start

```powershell
npm.cmd run build
npm.cmd run start
```

The application requires a Node.js hosting environment because authentication and learning-state synchronization use server routes. Static-only hosting is not supported.
