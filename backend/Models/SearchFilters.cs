using MongoDB.Bson.Serialization.Attributes;

namespace EstateHub.Models;

public class SearchFilters
{
    [BsonElement("minPrice")]
    public int? MinPrice { get; set; }

    [BsonElement("maxPrice")]
    public int? MaxPrice { get; set; }

    [BsonElement("beds")]
    public int? Beds { get; set; }

    [BsonElement("type")]
    public string? Type { get; set; }

    [BsonElement("area")]
    public string? Area { get; set; }

    [BsonElement("amenities")]
    public List<string>? Amenities { get; set; }

    [BsonElement("location")]
    public GeoJsonPoint? Location { get; set; }
}
