using Microsoft.EntityFrameworkCore;
using ShopApi.Models;
using System.Security.Cryptography;
using System.Text;

namespace ShopApi.Data;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        // Ensure database is created
        await context.Database.EnsureCreatedAsync();

        // Check if data already exists
        if (await context.Users.AnyAsync() || await context.Products.AnyAsync())
        {
            return; // Database has been seeded
        }

        // Seed Users
        var users = new List<User>
        {
            new User
            {
                Username = "testuser",
                Email = "test@example.com",
                PasswordHash = HashPassword("password123"),
                FirstName = "Test",
                LastName = "User",
                CreatedAt = DateTime.UtcNow
            },
            new User
            {
                Username = "admin",
                Email = "admin@example.com",
                PasswordHash = HashPassword("admin123"),
                FirstName = "Admin",
                LastName = "User",
                CreatedAt = DateTime.UtcNow
            },
            new User
            {
                Username = "johndoe",
                Email = "john.doe@example.com",
                PasswordHash = HashPassword("john123"),
                FirstName = "John",
                LastName = "Doe",
                CreatedAt = DateTime.UtcNow
            }
        };

        await context.Users.AddRangeAsync(users);
        await context.SaveChangesAsync();

        // Seed Products
        var products = new List<Product>
        {
            new Product
            {
                Name = "Wireless Bluetooth Headphones",
                Description = "High-quality wireless headphones with noise cancellation and 30-hour battery life.",
                Price = 199.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=Headphones",
                StockQuantity = 50,
                Category = "Electronics",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Smartphone Case",
                Description = "Durable protective case for smartphones with shock absorption and wireless charging compatibility.",
                Price = 29.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=Phone+Case",
                StockQuantity = 100,
                Category = "Accessories",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Laptop Stand",
                Description = "Adjustable aluminum laptop stand for better ergonomics and cooling.",
                Price = 79.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=Laptop+Stand",
                StockQuantity = 25,
                Category = "Office",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "USB-C Hub",
                Description = "Multi-port USB-C hub with HDMI, USB 3.0, and SD card reader.",
                Price = 49.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=USB+Hub",
                StockQuantity = 75,
                Category = "Electronics",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Wireless Mouse",
                Description = "Ergonomic wireless mouse with precision tracking and long battery life.",
                Price = 39.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=Mouse",
                StockQuantity = 60,
                Category = "Electronics",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Mechanical Keyboard",
                Description = "RGB backlit mechanical keyboard with blue switches and programmable keys.",
                Price = 129.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=Keyboard",
                StockQuantity = 30,
                Category = "Electronics",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Desk Organizer",
                Description = "Bamboo desk organizer with multiple compartments for office supplies.",
                Price = 24.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=Organizer",
                StockQuantity = 40,
                Category = "Office",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Portable Charger",
                Description = "10000mAh portable power bank with fast charging and multiple ports.",
                Price = 34.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=Power+Bank",
                StockQuantity = 80,
                Category = "Electronics",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Coffee Mug",
                Description = "Insulated stainless steel coffee mug that keeps drinks hot for hours.",
                Price = 19.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=Coffee+Mug",
                StockQuantity = 120,
                Category = "Kitchen",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            },
            new Product
            {
                Name = "Notebook Set",
                Description = "Set of 3 premium notebooks with dotted pages and elastic bands.",
                Price = 15.99m,
                ImageUrl = "https://via.placeholder.com/300x300?text=Notebooks",
                StockQuantity = 90,
                Category = "Office",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            }
        };

        await context.Products.AddRangeAsync(products);
        await context.SaveChangesAsync();

        // Seed some cart items for the test user
        var testUser = await context.Users.FirstAsync(u => u.Username == "testuser");
        var sampleProducts = await context.Products.Take(3).ToListAsync();

        var cartItems = new List<CartItem>
        {
            new CartItem
            {
                UserId = testUser.Id,
                ProductId = sampleProducts[0].Id,
                Quantity = 1,
                CreatedAt = DateTime.UtcNow
            },
            new CartItem
            {
                UserId = testUser.Id,
                ProductId = sampleProducts[1].Id,
                Quantity = 2,
                CreatedAt = DateTime.UtcNow
            }
        };

        await context.CartItems.AddRangeAsync(cartItems);
        await context.SaveChangesAsync();

        // Seed a welcome notification for the test user
        var welcomeNotification = new Notification
        {
            UserId = testUser.Id,
            Message = "Welcome to our shop! Enjoy browsing our products.",
            Type = NotificationType.LoginWelcome,
            Status = NotificationStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        await context.Notifications.AddAsync(welcomeNotification);
        await context.SaveChangesAsync();
    }

    private static string HashPassword(string password)
    {
        // Simple password hashing for demo purposes
        // In production, use BCrypt or similar
        using var sha256 = SHA256.Create();
        var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password + "salt"));
        return Convert.ToBase64String(hashedBytes);
    }
}
