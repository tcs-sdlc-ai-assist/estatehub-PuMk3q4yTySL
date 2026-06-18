using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace EstateHub.Models;

public class Agent
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("name")]
    public string Name { get; set; } = string.Empty;

    [BsonElement("email")]
    public string Email { get; set; } = string.Empty;

    [BsonRepresentation(BsonType.ObjectId)]
    [BsonElement("brokerageId")]
    public string BrokerageId { get; set; } = string.Empty;

    [BsonElement("roles")]
    public List<string> Roles { get; set; } = new();

    [BsonElement("active")]
    public bool Active { get; set; } = true;

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; }
}
