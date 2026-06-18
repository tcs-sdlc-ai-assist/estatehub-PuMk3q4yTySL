namespace EstateHub.Exceptions;

public class NotFoundException : Exception
{
    public new string Message { get; }
    public string? EntityType { get; }
    public string? EntityId { get; }

    public NotFoundException(string message) : base(message)
    {
        Message = message;
        EntityType = null;
        EntityId = null;
    }

    public NotFoundException(string entityType, string entityId)
        : base($"{entityType} with id {entityId} not found")
    {
        Message = $"{entityType} with id {entityId} not found";
        EntityType = entityType;
        EntityId = entityId;
    }
}
