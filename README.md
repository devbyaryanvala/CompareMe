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
- **Database:** [MongoDB Atlas](https://www.mongodb.com/) & [Mongoose](https://mongoosejs.com/)
- **Authentication:** `jsonwebtoken`, `bcryptjs`, and secure OTP via Email (`nodemailer`)
- **UI Architecture:** Fully responsive, modern UI featuring a minimalist dark theme, micro-animations, and glassmorphism.

---

## 📂 Folder Structure

```text
CompareMe/
├── src/
│   ├── app/                # Next.js App Router (Pages, Layouts, API routes)
│   │   ├── (auth)/         # Authentication routes (Login, Register, OTP verification)
│   │   ├── (dashboard)/    # Dashboard, Leaderboard, User Profile routes
│   │   └── api/            # Next.js Serverless backend API routes
│   ├── components/         # Reusable React components (UI elements, Cards, etc.)
│   ├── lib/                # Utility functions, database connection, middleware
│   ├── models/             # Mongoose Schemas (User, Rating, Notification, Report, etc.)
│   └── middleware.ts       # Next.js Middleware for protecting routes & authentication
├── public/                 # Static assets (images, icons)
├── .env.local              # Environment variables (not tracked in Git)
├── next.config.ts          # Next.js configuration
├── eslint.config.mjs       # ESLint configuration
└── package.json            # Project dependencies and scripts
```

---

## 🚀 Getting Started

Follow these steps to set up the project locally.

### 1. Clone the repository
```bash
git clone https://github.com/your-username/CompareMe.git
cd CompareMe
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up Environment Variables
Create a `.env.local` file in the root of the project. You will need your own MongoDB URI and SMTP credentials (explained below).

```env
# MongoDB Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.yourcluster.mongodb.net/your_db_name?retryWrites=true&w=majority

# JSON Web Token Secret for user sessions
JWT_SECRET=your_super_secret_jwt_key

# Mailing Service for OTP Verification (Nodemailer setup)
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_app_specific_password
```

---

## 🗄️ Setting Up MongoDB Atlas

1. **Create an Account:** Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and sign up/login.
2. **Create a Cluster:** Click **Build a Database** and select the free shared tier (M0). Choose a cloud provider and region, then wait for the cluster to provision.
3. **Database Access:** 
   - Navigate to **Database Access** (left sidebar under Security).
   - Click **Add New Database User**.
   - Create a username and password (save the password securely). Choose **Read and write to any database**.
4. **Network Access:**
   - Navigate to **Network Access** (left sidebar).
   - Click **Add IP Address** -> **Allow Access from Anywhere** (`0.0.0.0/0`) or add your current IP address specifically if you want it secured.
5. **Get the Connection String:**
   - Go back to **Database**. Click the **Connect** button on your cluster instance.
   - Select **Drivers** (Node.js).
   - Copy the provided connection string.
6. **Update `.env.local`:** Paste the string directly as `MONGODB_URI` and replace `<password>` with the password you created in Step 3. Include `/<database_name>?` right after `.net` to specify your custom database collection.

---

## 📧 Setting Up SMTP for Emails (Gmail)

To send OTP verification emails, you need an SMTP setup. If using a regular Gmail account:

1. Go to your **Google Account settings** -> **Security** section.
2. Make sure **2-Step Verification** is turned ON.
3. Under 2-Step Verification, scroll down and find **App passwords**. (If you can't find it, search for "App passwords" in the settings search bar).
4. Select **App**: *Mail* and **Device**: *Other (Custom name)*, then type a name like "CompareME LocalApp". Click **Generate**.
5. Google will provide a **16-character generated app password**.
6. **Update `.env.local`:**
   - Set `SMTP_EMAIL` to your regular Gmail email address.
   - Set `SMTP_PASSWORD` to the 16-character generated password (with NO spaces).

*(Note: In production environments, it is recommended to use specialized mailing services like loops, Resend, SendGrid, or AWS SES instead of standard Gmail).*

---

### 4. Run the Development Server
```bash
npm run dev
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
