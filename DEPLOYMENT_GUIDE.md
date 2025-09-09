# Deployment Guide - Shop Application

## Production Deployment

### Prerequisites for Production

- **Server Requirements**
  - Windows Server 2019+ or Linux (Ubuntu 20.04+)
  - .NET 8 Runtime
  - SQL Server 2019+ or Azure SQL Database
  - IIS (Windows) or Nginx (Linux)
  - SSL Certificate for HTTPS

- **Development Tools**
  - Visual Studio 2022 or VS Code
  - SQL Server Management Studio
  - Git for version control

## Backend Deployment (.NET 8 Web API)

### 1. Production Configuration

#### appsettings.Production.json
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=your-production-server;Database=ShopDb;Trusted_Connection=true;MultipleActiveResultSets=true;TrustServerCertificate=true"
  },
  "Jwt": {
    "Key": "your-super-secure-jwt-key-minimum-32-characters",
    "Issuer": "https://your-domain.com",
    "Audience": "https://your-domain.com",
    "ExpiryInHours": 24
  },
  "Logging": {
    "LogLevel": {
      "Default": "Warning",
      "Microsoft.AspNetCore": "Warning",
      "ShopApi": "Information"
    }
  },
  "AllowedHosts": "your-domain.com,www.your-domain.com"
}
```

#### Environment Variables
```bash
# Set production environment
export ASPNETCORE_ENVIRONMENT=Production

# Database connection (alternative to appsettings)
export ConnectionStrings__DefaultConnection="your-connection-string"

# JWT configuration
export Jwt__Key="your-jwt-secret-key"
export Jwt__Issuer="https://your-domain.com"
```

### 2. Database Deployment

#### Production Database Setup
```bash
# Apply migrations to production database
dotnet ef database update --configuration Release

# Or use SQL scripts for controlled deployment
dotnet ef migrations script --output migration-script.sql
```

#### Database Security
```sql
-- Create dedicated application user
CREATE LOGIN ShopApiUser WITH PASSWORD = 'SecurePassword123!';
CREATE USER ShopApiUser FOR LOGIN ShopApiUser;

-- Grant minimal required permissions
ALTER ROLE db_datareader ADD MEMBER ShopApiUser;
ALTER ROLE db_datawriter ADD MEMBER ShopApiUser;
ALTER ROLE db_ddladmin ADD MEMBER ShopApiUser; -- For migrations only
```

### 3. Application Deployment

#### Build and Publish
```bash
# Build for production
dotnet build --configuration Release

# Publish self-contained deployment
dotnet publish --configuration Release --self-contained true --runtime win-x64 --output ./publish

# Or framework-dependent deployment
dotnet publish --configuration Release --output ./publish
```

#### IIS Deployment (Windows)
```xml
<!-- web.config for IIS -->
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <location path="." inheritInChildApplications="false">
    <system.webServer>
      <handlers>
        <add name="aspNetCore" path="*" verb="*" modules="AspNetCoreModuleV2" resourceType="Unspecified" />
      </handlers>
      <aspNetCore processPath="dotnet" 
                  arguments=".\ShopApi.dll" 
                  stdoutLogEnabled="false" 
                  stdoutLogFile=".\logs\stdout" 
                  hostingModel="inprocess" />
    </system.webServer>
  </location>
</configuration>
```

#### Nginx Deployment (Linux)
```nginx
# /etc/nginx/sites-available/shopapi
server {
    listen 80;
    server_name your-api-domain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### Systemd Service (Linux)
```ini
# /etc/systemd/system/shopapi.service
[Unit]
Description=Shop API
After=network.target

[Service]
Type=notify
ExecStart=/usr/bin/dotnet /var/www/shopapi/ShopApi.dll
Restart=always
RestartSec=10
KillSignal=SIGINT
SyslogIdentifier=shopapi
User=www-data
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=DOTNET_PRINT_TELEMETRY_MESSAGE=false

[Install]
WantedBy=multi-user.target
```

## Frontend Deployment (React + Vite)

### 1. Production Build Configuration

#### .env.production
```bash
VITE_API_BASE_URL=https://api.your-domain.com
VITE_APP_TITLE=Shop Application
VITE_ENABLE_ANALYTICS=true
```

#### vite.config.ts Production Settings
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          mui: ['@mui/material', '@mui/icons-material'],
          router: ['react-router-dom']
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true
  }
})
```

### 2. Build and Deploy

#### Build for Production
```bash
# Install dependencies
npm ci --only=production

