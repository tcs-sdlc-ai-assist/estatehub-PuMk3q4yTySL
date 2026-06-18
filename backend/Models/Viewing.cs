using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace EstateHub.Models;

public enum ViewingStatus
{
    Proposed,
    Confirmed,
    Cancelled,
    Completed
}

public class Viewing
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonRepresentation(BsonType.ObjectId)]
    [BsonElement("leadId")]
    public string LeadId { get; set; } = string.Empty;

    [BsonRepresentation(BsonType.ObjectId)]
    [BsonElement("listingId")]
    public string ListingId { get; set; } = string.Empty;

    [BsonRepresentation(BsonType.ObjectId)]
    [BsonElement("agentId")]
    public string AgentId { get; set; } = string.Empty;

    [BsonRepresentation(BsonType.ObjectId)]
    [BsonElement("brokerageId")]
    public string BrokerageId { get; set; } = string.Empty;

    [BsonElement("proposedTime")]
    public DateTime ProposedTime { get; set; }

    [BsonElement("confirmedTime")]
    public DateTime? ConfirmedTime { get; set; }

    [BsonElement("status")]
    [BsonRepresentation(BsonType.String)]
    public ViewingStatus Status { get; set; } = ViewingStatus.Proposed;

    [BsonElement("outcome")]
    public string? Outcome { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; }

    [BsonElement("updatedAt")]
    public DateTime UpdatedAt { get; set; }
}
