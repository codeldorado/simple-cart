# Shop Application - Full-Stack E-Commerce Platform

A modern, full-stack e-commerce application built with .NET 8 Web API and React 18, demonstrating clean architecture principles, modern development practices, and comprehensive functionality.

## Quick Start

### Prerequisites
- .NET 8 SDK
- Node.js 18+
- SQL Server Express LocalDB

### Running the Application

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd shop-application
   ```

2. **Start the Backend API**
   ```bash
   cd backend/ShopApi
   dotnet restore
   dotnet ef database update
   dotnet run
   ```
   API will be available at `http://localhost:5091`

3. **Start the Frontend (in a new terminal)**
   ```bash
   cd frontend/shop-frontend
   npm install
   npm run dev
   ```
   Frontend will be available at `http://localhost:5173`

4. **Test Login Credentials**
   - Username: testuser
   - Password: password123

## Features

### Authentication & Authorization
- JWT-based authentication with secure token handling
- User registration and login functionality
- Protected routes and API endpoints
- Persistent authentication state

### Product Management
- Product listing with infinite scroll
- Search and filtering capabilities
- Category-based organization
- Responsive product cards with detailed information

### Shopping Cart
- Add/remove items with quantity management
- Real-time cart updates and persistence
- Cart summary with totals and shipping calculations
- localStorage persistence for offline capability

### Notification System
- Post-login welcome notifications
- Real-time notification status tracking
- Comprehensive notification management interface
- Notification badge in navigation header

## Database Schema

### Core Entities
- Users - Authentication and user profiles
- Products - Product catalog with categories and pricing
- CartItems - Shopping cart persistence
- Notifications - User notification system

### Relationships
- Users to CartItems (One-to-Many)
- Users to Notifications (One-to-Many)
- Products to CartItems (One-to-Many)

## Development

### Backend Development
```bash
# Run with hot reload
cd backend/ShopApi
dotnet watch run

# Run tests
cd backend/ShopApi.Tests
dotnet test

# Create new migration
dotnet ef migrations add MigrationName

# Update database
dotnet ef database update
```

### Frontend Development
```bash
# Development server with hot reload
cd frontend/shop-frontend
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npm run type-check
```

## Testing

### Backend Testing
- xUnit testing framework
- Moq for mocking dependencies
- EntityFrameworkCore.InMemory for database testing
- Service instantiation and basic functionality tests

### Test Coverage
- Authentication service validation
- Product service error handling
- Cart service operations
- Notification service functionality
- Domain model integrity

## Deployment Considerations

### Backend Deployment
- Configure production connection strings
- Set up proper JWT secrets and configuration
- Enable HTTPS and security headers
- Configure CORS for production domains

### Frontend Deployment
- Build optimized production bundle
- Configure environment variables for API endpoints
- Set up proper routing for SPA deployment
- Enable gzip compression and caching

## Performance Optimizations

### Backend
- Entity Framework query optimization
- Pagination for large datasets
- Proper indexing on database tables
- Async/await patterns throughout

### Frontend
- Infinite scroll for product listings
- Optimistic updates for better UX
- Component lazy loading
- Efficient state management with Zustand

## Security Features

### Backend Security
- JWT token validation and expiration
- Password hashing with BCrypt
- Input validation with FluentValidation
- CORS configuration for cross-origin requests

### Frontend Security
- Secure token storage and management
- Protected route implementation
- XSS prevention with proper data handling
- CSRF protection through token-based auth

## Future Enhancements

### Planned Features
- Order Management - Complete order processing workflow
- Payment Integration - Stripe/PayPal payment processing
- Admin Dashboard - Product and user management interface
- Email Notifications - SMTP integration for notifications
- Advanced Search - Elasticsearch integration
- Product Reviews - User review and rating system
- Inventory Management - Stock tracking and alerts
- Multi-language Support - i18n implementation

### Technical Improvements
- Comprehensive Testing - Integration and E2E tests
- Performance Monitoring - Application insights and logging
- Caching Strategy - Redis for session and data caching
- API Documentation - Swagger/OpenAPI documentation
- CI/CD Pipeline - Automated testing and deployment
- Docker Containerization - Container-based deployment
- Microservices Architecture - Service decomposition
- Real-time Features - SignalR for live updates

## API Documentation

### Authentication Endpoints
- POST /api/auth/login - User login
- POST /api/auth/register - User registration

### Product Endpoints
- GET /api/products - Get paginated products
- GET /api/products/{id} - Get product by ID

### Cart Endpoints
- GET /api/cart - Get user cart
- POST /api/cart - Add item to cart
- PUT /api/cart/{id} - Update cart item
- DELETE /api/cart/{id} - Remove cart item
- DELETE /api/cart - Clear cart
- GET /api/cart/summary - Get cart summary

### Notification Endpoints
- GET /api/notifications - Get user notifications
- POST /api/notifications/{id}/read - Mark notification as read
- POST /api/notifications/read-all - Mark all as read
- GET /api/notifications/status - Get notification status
- POST /api/notifications/welcome - Trigger welcome notification