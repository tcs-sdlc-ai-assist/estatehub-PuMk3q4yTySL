using System.ComponentModel.DataAnnotations;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace EstateHub.Models;

public enum ListingType
{
    House,
    Apartment,
    Condo,
    Townhouse,
    Land,
    Commercial
}

public class Listing
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("title")]
    [MaxLength(120)]
    public string Title { get; set; } = string.Empty;

    [BsonElement("type")]
    [BsonRepresentation(BsonType.String)]
    public ListingType Type { get; set; }

    [BsonElement("price")]
    public int Price { get; set; }

    [BsonElement("beds")]
    public int Beds { get; set; }

    [BsonElement("baths")]
    public int Baths { get; set; }

    [BsonElement("area")]
    public int? Area { get; set; }

    [BsonElement("amenities")]
    [MaxLength(20)]
    public List<string> Amenities { get; set; } = new();

    [BsonElement("location")]
    public GeoJsonPoint Location { get; set; } = new();

    [BsonElement("mediaItems")]
    public List<Media> MediaItems { get; set; } = new();

    [BsonRepresentation(BsonType.ObjectId)]
    [BsonElement("agentId")]
    public string AgentId { get; set; } = string.Empty;

    [BsonRepresentation(BsonType.ObjectId)]
    [BsonElement("brokerageId")]
    public string BrokerageId { get; set; } = string.Empty;

    [BsonElement("description")]
    public string? Description { get; set; }

    [BsonElement("isDeleted")]
    public bool IsDeleted { get; set; } = false;

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; }

    [BsonElement("updatedAt")]
    public DateTime UpdatedAt { get; set; }
}
