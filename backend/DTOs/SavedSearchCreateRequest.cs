using System.ComponentModel.DataAnnotations;
using EstateHub.Models;

namespace EstateHub.DTOs;

public class SavedSearchCreateRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public SearchFilters Filters { get; set; } = new();
}
