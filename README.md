# React Habitracker

This project is the React version of [Habitracker](https://github.com/LeeKHRay/Habitracker)

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:**  MongoDB

## Get Started

You will need `node` and `npm` installed globally on your machine.

### Clone the repository
```bash
git clone https://github.com/LeeKHRay/react-habitracker.git
cd react-habitracker
```

### Setup environment variables
Copy `.env.template` to `.env` in `server`:
```bash
cp server/.env.template server/.env
```
Fill in values: `JWT_SECRET`, `MONGODB_URI`, `NODEMAILER_EMAIL`, `NODEMAILER_PASSWORD`

### Install dependencies
```bash
npm run install:all
```

### Start the application
Start client:
```bash
npm run start:client
```

Start server:
```bash
npm run start:server
```

Or start both concurrently:
```bash
npm run start
```

### Visit website
[http://localhost:3000/](http://localhost:3000/)