# Build optimized bundle
npm run build

# Preview production build locally
npm run preview
```

#### Static File Deployment
```bash
# Deploy to web server
rsync -avz --delete dist/ user@server:/var/www/html/

# Or using SCP
scp -r dist/* user@server:/var/www/html/
```

### 3. Web Server Configuration

#### Nginx Configuration
```nginx
# /etc/nginx/sites-available/shop-frontend
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    root /var/www/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Handle client-side routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
}
```

#### Apache Configuration (.htaccess)
```apache
# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Cache static assets
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/ico "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
</IfModule>

# Handle client-side routing
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    RewriteRule ^index\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</IfModule>
```

## Docker Deployment

### Backend Dockerfile
```dockerfile
# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["ShopApi/ShopApi.csproj", "ShopApi/"]
RUN dotnet restore "ShopApi/ShopApi.csproj"
COPY . .
WORKDIR "/src/ShopApi"
RUN dotnet build "ShopApi.csproj" -c Release -o /app/build
RUN dotnet publish "ShopApi.csproj" -c Release -o /app/publish

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 80
EXPOSE 443
ENTRYPOINT ["dotnet", "ShopApi.dll"]
```

### Frontend Dockerfile
```dockerfile
# Build stage
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose
```yaml
version: '3.8'

services:
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "5091:80"
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__DefaultConnection=Server=db;Database=ShopDb;User=sa;Password=YourPassword123!;TrustServerCertificate=true
    depends_on:
      - db

  frontend:
    build:
      context: ./frontend/shop-frontend
      dockerfile: Dockerfile
    ports:
      - "80:80"
    depends_on:
      - api

  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourPassword123!
    ports:
      - "1433:1433"
    volumes:
      - sqldata:/var/opt/mssql

volumes:
  sqldata:
```

## SSL/HTTPS Configuration

### Let's Encrypt with Certbot
```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Nginx HTTPS Configuration
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;
    
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    # HSTS
    add_header Strict-Transport-Security "max-age=63072000" always;
    
    root /var/www/html;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

## Monitoring and Maintenance

### Health Checks
```csharp
// Program.cs
builder.Services.AddHealthChecks()
    .AddDbContext<ApplicationDbContext>()
    .AddCheck("api", () => HealthCheckResult.Healthy("API is running"));

app.MapHealthChecks("/health");
```

### Logging Configuration
```json
{
  "Serilog": {
    "Using": ["Serilog.Sinks.File", "Serilog.Sinks.Console"],
    "MinimumLevel": "Information",
    "WriteTo": [
      {
        "Name": "File",
        "Args": {
          "path": "/var/log/shopapi/log-.txt",
          "rollingInterval": "Day",
          "retainedFileCountLimit": 30
        }
      }
    ]
  }
}
```

### Backup Strategy
```bash
#!/bin/bash
# Database backup script
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/shopdb"
DB_NAME="ShopDb"

# Create backup
sqlcmd -S localhost -Q "BACKUP DATABASE [$DB_NAME] TO DISK = '$BACKUP_DIR/shopdb_$DATE.bak'"

# Cleanup old backups (keep 30 days)
find $BACKUP_DIR -name "*.bak" -mtime +30 -delete
```

## CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup .NET
      uses: actions/setup-dotnet@v3
      with:
        dotnet-version: 8.0.x
        
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: 18
        
    - name: Build Backend
      run: |
        cd backend/ShopApi
        dotnet restore
        dotnet build --configuration Release
        dotnet publish --configuration Release --output ./publish
        
    - name: Build Frontend
      run: |
        cd frontend/shop-frontend
        npm ci
        npm run build
        
    - name: Deploy to Server
      run: |
        # Deploy using your preferred method
        # rsync, scp, or deployment tools
```

This deployment guide provides comprehensive instructions for deploying the Shop Application to production environments with proper security, performance, and monitoring considerations.
