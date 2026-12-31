------------Step by step process of setup project and execution ------

Step - 1: first setup the Database in your Workbench

Run the sql code in workbench the code is present in the database.sql

Step - 2: Integrate the database with backend
Change the SQL password in backend code at two places

1. .enc file at "DB_PASSWORD=root123" --- replace with your workbench password
2. indext.js file at " password: process.env.DB_PASSWORD || 'root123',"  --- replace with your workbench password

Step - 3: Run backend 
open termical and run ---- cd backend
after running cd backend command run ---- npm run dev

you will get text like this 

[dotenv@17.2.3] injecting env (6) from .env -- tip: 📡 add observability to secrets: https://dotenvx.com/ops
🚀 Server running on http://localhost:5000
✅ MySQL Connected Successfully!


Step - 3: Run frontend
open termical and run ---- cd frontend
after running cd frontend command run --- npm run dev

you will get text like this 

  VITE v7.3.1  ready in 632 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help

Defaul admin login credentials

User ID : admin
password : admin123
