# Travel Expense Splitter

A beginner-friendly Expo React Native starter app for groups of friends who split shared travel expenses.

## Features

- Trip list with sample trips
- Create a new trip and add friends
- Add expenses with payer, amount, description, and equal split
- View trip balances by friend
- See final settlement suggestions like `Alex owes Mia: $42.50`

## Run Locally

```bash
npm install
npm start
```

Then scan the QR code with Expo Go, or press `a` for Android emulator / `i` for iOS simulator.

On Windows PowerShell, if `npm` is blocked by script policy, use:

```bash
npm.cmd install
npm.cmd start
```

## Build for GitHub Pages

```bash
npm install
npm run build:web
```

The static website will be generated in `dist/`.

To publish on GitHub:

1. Create a GitHub repository.
2. Push this project to the `main` branch.
3. In GitHub, open `Settings > Pages`.
4. Set `Build and deployment` to `GitHub Actions`.
5. The included workflow publishes `dist/` automatically.
