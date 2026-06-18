using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace EstateHub.Models;

public class SavedSearch
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("email")]
    public string Email { get; set; } = string.Empty;

    [BsonElement("filters")]
    public SearchFilters Filters { get; set; } = new();

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; }

    [BsonElement("lastAlertAt")]
    public DateTime? LastAlertAt { get; set; }

    [BsonElement("isUnsubscribed")]
    public bool IsUnsubscribed { get; set; } = false;
}
