using AutoMapper;
using ShopApi.DTOs;
using ShopApi.Models;
using ShopApi.Repositories;

namespace ShopApi.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;
    private readonly ILogger<ProductService> _logger;

    public ProductService(
        IProductRepository productRepository,
        IMapper mapper,
        ILogger<ProductService> logger)
    {
        _productRepository = productRepository;
        _mapper = mapper;
        _logger = logger;
    }

    public async Task<ApiResponseDto<PagedResultDto<ProductDto>>> GetPagedProductsAsync(PaginationQueryDto query)
    {
        try
        {
            var pagedProducts = await _productRepository.GetPagedAsync(query);
            
            var productDtos = _mapper.Map<List<ProductDto>>(pagedProducts.Items);
            
            var result = new PagedResultDto<ProductDto>
            {
                Items = productDtos,
                TotalCount = pagedProducts.TotalCount,
                PageNumber = pagedProducts.PageNumber,
                PageSize = pagedProducts.PageSize
            };

            return ApiResponseDto<PagedResultDto<ProductDto>>.SuccessResult(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting paged products");
            return ApiResponseDto<PagedResultDto<ProductDto>>.ErrorResult("An error occurred while retrieving products");
        }
    }

    public async Task<ApiResponseDto<ProductDto>> GetProductByIdAsync(int id)
    {
        try
        {
            var product = await _productRepository.GetByIdAsync(id);
            if (product == null)
            {
                return ApiResponseDto<ProductDto>.ErrorResult("Product not found");
            }

            var productDto = _mapper.Map<ProductDto>(product);
            return ApiResponseDto<ProductDto>.SuccessResult(productDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting product by ID: {ProductId}", id);
            return ApiResponseDto<ProductDto>.ErrorResult("An error occurred while retrieving the product");
        }
    }

    public async Task<ApiResponseDto<ProductDto>> CreateProductAsync(CreateProductDto createProductDto)
    {
        try
        {
            var product = _mapper.Map<Product>(createProductDto);
            var createdProduct = await _productRepository.CreateAsync(product);
            
            var productDto = _mapper.Map<ProductDto>(createdProduct);
            
            _logger.LogInformation("Product created successfully: {ProductName}", createdProduct.Name);
            return ApiResponseDto<ProductDto>.SuccessResult(productDto, "Product created successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating product: {ProductName}", createProductDto.Name);
            return ApiResponseDto<ProductDto>.ErrorResult("An error occurred while creating the product");
        }
    }

    public async Task<ApiResponseDto<ProductDto>> UpdateProductAsync(int id, UpdateProductDto updateProductDto)
    {
        try
        {
            var existingProduct = await _productRepository.GetByIdAsync(id);
            if (existingProduct == null)
            {
                return ApiResponseDto<ProductDto>.ErrorResult("Product not found");
            }

            _mapper.Map(updateProductDto, existingProduct);
            var updatedProduct = await _productRepository.UpdateAsync(existingProduct);
            
            var productDto = _mapper.Map<ProductDto>(updatedProduct);
            
            _logger.LogInformation("Product updated successfully: {ProductId}", id);
            return ApiResponseDto<ProductDto>.SuccessResult(productDto, "Product updated successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating product: {ProductId}", id);
            return ApiResponseDto<ProductDto>.ErrorResult("An error occurred while updating the product");
        }
    }

    public async Task<ApiResponseDto<bool>> DeleteProductAsync(int id)
    {
        try
        {
            var success = await _productRepository.DeleteAsync(id);
            if (!success)
            {
                return ApiResponseDto<bool>.ErrorResult("Product not found");
            }

            _logger.LogInformation("Product deleted successfully: {ProductId}", id);
            return ApiResponseDto<bool>.SuccessResult(true, "Product deleted successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting product: {ProductId}", id);
            return ApiResponseDto<bool>.ErrorResult("An error occurred while deleting the product");
        }
    }

    public async Task<ApiResponseDto<IEnumerable<ProductDto>>> GetProductsByCategoryAsync(string category)
    {
        try
        {
            var products = await _productRepository.GetByCategoryAsync(category);
            var productDtos = _mapper.Map<IEnumerable<ProductDto>>(products);
            
            return ApiResponseDto<IEnumerable<ProductDto>>.SuccessResult(productDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting products by category: {Category}", category);
            return ApiResponseDto<IEnumerable<ProductDto>>.ErrorResult("An error occurred while retrieving products by category");
        }
    }

    public async Task<ApiResponseDto<IEnumerable<string>>> GetCategoriesAsync()
    {
        try
        {
            var categories = await _productRepository.GetCategoriesAsync();
            return ApiResponseDto<IEnumerable<string>>.SuccessResult(categories);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting categories");
            return ApiResponseDto<IEnumerable<string>>.ErrorResult("An error occurred while retrieving categories");
        }
    }
}
