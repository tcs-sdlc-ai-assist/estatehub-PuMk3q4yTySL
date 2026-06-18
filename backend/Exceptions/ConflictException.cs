namespace EstateHub.Exceptions;

public class ConflictException : Exception
{
    public new string Message { get; }

    public ConflictException(string message) : base(message)
    {
        Message = message;
    }
}
