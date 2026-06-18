using MongoDB.Bson.Serialization.Attributes;

namespace EstateHub.Models;

public class Media
{
    [BsonElement("url")]
    public string Url { get; set; } = string.Empty;

    [BsonElement("caption")]
    public string? Caption { get; set; }

    [BsonElement("order")]
    public int Order { get; set; }

    [BsonElement("isCover")]
    public bool IsCover { get; set; } = false;
}
