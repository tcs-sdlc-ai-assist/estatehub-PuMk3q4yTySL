using MongoDB.Bson.Serialization.Attributes;

namespace EstateHub.Models;

public class AuditEntry
{
    [BsonElement("action")]
    public string Action { get; set; } = string.Empty;

    [BsonElement("userId")]
    public string? UserId { get; set; }

    [BsonElement("timestamp")]
    public DateTime Timestamp { get; set; }
}
