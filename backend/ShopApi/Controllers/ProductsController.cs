using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopApi.DTOs;
using ShopApi.Services;

namespace ShopApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;
    private readonly ILogger<ProductsController> _logger;

    public ProductsController(IProductService productService, ILogger<ProductsController> logger)
    {
        _productService = productService;
        _logger = logger;
    }

    /// <summary>
    /// Get paginated list of products with optional search and sorting
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponseDto<PagedResultDto<ProductDto>>>> GetProducts([FromQuery] PaginationQueryDto query)
    {
        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
            return BadRequest(ApiResponseDto<PagedResultDto<ProductDto>>.ErrorResult("Invalid query parameters", errors));
        }

        var result = await _productService.GetPagedProductsAsync(query);
        return Ok(result);
    }

    /// <summary>
    /// Get product by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponseDto<ProductDto>>> GetProduct(int id)
    {
        if (id <= 0)
        {
            return BadRequest(ApiResponseDto<ProductDto>.ErrorResult("Invalid product ID"));
        }

        var result = await _productService.GetProductByIdAsync(id);
        
        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Create a new product (Admin only)
    /// </summary>
    [HttpPost]
    [Authorize] // In a real app, this would be [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponseDto<ProductDto>>> CreateProduct([FromBody] CreateProductDto createProductDto)
    {
        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
            return BadRequest(ApiResponseDto<ProductDto>.ErrorResult("Invalid input", errors));
        }

        var result = await _productService.CreateProductAsync(createProductDto);
        
        if (!result.Success)
        {
            return BadRequest(result);
        }

        return CreatedAtAction(nameof(GetProduct), new { id = result.Data!.Id }, result);
    }

    /// <summary>
    /// Update an existing product (Admin only)
    /// </summary>
    [HttpPut("{id}")]
    [Authorize] // In a real app, this would be [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponseDto<ProductDto>>> UpdateProduct(int id, [FromBody] UpdateProductDto updateProductDto)
    {
        if (id <= 0)
        {
            return BadRequest(ApiResponseDto<ProductDto>.ErrorResult("Invalid product ID"));
        }

        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
            return BadRequest(ApiResponseDto<ProductDto>.ErrorResult("Invalid input", errors));
        }

        var result = await _productService.UpdateProductAsync(id, updateProductDto);
        
        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Delete a product (Admin only)
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize] // In a real app, this would be [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponseDto<bool>>> DeleteProduct(int id)
    {
        if (id <= 0)
        {
            return BadRequest(ApiResponseDto<bool>.ErrorResult("Invalid product ID"));
        }

        var result = await _productService.DeleteProductAsync(id);
        
        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Get products by category
    /// </summary>
    [HttpGet("category/{category}")]
    public async Task<ActionResult<ApiResponseDto<IEnumerable<ProductDto>>>> GetProductsByCategory(string category)
    {
        if (string.IsNullOrWhiteSpace(category))
        {
            return BadRequest(ApiResponseDto<IEnumerable<ProductDto>>.ErrorResult("Category is required"));
        }

        var result = await _productService.GetProductsByCategoryAsync(category);
        return Ok(result);
    }

    /// <summary>
    /// Get all available categories
    /// </summary>
    [HttpGet("categories")]
    public async Task<ActionResult<ApiResponseDto<IEnumerable<string>>>> GetCategories()
    {
        var result = await _productService.GetCategoriesAsync();
        return Ok(result);
    }
}
