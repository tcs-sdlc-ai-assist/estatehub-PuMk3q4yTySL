using System.ComponentModel.DataAnnotations;
using EstateHub.Models;

namespace EstateHub.DTOs;

public class ListingCreateRequest
{
    [Required]
    [StringLength(120)]
    public string Title { get; set; } = string.Empty;

    [Required]
    public ListingType Type { get; set; }

    [Required]
    [Range(1, int.MaxValue)]
    public int Price { get; set; }

    [Required]
    [Range(0, 50)]
    public int Beds { get; set; }

    [Required]
    [Range(0, 50)]
    public int Baths { get; set; }

    public int? Area { get; set; }

    public List<string>? Amenities { get; set; }

    [Required]
    public double Longitude { get; set; }

    [Required]
    public double Latitude { get; set; }

    public string? Description { get; set; }
}
