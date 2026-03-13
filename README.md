🏦 Backend Bank System API

A secure backend banking system built to simulate core banking operations such as account creation, authentication, deposits, withdrawals, transfers, and transaction history.
This project demonstrates backend development concepts like authentication, authorization, database management, and secure financial operations.

📌 Features

🔐 User Authentication

Secure signup and login

JWT-based authentication

👤 Account Management

Create bank accounts

View account details

Check account balance

💰 Transactions

Deposit money

Withdraw money

Transfer money between accounts

📜 Transaction History

View complete transaction logs

Track deposits, withdrawals, and transfers

🛡 Security

Password hashing (bcrypt)

Token-based authentication (JWT)

Input validation

🏗 System Architecture
Client (Frontend / Postman)
        |
        v
REST API (Node.js / Express)
        |
        v
Database (MongoDB )

The system follows a RESTful API architecture where the client communicates with the server through HTTP requests.

🛠 Tech Stack

Backend

Node.js

Express.js

Database

MongoDB (Mongoose) / MySQL / PostgreSQL

Authentication

JSON Web Token (JWT)

bcrypt

Tools

Postman (API testing)

Git & GitHub

📂 Project Structure
bank-system-backend
│
├── controllers
│   ├── authController.js
│   ├── accountController.js
│   └── transactionController.js
│
├── models
│   ├── User.model.js
│   ├── Account.model.js
│   ├── Blacklist.model.js
│   ├── Ledger.model.js
│   └── Transaction.model.js
│
├── routes
│   ├── authRoutes.js
│   ├── accountRoutes.js
│   └── transactionRoutes.js
│
├── middleware
│   └── authMiddleware.js
│
├── config
│   └── db.js
│
├── services
│   └── email.service.js
│
├── .env
├── app.js
├── server.js
└── package.json

⚙️ Installation
1️⃣ Clone the Repository
git clone https://github.com/abhay-web-design/bank-system-backend.git
cd bank-system-backend
2️⃣ Install Dependencies
npm install
3️⃣ Setup Environment Variables

Create a .env file in the root directory.

PORT=3000
DB_URI=your_database_url
JWT_SECRET=your_secret_key
4️⃣ Run the Server
npm start

Server will run on:

http://localhost:3000

🔒 Security Implementation

Passwords are hashed using bcrypt

Authentication handled using JWT tokens

Protected routes require valid authorization tokens

🧪 Testing

You can test the API using:

Postman

Thunder Client

cURL

Example request:

POST /api/auth/login
{
  "email": "test@test.com",
  "password": "test123"
}
🚀 Future Improvements

Email verification

Two-factor authentication

Rate limiting

Admin dashboard

Microservices architecture

Docker deployment

📜 License

This project is licensed under the MIT License.

👨‍💻 Author

Developed by Abhay
