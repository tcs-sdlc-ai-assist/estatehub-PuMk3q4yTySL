using EstateHub.Models;

namespace EstateHub.DTOs;

public class MediaResponse
{
    public string Url { get; set; } = string.Empty;
    public string? Caption { get; set; }
    public int Order { get; set; }
    public bool IsCover { get; set; }
}

public class ListingResponse
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public ListingType Type { get; set; }
    public int Price { get; set; }
    public int Beds { get; set; }
    public int Baths { get; set; }
    public int? Area { get; set; }
    public List<string> Amenities { get; set; } = new();
    public double Longitude { get; set; }
    public double Latitude { get; set; }
    public string? Description { get; set; }
    public List<MediaResponse> Media { get; set; } = new();
    public string AgentId { get; set; } = string.Empty;
    public string BrokerageId { get; set; } = string.Empty;
    public bool IsDeleted { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
