# Project Setup Instructions

It looks like **Node.js** is not installed on your system. This application requires Node.js to run the backend server.

## 1. Install Node.js
1. Download the recommended version of Node.js from [nodejs.org](https://nodejs.org/).
2. Run the installer and follow the prompts.
3. After installation, restart your terminal/PowerShell.
4. Verify installation by running:
   ```bash
   node -v
   npm -v
   ```

## 2. Install Dependencies
Once Node.js is installed, navigate to your project folder in the terminal and run:

```bash
npm init -y
npm install express sqlite3 bcrypt jsonwebtoken cors body-parser
```

## 3. Run the Server
Start the backend server:

```bash
node server.js
```

You should see: `Server is running on port 3000` and `Connected to SQLite database.`

## 4. Access the Website
Open your browser and go to:
[http://localhost:3000/index.html](http://localhost:3000/index.html)

## 5. Usage Guide
### User
1. Go to **Register** and create an account.
2. **Login** with your new credentials.
3. On the **Dashboard**, enter your Name, College, and Event.
4. View your registered details below the form.

### Admin
1. **Login** with the default admin credentials:
   - Username: `admin`
   - Password: `admin123`
2. You will be redirected to the **Admin Panel**.
3. View a list of **all registered participants**.
