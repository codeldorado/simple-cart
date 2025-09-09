using Xunit;
using Moq;
using Microsoft.Extensions.Logging;
using ShopApi.Services;
using ShopApi.Repositories;
using ShopApi.DTOs;
using ShopApi.Models;

namespace ShopApi.Tests;

public class SimpleServiceTests
{
    [Fact]
    public void AuthService_CanBeInstantiated()
    {
        // Arrange
        var mockUserRepository = new Mock<IUserRepository>();
        var mockMapper = new Mock<AutoMapper.IMapper>();
        var mockConfiguration = new Mock<Microsoft.Extensions.Configuration.IConfiguration>();
        var mockLogger = new Mock<ILogger<AuthService>>();

        // Act & Assert - Should not throw
        var authService = new AuthService(
            mockUserRepository.Object,
            mockMapper.Object,
            mockConfiguration.Object,
            mockLogger.Object);

        Assert.NotNull(authService);
    }

    [Fact]
    public void ProductService_CanBeInstantiated()
    {
        // Arrange
        var mockProductRepository = new Mock<IProductRepository>();
        var mockMapper = new Mock<AutoMapper.IMapper>();
        var mockLogger = new Mock<ILogger<ProductService>>();

        // Act & Assert - Should not throw
        var productService = new ProductService(
            mockProductRepository.Object,
            mockMapper.Object,
            mockLogger.Object);

        Assert.NotNull(productService);
    }

    [Fact]
    public void CartService_CanBeInstantiated()
    {
        // Arrange
        var mockCartRepository = new Mock<ICartRepository>();
        var mockProductRepository = new Mock<IProductRepository>();
        var mockMapper = new Mock<AutoMapper.IMapper>();
        var mockLogger = new Mock<ILogger<CartService>>();

        // Act & Assert - Should not throw
        var cartService = new CartService(
            mockCartRepository.Object,
            mockProductRepository.Object,
            mockMapper.Object,
            mockLogger.Object);

        Assert.NotNull(cartService);
    }

    [Fact]
    public void NotificationService_CanBeInstantiated()
    {
        // Arrange
        var mockNotificationRepository = new Mock<INotificationRepository>();
        var mockUserRepository = new Mock<IUserRepository>();
        var mockMapper = new Mock<AutoMapper.IMapper>();
        var mockLogger = new Mock<ILogger<NotificationService>>();

        // Act & Assert - Should not throw
        var notificationService = new NotificationService(
            mockNotificationRepository.Object,
            mockUserRepository.Object,
            mockMapper.Object,
            mockLogger.Object);

        Assert.NotNull(notificationService);
    }

    [Fact]
    public async Task AuthService_LoginAsync_WithNullUser_ReturnsError()
    {
        // Arrange
        var mockUserRepository = new Mock<IUserRepository>();
        var mockMapper = new Mock<AutoMapper.IMapper>();
        var mockConfiguration = new Mock<Microsoft.Extensions.Configuration.IConfiguration>();
        var mockLogger = new Mock<ILogger<AuthService>>();

        mockUserRepository.Setup(x => x.GetByUsernameAsync(It.IsAny<string>()))
            .ReturnsAsync((User)null);
        mockUserRepository.Setup(x => x.GetByEmailAsync(It.IsAny<string>()))
            .ReturnsAsync((User)null);

        var authService = new AuthService(
            mockUserRepository.Object,
            mockMapper.Object,
            mockConfiguration.Object,
            mockLogger.Object);

        var loginRequest = new LoginRequestDto { Username = "test", Password = "test" };

        // Act
        var result = await authService.LoginAsync(loginRequest);

        // Assert
        Assert.False(result.Success);
        Assert.Equal("Invalid username or password", result.Message);
    }

    [Fact]
    public async Task ProductService_GetProductByIdAsync_WithNullProduct_ReturnsError()
    {
        // Arrange
        var mockProductRepository = new Mock<IProductRepository>();
        var mockMapper = new Mock<AutoMapper.IMapper>();
        var mockLogger = new Mock<ILogger<ProductService>>();

        mockProductRepository.Setup(x => x.GetByIdAsync(It.IsAny<int>()))
            .ReturnsAsync((Product)null);

        var productService = new ProductService(
            mockProductRepository.Object,
            mockMapper.Object,
            mockLogger.Object);

        // Act
        var result = await productService.GetProductByIdAsync(1);

        // Assert
        Assert.False(result.Success);
        Assert.Equal("Product not found", result.Message);
    }

