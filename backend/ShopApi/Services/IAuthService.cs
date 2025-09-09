using ShopApi.DTOs;

namespace ShopApi.Services;

public interface IAuthService
{
    Task<ApiResponseDto<LoginResponseDto>> LoginAsync(LoginRequestDto loginRequest);
    Task<ApiResponseDto<UserDto>> RegisterAsync(RegisterRequestDto registerRequest);
    Task<ApiResponseDto<UserDto>> GetUserByIdAsync(int userId);
    bool ValidateToken(string token);
    string GenerateJwtToken(int userId, string username, string email);
}
