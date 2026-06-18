using MongoDB.Bson.Serialization.Attributes;

namespace EstateHub.Models;

public class GeoJsonPoint
{
    [BsonElement("type")]
    public string Type { get; set; } = "Point";

    [BsonElement("coordinates")]
    public double[] Coordinates { get; set; } = Array.Empty<double>();
}
