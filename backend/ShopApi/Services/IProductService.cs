using ShopApi.DTOs;

namespace ShopApi.Services;

public interface IProductService
{
    Task<ApiResponseDto<PagedResultDto<ProductDto>>> GetPagedProductsAsync(PaginationQueryDto query);
    Task<ApiResponseDto<ProductDto>> GetProductByIdAsync(int id);
    Task<ApiResponseDto<ProductDto>> CreateProductAsync(CreateProductDto createProductDto);
    Task<ApiResponseDto<ProductDto>> UpdateProductAsync(int id, UpdateProductDto updateProductDto);
    Task<ApiResponseDto<bool>> DeleteProductAsync(int id);
    Task<ApiResponseDto<IEnumerable<ProductDto>>> GetProductsByCategoryAsync(string category);
    Task<ApiResponseDto<IEnumerable<string>>> GetCategoriesAsync();
}
