using EstateHub.Models;

namespace EstateHub.DTOs;

public class ListingUpdateRequest
{
    public string? Title { get; set; }
    public ListingType? Type { get; set; }
    public int? Price { get; set; }
    public int? Beds { get; set; }
    public int? Baths { get; set; }
    public int? Area { get; set; }
    public List<string>? Amenities { get; set; }
    public double? Longitude { get; set; }
    public double? Latitude { get; set; }
    public string? Description { get; set; }
}