    [Fact]
    public async Task CartService_GetUserCartAsync_ReturnsSuccessResult()
    {
        // Arrange
        var mockCartRepository = new Mock<ICartRepository>();
        var mockProductRepository = new Mock<IProductRepository>();
        var mockMapper = new Mock<AutoMapper.IMapper>();
        var mockLogger = new Mock<ILogger<CartService>>();

        var cartItems = new List<CartItem>();
        var cartItemDtos = new List<CartItemDto>();

        mockCartRepository.Setup(x => x.GetUserCartItemsAsync(It.IsAny<int>()))
            .ReturnsAsync(cartItems);
        mockMapper.Setup(x => x.Map<IEnumerable<CartItemDto>>(It.IsAny<IEnumerable<CartItem>>()))
            .Returns(cartItemDtos);

        var cartService = new CartService(
            mockCartRepository.Object,
            mockProductRepository.Object,
            mockMapper.Object,
            mockLogger.Object);

        // Act
        var result = await cartService.GetUserCartAsync(1);

        // Assert
        Assert.True(result.Success);
        Assert.NotNull(result.Data);
    }

    [Fact]
    public async Task NotificationService_GetUserNotificationsAsync_ReturnsSuccessResult()
    {
        // Arrange
        var mockNotificationRepository = new Mock<INotificationRepository>();
        var mockUserRepository = new Mock<IUserRepository>();
        var mockMapper = new Mock<AutoMapper.IMapper>();
        var mockLogger = new Mock<ILogger<NotificationService>>();

        var notifications = new List<Notification>();
        var notificationDtos = new List<NotificationDto>();

        mockNotificationRepository.Setup(x => x.GetUserNotificationsAsync(1))
            .ReturnsAsync(notifications);
        mockMapper.Setup(x => x.Map<IEnumerable<NotificationDto>>(notifications))
            .Returns(notificationDtos);

        var notificationService = new NotificationService(
            mockNotificationRepository.Object,
            mockUserRepository.Object,
            mockMapper.Object,
            mockLogger.Object);

        // Act
        var result = await notificationService.GetUserNotificationsAsync(1);

        // Assert
        Assert.True(result.Success);
        Assert.NotNull(result.Data);
    }

    [Fact]
    public void User_Model_CanBeCreated()
    {
        // Arrange & Act
        var user = new User
        {
            Id = 1,
            Username = "testuser",
            Email = "test@example.com",
            PasswordHash = "hashedpassword"
        };

        // Assert
        Assert.Equal(1, user.Id);
        Assert.Equal("testuser", user.Username);
        Assert.Equal("test@example.com", user.Email);
        Assert.Equal("hashedpassword", user.PasswordHash);
    }

    [Fact]
    public void Product_Model_CanBeCreated()
    {
        // Arrange & Act
        var product = new Product
        {
            Id = 1,
            Name = "Test Product",
            Description = "Test Description",
            Price = 19.99m,
            Category = "Electronics",
            IsActive = true
        };

        // Assert
        Assert.Equal(1, product.Id);
        Assert.Equal("Test Product", product.Name);
        Assert.Equal(19.99m, product.Price);
        Assert.True(product.IsActive);
    }

    [Fact]
    public void Notification_Model_CanBeCreated()
    {
        // Arrange & Act
        var notification = new Notification
        {
            Id = 1,
            UserId = 1,
            Type = NotificationType.LoginWelcome,
            Message = "Welcome!",
            Status = NotificationStatus.Pending
        };

        // Assert
        Assert.Equal(1, notification.Id);
        Assert.Equal(1, notification.UserId);
        Assert.Equal(NotificationType.LoginWelcome, notification.Type);
        Assert.Equal("Welcome!", notification.Message);
        Assert.Equal(NotificationStatus.Pending, notification.Status);
    }

    [Fact]
    public void CartItem_Model_CanBeCreated()
    {
        // Arrange & Act
        var cartItem = new CartItem
        {
            Id = 1,
            UserId = 1,
            ProductId = 1,
            Quantity = 2
        };

        // Assert
        Assert.Equal(1, cartItem.Id);
        Assert.Equal(1, cartItem.UserId);
        Assert.Equal(1, cartItem.ProductId);
        Assert.Equal(2, cartItem.Quantity);
    }
}
