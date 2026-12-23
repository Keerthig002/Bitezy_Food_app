# Bitezy Food Delivery

Bitezy is a React and Spring Boot food delivery app. Customers can browse dishes, manage a cart, check prices and track orders. Admins maintain the menu, confirm orders and assign delivery partners. Riders accept assignments and update delivery progress.

| Directory | What runs there | Local address |
| --- | --- | --- |
| [frontend](frontend) | React, TypeScript, Vite and Tailwind | [Open Bitezy](http://localhost:5173) |
| [backend](backend) | Spring Boot 3, Java 17, Maven and Flyway | [Health check](http://localhost:8080/actuator/health) |
| MySQL 8 | Database named `bitezy` by default | `localhost:3306` |

## Start again on a configured Windows computer

Use two PowerShell windows. Start each in the directory containing this README. Keep MySQL running. If this is your first time using the project, follow [First-time setup](#first-time-setup) first.

**Terminal 1 — API**

```powershell
Set-Location .\backend
mvn.cmd spring-boot:run
```

Wait for `Started BitezyApplication`. Open [the health check](http://localhost:8080/actuator/health) and look for `{"status":"UP"}`. Run Maven from the backend directory so it can find the local `.env`.

**Terminal 2 — customer and staff website**

```powershell
Set-Location .\frontend
npm.cmd run dev
```

Open [http://localhost:5173](http://localhost:5173). Use this exact address. The backend checks the browser origin, including the hostname and port.

**Stop and restart.** Press Ctrl+C in each running terminal. To restart, run just the Maven or npm command again from the same directory. Restart the API after changing Java or backend settings. Restart Vite after changing frontend environment variables. Keep the existing database and uploads directory.

## First-time setup

### 1. Install and check the tools

Use Git, JDK 17, Maven 3.9 or later, Node.js 22.12+ or 24 with npm, and MySQL 8. This project was checked on Windows with JDK 17, Maven 3.10.2, Node 24 and MySQL 8.0.46. Maven and npm need internet access to download dependencies on the first run.

```powershell
git --version
java -version
mvn.cmd -version
node --version
npm.cmd --version
mysql.exe --version
```

Check the Java version reported by Maven. If necessary, point `JAVA_HOME` at the JDK and reopen PowerShell. Use `npm.cmd` on Windows if PowerShell blocks `npm.ps1`.

If you already have the project folder, open it in PowerShell. To get a new copy instead, run the following from its parent directory.

```powershell
git clone https://github.com/Keerthig002/Bitezy_Food_app.git
Set-Location .\Bitezy_Food_app
```

The repository contains the source, migrations and a demo catalogue. Each installation has its own MySQL records, uploaded images and private settings.

### 2. Choose one database

**Existing MySQL and existing Bitezy data.** Keep the original schema, credentials and `backend/.env`. When switching project folders on the same machine, copy that file and the original `backend/uploads` privately into the new backend directory if needed. Check for existing destinations first. Keep the same JWT secret to preserve sessions. Back up your database before applying migrations.

```powershell
Get-Service *mysql*
mysql.exe --host=localhost --port=3306 --user=YOUR_DB_USER --password
```

Replace `YOUR_DB_USER` with the existing username. Type the password at the prompt. In MySQL, use these read-only checks.

```sql
USE bitezy;
SELECT DATABASE();
SELECT version, success FROM flyway_schema_history;
SELECT COUNT(*) AS dishes FROM food_items;
EXIT;
```

If the service is stopped, start it from Windows Services. For a service named `MySQL80`, an administrator can run `Start-Service MySQL80`. If a populated database has no Flyway history, inspect its schema and backup before continuing. Avoid resets, automatic baselines and changes to previously applied migrations.

**New local MySQL installation.** Only on a fresh setup, sign in with `mysql.exe --user=root --password`. Run the following in MySQL after replacing the placeholder with a strong, unique password. The account is scoped to this one database.

```sql
CREATE DATABASE bitezy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'bitezy_app'@'localhost' IDENTIFIED BY '<choose-a-local-password>';
GRANT ALL PRIVILEGES ON bitezy.* TO 'bitezy_app'@'localhost';
EXIT;
```

**Optional Docker alternative for a fresh database.** If Docker Desktop is installed and port 3306 is unused, fill in the backend file in step 3 first. Use `DB_USER=bitezy_app` and a new `DB_PASS`. From the repo root run `docker compose --env-file backend/.env up -d mysql`. The named volume keeps data between restarts. Use `docker compose --env-file backend/.env stop mysql` to stop it. Credentials initialize only on the first run. Keep the volume.

### 3. Configure the app

Run these commands from the repository root. They leave existing settings in place.

```powershell
if (!(Test-Path .\backend\.env)) { Copy-Item .\backend\.env.example .\backend\.env }
if (!(Test-Path .\frontend\.env)) { Copy-Item .\frontend\.env.example .\frontend\.env }
```

Edit [the backend template](backend/.env.example) **in your local copy named `backend/.env`**. Use one unquoted value per line. Spring reads it as a properties file. Use forward slashes for file paths.

| Setting | Local value or action |
| --- | --- |
| `DB_URL` | Keep the template JDBC URL for local MySQL on 3306 and schema `bitezy`. Adjust it for an existing installation. |
| `DB_USER`, `DB_PASS` | Enter the account that can access this database. |
| `JWT_SECRET` | Required. Use a private random value of at least 32 bytes. Keep it stable. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Choose an unused email and strong password before the first startup. The seeder creates a missing admin. It does not change existing passwords or promote a customer. |
| `PORT`, `SERVER_ADDRESS` | Use `8080` and `127.0.0.1` locally. |
| `CORS_ORIGINS`, `FRONTEND_URL` | Use `http://localhost:5173` without a trailing slash. The former accepts comma-separated trusted origins. |
| `UPLOAD_DIR` | Defaults to `./uploads` relative to the backend. Files here are publicly served under `/uploads/`. Use only public menu images. |
| `FLYWAY_LOCATIONS` | The example includes the schema and demo catalogue. For a new empty menu, set `classpath:db/migration` before first startup. Keep the seed location for databases that already applied V2. |
| `SEED_DEMO_USERS`, `DEMO_PASSWORD` | Leave disabled normally. For local testing only, set `true` and choose a disposable password for new demo accounts. Existing accounts keep their passwords. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Optional. Leave empty for cash on delivery. Online payment needs a separately configured Razorpay integration. |

To generate a signing secret directly in a **new** file with an empty `JWT_SECRET=` line, use PowerShell from the repository root. This leaves a configured secret unchanged.

```powershell
$path = Resolve-Path .\backend\.env
$settings = Get-Content $path -Raw
if ($settings -match '(?m)^JWT_SECRET=(?=\r?$)') {
    $bytes = New-Object byte[] 48
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $rng.Dispose()
    $settings = $settings -replace '(?m)^JWT_SECRET=(?=\r?$)', ('JWT_SECRET=' + [Convert]::ToBase64String($bytes))
    [System.IO.File]::WriteAllText($path.Path, $settings)
}
```

In `frontend/.env`, set `VITE_API_URL=http://localhost:8080`. The frontend appends `/api` and derives the WebSocket address. All `VITE_` values are public. Keep credentials out of the frontend, Git, screenshots and logs.

### 4. Install the frontend and run both servers

In the new checkout, from the root, run the following once. Run it again after the lockfile changes. `npm ci` recreates the dependency directory.

```powershell
Push-Location .\frontend
npm.cmd ci
Pop-Location
```

Follow [the two-terminal instructions](#start-again-on-a-configured-windows-computer). Flyway creates the tables on a fresh database and validates migrations on later starts. The first launch may take a few minutes.

## Use Bitezy

| Role | Where to go | What to do |
| --- | --- | --- |
| Customer | [Register](http://localhost:5173/register) or [log in](http://localhost:5173/login) | Choose a city, open [Dishes](http://localhost:5173/restaurants?tab=dishes), select a restaurant and add items. |
| Customer | [Cart](http://localhost:5173/cart) and [checkout](http://localhost:5173/checkout) | Check address, delivery fee, tax and coupon. Stop here for a read-only checkout review. Choose cash on delivery only if you intend to create an order. |
| Admin | [Admin login](http://localhost:5173/admin/login) and [Orders](http://localhost:5173/admin/orders) | Use the configured admin. Select **Order Placed**, then **Confirm order**. Switch to **All statuses** or **Order Confirmed** to find the updated row. |
| Admin | [Delivery management](http://localhost:5173/admin/delivery) | Add a partner if needed. Return to **Orders**, choose the partner in the delivery column and check for **ASSIGNED**. Reload to confirm. |
| Rider | [Delivery login](http://localhost:5173/delivery/login) | Accept the assigned delivery. The admin moves the order through **Preparing** and **Ready for Pickup**. The rider records pickup and delivery. |
| Customer | [My orders](http://localhost:5173/orders) | Select the order to track it. The confirmation page at `/order-success/<id>` distinguishes placed from confirmed. Tracking uses `/orders/<id>`. |

Use separate browser profiles for different roles. Tabs on the same origin share a login. If demo accounts were created, the test emails are `customer@bitezy.local` and `delivery@bitezy.local`. Use the local demo password supplied at creation.

### Menu images and location

The home page shows eight popular dishes. **See all** opens the searchable dish list. Choose **All cities** to check other locations. Bengaluru, Bangalore and Benglore match the same city. Both the dish and its restaurant must be available for dish search.

The [chicken biryani photo](backend/src/main/resources/static/images/chicken-biryani.jpg) ships with the API. To use it in a new database, open [Admin → Food items](http://localhost:5173/admin/foods), create or edit the chicken biryani under the intended restaurant, uncheck **Vegetarian**, set **Image** to `/images/chicken-biryani.jpg` and save. The [image URL](http://localhost:8080/images/chicken-biryani.jpg) works without uploads. Restaurant and dish IDs depend on the database.

## Check the build and troubleshoot

```powershell
# Run from the project root
Push-Location .\frontend
npm.cmd run typecheck
npm.cmd run build
Pop-Location
Push-Location .\backend
mvn.cmd package
Pop-Location
Invoke-RestMethod http://localhost:8080/actuator/health
(Invoke-RestMethod http://localhost:8080/api/foods).Count
```

The build checks compilation and packaging. There is no bundled automated test suite. For a manual check, try a wrong password, sign in, search for a dish and verify the cart and checkout totals. Use a separate test database for order changes. Keep payment keys empty during local checks.

| Symptom | What to check |
| --- | --- |
| Network error on login, status or assignment | Check API health first. Verify the exact browser origin, backend CORS list and frontend API origin. Restart both after environment changes. A browser OPTIONS request should return 200 and allow the frontend origin. |
| Invalid email or password | Use the correct role-specific login page. Changing the seeder password does not reset existing accounts. |
| MySQL access denied or connection refused | Verify the service, host, port, schema and credentials using the MySQL client. Check the backend working directory. |
| Port is in use | Check `Get-NetTCPConnection -State Listen -LocalPort 5173,8080`. Reuse the running app or stop its own terminal before starting another copy. |
| No dishes or missing pictures | Clear filters, check the selected city and availability, and compare the API results with MySQL. Uploaded files require the matching uploads folder. Remote images require internet access. |
| Order missing after confirmation | A placed-only filter hides confirmed orders. Check all statuses. Unpaid online orders do not enter the fulfilment queue. |
| Online payment unavailable | Use cash on delivery for local orders. Avoid submitting an online order without configured keys. |

For a packaged API, run `java -jar target/bitezy-backend-1.0.0.jar` from `backend` after Maven packaging, with the other API process stopped. The frontend build is in `frontend/dist`. The optional Dockerfile builds the API with Java 17. Password reset links are written to backend logs in this development project. Keep logs private and configure a secure email workflow before public use.
