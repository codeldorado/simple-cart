# Shop Application - Full-Stack E-Commerce Platform

A modern, full-stack e-commerce application built with .NET 8 Web API and React 18, demonstrating clean architecture principles, modern development practices, and comprehensive functionality.

## Quick Start

### Prerequisites
- .NET 8 SDK
- Node.js 18+
- SQL Server Express LocalDB (or SQL Server)

### Environment Variables
No additional environment variables are required for local development. The application uses default configurations:
- **Backend**: Uses LocalDB connection string and development JWT settings
- **Frontend**: Configured to connect to `http://localhost:5091` for API calls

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
   dotnet ef database update  # Creates database and applies migrations
   dotnet run                 # Starts API server
   ```
   API will be available at `http://localhost:5091`

   **Database Setup**: The application automatically creates the database and applies migrations on first run. Seed data includes test users and sample products.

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

### Seed Data
The application automatically seeds the database with:
- **Test Users**: Pre-configured user accounts for testing
- **Sample Products**: 50+ products across multiple categories (Electronics, Clothing, Books, Home & Garden)
- **Categories**: Organized product categorization
- **Initial Data**: All necessary data to test the complete application flow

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

## Architecture Decisions & Trade-offs

### Backend Architecture

**Clean Architecture Pattern**
- **Decision**: Implemented Controllers → Services → Repositories pattern
- **Trade-off**: More initial complexity vs. better maintainability and testability
- **Rationale**: Provides clear separation of concerns and makes the codebase easier to test and extend

**Entity Framework Core with Code-First**
- **Decision**: Used EF Core with migrations for database management
- **Trade-off**: ORM overhead vs. development speed and type safety
- **Rationale**: Faster development, automatic migrations, and strong typing outweigh performance costs for this scale

**JWT Authentication**
- **Decision**: Stateless JWT tokens instead of session-based auth
- **Trade-off**: Token management complexity vs. scalability
- **Rationale**: Better for API-first architecture and easier to scale horizontally

### Frontend Architecture

**React with TypeScript**
- **Decision**: TypeScript for type safety and better developer experience
- **Trade-off**: Additional build complexity vs. reduced runtime errors
- **Rationale**: Type safety prevents many common bugs and improves maintainability

**Zustand for State Management**
- **Decision**: Zustand instead of Redux or Context API
- **Trade-off**: Less ecosystem vs. simplicity and performance
- **Rationale**: Minimal boilerplate, excellent TypeScript support, and sufficient for application complexity

**Material-UI Component Library**
- **Decision**: MUI for consistent design system
- **Trade-off**: Bundle size vs. development speed
- **Rationale**: Rapid prototyping, accessibility features, and professional appearance

**Infinite Scroll Pagination**
- **Decision**: Intersection Observer API for infinite scroll
- **Trade-off**: Complex implementation vs. better UX
- **Rationale**: Better user experience for product browsing, reduces server load

### Data Management

**Optimistic Updates**
- **Decision**: Update UI immediately, sync with server asynchronously
- **Trade-off**: Complexity in error handling vs. perceived performance
- **Rationale**: Significantly improves user experience, especially for cart operations

**localStorage Persistence**
- **Decision**: Persist cart data locally for offline capability
- **Trade-off**: Data synchronization complexity vs. user convenience
- **Rationale**: Prevents cart loss on page refresh, improves user experience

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

## What I Would Do Next With More Time

### Immediate Priorities (Next Sprint)

**Enhanced Testing Coverage**
- Integration tests for API endpoints with real database
- End-to-end tests using Playwright or Cypress
- Component testing for React components with React Testing Library
- Performance testing for API endpoints under load

**Production Readiness**
- Comprehensive error handling and user-friendly error messages
- Logging and monitoring with structured logging (Serilog)
- Health checks for database and external dependencies
- Rate limiting and API throttling

**User Experience Improvements**
- Loading skeletons for better perceived performance
- Offline support with service workers
- Progressive Web App (PWA) capabilities
- Better mobile responsiveness and touch interactions

### Medium-term Features (Next Month)

**Order Management System**
- Complete checkout flow with order creation
- Order history and status tracking
- Order confirmation emails
- Invoice generation

**Enhanced Product Features**
- Product image galleries with zoom functionality
- Product variants (size, color) with inventory tracking
- Product recommendations based on browsing history
- Advanced filtering and sorting options

**Admin Dashboard**
- Product management (CRUD operations)
- User management and analytics
- Order management and fulfillment
- Inventory tracking and low-stock alerts

### Long-term Vision (Next Quarter)

**Scalability & Performance**
- Redis caching for frequently accessed data
- CDN integration for static assets
- Database query optimization and indexing
- Horizontal scaling with load balancers

**Advanced Features**
- Real-time notifications with SignalR
- Advanced search with Elasticsearch
- Product reviews and ratings system
- Wishlist functionality
- Social login integration (Google, Facebook)

**Business Intelligence**
- Analytics dashboard for sales metrics
- A/B testing framework for feature experiments
- Customer behavior tracking
- Inventory forecasting

### Technical Debt & Improvements

**Code Quality**
- Implement comprehensive code coverage targets (>80%)
- Set up automated code quality checks (SonarQube)
- Refactor complex components into smaller, reusable pieces
- Implement proper error boundaries in React

**Security Enhancements**
- Implement refresh token rotation
- Add two-factor authentication
- Security headers and OWASP compliance
- Regular security audits and penetration testing

**DevOps & Infrastructure**
- Docker containerization for consistent deployments
- Kubernetes orchestration for production scaling
- CI/CD pipeline with automated testing and deployment
- Infrastructure as Code (Terraform/ARM templates)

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

## API Testing

### HTTP Test File
The project includes a comprehensive HTTP test file at `backend/ShopApi/ShopApi.http` that can be used with:
- Visual Studio Code REST Client extension
- JetBrains HTTP Client
- Any HTTP client that supports .http files

### Test Coverage
The HTTP file includes tests for:
- **Authentication**: Login and registration with proper error handling
- **Products**: Paginated product listing and individual product retrieval
- **Cart Operations**: Full CRUD operations with authentication headers
- **Notifications**: Complete notification management workflow

### Usage Example
```http
### Login to get JWT token
POST http://localhost:5091/api/auth/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "password123"
}

### Use token in subsequent requests
GET http://localhost:5091/api/cart
Authorization: Bearer {{auth_token}}
```

### Alternative Testing Tools
For teams preferring GUI tools:
- **Postman Collection**: Import the HTTP file or manually create requests
- **Insomnia**: Supports HTTP file import
- **Thunder Client**: VS Code extension with GUI interface