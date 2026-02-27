# 🎭 CompareME

![Next.js](https://img.shields.io/badge/Next.js-16.1-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19.2-blue?style=for-the-badge&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-black?style=for-the-badge&logo=framer)

> **The Ultimate Rating Arena.** Enter the arena. Rate anonymously across 5 parameters. Earn XP. Level up. Dominate the leaderboard.

**CompareME** is a full-stack gamified web application built to foster a fun, anonymous, and competitive rating environment. Users earn XP by participating in ratings and maintaining high averages, leveling up their profiles to climb up in the global rankings. 

---

## ✨ Key Features

- **🎭 Anonymous Rating System:** Rate others and get rated across 5 parameters without leaving a trace. Honesty is enforced through anonymity.
- **⚡ Gamification (XP & Levels):** Active participants and highly-rated users are rewarded with XP. Secure high averages to gain bonus XP and progress faster.
- **🏆 Global Leaderboards:** Track the top users inside the arena. Only the best survive and secure their ranks on the public leaderboard.
- **🏅 Badges & Achievements:** Flaunt your accomplishments on your profile.
- **🔒 Secure Authentication:** Custom JWT-based authentication system with OTP email verification using Nodemailer.
- **🛡️ Built-in Moderation (Admin):** Robust reporting mechanisms to flag inappropriate behavior and maintain community guidelines.
- **🔔 Notifications:** Real-time feedback when you get rated, level up, or receive administrative alerts.
- **📅 Seasons (Leaderboard Resets):** Periodic tracking of stats to keep the competitive arena fresh.

---

## 💻 Tech Stack

- **Frontend:** [Next.js](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Backend:** Next.js Serverless API Routes
- **Database:** [MongoDB](https://www.mongodb.com/) & [Mongoose](https://mongoosejs.com/)
- **Authentication:** `jsonwebtoken`, `bcryptjs`, and secure OTP via Email (`nodemailer`)
- **UI Architecture:** Fully responsive, modern UI featuring a minimalist dark theme, micro-animations, and glassmorphism.

---

## 🚀 Getting Started

To run this project locally, follow these steps:

### 1. Clone the repository
```bash
git clone https://github.com/your-username/CompareMe.git
cd CompareMe
```

### 2. Install dependencies
```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Set up Environment Variables
Create a `.env.local` file in the root of the project and define the required variables as shown below:

```env
# MongoDB Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/database_name

# JSON Web Token Secret for sessions
JWT_SECRET=your_super_secret_key_here

# Mailing Service for OTP Verification (Nodemailer setup)
SMTP_EMAIL=your_email@domain.com
SMTP_PASSWORD=your_app_specific_password
```

### 4. Run the Development Server
```bash
npm run dev
# or
yarn dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to see the result.

---

## 🎨 Design Philosophy
The application prioritizes a **premium aesthetic** combining vibrant color accents, dark mode foundations, fast micro-interactions, and beautiful gradients. The goal is to provide an interface that feels responsive, alive, and engages users with each interaction.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! 
Feel free to check out our [issues page](https://github.com/your-username/CompareMe/issues) if you want to contribute to the code.

---

## 📝 License
This project is licensed under the [MIT License](LICENSE). 
