using System.ComponentModel.DataAnnotations;

namespace EstateHub.DTOs;

public class LeadCreateRequest
{
    [Required]
    public string ListingId { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    public string? Phone { get; set; }

    [Required]
    [StringLength(500)]
    public string Message { get; set; } = string.Empty;

    public string? Honeypot { get; set; }
}
