# Ember Finance Tracker

## Overview
Ember Finance Tracker is a web application designed to help the Ember team track financial records efficiently. The application allows users to input financial data, including income and expenses, and provides features for automatic conversion of black money to white money.

## Features
- **Financial Record Management**: Users can enter details about who earned money, when, and from which project.
- **Automatic Conversion**: Black money is automatically converted to white money at a rate of 0.75.
- **Direct Income Entry**: Users can input amounts directly in white money.
- **Expense Reports**: Generate reports to track expenses and overall financial health.
- **User-Friendly Interface**: Built with reusable UI components for easy navigation and data entry.

## Project Structure
```
ember-finance-tracker
├── frontend
│   └── ember-app
│       ├── app
│       │   ├── components
│       │   ├── models
│       │   ├── routes
│       │   ├── services
│       │   ├── controllers
│       │   └── templates
│       ├── config
│       ├── tests
│       └── package.json
├── backend
│   └── api
│       ├── src
│       │   ├── controllers
│       │   ├── routes
│       │   ├── services
│       │   ├── models
│       │   ├── validators
│       │   └── index.ts
│       ├── prisma
│       │   └── schema.prisma
│       ├── migrations
│       ├── package.json
│       └── tsconfig.json
├── db
│   ├── seeds
│   └── migrations
├── scripts
│   └── import-sample-data.sh
├── tests
│   ├── e2e
│   └── integration
├── .env.example
├── docker-compose.yml
├── package.json
├── tsconfig.json
└── README.md
```

## Setup Instructions
1. **Clone the Repository**: 
   ```
   git clone <repository-url>
   cd ember-finance-tracker
   ```

2. **Install Dependencies**:
   - For the frontend:
     ```
     cd frontend/ember-app
     npm install
     ```
   - For the backend:
     ```
     cd backend/api
     npm install
     ```

3. **Configure Environment Variables**:
   - Copy `.env.example` to `.env` and update the necessary variables.

4. **Run the Application**:
   - Start the backend server:
     ```
     cd backend/api
     npm start
     ```
   - Start the frontend application:
     ```
     cd frontend/ember-app
     npm start
     ```

## Usage
- Access the application through your web browser at `http://localhost:4200`.
- Use the provided forms to enter financial records and view reports.

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for details.