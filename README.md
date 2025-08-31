# RetailTech E-commerce Platform

A full-stack e-commerce application built with Node.js, Express, React, and PostgreSQL for RetailTech Solutions Pvt. Ltd.

## 🚀 Features

### Backend (Node.js + Express)
- **Authentication & Authorization**: JWT-based auth with role-based access control
- **RESTful APIs**: Complete CRUD operations for all entities
- **Database**: PostgreSQL with optimized queries and indexing
- **Security**: Helmet, CORS, input validation, and password hashing
- **Error Handling**: Comprehensive error handling and logging

### Frontend (React)
- **Modern UI**: Responsive design with Tailwind CSS
- **State Management**: React Query for server state management
- **Authentication**: Protected routes and role-based access
- **Admin Dashboard**: Complete admin panel for managing products, orders, and customers
- **Customer Features**: Product browsing, cart, orders, and profile management

### Core Modules
1. **User Management**: Registration, login, profile management
2. **Product Catalog**: Product CRUD, categories, search, and filtering
3. **Order Management**: Cart, checkout, order tracking, and status updates
4. **Customer Management**: Customer profiles and information
5. **Sales Analytics**: Revenue tracking, payment methods, and reporting
6. **Admin Panel**: Complete administrative interface

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (jsonwebtoken)
- **Security**: bcryptjs, helmet, cors
- **Validation**: express-validator
- **Logging**: morgan

### Frontend
- **Framework**: React 18
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS
- **State Management**: React Query
- **Forms**: React Hook Form
- **Icons**: Heroicons
- **Notifications**: React Hot Toast

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd retailtech-ecommerce
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Database Setup

#### Create PostgreSQL Database
```sql
CREATE DATABASE retailtech_db;
CREATE USER your_username WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE retailtech_db TO your_username;
```

#### Run Database Schema
```bash
cd backend
psql -U your_username -d retailtech_db -f database/schema.sql
```

### 4. Environment Configuration

#### Backend Environment (.env)
Create `backend/.env` file:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=retailtech_db
DB_USER=your_username
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

### 5. Start the Application

#### Development Mode
```bash
# Start both backend and frontend concurrently
npm run dev

# Or start individually:
# Backend (from root)
npm run server

# Frontend (from root)
npm run client
```

#### Production Mode
```bash
# Build frontend
npm run build

# Start backend
cd backend
npm start
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `GET /api/auth/verify` - Verify JWT token

### Products
- `GET /api/products` - Get all products (with filtering)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (Admin)
- `PUT /api/categories/:id` - Update category (Admin)
- `DELETE /api/categories/:id` - Delete category (Admin)

### Customers
- `GET /api/customers` - Get all customers (Admin)
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create customer profile
- `PUT /api/customers/:id` - Update customer profile

### Orders
- `GET /api/orders` - Get orders (user's own or all for admin)
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id/status` - Update order status (Admin)
- `PATCH /api/orders/:id/cancel` - Cancel order

### Sales
- `GET /api/sales` - Get sales transactions (Admin)
- `GET /api/sales/analytics` - Get sales analytics (Admin)
- `POST /api/sales` - Create sale transaction (Admin)

## 👥 User Roles

### Customer
- Browse products and categories
- Manage profile and addresses
- Add items to cart and place orders
- View order history and track orders
- Cancel pending orders

### Admin
- All customer permissions
- Manage products and categories
- View and manage all orders
- Access sales analytics and reports
- Manage customer accounts
- Update order statuses

## 🔐 Demo Credentials

### Admin Account
- **Email**: admin@retailtech.com
- **Password**: admin123

### Customer Account
- **Email**: customer@retailtech.com
- **Password**: customer123

## 📱 Application Structure

```
retailtech-ecommerce/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── database/
│   │   └── schema.sql
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── categories.js
│   │   ├── customers.js
│   │   ├── orders.js
│   │   └── sales.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
├── package.json
└── README.md
```

## 🚀 Deployment

### Using Docker (Recommended)
```bash
# Build and run with Docker Compose
docker-compose up --build
```

### Manual Deployment
1. Set up PostgreSQL database on your server
2. Configure environment variables for production
3. Build the React frontend: `npm run build`
4. Deploy backend to your server (PM2 recommended)
5. Serve frontend build files with nginx or similar

### Cloud Deployment Options
- **Backend**: Heroku, AWS EC2, DigitalOcean, Railway
- **Database**: AWS RDS, Heroku Postgres, DigitalOcean Managed Database
- **Frontend**: Netlify, Vercel, AWS S3 + CloudFront

## 🧪 Testing

```bash
# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm test
```

## 📊 Database Schema

### Key Tables
- **users**: User authentication and basic info
- **customers**: Extended customer profiles
- **categories**: Product categories
- **products**: Product catalog
- **orders**: Order information
- **order_items**: Order line items
- **sales**: Sales transactions

## 🔧 Configuration

### Backend Configuration
- Database connection settings
- JWT secret and expiration
- CORS origins
- Server port and environment

### Frontend Configuration
- API base URL (proxy in development)
- Tailwind CSS customization
- React Query settings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact: support@retailtech.com

## 🔄 Version History

- **v1.0.0**: Initial release with core e-commerce functionality
- Full-stack application with authentication
- Admin panel and customer interface
- Order management and sales analytics

---

**RetailTech Solutions Pvt. Ltd.**  
*Empowering retail through technology*
