import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Chip,
  Typography,
  Paper,
  Grid,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
} from '@mui/icons-material';
import { useProductStore } from '../stores/productStore';

const ProductFilters: React.FC = () => {
  const {
    searchTerm,
    selectedCategory,
    sortBy,
    sortDirection,
    categories,
    totalCount,
    searchProducts,
    filterByCategory,
    sortProducts,
    resetFilters,
    loadCategories,
  } = useProductStore();

  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    setLocalSearchTerm(searchTerm);
  }, [searchTerm]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchProducts(localSearchTerm);
  };

  const handleSearchClear = () => {
    setLocalSearchTerm('');
    searchProducts('');
  };

  const handleCategoryChange = (category: string) => {
    filterByCategory(category);
  };

  const handleSortChange = (newSortBy: string) => {
    if (newSortBy === sortBy) {
      // Toggle direction if same field
      const newDirection = sortDirection === 'asc' ? 'desc' : 'asc';
      sortProducts(sortBy, newDirection);
    } else {
      // New field, default to ascending
      sortProducts(newSortBy, 'asc');
    }
  };

  const handleResetFilters = () => {
    setLocalSearchTerm('');
    resetFilters();
  };

  const hasActiveFilters = searchTerm || selectedCategory || sortBy !== 'name' || sortDirection !== 'asc';

  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'price', label: 'Price' },
    { value: 'category', label: 'Category' },
    { value: 'createdAt', label: 'Date Added' },
  ];

  return (
    <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <FilterIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6" component="h2">
          Filters & Search
        </Typography>
        {totalCount > 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
            {totalCount} products found
          </Typography>
        )}
      </Box>

      <Grid container spacing={2} alignItems="center">
        {/* Search */}
        <Grid size={{ xs: 12, md: 4 }}>
          <form onSubmit={handleSearchSubmit}>
            <TextField
              fullWidth
              placeholder="Search products..."
              value={localSearchTerm}
              onChange={(e) => setLocalSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: localSearchTerm && (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={handleSearchClear}
                      edge="end"
                    >
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSearchSubmit(e);
                }
              }}
            />
          </form>
        </Grid>

        {/* Category Filter */}
        <Grid size={{ xs: 12, md: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select
              value={selectedCategory}
              label="Category"
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <MenuItem value="">
                <em>All Categories</em>
              </MenuItem>
              {categories.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Sort */}
        <Grid size={{ xs: 12, md: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              label="Sort By"
              onChange={(e) => handleSortChange(e.target.value)}
              startAdornment={
                <InputAdornment position="start">
                  <SortIcon />
                </InputAdornment>
              }
            >
              {sortOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                  {sortBy === option.value && (
                    <Typography variant="caption" sx={{ ml: 1 }}>
                      ({sortDirection === 'asc' ? '↑' : '↓'})
                    </Typography>
                  )}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Reset Button */}
        <Grid size={{ xs: 12, md: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={handleResetFilters}
            disabled={!hasActiveFilters}
            startIcon={<ClearIcon />}
          >
            Reset
          </Button>
        </Grid>
      </Grid>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mr: 1, alignSelf: 'center' }}>
            Active filters:
          </Typography>
          
          {searchTerm && (
            <Chip
              label={`Search: "${searchTerm}"`}
              onDelete={() => searchProducts('')}
              size="small"
              color="primary"
              variant="outlined"
            />
          )}
          
          {selectedCategory && (
            <Chip
              label={`Category: ${selectedCategory}`}
              onDelete={() => filterByCategory('')}
              size="small"
              color="primary"
              variant="outlined"
            />
          )}
          
          {(sortBy !== 'name' || sortDirection !== 'asc') && (
            <Chip
              label={`Sort: ${sortOptions.find(opt => opt.value === sortBy)?.label} (${sortDirection === 'asc' ? 'A-Z' : 'Z-A'})`}
              onDelete={() => sortProducts('name', 'asc')}
              size="small"
              color="primary"
              variant="outlined"
            />
          )}
        </Box>
      )}
    </Paper>
  );
};

export default ProductFilters;
