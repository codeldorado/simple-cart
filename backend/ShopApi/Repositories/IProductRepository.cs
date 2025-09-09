using ShopApi.Models;
using ShopApi.DTOs;

namespace ShopApi.Repositories;

public interface IProductRepository
{
    Task<PagedResultDto<Product>> GetPagedAsync(PaginationQueryDto query);
    Task<Product?> GetByIdAsync(int id);
    Task<Product> CreateAsync(Product product);
    Task<Product> UpdateAsync(Product product);
    Task<bool> DeleteAsync(int id);
    Task<IEnumerable<Product>> GetByCategoryAsync(string category);
    Task<IEnumerable<string>> GetCategoriesAsync();
    Task<bool> ExistsAsync(int id);
}
